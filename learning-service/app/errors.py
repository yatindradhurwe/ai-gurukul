import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from starlette.exceptions import HTTPException

log = logging.getLogger("api")


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        self.status, self.code, self.message, self.details = status, code, message, details or {}


def not_found(what: str) -> ApiError:
    return ApiError(404, f"{what}.not_found", f"This {what.replace('_', ' ')} was not found.")


def body(code: str, message: str, details: dict | None = None) -> dict:
    return {"error": {"code": code, "message": message, "details": details or {}}}


def install(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    def _api(_: Request, e: ApiError):
        return JSONResponse(body(e.code, e.message, e.details), e.status)

    @app.exception_handler(HTTPException)
    def _http(_: Request, e: HTTPException):
        return JSONResponse(body(f"http.{e.status_code}", str(e.detail)), e.status_code)

    @app.exception_handler(RequestValidationError)
    def _validation(_: Request, e: RequestValidationError):
        fields = {}
        for err in e.errors():
            loc = [str(x) for x in err["loc"] if x not in ("body", "query", "path")]
            fields[".".join(loc) or "body"] = err["msg"].removeprefix("Value error, ")
        return JSONResponse(body("request.invalid", "Some fields need a fix.", {"fields": fields}), 422)

    @app.exception_handler(IntegrityError)
    def _integrity(_: Request, e: IntegrityError):
        log.warning("integrity error: %s", type(e.orig).__name__)
        return JSONResponse(body("record.conflict", "This clashes with a record that already exists."), 409)

    @app.exception_handler(Exception)
    def _crash(_: Request, e: Exception):
        log.exception("unhandled error", exc_info=e)
        return JSONResponse(body("server.error", "Something went wrong on our side."), 500)
