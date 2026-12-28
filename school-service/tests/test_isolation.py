"""One school must never see or touch another school's records."""

from uuid import uuid4

import pytest
from sqlalchemy import select, text
from sqlalchemy.exc import ProgrammingError

from app.db import engine, school_session
from app.erp.models import OUTBOXES, AuditOutbox, OutboxEvent, Student

from .conftest import World


def test_every_school_table_has_a_forced_policy():
    with engine.connect() as c:
        rows = c.execute(text("""
            select t.relname, t.relrowsecurity and t.relforcerowsecurity, exists (select from pg_policy p where p.polrelid = t.oid)
            from pg_class t join pg_attribute a on a.attrelid = t.oid and a.attname = 'school_id'
            where t.relkind = 'r' and t.relnamespace = 'public'::regnamespace""")).all()
        assert len(rows) == 30 and {r[0] for r in rows} > OUTBOXES
        assert [r[0] for r in rows if not (r[1] and r[2])] == []
        assert not c.scalar(text("select rolsuper or rolbypassrls from pg_roles where rolname = current_user"))


def test_database_hides_and_refuses_other_schools(w, other):
    mine = w.student()
    for school_id in (other.id, None):
        with school_session(school_id) as db:
            assert db.scalars(select(Student)).all() == []
            assert db.execute(text("update students set name = 'x'")).rowcount == 0
            assert db.execute(text("delete from parent_contacts")).rowcount == 0
    with school_session(other.id) as db, pytest.raises(ProgrammingError, match="row-level security"):
        db.execute(text("insert into jobs (id, school_id, kind, status, error, created_at) values (:i, :s, 'x', 'done', '', now())"),
                   {"i": uuid4(), "s": w.id})
    with school_session(w.id) as db:
        assert str(db.scalar(select(Student.id))) == mine["id"]


def test_school_does_not_leak_through_the_connection_pool(w, other):
    w.student()
    for _ in range(3):
        assert w.admin("GET", "/students")["total"] == 1
        assert other.admin("GET", "/students")["total"] == 0


def test_api_answers_not_found_across_schools(w, other):
    s, c = w.student(), w.klass()
    t, _ = w.staff()
    item = w.admin("POST", "/inventory", 201, json={"name": "Football", "category": "Sports"})
    e = w.admin("POST", "/enquiries", 201, json={"childName": "Aa", "classSought": "5", "parentName": "Bb", "phone": "9876543210",
                                                 "channel": "Walk-in"})
    for path in (f"/students/{s['id']}", f"/classes/{c['id']}", f"/classes/{c['id']}/subjects", f"/staff/{t['id']}",
                 f"/enquiries/{e['id']}", f"/timetable?class_id={c['id']}", f"/attendance/students/{s['id']}",
                 f"/attendance/month?class_id={c['id']}&month=2026-12"):
        other.admin("GET", path, 404)
    other.admin("PATCH", f"/students/{s['id']}", 404, json={"name": "Stolen"})
    other.admin("POST", f"/inventory/{item['id']}/movements", 404, json={"kind": "received", "quantity": 1})
    other.admin("POST", "/attendance/sessions", 404, json={"classId": c["id"]})
    # A foreign key does not look at policies, so ids in a body are checked too.
    mine = other.student()
    other.admin("PATCH", f"/students/{mine['id']}", 404, json={"classId": c["id"]})
    other.admin("POST", "/classes", 422, json={"grade": "1", "section": "A", "classTeacherId": t["id"]})
    other.admin("POST", "/students/slips.pdf", 404, json={"studentIds": [s["id"]]})
    assert other.admin("GET", "/search?q=Child")[0]["id"] == mine["id"]


def test_sign_in_and_module_are_checked(http, core, w):
    assert http.get("/v1/students").status_code == 401
    assert http.get("/v1/students", headers={"Authorization": "Bearer nope"}).status_code == 401
    off = World(http, core, modules=("lms",))
    assert off.admin("GET", "/students", 403)["error"]["code"] == "module.off"
    w.person("parent")("GET", "/students", 403)
    w.person("counsellor")("GET", "/staff", 403)
    assert http.get("/v1/internal/events").status_code == 401


def test_roster_is_for_services_and_one_school(w, other, http):
    staff, teacher = w.staff()
    c = w.klass(classTeacherId=staff["id"])
    s = w.student(classId=c["id"])
    user = next(p["userId"] for p in w.core.people.values() if p["role"] == "teacher")

    def roster(school):
        r = http.post("/v1/internal/roster", headers={"X-Service-Token": "test-service-token"},
                      json={"schoolId": str(school), "userId": user, "studentIds": [s["id"]]})
        assert r.status_code == 200, r.text
        return r.json()
    assert roster(w.id) == {"classes": [{"id": c["id"], "label": "9-A", "grade": "9"}], "taughtClassIds": [c["id"]], "studentClasses": {s["id"]: c["id"]}}
    assert roster(other.id) == {"classes": [], "taughtClassIds": [], "studentClasses": {}}
    assert http.post("/v1/internal/roster", json={}).status_code == 401


def test_waiting_audit_rows_and_events_stay_in_their_school():
    mine, other = uuid4(), uuid4()

    def rows(school_id):
        with school_session(school_id) as db:
            return [{r.school_id for r in db.scalars(select(t))} & {mine, other} for t in (AuditOutbox, OutboxEvent)]

    def add(school_id, owner):
        with school_session(school_id) as db:
            db.add_all([AuditOutbox(school_id=owner, action="test"), OutboxEvent(school_id=owner, type="test.v1", payload={})])
            db.commit()

    add(mine, mine)
    add(other, other)
    assert rows(mine) == [{mine}, {mine}] and rows(other) == [{other}, {other}]
    with pytest.raises(ProgrammingError, match="row-level security"):
        add(other, mine)
    with school_session(other) as db:
        for table in OUTBOXES:
            assert db.execute(text(f"delete from {table} where school_id = :s"), {"s": mine}).rowcount == 0
    assert rows(None) == [{mine, other}, {mine, other}]  # the relay and /v1/internal/events work for all schools
    with school_session(None) as db:
        for table in OUTBOXES:
            db.execute(text(f"delete from {table} where school_id in (:a, :b)"), {"a": mine, "b": other})
        db.commit()
