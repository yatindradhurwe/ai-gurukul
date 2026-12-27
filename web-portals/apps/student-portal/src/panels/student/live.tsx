"use client";

import { Card, Notice } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { useMe } from "@ai-gurukul/authentication/session";
import { ChildAttendance, ChildCards, ChildToday, WeekGrid } from "@ai-gurukul/ui-components/shared/erp-classes";

const mine = (title: string, sub: string, Body: (p: { id: string }) => React.ReactNode) => function Mine() {
  const { me } = useMe();
  return <Page title={title} sub={sub}>{me.studentId ? <Body id={me.studentId} /> : <Notice>Your school has not finished your record yet.</Notice>}</Page>;
};

export const screens = { school: mine("Attendance and today's classes", "What your school has saved", ({ id }) => <Split side={<ChildAttendance id={id} />}><ChildToday id={id} /></Split>) };
export const pages = {
  "school/timetable": mine("My timetable", "Your week", ({ id }) => <Card><WeekGrid by={{ student_id: id }} /></Card>),
  "school/report-card": mine("Report cards", "Your results", ({ id }) => <ChildCards id={id} />),
};
