"""The one door to the services: /<service>/v1/... goes to that service's /v1/...

It knows nothing about schools or lessons. It refuses what must not come in: unknown paths, calls meant for other
services, broken or expired tokens, too many calls and too large files. Each service still checks every right itself.
"""

import logging
import re
import time
from contextlib import asynccontextmanager
from uuid import uuid4

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response, StreamingResponse
from starlette.background import BackgroundTask

from .config import get_settings
from .keys import BadToken, Keys
from .limits import Limiter

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logging.getLogger("httpx").setLevel(logging.WARNING)
log = logging.getLogger("http")

PASS_ON = ("authorization", "content-type", "content-length", "accept", "cookie", "user-agent", "x-client", "idempotency-key")
PASS_BACK = ("content-type", "content-length", "content-disposition", "cache-control", "retry-after")
PART = re.compile(r"[A-Za-z0-9_-][A-Za-z0-9._-]*")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(get_settings().timeout_seconds, connect=5),
                                       limits=httpx.Limits(max_connections=500, max_keepalive_connections=100))
    app.state.keys, app.state.limiter = Keys(), Limiter()
    yield
    await app.state.http.aclose()


app = FastAPI(title="AI Gurukul api-gateway", version="0.1.0", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


def refuse(status: int, code: str, message: str, **headers: str) -> JSONResponse:
    """The same error shape as every service."""
    return JSONResponse({"error": {"code": code, "message": message, "details": {}}}, status, headers=headers)


def client_ip(request: Request) -> str:
    n = get_settings().trusted_proxy_count
    if n:
        hops = [h.strip() for h in request.headers.get("x-forwarded-for", "").split(",") if h.strip()]
        if hops:
            return hops[-min(n, len(hops))][:64]
    return request.client.host if request.client else ""


@app.get("/health/live")
def live() -> dict:
    return {"status": "ok"}


@app.get("/health/ready")
async def ready() -> JSONResponse:
    """Which services answer. The gateway itself works as long as it can answer this."""
    up = {}
    for name, url in get_settings().services.items():
        try:
            up[name] = (await app.state.http.get(f"{url}/health/live", timeout=3)).status_code == 200
        except httpx.HTTPError:
            up[name] = False
    return JSONResponse({"status": "ok" if all(up.values()) else "degraded", "services": up})


class TooLarge(Exception):
    pass


async def _body(request: Request):
    """Passes the body on in pieces, and stops when it grows over the limit, whatever its header said."""
    most, size = get_settings().max_body_mb * 1024 * 1024, 0
    async for piece in request.stream():
        size += len(piece)
        if size > most:
            raise TooLarge
        yield piece


@app.api_route("/{service}/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def pass_on(service: str, path: str, request: Request) -> Response:
    s, t = get_settings(), time.perf_counter()
    base, parts = s.services.get(service), path.split("/")
    # Compared after decoding, and only plain segments: %69nternal, .. and the like cannot reach /v1/internal.
    if not base or parts[0] != "v1" or len(parts) < 2 or parts[1].lower() == "internal" or not all(PART.fullmatch(p) for p in parts):
        return refuse(404, "not_found", "Not found.")
    too_large = refuse(413, "request.too_large", f"This file is larger than {s.max_body_mb} MB.")
    if int(request.headers.get("content-length") or 0) > s.max_body_mb * 1024 * 1024:
        return too_large

    ip, http = client_ip(request), app.state.http
    key, most = f"ip:{ip}", s.per_address_minute
    kind, _, token = request.headers.get("authorization", "").partition(" ")
    if token:
        try:
            claims = await app.state.keys.read(http, token) if kind.lower() == "bearer" else {}
        except BadToken as e:
            return refuse(401, e.code, e.message)
        except httpx.HTTPError:
            return refuse(503, "core.unreachable", "Sign-in service is not reachable. Try again in a minute.")
        if claims:
            key, most = f"session:{claims['sid']}", s.per_session_minute
    if wait := app.state.limiter.wait(key, most):
        return refuse(429, "request.too_many", "Too many requests. Please wait a minute.", **{"Retry-After": str(wait)})

    rid = uuid4().hex
    headers = {h: v for h in PASS_ON if (v := request.headers.get(h))}
    # One address that this gateway has checked, so the services trust exactly one proxy: TRUSTED_PROXY_COUNT=1.
    headers |= {"x-forwarded-for": ip, "x-request-id": rid}
    has_body = "content-length" in request.headers or "transfer-encoding" in request.headers
    # The question part goes on byte for byte.
    raw = f"/{path}".encode() + (b"?" + request.scope["query_string"] if request.scope["query_string"] else b"")
    out = http.build_request(request.method, httpx.URL(base).copy_with(raw_path=raw), headers=headers,
                             content=_body(request) if has_body else None)
    try:
        r = await http.send(out, stream=True)
    except TooLarge:
        return too_large
    except httpx.TimeoutException:
        return refuse(504, "service.slow", "This is taking too long. Please try again in a minute.")
    except httpx.HTTPError:
        log.error("%s is not reachable", service)
        return refuse(502, "service.unreachable", "The service is not answering. Please try again in a minute.")
    back = StreamingResponse(r.aiter_raw(), r.status_code, background=BackgroundTask(r.aclose))
    for h in PASS_BACK:
        if v := r.headers.get(h):
            back.headers[h] = v
    for c in r.headers.get_list("set-cookie"):
        back.headers.append("set-cookie", c)
    back.headers["X-Request-Id"] = rid
    log.info("%s /%s/%s %s %.0fms rid=%s", request.method, service, path, r.status_code, (time.perf_counter() - t) * 1000, rid)
    return back
