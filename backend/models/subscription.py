from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone
from enum import Enum

class SubscriptionTier(str, Enum):
    FREE = "free"
    PREMIUM = "premium"

class BillingCycle(str, Enum):
    MONTHLY = "monthly"
    ANNUAL = "annual"
    LIFETIME = "lifetime"

# Pricing configuration, per jurisdiction currency (ZAR for South Africa, USD for USA)
PRICING = {
    SubscriptionTier.FREE: {
        BillingCycle.MONTHLY: {"zar": 0.0, "usd": 0.0},
        BillingCycle.ANNUAL: {"zar": 0.0, "usd": 0.0},
    },
    SubscriptionTier.PREMIUM: {
        BillingCycle.MONTHLY: {"zar": 299.0, "usd": 19.99},
        BillingCycle.ANNUAL: {"zar": 2499.0, "usd": 199.99},  # ZAR: ~R1,089 saved vs monthly; USD: ~$40 saved vs monthly
    },
}

# Founding-member promo: the first FOUNDING_MEMBER_LIMIT_PER_JURISDICTION
# Premium subscribers IN EACH JURISDICTION (SA and US counted separately)
# get a discounted price — on EITHER billing cycle — locked in for every
# future renewal, plus priority support and a seat in the private Founding
# Advisor Network. 200 SA + 200 US = 400 combined, shown as a single total
# in marketing copy but gated per jurisdiction. The monthly and annual
# founding prices share the SAME 200-per-jurisdiction pool (one founding
# member counts toward the cap regardless of which cycle they joined on) —
# count_founding_members_by_currency (utils/founding.py) counts the
# founding_member flag alone, with no cycle dimension.
FOUNDING_MEMBER_LIMIT_PER_JURISDICTION = 200
FOUNDING_MEMBER_LIMIT = FOUNDING_MEMBER_LIMIT_PER_JURISDICTION * 2  # 400 — combined total, for display only
# Monthly: ~25% off the $19.99/R299 standard rate ($14.99; R224 is the
# closest whole-Rand approximation to a matching 25% off R299).
# Annual figures unchanged from the original annual-only founding promo.
FOUNDING_PRICING = {
    BillingCycle.MONTHLY: {"zar": 224.0, "usd": 14.99},
    BillingCycle.ANNUAL: {"zar": 1499.0, "usd": 149.0},
}

# Advisory Pro Founders Network: the first COMMUNITY_MEMBER_LIMIT paying
# Premium subscribers (any billing cycle, any price) get a permanent,
# sequential Founding Member number (e.g. "Founding Member #0047") and a
# lighter listing in the advisor directory. Founding-price members (above)
# are always included in this pool too, regardless of signup order. Shared
# globally across SA and US, same as the founding-price promo.
COMMUNITY_MEMBER_LIMIT = 1000

# Feature access configuration
TIER_FEATURES = {
    SubscriptionTier.FREE: {
        "calculators": ["future_value", "compound_interest", "bond", "car_finance", "emergency_fund", "fire_calculator", "paycheck"],
        "max_clients": 0,
        "pdf_reports": False,
        "advanced_tools": False,
        "market_tracker": False,
        "goal_planner": False,
        "meeting_scheduler": False,
        "portfolio_tracker": False,
    },
    SubscriptionTier.PREMIUM: {
        "calculators": "all",
        "max_clients": -1,  # Unlimited
        "pdf_reports": True,
        "advanced_tools": True,
        "market_tracker": True,
        "goal_planner": True,
        "meeting_scheduler": True,
        "portfolio_tracker": True,
    },
}

class SubscriptionCreate(BaseModel):
    tier: SubscriptionTier
    billing_cycle: BillingCycle

class SubscriptionResponse(BaseModel):
    id: str
    user_id: str
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    status: str
    current_period_start: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    created_at: datetime
    
class PaymentTransactionCreate(BaseModel):
    user_id: str
    email: str
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    amount: float
    currency: str = "zar"

class PaymentTransactionResponse(BaseModel):
    id: str
    user_id: str
    session_id: str
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    amount: float
    currency: str
    status: str
    payment_status: str
    created_at: datetime

class CheckoutRequest(BaseModel):
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    origin_url: str
    jurisdiction: str = "ZA"  # "ZA" or "US" — determines currency (zar/usd)

class CheckoutResponse(BaseModel):
    checkout_url: str
    session_id: str

class UserSubscriptionInfo(BaseModel):
    tier: SubscriptionTier
    billing_cycle: Optional[BillingCycle] = None
    status: str
    features: dict
    trial_ends_at: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    founding_member: bool = False
    community_member: bool = False
    founder_number: Optional[int] = None
    priority_support: bool = False
    currency: Optional[str] = None
    payment_method: Optional[str] = None
    last_payment_amount: Optional[float] = None
    founding_price: Optional[float] = None
    refund_eligible: bool = False
    refund_deadline: Optional[datetime] = None
