from fastapi import APIRouter, Query

from app.data.loader import data_store
from app.models.schemas import CollaborativeResponse, PersonalizedResponse, TrendingResponse
from app.services.collaborative_filter import CollaborativeFilteringEngine
from app.services.personalization import PersonalizationEngine
from app.services.trending import TrendingPredictor

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])

_personalization = PersonalizationEngine()
_collaborative = CollaborativeFilteringEngine()
_trending = TrendingPredictor()


@router.get("/personalized/{user_id}", response_model=PersonalizedResponse)
def personalized_recommendations(
    user_id: str,
    limit: int = Query(10, ge=1, le=30),
):
    """Hybrid personalized food recommendations for a user."""
    return _personalization.recommend(
        user_id,
        data_store.interactions,
        data_store.foods,
        top_k=limit,
    )


@router.get("/trending", response_model=TrendingResponse)
def trending_foods(limit: int = Query(10, ge=1, le=30)):
    """Predict trending foods using time-decay and order velocity."""
    return _trending.predict(
        data_store.interactions,
        data_store.foods,
        top_k=limit,
    )


@router.get("/collaborative/{user_id}", response_model=CollaborativeResponse)
def collaborative_recommendations(
    user_id: str,
    limit: int = Query(8, ge=1, le=30),
):
    """Collaborative filtering via NMF matrix factorization."""
    return _collaborative.recommend(
        user_id,
        data_store.interactions,
        data_store.foods,
        top_k=limit,
    )
