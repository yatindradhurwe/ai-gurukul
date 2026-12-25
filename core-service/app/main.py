import logging
import time
from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from . import errors
from .config import get_settings
from .db import SessionLocal
from .routers import auth, gov, internal, me, platform, privacy, schools, users
from .security import jwks

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("http")


@asynccontextmanager
async def lifespan(_: FastAPI):
    get_settings().check()
    yield


app = FastAPI(
    title="AI Gurukul core-service", version="0.1.0", lifespan=lifespan,
    description="Sign-in, users, roles, schools, licences, consent and the activity log.",
)
errors.install(app)
app.add_middleware(
    CORSMiddleware, allow_origins=[o for o in get_settings().allowed_origins.split(",") if o], allow_credentials=True,
    allow_methods=["*"], allow_headers=["Authorization", "Content-Type", "X-Client", "Idempotency-Key"],
)


@app.middleware("http")
async def request_id(request: Request, call_next):
    rid, t = request.headers.get("x-request-id", "")[:64] or uuid4().hex, time.perf_counter()
    response = await call_next(request)
    response.headers["X-Request-Id"] = rid
    log.info("%s %s %s %.0fms rid=%s", request.method, request.url.path, response.status_code,
             (time.perf_counter() - t) * 1000, rid)
    return response


for r in (auth, me, schools, users, gov, privacy, platform, internal):
    app.include_router(r.router)


@app.get("/.well-known/jwks.json", tags=["Sign-in"])
def public_keys() -> dict:
    """Public keys other services use to check access tokens."""
    return jwks()


@app.get("/health/live", tags=["Health"])
def live() -> dict:
    return {"status": "ok"}


@app.get("/health/ready", tags=["Health"])
def ready() -> dict:
    with SessionLocal() as db:
        db.execute(text("select 1"))
    return {"status": "ok"}
