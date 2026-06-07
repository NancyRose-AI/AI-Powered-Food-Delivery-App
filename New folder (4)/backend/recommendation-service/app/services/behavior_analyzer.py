import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

from app.models.schemas import BehaviorInsight, UserBehaviorResponse


class BehaviorAnalyzer:
    """User segmentation and ordering pattern analysis."""

    SEGMENT_LABELS = {
        0: "Budget Explorer",
        1: "Regular Foodie",
        2: "Premium Diner",
        3: "Late Night Owl",
    }

    def analyze(self, user_id: str, interactions: pd.DataFrame) -> UserBehaviorResponse:
        user_hist = interactions[interactions["user_id"] == user_id].copy()

        if user_hist.empty:
            return UserBehaviorResponse(
                user_id=user_id,
                segment="New User",
                order_count=0,
                avg_order_value=0.0,
                favorite_categories=[],
                favorite_cuisines=[],
                preferred_time_slot="unknown",
                insights=[
                    BehaviorInsight(
                        label="Onboarding",
                        value="No orders yet",
                        detail="Order a few dishes to unlock personalized recommendations",
                    )
                ],
                activity_score=0.0,
            )

        user_hist["created_at"] = pd.to_datetime(user_hist["created_at"])
        order_count = int(user_hist.groupby(user_hist["created_at"].dt.date).ngroups)
        avg_order_value = float(user_hist["total"].mean())
        favorite_categories = (
            user_hist["category"].dropna().value_counts().head(3).index.tolist()
        )
        favorite_cuisines = (
            user_hist["cuisines"]
            .astype(str)
            .str.split(",")
            .explode()
            .str.strip()
            .value_counts()
            .head(3)
            .index.tolist()
        )
        hours = user_hist["created_at"].dt.hour
        preferred_slot = self._time_slot(int(hours.mode().iloc[0]) if not hours.empty else 12)
        segment = self._segment_user(user_id, interactions)
        activity_score = min(100.0, round(order_count * 8 + len(user_hist) * 2, 1))

        insights = [
            BehaviorInsight(
                label="Ordering frequency",
                value=f"{order_count} active days",
                detail="Distinct days with at least one order in history",
            ),
            BehaviorInsight(
                label="Spend pattern",
                value=f"₹{avg_order_value:.0f} avg item spend",
                detail="Average line-item total in your order history",
            ),
            BehaviorInsight(
                label="Peak ordering",
                value=preferred_slot,
                detail="Most common hour block for your orders",
            ),
        ]

        if favorite_cuisines:
            insights.append(
                BehaviorInsight(
                    label="Cuisine affinity",
                    value=", ".join(favorite_cuisines[:2]),
                    detail="Top cuisines by order volume",
                )
            )

        return UserBehaviorResponse(
            user_id=user_id,
            segment=segment,
            order_count=order_count,
            avg_order_value=round(avg_order_value, 2),
            favorite_categories=favorite_categories,
            favorite_cuisines=favorite_cuisines,
            preferred_time_slot=preferred_slot,
            insights=insights,
            activity_score=activity_score,
        )

    def _time_slot(self, hour: int) -> str:
        if 6 <= hour < 11:
            return "breakfast"
        if 11 <= hour < 15:
            return "lunch"
        if 15 <= hour < 18:
            return "snacks"
        if 18 <= hour < 23:
            return "dinner"
        return "late_night"

    def _segment_user(self, user_id: str, interactions: pd.DataFrame) -> str:
        features = []
        user_ids = []
        for uid, grp in interactions.groupby("user_id"):
            grp = grp.copy()
            grp["created_at"] = pd.to_datetime(grp["created_at"])
            features.append(
                [
                    grp["total"].mean(),
                    len(grp),
                    grp["created_at"].dt.hour.mean(),
                    grp["quantity"].sum(),
                ]
            )
            user_ids.append(uid)

        if len(features) < 4:
            grp = interactions[interactions["user_id"] == user_id]
            avg = float(grp["total"].mean()) if not grp.empty else 0
            if avg > 400:
                return "Premium Diner"
            if avg < 250:
                return "Budget Explorer"
            return "Regular Foodie"

        X = StandardScaler().fit_transform(features)
        n_clusters = min(4, len(features))
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X)

        try:
            idx = user_ids.index(user_id)
            cluster = int(labels[idx])
            return self.SEGMENT_LABELS.get(cluster, f"Segment {cluster}")
        except ValueError:
            return "Regular Foodie"
