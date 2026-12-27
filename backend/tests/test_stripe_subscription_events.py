"""
Unit tests for utils/stripe_subscription_events.py's field extraction.

Stripe has used two different shapes for where an Invoice's subscription ID
lives, depending on API version: a top-level "subscription" field (older),
or nested under "parent.subscription_details.subscription" (current, per
Stripe's own docs as of this writing). Both are tested here as plain dicts
(no live Stripe call, no server needed) since the real account's actual
shape still needs confirming against a real test-mode event — see the
Paddle/Stripe testing task notes for that live check.
"""
from utils.stripe_subscription_events import extract_subscription_id, extract_billing_period


class TestExtractSubscriptionId:
    def test_legacy_top_level_subscription_field(self):
        invoice = {"subscription": "sub_legacy123"}
        assert extract_subscription_id(invoice) == "sub_legacy123"

    def test_current_nested_parent_shape(self):
        invoice = {
            "parent": {
                "type": "subscription_details",
                "subscription_details": {"subscription": "sub_nested456"},
            }
        }
        assert extract_subscription_id(invoice) == "sub_nested456"

    def test_missing_subscription_returns_none(self):
        invoice = {"id": "in_123"}
        assert extract_subscription_id(invoice) is None

    def test_subscription_as_expanded_object(self):
        invoice = {"subscription": {"id": "sub_expanded789"}}
        assert extract_subscription_id(invoice) == "sub_expanded789"


class TestExtractBillingPeriod:
    def test_line_item_period_preferred(self):
        invoice = {
            "lines": {"data": [{"period": {"start": 1700000000, "end": 1702592000}}]},
            "period_start": 1,
            "period_end": 2,
        }
        period = extract_billing_period(invoice)
        assert period is not None
        assert period["start"].timestamp() == 1700000000
        assert period["end"].timestamp() == 1702592000

    def test_falls_back_to_invoice_level_period(self):
        invoice = {"period_start": 1700000000, "period_end": 1702592000}
        period = extract_billing_period(invoice)
        assert period is not None
        assert period["start"].timestamp() == 1700000000
        assert period["end"].timestamp() == 1702592000

    def test_no_period_anywhere_returns_none(self):
        invoice = {"id": "in_123"}
        assert extract_billing_period(invoice) is None
