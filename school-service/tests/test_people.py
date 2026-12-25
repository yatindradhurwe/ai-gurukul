import io
from datetime import timedelta

from openpyxl import Workbook, load_workbook

from app.deps import today
from app.records import relay_audit


def test_student_life(w, core):
    a, b = w.klass("9", "A"), w.klass("10", "A")
    s = w.student(name="Aarav Sahu", classId=a["id"], rollNo=1)
    assert s["classLabel"] == "9-A" and s["admissionNo"].endswith("/0001") and s["history"][0]["academicYear"] == "2026-27"
    assert core.students[s["id"]]["loginId"] == s["admissionNo"]
    twin = {"name": "aarav sahu", "dob": s["dob"], "gender": "Boy", "contacts": s["contacts"]}
    assert w.admin("POST", "/students", 409, json=twin)["error"]["code"] == "student.duplicate"
    w.admin("PATCH", f"/students/{s['id']}", json={"address": "Durg", "rollNo": 7})
    assert w.admin("GET", f"/students/{s['id']}")["rollNo"] == 7
    w.admin("PATCH", f"/students/{s['id']}", 422, json={"nmae": "typo"})
    w.admin("PATCH", f"/students/{s['id']}", 422, json={"dob": "2099-01-01"})

    repeat = w.student(classId=a["id"])
    move = {"fromClassId": a["id"], "toClassId": b["id"], "academicYear": "2027-28", "stayBackIds": [repeat["id"]]}
    assert w.admin("POST", "/students/promote", json=move) == {"promoted": 1, "stayed": 1, "skipped": 0}
    assert w.admin("POST", "/students/promote", json=move) == {"promoted": 0, "stayed": 0, "skipped": 1}
    full = w.admin("GET", f"/students/{s['id']}")
    assert full["classLabel"] == "10-A" and [h["classLabel"] for h in full["history"]] == ["10-A", "9-A"]
    w.admin("POST", "/students/promote", 422, json={**move, "academicYear": "2026-27"})


def test_nothing_is_saved_when_core_is_down(w, core):
    core.down = True
    body = {"name": "Lost Child", "dob": "2014-01-01", "gender": "Boy", "contacts": [{"name": "Father", "phone": "9811111111"}]}
    w.admin("POST", "/students", 503, json=body)
    core.down = False
    assert w.admin("GET", "/students")["total"] == 0
    w.admin("POST", "/students", 201, json=body)


def test_list_pages_and_search(w):
    for i in range(5):
        w.student(name=f"Kid {i}")
    seen, cursor = [], ""
    while cursor is not None:
        page = w.admin("GET", f"/students?limit=2{'&cursor=' + cursor if cursor else ''}")
        seen += [x["name"] for x in page["items"]]
        cursor = page["nextCursor"]
    assert seen == [f"Kid {i}" for i in range(5)] and page["total"] == 5
    assert w.admin("GET", "/students?q=kid 3")["total"] == 1
    assert w.admin("GET", "/students?q=%25")["total"] == 0


def sheet(rows):
    wb = Workbook()
    for r in rows:
        wb.active.append(r)
    buf = io.BytesIO()
    wb.save(buf)
    return {"file": ("students.xlsx", buf.getvalue())}


def test_import(w):
    w.klass("9", "A")
    head = [c.value for c in load_workbook(io.BytesIO(w.admin("GET", "/students/imports/template.xlsx").content)).active[1]]
    good = [[f"Row {i}", None, "9-a", i + 1, "15/08/2012", "F", "Parent", 9826000000 + i, None, "Durg"] for i in range(60)]
    bad = [["", None, "12-Z", "x", "yesterday", "?", "", "123", "nope", None], good[0]]
    r = w.admin("POST", "/students/imports", 201, files=sheet([head, *good, *bad]))
    assert (r["rows"], r["ready"]) == (62, 60)
    assert r["errors"][0]["row"] == 62 and len(r["errors"][0]["problems"]) == 8 and "twice" in r["errors"][1]["problems"][0]
    assert w.admin("GET", "/students")["total"] == 0
    w.admin("POST", f"/students/imports/{r['id']}/commit")
    assert w.admin("GET", "/students?limit=1")["total"] == 60
    w.admin("POST", f"/students/imports/{r['id']}/commit", 409)
    w.admin("POST", "/students/imports", 422, files={"file": ("x.xlsx", b"not a sheet")})
    w.admin("POST", "/students/imports", 422, files={"file": ("x.csv", b"Name,Other\nA,B\n")})


def test_slips_pdf(w):
    ids = [w.student()["id"] for _ in range(9)]
    pdf = w.admin("POST", "/students/slips.pdf", json={"studentIds": ids})
    assert pdf.content[:5] == b"%PDF-" and pdf.content.count(b"/Type /Page\n") == 2


def test_staff(w, core):
    s, teacher = w.staff(subjects=["Maths"], salaryPaise=4_500_000)
    assert s["employeeNo"] == "EMP-101" and s["hasSignIn"]
    w.admin("POST", "/staff", 409, json={"name": "Again", "role": "Peon", "phone": s["phone"], "joinedOn": "2020-01-01"})
    c = w.klass(classTeacherId=s["id"])
    w.admin("PUT", f"/classes/{c['id']}/subjects", json=[{"subject": "Maths", "teacherId": s["id"], "periodsPerWeek": 5}])
    assert w.admin("GET", f"/staff/{s['id']}")["teaches"][0]["classLabel"] == "9-A"
    rows = w.admin("PUT", "/staff-attendance", json={"date": str(today()), "marks": [{"staffId": s["id"], "status": "late"}]})
    assert rows[0]["status"] == "late" and w.admin("GET", "/staff")["items"][0]["today"] == "late"
    tomorrow = str(today() + timedelta(days=1))
    w.admin("PUT", "/staff-attendance", 422, json={"date": tomorrow, "marks": [{"staffId": s["id"], "status": "late"}]})
    gone = w.admin("POST", f"/staff/{s['id']}/exit", json={"leftOn": str(today()), "reason": "Moved"})
    assert gone["teaches"] == [] and gone["classTeacherOf"] == [] and core.left
    assert w.admin("GET", "/staff")["total"] == 0 and w.admin("GET", "/staff?left=true")["total"] == 1


def test_activity_log_reaches_core_once(w, core):
    w.student()
    while relay_audit():
        pass
    mine = [r for r in core.audit if r["schoolId"] == str(w.id)]
    assert [r["action"] for r in mine] == ["student.added"] and mine[0]["actorName"] == "School_Admin"
    assert relay_audit() == 0
