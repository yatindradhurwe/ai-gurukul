"""Calls to school-service, which knows the classes. Tests swap `school` for a fake."""

from uuid import UUID

import httpx

from .config import get_settings
from .errors import ApiError


class SchoolClient:
    def __init__(self) -> None:
        self._http = httpx.Client(timeout=10)

    def roster(self, school_id: UUID, user_id: UUID, student_ids: list[UUID]) -> dict:
        """The school's classes, the ones this person leads or teaches, and the class of each child."""
        s = get_settings()
        try:
            r = self._http.post(f"{s.school_url}/v1/internal/roster", headers={"X-Service-Token": s.service_token}, json={
                "schoolId": str(school_id), "userId": str(user_id), "studentIds": [str(i) for i in student_ids]})
            r.raise_for_status()
        except httpx.HTTPError:
            raise ApiError(503, "school.unreachable", "The class list is not reachable. Try again in a minute.") from None
        return r.json()


school = SchoolClient()
