import io
from datetime import date, timedelta
from uuid import uuid4

import pytest

from app.config import Settings

from .conftest import phone, sign_in


def test_new_school_to_admin_sign_in(http, ops, new_school):
    s = new_school(name="Govt. HSS Arang", modules=["erp", "finance"])
    assert s["code"] == "govt-hss-arang" and s["modules"] == ["erp", "finance"] and s["status"] == "active"
    me = sign_in(http, s["admin"])("GET", "/me", 200)
    assert me["active"]["role"] == "school_admin" and me["modules"] == ["erp", "finance"]
    assert "schools.manage" not in me["permissions"]


def test_school_admin_stays_in_own_school(http, new_school):
    a, b = new_school(), new_school()
    admin = sign_in(http, a["admin"])
    assert admin("GET", "/schools").status_code == 403
    assert admin("GET", f"/schools/{a['id']}").status_code == 200
    for path in ("", "/features", "/branding", "/settings", "/people"):
        assert admin("GET", f"/schools/{b['id']}{path}").status_code == 404
    assert admin("PUT", f"/schools/{a['id']}/features", json={"modules": {"hostel": True}}).status_code == 403
    assert {u["phone"] for u in admin("GET", "/users", 200)["items"]} == {"+91" + a["admin"], "+91" + a["principal"]}


def test_school_admin_cannot_climb(http, ops, new_school):
    s, other = new_school(), new_school()
    admin = sign_in(http, s["admin"])
    for role in ("super_admin", "principal", "gov_officer"):
        assert admin("POST", "/users", json={"name": "Friend", "phone": phone(), "role": role}).status_code == 403
    r = admin("POST", "/roles", json={"name": "Boss", "copyFrom": "teacher", "permissions": ["approvals.decide"]})
    assert r.status_code == 403
    r = admin("POST", "/roles", json={"name": "Boss", "copyFrom": "teacher", "permissions": ["schools.manage"]})
    assert r.status_code == 422
    assert admin("POST", "/roles", json={"name": "X", "copyFrom": "super_admin", "permissions": []}).status_code == 422
    # Taking over the principal by changing their phone.
    users = admin("GET", "/users", 200)["items"]
    head = next(u for u in users if u["memberships"][0]["role"] == "principal")
    assert admin("PATCH", f"/users/{head['id']}", json={"phone": phone()}).status_code == 403
    # Or someone who also works at another school.
    t = phone()
    u = ops("POST", "/users", 201, json={"name": "Shared", "phone": t, "role": "teacher", "schoolId": s["id"]})
    ops("POST", f"/users/{u['id']}/memberships", 201, json={"role": "teacher", "schoolId": other["id"]})
    assert admin("PATCH", f"/users/{u['id']}", json={"phone": phone()}).json()["error"]["code"] == "user.shared"
    assert len(admin("GET", f"/users/{u['id']}", 200)["memberships"]) == 1


def test_school_gets_its_own_copy_of_a_role(http, ops, new_school):
    a, b, t = new_school(), new_school(), phone()
    admin = sign_in(http, a["admin"])
    admin("POST", "/users", 201, json={"name": "Teacher", "phone": t, "role": "teacher"})
    std = next(r for r in admin("GET", "/roles", 200) if r["key"] == "teacher")
    admin("PATCH", f"/roles/{std['id']}", 200, json={"permissions": ["students.view"]})
    assert sign_in(http, t)("GET", "/me", 200)["permissions"] == ["students.view"]
    other = next(r for r in sign_in(http, b["admin"])("GET", "/roles", 200) if r["key"] == "teacher")
    assert other["isStandard"] and "attendance.mark" in other["permissions"]


def test_suspended_school_cannot_sign_in(http, ops, new_school):
    s = new_school()
    admin = sign_in(http, s["admin"])
    ops("PATCH", f"/schools/{s['id']}", 200, json={"status": "suspended"})
    assert admin("GET", "/me").json()["error"]["code"] == "school.suspended"
    ops("PATCH", f"/schools/{s['id']}", 200, json={"status": "active"})
    assert admin("GET", "/me").status_code == 200


def test_licence_and_invoice(ops, new_school):
    s, t = new_school(), date.today()
    lic = ops("POST", f"/schools/{s['id']}/licences", 201, json={
        "planId": "ad_free", "startsOn": str(t), "endsOn": str(t + timedelta(days=20)), "students": 100})
    assert ops("GET", f"/schools/{s['id']}", 200)["status"] == "renewal_due"
    body = {"licenceId": lic["id"], "periodStart": str(t), "months": 12}
    inv = ops("POST", f"/schools/{s['id']}/invoices", 201, json=body)
    assert inv["amountPaise"] == 1800 * 100 * 12
    assert ops("POST", f"/schools/{s['id']}/invoices", 201, json=body)["number"] == inv["number"]
    ops("PATCH", f"/school-invoices/{inv['id']}", 200, json={"status": "paid", "reference": "UTR1"})
    assert ops("PATCH", f"/school-invoices/{inv['id']}", json={"status": "cancelled"}).status_code == 409


def test_settings_round_trip(http, new_school):
    s = new_school()
    admin = sign_in(http, s["admin"])
    v = admin("GET", f"/schools/{s['id']}/settings", 200)
    v["holidays"] = [{"name": "Holi", "startsOn": "2027-03-22", "endsOn": "2027-03-22"}]
    v["academicYear"] = {"name": "2027-28", "startsOn": "2027-04-01", "endsOn": "2028-03-31"}
    assert admin("PUT", f"/schools/{s['id']}/settings", 200, json=v) == v
    assert admin("PUT", f"/schools/{s['id']}/settings", 200, json=v) == v


def test_school_import(ops):
    u1, u2 = f"{uuid4().int % 10**11:011d}", f"{uuid4().int % 10**11:011d}"
    text = ("School Name,UDISE,Board,District,Address,Students,Admin Name,Admin Phone,Admin Email\n"
            f"Good School,{u1},CGBSE,Raipur,,812,A Person,{phone()},\n"
            f"Short Code,123,CGBSE,Raipur,,10,B Person,{phone()},\n"
            f"No Contact,{u2},CGBSE,Raipur,,10,C Person,,\n")
    r = ops("POST", "/schools-imports", 201, files={"file": ("s.csv", io.BytesIO(text.encode()))})
    assert (r["ready"], [e["row"] for e in r["errors"]]) == (1, [3, 4])
    assert ops("GET", f"/schools?q={u1}", 200)["total"] == 0
    ops("POST", f"/schools-imports/{r['id']}/commit", 200)
    assert ops("GET", f"/schools?q={u1}", 200)["total"] == 1
    assert ops("POST", f"/schools-imports/{r['id']}/commit").status_code == 409


def test_pagination_covers_everything_once(ops, new_school):
    for _ in range(3):
        new_school()
    seen, cursor = [], None
    while True:
        page = ops("GET", "/schools", 200, params={"limit": 2, **({"cursor": cursor} if cursor else {})})
        seen += [s["id"] for s in page["items"]]
        cursor = page["nextCursor"]
        if not cursor:
            break
    assert len(seen) == len(set(seen)) == page["total"]
    assert ops("GET", "/schools?cursor=rubbish").status_code == 400


def test_consent_history_and_events(http, new_school, service):
    s, sid, number = new_school(), str(uuid4()), phone()
    service("POST", "/students", 204, json={"schoolId": s["id"], "students": [
        {"id": sid, "name": "Kid", "loginId": "C-1", "guardians": [{"name": "Mum", "phone": number}]}]})
    mum = sign_in(http, number)
    assert not any(c["granted"] for c in mum("GET", "/consents", 200))
    mum("POST", "/consents", 200, json={"studentId": sid, "purpose": "face_attendance"})
    yes = f"/schools/{s['id']}/consents/face_attendance"
    assert service("GET", yes) == [sid] and service("GET", yes.replace("face_attendance", "attention")) == []
    now_ = mum("DELETE", f"/consents?student_id={sid}&purpose=face_attendance", 200)
    assert not any(c["granted"] for c in now_)
    assert [h["granted"] for h in mum("GET", "/consents/history", 200)] == [False, True]
    assert mum("POST", "/consents", json={"studentId": str(uuid4()), "purpose": "ai_tutor"}).status_code == 404
    mum("POST", "/dpdp/requests", 201, json={"kind": "copy", "studentId": sid})
    assert mum("POST", "/dpdp/requests", json={"kind": "copy", "studentId": sid}).status_code == 409


def test_government_tree(ops):
    units = ops("GET", "/gov/units", 200)
    durg = next(u for u in units if u["name"] == "Durg")
    name = f"Patan {uuid4().hex[:6]}"
    ops("POST", "/gov/units", 201, json={"level": "block", "name": name, "parentId": durg["id"]})
    assert ops("POST", "/gov/units", json={"level": "block", "name": "Lost"}).status_code == 422
    u = ops("POST", "/users", 201, json={"name": "Officer", "phone": phone(), "role": "gov_officer"})
    ops("PUT", f"/gov/users/{u['id']}/scope", 204, json={"unitId": durg["id"]})


def test_internal_needs_service_token(http, ops, new_school):
    s = new_school()
    assert http.get(f"/v1/internal/schools/{s['id']}/cell").status_code == 401
    assert ops("GET", f"/internal/schools/{s['id']}/cell").status_code == 401


def test_staff_endpoint_cannot_make_admins(new_school, service):
    s = new_school()
    service("POST", "/staff", 422, json={"schoolId": s["id"], "name": "X", "phone": phone(), "role": "principal"})


def test_audit_and_overview(http, ops, new_school):
    s = new_school()
    admin = sign_in(http, s["admin"])
    rows = admin("GET", "/audit", 200)["items"]
    assert rows and all(r["schoolId"] == s["id"] for r in rows)
    assert ops("GET", "/platform/overview", 200)["schools"] >= 1
    assert ops("GET", "/platform/health", 200)[0]["ok"]
    assert any(h["kind"] == "school" for h in ops("GET", "/search?q=Test", 200))


def test_production_refuses_development_secrets():
    with pytest.raises(RuntimeError, match="SERVICE_TOKEN"):
        Settings(environment="production", service_token="dev-service-token").check()
