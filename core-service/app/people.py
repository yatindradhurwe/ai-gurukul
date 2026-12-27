"""Finding, inviting and linking users. Used by the users, schools and internal routers."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import messaging
from .config import get_settings
from .deps import Principal
from .errors import ApiError
from .models import Membership, Role, School, User
from .records import audit, emit

# Rights that let someone take over a school or approve their own request.
# School staff may only hand these out if they hold them.
SENSITIVE = {
    "approvals.decide", "roles.manage", "users.manage", "school.settings", "staff.salary", "certificates.manage",
}


def find_role(db: Session, key: str, school_id: UUID | None) -> Role:
    """A school's own version of a role wins over the standard one."""
    rows = db.scalars(select(Role).where(Role.key == key, (Role.school_id == school_id) | Role.school_id.is_(None)))
    found = sorted(rows, key=lambda r: r.school_id is None)
    if not found:
        raise ApiError(422, "role.unknown", "This role does not exist.", {"fields": {"role": "Unknown role"}})
    return found[0]


def check_may_grant(me: Principal, role: Role) -> None:
    if me.is_platform:
        if role.level == "platform" and not me.can("roles.manage"):
            raise ApiError(403, "role.too_strong", "You cannot give this role.")
        return
    missing = {p.permission for p in role.permissions} & SENSITIVE - me.permissions
    if role.level != "school" or missing:
        raise ApiError(403, "role.too_strong", "You cannot give this role. Please ask Kwark.",
                       {"permissions": sorted(missing)})


def find_or_create(db: Session, name: str, phone: str | None, email: str | None) -> tuple[User, bool]:
    """Matches on phone first, then email. An existing person's details are never overwritten from here."""
    if not phone and not email:
        raise ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {"phone": "Phone or email is needed"}})
    by_phone = db.scalar(select(User).where(User.phone == phone)) if phone else None
    by_email = db.scalar(select(User).where(User.email == email)) if email else None
    if by_phone and by_email and by_phone.id != by_email.id:
        raise ApiError(409, "user.two_matches", "This phone and email belong to two different people.")
    if user := by_phone or by_email:
        return user, False
    user = User(name=name, phone=phone, email=email)
    db.add(user)
    db.flush()
    return user, True


def add_membership(db: Session, user: User, role: Role, school: School | None) -> tuple[Membership, bool]:
    if (role.level == "school") != (school is not None):
        raise ApiError(422, "role.wrong_place", "School roles need a school; other roles must not have one.",
                       {"fields": {"schoolId": "Does not fit this role"}})
    if role.school_id and role.school_id != school.id:
        raise ApiError(422, "role.unknown", "This role does not exist.")
    school_id = school.id if school else None
    m = db.scalar(select(Membership).where(
        Membership.user_id == user.id, Membership.role_id == role.id, Membership.school_id.is_not_distinct_from(school_id)
    ))
    if m:
        return m, False
    m = Membership(user=user, user_id=user.id, role=role, role_id=role.id, school=school, school_id=school_id)
    db.add(m)
    db.flush()
    emit(db, "membership.changed.v1", school_id, userId=str(user.id), role=role.key, change="added")
    return m, True


def invite(db: Session, who, name: str, phone: str | None, email: str | None, role: Role,
           school: School | None) -> User:
    user, made = find_or_create(db, name, phone, email)
    if user.status == "suspended":
        raise ApiError(409, "user.suspended", "This person's account is suspended.")
    m, added = add_membership(db, user, role, school)
    if not added and not made:
        raise ApiError(409, "user.already_has_role", "This person already has this role here.")
    emit(db, "user.invited.v1", m.school_id, userId=str(user.id), role=role.key)
    audit(db, who, "user.invited", "user", user.id, m.school_id, role=role.key)
    return user


def tell_invited(user: User, role: Role, school: School | None) -> bool:
    """Call after the commit."""
    return messaging.try_send(user.phone or user.email, "invite", {
        "name": user.name, "role": role.name, "school": school.name if school else "AI Gurukul",
        "link": f"{get_settings().web_url}/login",
    })
