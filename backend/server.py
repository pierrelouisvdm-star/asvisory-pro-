from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection — single shared client with production-safe timeouts
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(
    mongo_url,
    serverSelectionTimeoutMS=10000,
    connectTimeoutMS=10000,
    socketTimeoutMS=30000,
)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(
    title="AdvisoryPro API",
    description="Financial Advisor Suite - Backend API",
    version="1.0.0"
)

# Rate limiting for the OpenAI-backed endpoints (receipt OCR, voice, AI chat) —
# see utils/rate_limit.py for why it's keyed by user id, not just IP.
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from utils.rate_limit import limiter

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Import routes
from routes.auth import router as auth_router
from routes.clients import router as clients_router
from routes.calculations import router as calculations_router
from routes.tools import router as tools_router
from routes.portfolio import router as portfolio_router
from routes.subscriptions import router as subscriptions_router
from routes.market import router as market_router
from routes.ai_advisor import router as ai_advisor_router
from routes.coupons import router as coupons_router
from routes.analytics import router as analytics_router
from routes.net_worth import router as net_worth_router
from routes.audit import router as audit_router
from routes.payments import router as payments_router
from routes.admin import router as admin_router
from routes.transactions import router as transactions_router
from routes.growth import router as growth_router
from routes.voice import router as voice_router
from routes.community import router as community_router
from routes.funds import router as funds_router
from routes.paddle import router as paddle_router

# Include route modules
api_router.include_router(auth_router)
api_router.include_router(clients_router)
api_router.include_router(calculations_router)
api_router.include_router(tools_router)
api_router.include_router(portfolio_router)
api_router.include_router(subscriptions_router)
api_router.include_router(market_router)
api_router.include_router(ai_advisor_router)
api_router.include_router(coupons_router)
api_router.include_router(analytics_router)
api_router.include_router(net_worth_router)
api_router.include_router(audit_router)
api_router.include_router(payments_router)
api_router.include_router(admin_router)
api_router.include_router(transactions_router)
api_router.include_router(growth_router)
api_router.include_router(voice_router)
api_router.include_router(community_router)
api_router.include_router(funds_router)
api_router.include_router(paddle_router)

# Health check endpoint
@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "advisorypro-api"}

# Stripe webhook endpoint
from fastapi import Request
from utils.emergent_compat import StripeCheckout
import stripe as stripe_sdk
from utils.stripe_subscription_events import (
    handle_invoice_payment_succeeded,
    handle_invoice_payment_failed,
    handle_subscription_deleted,
)

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """
    Handle Stripe webhook events — both the initial checkout.session.completed
    (kept for the one-time-payment legacy shape, and as a cheap idempotent
    mirror of what the success-page poll already does for subscriptions) and
    the real recurring-billing lifecycle events, which have no success page
    to fall back on since no customer is present when they fire:
    invoice.payment_succeeded (renewal), invoice.payment_failed (a renewal
    charge failed), customer.subscription.deleted (canceled).
    """
    api_key = os.environ.get("STRIPE_API_KEY")
    if not api_key:
        return {"status": "error", "message": "Stripe not configured"}

    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)

    body = await request.body()
    signature = request.headers.get("Stripe-Signature")

    try:
        event = stripe_checkout.construct_event(body, signature)
        event_type = event["type"] if isinstance(event, dict) else event.type
        data_object = (event["data"]["object"] if isinstance(event, dict) else event.data.object)

        if event_type == "checkout.session.completed":
            payment_status = data_object.get("payment_status") if isinstance(data_object, dict) else getattr(data_object, "payment_status", None)
            session_id = data_object.get("id") if isinstance(data_object, dict) else getattr(data_object, "id", None)
            if payment_status == "paid" and session_id:
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"payment_status": "paid", "status": "complete"}}
                )
        elif event_type == "invoice.payment_succeeded":
            await handle_invoice_payment_succeeded(db, data_object, stripe_sdk)
        elif event_type == "invoice.payment_failed":
            await handle_invoice_payment_failed(db, data_object)
        elif event_type == "customer.subscription.deleted":
            await handle_subscription_deleted(db, data_object)

        return {"status": "success", "event_type": event_type}
    except Exception as e:
        logging.getLogger(__name__).error(f"Stripe webhook processing failed: {e}")
        return {"status": "error", "message": str(e)}

# Include the main router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db_client():
    """Create database indexes on startup — wrapped in try/except so startup never hangs."""
    try:
        # User indexes
        await db.users.create_index("email", unique=True)
        await db.users.create_index("id", unique=True)
        
        # Client indexes
        await db.clients.create_index("id", unique=True)
        await db.clients.create_index("advisor_id")
        await db.clients.create_index([("advisor_id", 1), ("created_at", -1)])
        
        # Calculation indexes
        await db.calculations.create_index("id", unique=True)
        await db.calculations.create_index([("client_id", 1), ("created_at", -1)])
        await db.calculations.create_index([("advisor_id", 1), ("calculator_type", 1)])
        
        # Financial analysis indexes
        await db.financial_analyses.create_index("client_id", unique=True)
        
        # Goals indexes
        await db.goals.create_index("id", unique=True)
        await db.goals.create_index([("client_id", 1), ("priority", 1)])
        
        # Meetings indexes
        await db.meetings.create_index("id", unique=True)
        await db.meetings.create_index([("client_id", 1), ("meeting_date", -1)])
        
        # Reviews indexes
        await db.reviews.create_index("client_id", unique=True)
        await db.reviews.create_index([("advisor_id", 1), ("next_review_date", 1)])
        
        # Portfolio indexes
        await db.portfolios.create_index("client_id", unique=True)
        
        # Loan comparisons indexes
        await db.loan_comparisons.create_index("id", unique=True)
        await db.loan_comparisons.create_index([("client_id", 1), ("created_at", -1)])
        
        logger.info("Database indexes created successfully")
    except Exception as e:
        # Log but don't block startup — indexes can be created on first use
        logger.warning(f"Database index creation skipped (will retry on use): {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
