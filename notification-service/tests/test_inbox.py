from uuid import uuid4


def test_notice_reaches_the_right_roles(person):
    school = uuid4()
    office, teacher, parent = person("school_admin", school, "notices.send"), person("teacher", school), person("parent", school)
    office("POST", "/notices", 201, json={"title": "Staff meeting", "audience": ["teacher"]})
    office("POST", "/notices", 201, json={"title": "Holiday on Friday", "audience": ["everyone", "teacher"]})
    assert [m["title"] for m in teacher("GET", "/inbox")["items"]] == ["Holiday on Friday", "Staff meeting"]
    assert [m["title"] for m in parent("GET", "/inbox")["items"]] == ["Holiday on Friday"]
    teacher("POST", "/notices", 403, json={"title": "X", "audience": ["everyone"]})
    office("POST", "/notices", 422, json={"title": "X", "audience": ["hackers"]})
    assert person("parent", uuid4())("GET", "/inbox")["items"] == []


def test_reading(person):
    school = uuid4()
    office, parent, driver = person("principal", school, "notices.send"), person("parent", school), person("driver", school)
    n = office("POST", "/notices", 201, json={"title": "Fees", "audience": ["parent"]})
    assert parent("GET", "/inbox/unread") == {"unread": 1}
    for _ in range(2):
        parent("POST", "/inbox/read", 204, json={"ids": [n["id"], str(uuid4())]})
    driver("POST", "/inbox/read", 204, json={"ids": [n["id"]]})  # not for the driver, so ignored
    assert parent("GET", "/inbox/unread") == {"unread": 0}
    assert parent("GET", "/inbox")["items"][0]["read"]
    assert office("GET", "/notices")["items"][0]["readers"] == 1


def test_messages_from_other_services(http, service, person):
    school = uuid4()
    parent, other = person("parent", school), person("parent", school)
    body = {"schoolId": str(school), "userIds": [parent.user_id], "title": "Absent today", "link": "/parent/school"}
    service("POST", "/messages", 204, json=body)
    service("POST", "/messages", 422, json={**body, "link": "https://example.com"})
    service("POST", "/messages", 422, json={**body, "link": "//example.com"})
    assert parent("GET", "/inbox")["items"][0]["link"] == "/parent/school"
    assert other("GET", "/inbox")["items"] == []
    assert http.post("/v1/internal/messages", json=body).status_code == 401
