"use client";

import { CalendarCheck, CheckCircle2, Circle, GraduationCap, UserCheck, Users } from "lucide-react";
import { Button, Card, Hero, Rows, Stack, Stat, Stats } from "@ai-gurukul/ui-components/ui";
import { Split } from "@ai-gurukul/ui-components/kit";
import { Load, useApi } from "@ai-gurukul/ui-components/live";
import type { S } from "@ai-gurukul/api-client/client";
import { day, today } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";

/** Home of the school admin and, with links to other pages, of the principal. */
export function SchoolHome({ principal }: { principal?: boolean }) {
  const q = useApi<S["SchoolHome"]>("school", "/dashboard/school");
  const { me } = useMe();
  return <Stack>
    <Hero eyebrow={day(today())} title={`Hello, ${me.name}`} subtitle={me.active?.schoolName} emoji="🏫" />
    <Load q={q}>{(h) => <>
      <Stats><Stat label="Students" value={h.students} note={`${h.classes} classes`} icon={GraduationCap} /><Stat label="Here today" value={h.attendance.present + h.attendance.late} note={h.attendance.schoolDay ? `${h.attendance.classesSaved} of ${h.attendance.classes.length} registers saved` : "No school today"} icon={CalendarCheck} /><Stat label="Staff here" value={h.staffPresent} note={`${h.staffMarked} of ${h.teachers + h.otherStaff} marked`} icon={UserCheck} /><Stat label="Waiting for approval" value={h.waitingApprovals} note={h.waitingApprovals ? (principal ? "You decide" : "The principal decides") : "Nothing waiting"} tone={h.waitingApprovals ? "warn" : undefined} icon={Users} /></Stats>
      <Split side={h.setup.some((s) => !s.done) ? <Card title="Finish setting up"><Rows items={h.setup.map((s) => ({ icon: s.done ? CheckCircle2 : Circle, title: s.label, right: s.done ? "Done" : "To do" }))} /></Card> : <Card title="Setup"><p className="text-sm">Your school is fully set up.</p></Card>}>
        <Card title="Attendance today" action={!principal && <Button size="sm" href="/school-admin/attendance">Open</Button>}>{h.attendance.classes.length ? <Rows items={h.attendance.classes.map((c) => ({ title: `Class ${c.classLabel}`, sub: c.saved ? `${c.absent} absent, ${c.late} late, ${c.leave} on leave` : "Register not marked yet", right: c.saved ? `${c.present + c.late} of ${c.students}` : "–" }))} /> : <p className="text-sm">Add classes and students first.</p>}</Card>
      </Split>
    </>}</Load>
  </Stack>;
}
