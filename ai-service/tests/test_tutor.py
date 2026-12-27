from uuid import uuid4

import pytest

from app import model
from app.config import get_settings
from app.errors import ApiError


@pytest.fixture
def joy(monkeypatch):
    """A tutor that repeats how many messages it was given."""
    seen = []

    def ask(history):
        seen.append(history)
        return model.Answer(f"I read {len(history)}", 10, 5)
    monkeypatch.setattr(model, "ask", ask)
    monkeypatch.setattr(model, "connected", lambda: True)
    return seen


def test_says_so_when_it_is_not_connected(person):
    teacher = person("teacher", uuid4(), "ai.use")
    assert teacher("GET", "/status") == {"connected": False, "usedToday": 0, "dailyLimit": 20}
    assert teacher("POST", "/threads", 503, json={"text": "Hi"})["error"]["code"] == "ai.not_connected"


def test_a_conversation(joy, person):
    school = uuid4()
    teacher = person("teacher", school, "ai.use")
    t = teacher("POST", "/threads", 201, json={"text": "What is work?"})
    t = teacher("POST", f"/threads/{t['id']}/messages", json={"text": "And power?"})
    assert [(m["author"], m["text"]) for m in t["messages"]] == [
        ("person", "What is work?"), ("joy", "I read 1"), ("person", "And power?"), ("joy", "I read 3")]
    assert joy[-1][0] == ("person", "What is work?")
    person("teacher", school, "ai.use")("GET", f"/threads/{t['id']}", 404)
    teacher("DELETE", f"/threads/{t['id']}", 204)
    assert teacher("GET", "/threads")["items"] == []
    assert teacher("GET", "/status")["usedToday"] == 2


def test_students_need_their_parents_consent(joy, core, person):
    child = uuid4()
    student = person("student", uuid4(), "ai.use", student_ids=[child])
    assert student("POST", "/threads", 403, json={"text": "Hi"})["error"]["code"] == "consent.missing"
    assert joy == []
    core.consents = {child}
    student("POST", "/threads", 201, json={"text": "Hi"})


def test_daily_limit(joy, monkeypatch, person):
    monkeypatch.setattr(get_settings(), "answers_per_day", 2)
    teacher = person("teacher", uuid4(), "ai.use")
    for _ in range(2):
        teacher("POST", "/threads", 201, json={"text": "Hi"})
    assert teacher("POST", "/threads", 429, json={"text": "Hi"})["error"]["code"] == "ai.daily_limit"
    assert teacher("GET", "/status")["usedToday"] == 2


def test_a_question_without_an_answer_does_not_count(joy, monkeypatch, person):
    def down(_):
        raise ApiError(503, "ai.busy", "Later")
    monkeypatch.setattr(model, "ask", down)
    teacher = person("teacher", uuid4(), "ai.use")
    teacher("POST", "/threads", 503, json={"text": "Hi"})
    assert teacher("GET", "/status")["usedToday"] == 0
    assert teacher("GET", "/threads")["total"] == 0
