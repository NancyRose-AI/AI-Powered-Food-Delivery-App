import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.data.loader import data_store
from app.routers import analytics, recommendations

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    logger.info("Loading interaction and food catalog data...")
    data_store.refresh()
    yield
    logger.info("Shutting down recommendation service")


app = FastAPI(
    title=settings.app_name,
    description=(
        "AI recommendation engine for food delivery: personalized suggestions, "
        "trending prediction, collaborative filtering, and behavior analytics."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recommendations.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": settings.app_name,
        "interactions": len(data_store.interactions),
        "foods": len(data_store.foods),
    }


@app.post("/api/v1/admin/refresh")
def refresh_data():
    """Reload data from MongoDB (or sample fallback)."""
    data_store.refresh()
    return {"status": "refreshed", "interactions": len(data_store.interactions)}
