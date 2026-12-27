"""Counts calls per minute. Kept in memory, so with several gateway processes each one counts for itself."""

import time


class Limiter:
    def __init__(self) -> None:
        self._minute = 0
        self._used: dict[str, int] = {}

    def wait(self, key: str, most: int) -> int:
        """0 = go on, otherwise the seconds until the next minute."""
        t = time.time()
        if (m := int(t // 60)) != self._minute:
            self._minute, self._used = m, {}
        n = self._used[key] = self._used.get(key, 0) + 1
        return 0 if n <= most else 60 - int(t % 60)
