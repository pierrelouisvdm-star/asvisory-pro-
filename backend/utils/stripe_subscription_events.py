"""
Handlers for the real Stripe subscription lifecycle events — renewal,
failed payment, and cancellation. The initial activation (first successful
checkout) is still handled by the success-page poll in
routes/subscriptions.py's /checkout/status/{session_id}; these three only
ever fire later, with no user present to poll anything, which is exactly
why they have to be handled here instead.

Stripe restructured where the subscription ID and billing period live on
an Invoice object across API versions — some versions expose a top-level
`invoice.subscription` and `invoice.period_start/period_end`, others nest
it under `invoice.parent.subscription_details.subscription` and the real
per-price service period lives on the line item
(`invoice.lines.data[0].period.start/end`). Both shapes are handled here
defensively rather than guessed at from one secondary source — this was
flagged for live confirmation against a real Stripe test-mode event before
being treated as settled; see the task notes for which shape this account's
pinned API version actually sent.
"""
from datetime import datetime, timezone
from typing import Any, Dict, Optional


def _get(obj: Any, key: str, default=None):
    """Read a field whether `obj` is a dict or a Stripe SDK object."""
    if isinstance(obj, dict):
        return obj.get(key, default)
    return getattr(obj, key, default)


def extract_subscription_id(invoice: Any) -> Optional[str]:
    sub_id = _get(invoice, "subscription")
    if sub_id:
        return sub_id if isinstance(sub_id, str) else _get(sub_id, "id")
    parent = _get(invoice, "parent")
    if parent:
        details = _get(parent, "subscription_details")
        if details:
            nested = _get(details, "subscription")
            if nested:
                return nested if isinstance(nested, str) else _get(nested, "id")
    return None


def extract_billing_period(invoice: Any) -> Optional[Dict[str, datetime]]:
    """Return {"start": dt, "end": dt} for the service period this invoice covers."""
    lines = _get(invoice, "lines")
    data = _get(lines, "data") if lines is not None else None
    if data:
        first_line = data[0]
        period = _get(first_line, "period")
        if period:
            start = _get(period, "start")
            end = _get(period, "end")
            if start and end:
                return {
                    "start": datetime.fromtimestamp(start, tz=timezone.utc),
                    "end": datetime.fromtimestamp(end, tz=timezone.utc),
                }
    start = _get(invoice, "period_start")
    end = _get(invoice, "period_end")
    if start and end:
        return {
            "start": datetime.fromtimestamp(start, tz=timezone.utc),
            "end": datetime.fromtimestamp(end, tz=timezone.utc),
        }
    return None


async def handle_invoice_payment_succeeded(db, invoice: Any, stripe_sdk) -> None:
    """Renewal (or first) invoice paid — extend/correct the real billing period."""
    subscription_id = extract_subscription_id(invoice)
    if not subscription_id:
        return

    existing = await db.subscriptions.find_one({"stripe_subscription_id": subscription_id})

    if not existing:
        # Most likely the very first invoice, arriving before the success-page
        # poll has had a chance to write stripe_subscription_id onto the
        # user's row yet. Fall back to the Subscription's own metadata
        # (set at checkout time via subscription_data.metadata) to find the
        # right user rather than dropping the event.
        try:
            stripe_subscription = stripe_sdk.Subscription.retrieve(subscription_id)
        except Exception:
            return
        user_id = (stripe_subscription.get("metadata") or {}).get("user_id") if isinstance(stripe_subscription, dict) else getattr(stripe_subscription, "metadata", {}).get("user_id")
        if not user_id:
            return
        existing = await db.subscriptions.find_one({"user_id": user_id})
        if not existing:
            return

    period = extract_billing_period(invoice)
    update_fields: Dict[str, Any] = {
        "status": "active",
        "stripe_subscription_id": subscription_id,
        "updated_at": datetime.now(timezone.utc),
    }
    if period:
        update_fields["current_period_start"] = period["start"]
        update_fields["current_period_end"] = period["end"]

    await db.subscriptions.update_one(
        {"user_id": existing["user_id"]},
        {"$set": update_fields},
    )


async def handle_invoice_payment_failed(db, invoice: Any) -> None:
    """A renewal charge failed. Mark past_due so expiry enforcement treats it as not entitled."""
    subscription_id = extract_subscription_id(invoice)
    if not subscription_id:
        return

    await db.subscriptions.update_one(
        {"stripe_subscription_id": subscription_id},
        {"$set": {"status": "past_due", "updated_at": datetime.now(timezone.utc)}},
    )


async def handle_subscription_deleted(db, subscription: Any) -> None:
    """The Stripe subscription was canceled (by the customer, or after exhausting retries)."""
    subscription_id = _get(subscription, "id")
    if not subscription_id:
        return

    await db.subscriptions.update_one(
        {"stripe_subscription_id": subscription_id},
        {"$set": {"status": "canceled", "updated_at": datetime.now(timezone.utc)}},
    )
