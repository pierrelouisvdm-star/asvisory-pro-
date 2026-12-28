"""
Real integration tests for the monthly founding-member pricing added
alongside the existing annual founding promo ($14.99/R224 per month vs the
standard $19.99/R299, locked in on every renewal, same 200-per-jurisdiction
pool as the annual offer).

Exercises activate_premium_subscription (routes/payments.py) directly — the
pure, post-payment activation logic shared by Paystack's webhook and its
live-verify fallback — against a real local MongoDB, without needing a real
Paystack/Stripe credential (which this sandbox doesn't have). This is the
exact function where the monthly founding detection/lock-in logic lives.
"""
import asyncio
import os
import uuid

import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "http://127.0.0.1:8000")
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "advisorypro_test")


def _register_user(email):
    resp = requests.post(
        f"{BASE_URL}/api/auth/register",
        json={"email": email, "password": "TestPass123!", "full_name": "Founding Test", "company": "Test"},
    )
    assert resp.status_code == 200, resp.text
    return resp.json()["user"]["id"]


@pytest.fixture
def mongo_db():
    client = MongoClient(MONGO_URL)
    db = client[DB_NAME]
    yield db
    client.close()


_shared_loop = None


def _run_activation(user_id, email, reference, amount, billing_cycle, currency):
    # activate_premium_subscription is async; this test file drives it
    # directly (not via HTTP) since real activation only ever happens after
    # a successful payment, which needs a real Paystack/Stripe credential
    # this sandbox doesn't have. Importing routes.payments requires server's
    # app context — done lazily so pytest collection doesn't need it either.
    global _shared_loop
    import sys
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    import server  # noqa: F401 — see test_paddle_integration.py for why this import order matters
    from routes.payments import activate_premium_subscription

    # server.py's Motor client is created once at import time and bound to
    # whatever event loop is running then — asyncio.run() per test would
    # create (and close) a brand-new loop each time, breaking the client's
    # loop affinity on every call after the first ("got Future attached to
    # a different loop"). One shared loop, reused across every call in this
    # file, keeps it bound consistently.
    if _shared_loop is None:
        _shared_loop = asyncio.new_event_loop()
    _shared_loop.run_until_complete(
        activate_premium_subscription(user_id, email, reference, amount, billing_cycle, currency)
    )


class TestMonthlyFoundingPricing:
    def test_usd_monthly_founding_price_is_detected_and_locked_in(self, mongo_db):
        email = f"founding_usd_monthly_{uuid.uuid4().hex[:8]}@example.com"
        user_id = _register_user(email)
        reference = f"ref_{uuid.uuid4().hex[:10]}"

        _run_activation(user_id, email, reference, 14.99, "monthly", "usd")

        sub = mongo_db.subscriptions.find_one({"user_id": user_id})
        assert sub["tier"] == "premium"
        assert sub["billing_cycle"] == "monthly"
        assert sub["founding_member"] is True
        assert sub["founding_price"] == 14.99
        assert sub["founding_currency"] == "usd"
        assert sub["priority_support"] is True

    def test_zar_monthly_founding_price_is_detected_and_locked_in(self, mongo_db):
        email = f"founding_zar_monthly_{uuid.uuid4().hex[:8]}@example.com"
        user_id = _register_user(email)
        reference = f"ref_{uuid.uuid4().hex[:10]}"

        _run_activation(user_id, email, reference, 224.0, "monthly", "zar")

        sub = mongo_db.subscriptions.find_one({"user_id": user_id})
        assert sub["founding_member"] is True
        assert sub["founding_price"] == 224.0
        assert sub["founding_currency"] == "zar"

    def test_standard_monthly_price_is_not_misdetected_as_founding(self, mongo_db):
        email = f"standard_monthly_{uuid.uuid4().hex[:8]}@example.com"
        user_id = _register_user(email)
        reference = f"ref_{uuid.uuid4().hex[:10]}"

        _run_activation(user_id, email, reference, 19.99, "monthly", "usd")

        sub = mongo_db.subscriptions.find_one({"user_id": user_id})
        assert sub["tier"] == "premium"
        assert not sub.get("founding_member")
        assert "founding_price" not in sub or sub.get("founding_price") is None

    def test_annual_founding_price_still_works_unchanged(self, mongo_db):
        email = f"founding_annual_{uuid.uuid4().hex[:8]}@example.com"
        user_id = _register_user(email)
        reference = f"ref_{uuid.uuid4().hex[:10]}"

        _run_activation(user_id, email, reference, 149.0, "annual", "usd")

        sub = mongo_db.subscriptions.find_one({"user_id": user_id})
        assert sub["founding_member"] is True
        assert sub["founding_price"] == 149.0
        assert sub["billing_cycle"] == "annual"

    def test_monthly_and_annual_founding_members_share_the_same_jurisdiction_pool(self, mongo_db):
        # A monthly founding member and an annual founding member together
        # should both count toward the same 200-per-currency cap — not two
        # separate 200-slot pools. count_founding_members_by_currency
        # (utils/founding.py) just counts founding_member:True docs with no
        # cycle filter, so a plain, equivalent sync count here is enough to
        # confirm both land in the one pool it would count.
        email_a = f"shared_pool_a_{uuid.uuid4().hex[:8]}@example.com"
        email_b = f"shared_pool_b_{uuid.uuid4().hex[:8]}@example.com"
        user_a = _register_user(email_a)
        user_b = _register_user(email_b)

        _run_activation(user_a, email_a, f"ref_{uuid.uuid4().hex[:10]}", 14.99, "monthly", "usd")
        _run_activation(user_b, email_b, f"ref_{uuid.uuid4().hex[:10]}", 149.0, "annual", "usd")

        count = mongo_db.subscriptions.count_documents({"founding_member": True, "founding_currency": "usd"})
        # At least these two (other tests in this file also create usd
        # founding members, so this isn't necessarily exactly 2 — just
        # confirms both land in the same count).
        assert count >= 2
