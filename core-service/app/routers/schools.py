import csv
import io
import re
from datetime import date, time, timedelta
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Response, UploadFile
from openpyxl import Workbook, load_workbook
from pydantic import Field, model_validator
from sqlalchemy import func, or_, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..api import Api, ApiIn, Email, Limit, Page, Phone, clean_email, clean_phone, like, now, paginate
from ..catalogue import DEFAULT_MODULES, MODULES
from ..deps import Db, Me, Principal, can
from ..errors import ApiError, not_found
from ..models import (
    AcademicYear,
    Cell,
    Counter,
    FeatureFlag,
    GovUnit,
    Licence,
    Membership,
    Plan,
    School,
    SchoolBranding,
    SchoolHoliday,
    SchoolImport,
    SchoolInvoice,
    SchoolSettings,
    StudentProfile,
    User,
)
from ..people import contact, find_role, invite, shared_users, tell_invited
from ..records import audit, emit

router = APIRouter(prefix="/v1", tags=["Schools"])
Board = Literal["CGBSE", "CBSE", "ICSE", "State other"]
Udise = Annotated[str, Field(pattern=r"^\d{11}$", description="11-digit UDISE code")]
Colour = Annotated[str, Field(pattern=r"^#[0-9A-Fa-f]{6}$")]
RENEWAL_DAYS = 30


class SchoolOut(Api):
    id: UUID
    code: str
    name: str
    board: str
    medium: str
    district: str
    state: str
    address: str
    udise_code: str | None
    plan_id: str
    plan_name: str
    status: str = Field(description="active, pilot, renewal_due, expired or suspended")
    licence_ends_on: date | None
    cell_id: str
    approx_students: int
    students: int
    active_this_week: int
    modules: list[str]


class AdminIn(ApiIn):
    name: str = Field(min_length=2, max_length=120)
    phone: Phone | None = None
    email: Email | None = None

    @model_validator(mode="after")
    def _contact(self):
        if not self.phone and not self.email:
            raise ValueError("Phone or email is needed")
        return self


class SchoolIn(ApiIn):
    name: str = Field(min_length=3, max_length=160)
    code: str | None = Field(None, pattern=r"^[a-z0-9][a-z0-9-]{1,38}$", description="Made from the name when empty")
    board: Board
    medium: str = "English"
    district: str = Field(min_length=2, max_length=80)
    state: str = "Chhattisgarh"
    address: str = Field("", max_length=400)
    udise_code: Udise | None = None
    approx_students: int = Field(0, ge=0, le=50_000)
    plan_id: str = "pilot"
    licence_ends_on: date | None = None
    modules: list[str] | None = None
    admin: AdminIn
    principal: AdminIn | None = None


class SchoolPatch(ApiIn):
    name: str | None = Field(None, min_length=3, max_length=160)
    board: Board | None = None
    medium: str | None = None
    district: str | None = None
    address: str | None = None
    udise_code: Udise | None = None
    approx_students: int | None = Field(None, ge=0, le=50_000)
    status: Literal["active", "pilot", "suspended"] | None = None
    cell_id: str | None = None
    gov_unit_id: UUID | None = None


class Created(Api):
    school: SchoolOut
    invites_sent: bool


class BrandingIO(ApiIn):
    app_name: str = Field(min_length=2, max_length=60)
    colour: Colour
    logo_url: str = Field("", max_length=500)
    web_address: str = Field("", max_length=200)

    @model_validator(mode="after")
    def _https(self):
        if self.logo_url and not self.logo_url.startswith("https://"):
            raise ValueError("The logo address must start with https://")
        return self


class HolidayIO(ApiIn):
    name: str = Field(min_length=2, max_length=80)
    starts_on: date
    ends_on: date

    @model_validator(mode="after")
    def _order(self):
        if self.ends_on < self.starts_on:
            raise ValueError("The last day is before the first day")
        return self


class YearIO(HolidayIO):
    pass


class SettingsIO(ApiIn):
    language: Literal["English", "Hindi", "Chhattisgarhi"] = "English"
    day_starts: time
    day_ends: time
    working_days: list[Annotated[int, Field(ge=0, le=6)]] = Field(description="0 is Monday")
    absence_alert_time: time
    academic_year: YearIO
    holidays: list[HolidayIO] = []


class FeaturesIO(ApiIn):
    modules: dict[str, bool]


class LicenceIn(ApiIn):
    plan_id: str
    starts_on: date
    ends_on: date
    students: int = Field(ge=0, le=50_000)
    note: str = Field("", max_length=400)

    @model_validator(mode="after")
    def _order(self):
        if self.ends_on <= self.starts_on:
            raise ValueError("The licence must end after it starts")
        return self


class LicenceOut(Api):
    id: UUID
    plan_id: str
    starts_on: date
    ends_on: date
    students: int
    price_paise: int
    note: str


class InvoiceIn(ApiIn):
    licence_id: UUID
    period_start: date
    months: int = Field(12, ge=1, le=12)
    due_in_days: int = Field(15, ge=0, le=90)


class InvoiceOut(Api):
    id: UUID
    number: str
    school_id: UUID
    period_start: date
    period_end: date
    students: int
    amount_paise: int
    status: str
    issued_on: date
    due_on: date
    paid_on: date | None
    reference: str


class InvoicePatch(ApiIn):
    status: Literal["paid", "cancelled"]
    reference: str = Field("", max_length=120)


class PlanIO(ApiIn):
    name: str = Field(min_length=2, max_length=60)
    price_paise: int = Field(ge=0, le=10_000_000, description="Per student per month")
    shows_ads: bool = False
    min_term_months: int = Field(12, ge=1, le=60)
    limits: dict = {}
    active: bool = True


class PlanOut(PlanIO):
    id: str
    schools: int = 0


class ImportOut(Api):
    id: UUID
    rows: int
    ready: int
    errors: list[dict]
    committed: bool


# ---------------------------------------------------------------- helpers


def add_months(d: date, n: int) -> date:
    y, m = divmod(d.month - 1 + n, 12)
    for day in (d.day, 30, 29, 28):
        try:
            return date(d.year + y, m + 1, day)
        except ValueError:
            continue
    raise AssertionError


def get_school(db: Session, me: Principal, school_id: UUID, lock: bool = False) -> School:
    me.need_school(school_id)
    s = db.get(School, school_id, with_for_update=lock)
    if not s:
        raise not_found("school")
    return s


def shown_status(s: School) -> str:
    if s.status == "suspended" or not s.licence_ends_on:
        return s.status
    if s.licence_ends_on < date.today():
        return "expired"
    if s.licence_ends_on <= date.today() + timedelta(days=RENEWAL_DAYS):
        return "renewal_due"
    return s.status


def schools_out(db: Session, rows: list[School]) -> list[SchoolOut]:
    ids = [s.id for s in rows]
    week = now() - timedelta(days=7)
    counts = {r[0]: (r[1], r[2]) for r in db.execute(
        select(StudentProfile.school_id, func.count(), func.count().filter(User.last_sign_in_at > week))
        .join(User, User.id == StudentProfile.user_id)
        .where(StudentProfile.school_id.in_(ids), StudentProfile.active).group_by(StudentProfile.school_id))}
    on: dict[UUID, list[str]] = {}
    for sid, module in db.execute(select(FeatureFlag.school_id, FeatureFlag.module).where(
            FeatureFlag.school_id.in_(ids), FeatureFlag.enabled).order_by(FeatureFlag.module)):
        on.setdefault(sid, []).append(module)
    plans = dict(db.execute(select(Plan.id, Plan.name)).all())
    out = []
    for s in rows:
        n, active = counts.get(s.id, (0, 0))
        base = {k: getattr(s, k) for k in (
            "id", "code", "name", "board", "medium", "district", "state", "address", "udise_code", "plan_id",
            "licence_ends_on", "cell_id", "approx_students")}
        out.append(SchoolOut(**base, plan_name=plans[s.plan_id], status=shown_status(s), students=n,
                             active_this_week=active, modules=on.get(s.id, [])))
    return out


def next_number(db: Session, key: str) -> int:
    q = insert(Counter).values(key=key, value=1)
    q = q.on_conflict_do_update(index_elements=[Counter.key], set_={"value": Counter.value + 1})
    return db.scalar(q.returning(Counter.value))


def _free_code(db: Session, name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:32].strip("-") or "school"
    code, n = base, 1
    while db.scalar(select(School.id).where(School.code == code)):
        n += 1
        code = f"{base}-{n}"
    return code


def _plan(db: Session, plan_id: str) -> Plan:
    p = db.get(Plan, plan_id)
    if not p or not p.active:
        raise ApiError(422, "plan.unknown", "This plan does not exist.", {"fields": {"planId": "Unknown plan"}})
    return p


def _set_modules(db: Session, school_id: UUID, wanted: dict[str, bool]) -> None:
    if unknown := set(wanted) - set(MODULES):
        raise ApiError(422, "module.unknown", "Unknown module.", {"modules": sorted(unknown)})
    for k, v in wanted.items():
        db.execute(insert(FeatureFlag).values(school_id=school_id, module=k, enabled=v).on_conflict_do_update(
            index_elements=[FeatureFlag.school_id, FeatureFlag.module], set_={"enabled": v}))


def _create(db: Session, me: Principal, body: SchoolIn) -> tuple[School, list]:
    if body.code and db.scalar(select(School.id).where(School.code == body.code)):
        raise ApiError(409, "school.code_taken", "This school code is already used.", {"fields": {"code": "Already used"}})
    if body.udise_code and db.scalar(select(School.id).where(School.udise_code == body.udise_code)):
        raise ApiError(409, "school.exists", "A school with this UDISE code is already here.",
                       {"fields": {"udiseCode": "Already used"}})
    plan, today = _plan(db, body.plan_id), date.today()
    cell = db.scalar(select(Cell).where(Cell.is_default))
    ends = body.licence_ends_on or add_months(today, plan.min_term_months)
    if ends <= today:
        raise ApiError(422, "request.invalid", "Some fields need a fix.",
                       {"fields": {"licenceEndsOn": "Must be in the future"}})
    s = School(
        **body.model_dump(exclude={"code", "admin", "principal", "modules", "licence_ends_on"}),
        code=body.code or _free_code(db, body.name), status="pilot" if plan.id == "pilot" else "active",
        cell_id=cell.id, licence_ends_on=ends,
        gov_unit_id=db.scalar(select(GovUnit.id).where(GovUnit.level == "district",
                                                       func.lower(GovUnit.name) == body.district.lower())),
    )
    db.add(s)
    db.flush()
    start = today.year if today.month >= 4 else today.year - 1
    db.add_all([
        SchoolBranding(school_id=s.id, app_name=body.name[:60]),
        SchoolSettings(school_id=s.id),
        AcademicYear(school_id=s.id, name=f"{start}-{(start + 1) % 100:02d}", starts_on=date(start, 4, 1),
                     ends_on=date(start + 1, 3, 31), is_current=True),
        Licence(school_id=s.id, plan_id=plan.id, starts_on=today, ends_on=ends, students=body.approx_students,
                price_paise=plan.price_paise, note="First licence"),
    ])
    chosen = DEFAULT_MODULES if body.modules is None else set(body.modules)
    _set_modules(db, s.id, {**{m: m in chosen for m in MODULES}, **dict.fromkeys(chosen, True)})
    people = []
    for person, key in ((body.admin, "school_admin"), (body.principal, "principal")):
        if person:
            role = find_role(db, key, s.id)
            people.append((invite(db, me, person.name, person.phone, person.email, role, s), role, s))
    audit(db, me, "school.created", "school", s.id, s.id, name=s.name, plan=plan.id)
    emit(db, "school.created.v1", s.id, code=s.code, name=s.name)
    return s, people


# ---------------------------------------------------------------- schools


@router.get("/schools")
def list_schools(me: Annotated[Principal, can("schools.view")], db: Db, q: str = "", status: str = "",
                 district: str = "", plan: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[SchoolOut]:
    stmt, today = select(School), date.today()
    if q:
        stmt = stmt.where(or_(School.name.ilike(like(q)), School.code.ilike(like(q)), School.udise_code.ilike(like(q))))
    if district:
        stmt = stmt.where(School.district == district)
    if plan:
        stmt = stmt.where(School.plan_id == plan)
    if status == "suspended":
        stmt = stmt.where(School.status == "suspended")
    elif status == "expired":
        stmt = stmt.where(School.status != "suspended", School.licence_ends_on < today)
    elif status == "renewal_due":
        stmt = stmt.where(School.status != "suspended",
                          School.licence_ends_on.between(today, today + timedelta(days=RENEWAL_DAYS)))
    elif status:
        stmt = stmt.where(School.status == status, or_(School.licence_ends_on.is_(None),
                          School.licence_ends_on > today + timedelta(days=RENEWAL_DAYS)))
    rows, nxt, total = paginate(db, stmt, [School.name, School.id], cursor, limit)
    return Page(items=schools_out(db, rows), next_cursor=nxt, total=total)


@router.post("/schools", status_code=201)
def add_school(body: SchoolIn, me: Annotated[Principal, can("schools.manage")], db: Db) -> Created:
    s, people = _create(db, me, body)
    db.commit()
    sent = [tell_invited(*p) for p in people]
    return Created(school=schools_out(db, [s])[0], invites_sent=all(sent))


@router.get("/schools/{school_id}")
def one_school(school_id: UUID, me: Me, db: Db) -> SchoolOut:
    if not me.can("schools.view"):
        me.need("school.settings")
    return schools_out(db, [get_school(db, me, school_id)])[0]


@router.patch("/schools/{school_id}")
def change_school(school_id: UUID, body: SchoolPatch, me: Annotated[Principal, can("schools.manage")],
                  db: Db) -> SchoolOut:
    s = get_school(db, me, school_id, lock=True)
    changes = body.model_dump(exclude_unset=True)
    for k in ("name", "board", "medium", "district", "address", "status", "cell_id", "approx_students"):
        if changes.get(k, "") is None:
            changes.pop(k)
    if "cell_id" in changes and not db.get(Cell, changes["cell_id"]):
        raise ApiError(422, "cell.unknown", "This cell does not exist.")
    if changes.get("gov_unit_id") and not db.get(GovUnit, changes["gov_unit_id"]):
        raise not_found("gov_unit")
    before = {k: getattr(s, k) for k in changes}
    for k, v in changes.items():
        setattr(s, k, v)
    audit(db, me, "school.updated", "school", s.id, s.id,
          changes={k: [str(before[k]), str(v)] for k, v in changes.items() if before[k] != v})
    db.commit()
    return schools_out(db, [s])[0]


@router.get("/schools/{school_id}/people")
def school_people(school_id: UUID, me: Annotated[Principal, can("users.view")], db: Db) -> list[dict]:
    """Admins, principal and office staff of one school."""
    get_school(db, me, school_id)
    rows = db.scalars(select(Membership).join(User).where(Membership.school_id == school_id).order_by(User.name)).all()
    shared = shared_users(db, me, [m.user_id for m in rows])
    return [{"userId": str(m.user_id), "membershipId": str(m.id), "name": m.user.name, "role": m.role.key,
             "roleName": m.role.name, "status": m.user.status, "phone": contact(m.user.phone, m.user_id in shared),
             "email": contact(m.user.email, m.user_id in shared)}
            for m in rows if m.role.key in ("school_admin", "principal", "accountant") or not m.role.is_standard]


# ---------------------------------------------------------------- modules, branding, settings


@router.get("/schools/{school_id}/features")
def get_features(school_id: UUID, me: Me, db: Db) -> list[dict]:
    if not me.can("schools.view"):
        me.need("school.settings")
    get_school(db, me, school_id)
    on = dict(db.execute(select(FeatureFlag.module, FeatureFlag.enabled).where(FeatureFlag.school_id == school_id)).all())
    return [{"module": k, "label": v, "enabled": on.get(k, False),
             "needsConsent": k in ("face_attendance", "attention")} for k, v in MODULES.items()]


@router.put("/schools/{school_id}/features")
def put_features(school_id: UUID, body: FeaturesIO, me: Annotated[Principal, can("schools.manage")], db: Db) -> list[dict]:
    get_school(db, me, school_id)
    _set_modules(db, school_id, body.modules)
    audit(db, me, "school.features_changed", "school", school_id, school_id, modules=body.modules)
    emit(db, "school.features_changed.v1", school_id, modules=body.modules)
    db.commit()
    return get_features(school_id, me, db)


@router.get("/schools/{school_id}/branding")
def get_branding(school_id: UUID, me: Me, db: Db) -> BrandingIO:
    get_school(db, me, school_id)
    return BrandingIO.model_validate(db.get(SchoolBranding, school_id))


@router.put("/schools/{school_id}/branding")
def put_branding(school_id: UUID, body: BrandingIO, me: Annotated[Principal, can("school.branding")], db: Db) -> BrandingIO:
    get_school(db, me, school_id)
    b = db.get(SchoolBranding, school_id)
    for k, v in body.model_dump().items():
        setattr(b, k, v)
    audit(db, me, "school.branding_changed", "school", school_id, school_id)
    db.commit()
    return body


def settings_out(db: Session, school_id: UUID) -> SettingsIO:
    s = db.get(SchoolSettings, school_id)
    y = db.scalar(select(AcademicYear).where(AcademicYear.school_id == school_id, AcademicYear.is_current))
    hol = db.scalars(select(SchoolHoliday).where(SchoolHoliday.school_id == school_id).order_by(SchoolHoliday.starts_on))
    return SettingsIO(language=s.language, day_starts=s.day_starts, day_ends=s.day_ends, working_days=s.working_days,
                      absence_alert_time=s.absence_alert_time, academic_year=YearIO.model_validate(y),
                      holidays=[HolidayIO.model_validate(h) for h in hol])


@router.get("/schools/{school_id}/settings")
def get_school_settings(school_id: UUID, me: Me, db: Db) -> SettingsIO:
    get_school(db, me, school_id)
    return settings_out(db, school_id)


@router.put("/schools/{school_id}/settings")
def put_school_settings(school_id: UUID, body: SettingsIO, me: Annotated[Principal, can("school.settings")],
                        db: Db) -> SettingsIO:
    get_school(db, me, school_id, lock=True)
    if body.day_ends <= body.day_starts:
        raise ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {"dayEnds": "Must be after the start"}})
    s = db.get(SchoolSettings, school_id)
    for k in ("language", "day_starts", "day_ends", "absence_alert_time"):
        setattr(s, k, getattr(body, k))
    s.working_days = sorted(set(body.working_days))
    db.execute(update(AcademicYear).where(AcademicYear.school_id == school_id).values(is_current=False))
    y = body.academic_year
    db.execute(insert(AcademicYear).values(
        school_id=school_id, name=y.name, starts_on=y.starts_on, ends_on=y.ends_on, is_current=True
    ).on_conflict_do_update(index_elements=[AcademicYear.school_id, AcademicYear.name],
                            set_={"starts_on": y.starts_on, "ends_on": y.ends_on, "is_current": True}))
    db.execute(SchoolHoliday.__table__.delete().where(SchoolHoliday.school_id == school_id))
    db.add_all([SchoolHoliday(school_id=school_id, **h.model_dump()) for h in body.holidays])
    audit(db, me, "school.settings_changed", "school", school_id, school_id, year=y.name)
    db.commit()
    db.expire_all()
    return settings_out(db, school_id)


# ---------------------------------------------------------------- plans, licences, invoices


@router.get("/plans")
def list_plans(me: Annotated[Principal, can("schools.view")], db: Db) -> list[PlanOut]:
    n = dict(db.execute(select(School.plan_id, func.count()).group_by(School.plan_id)).all())
    return [PlanOut(**{k: getattr(p, k) for k in PlanIO.model_fields}, id=p.id, schools=n.get(p.id, 0))
            for p in db.scalars(select(Plan).order_by(Plan.price_paise))]


@router.post("/plans", status_code=201)
def add_plan(body: PlanIO, me: Annotated[Principal, can("billing.manage")], db: Db) -> PlanOut:
    pid = re.sub(r"[^a-z0-9]+", "_", body.name.lower()).strip("_")
    if db.get(Plan, pid):
        raise ApiError(409, "plan.exists", "A plan with this name already exists.")
    db.add(Plan(id=pid, **body.model_dump()))
    audit(db, me, "plan.created", "plan", pid)
    db.commit()
    return PlanOut(**body.model_dump(), id=pid)


@router.put("/plans/{plan_id}")
def change_plan(plan_id: str, body: PlanIO, me: Annotated[Principal, can("billing.manage")], db: Db) -> PlanOut:
    """Existing licences keep the price they were sold at."""
    p = db.get(Plan, plan_id)
    if not p:
        raise not_found("plan")
    for k, v in body.model_dump().items():
        setattr(p, k, v)
    audit(db, me, "plan.updated", "plan", plan_id)
    db.commit()
    return next(x for x in list_plans(me, db) if x.id == plan_id)


@router.get("/schools/{school_id}/licences")
def list_licences(school_id: UUID, me: Annotated[Principal, can("schools.view")], db: Db) -> list[LicenceOut]:
    get_school(db, me, school_id)
    return list(db.scalars(select(Licence).where(Licence.school_id == school_id).order_by(Licence.created_at.desc())))


@router.post("/schools/{school_id}/licences", status_code=201)
def add_licence(school_id: UUID, body: LicenceIn, me: Annotated[Principal, can("billing.manage")], db: Db) -> LicenceOut:
    """Renew, or move the school to another plan."""
    s, plan = get_school(db, me, school_id, lock=True), _plan(db, body.plan_id)
    lic = Licence(school_id=s.id, price_paise=plan.price_paise, **body.model_dump())
    db.add(lic)
    s.plan_id, s.licence_ends_on = plan.id, body.ends_on
    if s.status != "suspended":
        s.status = "pilot" if plan.id == "pilot" else "active"
    db.flush()
    audit(db, me, "school.licence_added", "licence", lic.id, s.id, plan=plan.id, ends=str(body.ends_on))
    db.commit()
    return LicenceOut.model_validate(lic)


@router.get("/school-invoices")
def list_invoices(me: Annotated[Principal, can("billing.manage")], db: Db, school_id: UUID | None = None,
                  status: str = "", cursor: str | None = None, limit: Limit = 50) -> Page[InvoiceOut]:
    stmt = select(SchoolInvoice)
    if school_id:
        stmt = stmt.where(SchoolInvoice.school_id == school_id)
    if status:
        stmt = stmt.where(SchoolInvoice.status == status)
    rows, nxt, total = paginate(db, stmt, [SchoolInvoice.issued_on, SchoolInvoice.id], cursor, limit, desc=True)
    return Page(items=rows, next_cursor=nxt, total=total)


@router.post("/schools/{school_id}/invoices", status_code=201)
def add_invoice(school_id: UUID, body: InvoiceIn, me: Annotated[Principal, can("billing.manage")], db: Db) -> InvoiceOut:
    """Safe to send twice: a licence has one invoice per period start."""
    s = get_school(db, me, school_id, lock=True)
    lic = db.get(Licence, body.licence_id)
    if not lic or lic.school_id != s.id:
        raise not_found("licence")
    old = db.scalar(select(SchoolInvoice).where(SchoolInvoice.licence_id == lic.id,
                                                SchoolInvoice.period_start == body.period_start))
    if old:
        return InvoiceOut.model_validate(old)
    today = date.today()
    inv = SchoolInvoice(
        number=f"INV-{today.year}-{next_number(db, f'school-invoice-{today.year}'):04d}", school_id=s.id,
        licence_id=lic.id, period_start=body.period_start,
        period_end=add_months(body.period_start, body.months) - timedelta(days=1), students=lic.students,
        amount_paise=lic.price_paise * lic.students * body.months, issued_on=today,
        due_on=today + timedelta(days=body.due_in_days),
    )
    db.add(inv)
    db.flush()
    audit(db, me, "invoice.created", "school_invoice", inv.id, s.id, number=inv.number, paise=inv.amount_paise)
    db.commit()
    return InvoiceOut.model_validate(inv)


@router.patch("/school-invoices/{invoice_id}")
def change_invoice(invoice_id: UUID, body: InvoicePatch, me: Annotated[Principal, can("billing.manage")],
                   db: Db) -> InvoiceOut:
    inv = db.get(SchoolInvoice, invoice_id, with_for_update=True)
    if not inv:
        raise not_found("invoice")
    if inv.status != "due":
        raise ApiError(409, "invoice.closed", f"This invoice is already {inv.status}.")
    inv.status, inv.reference = body.status, body.reference
    inv.paid_on = date.today() if body.status == "paid" else None
    audit(db, me, f"invoice.{body.status}", "school_invoice", inv.id, inv.school_id, reference=body.reference)
    db.commit()
    return InvoiceOut.model_validate(inv)


# ---------------------------------------------------------------- import many schools

COLUMNS = ["School Name", "UDISE", "Board", "District", "Address", "Students", "Admin Name", "Admin Phone", "Admin Email"]


@router.get("/schools-imports/template.xlsx")
def import_template(me: Annotated[Principal, can("schools.manage")]) -> Response:
    wb = Workbook()
    wb.active.append(COLUMNS)
    wb.active.append(["Govt. HSS Example", "22110304501", "CGBSE", "Raipur", "Station Road", 812, "Example Admin",
                      "9826011223", ""])
    buf = io.BytesIO()
    wb.save(buf)
    return Response(buf.getvalue(), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    headers={"Content-Disposition": 'attachment; filename="schools-template.xlsx"'})


def read_sheet(file: UploadFile, max_mb: int = 5, max_rows: int = 2000) -> list[dict[str, str]]:
    data = file.file.read(max_mb * 1024 * 1024 + 1)
    if len(data) > max_mb * 1024 * 1024:
        raise ApiError(413, "import.too_big", f"The file is larger than {max_mb} MB.")
    try:
        if (file.filename or "").lower().endswith(".csv"):
            table = list(csv.reader(io.StringIO(data.decode("utf-8-sig"))))
        else:
            table = [list(r) for r in load_workbook(io.BytesIO(data), read_only=True, data_only=True).active.iter_rows(
                values_only=True)]
    except Exception:
        raise ApiError(422, "import.unreadable", "We could not read this file. Use Excel (.xlsx) or CSV.") from None
    table = [[("" if c is None else str(c)).strip() for c in r] for r in table]
    table = [r for r in table if any(r)]
    if len(table) < 2:
        raise ApiError(422, "import.empty", "The file has no rows.")
    if len(table) - 1 > max_rows:
        raise ApiError(422, "import.too_many", f"One file can hold up to {max_rows} rows.")
    head = [h.lower() for h in table[0]]
    return [dict(zip(head, r, strict=False)) for r in table[1:]]


@router.post("/schools-imports", status_code=201)
def check_import(file: UploadFile, me: Annotated[Principal, can("schools.manage")], db: Db) -> ImportOut:
    """Step 1: read and check. Nothing is saved to the school list yet."""
    ready, errors, seen = [], [], set()
    taken = set(db.scalars(select(School.udise_code).where(School.udise_code.is_not(None))))
    for i, r in enumerate(read_sheet(file), start=2):
        bad, udise = [], r.get("udise", "").removesuffix(".0")
        if len(r.get("school name", "")) < 3:
            bad.append("School name is missing")
        if not re.fullmatch(r"\d{11}", udise):
            bad.append("UDISE code needs 11 digits")
        elif udise in taken or udise in seen:
            bad.append("Already in the system" if udise in taken else "Twice in this file")
        if r.get("board") not in ("CGBSE", "CBSE", "ICSE", "State other"):
            bad.append("Board must be CGBSE, CBSE, ICSE or State other")
        if len(r.get("district", "")) < 2:
            bad.append("District is missing")
        if len(r.get("admin name", "")) < 2:
            bad.append("Admin name is missing")
        phone = email = None
        try:
            phone = clean_phone(r["admin phone"].removesuffix(".0")) if r.get("admin phone") else None
            email = clean_email(r["admin email"]) if r.get("admin email") else None
            if not phone and not email:
                bad.append("Admin phone or email is needed")
        except ValueError as e:
            bad.append(str(e))
        students = r.get("students", "").removesuffix(".0") or "0"
        if not students.isdigit() or int(students) > 50_000:
            bad.append("Students must be a number up to 50,000")
        seen.add(udise)
        if bad:
            errors.append({"row": i, "school": r.get("school name", ""), "problems": bad})
        else:
            ready.append({"name": r["school name"], "board": r["board"], "district": r["district"],
                          "address": r.get("address", ""), "udiseCode": udise, "approxStudents": int(students),
                          "admin": {"name": r["admin name"], "phone": phone, "email": email}})
    imp = SchoolImport(file_name=(file.filename or "")[:200], rows=ready, errors=errors, created_by=me.user.id)
    db.add(imp)
    db.commit()
    return ImportOut(id=imp.id, rows=len(ready) + len(errors), ready=len(ready), errors=errors, committed=False)


@router.post("/schools-imports/{import_id}/commit")
def commit_import(import_id: UUID, me: Annotated[Principal, can("schools.manage")], db: Db) -> ImportOut:
    """Step 2: save the rows that passed. All of them or none."""
    imp = db.get(SchoolImport, import_id, with_for_update=True)
    if not imp:
        raise not_found("import")
    if imp.committed_at:
        raise ApiError(409, "import.done", "This file was already imported.")
    people = []
    for r in imp.rows:
        people += _create(db, me, SchoolIn.model_validate(r))[1]
    imp.committed_at = now()
    db.commit()
    for p in people:
        tell_invited(*p)
    return ImportOut(id=imp.id, rows=len(imp.rows) + len(imp.errors), ready=len(imp.rows), errors=imp.errors, committed=True)
