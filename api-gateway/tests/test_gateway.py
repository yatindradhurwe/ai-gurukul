import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app

KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
JWKS = {"keys": [{**jwt.algorithms.RSAAlgorithm.to_jwk(KEY.public_key(), as_dict=True), "kid": "k1", "alg": "RS256"}]}


class Echo(BaseHTTPRequestHandler):
    """Plays every service: answers with what it was asked."""

    def _go(self):
        size = int(self.headers.get("content-length") or 0)
        got = {"method": self.command, "path": self.path, "body": self.rfile.read(size).decode(), "headers": {k.lower(): v for k, v in self.headers.items()}}
        data = json.dumps(JWKS if self.path.startswith("/.well-known") else got).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Set-Cookie", "a=1; HttpOnly")
        self.send_header("Set-Cookie", "b=2; HttpOnly")
        self.send_header("Server-Secret", "hidden")
        self.end_headers()
        self.wfile.write(data)
    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = _go

    def log_message(self, *_):
        pass


@pytest.fixture(scope="module")
def address():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Echo)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}"
    server.shutdown()


@pytest.fixture
def http(address, monkeypatch):
    s = get_settings()
    for name in ("core", "school", "learning", "ai", "notifications"):
        monkeypatch.setattr(s, f"{name}_url", address)
    monkeypatch.setattr(s, "marketplace_url", "http://127.0.0.1:9")  # nobody listens there
    with TestClient(app) as c:
        yield c


def token(sid="s1", minutes=15, **kw):
    s = get_settings()
    claims = {"sid": sid, "iss": s.jwt_issuer, "aud": s.jwt_audience, "exp": time.time() + minutes * 60, **kw}
    return {"Authorization": "Bearer " + jwt.encode(claims, KEY, algorithm="RS256", headers={"kid": "k1"})}


def test_passes_calls_on(http):
    r = http.post("/school/v1/students?limit=5&q=a%20b", json={"name": "Asha"}, headers={**token(), "X-Client": "web", "X-Service-Token": "stolen", "X-Forwarded-For": "6.6.6.6"})
    got = r.json()
    assert (got["method"], got["path"], json.loads(got["body"])) == ("POST", "/v1/students?limit=5&q=a%20b", {"name": "Asha"})
    assert got["headers"]["x-client"] == "web" and got["headers"]["authorization"].startswith("Bearer ")
    assert "x-service-token" not in got["headers"] and got["headers"]["x-forwarded-for"] == "testclient"
    assert r.headers.get_list("set-cookie") == ["a=1; HttpOnly", "b=2; HttpOnly"]
    assert "server-secret" not in r.headers


@pytest.mark.parametrize("path", [
    "/core/v1/internal/students", "/core/v1/Internal/x", "/core/v1/%69nternal/x", "/core/v1/x/../internal/y", "/core/v1/x/%2e%2e/internal/y",
    "/core/v1//internal/x", "/core/v1/a%2Finternal%2Fx%3F", "/core/health/live", "/core/.well-known/jwks.json", "/core/docs", "/core/v1", "/other/v1/x", "/core/v2/x"])
def test_refuses_paths_that_are_not_for_the_outside(http, path):
    r = http.get(path)
    assert (r.status_code, r.json()["error"]["code"]) == (404, "not_found") or "/internal" not in r.json()["path"]
    assert r.status_code == 404 or path == "/core/v1/a%2Finternal%2Fx%3F"


def test_checks_tokens(http):
    assert http.get("/core/v1/me", headers=token()).status_code == 200
    assert http.get("/core/v1/plans").status_code == 200  # the service decides about calls without a token
    assert http.get("/core/v1/me", headers=token(minutes=-1)).json()["error"]["code"] == "auth.token_expired"
    for bad in (token(aud="other"), {"Authorization": "Bearer x.y.z"}):
        assert http.get("/core/v1/me", headers=bad).json()["error"]["code"] == "auth.token_invalid"


def test_limits_each_session_alone(http, monkeypatch):
    monkeypatch.setattr(get_settings(), "per_session_minute", 3)
    monkeypatch.setattr("app.limits.time", SimpleNamespace(time=lambda: 6000.0))
    codes = [http.get("/core/v1/me", headers=token("one")).status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]
    assert http.get("/core/v1/me", headers=token("two")).status_code == 200


def test_limits_size(http, monkeypatch):
    monkeypatch.setattr(get_settings(), "max_body_mb", 1)
    big = b"x" * (1024 * 1024 + 1)
    assert http.post("/school/v1/x", content=big).status_code == 413
    assert http.post("/school/v1/x", content=iter([big[:600_000], big[600_000:]])).status_code == 413


def test_a_service_that_is_down(http):
    assert http.get("/marketplace/v1/courses").status_code == 502
    r = http.get("/health/ready").json()
    assert r["status"] == "degraded" and r["services"]["core"] and not r["services"]["marketplace"]
