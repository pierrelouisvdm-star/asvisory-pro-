"""
Rate limiting for the AI-backed endpoints (receipt OCR, voice transcription,
AI chat) — each one calls OpenAI per request, so an unlimited endpoint is a
real cost/abuse exposure, not just a performance concern.

Keyed by the authenticated user's id when a valid bearer token is present,
falling back to remote IP otherwise, so one account can't be throttled by
someone else behind the same NAT/office network, and an anonymous caller is
still bounded.
"""
from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request

from utils.auth import decode_token


def rate_limit_key(request: Request) -> str:
    auth_header = request.headers.get("authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        payload = decode_token(token)
        if payload and payload.get("sub"):
            return f"user:{payload['sub']}"
    return f"ip:{get_remote_address(request)}"


limiter = Limiter(key_func=rate_limit_key)
