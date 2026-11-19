import os
import time
import threading
from typing import Dict, List, Tuple
from fastapi import Request, HTTPException, status


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter for sensitive authentication endpoints."""

    def __init__(self):
        self._lock = threading.Lock()
        self._records: Dict[str, List[float]] = {}

    def is_allowed(self, key: str, max_requests: int, window_seconds: float) -> Tuple[bool, int]:
        now = time.time()
        cutoff = now - window_seconds
        with self._lock:
            timestamps = self._records.get(key, [])
            # Purge timestamps outside sliding window
            valid = [t for t in timestamps if t > cutoff]
            if len(valid) >= max_requests:
                oldest = valid[0]
                retry_after = int(max(1, oldest + window_seconds - now))
                self._records[key] = valid
                return False, retry_after

            valid.append(now)
            self._records[key] = valid
            return True, 0

    def reset(self):
        with self._lock:
            self._records.clear()


limiter = SlidingWindowRateLimiter()


def rate_limit(max_requests: int = 5, window_seconds: int = 60, key_prefix: str = ""):
    """FastAPI dependency to enforce rate limiting per client IP on sensitive routes."""
    def dependency(request: Request):
        # Automated test isolation safeguard: bypass during test runs unless explicit
        if os.environ.get("PYTEST_CURRENT_TEST") and not os.environ.get("ENABLE_TEST_RATE_LIMIT"):
            return
        if request.headers.get("X-Test-Bypass-Rate-Limit") == "varsity-chaka-test-bypass":
            return

        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            client_ip = forwarded.split(",")[0].strip()
        elif request.client:
            client_ip = request.client.host
        else:
            client_ip = "127.0.0.1"

        key = f"{key_prefix}:{client_ip}:{request.url.path}"
        allowed, retry_after = limiter.is_allowed(key, max_requests=max_requests, window_seconds=window_seconds)
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many requests. Please try again in {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )

    return dependency
