"use client";

import { useState } from "react";
import { Button, Card, Choice, Hero, Notice, Rows, Stack } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { ListOf, Load, useApi, useList } from "@ai-gurukul/ui-components/live";
import type { S } from "@ai-gurukul/api-client/client";
import { day, today } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";
import { DayList, Marker, MonthRegister, StudentLeavePage, WeekGrid } from "@ai-gurukul/ui-components/shared/erp-classes";
import { DateBox, LeaveTable, MyLeave, StudentDetail } from "@ai-gurukul/ui-components/shared/erp-people";
import { classChoices, useClasses } from "@ai-gurukul/ui-components/shared/erp-forms";

function Today() {
  const q = useApi<S["TeacherHome"]>("school", "/dashboard/teacher");
  const { me } = useMe();
  return <Stack>
    <Hero eyebrow={day(today())} title={`Hello, ${me.name}`} subtitle={me.active?.schoolName} emoji="🍎" />
    <Load q={q}>{(h) => <Split side={<>
      <Card title="Registers to mark">{h.registersToMark.length ? <Rows items={h.registersToMark.map((c) => ({ title: `Class ${c.classLabel}`, right: "Mark", href: "/teacher/attendance" }))} /> : <p className="text-sm">All done for today.</p>}</Card>
      <Card title="Student leave" action={<Button size="sm" href="/teacher/attendance/leave">Open</Button>}><p className="text-sm">{h.studentLeaveWaiting ? `${h.studentLeaveWaiting} waiting for your answer` : "Nothing waiting."}</p></Card>
    </>}><Card title="Your periods today"><DayList d={h.day} /></Card></Split>}</Load>
  </Stack>;
}

function Attendance() {
  const classes = useClasses();
  const [id, setId] = useState("");
  const [date, setDate] = useState(today());
  const now = id || classes.data?.[0]?.id;
  return <Page title="Attendance" sub="Everyone starts as present. Tap only the others." actions={<DateBox value={date} onChange={setDate} />}>
    <Card title={<Choice aria-label="Class" className="w-36" value={now ?? ""} onChange={(e) => setId(e.target.value)} choices={classChoices(classes.data)} />}><Load q={classes}>{() => (now ? <Marker classId={now} date={date} /> : <Notice>You have no class yet. The school office gives you one.</Notice>)}</Load></Card>
    <MonthRegister />
  </Page>;
}

function MyClasses() {
  const classes = useClasses();
  const [id, setId] = useState("");
  const now = id || classes.data?.[0]?.id;
  const list = useList<S["StudentRow"]>("school", now ? "/students" : null, { class_id: now, limit: 200 });
  return <Page title="My classes" sub="The children you teach"><Card title={<Choice aria-label="Class" className="w-36" value={now ?? ""} onChange={(e) => setId(e.target.value)} choices={classChoices(classes.data)} />}>
    {classes.data && !now ? <Notice>You have no class yet.</Notice> : <ListOf list={list} empty="No students in this class.">{(rows) => <Rows items={rows.map((r) => ({ title: `${r.rollNo ?? "–"}. ${r.name}`, sub: `${r.parentName} · ${r.parentPhone ?? "no phone"}`, right: r.attendancePercent === null ? "–" : `${r.attendancePercent}%`, href: `/teacher/classes/${r.id}` }))} />}</ListOf>}
  </Card>{now && <Card title="Timetable of the class"><WeekGrid key={now} by={{ class_id: now }} /></Card>}</Page>;
}

export const screens = { "": Today, attendance: Attendance, classes: MyClasses, leave: MyLeave };
export const details = { classes: ({ id }: { id: string }) => <StudentDetail id={id} panel="teacher" /> };
export const pages = { "attendance/leave": StudentLeavePage, "leave/history": () => <Page title="Leave history"><LeaveTable view="mine" /></Page> };
