import os

os.environ.update(
    ENVIRONMENT="test", SERVICE_TOKEN="test-service-token", TIMETABLE_SECONDS="20",
    DATABASE_URL=os.environ.get("TEST_DATABASE_URL", "postgresql+psycopg://school_app:school_app@localhost:5432/school_test"),
    MIGRATION_DATABASE_URL=os.environ.get(
        "TEST_MIGRATION_DATABASE_URL", "postgresql+psycopg://school_owner:school_owner@localhost:5432/school_test"),
)

import itertools
from uuid import UUID, uuid4

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from alembic import command
from app import core_client
from app.errors import ApiError
from app.main import app

ADMIN = """students.view students.edit staff.view staff.edit staff.salary admissions.view admissions.edit classes.view classes.edit
timetable.view timetable.edit attendance.view attendance.manage reportcards.view reportcards.edit leave.apply leave.decide
certificates.manage inventory.view inventory.edit""".split()
ROLES = {  # the same permissions as core-service/app/catalogue.py, for the parts this service checks
    "school_admin": ADMIN,
    "principal": """students.view students.edit staff.view staff.edit staff.salary admissions.view classes.view timetable.view
        timetable.edit attendance.view attendance.manage reportcards.view leave.apply leave.decide approvals.decide
        certificates.manage inventory.view""".split(),
    "teacher": """students.view classes.view timetable.view attendance.view attendance.mark reportcards.view leave.apply
        leave.decide""".split(),
    "counsellor": ["admissions.view", "admissions.edit", "classes.view", "leave.apply"],
    "parent": ["family.view", "timetable.view", "leave.apply"],
}


class FakeCore:
    """Stands in for core-service. A token is just the key of a person in `people`."""

    def __init__(self):
        self.people, self.schools, self.students, self.left, self.audit = {}, {}, {}, [], []
        self.down = False
        self.consents = set()

    def add_school(self, modules=("erp",), **settings) -> dict:
        id_ = uuid4()
        self.schools[id_] = {
            "id": str(id_), "code": f"sch-{id_.hex[:6]}", "name": "Test School", "board": "CBSE", "district": "Durg", "address": "Road 1",
            "status": "live", "modules": list(modules), "settings": {
                "workingDays": [0, 1, 2, 3, 4, 5, 6], "holidays": [],
                "academicYear": {"name": "2026-27", "startsOn": "2026-04-01", "endsOn": "2027-03-31"}, **settings}}
        return self.schools[id_]

    def add_person(self, school: dict, role: str, user_id=None, student_ids=()) -> str:
        token = uuid4().hex
        self.people[token] = {"userId": str(user_id or uuid4()), "name": role.title(), "membershipId": "m", "schoolId": school["id"],
                              "role": role, "permissions": ROLES[role], "modules": school["modules"],
                              "studentIds": [str(i) for i in student_ids]}
        return token

    def read_token(self, token):
        if token not in self.people:
            raise ApiError(401, "auth.token_invalid", "Please sign in again.")
        return {"sid": token, "mid": "m"}

    def context(self, session_id, membership_id):
        return self.people[session_id]

    def school(self, school_id):
        return self.schools[school_id]

    def school_by_code(self, code):
        for s in self.schools.values():
            if s["code"] == code:
                return s
        raise ApiError(404, "school.not_found", "This school was not found.")

    def consented(self, school_id, purpose):
        return self.consents

    def save_students(self, school_id, students):
        if self.down:
            raise ApiError(503, "core.unreachable", "Sign-in service is not reachable.")
        self.students |= {s["id"]: s for s in students}

    def slips(self, school_id, ids):
        return [{"studentId": str(i), "loginId": self.students[str(i)]["loginId"], "schoolCode": "sch", "tempPassword": "kite-4821",
                 "qrToken": "q" * 40} for i in ids]

    def sign_ins(self, school_id, ids):
        return {str(i): {"studentId": str(i), "lastSignInAt": None, "parentOnApp": False} for i in ids}

    def students_left(self, school_id, ids):
        self.left += [str(i) for i in ids]

    def add_staff(self, school_id, name, phone, email, role):
        return str(uuid4())

    def staff_left(self, school_id, user_id):
        self.left.append(str(user_id))

    def send_audit(self, rows):
        self.audit += rows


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
    return fake


@pytest.fixture
def http(core):
    with TestClient(app) as c:
        yield c


_phones = itertools.count(9100000000)
_names = itertools.count(1)


class World:
    """One school with short ways to call the API and add records."""

    def __init__(self, http, core, **kw):
        self.http, self.core, self.school = http, core, core.add_school(**kw)
        self.id = UUID(self.school["id"])
        self.admin, self.principal = self.person("school_admin"), self.person("principal")

    def person(self, role, **kw):
        token = self.core.add_person(self.school, role, **kw)

        def call(method, path, status=200, **kwargs):
            headers = {"Authorization": f"Bearer {token}", **kwargs.pop("headers", {})}
            r = self.http.request(method, "/v1" + path, headers=headers, **kwargs)
            assert r.status_code == status, f"{r.status_code} {r.text}"
            return r.json() if r.content and "json" in r.headers.get("content-type", "") else r
        return call

    def student(self, **kw):
        body = {"name": f"Child {next(_names)}", "dob": "2014-05-01", "gender": "Girl",
                "contacts": [{"name": "Mother", "phone": str(next(_phones))}], **kw}
        return self.admin("POST", "/students", 201, json=body)

    def klass(self, grade="9", section="A", **kw):
        return self.admin("POST", "/classes", 201, json={"grade": grade, "section": section, **kw})

    def staff(self, role="Teacher", **kw):
        """Returns (record, caller who is that person)."""
        s = self.admin("POST", "/staff", 201, json={"name": f"Staff {next(_names)}", "role": role, "phone": str(next(_phones)),
                                                    "joinedOn": "2020-06-01", **kw})
        from sqlalchemy import select

        from app.db import school_session
        from app.erp.models import StaffProfile
        with school_session(self.id) as db:
            uid = db.scalar(select(StaffProfile.user_id).where(StaffProfile.id == UUID(s["id"])))
        return s, self.person(role.lower(), user_id=uid) if role in ("Teacher", "Counsellor") else None

    def periods(self, n=4):
        body = [{"label": f"P{i + 1}", "startsAt": f"{8 + i:02d}:00", "endsAt": f"{8 + i:02d}:45"} for i in range(n)]
        return self.admin("PUT", "/periods", json=body)


@pytest.fixture
def w(http, core):
    return World(http, core)


@pytest.fixture
def other(http, core):
    return World(http, core)
