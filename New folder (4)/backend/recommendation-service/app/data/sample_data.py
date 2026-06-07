"""Synthetic interaction data when MongoDB is unavailable."""

from datetime import UTC, datetime, timedelta
import random

import numpy as np
import pandas as pd

FOODS = [
    {"food_id": "f1", "name": "Butter Chicken", "restaurant_id": "r1", "restaurant_name": "Spice Garden", "category": "Main", "price": 320, "rating": 4.7, "cuisines": ["Indian"], "tags": ["curry"], "is_vegetarian": False},
    {"food_id": "f2", "name": "Paneer Tikka", "restaurant_id": "r1", "restaurant_name": "Spice Garden", "category": "Starter", "price": 280, "rating": 4.5, "cuisines": ["Indian"], "tags": ["tandoor"], "is_vegetarian": True},
    {"food_id": "f3", "name": "Margherita Pizza", "restaurant_id": "r2", "restaurant_name": "Pizza Palace", "category": "Pizza", "price": 299, "rating": 4.4, "cuisines": ["Italian"], "tags": ["pizza"], "is_vegetarian": True},
    {"food_id": "f4", "name": "Pepperoni Feast", "restaurant_id": "r2", "restaurant_name": "Pizza Palace", "category": "Pizza", "price": 399, "rating": 4.6, "cuisines": ["Italian"], "tags": ["pizza"], "is_vegetarian": False},
    {"food_id": "f5", "name": "California Roll", "restaurant_id": "r3", "restaurant_name": "Sushi Express", "category": "Sushi", "price": 450, "rating": 4.8, "cuisines": ["Japanese"], "tags": ["sushi"], "is_vegetarian": False},
    {"food_id": "f6", "name": "Miso Ramen", "restaurant_id": "r3", "restaurant_name": "Sushi Express", "category": "Bowls", "price": 380, "rating": 4.5, "cuisines": ["Japanese"], "tags": ["ramen"], "is_vegetarian": True},
    {"food_id": "f7", "name": "Classic Cheeseburger", "restaurant_id": "r4", "restaurant_name": "Burger Hub", "category": "Burgers", "price": 249, "rating": 4.3, "cuisines": ["American"], "tags": ["burger"], "is_vegetarian": False},
    {"food_id": "f8", "name": "BBQ Bacon Burger", "restaurant_id": "r4", "restaurant_name": "Burger Hub", "category": "Burgers", "price": 329, "rating": 4.5, "cuisines": ["American"], "tags": ["burger"], "is_vegetarian": False},
    {"food_id": "f9", "name": "Dal Makhani", "restaurant_id": "r1", "restaurant_name": "Spice Garden", "category": "Main", "price": 220, "rating": 4.6, "cuisines": ["Indian"], "tags": ["curry"], "is_vegetarian": True},
    {"food_id": "f10", "name": "Alfredo Pasta", "restaurant_id": "r2", "restaurant_name": "Pizza Palace", "category": "Pasta", "price": 350, "rating": 4.4, "cuisines": ["Italian"], "tags": ["pasta"], "is_vegetarian": True},
]

USER_PROFILES = {
    "u1": {"cuisines": ["Indian", "North Indian"], "categories": ["Main", "Starter"]},
    "u2": {"cuisines": ["Italian", "Pizza"], "categories": ["Pizza", "Pasta"]},
    "u3": {"cuisines": ["Japanese", "Sushi"], "categories": ["Sushi", "Bowls"]},
    "u4": {"cuisines": ["American", "Fast Food"], "categories": ["Burgers"]},
    "demo": {"cuisines": ["Indian"], "categories": ["Main"]},
}


def _build_interactions() -> pd.DataFrame:
    rng = np.random.default_rng(42)
    rows = []
    now = datetime.now(UTC)
    food_ids = [f["food_id"] for f in FOODS]

    for user_id, profile in USER_PROFILES.items():
        preferred = [
            f for f in FOODS
            if any(c in f["cuisines"] for c in profile["cuisines"])
            or f["category"] in profile["categories"]
        ]
        if not preferred:
            preferred = FOODS

        for _ in range(rng.integers(8, 18)):
            food = preferred[rng.integers(0, len(preferred))]
            days_ago = int(rng.integers(0, 30))
            hour = int(rng.choice([12, 13, 19, 20, 21]))
            qty = int(rng.integers(1, 3))
            rating = min(5.0, food["rating"] + rng.normal(0, 0.2))
            rows.append(
                {
                    "user_id": user_id,
                    "food_id": food["food_id"],
                    "food_name": food["name"],
                    "restaurant_id": food["restaurant_id"],
                    "restaurant_name": food["restaurant_name"],
                    "category": food["category"],
                    "cuisines": ",".join(food["cuisines"]),
                    "price": food["price"],
                    "quantity": qty,
                    "rating": round(float(rating), 2),
                    "total": food["price"] * qty,
                    "created_at": now - timedelta(days=days_ago, hours=24 - hour),
                }
            )

        # Cross-cuisine noise
        for _ in range(3):
            food = FOODS[rng.integers(0, len(FOODS))]
            rows.append(
                {
                    "user_id": user_id,
                    "food_id": food["food_id"],
                    "food_name": food["name"],
                    "restaurant_id": food["restaurant_id"],
                    "restaurant_name": food["restaurant_name"],
                    "category": food["category"],
                    "cuisines": ",".join(food["cuisines"]),
                    "price": food["price"],
                    "quantity": 1,
                    "rating": 4.0,
                    "total": food["price"],
                    "created_at": now - timedelta(days=int(rng.integers(5, 25))),
                }
            )

    return pd.DataFrame(rows)


def get_sample_foods_df() -> pd.DataFrame:
    return pd.DataFrame(FOODS)


def get_sample_interactions_df() -> pd.DataFrame:
    return _build_interactions()
