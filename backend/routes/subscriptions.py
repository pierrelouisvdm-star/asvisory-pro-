from fastapi import APIRouter, HTTPException, Depends, Request
from datetime import datetime, timezone, timedelta
from typing import Optional
import os
from dotenv import load_dotenv
from bson import ObjectId

load_dotenv()

from utils.emergent_compat import (
    StripeCheckout,
    CheckoutSessionRequest,
    CheckoutSessionResponse
)

from models.subscription import (
    SubscriptionTier, BillingCycle, PRICING, TIER_FEATURES,
    FOUNDING_PRICING, FOUNDING_MEMBER_LIMIT, FOUNDING_MEMBER_LIMIT_PER_JURISDICTION, COMMUNITY_MEMBER_LIMIT,
    CheckoutRequest, CheckoutResponse, UserSubscriptionInfo,
    SubscriptionResponse
)
from utils.auth import get_current_user
from utils.founding import count_founding_members_by_currency, count_combined_community_members, compute_community_grant
from utils.refunds import get_refund_eligibility
from server import db

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])

# Trial period in days
TRIAL_DAYS = 7

async def get_user_subscription(user_id: str) -> dict:
    """
    Get user's current subscription or return free tier.

    A row with status "active"/"trialing" is only actually entitled while
    its period hasn't lapsed — a Stripe subscription whose renewal charge
    never arrives (webhook delivery failure, or simply no recurring billing
    at all, which was the case before this app had real Stripe
    Subscriptions) must not grant Premium forever just because nothing ever
    flipped its status. This check is the one thing that makes
    current_period_end / trial_ends_at mean anything.
    """
    subscription = await db.subscriptions.find_one(
        {"user_id": user_id, "status": {"$in": ["active", "trialing"]}},
        {"_id": 0}
    )
    if subscription:
        now = datetime.now(timezone.utc)
        deadline = subscription.get("trial_ends_at") if subscription.get("status") == "trialing" else subscription.get("current_period_end")
        if isinstance(deadline, datetime):
            if deadline.tzinfo is None:
                deadline = deadline.replace(tzinfo=timezone.utc)
            if deadline < now:
                expired_status = "trial_expired" if subscription.get("status") == "trialing" else "expired"
                await db.subscriptions.update_one(
                    {"user_id": user_id},
                    {"$set": {"status": expired_status, "updated_at": now}}
                )
                subscription = None
        if subscription:
            return subscription
    return {
        "user_id": user_id,
        "tier": SubscriptionTier.FREE,
        "status": "active",
        "features": TIER_FEATURES[SubscriptionTier.FREE]
    }

async def check_feature_access(user_id: str, feature: str) -> bool:
    """Check if user has access to a specific feature"""
    subscription = await get_user_subscription(user_id)
    tier = subscription.get("tier", SubscriptionTier.FREE)
    features = TIER_FEATURES.get(tier, TIER_FEATURES[SubscriptionTier.FREE])
    return features.get(feature, False)

@router.get("/current", response_model=UserSubscriptionInfo)
async def get_current_subscription(current_user: dict = Depends(get_current_user)):
    """Get current user's subscription info"""
    user_id = current_user["id"]
    subscription = await get_user_subscription(user_id)
    tier = subscription.get("tier", SubscriptionTier.FREE)
    refund_eligible, refund_deadline = get_refund_eligibility(subscription)

    return UserSubscriptionInfo(
        tier=tier,
        billing_cycle=subscription.get("billing_cycle"),
        status=subscription.get("status", "active"),
        features=TIER_FEATURES.get(tier, TIER_FEATURES[SubscriptionTier.FREE]),
        trial_ends_at=subscription.get("trial_ends_at"),
        current_period_end=subscription.get("current_period_end"),
        founding_member=subscription.get("founding_member", False),
        community_member=subscription.get("community_member", False),
        founder_number=subscription.get("founder_number"),
        priority_support=subscription.get("priority_support", False),
        currency=subscription.get("currency"),
        payment_method=subscription.get("payment_method"),
        last_payment_amount=subscription.get("last_payment_amount"),
        founding_price=subscription.get("founding_price"),
        refund_eligible=refund_eligible,
        refund_deadline=refund_deadline,
    )

@router.post("/checkout", response_model=CheckoutResponse)
async def create_checkout_session(
    request: Request,
    checkout_data: CheckoutRequest,
    current_user: dict = Depends(get_current_user)
):
    """Create a Stripe checkout session for subscription"""
    user_id = current_user["id"]
    user_email = current_user["email"]
    
    # Get price from server-side config (never from frontend)
    tier = checkout_data.tier
    billing_cycle = checkout_data.billing_cycle
    
    if tier == SubscriptionTier.FREE:
        raise HTTPException(status_code=400, detail="Cannot checkout for free tier")

    currency = "usd" if checkout_data.jurisdiction == "US" else "zar"
    amount = PRICING[tier][billing_cycle][currency]

    founding_prices_for_cycle = FOUNDING_PRICING.get(billing_cycle, {})
    if currency in founding_prices_for_cycle:
        existing_sub = await db.subscriptions.find_one({"user_id": user_id})
        if existing_sub and existing_sub.get("founding_member") and existing_sub.get("founding_currency") == currency:
            # Founding members keep their locked-in price (whichever cycle
            # they originally joined on) on every renewal
            amount = existing_sub["founding_price"]
        else:
            currency_founding_count = await count_founding_members_by_currency(db, currency)
            if currency_founding_count < FOUNDING_MEMBER_LIMIT_PER_JURISDICTION:
                amount = founding_prices_for_cycle[currency]

    # Initialize Stripe
    api_key = os.environ.get("STRIPE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Payment system not configured")
    
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    # Build URLs from origin
    origin = checkout_data.origin_url.rstrip("/")
    success_url = f"{origin}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/pricing"
    
    # Real recurring billing: monthly/annual become a Stripe subscription
    # (interval "month"/"year") so the customer is actually re-charged on
    # schedule instead of a one-time payment pretending to renew.
    recurring_interval = "month" if billing_cycle == BillingCycle.MONTHLY else "year"

    # Create checkout session
    checkout_request = CheckoutSessionRequest(
        amount=float(amount),
        currency=currency,
        success_url=success_url,
        cancel_url=cancel_url,
        mode="subscription",
        recurring_interval=recurring_interval,
        metadata={
            "user_id": user_id,
            "user_email": user_email,
            "tier": tier.value,
            "billing_cycle": billing_cycle.value
        }
    )

    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)

    # Create pending transaction record
    transaction = {
        "user_id": user_id,
        "email": user_email,
        "session_id": session.session_id,
        "tier": tier.value,
        "billing_cycle": billing_cycle.value,
        "amount": amount,
        "currency": currency,
        "status": "pending",
        "payment_status": "initiated",
        "created_at": datetime.now(timezone.utc)
    }
    await db.payment_transactions.insert_one(transaction)
    
    return CheckoutResponse(
        checkout_url=session.url,
        session_id=session.session_id
    )

@router.get("/checkout/status/{session_id}")
async def get_checkout_status(
    request: Request,
    session_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Check payment status and activate subscription if paid"""
    api_key = os.environ.get("STRIPE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Payment system not configured")
    
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    status = await stripe_checkout.get_checkout_status(session_id)
    
    # Get transaction from DB
    transaction = await db.payment_transactions.find_one({"session_id": session_id})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # If already processed, don't process again
    if transaction.get("payment_status") == "paid":
        return {
            "status": "complete",
            "payment_status": "paid",
            "message": "Subscription already activated"
        }
    
    # Update transaction status
    await db.payment_transactions.update_one(
        {"session_id": session_id},
        {"$set": {
            "status": status.status,
            "payment_status": status.payment_status,
            "updated_at": datetime.now(timezone.utc)
        }}
    )
    
    # If payment successful, activate subscription
    if status.payment_status == "paid":
        tier = SubscriptionTier(transaction["tier"])
        billing_cycle = BillingCycle(transaction["billing_cycle"])
        
        # Calculate period end
        if billing_cycle == BillingCycle.MONTHLY:
            period_end = datetime.now(timezone.utc) + timedelta(days=30)
        else:
            period_end = datetime.now(timezone.utc) + timedelta(days=365)
        
        # Upsert subscription. current_period_end here is just the initial
        # estimate from the moment of checkout — once the subscription is
        # live, the invoice.payment_succeeded webhook (server.py) is the
        # real authority and corrects it to Stripe's own billing-period
        # boundary on every renewal.
        update_fields = {
            "user_id": transaction["user_id"],
            "tier": tier.value,
            "billing_cycle": billing_cycle.value,
            "status": "active",
            "payment_method": "stripe",
            "currency": transaction.get("currency"),
            "current_period_start": datetime.now(timezone.utc),
            "current_period_end": period_end,
            "stripe_subscription_id": status.subscription_id,
            "stripe_customer_id": status.customer_id,
            "last_payment_id": status.session_id,
            "last_payment_amount": transaction.get("amount"),
            "last_payment_date": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        existing_sub = await db.subscriptions.find_one({"user_id": transaction["user_id"]})
        # Tracks the user's first-ever annual charge, for the 7-day refund window — never overwritten on renewal.
        # Mirrors the same convention routes/payments.py (Paystack) and
        # routes/paddle.py already use, so get_refund_eligibility() works
        # identically regardless of which processor the athlete paid with.
        if billing_cycle == BillingCycle.ANNUAL and not (existing_sub or {}).get("first_annual_payment_at"):
            update_fields["first_annual_payment_at"] = datetime.now(timezone.utc)
            update_fields["first_annual_payment_id"] = status.session_id
        transaction_currency = transaction.get("currency")
        founding_prices_for_cycle = FOUNDING_PRICING.get(billing_cycle, {})
        is_founding_payment = (
            transaction_currency in founding_prices_for_cycle
            and transaction.get("amount") == founding_prices_for_cycle[transaction_currency]
        )
        if is_founding_payment:
            update_fields.update({
                "founding_member": True,
                "founding_price": founding_prices_for_cycle[transaction_currency],
                "founding_currency": transaction_currency,
                "priority_support": True,
            })
        update_fields.update(await compute_community_grant(db, existing_sub, is_founding_payment))

        await db.subscriptions.update_one(
            {"user_id": transaction["user_id"]},
            {"$set": update_fields},
            upsert=True
        )
        
        return {
            "status": "complete",
            "payment_status": "paid",
            "tier": tier.value,
            "billing_cycle": billing_cycle.value,
            "amount": transaction["amount"],
            "currency": transaction.get("currency"),
            "message": "Subscription activated successfully"
        }
    
    return {
        "status": status.status,
        "payment_status": status.payment_status
    }

@router.post("/start-trial")
async def start_free_trial(
    tier: SubscriptionTier,
    current_user: dict = Depends(get_current_user)
):
    """Start a free trial for a paid tier"""
    user_id = current_user["id"]
    
    if tier == SubscriptionTier.FREE:
        raise HTTPException(status_code=400, detail="Cannot trial free tier")
    
    # Check if user already had a trial
    existing = await db.subscriptions.find_one({
        "user_id": user_id,
        "had_trial": True
    })
    if existing:
        raise HTTPException(status_code=400, detail="Trial already used")

    trial_end = datetime.now(timezone.utc) + timedelta(days=TRIAL_DAYS)

    await db.subscriptions.update_one(
        {"user_id": user_id},
        {"$set": {
            "user_id": user_id,
            "tier": tier.value,
            "status": "trialing",
            "trial_ends_at": trial_end,
            "had_trial": True,
            "created_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )
    
    return {
        "message": f"Free {TRIAL_DAYS}-day trial started",
        "tier": tier.value,
        "trial_ends_at": trial_end
    }

@router.get("/pricing")
async def get_pricing():
    """Get pricing information for all tiers"""
    return {
        "tiers": [
            {
                "tier": SubscriptionTier.FREE.value,
                "name": "Free",
                "monthly_price_zar": 0,
                "annual_price_zar": 0,
                "monthly_price_usd": 0,
                "annual_price_usd": 0,
                "features": TIER_FEATURES[SubscriptionTier.FREE],
                "description": "Basic calculators to get started"
            },
            {
                "tier": SubscriptionTier.PREMIUM.value,
                "name": "Premium",
                "monthly_price_zar": PRICING[SubscriptionTier.PREMIUM][BillingCycle.MONTHLY]["zar"],
                "annual_price_zar": PRICING[SubscriptionTier.PREMIUM][BillingCycle.ANNUAL]["zar"],
                "monthly_price_usd": PRICING[SubscriptionTier.PREMIUM][BillingCycle.MONTHLY]["usd"],
                "annual_price_usd": PRICING[SubscriptionTier.PREMIUM][BillingCycle.ANNUAL]["usd"],
                "features": TIER_FEATURES[SubscriptionTier.PREMIUM],
                "description": "Everything you need for financial planning and tracking"
            }
        ],
        "trial_days": TRIAL_DAYS
    }

@router.get("/founding-status")
async def get_founding_status():
    """Remaining founding-member discount slots, gated per jurisdiction (200 SA + 200 US)"""
    zar_used = await count_founding_members_by_currency(db, "zar")
    usd_used = await count_founding_members_by_currency(db, "usd")
    zar_remaining = max(0, FOUNDING_MEMBER_LIMIT_PER_JURISDICTION - zar_used)
    usd_remaining = max(0, FOUNDING_MEMBER_LIMIT_PER_JURISDICTION - usd_used)
    return {
        "limit": FOUNDING_MEMBER_LIMIT,
        "limit_per_jurisdiction": FOUNDING_MEMBER_LIMIT_PER_JURISDICTION,
        "remaining": zar_remaining + usd_remaining,
        "zar": {
            "monthly_price": FOUNDING_PRICING[BillingCycle.MONTHLY]["zar"],
            "annual_price": FOUNDING_PRICING[BillingCycle.ANNUAL]["zar"],
            "remaining": zar_remaining,
        },
        "usd": {
            "monthly_price": FOUNDING_PRICING[BillingCycle.MONTHLY]["usd"],
            "annual_price": FOUNDING_PRICING[BillingCycle.ANNUAL]["usd"],
            "remaining": usd_remaining,
        },
    }


@router.get("/community-status")
async def get_community_status():
    """Remaining seats in the lighter 'first 1,000' community tier, shared globally across SA and US"""
    used = await count_combined_community_members(db)
    remaining = max(0, COMMUNITY_MEMBER_LIMIT - used)
    return {
        "limit": COMMUNITY_MEMBER_LIMIT,
        "used": used,
        "remaining": remaining,
    }
