from datetime import UTC, datetime, timedelta
import logging

import pandas as pd
from pymongo import MongoClient

from app.config import settings
from app.data.sample_data import get_sample_foods_df, get_sample_interactions_df

logger = logging.getLogger(__name__)


class DataStore:
    """Loads foods and order interactions from MongoDB or sample data."""

    def __init__(self) -> None:
        self._interactions: pd.DataFrame | None = None
        self._foods: pd.DataFrame | None = None
        self._loaded_at: datetime | None = None

    def refresh(self) -> None:
        if settings.use_mongo:
            try:
                self._interactions, self._foods = self._load_from_mongo()
                self._loaded_at = datetime.now(UTC)
                logger.info("Loaded %s interactions from MongoDB", len(self._interactions))
                return
            except Exception as exc:
                logger.warning("MongoDB load failed, using sample data: %s", exc)

        self._interactions = get_sample_interactions_df()
        self._foods = get_sample_foods_df()
        self._loaded_at = datetime.now(UTC)

    def _load_from_mongo(self) -> tuple[pd.DataFrame, pd.DataFrame]:
        client = MongoClient(settings.mongo_uri, serverSelectionTimeoutMS=3000)
        client.admin.command("ping")
        db = client.get_default_database()

        foods_cursor = db.foods.find(
            {},
            {
                "_id": 1,
                "name": 1,
                "restaurantId": 1,
                "category": 1,
                "price": 1,
                "rating": 1,
                "tags": 1,
                "isVegetarian": 1,
            },
        )
        foods_rows = []
        food_id_map: dict[str, dict] = {}
        for doc in foods_cursor:
            fid = str(doc["_id"])
            food_id_map[fid] = doc
            foods_rows.append(
                {
                    "food_id": fid,
                    "name": doc.get("name", "Unknown"),
                    "restaurant_id": str(doc.get("restaurantId", "")),
                    "category": doc.get("category"),
                    "price": float(doc.get("price", 0)),
                    "rating": float(doc.get("rating", 4.5)),
                    "tags": doc.get("tags") or [],
                    "is_vegetarian": bool(doc.get("isVegetarian", False)),
                    "cuisines": [],
                    "restaurant_name": None,
                }
            )

        restaurants = {
            str(r["_id"]): r
            for r in db.restaurants.find({}, {"name": 1, "cuisines": 1})
        }
        for row in foods_rows:
            rest = restaurants.get(row["restaurant_id"], {})
            row["restaurant_name"] = rest.get("name")
            row["cuisines"] = rest.get("cuisines") or []

        foods_df = pd.DataFrame(foods_rows) if foods_rows else get_sample_foods_df()

        since = datetime.now(UTC) - timedelta(days=settings.trending_window_days * 2)
        orders = db.orders.find(
            {"createdAt": {"$gte": since}, "status": {"$ne": "cancelled"}},
            {"userId": 1, "items": 1, "total": 1, "createdAt": 1, "restaurantId": 1},
        )

        interaction_rows = []
        for order in orders:
            user_id = str(order["userId"])
            created_at = order.get("createdAt") or datetime.now(UTC)
            rest = restaurants.get(str(order.get("restaurantId", "")), {})
            cuisines = ",".join(rest.get("cuisines") or [])
            for item in order.get("items") or []:
                fid = str(item.get("foodId", ""))
                meta = food_id_map.get(fid, {})
                interaction_rows.append(
                    {
                        "user_id": user_id,
                        "food_id": fid,
                        "food_name": item.get("name") or meta.get("name", "Item"),
                        "restaurant_id": str(meta.get("restaurantId", order.get("restaurantId", ""))),
                        "restaurant_name": rest.get("name"),
                        "category": meta.get("category"),
                        "cuisines": cuisines,
                        "price": float(item.get("price") or meta.get("price") or 0),
                        "quantity": int(item.get("quantity") or 1),
                        "rating": float(meta.get("rating", 4.5)),
                        "total": float(item.get("price", 0)) * int(item.get("quantity") or 1),
                        "created_at": created_at,
                    }
                )

        interactions_df = (
            pd.DataFrame(interaction_rows)
            if interaction_rows
            else get_sample_interactions_df()
        )
        client.close()
        return interactions_df, foods_df

    @property
    def interactions(self) -> pd.DataFrame:
        if self._interactions is None:
            self.refresh()
        return self._interactions  # type: ignore[return-value]

    @property
    def foods(self) -> pd.DataFrame:
        if self._foods is None:
            self.refresh()
        return self._foods  # type: ignore[return-value]


data_store = DataStore()
