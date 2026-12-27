"""
Test suite for subscription expiry enforcement.

Before this fix, a subscription row with status "active"/"trialing" stayed
entitled to Premium forever once set, regardless of current_period_end or
trial_ends_at — because nothing ever re-checked those dates. This matters
most now that Stripe checkout actually creates real recurring
subscriptions: if a renewal webhook is ever missed or delayed, this check
is what stops that gap from being a silent, permanent free ride.

These tests write directly to MongoDB to simulate a subscription whose
period has already lapsed (there's no way to fast-forward real wall-clock
time through the HTTP API alone), then verify GET /api/subscriptions/current
downgrades it. This is the one test file in this suite that touches Mongo
directly rather than only through the API, for that reason.
"""
import pytest
import requests
import os
import uuid
from datetime import datetime, timedelta, timezone
from pymongo import MongoClient

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'advisorypro_test')


def _register_user():
    unique_email = f"test_expiry_{uuid.uuid4().hex[:8]}@test.com"
    response = requests.post(f"{BASE_URL}/api/auth/register", json={
        "email": unique_email,
        "password": "TestPass123!",
        "full_name": "Expiry Test User",
        "company": "Test Company",
    })
    assert response.status_code == 200, f"Registration failed: {response.text}"
    data = response.json()
    return data["user"]["id"], data["access_token"]


def _db():
    return MongoClient(MONGO_URL)[DB_NAME]


def _auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


class TestActiveSubscriptionExpiry:
    def test_lapsed_active_subscription_is_downgraded_to_free(self):
        user_id, token = _register_user()
        db = _db()
        past = datetime.now(timezone.utc) - timedelta(days=1)
        db.subscriptions.update_one(
            {"user_id": user_id},
            {"$set": {
                "user_id": user_id,
                "tier": "premium",
                "billing_cycle": "monthly",
                "status": "active",
                "current_period_start": past - timedelta(days=30),
                "current_period_end": past,
            }},
            upsert=True,
        )

        response = requests.get(f"{BASE_URL}/api/subscriptions/current", headers=_auth_headers(token))
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "free", f"Expected lapsed subscription to downgrade to free, got {data}"

        # The row itself should be self-healed, not just masked at read time.
        stored = db.subscriptions.find_one({"user_id": user_id})
        assert stored["status"] == "expired", f"Expected status 'expired', got {stored['status']}"

    def test_active_subscription_within_period_stays_premium(self):
        user_id, token = _register_user()
        db = _db()
        future = datetime.now(timezone.utc) + timedelta(days=15)
        db.subscriptions.update_one(
            {"user_id": user_id},
            {"$set": {
                "user_id": user_id,
                "tier": "premium",
                "billing_cycle": "monthly",
                "status": "active",
                "current_period_start": datetime.now(timezone.utc) - timedelta(days=15),
                "current_period_end": future,
            }},
            upsert=True,
        )

        response = requests.get(f"{BASE_URL}/api/subscriptions/current", headers=_auth_headers(token))
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "premium", f"Expected still-valid subscription to stay premium, got {data}"


class TestTrialExpiry:
    def test_lapsed_trial_is_downgraded_to_free(self):
        user_id, token = _register_user()
        db = _db()
        past = datetime.now(timezone.utc) - timedelta(hours=1)
        db.subscriptions.update_one(
            {"user_id": user_id},
            {"$set": {
                "user_id": user_id,
                "tier": "premium",
                "status": "trialing",
                "trial_ends_at": past,
                "had_trial": True,
            }},
            upsert=True,
        )

        response = requests.get(f"{BASE_URL}/api/subscriptions/current", headers=_auth_headers(token))
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "free", f"Expected lapsed trial to downgrade to free, got {data}"

        stored = db.subscriptions.find_one({"user_id": user_id})
        assert stored["status"] == "trial_expired", f"Expected status 'trial_expired', got {stored['status']}"

    def test_trial_still_within_window_stays_premium(self):
        user_id, token = _register_user()
        db = _db()
        future = datetime.now(timezone.utc) + timedelta(days=3)
        db.subscriptions.update_one(
            {"user_id": user_id},
            {"$set": {
                "user_id": user_id,
                "tier": "premium",
                "status": "trialing",
                "trial_ends_at": future,
                "had_trial": True,
            }},
            upsert=True,
        )

        response = requests.get(f"{BASE_URL}/api/subscriptions/current", headers=_auth_headers(token))
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "premium", f"Expected active trial to stay premium, got {data}"


class TestSubscriptionWithNoDeadline:
    def test_active_subscription_with_no_period_end_is_not_expired(self):
        """A subscription with no current_period_end at all (e.g. a legacy/manual
        grant) must never be treated as expired just because there's nothing to
        compare — only a confirmed-past date should downgrade it."""
        user_id, token = _register_user()
        db = _db()
        db.subscriptions.update_one(
            {"user_id": user_id},
            {"$set": {
                "user_id": user_id,
                "tier": "premium",
                "status": "active",
            }},
            upsert=True,
        )

        response = requests.get(f"{BASE_URL}/api/subscriptions/current", headers=_auth_headers(token))
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "premium", f"Expected subscription with no deadline to stay premium, got {data}"
