"""The one place that calls the AI model. Tests swap `ask` for a fake."""

import logging
from dataclasses import dataclass
from functools import lru_cache

import anthropic

from .config import get_settings
from .errors import ApiError

log = logging.getLogger("model")

SYSTEM = """You are Joy, the AI tutor of AI Gurukul, a learning app for Indian schools. You talk with school students and teachers.
Explain step by step in short, simple sentences and in the language of the question. Use examples from daily life in India.
When a student asks for the answer to an exercise, help them reach it themselves: give the next step and a question back.
Say so when you are not sure. Do not ask for personal details. If a student seems to be in danger or very unhappy, be kind and
ask them to talk to a parent or teacher they trust now. Answer in plain text without Markdown."""


@dataclass
class Answer:
    text: str
    input_tokens: int
    output_tokens: int


def connected() -> bool:
    return bool(get_settings().anthropic_api_key)


@lru_cache
def _client() -> anthropic.Anthropic:
    return anthropic.Anthropic(api_key=get_settings().anthropic_api_key, timeout=50, max_retries=1)


def ask(history: list[tuple[str, str]]) -> Answer:
    """history = (author, text) in order, the last one being the question. Names and ids are never sent."""
    busy = ApiError(503, "ai.busy", "Joy is not answering right now. Please try again in a minute.")
    try:
        r = _client().beta.messages.create(
            model=get_settings().ai_model, max_tokens=16_000, system=SYSTEM, output_config={"effort": "low"},
            # When a safety check stops a harmless question, another model answers it in the same call.
            betas=["server-side-fallback-2026-07-01"], fallbacks="default",
            messages=[{"role": "user" if author == "person" else "assistant", "content": text} for author, text in history],
        )
    except anthropic.APIStatusError as e:
        log.error("model answered %s request_id=%s", e.status_code, e.request_id)
        raise busy from None
    except anthropic.APIConnectionError:
        log.error("model not reachable")
        raise busy from None
    text = "".join(b.text for b in r.content if b.type == "text").strip()
    if r.stop_reason == "refusal" or not text:
        text = "I cannot help with this question. Please ask your teacher."
    return Answer(text, r.usage.input_tokens, r.usage.output_tokens)
