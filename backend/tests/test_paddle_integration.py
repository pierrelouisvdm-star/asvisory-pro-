"""
Unit tests for the Paddle webhook signature verification and billing-period
parsing in routes/paddle.py. These don't need a live Paddle account — they
test the pure logic against the exact shapes documented at
developer.paddle.com (Paddle-Signature: "ts=<ts>;h1=<hmac-sha256 hex>" over
"{ts}:{raw_body}").
"""
import hashlib
import hmac

# server.py imports every route module (including routes.paddle) at import
# time, and routes.paddle imports `db` back from server — importing
# routes.paddle directly, before server has been imported at all, hits that
# cycle mid-init. Importing server first (as the real app always does)
# avoids it; after that, routes.paddle is already a fully-initialized
# module in sys.modules.
import server  # noqa: F401
from routes.paddle import _verify_paddle_signature, _parse_billing_period
import routes.paddle as paddle_module


def _sign(secret: str, ts: str, body: bytes) -> str:
    signed_payload = f"{ts}:{body.decode('utf-8')}".encode("utf-8")
    h1 = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
    return f"ts={ts};h1={h1}"


class TestPaddleSignatureVerification:
    def test_valid_signature_accepted(self, monkeypatch):
        monkeypatch.setattr(paddle_module, "PADDLE_WEBHOOK_SECRET", "whsec_test_123")
        body = b'{"event_type": "transaction.completed"}'
        header = _sign("whsec_test_123", "1700000000", body)
        assert _verify_paddle_signature(body, header) is True

    def test_tampered_body_rejected(self, monkeypatch):
        monkeypatch.setattr(paddle_module, "PADDLE_WEBHOOK_SECRET", "whsec_test_123")
        body = b'{"event_type": "transaction.completed"}'
        header = _sign("whsec_test_123", "1700000000", body)
        tampered_body = b'{"event_type": "subscription.canceled"}'
        assert _verify_paddle_signature(tampered_body, header) is False

    def test_wrong_secret_rejected(self, monkeypatch):
        monkeypatch.setattr(paddle_module, "PADDLE_WEBHOOK_SECRET", "whsec_test_123")
        body = b'{"event_type": "transaction.completed"}'
        header = _sign("wrong_secret", "1700000000", body)
        assert _verify_paddle_signature(body, header) is False

    def test_missing_secret_rejected(self, monkeypatch):
        monkeypatch.setattr(paddle_module, "PADDLE_WEBHOOK_SECRET", "")
        body = b'{"event_type": "transaction.completed"}'
        header = _sign("whsec_test_123", "1700000000", body)
        assert _verify_paddle_signature(body, header) is False

    def test_malformed_header_rejected(self, monkeypatch):
        monkeypatch.setattr(paddle_module, "PADDLE_WEBHOOK_SECRET", "whsec_test_123")
        body = b'{"event_type": "transaction.completed"}'
        assert _verify_paddle_signature(body, "not-a-valid-header") is False


class TestParseBillingPeriod:
    def test_valid_period_parsed(self):
        transaction = {
            "billing_period": {
                "starts_at": "2026-01-01T00:00:00.000000Z",
                "ends_at": "2026-02-01T00:00:00.000000Z",
            }
        }
        period = _parse_billing_period(transaction)
        assert period is not None
        assert period["start"].year == 2026 and period["start"].month == 1
        assert period["end"].month == 2

    def test_missing_period_returns_none(self):
        assert _parse_billing_period({}) is None
