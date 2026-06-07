import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler

from app.models.schemas import PersonalizedResponse, RecommendationItem
from app.services.collaborative_filter import CollaborativeFilteringEngine
from app.services.trending import TrendingPredictor


class PersonalizationEngine:
    """Hybrid: content-based (cuisine/category) + CF + trending boost."""

    def __init__(self) -> None:
        self._cf = CollaborativeFilteringEngine()
        self._trending = TrendingPredictor()

    def recommend(
        self,
        user_id: str,
        interactions: pd.DataFrame,
        foods: pd.DataFrame,
        top_k: int = 10,
    ) -> PersonalizedResponse:
        user_hist = interactions[interactions["user_id"] == user_id]
        ordered = set(user_hist["food_id"].astype(str)) if not user_hist.empty else set()

        top_cuisines = self._top_cuisines(user_hist)
        content_scores = self._content_scores(user_id, user_hist, foods, top_cuisines)

        cf_result = self._cf.recommend(user_id, interactions, foods, top_k=top_k * 2)
        cf_map = {r.food_id: r.score for r in cf_result.recommendations}

        trending = self._trending.predict(interactions, foods, top_k=20)
        trend_map = {t.food_id: t.trend_score for t in trending.trending}

        scaler = MinMaxScaler()
        all_food_ids = foods["food_id"].astype(str).tolist()
        if not all_food_ids:
            return PersonalizedResponse(
                user_id=user_id,
                recommendations=[],
                strategy="empty_catalog",
                top_cuisines=top_cuisines,
            )

        content_arr = np.array([content_scores.get(fid, 0.0) for fid in all_food_ids]).reshape(-1, 1)
        cf_arr = np.array([cf_map.get(fid, 0.0) for fid in all_food_ids]).reshape(-1, 1)
        trend_arr = np.array([trend_map.get(fid, 0.0) for fid in all_food_ids]).reshape(-1, 1)

        content_n = scaler.fit_transform(content_arr).ravel()
        cf_n = scaler.fit_transform(cf_arr).ravel() if cf_map else np.zeros(len(all_food_ids))
        trend_n = scaler.fit_transform(trend_arr).ravel() if trend_map else np.zeros(len(all_food_ids))

        hybrid = 0.45 * content_n + 0.40 * cf_n + 0.15 * trend_n
        ranked_idx = np.argsort(-hybrid)

        meta = foods.set_index("food_id", drop=False)
        recommendations: list[RecommendationItem] = []
        for idx in ranked_idx:
            fid = all_food_ids[idx]
            if fid in ordered:
                continue
            if fid not in meta.index:
                continue
            row = meta.loc[fid]
            reason = self._build_reason(fid, top_cuisines, cf_map, trend_map)
            recommendations.append(
                RecommendationItem(
                    food_id=fid,
                    name=str(row["name"]),
                    score=round(float(hybrid[idx]), 3),
                    reason=reason,
                    restaurant_id=str(row.get("restaurant_id", "")),
                    restaurant_name=row.get("restaurant_name"),
                    price=float(row.get("price", 0)),
                    rating=float(row.get("rating", 4.5)),
                )
            )
            if len(recommendations) >= top_k:
                break

        strategy = "hybrid_content_cf_trending"
        if user_hist.empty:
            strategy = "cold_start_trending_popular"

        return PersonalizedResponse(
            user_id=user_id,
            recommendations=recommendations,
            strategy=strategy,
            top_cuisines=top_cuisines,
        )

    def _top_cuisines(self, user_hist: pd.DataFrame) -> list[str]:
        if user_hist.empty or "cuisines" not in user_hist.columns:
            return []
        exploded = user_hist["cuisines"].astype(str).str.split(",").explode().str.strip()
        counts = exploded.value_counts()
        return counts.head(3).index.tolist()

    def _content_scores(
        self,
        user_id: str,
        user_hist: pd.DataFrame,
        foods: pd.DataFrame,
        top_cuisines: list[str],
    ) -> dict[str, float]:
        if foods.empty:
            return {}

        feature_rows = []
        for _, row in foods.iterrows():
            cuisines = row.get("cuisines") or []
            if isinstance(cuisines, str):
                cuisines = [c.strip() for c in cuisines.split(",") if c.strip()]
            cuisine_match = sum(1 for c in cuisines if c in top_cuisines)
            cats = set(user_hist["category"].dropna()) if not user_hist.empty else set()
            cat_match = 1 if row.get("category") in cats else 0
            feature_rows.append(
                [
                    cuisine_match,
                    cat_match,
                    float(row.get("rating", 4.5)),
                    1.0 / (1.0 + float(row.get("price", 100)) / 500.0),
                ]
            )

        X = np.array(feature_rows)
        if user_hist.empty:
            user_vec = X.mean(axis=0) if len(X) else np.zeros(4)
        else:
            hist_ids = user_hist["food_id"].astype(str).tolist()
            hist_mask = foods["food_id"].astype(str).isin(hist_ids)
            user_vec = X[hist_mask.values].mean(axis=0) if hist_mask.any() else X.mean(axis=0)

        sims = cosine_similarity(X, user_vec.reshape(1, -1)).ravel()
        return {str(fid): float(s) for fid, s in zip(foods["food_id"], sims)}

    def _build_reason(
        self,
        food_id: str,
        top_cuisines: list[str],
        cf_map: dict[str, float],
        trend_map: dict[str, float],
    ) -> str:
        if food_id in cf_map and food_id in trend_map:
            return f"Matches your taste for {', '.join(top_cuisines) or 'local favorites'} and is trending now"
        if food_id in cf_map:
            return "Recommended based on diners with similar orders"
        if food_id in trend_map:
            return "Trending near you this week"
        if top_cuisines:
            return f"Because you enjoy {top_cuisines[0]} cuisine"
        return "Popular pick personalized for you"
