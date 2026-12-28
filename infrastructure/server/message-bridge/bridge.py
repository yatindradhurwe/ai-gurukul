"""Sends the messages of core-service by email.

core-service posts {channel, to, template, values} here (MESSAGE_BACKEND=webhook). Email goes out through any SMTP
company, for example Amazon SES. SMS is refused with 501 until an SMS company is connected, so core-service tells the
person that the message was not sent. Never log a code, an address or a phone number.
"""

import json
import logging
import os
import smtplib
import ssl
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("bridge")

WEB = os.environ["WEB_URL"]
CODES = {
    "otp_sign_in": "Your AI Gurukul sign-in code",
    "otp_two_step": "Your AI Gurukul sign-in code",
    "otp_password_reset": "Your code to set a new AI Gurukul password",
}


def compose(template: str, v: dict) -> tuple[str, str]:
    if template in CODES:
        return CODES[template], (
            f"Your code is {v['code']}. It works for {v['minutes']} minutes.\n\n"
            "Do not give this code to anyone. If you did not ask for it, you can ignore this email.")
    if template == "invite":
        return "You are invited to AI Gurukul", (
            f"Hello,\n\nAn account on AI Gurukul was made for you at {WEB}.\n\n"
            f"Set your password first: {WEB}/forgot-password\nThen sign in: {WEB}/login")
    raise KeyError(template)


def send(to: str, subject: str, body: str) -> None:
    m = EmailMessage()
    m["From"], m["To"], m["Subject"] = os.environ["MAIL_FROM"], to, subject
    m.set_content(body)
    with smtplib.SMTP(os.environ["SMTP_HOST"], int(os.environ["SMTP_PORT"]), timeout=4) as s:
        s.starttls(context=ssl.create_default_context())
        s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        s.send_message(m)


class Handler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:
        template = "?"
        try:
            m = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 100_000)))
            template = m["template"]
            if m["channel"] != "email":
                log.warning("%s not sent: no SMS company is connected", template)
                return self._answer(501)
            send(m["to"], *compose(template, m["values"]))
        except (KeyError, TypeError, ValueError):
            log.error("%s not sent: message not understood", template)
            return self._answer(422)
        except (OSError, smtplib.SMTPException) as e:
            # Only the kind and number of the error: its text can hold the address.
            log.error("%s not sent: %s %s", template, type(e).__name__, getattr(e, "smtp_code", ""))
            return self._answer(502)
        log.info("%s sent", template)
        self._answer(204)

    def _answer(self, status: int) -> None:
        self.send_response(status)
        self.end_headers()

    def log_message(self, *_) -> None:
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8010), Handler).serve_forever()
