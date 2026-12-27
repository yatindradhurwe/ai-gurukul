from uuid import uuid4

COURSE = {"title": "Physics crash course", "category": "JEE", "pricePaise": 0}


def live(provider, reviewer, **kw):
    c = provider("POST", "/my/courses", 201, json={**COURSE, "title": f"Course {uuid4().hex}", **kw})
    provider("POST", f"/my/courses/{c['id']}/submit")
    return reviewer("POST", f"/review/courses/{c['id']}", json={"approve": True})


def test_only_approved_courses_are_public(http, person):
    provider, reviewer = person("provider", None, "courses.sell"), person("super_admin", None, "courses.review")
    c = provider("POST", "/my/courses", 201, json=COURSE)
    assert http.get(f"/v1/courses/{c['id']}").status_code == 404
    reviewer("POST", f"/review/courses/{c['id']}", 409, json={"approve": True})
    provider("POST", f"/my/courses/{c['id']}/submit")
    provider("PUT", f"/my/courses/{c['id']}", 409, json=COURSE)
    assert c["id"] in [x["id"] for x in reviewer("GET", "/review/courses")["items"]]
    reviewer("POST", f"/review/courses/{c['id']}", 422, json={"approve": False})
    assert reviewer("POST", f"/review/courses/{c['id']}", json={"approve": False, "note": "Add a summary"})["status"] == "draft"
    provider("POST", f"/my/courses/{c['id']}/submit")
    reviewer("POST", f"/review/courses/{c['id']}", json={"approve": True})
    public = http.get(f"/v1/courses/{c['id']}").json()
    assert public["title"] == COURSE["title"] and "status" not in public
    assert provider("PUT", f"/my/courses/{c['id']}", json={**COURSE, "pricePaise": 500})["status"] == "draft"
    assert http.get(f"/v1/courses/{c['id']}").status_code == 404


def test_joining(person):
    provider, reviewer = person("provider", None, "courses.sell"), person("super_admin", None, "courses.review")
    learner = person("learner", None)
    free, paid = live(provider, reviewer), live(provider, reviewer, pricePaise=49900)
    for _ in range(2):
        learner("POST", f"/courses/{free['id']}/enrol", 204)
    assert learner("POST", f"/courses/{paid['id']}/enrol", 409)["error"]["code"] == "payment.not_connected"
    assert [e["course"]["id"] for e in learner("GET", "/my/enrolments")["items"]] == [free["id"]]


def test_who_may_do_what(http, person):
    provider, other = person("provider", None, "courses.sell"), person("provider", None, "courses.sell")
    c = provider("POST", "/my/courses", 201, json=COURSE)
    other("PUT", f"/my/courses/{c['id']}", 404, json=COURSE)
    provider("GET", "/review/courses", 403)
    person("learner", None)("POST", "/my/courses", 403, json=COURSE)
    assert http.post(f"/v1/courses/{c['id']}/enrol").status_code == 401
