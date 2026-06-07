import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

from app.models.schemas import AnalyticsInsightsResponse
from app.services.collaborative_filter import CollaborativeFilteringEngine


class AnalyticsEngine:
    """Platform-wide insights for dashboards."""

    def __init__(self) -> None:
        self._cf = CollaborativeFilteringEngine()

    def generate(self, interactions: pd.DataFrame, foods: pd.DataFrame) -> AnalyticsInsightsResponse:
        if interactions.empty:
            return AnalyticsInsightsResponse(
                total_users=0,
                total_orders=0,
                top_categories=[],
                top_cuisines=[],
                peak_hours=[],
                user_segments=[],
                revenue_trend=[],
                recommendation_coverage=0.0,
            )

        df = interactions.copy()
        df["created_at"] = pd.to_datetime(df["created_at"])

        total_users = int(df["user_id"].nunique())
        total_orders = int(df.groupby([df["user_id"], df["created_at"].dt.date]).ngroups)

        top_categories = (
            df.groupby("category")
            .agg(orders=("quantity", "sum"), revenue=("total", "sum"))
            .sort_values("orders", ascending=False)
            .head(5)
            .reset_index()
            .rename(columns={"category": "name"})
            .to_dict(orient="records")
        )

        cuisines = (
            df["cuisines"]
            .astype(str)
            .str.split(",")
            .explode()
            .str.strip()
            .replace("", pd.NA)
            .dropna()
        )
        top_cuisines = [
            {"name": k, "orders": int(v)}
            for k, v in cuisines.value_counts().head(5).items()
        ]

        hours = df["created_at"].dt.hour.value_counts().sort_index()
        peak_hours = [
            {"hour": int(h), "orders": int(c), "label": f"{h:02d}:00"}
            for h, c in hours.head(8).items()
        ]

        user_segments = self._segment_distribution(df)
        revenue_trend = (
            df.groupby(df["created_at"].dt.date)
            .agg(revenue=("total", "sum"), orders=("quantity", "sum"))
            .reset_index()
            .tail(14)
        )
        revenue_trend["date"] = revenue_trend["created_at"].astype(str)
        revenue_list = revenue_trend[["date", "revenue", "orders"]].to_dict(orient="records")

        density = self._cf.fit(df)
        recommendable_users = sum(
            1 for uid in df["user_id"].unique()
            if len(df[df["user_id"] == uid]) >= 3
        )
        coverage = round(recommendable_users / max(1, total_users) * 100, 1)

        return AnalyticsInsightsResponse(
            total_users=total_users,
            total_orders=total_orders,
            top_categories=top_categories,
            top_cuisines=top_cuisines,
            peak_hours=peak_hours,
            user_segments=user_segments,
            revenue_trend=revenue_list,
            recommendation_coverage=coverage,
        )

    def _segment_distribution(self, df: pd.DataFrame) -> list[dict]:
        rows = []
        for uid, grp in df.groupby("user_id"):
            rows.append(
                {
                    "user_id": uid,
                    "avg_spend": float(grp["total"].mean()),
                    "orders": int(len(grp)),
                    "hour": float(pd.to_datetime(grp["created_at"]).dt.hour.mean()),
                }
            )
        if len(rows) < 3:
            return [{"segment": "all", "count": len(rows)}]

        frame = pd.DataFrame(rows)
        X = StandardScaler().fit_transform(
            frame[["avg_spend", "orders", "hour"]].values
        )
        k = min(4, len(rows))
        labels = KMeans(n_clusters=k, random_state=42, n_init=10).fit_predict(X)
        frame["segment"] = labels
        return (
            frame.groupby("segment")
            .agg(count=("user_id", "count"), avg_spend=("avg_spend", "mean"))
            .reset_index()
            .to_dict(orient="records")
        )
