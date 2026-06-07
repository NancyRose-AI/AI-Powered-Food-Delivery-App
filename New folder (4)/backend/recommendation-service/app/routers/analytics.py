from fastapi import APIRouter

from app.data.loader import data_store
from app.models.schemas import AnalyticsInsightsResponse, UserBehaviorResponse
from app.services.analytics import AnalyticsEngine
from app.services.behavior_analyzer import BehaviorAnalyzer

router = APIRouter(prefix="/analytics", tags=["Analytics"])

_behavior = BehaviorAnalyzer()
_analytics = AnalyticsEngine()


@router.get("/behavior/{user_id}", response_model=UserBehaviorResponse)
def user_behavior(user_id: str):
    """Analyze ordering patterns, segments, and preferences for a user."""
    return _behavior.analyze(user_id, data_store.interactions)


@router.get("/insights", response_model=AnalyticsInsightsResponse)
def platform_insights():
    """Platform-wide analytics for categories, cuisines, peaks, and segments."""
    return _analytics.generate(data_store.interactions, data_store.foods)
