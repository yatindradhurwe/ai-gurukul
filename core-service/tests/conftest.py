import os

os.environ.update(
    ENVIRONMENT="test", SERVICE_TOKEN="test-service-token", OTP_PER_IP_10MIN="100000",
    DATABASE_URL=os.environ.get("TEST_DATABASE_URL", "postgresql+psycopg://core_app:core_app@localhost:5432/core_test"),
)

import itertools

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text

from alembic import command
from app import seed
from app.db import SessionLocal, engine
from app.main import app

_phones = itertools.count(9100000000)


def phone() -> str:
    return str(next(_phones))


@pytest.fixture(scope="session", autouse=True)
def database():
    assert "test" in engine.url.database, "tests wipe the database"
    with engine.begin() as c:
        c.execute(text("drop schema public cascade"))
        c.execute(text("create schema public"))
    command.upgrade(Config("alembic.ini"), "head")
    with SessionLocal() as db:
        seed.base(db)
        seed.admin(db, "Ops", "9000000001", None)
        db.commit()
    engine.dispose()


@pytest.fixture
def http():
    with TestClient(app) as c:
        yield c


class Caller:
    """A signed-in person."""

    def __init__(self, http: TestClient, tokens: dict):
        self.http, self.tokens = http, tokens

    def __call__(self, method: str, path: str, status: int | None = None, **kw):
        r = self.http.request(method, "/v1" + path, headers={"Authorization": "Bearer " + self.tokens["accessToken"]}, **kw)
        if status:
            assert r.status_code == status, r.text
        return r.json() if status and r.content else r


def sign_in(http, number: str, role: str | None = None) -> Caller:
    from sqlalchemy import delete

    from app.models import OtpCode
    with SessionLocal() as db:  # tests ask for codes faster than people may
        db.execute(delete(OtpCode))
        db.commit()
    code = http.post("/v1/auth/otp/send", json={"to": number}).json()["devCode"]
    r = http.post("/v1/auth/otp/verify", json={"to": number, "code": code, "role": role})
    assert r.status_code == 200, r.text
    return Caller(http, r.json())


@pytest.fixture
def ops(http) -> Caller:
    return sign_in(http, "9000000001")


@pytest.fixture
def new_school(ops):
    def make(**kw):
        admin, principal = phone(), phone()
        body = {"name": "Test School", "board": "CBSE", "district": "Durg", "planId": "school", "approxStudents": 100,
                "admin": {"name": "Admin One", "phone": admin}, "principal": {"name": "Head One", "phone": principal}, **kw}
        s = ops("POST", "/schools", 201, json=body)["school"]
        return {**s, "admin": admin, "principal": principal}
    return make


@pytest.fixture
def service(http):
    def call(method, path, status=200, **kw):
        r = http.request(method, "/v1/internal" + path, headers={"X-Service-Token": "test-service-token"}, **kw)
        assert r.status_code == status, r.text
        return r.json() if r.content else None
    return call
