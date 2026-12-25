"""Admissions, leave, approvals, papers and inventory."""

from datetime import datetime, timedelta

from app.config import INDIA
from app.deps import today

FORM = {"childName": "Tara Bai", "dob": "2020-02-02", "gender": "Girl", "classSought": "1", "parentName": "Meena Bai", "phone": "9826011111",
        "session": "2027-28"}


def test_from_enquiry_to_student(w, core):
    c = w.klass("1", "A")
    counsellor = w.person("counsellor")
    e = counsellor("POST", "/enquiries", 201, json={"childName": "Tara Bai", "classSought": "1", "parentName": "Meena Bai", "phone": "9826011111",
                                                    "channel": "Phone call", "isLead": True, "heat": "hot"})
    assert e["number"] == "ENQ-0001"
    noon = datetime.combine(today(), datetime.min.time(), INDIA) + timedelta(hours=12)
    counsellor("POST", f"/enquiries/{e['id']}/followups", 201, json={"kind": "Call", "dueAt": noon.isoformat()})
    f = counsellor("GET", "/followups")["items"][0]
    counsellor("POST", f"/followups/{f['id']}/done", json={"outcome": "Will visit", "nextAt": (noon + timedelta(days=2)).isoformat()})
    counsellor("POST", f"/followups/{f['id']}/done", 409, json={})
    assert counsellor("GET", "/followups?when=upcoming")["total"] == 1 and counsellor("GET", f"/enquiries/{e['id']}")["stage"] == "contacted"
    s = counsellor("POST", "/counselling-sessions", 201, json={"enquiryId": e["id"], "startsAt": noon.isoformat()})
    counsellor("PATCH", f"/counselling-sessions/{s['id']}", json={"advice": "Ready for class 1", "status": "done"})
    assert counsellor("GET", "/enquiries/summary")["byStage"] == {"counselling": 1}

    a = counsellor("POST", "/admissions", 201, json={**FORM, "enquiryId": e["id"]})
    counsellor("PATCH", f"/enquiries/{e['id']}", 409, json={"stage": "new"})
    counsellor("POST", "/admissions", 409, json=FORM)
    counsellor("PATCH", f"/admissions/{a['id']}", 403, json={"stage": "admitted"})
    counsellor("POST", f"/admissions/{a['id']}/enrol", 409, json={"classId": c["id"]})
    counsellor("PATCH", f"/admissions/{a['id']}", json={"stage": "principal_review", "documents": [{"kind": "Photographs", "status": "verified"}]})
    ask = w.principal("GET", "/approvals")["items"][0]
    assert ask["kind"] == "admission" and "1 of 5" in ask["summary"]
    counsellor("PATCH", f"/approvals/{ask['id']}", 403, json={"decision": "approved"})
    w.principal("PATCH", f"/approvals/{ask['id']}", json={"decision": "approved"})
    w.principal("PATCH", f"/approvals/{ask['id']}", 409, json={"decision": "declined"})
    child = counsellor("POST", f"/admissions/{a['id']}/enrol", 201, json={"classId": c["id"]})
    assert child["classLabel"] == "1-A" and child["id"] in core.students
    assert counsellor("GET", f"/enquiries/{e['id']}")["stage"] == "registered"
    counsellor("POST", f"/admissions/{a['id']}/enrol", 409, json={"classId": c["id"]})


def test_public_form(w, http):
    url = f"/v1/public/schools/{w.school['code']}"
    assert set(http.get(url).json()) == {"name", "code", "board", "district"}
    assert http.post(url + "/admissions", json=FORM).json() == {"number": "APP-0001"}
    assert http.post(url + "/admissions", json=FORM).status_code == 409
    assert http.post(url + "/admissions", json={**FORM, "stage": "admitted"}).status_code == 422
    assert w.admin("GET", "/admissions")["items"][0]["source"] == "public"
    assert http.get("/v1/public/schools/nope").status_code == 404
    codes = [http.post(url + "/admissions", json={**FORM, "childName": f"Kid {i}"}).status_code for i in range(20)]
    assert codes.count(201) == 19 and codes[-1] == 429


def test_staff_leave_makes_the_teacher_absent(w):
    t, teacher = w.staff()
    day = str(today())
    r = teacher("POST", "/leave", 201, json={"leaveType": "Casual leave", "startsOn": day, "endsOn": day})
    teacher("POST", "/leave", 409, json={"leaveType": "Casual leave", "startsOn": day, "endsOn": day})
    w.admin("PATCH", f"/leave/{r['id']}", 409, json={"decision": "approved"})
    ask = w.principal("GET", "/approvals?kind=staff_leave")["items"][0]
    w.principal("PATCH", f"/approvals/{ask['id']}", json={"decision": "approved"})
    assert teacher("GET", "/leave")["items"][0]["status"] == "approved"
    assert w.admin("GET", "/timetable/absences")[0]["staffId"] == t["id"]
    teacher("POST", f"/leave/{r['id']}/cancel", 409)


def test_parent_leave(w):
    mine, theirs = w.student(), w.student()
    parent, day = w.person("parent", student_ids=[mine["id"]]), str(today())
    body = {"studentId": mine["id"], "leaveType": "Other", "startsOn": day, "endsOn": day}
    parent("POST", "/leave", 404, json={**body, "studentId": theirs["id"]})
    r = parent("POST", "/leave", 201, json=body)
    assert parent("POST", f"/leave/{r['id']}/cancel")["status"] == "cancelled"
    parent("GET", "/leave?view=students", 403)


def test_transfer_certificate(w, core):
    s = w.student(classId=w.klass()["id"])
    t = w.admin("POST", "/certificates/transfer", 201, json={"studentId": s["id"], "reason": "Moving city", "duesClear": True})
    w.admin("POST", f"/certificates/transfer/{t['id']}/issue", 409)
    ask = w.principal("GET", "/approvals")["items"][0]
    w.principal("PATCH", f"/approvals/{ask['id']}", json={"decision": "approved"})
    done = w.admin("POST", f"/certificates/transfer/{t['id']}/issue")
    assert done["number"] == f"TC-{today().year}-0001" and s["id"] in core.left
    assert w.admin("GET", f"/certificates/transfer/{t['id']}.pdf").content[:5] == b"%PDF-"
    assert w.admin("GET", "/students")["total"] == 0 and w.admin("GET", "/students?status=left")["total"] == 1
    w.admin("PATCH", f"/students/{s['id']}", 409, json={"name": "New"})


def test_own_request_needs_someone_else(w):
    s = w.student()
    w.principal("POST", "/certificates/transfer", 201, json={"studentId": s["id"], "reason": "Moving", "duesClear": True})
    ask = w.principal("GET", "/approvals")["items"][0]
    assert w.principal("PATCH", f"/approvals/{ask['id']}", 403, json={"decision": "approved"})["error"]["code"] == "approval.own"


def test_report_cards(w):
    s = w.student(classId=w.klass()["id"])
    parent = w.person("parent", student_ids=[s["id"]])
    body = {"studentId": s["id"], "term": "Term 1", "subjects": [{"name": "Maths", "max": 80, "marks": 72}, {"name": "Hindi", "max": 80}]}
    w.admin("PUT", "/report-cards", 422, json={**body, "subjects": [{"name": "Maths", "max": 80, "marks": 81}]})
    card = w.admin("PUT", "/report-cards", json=body)
    assert card["percent"] == 90 and parent("GET", "/report-cards")["total"] == 0
    parent("GET", f"/report-cards/{card['id']}.pdf", 404)
    assert w.admin("PUT", "/report-cards", json={**body, "published": True})["id"] == card["id"]
    assert parent("GET", f"/report-cards/{card['id']}.pdf").content[:5] == b"%PDF-"


def test_inventory(w):
    i = w.admin("POST", "/inventory", 201, json={"name": "Football", "category": "Sports", "lowAt": 2})
    path = f"/inventory/{i['id']}/movements"
    for _ in range(2):  # the retry counts once
        w.admin("POST", path, 201, json={"kind": "received", "quantity": 5}, headers={"Idempotency-Key": f"k-{i['id']}"})
    w.admin("POST", path, 409, json={"kind": "issued", "quantity": 6, "person": "9-A"})
    out = w.admin("POST", path, 201, json={"kind": "issued", "quantity": 4, "person": "9-A"})
    assert w.admin("GET", "/inventory?low=true")["items"][0]["stock"] == 1
    w.admin("POST", path, 201, json={"kind": "returned", "quantity": 3, "issueId": out["id"]})
    w.admin("POST", path, 422, json={"kind": "returned", "quantity": 2, "issueId": out["id"]})
    assert w.admin("GET", "/inventory-movements?kind=issued")["items"][0]["stillOut"] == 1
    assert w.admin("GET", "/inventory")["items"][0]["stock"] == 4


def test_home_screens(w, http):
    home = w.admin("GET", "/dashboard/school")
    assert not any(s["done"] for s in home["setup"])
    t, teacher = w.staff()
    w.student(classId=w.klass(classTeacherId=t["id"])["id"])
    assert teacher("GET", "/dashboard/teacher")["registersToMark"][0]["classLabel"] == "9-A"
    assert w.admin("GET", "/dashboard/school")["students"] == 1
    w.person("teacher")("GET", "/dashboard/teacher", 409)
    assert http.get("/health/ready").json() == {"status": "ok"}
