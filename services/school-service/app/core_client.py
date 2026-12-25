"""Every call to core-service goes through here. Tests swap `core` for a fake."""

import threading
import time
from uuid import UUID

import httpx
import jwt

from .config import get_settings
from .errors import ApiError


class CoreClient:
    def __init__(self) -> None:
        self._http = httpx.Client(timeout=10)
        self._keys: dict[str, jwt.PyJWK] = {}
        self._keys_at = 0.0
        self._cache: dict[str, tuple[float, dict]] = {}
        self._lock = threading.Lock()

    def _call(self, method: str, path: str, **kw):
        s = get_settings()
        try:
            r = self._http.request(method, s.core_url + path, headers={"X-Service-Token": s.service_token}, **kw)
        except httpx.HTTPError:
            raise ApiError(503, "core.unreachable", "Sign-in service is not reachable. Try again in a minute.") from None
        if r.status_code >= 400:
            try:
                e = r.json()["error"]
            except (ValueError, KeyError):
                e = {"code": "core.error", "message": "Something went wrong on our side."}
            # Our own service token being refused is our fault, not the caller's.
            status = 502 if r.status_code >= 500 or e["code"] == "auth.service_only" else r.status_code
            raise ApiError(status, e["code"], e["message"], e.get("details"))
        return r.json() if r.content else None

    # ---- sign-in

    def read_token(self, token: str) -> dict:
        s, bad = get_settings(), ApiError(401, "auth.token_invalid", "Please sign in again.")
        try:
            kid = jwt.get_unverified_header(token).get("kid", "")
        except jwt.PyJWTError:
            raise bad from None
        with self._lock:
            # A new key is fetched once a minute at most, so made-up key ids cannot flood core.
            if kid not in self._keys and time.monotonic() - self._keys_at > (60 if self._keys else 1):
                self._keys_at = time.monotonic()
                keys = self._call("GET", "/.well-known/jwks.json")["keys"]
                self._keys = {k["kid"]: jwt.PyJWK(k) for k in keys}
            key = self._keys.get(kid)
        if not key:
            raise bad
        try:
            return jwt.decode(token, key.key, algorithms=["RS256"], audience=s.jwt_audience, issuer=s.jwt_issuer)
        except jwt.ExpiredSignatureError:
            raise ApiError(401, "auth.token_expired", "Your sign-in has expired.") from None
        except jwt.PyJWTError:
            raise bad from None

    def _cached(self, key: str, seconds: float, path: str, fresh: bool = False) -> dict:
        hit = self._cache.get(key)
        if hit and not fresh and hit[0] > time.monotonic():
            return hit[1]
        value = self._call("GET", path)
        with self._lock:
            if len(self._cache) > 20_000:
                self._cache.clear()
            self._cache[key] = (time.monotonic() + seconds, value)
        return value

    def context(self, session_id: str, membership_id: str | None) -> dict:
        path, ttl = f"/v1/internal/sessions/{session_id}/context", get_settings().context_cache_seconds
        ctx = self._cached(f"s:{session_id}", ttl, path)
        if ctx["membershipId"] != membership_id:  # the person has just switched school
            ctx = self._cached(f"s:{session_id}", ttl, path, fresh=True)
        if ctx["membershipId"] != membership_id:
            raise ApiError(401, "auth.token_expired", "You switched to another school. Please refresh.")
        return ctx

    # ---- schools and people

    def school(self, school_id: UUID) -> dict:
        return self._cached(f"school:{school_id}", 60, f"/v1/internal/schools/{school_id}")

    def school_by_code(self, code: str) -> dict:
        if not code.replace("-", "").isalnum() or len(code) > 40:
            raise ApiError(404, "school.not_found", "This school was not found.")
        return self._cached(f"code:{code.lower()}", 60, f"/v1/internal/schools/by-code/{code}")

    def consented(self, school_id: UUID, purpose: str) -> set[UUID]:
        """Never cached: a parent who takes consent back is respected at once."""
        return {UUID(i) for i in self._call("GET", f"/v1/internal/schools/{school_id}/consents/{purpose}")}

    def save_students(self, school_id: UUID, students: list[dict]) -> None:
        for i in range(0, len(students), 100):
            self._call("POST", "/v1/internal/students", json={"schoolId": str(school_id), "students": students[i:i + 100]})

    def slips(self, school_id: UUID, ids: list[UUID]) -> list[dict]:
        return self._call("POST", "/v1/internal/students/slips", json={"schoolId": str(school_id), "ids": [str(i) for i in ids]})

    def sign_ins(self, school_id: UUID, ids: list[UUID]) -> dict[str, dict]:
        if not ids:
            return {}
        rows = self._call("POST", "/v1/internal/students/sign-ins", json={"schoolId": str(school_id), "ids": [str(i) for i in ids]})
        return {r["studentId"]: r for r in rows}

    def students_left(self, school_id: UUID, ids: list[UUID]) -> None:
        self._call("POST", "/v1/internal/students/left", json={"schoolId": str(school_id), "ids": [str(i) for i in ids]})

    def add_staff(self, school_id: UUID, name: str, phone: str | None, email: str | None, role: str) -> str:
        return self._call("POST", "/v1/internal/staff", json={
            "schoolId": str(school_id), "name": name, "phone": phone, "email": email, "role": role})["userId"]

    def staff_left(self, school_id: UUID, user_id: UUID) -> None:
        self._call("POST", "/v1/internal/staff/left", json={"schoolId": str(school_id), "userId": str(user_id)})

    def send_audit(self, rows: list[dict]) -> None:
        self._call("POST", "/v1/internal/audit", json=rows)


core = CoreClient()
