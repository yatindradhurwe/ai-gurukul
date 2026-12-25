from datetime import timedelta

import pytest
from sqlalchemy import select, text, update

from app.api import now
from app.db import SessionLocal
from app.models import OtpCode, RefreshToken

from .conftest import phone, sign_in


def test_code_is_single_use(http, new_school):
    s = new_school()
    code = http.post("/v1/auth/otp/send", json={"to": s["admin"]}).json()["devCode"]
    body = {"to": s["admin"], "code": code}
    assert http.post("/v1/auth/otp/verify", json=body).status_code == 200
    assert http.post("/v1/auth/otp/verify", json=body).json()["error"]["code"] == "auth.wrong_code"


def test_code_stops_after_five_wrong_tries(http, new_school):
    s = new_school()
    code = http.post("/v1/auth/otp/send", json={"to": s["admin"]}).json()["devCode"]
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        assert http.post("/v1/auth/otp/verify", json={"to": s["admin"], "code": wrong}).status_code == 401
    assert http.post("/v1/auth/otp/verify", json={"to": s["admin"], "code": code}).status_code == 401


def test_code_expires(http, new_school):
    s = new_school()
    code = http.post("/v1/auth/otp/send", json={"to": s["admin"]}).json()["devCode"]
    with SessionLocal() as db:
        db.execute(update(OtpCode).values(expires_at=now() - timedelta(seconds=1)))
        db.commit()
    assert http.post("/v1/auth/otp/verify", json={"to": s["admin"], "code": code}).status_code == 401


def test_code_requests_are_limited_and_do_not_reveal_accounts(http):
    unknown = phone()
    for _ in range(3):
        r = http.post("/v1/auth/otp/send", json={"to": unknown})
        assert r.status_code == 200 and r.json()["devCode"] is None
    assert http.post("/v1/auth/otp/send", json={"to": unknown}).status_code == 429


def _set_password(http, number, password="a-long-password"):
    code = http.post("/v1/auth/otp/send", json={"to": number, "purpose": "password_reset"}).json()["devCode"]
    assert http.post("/v1/auth/password/reset", json={"to": number, "code": code, "newPassword": password}).status_code == 204


def test_staff_password_needs_second_step(http, new_school):
    s = new_school()
    _set_password(http, s["admin"])
    r = http.post("/v1/auth/login", json={"identifier": s["admin"], "password": "a-long-password"}).json()
    assert r["status"] == "two_step" and "accessToken" not in r
    # The challenge is not an access token.
    assert http.get("/v1/me", headers={"Authorization": f"Bearer {r['challenge']}"}).status_code == 401
    done = http.post("/v1/auth/2fa/verify", json={"challenge": r["challenge"], "code": r["devCode"]})
    assert done.json()["panel"] == "school-admin"


def test_wrong_passwords_lock_the_account(http, new_school):
    s = new_school()
    _set_password(http, s["admin"])
    bad = {"identifier": s["admin"], "password": "nope"}
    codes = [http.post("/v1/auth/login", json=bad).status_code for _ in range(9)]
    assert codes == [401] * 8 + [429]


def test_refresh_rotates_and_reuse_ends_the_session(http, new_school):
    me = sign_in(http, new_school()["admin"])
    first = me.tokens["refreshToken"]
    second = http.post("/v1/auth/refresh", json={"refreshToken": first}).json()["refreshToken"]
    # Two tabs refreshing together are fine for a few seconds.
    assert http.post("/v1/auth/refresh", json={"refreshToken": first}).status_code == 200
    with SessionLocal() as db:
        db.execute(update(RefreshToken).where(RefreshToken.used_at.is_not(None)).values(used_at=now() - timedelta(minutes=5)))
        db.commit()
    assert http.post("/v1/auth/refresh", json={"refreshToken": first}).status_code == 401
    assert http.post("/v1/auth/refresh", json={"refreshToken": second}).status_code == 401
    assert me("GET", "/me").status_code == 401


def test_web_refresh_token_stays_in_the_cookie(http, new_school):
    number = new_school()["admin"]
    code = http.post("/v1/auth/otp/send", json={"to": number}).json()["devCode"]
    r = http.post("/v1/auth/otp/verify", json={"to": number, "code": code}, headers={"X-Client": "web"})
    assert r.json()["refreshToken"] is None
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie
    assert http.post("/v1/auth/refresh").status_code == 401  # a form on another site cannot add the header
    assert http.post("/v1/auth/refresh", headers={"X-Client": "web"}).status_code == 200


def test_logout_ends_access_at_once(http, new_school):
    me = sign_in(http, new_school()["admin"])
    me("POST", "/auth/logout", 204)
    assert me("GET", "/me").json()["error"]["code"] == "auth.session_ended"


def test_teacher_in_two_schools_switches(http, ops, new_school):
    a, b, t = new_school(name="School A"), new_school(name="School B"), phone()
    u = ops("POST", "/users", 201, json={"name": "Two Schools", "phone": t, "role": "teacher", "schoolId": a["id"]})
    ops("POST", f"/users/{u['id']}/memberships", 201, json={"role": "teacher", "schoolId": b["id"]})
    me = sign_in(http, t)
    info = me("GET", "/me", 200)
    other = next(m for m in info["memberships"] if m["schoolId"] != info["active"]["schoolId"])
    me.tokens = me("POST", "/me/switch", 200, json={"membershipId": other["id"]})
    assert me("GET", "/me", 200)["active"]["schoolId"] == other["schoolId"]
    assert me("POST", "/me/switch", json={"membershipId": a["id"]}).status_code == 404


def test_student_slip_sign_in(http, new_school, service):
    from uuid import uuid4
    s, sid, parent = new_school(), str(uuid4()), phone()
    service("POST", "/students", 204, json={"schoolId": s["id"], "students": [
        {"id": sid, "name": "Priya Sahu", "loginId": "KVD-1", "guardians": [{"name": "Mum", "phone": parent}]}]})
    slip = service("POST", "/students/slips", json={"schoolId": s["id"], "ids": [sid]})[0]
    ok = http.post("/v1/auth/login", json={"identifier": "kvd-1", "schoolCode": s["code"], "password": slip["tempPassword"]})
    assert ok.json()["panel"] == "student"
    assert http.post("/v1/auth/qr", json={"token": slip["qrToken"]}).json()["panel"] == "student"
    service("POST", "/students/slips", json={"schoolId": s["id"], "ids": [sid]})
    assert http.post("/v1/auth/qr", json={"token": slip["qrToken"]}).status_code == 401
    mum = sign_in(http, parent)
    assert mum("GET", "/me", 200)["children"][0]["studentId"] == sid


def test_corrected_parent_number_loses_the_child(http, new_school, service):
    from uuid import uuid4
    s, sid, wrong, right = new_school(), str(uuid4()), phone(), phone()
    for number in (wrong, right):
        service("POST", "/students", 204, json={"schoolId": s["id"], "students": [
            {"id": sid, "name": "A Child", "loginId": "X-1", "guardians": [{"name": "Dad", "phone": number}]}]})
    assert sign_in(http, wrong)("GET", "/me", 200)["children"] == []
    assert len(sign_in(http, right)("GET", "/me", 200)["children"]) == 1


def test_codes_are_not_stored_readable(http, new_school):
    s = new_school()
    code = http.post("/v1/auth/otp/send", json={"to": s["admin"]}).json()["devCode"]
    with SessionLocal() as db:
        assert code not in db.scalars(select(OtpCode.code_hash)).all()


def test_audit_log_cannot_be_changed(http, ops):
    from sqlalchemy.exc import DatabaseError
    for sql in ("update audit_log set action = 'x'", "delete from audit_log", "truncate audit_log"):
        with SessionLocal() as db, pytest.raises(DatabaseError):
            db.execute(text(sql))
