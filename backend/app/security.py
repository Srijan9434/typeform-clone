"""Basic protection against abuse of the public API."""

import time
from collections import defaultdict, deque

from fastapi import Request
from fastapi.responses import JSONResponse

MAX_BODY_BYTES = 200_000
MAX_SUBMISSIONS_PER_MINUTE = 20

# visitor address -> times of their recent submissions
recent_submissions: dict[str, deque] = defaultdict(deque)


def refuse(status: int, message: str) -> JSONResponse:
    return JSONResponse({"detail": message}, status_code=status)


async def protect(request: Request, call_next):
    # 1. Reject very large requests before reading them.
    if "chunked" in request.headers.get("transfer-encoding", ""):
        return refuse(411, "Content length required")
    if int(request.headers.get("content-length", 0)) > MAX_BODY_BYTES:
        return refuse(413, "Request is too large")

    # 2. Stop one visitor from flooding a form with responses.
    path = request.url.path
    if request.method == "POST" and path.startswith("/api/public/"):
        visitor = request.client.host if request.client else "unknown"
        times = recent_submissions[visitor]
        now = time.monotonic()
        while times and now - times[0] > 60:
            times.popleft()
        if len(times) >= MAX_SUBMISSIONS_PER_MINUTE:
            return refuse(429, "Too many submissions. Try again in a minute.")
        times.append(now)

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response
