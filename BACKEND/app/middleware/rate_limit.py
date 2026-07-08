import time
from collections import defaultdict
from typing import Callable

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, limit: int = 120, window_seconds: int = 60):
        super().__init__(app)
        self.limit = limit
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        now = time.time()
        key = request.client.host if request.client else "unknown"
        self.requests[key] = [ts for ts in self.requests[key] if now - ts < self.window_seconds]
        if len(self.requests[key]) >= self.limit:
            return Response(status_code=429, content="Too Many Requests")
        self.requests[key].append(now)
        return await call_next(request)
