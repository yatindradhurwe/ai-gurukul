import csv
import io
import re
from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Response, UploadFile
from openpyxl import Workbook, load_workbook
from pydantic import Field
from sqlalchemy import exists, func, or_, select
from sqlalchemy.orm import Session

from .. import core_client
from ..api import Api, ApiIn, Email, Limit, Page, Phone, clean_email, clean_phone, like, now, paginate
from ..deps import Db, Principal, can, today
from ..errors import ApiError
from ..records import audit, emit
from . import pdf
from .common import academic_year, check_student, get, invalid, my_class_ids, next_number
from .models import (
    AttendanceRecord,
    AttendanceSession,
    ClassEnrollment,
    ParentContact,
    SchoolClass,
    Student,
    StudentImportBatch,
)

router = APIRouter(prefix="/v1/students", tags=["Students"])
Viewer = Annotated[Principal, can("students.view")]
Editor = Annotated[Principal, can("students.edit")]
Gender = Literal["Girl", "Boy", "Other"]
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


class ContactIO(ApiIn):
    name: str = Field(min_length=2, max_length=120)
    relation: str = Field("Parent", max_length=30)
    phone: Phone | None = None
    email: Email | None = None
    reminders: bool = True


class StudentIn(ApiIn):
    name: str = Field(min_length=2, max_length=120)
    dob: date
    gender: Gender
    class_id: UUID | None = None
    roll_no: int | None = Field(None, ge=1, le=999)
    admission_no: str | None = Field(None, max_length=40, description="Made for you when empty")
    address: str = Field("", max_length=400)
    bus_route: str = Field("", max_length=60)
    contacts: list[ContactIO] = Field(min_length=1, max_length=4)


class StudentPatch(ApiIn):
    name: str | None = Field(None, min_length=2, max_length=120)
    dob: date | None = None
    gender: Gender | None = None
    class_id: UUID | None = None
    roll_no: int | None = Field(None, ge=1, le=999)
    address: str | None = Field(None, max_length=400)
    bus_route: str | None = Field(None, max_length=60)
    contacts: list[ContactIO] | None = Field(None, min_length=1, max_length=4)


class StudentRow(Api):
    id: UUID
    admission_no: str
    name: str
    class_id: UUID | None
    class_label: str
    roll_no: int | None
    status: str
    parent_name: str
    parent_phone: str | None
    attendance_percent: int | None = Field(description="This academic year; empty when nothing is marked yet")
    last_sign_in_at: datetime | None
    parent_on_app: bool


class YearRow(Api):
    academic_year: str
    class_label: str
    roll_no: int | None


class StudentOut(StudentRow):
    dob: date
    gender: str
    address: str
    bus_route: str
    joined_on: date
    left_on: date | None
    contacts: list[ContactIO]
    history: list[YearRow]


class Summary(Api):
    students: int
    signed_in: int
    never_signed_in: int
    parents_on_app: int
    parent_phone_missing: int


class SlipsIn(ApiIn):
    student_ids: list[UUID] = Field(min_length=1, max_length=200)


class PromoteIn(ApiIn):
    from_class_id: UUID
    to_class_id: UUID
    academic_year: str = Field(pattern=r"^\d{4}-\d{2}$", description="The new year, such as 2027-28")
    stay_back_ids: list[UUID] = Field([], description="Students who repeat the class")


class PromoteOut(Api):
    promoted: int
    stayed: int
    skipped: int = Field(description="Already placed for the new year")


class ImportOut(Api):
    id: UUID
    rows: int
    ready: int
    errors: list[dict]
    committed: bool


# ---------------------------------------------------------------- helpers


def attendance_percent(db: Session, ids: list[UUID], since: date, until: date | None = None) -> dict[UUID, int]:
    """Late counts as present. Approved leave and unmarked days are left out."""
    if not ids:
        return {}
    came = func.count().filter(AttendanceRecord.status.in_(["present", "late"]))
    q = (select(AttendanceRecord.student_id, came, func.count()).join(AttendanceSession, AttendanceSession.id == AttendanceRecord.session_id)
         .where(AttendanceRecord.student_id.in_(ids), AttendanceSession.date >= since, AttendanceSession.status == "saved",
                AttendanceRecord.status.in_(["present", "late", "absent"])).group_by(AttendanceRecord.student_id))
    if until:
        q = q.where(AttendanceSession.date <= until)
    return {sid: round(100 * a / n) for sid, a, n in db.execute(q)}


def year_start(me: Principal) -> date:
    return date.fromisoformat(me.school["settings"]["academicYear"]["startsOn"])


def rows_out(db: Session, me: Principal, students: list[Student]) -> list[StudentRow]:
    ids = [s.id for s in students]
    pct = attendance_percent(db, ids, year_start(me))
    seen = core_client.core.sign_ins(me.school_id, ids)
    out = []
    for s in students:
        c, x = (s.contacts[0] if s.contacts else None), seen.get(str(s.id), {})
        out.append(StudentRow(
            id=s.id, admission_no=s.admission_no, name=s.name, class_id=s.class_id, roll_no=s.roll_no, status=s.status,
            class_label=s.klass.label if s.klass else "", parent_name=c.name if c else "", parent_phone=c.phone if c else None,
            attendance_percent=pct.get(s.id), last_sign_in_at=x.get("lastSignInAt"), parent_on_app=x.get("parentOnApp", False)))
    return out


def full_out(db: Session, me: Principal, s: Student) -> StudentOut:
    hist = db.execute(select(ClassEnrollment, SchoolClass).join(SchoolClass, SchoolClass.id == ClassEnrollment.class_id)
                      .where(ClassEnrollment.student_id == s.id).order_by(ClassEnrollment.academic_year.desc()))
    return StudentOut(
        **rows_out(db, me, [s])[0].model_dump(), dob=s.dob, gender=s.gender, address=s.address, bus_route=s.bus_route,
        joined_on=s.joined_on, left_on=s.left_on, contacts=[ContactIO.model_validate(c) for c in s.contacts],
        history=[YearRow(academic_year=e.academic_year, class_label=c.label, roll_no=e.roll_no) for e, c in hist])


def core_shape(s: Student) -> dict:
    return {"id": str(s.id), "name": s.name, "loginId": s.admission_no, "classLabel": s.klass.label if s.klass else "",
            "guardians": [{"name": c.name, "relation": c.relation, "phone": c.phone, "email": c.email} for c in s.contacts]}


def find_twin(db: Session, name: str, dob: date, phones: set[str]) -> Student | None:
    """Same name, birthday and parent phone is the same child."""
    return db.scalar(select(Student).where(
        func.lower(Student.name) == name.lower(), Student.dob == dob, Student.status == "active",
        exists().where(ParentContact.student_id == Student.id, ParentContact.phone.in_(phones))).limit(1))


def place(db: Session, me: Principal, s: Student, class_id: UUID | None, roll_no: int | None) -> None:
    """Put a student in a class for the current year and keep the yearly history in step."""
    s.klass = get(db, SchoolClass, class_id, "class") if class_id else None
    s.class_id, s.roll_no = class_id, roll_no
    e = db.scalar(select(ClassEnrollment).where(ClassEnrollment.student_id == s.id,
                                                ClassEnrollment.academic_year == academic_year(me)))
    if not class_id:
        if e:
            db.delete(e)
    elif e:
        e.class_id, e.roll_no = class_id, roll_no
    else:
        db.add(ClassEnrollment(student_id=s.id, class_id=class_id, academic_year=academic_year(me), roll_no=roll_no))


def new_student(db: Session, me: Principal, body: StudentIn) -> Student:
    """Adds the record. The caller must then call core_client.core.save_students and commit."""
    if body.dob >= today():
        raise invalid("dob", "Must be in the past")
    phones = {c.phone for c in body.contacts if c.phone}
    if t := find_twin(db, body.name, body.dob, phones):
        raise ApiError(409, "student.duplicate", f"{t.name} is already here as {t.admission_no}.", {"studentId": str(t.id)})
    number = body.admission_no
    if number and db.scalar(select(Student.id).where(func.lower(Student.admission_no) == number.lower())):
        raise ApiError(409, "student.number_taken", "This admission number is already used.",
                       {"fields": {"admissionNo": "Already used"}})
    while not number:
        prefix = re.sub(r"[^A-Z0-9]", "", me.school["code"].upper())[:6]
        guess = f"{prefix}/{today().year}/{next_number(db, f'admission-{today().year}'):04d}"
        if not db.scalar(select(Student.id).where(Student.admission_no == guess)):
            number = guess
    s = Student(id=uuid4(), admission_no=number, joined_on=today(),
                **body.model_dump(include={"name", "dob", "gender", "address", "bus_route"}))
    s.contacts = [ParentContact(position=i, **c.model_dump()) for i, c in enumerate(body.contacts)]
    db.add(s)
    db.flush()
    place(db, me, s, body.class_id, body.roll_no)
    db.flush()
    audit(db, me, "student.added", "student", s.id, admissionNo=number)
    emit(db, "student.enrolled.v1", studentId=str(s.id), classId=str(s.class_id) if s.class_id else None)
    return s


# ---------------------------------------------------------------- list, add, change


@router.get("")
def list_students(me: Viewer, db: Db, q: str = "", class_id: UUID | None = None, status: str = "active",
                  cursor: str | None = None, limit: Limit = 50) -> Page[StudentRow]:
    stmt, mine = select(Student).where(Student.status == status), my_class_ids(db, me)
    if mine is not None:
        stmt = stmt.where(Student.class_id.in_(mine))
    if class_id:
        stmt = stmt.where(Student.class_id == class_id)
    if q:
        by_parent = exists().where(ParentContact.student_id == Student.id, ParentContact.phone.ilike(like(q)))
        stmt = stmt.where(or_(Student.name.ilike(like(q)), Student.admission_no.ilike(like(q)), by_parent))
    rows, nxt, total = paginate(db, stmt, [Student.name, Student.id], cursor, limit)
    return Page(items=rows_out(db, me, rows), next_cursor=nxt, total=total)


@router.post("", status_code=201)
def add_student(body: StudentIn, me: Editor, db: Db) -> StudentOut:
    s = new_student(db, me, body)
    core_client.core.save_students(me.school_id, [core_shape(s)])
    db.commit()
    return full_out(db, me, s)


@router.get("/summary")
def summary(me: Editor, db: Db) -> Summary:
    ids = list(db.scalars(select(Student.id).where(Student.status == "active")))
    seen = {}
    for i in range(0, len(ids), 500):
        seen |= core_client.core.sign_ins(me.school_id, ids[i:i + 500])
    with_phone = db.scalar(select(func.count(func.distinct(ParentContact.student_id))).join(
        Student, Student.id == ParentContact.student_id).where(Student.status == "active", ParentContact.phone.is_not(None)))
    signed = sum(1 for x in seen.values() if x["lastSignInAt"])
    return Summary(students=len(ids), signed_in=signed, never_signed_in=len(ids) - signed,
                   parents_on_app=sum(1 for x in seen.values() if x["parentOnApp"]), parent_phone_missing=len(ids) - with_phone)


@router.post("/slips.pdf")
def slips(body: SlipsIn, me: Editor, db: Db) -> Response:
    """Sign-in slips. Each printing makes new passwords, so older slips stop working."""
    students = {s.id: s for s in db.scalars(select(Student).where(Student.id.in_(body.student_ids), Student.status == "active"))}
    if len(students) != len(set(body.student_ids)):
        raise ApiError(404, "student.not_found", "A student in this list was not found.")
    made = core_client.core.slips(me.school_id, list(students))
    cards = [{**m, "name": students[UUID(m["studentId"])].name,
              "class": k.label if (k := students[UUID(m["studentId"])].klass) else ""} for m in made]
    audit(db, me, "student.slips_printed", "student", count=len(cards), students=[m["studentId"] for m in made])
    db.commit()
    return pdf.response(pdf.slips(me.school["name"], sorted(cards, key=lambda c: (c["class"], c["name"]))), "sign-in-slips")


@router.post("/promote")
def promote(body: PromoteIn, me: Editor, db: Db) -> PromoteOut:
    """Move a class to the next year. Order between classes does not matter: anyone already placed is skipped."""
    a, b = get(db, SchoolClass, body.from_class_id, "class"), get(db, SchoolClass, body.to_class_id, "class")
    if body.academic_year <= academic_year(me):
        raise invalid("academicYear", f"Must be after the current year, {academic_year(me)}")
    students = list(db.scalars(select(Student).where(Student.class_id == a.id, Student.status == "active").order_by(Student.name)))
    done = set(db.scalars(select(ClassEnrollment.student_id).where(ClassEnrollment.academic_year == body.academic_year)))
    fresh, stay = [s for s in students if s.id not in done], set(body.stay_back_ids)
    for s in fresh:
        to = a if s.id in stay else b
        db.add(ClassEnrollment(student_id=s.id, class_id=to.id, academic_year=body.academic_year))
        s.klass, s.class_id, s.roll_no = to, to.id, None
    db.flush()
    core_client.core.save_students(me.school_id, [core_shape(s) for s in fresh])
    audit(db, me, "students.promoted", "class", a.id, to=b.label, year=body.academic_year, count=len(fresh))
    db.commit()
    stayed = sum(1 for s in fresh if s.id in stay)
    return PromoteOut(promoted=len(fresh) - stayed, stayed=stayed, skipped=len(students) - len(fresh))


# ---------------------------------------------------------------- import

COLUMNS = ["Name", "Admission No", "Class", "Roll No", "Date of Birth", "Gender", "Parent Name", "Parent Phone",
           "Parent Email", "Address"]
MAX_ROWS, MAX_MB = 2000, 5


@router.get("/imports/template.xlsx")
def template(me: Editor) -> Response:
    wb = Workbook()
    ws = wb.active
    ws.append(COLUMNS)
    ws.append(["Example Student", "0042", "9-A", 1, "2012-08-15", "Girl", "Example Parent", "9826011223", "", ""])
    for col in "BH":
        for cell in ws[col]:
            cell.number_format = "@"  # text, so Excel keeps leading zeroes
    buf = io.BytesIO()
    wb.save(buf)
    return Response(buf.getvalue(), media_type=XLSX, headers={"Content-Disposition": 'attachment; filename="students-template.xlsx"'})


def _cell(v) -> str:
    if v is None:
        return ""
    if isinstance(v, datetime):
        return v.date().isoformat()
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v).strip()


def read_sheet(file: UploadFile) -> list[dict[str, str]]:
    data = file.file.read(MAX_MB * 1024 * 1024 + 1)
    if len(data) > MAX_MB * 1024 * 1024:
        raise ApiError(413, "import.too_big", f"The file is larger than {MAX_MB} MB.")
    table: list[list[str]] = []
    try:
        if (file.filename or "").lower().endswith(".csv"):
            source = csv.reader(io.StringIO(data.decode("utf-8-sig")))
        else:
            source = load_workbook(io.BytesIO(data), read_only=True, data_only=True).active.iter_rows(max_col=40, values_only=True)
        for raw in source:
            row = [_cell(c) for c in raw]
            if any(row):
                table.append(row)
            if len(table) > MAX_ROWS + 1:  # stop early: a small file can unpack into millions of rows
                break
    except Exception:
        raise ApiError(422, "import.unreadable", "We could not read this file. Use Excel (.xlsx) or CSV.") from None
    if len(table) < 2:
        raise ApiError(422, "import.empty", "The file has no rows.")
    if len(table) - 1 > MAX_ROWS:
        raise ApiError(422, "import.too_many", f"One file can hold up to {MAX_ROWS} students.")
    head = [h.lower() for h in table[0]]
    if missing := {"name", "date of birth", "gender", "parent name"} - set(head):
        raise ApiError(422, "import.columns", "Some columns are missing. Start from the template.", {"columns": sorted(missing)})
    return [dict(zip(head, r, strict=False)) for r in table[1:]]


def _date(v: str) -> date:
    for f in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%d.%m.%Y"):
        try:
            return datetime.strptime(v, f).date()
        except ValueError:
            continue
    raise ValueError("Date of birth should look like 2012-08-15 or 15/08/2012")


@router.post("/imports", status_code=201)
def check_import(file: UploadFile, me: Editor, db: Db) -> ImportOut:
    """Step 1: read the file and report problems. Nothing is added yet."""
    classes = {c.label.lower(): str(c.id) for c in db.scalars(select(SchoolClass))}
    numbers = set(db.scalars(select(func.lower(Student.admission_no))))
    twins = {(n.lower(), d, p) for n, d, p in db.execute(
        select(Student.name, Student.dob, ParentContact.phone).join(ParentContact).where(Student.status == "active"))}
    ready, errors = [], []
    for i, r in enumerate(read_sheet(file), start=2):
        bad: list[str] = []

        def tidy(fn, value, bad=bad):
            try:
                return fn(value) if value else None
            except ValueError as e:
                bad.append(str(e))
                return None

        name, number, parent = r.get("name", ""), r.get("admission no", ""), r.get("parent name", "")
        dob = tidy(_date, r.get("date of birth", ""))
        phone, email = tidy(clean_phone, r.get("parent phone", "")), tidy(clean_email, r.get("parent email", ""))
        gender = {"g": "Girl", "f": "Girl", "girl": "Girl", "female": "Girl", "b": "Boy", "m": "Boy", "boy": "Boy",
                  "male": "Boy", "other": "Other"}.get(r.get("gender", "").lower())
        if not 2 <= len(name) <= 120:
            bad.append("Name is missing or too long")
        if not r.get("date of birth"):
            bad.append("Date of birth is missing")
        elif dob and dob >= today():
            bad.append("Date of birth is in the future")
        if not gender:
            bad.append("Gender should be Girl, Boy or Other")
        if not 2 <= len(parent) <= 120:
            bad.append("Parent name is missing or too long")
        label = r.get("class", "")
        if label and label.lower() not in classes:
            bad.append(f"Class {label} does not exist yet")
        roll = r.get("roll no", "")
        if roll and not (roll.isdecimal() and 1 <= int(roll) <= 999):
            bad.append("Roll no. must be a number from 1 to 999")
        if len(number) > 40:
            bad.append("Admission number is too long")
        if number and number.lower() in numbers:
            bad.append(f"Admission number {number} is already used")
        if dob and phone and (name.lower(), dob, phone) in twins:
            bad.append("This student is already here, or twice in this file")
        if bad:
            errors.append({"row": i, "name": name[:120], "problems": bad})
            continue
        if number:
            numbers.add(number.lower())
        twins.add((name.lower(), dob, phone))
        ready.append({
            "name": name, "dob": dob.isoformat(), "gender": gender, "classId": classes.get(label.lower()),
            "rollNo": int(roll) if roll else None, "admissionNo": number or None, "address": r.get("address", "")[:400],
            "contacts": [{"name": parent, "phone": phone, "email": email}]})
    batch = StudentImportBatch(file_name=(file.filename or "")[:200], rows=ready, errors=errors)
    db.add(batch)
    db.commit()
    return ImportOut(id=batch.id, rows=len(ready) + len(errors), ready=len(ready), errors=errors, committed=False)


@router.post("/imports/{batch_id}/commit")
def commit_import(batch_id: UUID, me: Editor, db: Db) -> ImportOut:
    """Step 2: add every row that passed, or none if something has changed since the check."""
    b = get(db, StudentImportBatch, batch_id, "import", lock=True)
    if b.committed_at:
        raise ApiError(409, "import.done", "This file was already imported.")
    made = [new_student(db, me, StudentIn.model_validate(r)) for r in b.rows]
    core_client.core.save_students(me.school_id, [core_shape(s) for s in made])
    n, errors = len(b.rows), b.errors
    b.committed_at, b.rows = now(), []  # the children's details are in the student list now
    audit(db, me, "students.imported", "student_import", b.id, count=len(made))
    db.commit()
    return ImportOut(id=b.id, rows=n + len(errors), ready=n, errors=errors, committed=True)


# ---------------------------------------------------------------- one student (kept last so fixed paths win)


@router.get("/{student_id}")
def one_student(student_id: UUID, me: Annotated[Principal, can("students.view", "family.view")], db: Db) -> StudentOut:
    return full_out(db, me, check_student(db, me, student_id))


@router.patch("/{student_id}")
def change_student(student_id: UUID, body: StudentPatch, me: Editor, db: Db) -> StudentOut:
    s = get(db, Student, student_id, "student", lock=True)
    if s.status != "active":
        raise ApiError(409, "student.left", "This student has left the school.")
    changes = body.model_dump(exclude_unset=True)
    if changes.get("dob") and changes["dob"] >= today():
        raise invalid("dob", "Must be in the past")
    for k in ("name", "dob", "gender", "address", "bus_route"):
        if changes.get(k) is not None:
            setattr(s, k, changes[k])
    if "class_id" in changes or "roll_no" in changes:
        moved = "class_id" in changes and changes["class_id"] != s.class_id
        place(db, me, s, changes.get("class_id", s.class_id), changes.get("roll_no", None if moved else s.roll_no))
    if body.contacts:
        s.contacts = [ParentContact(position=i, **c.model_dump()) for i, c in enumerate(body.contacts)]
    db.flush()
    core_client.core.save_students(me.school_id, [core_shape(s)])
    audit(db, me, "student.updated", "student", s.id, fields=sorted(changes))
    db.commit()
    return full_out(db, me, s)
