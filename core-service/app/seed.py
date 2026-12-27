"""Fill in what every installation needs, and optionally make the first super admin.

    python -m app.seed                                     standard roles, plans, first cell, Chhattisgarh
    python -m app.seed --admin "Name" --phone 98765...     also a super admin
    python -m app.seed --demo                              also a sample school to try things on

Safe to run again: existing rows, and permission changes made in the editor, are kept.
"""

import argparse
from datetime import date

from sqlalchemy import select

from .api import clean_email, clean_phone
from .catalogue import PLANS, ROLES
from .config import get_settings
from .db import SessionLocal
from .models import Cell, GovUnit, Plan, Role, RolePermission, School
from .people import add_membership, find_or_create, find_role

DISTRICTS = ["Raipur", "Durg", "Bilaspur", "Korba", "Bastar", "Raigarh", "Kanker", "Mahasamund", "Dhamtari"]


def base(db) -> None:
    if not db.get(Cell, "cell-1"):
        db.add(Cell(id="cell-1", name="Cell 1", region="ap-south-1", is_default=True,
                    school_service_url=get_settings().school_service_url))
    for pid, name, price, ads, months, limits in PLANS:
        if not db.get(Plan, pid):
            db.add(Plan(id=pid, name=name, price_paise=price, shows_ads=ads, min_term_months=months, limits=limits))
    for key, (name, panel, level, two_step, perms) in ROLES.items():
        if not db.scalar(select(Role).where(Role.key == key, Role.school_id.is_(None))):
            db.add(Role(key=key, name=name, panel=panel, level=level, two_step=two_step, is_standard=True,
                        permissions=[RolePermission(permission=p) for p in perms]))
    if not db.scalar(select(GovUnit).limit(1)):
        state = GovUnit(level="state", name="Chhattisgarh")
        db.add(state)
        db.flush()
        db.add_all([GovUnit(level="district", name=d, parent_id=state.id) for d in DISTRICTS])
    db.flush()


def admin(db, name: str, phone: str | None, email: str | None) -> None:
    u, _ = find_or_create(db, name, clean_phone(phone) if phone else None, clean_email(email) if email else None)
    add_membership(db, u, find_role(db, "super_admin", None), None)
    print(f"Super admin ready: {u.name}. Sign in at {get_settings().web_url}/login with a code sent to {u.phone or u.email}.")


def demo(db) -> None:
    """KV Durg with one person per role. Made-up numbers; only for development."""
    from .deps import Principal
    from .models import UserSession
    from .routers.schools import SchoolIn, _create

    if not get_settings().is_dev:
        raise SystemExit("--demo is only for development")
    admin(db, "Kwark Ops", "9000000001", None)
    school = db.scalar(select(School).where(School.code == "kv-durg"))
    if not school:
        ops, _ = find_or_create(db, "Kwark Ops", "+919000000001", None)
        m, _ = add_membership(db, ops, find_role(db, "super_admin", None), None)
        me = Principal(ops, UserSession(), m, "", set())
        school, _ = _create(db, me, SchoolIn(
            name="KV Durg", code="kv-durg", board="CBSE", district="Durg", udise_code="22110304501", plan_id="school",
            approx_students=2140, address="Station Road, Durg", licence_ends_on=date(date.today().year + 1, 3, 31),
            admin={"name": "Anita Verma", "phone": "9000000002"}, principal={"name": "Dr. S. Mishra", "phone": "9000000003"}))
    for name, phone, role in (("Rohit Sharma", "+919000000004", "teacher"), ("Nidhi Kashyap", "+919000000005", "counsellor")):
        u, _ = find_or_create(db, name, phone, None)
        add_membership(db, u, find_role(db, role, school.id), school)
    print(f"Demo school kv-durg: {school.id}")
    print("Phones: 9000000001 super admin, ...02 school admin, ...03 principal, ...04 teacher, ...05 counsellor")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--admin")
    ap.add_argument("--phone")
    ap.add_argument("--email")
    ap.add_argument("--demo", action="store_true")
    a = ap.parse_args()
    with SessionLocal() as session:
        base(session)
        if a.admin:
            admin(session, a.admin, a.phone, a.email)
        if a.demo:
            demo(session)
        session.commit()
    print("Seed done.")
