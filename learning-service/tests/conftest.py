import os

os.environ.update(
    ENVIRONMENT="test", SERVICE_TOKEN="test-service-token",
    DATABASE_URL=os.environ.get("TEST_DATABASE_URL", "postgresql+psycopg://learning_app:learning_app@localhost:5432/learning_test"),
    MIGRATION_DATABASE_URL=os.environ.get("TEST_MIGRATION_DATABASE_URL", "postgresql+psycopg://learning_owner:learning_owner@localhost:5432/learning_test"),
)

from uuid import uuid4

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from alembic import command
from app import core_client, school_client
from app.errors import ApiError
from app.main import app


class FakeCore:
    """Stands in for core-service and school-service. A token is just the key of a person in `people`."""

    def __init__(self):
        self.people, self.audit, self.consents = {}, [], set()
        self.classes, self.taught, self.child_class = [], {}, {}

    def read_token(self, token):
        if token not in self.people:
            raise ApiError(401, "auth.token_invalid", "Please sign in again.")
        return {"sid": token, "mid": "m"}

    def context(self, session_id, membership_id):
        return self.people[session_id]

    def consented(self, school_id, purpose):
        return self.consents

    def send_audit(self, rows):
        self.audit += rows

    # school-service
    def roster(self, school_id, user_id, student_ids):
        return {"classes": self.classes, "taughtClassIds": self.taught.get(str(user_id), []),
                "studentClasses": {str(i): self.child_class[str(i)] for i in student_ids if str(i) in self.child_class}}


@pytest.fixture(scope="session", autouse=True)
def database():
    engine = create_engine(os.environ["MIGRATION_DATABASE_URL"])
    assert "test" in engine.url.database, "tests wipe the database"
    with engine.begin() as c:
        for t in c.scalars(text("select tablename from pg_tables where schemaname = 'public'")).all():
            c.execute(text(f'drop table "{t}" cascade'))
    command.upgrade(Config("alembic.ini"), "head")
    engine.dispose()


@pytest.fixture
def core(monkeypatch):
    fake = FakeCore()
    monkeypatch.setattr(core_client, "core", fake)
    monkeypatch.setattr(school_client, "school", fake)
    return fake


@pytest.fixture
def http(core):
    with TestClient(app) as c:
        yield c


@pytest.fixture
def person(http, core):
    """person("teacher", school, "learning.view") returns a way to call the API as that person."""

    def make(role, school=None, *permissions, student_ids=(), modules=("lms", "erp")):
        token, user_id = uuid4().hex, uuid4()
        core.people[token] = {"userId": str(user_id), "name": role.title(), "membershipId": "m", "schoolId": str(school) if school else None,
                              "role": role, "permissions": list(permissions), "modules": list(modules),
                              "studentIds": [str(i) for i in student_ids]}

        def call(method, path, status=200, **kw):
            r = http.request(method, "/v1" + path, headers={"Authorization": f"Bearer {token}"}, **kw)
            assert r.status_code == status, f"{r.status_code} {r.text}"
            return r.json() if r.content else None
        call.user_id = str(user_id)
        return call
    return make


@pytest.fixture
def service(http):
    def call(method, path, status=200, **kw):
        r = http.request(method, "/v1/internal" + path, headers={"X-Service-Token": "test-service-token"}, **kw)
        assert r.status_code == status, r.text
        return r.json() if r.content else None
    return call
