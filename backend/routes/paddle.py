"""
Paddle Billing integration — a manually-built alternative to Stripe for US
Premium checkout (not a replacement; Stripe stays the default on the
Pricing page). Built directly against Paddle's REST API, verified against
Paddle's own developer docs (developer.paddle.com) rather than guessed:
  - POST /customers, GET /customers?email=...        (find-or-create a customer)
  - POST /transactions                                (inline/non-catalog price,
                                                         collection_mode=automatic)
  - Paddle.js Checkout.open({ transactionId })         (frontend overlay)
  - Webhook: Paddle-Signature header, HMAC-SHA256 over "{ts}:{raw_body}"
  - transaction.completed fires for BOTH the first payment and every
    renewal — origin="subscription_recurring" marks a renewal, and
    `subscription_id` links a transaction back to its Paddle subscription.
    custom_data is NOT assumed to carry over onto Paddle's own
    auto-generated renewal transactions, so renewals are correlated by
    paddle_subscription_id (stored at first activation), exactly like the
    Stripe integration's stripe_subscription_id — custom_data.user_id is
    only used as the one-time fallback for the very first transaction.
"""
from fastapi import APIRouter, Request, HTTPException, Depends
from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
import hashlib
import hmac
import logging
import os
import httpx

from models.subscription import SubscriptionTier, BillingCycle, PRICING, FOUNDING_PRICING, FOUNDING_MEMBER_LIMIT_PER_JURISDICTION
from utils.auth import get_current_user
from utils.founding import count_founding_members_by_currency, compute_community_grant
from server import db

router = APIRouter(prefix="/payments/paddle", tags=["Paddle"])
logger = logging.getLogger(__name__)

PADDLE_API_KEY = os.environ.get("PADDLE_API_KEY", "")
PADDLE_WEBHOOK_SECRET = os.environ.get("PADDLE_WEBHOOK_SECRET", "")
# Paddle's sandbox and live environments are entirely separate API hosts,
# not just different keys against one host.
PADDLE_BASE_URL = os.environ.get("PADDLE_BASE_URL", "https://sandbox-api.paddle.com")


class PaddleCheckoutRequest(BaseModel):
    billing_cycle: BillingCycle


def _paddle_headers():
    return {
        "Authorization": f"Bearer {PADDLE_API_KEY}",
        "Content-Type": "application/json",
    }


async def _find_or_create_customer(client: httpx.AsyncClient, email: str) -> str:
    resp = await client.get(
        f"{PADDLE_BASE_URL}/customers",
        headers=_paddle_headers(),
        params={"email": email},
        timeout=30.0,
    )
    resp.raise_for_status()
    existing = resp.json().get("data") or []
    if existing:
        return existing[0]["id"]

    resp = await client.post(
        f"{PADDLE_BASE_URL}/customers",
        headers=_paddle_headers(),
        json={"email": email},
        timeout=30.0,
    )
    resp.raise_for_status()
    return resp.json()["data"]["id"]


@router.post("/checkout")
async def create_paddle_checkout(
    checkout_data: PaddleCheckoutRequest,
    current_user: dict = Depends(get_current_user),
):
    """Create a Paddle transaction for Premium (US/USD only) and return its
    id, for the frontend to open with Paddle.Checkout.open({ transactionId })."""
    if not PADDLE_API_KEY:
        raise HTTPException(status_code=500, detail="Paddle is not configured on this server")

    user_id = current_user["id"]
    user_email = current_user["email"]
    billing_cycle = checkout_data.billing_cycle

    amount = PRICING[SubscriptionTier.PREMIUM][billing_cycle]["usd"]
    founding_price_for_cycle = FOUNDING_PRICING.get(billing_cycle, {}).get("usd")
    if founding_price_for_cycle is not None:
        existing_sub = await db.subscriptions.find_one({"user_id": user_id})
        if existing_sub and existing_sub.get("founding_member") and existing_sub.get("founding_currency") == "usd":
            amount = existing_sub["founding_price"]
        else:
            founding_count = await count_founding_members_by_currency(db, "usd")
            if founding_count < FOUNDING_MEMBER_LIMIT_PER_JURISDICTION:
                amount = founding_price_for_cycle

    interval = "month" if billing_cycle == BillingCycle.MONTHLY else "year"
    amount_minor_units = str(int(round(amount * 100)))

    async with httpx.AsyncClient() as client:
        try:
            customer_id = await _find_or_create_customer(client, user_email)

            resp = await client.post(
                f"{PADDLE_BASE_URL}/transactions",
                headers=_paddle_headers(),
                json={
                    "customer_id": customer_id,
                    "collection_mode": "automatic",
                    "currency_code": "USD",
                    "custom_data": {
                        "user_id": user_id,
                        "billing_cycle": billing_cycle.value,
                    },
                    "items": [{
                        "quantity": 1,
                        "price": {
                            "description": f"AdvisoryPro Premium ({billing_cycle.value})",
                            "unit_price": {"amount": amount_minor_units, "currency_code": "USD"},
                            "billing_cycle": {"interval": interval, "frequency": 1},
                            "tax_mode": "account_setting",
                        },
                    }],
                },
                timeout=30.0,
            )
            resp.raise_for_status()
        except httpx.HTTPStatusError as e:
            logger.error(f"Paddle transaction create failed ({e.response.status_code}): {e.response.text[:500]}")
            raise HTTPException(status_code=502, detail="Payment provider rejected the request")
        except httpx.HTTPError as e:
            logger.error(f"Paddle request failed: {e}")
            raise HTTPException(status_code=502, detail="Payment provider unreachable")

    transaction = resp.json()["data"]

    await db.payment_transactions.insert_one({
        "user_id": user_id,
        "email": user_email,
        "session_id": transaction["id"],
        "tier": SubscriptionTier.PREMIUM.value,
        "billing_cycle": billing_cycle.value,
        "amount": amount,
        "currency": "usd",
        "payment_method": "paddle",
        "status": "pending",
        "payment_status": "initiated",
        "created_at": datetime.now(timezone.utc),
    })

    return {"transaction_id": transaction["id"]}


def _verify_paddle_signature(raw_body: bytes, signature_header: str) -> bool:
    """Paddle-Signature: 'ts=<unix_ts>;h1=<hex hmac-sha256>' over '{ts}:{raw_body}'."""
    if not PADDLE_WEBHOOK_SECRET or not signature_header:
        return False
    parts = dict(p.split("=", 1) for p in signature_header.split(";") if "=" in p)
    ts = parts.get("ts")
    h1 = parts.get("h1")
    if not ts or not h1:
        return False
    signed_payload = f"{ts}:{raw_body.decode('utf-8')}".encode("utf-8")
    expected = hmac.new(PADDLE_WEBHOOK_SECRET.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, h1)


def _parse_billing_period(transaction: dict):
    period = transaction.get("billing_period") or {}
    starts_at = period.get("starts_at")
    ends_at = period.get("ends_at")
    if starts_at and ends_at:
        return {
            "start": datetime.fromisoformat(starts_at.replace("Z", "+00:00")),
            "end": datetime.fromisoformat(ends_at.replace("Z", "+00:00")),
        }
    return None


async def _activate_or_renew_from_transaction(transaction: dict) -> None:
    subscription_id = transaction.get("subscription_id")
    custom_data = transaction.get("custom_data") or {}
    period = _parse_billing_period(transaction)
    now = datetime.now(timezone.utc)

    existing = None
    if subscription_id:
        existing = await db.subscriptions.find_one({"paddle_subscription_id": subscription_id})

    if not existing:
        user_id = custom_data.get("user_id")
        if not user_id:
            logger.error(f"Paddle transaction.completed with no correlatable user: {transaction.get('id')}")
            return
        existing = await db.subscriptions.find_one({"user_id": user_id})
        billing_cycle = custom_data.get("billing_cycle", "monthly")
        if not period:
            duration = timedelta(days=365 if billing_cycle == "annual" else 30)
            period = {"start": now, "end": now + duration}

        update_fields = {
            "user_id": user_id,
            "tier": SubscriptionTier.PREMIUM.value,
            "billing_cycle": billing_cycle,
            "status": "active",
            "payment_method": "paddle",
            "currency": "usd",
            "current_period_start": period["start"],
            "current_period_end": period["end"],
            "paddle_subscription_id": subscription_id,
            "paddle_customer_id": transaction.get("customer_id"),
            "last_payment_id": transaction.get("id"),
            "last_payment_amount": round(
                int(transaction.get("items", [{}])[0].get("price", {}).get("unit_price", {}).get("amount", 0)) / 100,
                2,
            ),
            "last_payment_date": now,
            "updated_at": now,
        }
        # Tracks the user's first-ever annual charge, for the 7-day refund
        # window — mirrors the same convention routes/payments.py
        # (Paystack) and routes/subscriptions.py (Stripe) use, so
        # get_refund_eligibility() works the same for any processor.
        if billing_cycle == "annual" and not (existing or {}).get("first_annual_payment_at"):
            update_fields["first_annual_payment_at"] = now
            update_fields["first_annual_payment_id"] = transaction.get("id")
        founding_price_for_cycle = FOUNDING_PRICING.get(billing_cycle, {}).get("usd")
        is_founding_payment = (
            founding_price_for_cycle is not None
            and transaction.get("items", [{}])[0].get("price", {}).get("unit_price", {}).get("amount") == str(int(round(founding_price_for_cycle * 100)))
        )
        if is_founding_payment:
            update_fields.update({
                "founding_member": True,
                "founding_price": founding_price_for_cycle,
                "founding_currency": "usd",
                "priority_support": True,
            })
        update_fields.update(await compute_community_grant(db, existing, is_founding_payment))

        await db.subscriptions.update_one({"user_id": user_id}, {"$set": update_fields}, upsert=True)
        await db.payment_transactions.update_one(
            {"session_id": transaction.get("id")},
            {"$set": {"status": "complete", "payment_status": "paid"}},
        )
        return

    # Renewal (or a repeat webhook delivery for the same transaction) — just
    # correct the period and make sure status is active again.
    update_fields = {"status": "active", "updated_at": now}
    if period:
        update_fields["current_period_start"] = period["start"]
        update_fields["current_period_end"] = period["end"]
    await db.subscriptions.update_one({"paddle_subscription_id": subscription_id}, {"$set": update_fields})


@router.post("/webhook", include_in_schema=False)
async def paddle_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Paddle-Signature", "")

    if not _verify_paddle_signature(body, signature):
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    import json
    event = json.loads(body)
    event_type = event.get("event_type")
    data = event.get("data") or {}

    try:
        if event_type == "transaction.completed":
            await _activate_or_renew_from_transaction(data)
        elif event_type == "transaction.payment_failed":
            subscription_id = data.get("subscription_id")
            if subscription_id:
                await db.subscriptions.update_one(
                    {"paddle_subscription_id": subscription_id},
                    {"$set": {"status": "past_due", "updated_at": datetime.now(timezone.utc)}},
                )
        elif event_type == "subscription.canceled":
            subscription_id = data.get("id")
            if subscription_id:
                await db.subscriptions.update_one(
                    {"paddle_subscription_id": subscription_id},
                    {"$set": {"status": "canceled", "updated_at": datetime.now(timezone.utc)}},
                )
    except Exception as e:
        logger.error(f"Paddle webhook processing failed ({event_type}): {e}")
        return {"status": "error", "message": str(e)}

    return {"status": "success", "event_type": event_type}
