import logging
import time
from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from . import errors
from .config import get_settings
from .db import SessionLocal, check_role
from .erp import admissions, attendance, classes, internal, office, requests, staff, students, timetable
from .records import Relay

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logging.getLogger("httpx").setLevel(logging.WARNING)
log = logging.getLogger("http")


@asynccontextmanager
async def lifespan(_: FastAPI):
    get_settings().check()
    check_role()
    relay = Relay()
    if get_settings().environment != "test":
        relay.start()
    yield
    relay.stop.set()


app = FastAPI(
    title="AI Gurukul school-service", version="0.1.0", lifespan=lifespan,
    description="School ERP: students, staff, admissions, classes, timetable, attendance, leave, approvals and inventory.",
)
errors.install(app)
app.add_middleware(
    CORSMiddleware, allow_origins=[o for o in get_settings().allowed_origins.split(",") if o],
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


for r in (students.router, staff.router, classes.router, timetable.router, attendance.router, requests.router,
          admissions.router, admissions.public, office.router, internal.router):
    app.include_router(r)


@app.get("/health/live", tags=["Health"])
def live() -> dict:
    return {"status": "ok"}


@app.get("/health/ready", tags=["Health"])
def ready() -> dict:
    with SessionLocal() as db:
        db.execute(text("select 1"))
    return {"status": "ok"}
