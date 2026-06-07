from datetime import UTC, datetime, timedelta

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

from app.config import settings
from app.models.schemas import TrendingItem, TrendingResponse


class TrendingPredictor:
    """Time-decayed popularity + linear trend for next-period rank."""

    def predict(self, interactions: pd.DataFrame, foods: pd.DataFrame, top_k: int = 10) -> TrendingResponse:
        if interactions.empty:
            return TrendingResponse(period_days=settings.trending_window_days, trending=[], model="none")

        df = interactions.copy()
        df["created_at"] = pd.to_datetime(df["created_at"])
        cutoff = datetime.now(UTC) - timedelta(days=settings.trending_window_days)
        df = df[df["created_at"] >= cutoff]

        if df.empty:
            df = interactions.copy()
            df["created_at"] = pd.to_datetime(df["created_at"])

        now = df["created_at"].max()
        df["days_ago"] = (now - df["created_at"]).dt.total_seconds() / 86400.0
        df["time_weight"] = np.exp(-0.15 * df["days_ago"])
        df["weighted_qty"] = df["quantity"] * df["time_weight"]

        daily = (
            df.groupby([pd.Grouper(key="created_at", freq="D"), "food_id"])
            .agg(orders=("weighted_qty", "sum"), name=("food_name", "first"), category=("category", "first"))
            .reset_index()
        )

        scores: list[dict] = []
        for food_id, group in daily.groupby("food_id"):
            group = group.sort_values("created_at")
            if len(group) < 2:
                velocity = float(group["orders"].sum())
                predicted = velocity * 1.1
            else:
                X = np.arange(len(group)).reshape(-1, 1)
                y = group["orders"].values
                reg = LinearRegression()
                reg.fit(X, y)
                velocity = float(reg.coef_[0])
                predicted = float(reg.predict([[len(group)]])[0])

            popularity = float(df.loc[df["food_id"] == food_id, "weighted_qty"].sum())
            trend_score = 0.6 * popularity + 0.4 * max(0.0, predicted + velocity * 2)

            scores.append(
                {
                    "food_id": food_id,
                    "name": group["name"].iloc[0],
                    "category": group["category"].iloc[0] if "category" in group else None,
                    "trend_score": trend_score,
                    "order_velocity": round(velocity, 3),
                }
            )

        ranked = sorted(scores, key=lambda x: x["trend_score"], reverse=True)[:top_k]
        trending = [
            TrendingItem(
                food_id=item["food_id"],
                name=item["name"],
                trend_score=round(item["trend_score"], 3),
                order_velocity=item["order_velocity"],
                predicted_rank=idx + 1,
                category=item.get("category"),
            )
            for idx, item in enumerate(ranked)
        ]

        return TrendingResponse(
            period_days=settings.trending_window_days,
            trending=trending,
            model="exponential_decay + linear_regression",
        )
