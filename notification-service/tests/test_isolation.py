"""One school must never see or touch another school's records."""

from uuid import uuid4

import pytest
from sqlalchemy import select, text
from sqlalchemy.exc import ProgrammingError

from app.db import engine, school_session
from app.models import OUTBOXES, AuditOutbox, Message, OutboxEvent


def test_every_school_table_has_a_forced_policy():
    with engine.connect() as c:
        rows = c.execute(text("""
            select t.relname, t.relrowsecurity and t.relforcerowsecurity, exists (select from pg_policy p where p.polrelid = t.oid)
            from pg_class t join pg_attribute a on a.attrelid = t.oid and a.attname = 'school_id'
            where t.relkind = 'r' and t.relnamespace = 'public'::regnamespace""")).all()
        assert {r[0] for r in rows} == {"messages", "message_reads"} | OUTBOXES
        assert [r[0] for r in rows if not (r[1] and r[2])] == []
        assert not c.scalar(text("select rolsuper or rolbypassrls from pg_roles where rolname = current_user"))


def test_database_hides_and_refuses_other_schools():
    mine, other = uuid4(), uuid4()
    with school_session(mine) as db:
        db.add(Message(to_roles=["everyone"], title="A", from_name="B"))
        db.commit()
    for school_id in (other, None):
        with school_session(school_id) as db:
            assert db.scalars(select(Message)).all() == []
            assert db.execute(text("update messages set title = 'x'")).rowcount == 0
            assert db.execute(text("delete from messages")).rowcount == 0
    with school_session(other) as db, pytest.raises(ProgrammingError, match="row-level security"):
        db.add(Message(to_roles=["everyone"], title="A", from_name="B", school_id=mine))
        db.commit()
    with school_session(mine) as db:
        assert len(db.scalars(select(Message)).all()) == 1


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
