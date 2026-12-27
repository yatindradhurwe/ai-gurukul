"""One school must never see or touch another school's records."""

from uuid import uuid4

import pytest
from sqlalchemy import select, text
from sqlalchemy.exc import ProgrammingError

from app.db import engine, school_session
from app.models import NO_POLICY, Message


def test_every_school_table_has_a_forced_policy():
    with engine.connect() as c:
        rows = c.execute(text("""
            select t.relname, t.relrowsecurity and t.relforcerowsecurity, exists (select from pg_policy p where p.polrelid = t.oid)
            from pg_class t join pg_attribute a on a.attrelid = t.oid and a.attname = 'school_id'
            where t.relkind = 'r' and t.relnamespace = 'public'::regnamespace""")).all()
        assert {r[0] for r in rows} == {"messages", "message_reads"} | NO_POLICY
        assert {r[0] for r in rows if not (r[1] and r[2])} == NO_POLICY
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
