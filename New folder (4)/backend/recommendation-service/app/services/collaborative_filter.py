import numpy as np
import pandas as pd
from sklearn.decomposition import NMF
from sklearn.metrics.pairwise import cosine_similarity

from app.config import settings
from app.models.schemas import CollaborativeResponse, RecommendationItem


class CollaborativeFilteringEngine:
    """Matrix factorization (NMF) + user similarity for food recommendations."""

    def __init__(self) -> None:
        self._model: NMF | None = None
        self._user_index: dict[str, int] = {}
        self._food_index: dict[str, int] = {}
        self._index_food: list[str] = []
        self._matrix: np.ndarray | None = None
        self._W: np.ndarray | None = None
        self._H: np.ndarray | None = None

    def fit(self, interactions: pd.DataFrame) -> float:
        if interactions.empty:
            return 0.0

        pivot = interactions.groupby(["user_id", "food_id"]).agg(
            score=("rating", "mean"),
            qty=("quantity", "sum"),
        ).reset_index()
        pivot["score"] = pivot["score"] + 0.1 * np.log1p(pivot["qty"])

        matrix_df = pivot.pivot_table(
            index="user_id", columns="food_id", values="score", fill_value=0.0
        )
        users = list(matrix_df.index)
        foods = list(matrix_df.columns)
        matrix = matrix_df.values.astype(np.float64)

        self._user_index = {u: i for i, u in enumerate(users)}
        self._food_index = {f: j for j, f in enumerate(foods)}
        self._index_food = foods
        self._matrix = matrix

        n_users, n_foods = matrix.shape
        n_components = min(
            settings.cf_components,
            max(2, min(n_users, n_foods) - 1),
        )
        if n_users < 2 or n_foods < 2:
            self._model = None
            return float(np.count_nonzero(matrix) / max(1, matrix.size))

        self._model = NMF(
            n_components=n_components,
            init="nndsvda",
            random_state=42,
            max_iter=400,
        )
        self._W = self._model.fit_transform(matrix)
        self._H = self._model.components_
        return float(np.count_nonzero(matrix) / matrix.size)

    def recommend(
        self,
        user_id: str,
        interactions: pd.DataFrame,
        foods: pd.DataFrame,
        top_k: int = 8,
    ) -> CollaborativeResponse:
        density = self.fit(interactions) if self._matrix is None else float(
            np.count_nonzero(self._matrix) / max(1, self._matrix.size)
        )

        ordered_foods = set(
            interactions.loc[interactions["user_id"] == user_id, "food_id"].astype(str)
        )
        meta = foods.set_index("food_id", drop=False)

        recommendations: list[RecommendationItem] = []

        if self._model is not None and user_id in self._user_index:
            u_idx = self._user_index[user_id]
            predicted = self._W[u_idx] @ self._H  # type: ignore[operator]
            ranked = np.argsort(-predicted)

            similar_count = self._count_similar_users(u_idx)
            for j in ranked:
                food_id = self._index_food[j]
                if food_id in ordered_foods:
                    continue
                if food_id not in meta.index:
                    continue
                row = meta.loc[food_id]
                recommendations.append(
                    RecommendationItem(
                        food_id=food_id,
                        name=str(row.get("name", food_id)),
                        score=round(float(predicted[j]), 3),
                        reason="Users with similar taste also enjoyed this",
                        restaurant_id=str(row.get("restaurant_id", "")),
                        restaurant_name=row.get("restaurant_name"),
                        price=float(row.get("price", 0)),
                        rating=float(row.get("rating", 4.5)),
                    )
                )
                if len(recommendations) >= top_k:
                    break

            return CollaborativeResponse(
                user_id=user_id,
                similar_users_count=similar_count,
                recommendations=recommendations,
                matrix_density=round(density, 4),
            )

        # Cold start: popular among similar cuisine users
        user_hist = interactions[interactions["user_id"] == user_id]
        if not user_hist.empty:
            top_cuisine = (
                user_hist["cuisines"].str.split(",").explode().mode().iloc[0]
                if "cuisines" in user_hist.columns
                else None
            )
            pool = interactions
            if top_cuisine:
                pool = interactions[
                    interactions["cuisines"].astype(str).str.contains(top_cuisine, na=False)
                ]
        else:
            pool = interactions

        popular = (
            pool.groupby("food_id")
            .agg(score=("rating", "mean"), name=("food_name", "first"), orders=("quantity", "sum"))
            .sort_values(["orders", "score"], ascending=False)
        )

        for food_id, row in popular.head(top_k).iterrows():
            if str(food_id) in ordered_foods:
                continue
            fm = meta.loc[food_id] if food_id in meta.index else None
            recommendations.append(
                RecommendationItem(
                    food_id=str(food_id),
                    name=str(row["name"]),
                    score=round(float(row["score"]), 3),
                    reason="Popular with diners who share your preferences",
                    restaurant_id=str(fm["restaurant_id"]) if fm is not None else None,
                    restaurant_name=fm.get("restaurant_name") if fm is not None else None,
                    price=float(fm["price"]) if fm is not None else None,
                    rating=float(fm["rating"]) if fm is not None else None,
                )
            )

        return CollaborativeResponse(
            user_id=user_id,
            similar_users_count=0,
            recommendations=recommendations[:top_k],
            matrix_density=round(density, 4),
        )

    def _count_similar_users(self, u_idx: int, threshold: float = 0.35) -> int:
        if self._matrix is None or self._matrix.shape[0] < 2:
            return 0
        sims = cosine_similarity(self._matrix[u_idx : u_idx + 1], self._matrix)[0]
        return int(np.sum(sims > threshold)) - 1
