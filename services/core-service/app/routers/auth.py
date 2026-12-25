from datetime import timedelta
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Cookie, Header, Response
from pydantic import Field
from sqlalchemy import func, or_, select, text, update
from sqlalchemy.orm import Session

from .. import messaging
from ..api import Api, ApiIn, clean_email, clean_phone, now
from ..config import get_settings
from ..deps import Db, Ip, Me
from ..errors import ApiError
from ..models import (
    LoginFailure,
    Membership,
    OtpCode,
    RefreshToken,
    School,
    StudentProfile,
    User,
    UserSession,
)
from ..records import audit
from ..security import code_hash, hash_password, new_code, new_token, read, sign, token_hash, verify_password

router = APIRouter(prefix="/v1/auth", tags=["Sign-in"])
COOKIE = "kwark_refresh"
Client = Annotated[str, Header(alias="X-Client", description='"web" keeps the refresh token in a secure cookie')]
Agent = Annotated[str, Header(alias="User-Agent")]
Password = Annotated[str, Field(min_length=10, max_length=128)]


class Tokens(Api):
    status: Literal["signed_in"] = "signed_in"
    access_token: str
    expires_in: int
    refresh_token: str | None = Field(None, description="Empty for web clients, which get a cookie instead")
    panel: str | None


class TwoStep(Api):
    status: Literal["two_step"] = "two_step"
    challenge: str
    sent_to: str
    dev_code: str | None = Field(None, description="Only in development")


class Sent(Api):
    sent_to: str
    expires_in: int
    dev_code: str | None = Field(None, description="Only in development")


class OtpSend(ApiIn):
    to: str = Field(description="Mobile number or email")
    purpose: Literal["sign_in", "password_reset"] = "sign_in"


class OtpVerify(ApiIn):
    to: str
    code: str = Field(pattern=r"^\d{6}$")
    role: str | None = Field(None, description="Panel to open when the person has several roles")


class Login(ApiIn):
    identifier: str = Field(description="Email, mobile number, or student ID")
    password: str = Field(max_length=128)
    school_code: str | None = Field(None, description="Needed when signing in with a student ID")
    role: str | None = None


class TwoStepVerify(ApiIn):
    challenge: str
    code: str = Field(pattern=r"^\d{6}$")


class Qr(ApiIn):
    token: str


class RefreshIn(ApiIn):
    refresh_token: str | None = None


class PasswordReset(ApiIn):
    to: str
    code: str = Field(pattern=r"^\d{6}$")
    new_password: Password


class PasswordChange(ApiIn):
    current_password: str
    new_password: Password


# ---------------------------------------------------------------- helpers


def _destination(raw: str) -> str:
    try:
        return clean_email(raw) if "@" in raw else clean_phone(raw)
    except ValueError as e:
        raise ApiError(422, "request.invalid", "Some fields need a fix.", {"fields": {"to": str(e)}}) from None


def _find(db: Session, destination: str) -> User | None:
    col = User.email if "@" in destination else User.phone
    return db.scalar(select(User).where(col == destination, User.status != "suspended"))


def _create_code(db: Session, destination: str, purpose: str, user: User | None, ip: str) -> tuple[OtpCode, str]:
    s, since = get_settings(), now() - timedelta(minutes=10)
    db.execute(text("select pg_advisory_xact_lock(hashtextextended(:k, 0))"), {"k": f"otp:{destination}"})
    recent = db.scalar(select(func.count()).select_from(OtpCode).where(
        OtpCode.destination == destination, OtpCode.created_at > since))
    from_ip = db.scalar(select(func.count()).select_from(OtpCode).where(OtpCode.ip == ip, OtpCode.created_at > since))
    if recent >= s.otp_per_destination_10min or from_ip >= s.otp_per_ip_10min:
        raise ApiError(429, "auth.too_many_codes", "Too many codes asked for. Please wait 10 minutes.")
    code = new_code()
    otp = OtpCode(
        destination=destination, purpose=purpose, user_id=user.id if user else None, code_hash="", ip=ip,
        expires_at=now() + timedelta(minutes=s.otp_minutes),
    )
    db.add(otp)
    db.flush()
    otp.code_hash = code_hash(otp.id, code)
    return otp, code


def _check_code(db: Session, otp: OtpCode | None, code: str) -> User:
    """Marks the code used, or counts a wrong try. A wrong try is committed so it cannot be rolled back."""
    wrong = ApiError(401, "auth.wrong_code", "That code is not right, or it has expired.")
    if not otp or otp.used_at or otp.expires_at < now() or otp.tries >= get_settings().otp_max_tries:
        raise wrong
    if code_hash(otp.id, code) != otp.code_hash or not otp.user_id:
        otp.tries += 1
        db.commit()
        raise wrong
    otp.used_at = now()
    user = db.get(User, otp.user_id)
    if user.status == "suspended":
        raise wrong
    return user


def _latest(db: Session, destination: str, purpose: str) -> OtpCode | None:
    return db.scalar(
        select(OtpCode).where(OtpCode.destination == destination, OtpCode.purpose == purpose)
        .order_by(OtpCode.created_at.desc()).limit(1).with_for_update()
    )


def _memberships(db: Session, user: User) -> list[Membership]:
    rows = db.scalars(select(Membership).where(Membership.user_id == user.id).order_by(Membership.created_at))
    return [m for m in rows if not m.school or m.school.status != "suspended"]


def access_token(db: Session, session: UserSession) -> str:
    rows = _memberships(db, session.user)
    active = next((m for m in rows if m.id == session.membership_id), None)
    return sign({
        "sub": str(session.user_id), "sid": str(session.id),
        "mid": str(active.id) if active else None,
        "school_id": str(active.school_id) if active and active.school_id else None,
        "role": active.role.key if active else None,
        "memberships": [
            {"id": str(m.id), "school_id": str(m.school_id) if m.school_id else None, "role": m.role.key} for m in rows
        ],
    }, get_settings().access_token_minutes)


def _tokens(db: Session, session: UserSession, client: str, response: Response) -> Tokens:
    s = get_settings()
    raw = new_token()
    db.add(RefreshToken(token_hash=token_hash(raw), session_id=session.id))
    session.last_used_at = now()
    m = db.get(Membership, session.membership_id) if session.membership_id else None
    out = Tokens(access_token=access_token(db, session), expires_in=s.access_token_minutes * 60,
                 panel=m.role.panel if m else None)
    if client == "web":
        response.set_cookie(COOKIE, raw, max_age=s.refresh_token_days * 86400, httponly=True,
                            secure=not s.is_dev, samesite="strict", path="/")
    else:
        out.refresh_token = raw
    return out


def _start(db: Session, user: User, role: str | None, client: str, agent: str, ip: str, response: Response,
           how: str) -> Tokens:
    rows = _memberships(db, user)
    if not rows:
        raise ApiError(403, "auth.no_access", "This account has no active school or role. Please ask your school.")
    active = next((m for m in rows if role in (m.role.panel, m.role.key)), rows[0])
    session = UserSession(user=user, user_id=user.id, membership_id=active.id, device=agent[:200], ip=ip,
                          expires_at=now() + timedelta(days=get_settings().refresh_token_days))
    db.add(session)
    user.status = "active"
    user.last_sign_in_at = now()
    db.flush()
    audit(db, user, "auth.signed_in", "session", session.id, active.school_id, how=how, ip=ip)
    out = _tokens(db, session, client, response)
    db.commit()
    return out


def end_sessions(db: Session, user_id: UUID, keep: UUID | None = None) -> int:
    q = update(UserSession).where(UserSession.user_id == user_id, UserSession.revoked_at.is_(None))
    if keep:
        q = q.where(UserSession.id != keep)
    return db.execute(q.values(revoked_at=now())).rowcount


# ---------------------------------------------------------------- endpoints


@router.post("/otp/send")
def send_code(body: OtpSend, db: Db, ip: Ip) -> Sent:
    """Always answers the same way, so it cannot be used to find out who has an account."""
    to = _destination(body.to)
    user = _find(db, to)
    _, code = _create_code(db, to, body.purpose, user, ip)
    db.commit()
    if user:
        messaging.send(to, f"otp_{body.purpose}", {"code": code, "minutes": get_settings().otp_minutes})
    dev = code if user and get_settings().is_dev else None
    return Sent(sent_to=messaging.mask(to), expires_in=get_settings().otp_minutes * 60, dev_code=dev)


@router.post("/otp/verify")
def verify_code(body: OtpVerify, db: Db, ip: Ip, response: Response, x_client: Client = "", agent: Agent = "") -> Tokens:
    user = _check_code(db, _latest(db, _destination(body.to), "sign_in"), body.code)
    return _start(db, user, body.role, x_client, agent, ip, response, "code")


@router.post("/login")
def login(body: Login, db: Db, ip: Ip, response: Response, x_client: Client = "",
          agent: Agent = "") -> Tokens | TwoStep:
    s = get_settings()
    raw = body.identifier.strip().lower()
    key = f"{(body.school_code or '').strip().lower()}:{raw}"
    failures = db.scalar(select(func.count()).select_from(LoginFailure).where(
        LoginFailure.identifier == key, LoginFailure.at > now() - timedelta(minutes=15)))
    if failures >= s.login_failures_15min:
        raise ApiError(429, "auth.locked", "Too many wrong tries. Please wait 15 minutes or reset the password.")

    if body.school_code:
        user = db.scalar(
            select(User).join(StudentProfile, StudentProfile.user_id == User.id)
            .join(School, School.id == StudentProfile.school_id)
            .where(func.lower(School.code) == body.school_code.strip().lower(), StudentProfile.active,
                   func.lower(StudentProfile.login_id) == raw))
    else:
        options = [User.email == raw]
        try:
            options.append(User.phone == clean_phone(raw))
        except ValueError:
            pass
        user = db.scalar(select(User).where(or_(*options)))
    if not verify_password(body.password, user.password_hash if user else None) or user.status == "suspended":
        db.add(LoginFailure(identifier=key, ip=ip))
        db.commit()
        raise ApiError(401, "auth.wrong_password", "The ID or password is not right.")

    if user.two_step or any(m.role.two_step for m in _memberships(db, user)):
        to = user.phone or user.email
        if not to:
            raise ApiError(403, "auth.two_step_no_contact", "Add a phone number to this account first. Ask your admin.")
        otp, code = _create_code(db, to, "two_step", user, ip)
        db.commit()
        messaging.send(to, "otp_two_step", {"code": code, "minutes": s.otp_minutes})
        challenge = sign({"otp": str(otp.id), "role": body.role}, s.otp_minutes, audience="two_step")
        return TwoStep(challenge=challenge, sent_to=messaging.mask(to), dev_code=code if s.is_dev else None)
    return _start(db, user, body.role, x_client, agent, ip, response, "password")


@router.post("/2fa/verify")
def verify_two_step(body: TwoStepVerify, db: Db, ip: Ip, response: Response, x_client: Client = "",
                    agent: Agent = "") -> Tokens:
    claims = read(body.challenge, audience="two_step")
    otp = db.scalar(select(OtpCode).where(OtpCode.id == UUID(claims["otp"])).with_for_update())
    user = _check_code(db, otp, body.code)
    return _start(db, user, claims.get("role"), x_client, agent, ip, response, "password and code")


@router.post("/qr")
def qr_sign_in(body: Qr, db: Db, ip: Ip, response: Response, x_client: Client = "", agent: Agent = "") -> Tokens:
    """Sign in with the QR code on a student's sign-in slip."""
    p = db.scalar(select(StudentProfile).where(StudentProfile.qr_token_hash == token_hash(body.token),
                                               StudentProfile.active))
    if not p or p.user.status == "suspended":
        raise ApiError(401, "auth.wrong_qr", "This slip does not work any more. Ask your school for a new one.")
    return _start(db, p.user, "student", x_client, agent, ip, response, "QR slip")


@router.post("/refresh")
def refresh(db: Db, response: Response, body: RefreshIn | None = None, x_client: Client = "",
            kwark_refresh: Annotated[str | None, Cookie()] = None) -> Tokens:
    ended = ApiError(401, "auth.session_ended", "Your session has ended. Please sign in again.")
    # The cookie counts only together with X-Client, a header other websites cannot send.
    raw = (body.refresh_token if body else None) or (kwark_refresh if x_client == "web" else None)
    if not raw:
        raise ended
    t = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash(raw)).with_for_update())
    session = db.get(UserSession, t.session_id) if t else None
    if not session or session.revoked_at or session.expires_at < now() or session.user.status == "suspended":
        raise ended
    if t.used_at and t.used_at < now() - timedelta(seconds=get_settings().refresh_grace_seconds):
        # An old token came back: someone copied it. End the session for both sides.
        session.revoked_at = now()
        audit(db, session.user, "auth.refresh_reused", "session", session.id)
        db.commit()
        raise ended
    t.used_at = t.used_at or now()
    out = _tokens(db, session, x_client, response)
    db.commit()
    return out


@router.post("/logout", status_code=204)
def logout(me: Me, db: Db, response: Response) -> None:
    me.session.revoked_at = now()
    audit(db, me, "auth.signed_out", "session", me.session.id)
    db.commit()
    response.delete_cookie(COOKIE, path="/")


@router.post("/password/reset", status_code=204)
def reset_password(body: PasswordReset, db: Db) -> None:
    """Uses a code from /otp/send with purpose "password_reset". Also how an invited person sets a first password."""
    user = _check_code(db, _latest(db, _destination(body.to), "password_reset"), body.code)
    user.password_hash, user.must_change_password = hash_password(body.new_password), False
    end_sessions(db, user.id)
    audit(db, user, "auth.password_reset", "user", user.id)
    db.commit()


@router.post("/password/change", status_code=204)
def change_password(body: PasswordChange, me: Me, db: Db) -> None:
    if not verify_password(body.current_password, me.user.password_hash):
        raise ApiError(401, "auth.wrong_password", "Your current password is not right.")
    me.user.password_hash, me.user.must_change_password = hash_password(body.new_password), False
    end_sessions(db, me.user.id, keep=me.session.id)
    audit(db, me, "auth.password_changed", "user", me.user.id)
    db.commit()
