"""Classes, timetable, covers and attendance."""

import time
from datetime import timedelta
from uuid import UUID

from app.deps import today
from app.erp.solver import CannotBuild, Load, build


def register(caller, class_id, status="present", **kw):
    s = caller("POST", "/attendance/sessions", json={"classId": class_id, **kw})
    return s, [{"studentId": r["studentId"], "status": status} for r in s["records"]]


def test_classes(w):
    w.klass("10", "B")
    c = w.klass("LKG", "A")
    assert [x["label"] for x in w.admin("GET", "/classes")] == ["LKG-A", "10-B"]
    assert c["missing"] == ["Class teacher", "Subjects", "Timetable", "Students"]
    w.admin("POST", "/classes", 409, json={"grade": "LKG", "section": "a"})
    w.admin("PUT", f"/classes/{c['id']}/subjects", 422, json=[{"subject": "Art", "periodsPerWeek": 2}, {"subject": "art", "periodsPerWeek": 1}])
    w.admin("DELETE", f"/classes/{c['id']}", 204)
    w.student(classId=w.klass("1", "A")["id"])
    used = w.admin("GET", "/classes")[0]
    w.admin("DELETE", f"/classes/{used['id']}", 409)


def test_attendance(w, core):
    t, teacher = w.staff()
    _, stranger = w.staff()
    c = w.klass(classTeacherId=t["id"])
    a, b = w.student(classId=c["id"]), w.student(classId=c["id"])
    parent = w.person("parent", student_ids=[a["id"]])
    leave = parent("POST", "/leave", 201, json={"studentId": a["id"], "leaveType": "Sick leave", "startsOn": str(today()), "endsOn": str(today())})
    stranger("PATCH", f"/leave/{leave['id']}", 404, json={"decision": "approved"})
    teacher("PATCH", f"/leave/{leave['id']}", json={"decision": "approved"})

    stranger("POST", "/attendance/sessions", 404, json={"classId": c["id"]})
    s, marks = register(teacher, c["id"])
    assert {r["studentId"]: r["status"] for r in s["records"]} == {a["id"]: "leave", b["id"]: "unmarked"}
    path = f"/attendance/sessions/{s['id']}/records"
    assert teacher("PUT", path, 422, json={"records": marks[:1] if marks[0]["studentId"] == a["id"] else marks[1:]})["error"]["code"] == "attendance.incomplete"
    marks = [{"studentId": a["id"], "status": "leave"}, {"studentId": b["id"], "status": "absent"}]
    first = teacher("PUT", path, json={"records": marks})
    assert first["status"] == "saved" and teacher("PUT", path, json={"records": marks})["records"] == first["records"]
    day = w.admin("GET", "/attendance/day")
    assert (day["absent"], day["leave"], day["classesSaved"]) == (1, 1, 1)
    w.admin("PUT", path, json={"records": [{"studentId": b["id"], "status": "late"}]})
    assert w.admin("GET", f"/attendance/month?class_id={c['id']}&month={today():%Y-%m}")["rows"][0]["days"]
    assert parent("GET", f"/attendance/students/{a['id']}")["days"][0]["status"] == "leave"
    parent("GET", f"/attendance/students/{b['id']}", 404)
    assert w.admin("GET", f"/students/{b['id']}")["attendancePercent"] == 100
    teacher("POST", "/attendance/sessions", 422, json={"classId": c["id"], "date": str(today() + timedelta(days=1))})


def test_earlier_days_belong_to_the_office(w):
    t, teacher = w.staff()
    c = w.klass(classTeacherId=t["id"])
    w.student(classId=c["id"])
    from sqlalchemy import text

    from app.db import school_session
    with school_session(w.id) as db:
        db.execute(text("update students set joined_on = '2026-04-01'"))
        db.commit()
    s, marks = register(w.admin, c["id"], date=str(today() - timedelta(days=1)))
    assert teacher("PUT", f"/attendance/sessions/{s['id']}/records", 403, json={"records": marks})["error"]["code"] == "attendance.locked"
    w.admin("PUT", f"/attendance/sessions/{s['id']}/records", json={"records": marks})


def test_closed_days(http, core):
    from .conftest import World
    w = World(http, core, holidays=[{"name": "Fest", "startsOn": str(today()), "endsOn": str(today())}])
    c = w.klass()
    assert w.admin("POST", "/attendance/sessions", 409, json={"classId": c["id"]})["error"]["code"] == "attendance.holiday"


def test_camera_only_suggests(w, http):
    c = w.klass()
    s, no = w.student(classId=c["id"]), w.student(classId=c["id"])  # the second child's parents never said yes
    reg, _ = register(w.admin, c["id"])
    body = {"schoolId": str(w.id), "classId": c["id"], "date": str(today()), "results": [{"studentId": x["id"], "status": "absent", "confidence": 61} for x in (s, no)]}

    def camera():
        return http.post("/v1/internal/attendance/camera", json=body, headers={"X-Service-Token": "test-service-token"}).status_code

    assert camera() == 403  # the school has not switched the module on
    w.school["modules"].append("face_attendance")
    assert camera() == 204 and w.admin("GET", "/attendance/review") == []
    w.core.consents = {UUID(s["id"])}
    assert camera() == 204
    assert {r["status"] for r in w.admin("GET", f"/attendance/sessions/{reg['id']}")["records"]} == {"unmarked"}
    assert [(r["studentId"], r["cameraConfidence"]) for r in w.admin("GET", "/attendance/review")] == [(s["id"], 61)]


def test_timetable_clash_and_short_day(w):
    p = w.periods()
    t, teacher = w.staff()
    a, b = w.klass("9", "A"), w.klass("9", "B")
    slot = {"day": today().weekday(), "periodId": p[0]["id"], "subject": "Maths", "teacherId": t["id"]}
    w.admin("PUT", "/timetable", json={"classId": a["id"], "slots": [slot]})
    e = w.admin("PUT", "/timetable", 409, json={"classId": b["id"], "slots": [slot]})["error"]
    assert e["code"] == "timetable.clash" and "9-A" in e["message"]
    w.admin("PUT", "/timetable", json={"classId": a["id"], "slots": [slot]})  # saving the same week again is fine
    assert teacher("GET", "/timetable")[0]["classLabel"] == "9-A"
    w.admin("PUT", "/timetable/short-day", json={"date": str(today()), "periodMinutes": 30})
    day = teacher("GET", "/timetable/day")
    assert day["periods"][0]["subject"] == "Maths" and day["periods"][1]["startsAt"] == "08:30:00"
    assert w.admin("PUT", "/periods", 409, json=[{"label": "B", "startsAt": "08:00", "endsAt": "08:10", "isBreak": True}])["error"]["code"] == "period.in_use"


def test_covers(w):
    p = w.periods(2)
    (away, _), (same, same_call), (busy, _), (free, _) = (w.staff(subjects=["Maths"]), w.staff(subjects=["maths"]), w.staff(), w.staff())
    a, b = w.klass("9", "A"), w.klass("9", "B")
    s = w.student(classId=a["id"])
    d = today().weekday()
    w.admin("PUT", "/timetable", json={"classId": a["id"], "slots": [{"day": d, "periodId": p[0]["id"], "subject": "Maths", "teacherId": away["id"]}]})
    w.admin("PUT", "/timetable", json={"classId": b["id"], "slots": [{"day": d, "periodId": p[0]["id"], "subject": "Art", "teacherId": busy["id"]}]})
    out = w.admin("POST", "/timetable/absences", json={"staffId": away["id"], "date": str(today())})
    names = [x["staffId"] for x in out["periods"][0]["suggestions"]]
    assert names == [same["id"], free["id"]]
    cover = {"classId": a["id"], "periodId": p[0]["id"]}
    for bad, code in ((away, "cover.absent"), (busy, "cover.busy")):
        body = {"date": str(today()), "covers": [{**cover, "teacherId": bad["id"]}]}
        assert w.admin("POST", "/timetable/covers", 409, json=body)["error"]["code"] == code
    same_call("POST", "/attendance/sessions", 404, json={"classId": a["id"]})
    w.admin("POST", "/timetable/covers", json={"date": str(today()), "covers": [{**cover, "teacherId": same["id"]}]})
    parent = w.person("parent", student_ids=[s["id"]])
    lesson = parent("GET", "/timetable/day")["periods"][0]
    assert lesson["teacher"] == same["name"] and lesson["change"] == "cover"
    same_call("POST", "/attendance/sessions", json={"classId": a["id"]})  # a cover teacher may mark this class today
    assert w.admin("GET", "/timetable/covers")[0]["absentTeacher"] == away["name"]
    w.admin("DELETE", f"/timetable/absences/{away['id']}/{today()}", 204)
    assert parent("GET", "/timetable/day")["periods"][0]["teacher"] == away["name"]


def no_clash(slots):
    for who in ("classId", "teacherId"):
        keys = [(s[who], s["day"], s["periodId"]) for s in slots]
        assert len(keys) == len(set(keys))


def test_auto_build(w):
    w.periods()
    teachers = [w.staff()[0]["id"] for _ in range(3)]
    for sec in "ABC":
        c = w.klass("9", sec)
        w.admin("PUT", f"/classes/{c['id']}/subjects", json=[
            {"subject": n, "teacherId": t, "periodsPerWeek": 7} for n, t in zip(("Maths", "Hindi", "Science"), teachers, strict=True)])
    job = w.admin("POST", "/timetable/build", 202)
    for _ in range(300):
        job = w.admin("GET", f"/jobs/{job['id']}")
        if job["status"] != "running":
            break
        time.sleep(0.1)
    assert job["status"] == "done", job
    assert w.admin("POST", f"/timetable/build/{job['id']}/apply") == {"slots": 63}
    no_clash(job["result"]["slots"])
    c = w.admin("GET", "/classes")[0]
    w.admin("PUT", f"/classes/{c['id']}/subjects", json=[{"subject": n, "teacherId": teachers[0], "periodsPerWeek": 20} for n in ("Aa", "Bb")])
    assert "week has 28" in w.admin("POST", "/timetable/build", 422)["error"]["message"]


def test_solver_spreads_a_real_school_and_explains_failure():
    loads = [Load(f"c{c}", f"{c}", f"s{s}", f"t{s}-{c // 5}", "", 6) for c in range(20) for s in range(7)]
    slots = build(loads, list(range(6)), [f"p{i}" for i in range(8)], seconds=30)
    assert len(slots) == 20 * 7 * 6
    no_clash(slots)
    per_day = [(s["classId"], s["subject"], s["day"]) for s in slots]
    assert len(per_day) == len(set(per_day))
    try:
        build([Load(f"c{i}", str(i), "x", "t", "Asha", 4) for i in range(3)], [0, 1], ["a", "b"], 5)
        raise AssertionError("should not fit")
    except CannotBuild as e:
        assert "Asha is given 12 periods" in e.problems[0]
