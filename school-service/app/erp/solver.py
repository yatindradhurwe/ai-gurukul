"""Builds a clash-free week with Google OR-Tools. Pure function: no database, easy to test."""

from collections import defaultdict
from dataclasses import dataclass

from ortools.sat.python import cp_model


@dataclass(frozen=True)
class Load:
    class_id: str
    class_label: str
    subject: str
    teacher_id: str | None
    teacher: str
    periods: int


class CannotBuild(Exception):
    def __init__(self, problems: list[str]):
        super().__init__("; ".join(problems))
        self.problems = problems


def check(loads: list[Load], days: int, periods: int) -> list[str]:
    """Reasons no timetable can exist, in words the office can act on."""
    room, by_class, by_teacher, problems = days * periods, defaultdict(int), defaultdict(int), []
    for x in loads:
        by_class[x.class_label] += x.periods
        if x.teacher_id:
            by_teacher[x.teacher_id, x.teacher] += x.periods
    problems += [f"Class {c} needs {n} periods but the week has {room}." for c, n in by_class.items() if n > room]
    problems += [f"{t} is given {n} periods but the week has {room}." for (_, t), n in by_teacher.items() if n > room]
    return problems


def build(loads: list[Load], days: list[int], periods: list[str], seconds: float = 90, workers: int = 4) -> list[dict]:
    """Every subject gets exactly its periods, spread over the week, with no class or teacher in two places."""
    if problems := check(loads, len(days), len(periods)):
        raise CannotBuild(problems)
    m = cp_model.CpModel()
    x = {(i, d, p): m.new_bool_var(f"x{i}_{d}_{p}") for i in range(len(loads)) for d in days for p in range(len(periods))}
    by_class, by_teacher = defaultdict(list), defaultdict(list)
    for i, load in enumerate(loads):
        by_class[load.class_id].append(i)
        if load.teacher_id:
            by_teacher[load.teacher_id].append(i)
        m.add(sum(x[i, d, p] for d in days for p in range(len(periods))) == load.periods)
        low, extra = divmod(load.periods, len(days))
        for d in days:
            m.add(sum(x[i, d, p] for p in range(len(periods))) <= low + bool(extra))
    for group in (*by_class.values(), *by_teacher.values()):
        for d in days:
            for p in range(len(periods)):
                m.add_at_most_one(x[i, d, p] for i in group)
    # Free periods, if any, go to the end of the day.
    m.minimize(sum(p * v for (_, _, p), v in x.items()))
    s = cp_model.CpSolver()
    s.parameters.max_time_in_seconds = seconds
    s.parameters.num_workers = workers
    s.parameters.relative_gap_limit = 0.02
    status = s.solve(m)
    if status == cp_model.INFEASIBLE:
        raise CannotBuild(["The teachers' periods cannot be arranged without a clash. Share some classes between more teachers."])
    if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        raise CannotBuild(["No timetable was found in time. Try again, or give busy teachers fewer periods."])
    return [{"classId": loads[i].class_id, "day": d, "periodId": periods[p], "subject": loads[i].subject,
             "teacherId": loads[i].teacher_id} for (i, d, p), v in x.items() if s.value(v)]
