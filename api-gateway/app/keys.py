"""Checks access tokens with core-service's public keys."""

import asyncio
import time

import httpx
import jwt

from .config import get_settings


class BadToken(Exception):
    def __init__(self, code: str, message: str):
        self.code, self.message = code, message


class Keys:
    def __init__(self) -> None:
        self._keys: dict[str, jwt.PyJWK] = {}
        self._at = 0.0
        self._lock = asyncio.Lock()

    async def _key(self, http: httpx.AsyncClient, kid: str) -> jwt.PyJWK | None:
        async with self._lock:
            # A new key is fetched once a minute at most, so made-up key ids cannot flood core.
            if kid not in self._keys and time.monotonic() - self._at > (60 if self._keys else 1):
                self._at = time.monotonic()
                r = await http.get(f"{get_settings().services['core']}/.well-known/jwks.json", timeout=10)
                r.raise_for_status()
                self._keys = {k["kid"]: jwt.PyJWK(k) for k in r.json()["keys"]}
        return self._keys.get(kid)

    async def read(self, http: httpx.AsyncClient, token: str) -> dict:
        s, bad = get_settings(), BadToken("auth.token_invalid", "Please sign in again.")
        try:
            key = await self._key(http, jwt.get_unverified_header(token).get("kid", ""))
            if not key:
                raise bad
            return jwt.decode(token, key.key, algorithms=["RS256"], audience=s.jwt_audience, issuer=s.jwt_issuer)
        except jwt.ExpiredSignatureError:
            raise BadToken("auth.token_expired", "Your sign-in has expired.") from None
        except jwt.PyJWTError:
            raise bad from None
