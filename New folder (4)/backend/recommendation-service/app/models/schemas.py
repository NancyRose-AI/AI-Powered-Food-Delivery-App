from typing import Any

from pydantic import BaseModel, Field


class FoodItem(BaseModel):
    food_id: str
    name: str
    restaurant_id: str
    restaurant_name: str | None = None
    category: str | None = None
    price: float
    rating: float = 4.5
    cuisines: list[str] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    is_vegetarian: bool = False


class RecommendationItem(BaseModel):
    food_id: str
    name: str
    score: float
    reason: str
    restaurant_id: str | None = None
    restaurant_name: str | None = None
    price: float | None = None
    rating: float | None = None


class PersonalizedResponse(BaseModel):
    user_id: str
    recommendations: list[RecommendationItem]
    strategy: str
    top_cuisines: list[str] = Field(default_factory=list)


class TrendingItem(BaseModel):
    food_id: str
    name: str
    trend_score: float
    order_velocity: float
    predicted_rank: int
    category: str | None = None


class TrendingResponse(BaseModel):
    period_days: int
    trending: list[TrendingItem]
    model: str


class BehaviorInsight(BaseModel):
    label: str
    value: str | float | int
    detail: str | None = None


class UserBehaviorResponse(BaseModel):
    user_id: str
    segment: str
    order_count: int
    avg_order_value: float
    favorite_categories: list[str]
    favorite_cuisines: list[str]
    preferred_time_slot: str
    insights: list[BehaviorInsight]
    activity_score: float


class CollaborativeResponse(BaseModel):
    user_id: str
    similar_users_count: int
    recommendations: list[RecommendationItem]
    matrix_density: float


class AnalyticsInsightsResponse(BaseModel):
    total_users: int
    total_orders: int
    top_categories: list[dict[str, Any]]
    top_cuisines: list[dict[str, Any]]
    peak_hours: list[dict[str, Any]]
    user_segments: list[dict[str, Any]]
    revenue_trend: list[dict[str, Any]]
    recommendation_coverage: float
