from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_personalized():
    res = client.get("/api/v1/recommendations/personalized/u1")
    assert res.status_code == 200
    data = res.json()
    assert data["user_id"] == "u1"
    assert len(data["recommendations"]) > 0


def test_trending():
    res = client.get("/api/v1/recommendations/trending")
    assert res.status_code == 200
    assert "trending" in res.json()


def test_collaborative():
    res = client.get("/api/v1/recommendations/collaborative/u2")
    assert res.status_code == 200
    assert res.json()["user_id"] == "u2"


def test_behavior():
    res = client.get("/api/v1/analytics/behavior/u1")
    assert res.status_code == 200
    assert res.json()["segment"]


def test_insights():
    res = client.get("/api/v1/analytics/insights")
    assert res.status_code == 200
    assert res.json()["total_users"] >= 1
