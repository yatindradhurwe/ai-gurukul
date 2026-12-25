"""Hands one-time codes and invites to the outside world.

notification-service (module 10) will own real SMS, WhatsApp and email. Until then
"log" prints the message on a developer's machine and "webhook" posts it to any provider bridge.
"""

import logging

import httpx

from .config import get_settings
from .errors import ApiError

log = logging.getLogger("messages")


def send(destination: str, template: str, values: dict) -> None:
    s = get_settings()
    channel = "email" if "@" in destination else "sms"
    if s.message_backend == "webhook":
        try:
            httpx.post(
                s.message_webhook_url, timeout=5,
                json={"channel": channel, "to": destination, "template": template, "values": values},
            ).raise_for_status()
        except httpx.HTTPError as e:
            log.error("message %s not sent: %s", template, type(e).__name__)
            raise ApiError(502, "message.not_sent", "We could not send the message. Try again in a minute.") from None
    else:
        log.warning("[%s to %s] %s %s", channel, destination, template, values)


def try_send(destination: str, template: str, values: dict) -> bool:
    """For invites: the record is already saved, so a failed message must not undo it."""
    try:
        send(destination, template, values)
        return True
    except ApiError:
        return False


def mask(destination: str) -> str:
    if "@" in destination:
        name, host = destination.split("@", 1)
        return f"{name[:2]}***@{host}"
    return f"{destination[:3]} ******{destination[-4:]}"
