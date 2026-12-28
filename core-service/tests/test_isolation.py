"""One school must never see or touch another school's records.

This database has no row-level security, because sign-in has to work before a school is known and one person may belong to
several schools. So the filters in the code are the only wall, and these tests guard them.
"""

from uuid import uuid4

from .conftest import phone, sign_in


def student(service, school, **kw) -> dict:
    s = {"id": str(uuid4()), "name": "Child", "loginId": f"S-{uuid4().hex[:8]}", **kw}
    service("POST", "/students", 204, json={"schoolId": school["id"], "students": [s]})
    return s


def test_a_school_admin_finds_nothing_of_another_school(http, new_school):
    a, b = new_school(), new_school()
    me, other = sign_in(http, a["admin"]), sign_in(http, b["admin"])
    head = next(u for u in other("GET", "/users", 200)["items"] if u["phone"].endswith(b["principal"]))
    role = other("POST", "/roles", 201, json={"name": f"Clerk {b['admin']}", "copyFrom": "accountant", "permissions": ["fees.view"]})

    for path in ("", "/people", "/features", "/branding", "/settings"):
        me("GET", f"/schools/{b['id']}{path}", 404)
        other("GET", f"/schools/{b['id']}{path}", 200)
    me("PUT", f"/schools/{b['id']}/branding", 404, json={"appName": "Taken", "colour": "#000000"})
    me("PUT", f"/schools/{b['id']}/settings", 404, json=other("GET", f"/schools/{b['id']}/settings", 200))

    me("GET", f"/users/{head['id']}", 404)
    me("PATCH", f"/users/{head['id']}", 404, json={"name": "Stolen"})
    me("POST", f"/users/{head['id']}/memberships", 404, json={"role": "teacher"})
    me("DELETE", f"/users/{head['id']}/memberships/{head['memberships'][0]['id']}", 404)
    me("PATCH", f"/roles/{role['id']}", 404, json={"name": "Stolen"})
    assert role["id"] not in {r["id"] for r in me("GET", "/roles", 200)}
    assert head["id"] not in {u["id"] for u in me("GET", "/users?limit=200", 200)["items"]}
    # A school id in the question is for Kwark staff. From a school it changes nothing.
    assert head["id"] not in {u["id"] for u in me("GET", f"/users?limit=200&school_id={b['id']}", 200)["items"]}
    assert me("GET", f"/search?q={b['principal']}", 200) == []
    log = me("GET", f"/audit?limit=200&school_id={b['id']}", 200)["items"]
    assert log and {r["schoolId"] for r in log} == {a["id"]}
    for path in ("/schools", "/school-invoices", "/sessions", "/platform/overview", "/gov/units"):
        me("GET", path, 403)


def test_services_cannot_mix_up_the_students_of_two_schools(http, new_school, service):
    a, b = new_school(), new_school()
    s = student(service, b)
    service("POST", "/students", 404, json={"schoolId": a["id"], "students": [s]})
    assert service("POST", "/students/slips", json={"schoolId": a["id"], "ids": [s["id"]]}) == []
    assert service("POST", "/students/sign-ins", json={"schoolId": a["id"], "ids": [s["id"]]}) == []
    service("POST", "/students/left", 204, json={"schoolId": a["id"], "ids": [s["id"]]})
    assert len(service("POST", "/students/slips", json={"schoolId": b["id"], "ids": [s["id"]]})) == 1


def test_a_parent_in_two_schools_opens_one_school_at_a_time(http, new_school, service):
    a, b, mum = new_school(), new_school(), phone()
    kids = {x["id"]: student(service, x, guardians=[{"name": "Mum", "phone": mum}])["id"] for x in (a, b)}
    me = sign_in(http, mum)
    for m in me("GET", "/me", 200)["memberships"]:
        me.tokens = me("POST", "/me/switch", 200, json={"membershipId": m["id"]})
        ctx = service("GET", f"/sessions/{me('GET', '/me/sessions', 200)[0]['id']}/context")
        assert (ctx["schoolId"], ctx["studentIds"]) == (m["schoolId"], [kids[m["schoolId"]]])


def test_adding_someone_by_phone_does_not_reveal_their_other_contacts(http, ops, new_school):
    a, b, number, mail = new_school(), new_school(), phone(), f"{uuid4().hex[:10]}@example.com"
    sign_in(http, b["admin"])("POST", "/users", 201, json={"name": "Teacher", "phone": number, "email": mail, "role": "teacher"})
    me = sign_in(http, a["admin"])
    u = me("POST", "/users", 201, json={"name": "Someone", "phone": number, "role": "teacher"})
    shown = [u, me("GET", f"/users/{u['id']}", 200), *me("GET", "/users?q=Teacher", 200)["items"]]
    assert mail not in str(shown) and number not in str(shown)
    assert mail not in str(me("GET", f"/search?q={mail}", 200)) and number not in str(me("GET", "/search?q=Teacher", 200))
    assert me("GET", f"/users?q={mail[:4]}", 200)["items"] == []  # nor can it be guessed letter by letter
    assert ops("GET", f"/users/{u['id']}", 200)["email"] == mail


def test_leaving_one_school_keeps_the_sign_in_at_another(http, new_school, service):
    a, b, number = new_school(), new_school(), phone()
    for x in (a, b):
        user = service("POST", "/staff", json={"schoolId": x["id"], "name": "Teacher", "phone": number, "role": "teacher"})["userId"]
    here, there = sign_in(http, number), sign_in(http, number)
    for caller, x in ((here, a), (there, b)):
        m = next(m for m in caller("GET", "/me", 200)["memberships"] if m["schoolId"] == x["id"])
        caller.tokens = caller("POST", "/me/switch", 200, json={"membershipId": m["id"]})
    service("POST", "/staff/left", 204, json={"schoolId": a["id"], "userId": user})
    here("GET", "/me", 401)
    assert [m["schoolId"] for m in there("GET", "/me", 200)["memberships"]] == [b["id"]]
