from datetime import timedelta
from uuid import uuid4

import pytest

from app.deps import today

TEACHER, FAMILY = ("learning.view", "learning.edit"), ("learning.view",)


@pytest.fixture
def s(core, person):
    """One school: 9-A taught by the teacher, 9-B by nobody here, and a child with a parent in 9-A."""
    class S:
        id = uuid4()
        a, b, child = str(uuid4()), str(uuid4()), uuid4()
    core.classes = [{"id": S.a, "label": "9-A", "grade": "9"}, {"id": S.b, "label": "9-B", "grade": "9"}]
    core.child_class = {str(S.child): S.a}
    S.teacher = person("teacher", S.id, *TEACHER)
    S.office = person("school_admin", S.id, *TEACHER, "classes.edit")
    S.student = person("student", S.id, *FAMILY, student_ids=[S.child])
    S.parent = person("parent", S.id, *FAMILY, student_ids=[S.child])
    core.taught[S.teacher.user_id] = [S.a]
    S.work = {"classId": S.a, "subject": "Science", "title": "Ohm's law", "dueOn": today().isoformat(), "maxMarks": 10}
    return S


def test_books_are_hidden_until_published(s):
    b = s.teacher("POST", "/books", 201, json={"title": "Science 9", "subject": "Science", "grade": "9"})
    for i in (1, 2):
        assert s.teacher("POST", f"/books/{b['id']}/chapters", 201, json={"title": f"Chapter {i}"})["number"] == i
    assert s.student("GET", "/books")["items"] == []
    s.student("GET", f"/books/{b['id']}", 404)
    s.teacher("PUT", f"/books/{b['id']}", json={"title": "Science 9", "subject": "Science", "grade": "9", "published": True})
    assert [c["title"] for c in s.student("GET", f"/books/{b['id']}")["chapters"]] == ["Chapter 1", "Chapter 2"]
    s.student("POST", "/books", 403, json={"title": "X", "subject": "X", "grade": "9"})


def test_homework_from_setting_to_marks(s):
    h = s.teacher("POST", "/homework", 201, json=s.work)
    assert s.parent("GET", "/homework")["items"][0]["title"] == "Ohm's law"
    s.parent("PUT", f"/homework/{h['id']}/submission", 403, json={"text": "V = IR"})
    s.student("PUT", f"/homework/{h['id']}/submission", json={"text": "V = I"})
    done = s.student("PUT", f"/homework/{h['id']}/submission", json={"text": "V = IR"})
    assert not done["late"]
    [one] = s.teacher("GET", f"/homework/{h['id']}")["submissions"]
    assert one["text"] == "V = IR"
    s.teacher("PUT", f"/submissions/{one['id']}/marks", 422, json={"marks": 11})
    s.teacher("PUT", f"/submissions/{one['id']}/marks", json={"marks": 9, "remark": "Good"})
    assert s.parent("GET", f"/homework/{h['id']}")["submissions"][0]["marks"] == 9
    s.student("PUT", f"/homework/{h['id']}/submission", 409, json={"text": "again"})


def test_teachers_only_reach_their_own_classes(s):
    s.teacher("POST", "/homework", 404, json={**s.work, "classId": s.b})
    h = s.office("POST", "/homework", 201, json={**s.work, "classId": s.b})
    s.teacher("GET", f"/homework/{h['id']}", 404)
    s.student("GET", f"/homework/{h['id']}", 404)
    assert [c["label"] for c in s.teacher("GET", "/classes")] == ["9-A"]
    assert [c["label"] for c in s.office("GET", "/classes")] == ["9-A", "9-B"]


def test_a_child_does_not_see_the_work_of_others(s, core, person):
    friend = uuid4()
    core.child_class[str(friend)] = s.a
    h = s.teacher("POST", "/homework", 201, json=s.work)
    person("student", s.id, *FAMILY, student_ids=[friend])("PUT", f"/homework/{h['id']}/submission", json={"text": "mine"})
    assert s.student("GET", f"/homework/{h['id']}")["submissions"] == []
    assert len(s.teacher("GET", f"/homework/{h['id']}")["submissions"]) == 1


def test_rules_and_other_schools(s, person):
    s.teacher("POST", "/homework", 422, json={**s.work, "dueOn": (today() - timedelta(days=1)).isoformat()})
    h = s.teacher("POST", "/homework", 201, json=s.work)
    person("school_admin", uuid4(), *TEACHER, "classes.edit")("GET", f"/homework/{h['id']}", 404)
    person("teacher", s.id, *TEACHER, modules=("erp",))("GET", "/books", 403)
    person("driver", s.id)("GET", "/books", 403)


def test_events_need_the_service_token(http, service):
    assert http.get("/v1/internal/events").status_code == 401
    assert isinstance(service("GET", "/events"), list)
