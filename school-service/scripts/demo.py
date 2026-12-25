"""Fill the demo school (kv-durg) through the two running services, exactly as the office would.

    python scripts/demo.py [core url] [school url]

First run "python -m app.seed --demo" in core-service. Development only: it reads the codes that
core-service returns in development. It does nothing if the school already has classes.
"""

import random
import sys
import time
from datetime import UTC, date, datetime, timedelta

import httpx

CORE, SCHOOL = (sys.argv[1:] + ["http://localhost:8001", "http://localhost:8002"][len(sys.argv) - 1:])[:2]
http = httpx.Client(timeout=60)
random.seed(7)


def sign_in(phone: str, role: str | None = None):
    code = http.post(f"{CORE}/v1/auth/otp/send", json={"to": phone}).raise_for_status().json()["devCode"]
    r = http.post(f"{CORE}/v1/auth/otp/verify", json={"to": phone, "code": code, "role": role}).raise_for_status().json()

    def call(method: str, path: str, base: str = SCHOOL, **kw):
        x = http.request(method, f"{base}/v1{path}", headers={"Authorization": f"Bearer {r['accessToken']}"}, **kw)
        if x.is_error:
            raise SystemExit(f"{method} {path}: {x.status_code} {x.text}")
        return x.json() if x.content else None
    return call


admin = sign_in("9000000002")
if admin("GET", "/classes"):
    raise SystemExit("The demo school already has classes. Nothing was changed.")

FIRST = "Aarav Ananya Dev Diya Ishaan Kavya Kabir Meera Nikhil Pooja Rohan Saanvi Tanvi Uday Vihaan Yash Zoya Lakshya".split()
LAST = "Sahu Verma Yadav Patel Sinha Dewangan Nishad Kurre Thakur Khan".split()
GIRLS = set("Ananya Diya Kavya Meera Pooja Saanvi Tanvi Zoya".split())

admin("PUT", "/periods", json=[
    {"label": "Period 1", "startsAt": "08:00", "endsAt": "08:45"}, {"label": "Period 2", "startsAt": "08:45", "endsAt": "09:30"},
    {"label": "Period 3", "startsAt": "09:30", "endsAt": "10:15"}, {"label": "Break", "startsAt": "10:15", "endsAt": "10:45", "isBreak": True},
    {"label": "Period 4", "startsAt": "10:45", "endsAt": "11:30"}, {"label": "Period 5", "startsAt": "11:30", "endsAt": "12:15"},
    {"label": "Period 6", "startsAt": "12:15", "endsAt": "13:00"}])

people = [("Rohit Sharma", "Teacher", "Maths"), ("Nidhi Kashyap", "Counsellor", ""), ("Sunita Rao", "Teacher", "Science"),
          ("Imran Khan", "Teacher", "English"), ("Lata Sahu", "Teacher", "Hindi"), ("Vikas Jain", "Teacher", "Social Science"),
          ("Reena Das", "Teacher", "Maths"), ("Mohan Lal", "Librarian", ""), ("Geeta Bai", "Peon", "")]
staff = {}
for i, (name, role, subject) in enumerate(people):
    staff[name] = admin("POST", "/staff", json={
        "name": name, "role": role, "subjects": [subject] if subject else [], "phone": str(9000000004 + i), "joinedOn": "2021-04-01",
        "salaryPaise": 4_200_000 + i * 100_000})
admin("PUT", "/staff-attendance", json={"date": str(date.today()), "marks": [{"staffId": s["id"], "status": "present"} for s in staff.values()]})

n = 0
classes = []
for grade, section, lead in (("9", "A", "Rohit Sharma"), ("9", "B", "Sunita Rao"), ("10", "A", "Imran Khan")):
    c = admin("POST", "/classes", json={"grade": grade, "section": section, "room": f"{grade}0{len(classes) + 1}", "classTeacherId": staff[lead]["id"]})
    classes.append(c)
    maths = "Rohit Sharma" if section == "A" else "Reena Das"
    admin("PUT", f"/classes/{c['id']}/subjects", json=[
        {"subject": s, "teacherId": staff[t]["id"], "periodsPerWeek": p} for s, t, p in (
            ("Maths", maths, 8), ("Science", "Sunita Rao", 7), ("English", "Imran Khan", 6), ("Hindi", "Lata Sahu", 6),
            ("Social Science", "Vikas Jain", 6))])
    for roll in range(1, 13):
        first, last = random.choice(FIRST), random.choice(LAST)
        n += 1
        admin("POST", "/students", json={
            "name": f"{first} {last}", "dob": str(date(2011 + (grade == "9"), 1, 1) + timedelta(days=n * 9)),
            "gender": "Girl" if first in GIRLS else "Boy", "classId": c["id"], "rollNo": roll, "address": "Durg",
            "contacts": [{"name": f"{random.choice(['Rakesh', 'Seema', 'Anil', 'Kiran'])} {last}", "phone": str(9100000000 + n)}]})

job = admin("POST", "/timetable/build")
while job["status"] == "running":
    time.sleep(0.5)
    job = admin("GET", f"/jobs/{job['id']}")
if job["status"] != "done":
    raise SystemExit(job["error"])
admin("POST", f"/timetable/build/{job['id']}/apply")

school_is_open = admin("GET", "/attendance/day")["schoolDay"]
for c in classes[1:]:
    if school_is_open:
        s = admin("POST", "/attendance/sessions", json={"classId": c["id"]})
        admin("PUT", f"/attendance/sessions/{s['id']}/records", json={"records": [
            {"studentId": x["studentId"], "status": random.choices(["present", "absent", "late"], [90, 7, 3])[0]} for x in s["records"]]})

for name, category, stock in (("NCERT Maths class 9", "Library", 40), ("Football", "Sports", 6), ("Test tubes", "Lab", 120), ("Desk", "Furniture", 75)):
    item = admin("POST", "/inventory", json={"name": name, "category": category, "lowAt": 10})
    admin("POST", f"/inventory/{item['id']}/movements", json={"kind": "received", "quantity": stock})

counsellor = sign_in("9000000005")
soon = datetime.now(UTC) + timedelta(hours=1)
for child, parent, phone, grade, channel, heat in (
        ("Tara Netam", "Meena Netam", "9200000001", "6", "Phone call", "hot"), ("Arjun Soni", "Rakesh Soni", "9200000002", "1", "Walk-in", "warm"),
        ("Farah Ali", "Sajid Ali", "9200000003", "9", "Website form", "cold")):
    e = counsellor("POST", "/enquiries", json={"childName": child, "parentName": parent, "phone": phone, "classSought": grade, "channel": channel,
                                               "heat": heat, "isLead": heat != "cold", "askedAbout": "Fees and bus route"})
    counsellor("POST", f"/enquiries/{e['id']}/followups", json={"kind": "Call", "dueAt": soon.isoformat()})
a = counsellor("POST", "/admissions", json={"childName": "Arjun Soni", "dob": "2020-07-15", "gender": "Boy", "classSought": "1", "parentName": "Rakesh Soni",
                                            "phone": "9200000002", "session": "2027-28"})
counsellor("PATCH", f"/admissions/{a['id']}", json={"stage": "principal_review"})

teacher = sign_in("9000000004")
day = date.today() + timedelta(days=3)
teacher("POST", "/leave", json={"leaveType": "Casual leave", "startsOn": str(day), "endsOn": str(day), "reason": "Family function"})
print(f"Demo school ready: {len(staff)} staff, {len(classes)} classes, {n} students. A sample parent phone is 9100000001.")
