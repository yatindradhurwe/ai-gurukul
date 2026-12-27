"""Passwords, one-time codes and tokens."""

import hashlib
import hmac
import logging
import os
import secrets
from datetime import timedelta
from functools import lru_cache
from uuid import uuid4

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

from .api import now
from .config import KEY_FILE, get_settings
from .errors import ApiError

log = logging.getLogger("security")
_hasher = PasswordHasher()
_DUMMY = _hasher.hash("not-a-real-password")


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, stored: str | None) -> bool:
    """Takes the same time whether or not the user exists, so names cannot be guessed from timing."""
    try:
        return _hasher.verify(stored or _DUMMY, password) and stored is not None
    except (VerificationError, InvalidHashError):
        return False


def new_token() -> str:
    return secrets.token_urlsafe(32)


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


# No 0/O, 1/l/I: these are read from paper.
_TEMP = "abcdefghjkmnpqrstuvwxyz23456789"


def temp_password() -> str:
    return "-".join("".join(secrets.choice(_TEMP) for _ in range(4)) for _ in range(3))


def new_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


@lru_cache
def _private_key():
    s = get_settings()
    if s.jwt_private_key:
        return serialization.load_pem_private_key(s.jwt_private_key.replace("\\n", "\n").encode(), None)
    if not s.is_dev:
        raise RuntimeError("JWT_PRIVATE_KEY is required")
    if not KEY_FILE.exists():
        KEY_FILE.parent.mkdir(exist_ok=True)
        key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        pem = key.private_bytes(
            serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
        )
        fd = os.open(KEY_FILE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "wb") as f:
            f.write(pem)
        log.warning("made a development signing key at %s", KEY_FILE)
    return serialization.load_pem_private_key(KEY_FILE.read_bytes(), None)


@lru_cache
def _public():
    pub = _private_key().public_key()
    der = pub.public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    return pub, hashlib.sha256(der).hexdigest()[:16]


@lru_cache
def _code_key() -> bytes:
    der = _private_key().private_bytes(
        serialization.Encoding.DER, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
    )
    return hashlib.sha256(b"otp" + der).digest()


def code_hash(otp_id, code: str) -> str:
    """Keyed, because a plain hash of six digits is reversed in a moment."""
    return hmac.new(_code_key(), f"{otp_id}:{code}".encode(), hashlib.sha256).hexdigest()


def jwks() -> dict:
    pub, kid = _public()
    key = jwt.algorithms.RSAAlgorithm.to_jwk(pub, as_dict=True)
    return {"keys": [{**key, "kid": kid, "use": "sig", "alg": "RS256"}]}


def sign(claims: dict, minutes: float, audience: str | None = None) -> str:
    s, t = get_settings(), now()
    payload = {
        **claims, "iss": s.jwt_issuer, "aud": audience or s.jwt_audience,
        "iat": t, "exp": t + timedelta(minutes=minutes), "jti": str(uuid4()),
    }
    return jwt.encode(payload, _private_key(), algorithm="RS256", headers={"kid": _public()[1]})


def read(token: str, audience: str | None = None) -> dict:
    s = get_settings()
    try:
        return jwt.decode(
            token, _public()[0], algorithms=["RS256"], audience=audience or s.jwt_audience, issuer=s.jwt_issuer
        )
    except jwt.ExpiredSignatureError:
        raise ApiError(401, "auth.token_expired", "Your sign-in has expired.") from None
    except jwt.PyJWTError:
        raise ApiError(401, "auth.token_invalid", "Please sign in again.") from None
