"use client";

/** Classes, timetable and attendance: used by School Admin, Principal, Teacher, Student and Parent. */
import { useEffect, useState } from "react";
import { CalendarOff, Plus, Trash2, Wand2 } from "lucide-react";
import { Avatar, Badge, Button, Card, Choice, ConfirmButton, DataTable, DetailPage, Field, FormModal, Grid, Input, KV, Modal, Notice, Progress, Rows, Stack, Stat, Stats, Tabs, cn } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { Load, Status, useAct, useApi, useList } from "@ai-gurukul/ui-components/live";
import { core, download, school, type C, type S } from "@ai-gurukul/api-client/client";
import { addDays, clock, day, time, today } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";
import { CLASS_FORM, DAYS, classBody, classChoices, teacherChoices, useClasses, useTeachers } from "@ai-gurukul/ui-components/shared/erp-forms";
import { DateBox, LeaveTable, Marks } from "@ai-gurukul/ui-components/shared/erp-people";

type Klass = S["ClassOut"];

/* ------------------------------------------------------------------ Classes */
export function Classes() {
  const q = useClasses();
  const teachers = useTeachers();
  const edit = useMe().can("classes.edit");
  return (
    <Page title="Classes" sub="Sections, class teachers and subjects" actions={edit && <FormModal label="Add class" icon={Plus} title="Add a class" fields={CLASS_FORM(teachers)} submit="Add class" done="Class added" onSubmit={async (v) => { await school("/classes", { body: classBody(v) }); await q.reload(); }} />}>
      <Load q={q}>{(l) => l.length ? <Grid cols={3}>{l.map((c) => (
        <Card key={c.id} title={`Class ${c.label}`} subtitle={[c.stream, c.medium, c.room && `Room ${c.room}`].filter(Boolean).join(" · ")} action={<Button size="sm" href={`/school-admin/classes/${c.id}`}>Open</Button>}>
          <KV items={[["Students", `${c.students} of ${c.seats}`], ["Class teacher", c.classTeacher || "Nobody yet"], ["Here today", c.presentToday ?? "Not marked"]]} />
          <Progress className="mt-3" label="Seats filled" value={c.seats ? (100 * c.students) / c.seats : 0} />
          {c.missing.length > 0 && <div className="mt-3"><Notice tone="amber">Still needed: {c.missing.join(", ")}</Notice></div>}
        </Card>
      ))}</Grid> : <Card><p className="text-sm">No class yet. Add your first class with the button above.</p></Card>}</Load>
    </Page>
  );
}

export function ClassDetail({ id }: { id: string }) {
  const q = useApi<Klass>("school", `/classes/${id}`);
  const teachers = useTeachers();
  const edit = useMe().can("classes.edit");
  return <Load q={q}>{(c) => (
    <DetailPage back={{ href: "/school-admin/classes", label: "Classes" }} title={`Class ${c.label}`} subtitle={`Class teacher: ${c.classTeacher || "nobody yet"}`} avatar={<Avatar name={c.label} size={56} />}
      stats={[["Students", `${c.students} of ${c.seats}`], ["Here today", c.presentToday ?? "Not marked"], ["Room", c.room || "–"], ["Language", c.medium]]}
      actions={edit && <><FormModal variant="light" label="Change" title={`Change class ${c.label}`} fields={CLASS_FORM(teachers, c)} submit="Save" done="Class saved" onSubmit={async (v) => { q.set(await school(`/classes/${id}`, { method: "PATCH", body: classBody(v) })); }} />
        {c.students === 0 && <ConfirmButton variant="glass" label="Delete" danger title={`Delete class ${c.label}?`} text="This only works for a class that never had students. It cannot be undone." confirm="Delete" done="Class deleted" onConfirm={async () => { await school(`/classes/${id}`, { method: "DELETE" }); location.assign("/school-admin/classes"); }} />}</>}>
      <Tabs tabs={[{ id: "subjects", label: "Subjects and teachers", content: <Card><SubjectTable klass={c} /></Card> }, { id: "timetable", label: "Timetable", content: <Card><WeekGrid by={{ class_id: id }} /></Card> }, { id: "attendance", label: "Attendance", content: <MonthRegister classId={id} /> }]} />
    </DetailPage>
  )}</Load>;
}

type SubjectRow = { subject: string; teacherId: string | null; periodsPerWeek: number };
function SubjectTable({ klass }: { klass: Klass }) {
  const q = useApi<S["SubjectOut"][]>("school", `/classes/${klass.id}/subjects`);
  return <Load q={q}>{(l) => <SubjectForm key={l.map((x) => x.subject + x.teacherId).join()} klass={klass} saved={l} onSave={q.set} />}</Load>;
}
function SubjectForm({ klass, saved, onSave }: { klass: Klass; saved: S["SubjectOut"][]; onSave: (l: S["SubjectOut"][]) => void }) {
  const [rows, setRows] = useState<SubjectRow[]>(saved.map(({ subject, teacherId, periodsPerWeek }) => ({ subject, teacherId, periodsPerWeek })));
  const teachers = useTeachers();
  const edit = useMe().can("classes.edit");
  const { act, busy } = useAct();
  const put = (i: number, x: Partial<SubjectRow>) => setRows(rows.map((r, n) => (n === i ? { ...r, ...x } : r)));
  if (!edit) return <Rows items={saved.map((s) => ({ title: s.subject, sub: s.teacher || "No teacher yet", right: `${s.periodsPerWeek} a week` }))} />;
  return <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void act(async () => onSave(await school(`/classes/${klass.id}/subjects`, { method: "PUT", body: rows })), "Subjects saved"); }}>
    {rows.map((r, i) => <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_80px_40px] items-center gap-2">
      <Input aria-label="Subject" value={r.subject} required placeholder="Subject" onChange={(e) => put(i, { subject: e.target.value })} />
      <Choice aria-label="Teacher" value={r.teacherId ?? ""} onChange={(e) => put(i, { teacherId: e.target.value || null })} choices={teacherChoices(teachers)} />
      <Input aria-label="Periods a week" type="number" min={1} max={60} value={r.periodsPerWeek} onChange={(e) => put(i, { periodsPerWeek: Number(e.target.value) })} />
      <Button aria-label={`Remove ${r.subject}`} variant="ghost" icon={Trash2} onClick={() => setRows(rows.filter((_, n) => n !== i))} />
    </div>)}
    <div className="flex items-center justify-between"><Button icon={Plus} onClick={() => setRows([...rows, { subject: "", teacherId: null, periodsPerWeek: 5 }])}>Add subject</Button><span className="text-xs text-ink-600">{rows.reduce((a, r) => a + r.periodsPerWeek, 0)} periods a week</span><Button type="submit" variant="primary" disabled={busy}>Save subjects</Button></div>
  </form>;
}

export function AllSubjects() {
  const classes = useClasses();
  const [id, setId] = useState("");
  const c = classes.data?.find((x) => x.id === id) ?? classes.data?.[0];
  return <Page title="Subjects" sub="What each class learns, who teaches it and how often"><Card title={<Choice aria-label="Class" className="w-40" value={c?.id ?? ""} onChange={(e) => setId(e.target.value)} choices={classChoices(classes.data)} />}><Load q={classes}>{() => (c ? <SubjectTable key={c.id} klass={c} /> : <p className="text-sm">Add a class first.</p>)}</Load></Card></Page>;
}

/* ------------------------------------------------------------------ Timetable */
type By = { class_id?: string; teacher_id?: string; student_id?: string };
/** The week of one class, teacher or child. onPick makes the cells clickable. */
export function WeekGrid({ by, onPick, version = 0 }: { by: By; onPick?: (day: number, period: S["PeriodOut"], slot?: S["SlotOut"]) => void; version?: number }) {
  const [[k, v]] = Object.entries(by) as [string, string][];
  const periods = useApi<S["PeriodOut"][]>("school", "/periods");
  const slots = useApi<S["SlotOut"][]>("school", `/timetable?${k}=${v}`);
  const { reload } = slots;
  useEffect(() => { if (version) void reload(); }, [version, reload]);
  return <Load q={periods}>{(ps) => <Load q={slots}>{(ss) => {
    if (!ps.length) return <p className="text-sm text-ink-600">The school day has no periods yet.</p>;
    const days = DAYS.map((_, i) => i).filter((i) => i < 6 || ss.some((s) => s.day === i));
    return <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-separate border-spacing-1 text-xs">
      <thead><tr><th scope="col" className="w-24 text-left text-ink-500">Period</th>{days.map((d) => <th key={d} scope="col" className="py-1 text-ink-600">{DAYS[d]}</th>)}</tr></thead>
      <tbody>{ps.map((p) => <tr key={p.id}><th scope="row" className="text-left font-semibold text-ink-700">{p.label}<span className="block font-normal text-ink-500">{clock(p.startsAt)} to {clock(p.endsAt)}</span></th>
        {p.isBreak ? <td colSpan={days.length} className="rounded-lg bg-ink-50 text-center text-ink-500">Break</td> : days.map((d) => {
          const s = ss.find((x) => x.day === d && x.periodId === p.id);
          const body = s ? <><span className="block font-semibold text-ink-900">{s.subject}</span><span className="block text-ink-600">{k === "teacher_id" ? s.classLabel : s.teacher || "No teacher"}{s.room && `, ${s.room}`}</span></> : <span className="text-ink-400">{onPick ? "+" : "Free"}</span>;
          const cls = cn("h-12 w-full rounded-lg px-1.5 text-center", s ? "bg-brand-50" : "bg-ink-50/60");
          return <td key={d} className="p-0">{onPick ? <button type="button" aria-label={`${DAYS[d]} ${p.label}`} className={cn(cls, "hover:ring-2 hover:ring-brand-300")} onClick={() => onPick(d, p, s)}>{body}</button> : <div className={cn(cls, "flex flex-col justify-center")}>{body}</div>}</td>;
        })}</tr>)}</tbody>
    </table></div>;
  }}</Load>}</Load>;
}

export function Timetable() {
  const classes = useClasses();
  const teachers = useTeachers();
  const [who, setWho] = useState("");
  const [n, setN] = useState(0);
  const [cell, setCell] = useState<{ day: number; period: S["PeriodOut"]; slot?: S["SlotOut"] } | null>(null);
  const { can } = useMe();
  const edit = can("timetable.edit");
  const { act, busy } = useAct();
  const id = who || (classes.data?.[0] ? `class_id:${classes.data[0].id}` : "");
  const [k, v] = id.split(":");
  const subjects = useApi<S["SubjectOut"][]>("school", k === "class_id" ? `/classes/${v}/subjects` : null);
  const save = async (change: Partial<S["SlotIO"]> | null) => {
    if (!cell) return;
    const now = await school<S["SlotOut"][]>(`/timetable?class_id=${v}`);
    const keep = now.filter((s) => !(s.day === cell.day && s.periodId === cell.period.id)).map(({ day, periodId, subject, teacherId, room }) => ({ day, periodId, subject, teacherId, room }));
    const ok = await act(() => school("/timetable", { method: "PUT", body: { classId: v, slots: change ? [...keep, { day: cell.day, periodId: cell.period.id, ...change }] : keep } }), "Timetable saved");
    if (ok) { setCell(null); setN((x) => x + 1); }
  };
  return (
    <Page title="Timetable" sub={edit ? "Click a period to change it. Two classes can never share a teacher at the same time." : "The week of a class or a teacher"} actions={edit && <><Button icon={Wand2} href="/school-admin/timetable/builder">Build it for me</Button><Button href="/school-admin/timetable/covers">Today&apos;s covers</Button></>}>
      <Card title={<Choice aria-label="Class or teacher" className="w-60" value={id} onChange={(e) => setWho(e.target.value)} choices={[...(classes.data ?? []).map((c): [string, string] => [`class_id:${c.id}`, `Class ${c.label}`]), ...(teachers ?? []).map((t): [string, string] => [`teacher_id:${t.id}`, t.name])]} />}>
        {id ? <WeekGrid key={id} by={{ [k]: v }} version={n} onPick={edit && k === "class_id" ? (day, period, slot) => setCell({ day, period, slot }) : undefined} /> : <p className="text-sm">Add a class first.</p>}
      </Card>
      {edit && <PeriodsCard onSave={() => setN(n + 1)} />}
      <Modal open={!!cell} onClose={() => setCell(null)} title={cell && `${DAYS[cell.day]}, ${cell.period.label}`} footer={<>{cell?.slot && <Button variant="danger" disabled={busy} onClick={() => void save(null)}>Make it free</Button>}<Button type="submit" form="slot" variant="primary" disabled={busy}>Save</Button></>}>
        {cell && <form id="slot" className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const s = subjects.data?.find((x) => x.subject === f.get("subject")); void save({ subject: String(f.get("subject")), teacherId: s?.teacherId ?? null, room: String(f.get("room")) }); }}>
          <Field label="Subject and teacher" hint="Change the list under Classes, Subjects"><Choice name="subject" defaultValue={cell.slot?.subject} required choices={(subjects.data ?? []).map((s) => [s.subject, `${s.subject}, ${s.teacher || "no teacher"}`])} /></Field>
          <Field label="Room" hint="Empty means the class's own room"><Input name="room" defaultValue={cell.slot?.room} /></Field>
        </form>}
      </Modal>
    </Page>
  );
}

function PeriodsCard({ onSave }: { onSave: () => void }) {
  const q = useApi<S["PeriodOut"][]>("school", "/periods");
  const [draft, setDraft] = useState<S["PeriodIO"][] | null>(null);
  const { act, busy } = useAct();
  const rows = draft ?? q.data?.map(({ label, startsAt, endsAt, isBreak }) => ({ label, startsAt: startsAt.slice(0, 5), endsAt: endsAt.slice(0, 5), isBreak })) ?? [];
  const put = (i: number, x: Partial<S["PeriodIO"]>) => setDraft(rows.map((r, n) => (n === i ? { ...r, ...x } : r)));
  return <Card title="The school day" subtitle="Bell times for every class"><form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); if (await act(async () => q.set(await school("/periods", { method: "PUT", body: rows })), "Bell times saved")) { setDraft(null); onSave(); } }}>
    {rows.map((r, i) => <div key={i} className="grid grid-cols-[minmax(0,1fr)_132px_132px_80px_40px] items-center gap-2">
      <Input aria-label="Name" required value={r.label} onChange={(e) => put(i, { label: e.target.value })} /><Input aria-label="Starts" required type="time" value={r.startsAt} onChange={(e) => put(i, { startsAt: e.target.value })} /><Input aria-label="Ends" required type="time" value={r.endsAt} onChange={(e) => put(i, { endsAt: e.target.value })} />
      <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={r.isBreak ?? false} onChange={(e) => put(i, { isBreak: e.target.checked })} />Break</label><Button aria-label={`Remove ${r.label}`} variant="ghost" icon={Trash2} onClick={() => setDraft(rows.filter((_, n) => n !== i))} /></div>)}
    <div className="flex justify-between"><Button icon={Plus} onClick={() => setDraft([...rows, { label: `Period ${rows.filter((r) => !r.isBreak).length + 1}`, startsAt: rows.at(-1)?.endsAt ?? "08:00", endsAt: rows.at(-1)?.endsAt ?? "08:45", isBreak: false }])}>Add</Button>{draft && <Button type="submit" variant="primary" disabled={busy}>Save bell times</Button>}</div>
  </form></Card>;
}

export function TimetableBuilder() {
  const [job, setJob] = useState<S["JobOut"] | null>(null);
  const [applied, setApplied] = useState(false);
  const { act, busy } = useAct();
  const id = job?.id, running = job && !["done", "failed"].includes(job.status);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void school<S["JobOut"]>(`/jobs/${id}`).then(setJob).catch(() => {}), 2000);
    return () => clearInterval(t);
  }, [running, id]);
  return <Page title="Build the timetable" sub="Makes a full week for every class from the subjects, teachers and bell times">
    <Card title="Automatic builder">
      <Notice>No teacher is put in two places at once, and each subject gets the number of periods you set. Nothing changes until you use the result.</Notice>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="primary" icon={Wand2} disabled={busy || !!running} onClick={() => { setApplied(false); void act(async () => setJob(await school("/timetable/build", { method: "POST" }))); }}>{running ? "Working on it…" : job ? "Build again" : "Build the timetable"}</Button>
        {running && <span className="text-sm text-ink-600" aria-live="polite">This takes up to two minutes for a big school.</span>}
      </div>
      {job?.status === "failed" && <div className="mt-4"><Notice tone="red">{job.error}</Notice></div>}
      {job?.status === "done" && <div className="mt-4 space-y-3"><Notice tone="green">Ready: {((job.result as { slots?: unknown[] } | null)?.slots ?? []).length} periods placed.</Notice>
        {applied ? <Button href="/school-admin/timetable">See the timetable</Button> : <ConfirmButton variant="primary" label="Use this timetable" title="Replace the timetable?" text="The current timetable of every class is replaced." confirm="Replace" done="New timetable is in use" onConfirm={async () => { await school(`/timetable/build/${job.id}/apply`, { method: "POST" }); setApplied(true); }} />}</div>}
    </Card>
  </Page>;
}

export function Covers() {
  const [date, setDate] = useState(today());
  const q = useApi<S["AbsenceOut"][]>("school", `/timetable/absences?day=${date}`);
  const done = useApi<S["CoverOut"][]>("school", `/timetable/covers?since=${date}&until=${date}`);
  const teachers = useTeachers();
  const edit = useMe().can("timetable.edit");
  const { act, busy } = useAct();
  const reload = () => Promise.all([q.reload(), done.reload()]);
  return <Page title="Covers" sub="Who takes the classes of an absent teacher" actions={<><DateBox value={date} onChange={setDate} max="" />{edit && <FormModal label="Teacher is absent" icon={CalendarOff} title="Mark a teacher absent" submit="Mark absent" done="Marked absent" fields={[{ label: "Teacher", name: "staffId", choices: (teachers ?? []).map((t) => [t.id, t.name]), full: true }, { label: "Reason", name: "reason", full: true }]} onSubmit={async (v) => { await school("/timetable/absences", { body: { ...v, date } }); await reload(); }} />}</>}>
    <Load q={q}>{(l) => l.length ? <>{l.map((a) => (
      <Card key={a.staffId} title={`${a.name} is absent`} subtitle={a.reason} action={edit && <ConfirmButton size="sm" label="Not absent" title={`${a.name} is here?`} text="The covers made for these periods are removed." confirm="Yes, here" done="Changed back" onConfirm={async () => { await school(`/timetable/absences/${a.staffId}/${date}`, { method: "DELETE" }); await reload(); }} />}>
        {a.periods.length === 0 && <p className="text-sm">No periods on this day.</p>}
        <form className="space-y-2" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const covers = a.periods.map((p) => ({ p, x: String(f.get(p.classId + p.periodId) ?? "") })).filter((c) => c.x).map(({ p, x }) => ({ classId: p.classId, periodId: p.periodId, subject: p.subject, kind: x === "library" || x === "cancelled" ? x : "cover", teacherId: x === "library" || x === "cancelled" ? null : x }));
          void act(async () => { await school("/timetable/covers", { body: { date, covers } }); await reload(); }, "Covers saved");
        }}>
          {a.periods.map((p) => <div key={p.classId + p.periodId} className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 py-2 text-sm">
            <span><b>{clock(p.startsAt)}</b> {p.period}, class {p.classLabel}, {p.subject}</span>
            {p.coveredBy ? <Badge tone="green">{p.coveredBy}</Badge> : edit ? <Choice aria-label={`Cover for ${p.period}`} name={p.classId + p.periodId} className="w-72" defaultValue={p.suggestions[0]?.staffId ?? ""} choices={[["", "Decide later"], ...p.suggestions.map((s): [string, string] => [s.staffId, `${s.name}${s.sameSubject ? ", same subject" : ""}, ${s.coversLast7Days} covers this week`]), ["library", "Library period"], ["cancelled", "No class"]]} /> : <Badge tone="amber">Not covered</Badge>}
          </div>)}
          {edit && a.periods.some((p) => !p.coveredBy) && <Button type="submit" variant="primary" disabled={busy}>Save covers</Button>}
        </form>
      </Card>
    ))}</> : <Card><p className="text-sm">No teacher is marked absent on {day(date)}.</p></Card>}</Load>
    {!!done.data?.length && <Card title="Covers of the day"><DataTable rows={done.data} columns={[{ key: "period", label: "Period" }, { key: "classLabel", label: "Class" }, { key: "subject", label: "Subject" }, { key: "absentTeacher", label: "Absent" }, { key: "teacher", label: "Taken by", render: (r) => r.teacher || (r.kind === "library" ? "Library" : "No class") }]} /></Card>}
  </Page>;
}

/** Today's periods of a class, teacher or child, with covers already applied. */
export function DayList({ d }: { d: S["DayOut"] }) {
  if (!d.schoolDay) return <p className="text-sm text-ink-600">No school today.</p>;
  return <>{d.shortDayMinutes && <Notice tone="amber">Short day: periods are {d.shortDayMinutes} minutes.</Notice>}<Rows items={d.periods.map((p) => ({ title: p.isBreak ? p.label : p.change === "cancelled" ? "No class" : p.change === "library" ? "Library" : p.subject || "Free", sub: `${clock(p.startsAt)} to ${clock(p.endsAt)}${p.classLabel ? ` · ${p.classLabel}` : ""}${p.teacher ? ` · ${p.teacher}` : ""}`, right: p.change && <Badge tone="amber">Changed today</Badge> }))} /></>;
}

/* ------------------------------------------------------------------ Attendance */
export function AttendanceDay({ markHref }: { markHref?: string }) {
  const [date, setDate] = useState(today());
  const q = useApi<S["Day"]>("school", `/attendance/day?day=${date}`);
  const unclear = useApi<S["Unclear"][]>("school", "/attendance/review");
  const [open, setOpen] = useState<string | null>(null);
  const manage = useMe().can("attendance.manage");
  return <Page title="Attendance" sub="Every class, one day" actions={<DateBox value={date} onChange={setDate} />}>
    <Load q={q}>{(d) => <>
      {!d.schoolDay && <Notice tone="amber">{day(d.date)} is not a school day.</Notice>}
      <Stats><Stat label="Present" value={d.present + d.late} note={`of ${d.students} students`} /><Stat label="Absent" value={d.absent} /><Stat label="Late" value={d.late} /><Stat label="Registers saved" value={`${d.classesSaved} of ${d.classes.length}`} tone={d.classesSaved < d.classes.length ? "warn" : "up"} note={d.classesSaved < d.classes.length ? "Some are missing" : "All done"} /></Stats>
      <Card title="Classes"><DataTable pageSize={60} rows={d.classes} empty="No class yet" columns={[
        { key: "classLabel", label: "Class" }, { key: "present", label: "Present", align: "right" }, { key: "absent", label: "Absent", align: "right" }, { key: "late", label: "Late", align: "right" }, { key: "leave", label: "Leave", align: "right" },
        { key: "saved", label: "Register", render: (r) => (r.saved ? <span>Saved by {r.savedByName}<span className="block text-xs text-ink-500">{time(r.savedAt)}</span></span> : <Badge tone="amber">Not marked</Badge>) },
        { key: "classId", label: "", align: "right", render: (r) => manage && d.schoolDay && r.students > 0 && <Button size="sm" onClick={() => setOpen(r.classId)}>{r.saved ? "Correct" : "Mark"}</Button> },
      ]} /></Card>
      {open && <Card title={`Class ${d.classes.find((c) => c.classId === open)?.classLabel}`} action={<Button size="sm" onClick={() => setOpen(null)}>Close</Button>}><Marker classId={open} date={date} onSaved={q.reload} /></Card>}
    </>}</Load>
    {!!unclear.data?.length && <Card title="The camera was not sure" subtitle="A person decides, never the camera"><Rows items={unclear.data.map((u) => ({ title: u.name, sub: `Class ${u.classLabel} · ${day(u.date)}`, right: `${u.cameraConfidence ?? 0}% sure` }))} />{markHref && <Button className="mt-3" href={markHref}>Open the register</Button>}</Card>}
  </Page>;
}

/** Marks one class. Everyone starts as present or on approved leave, so the teacher only taps the exceptions. */
export function Marker({ classId, date, onSaved }: { classId: string; date: string; onSaved?: () => void }) {
  const [s, setS] = useState<S["app__erp__attendance__SessionOut"] | null>(null);
  const [error, setError] = useState("");
  const { act, busy } = useAct();
  useEffect(() => {
    let on = true;
    setS(null); setError("");
    school<S["app__erp__attendance__SessionOut"]>("/attendance/sessions", { body: { classId, date } }).then((x) => on && setS({ ...x, records: x.records.map((r) => (r.status !== "unmarked" ? r : { ...r, status: "present" })) }), (e: Error) => on && setError(e.message));
    return () => { on = false; };
  }, [classId, date]);
  if (error) return <Notice tone="amber">{error}</Notice>;
  if (!s) return <p aria-busy="true" className="text-sm">Opening the register…</p>;
  const count = (k: string) => s.records.filter((r) => r.status === k).length;
  return <Stack>
    <p className="text-sm text-ink-600" aria-live="polite">{count("present")} present, {count("absent")} absent, {count("late")} late, {count("leave")} on leave{s.savedByName ? `. Saved by ${s.savedByName}.` : ". Not saved yet."}</p>
    <Rows items={s.records.map((r) => ({ title: `${r.rollNo ?? "–"}. ${r.name}`, sub: r.cameraStatus ? `Camera: ${r.cameraStatus}, ${r.cameraConfidence}% sure` : r.note || undefined, right: <Marks name={r.name} value={r.status} onChange={(status) => setS({ ...s, records: s.records.map((x) => (x.studentId === r.studentId ? { ...x, status } : x)) })} /> }))} />
    <div className="sticky bottom-20 flex justify-end lg:bottom-2"><Button variant="primary" size="lg" disabled={busy || !s.records.length} onClick={() => void act(async () => { setS(await school(`/attendance/sessions/${s.id}/records`, { method: "PUT", body: { records: s.records.map(({ studentId, status, note }) => ({ studentId, status, note })) } })); onSaved?.(); }, "Attendance saved")}>{busy ? "Saving…" : "Save attendance"}</Button></div>
  </Stack>;
}

/** Letters the service sends for a month: P, A, L (late) and V (leave). */
const LETTER: Record<string, string> = { P: "text-emerald-700", A: "font-bold text-rose-700", L: "text-amber-700", V: "text-ink-500" };
export function MonthRegister({ classId }: { classId?: string }) {
  const classes = useClasses();
  const [picked, setPicked] = useState("");
  const [month, setMonth] = useState(today().slice(0, 7));
  const id = classId ?? (picked || classes.data?.[0]?.id);
  const q = useApi<S["Month"]>("school", id ? `/attendance/month?class_id=${id}&month=${month}` : null);
  return <Card title="Month register" action={<div className="flex gap-2">{!classId && <Choice aria-label="Class" className="h-9 w-28" value={id ?? ""} onChange={(e) => setPicked(e.target.value)} choices={classChoices(classes.data)} />}<Input aria-label="Month" type="month" className="h-9 w-40" value={month} max={today().slice(0, 7)} onChange={(e) => e.target.value && setMonth(e.target.value)} /></div>}>
    {id ? <Load q={q}>{(m) => {
      const days = [...new Set(m.rows.flatMap((r) => Object.keys(r.days)))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      return days.length ? <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th scope="col" className="sticky left-0 bg-white py-1 text-left">Student</th>{days.map((d) => <th key={d} scope="col" className="px-1.5 text-ink-500">{d}</th>)}<th scope="col" className="px-2 text-right">%</th></tr></thead>
        <tbody>{m.rows.map((r) => <tr key={r.studentId} className="border-t border-ink-100"><th scope="row" className="sticky left-0 whitespace-nowrap bg-white py-1.5 pr-3 text-left font-medium">{r.rollNo}. {r.name}</th>{days.map((d) => { const x = (r.days as Record<string, string>)[d] ?? ""; return <td key={d} className={cn("px-1.5 text-center", LETTER[x])}>{x}</td>; })}<td className="px-2 text-right font-semibold">{r.percent ?? "–"}</td></tr>)}</tbody></table></div> : <p className="text-sm text-ink-600">No register saved in this month.</p>;
    }}</Load> : <p className="text-sm">Add a class first.</p>}
  </Card>;
}
export const RegisterPage = () => <Page title="Month register" sub="P present, A absent, L late, V on leave"><MonthRegister /></Page>;
export const StudentLeavePage = () => <Page title="Leave" sub="Student leave asked for by parents"><LeaveTable view="students" /></Page>;

/** A child's own attendance, for the student and the parent. */
export function ChildAttendance({ id }: { id: string }) {
  const q = useApi<S["MyAttendance"]>("school", `/attendance/students/${id}`);
  return <Load q={q}>{(a) => <Card title="Attendance" subtitle="Last 90 days"><p className="font-display text-3xl font-bold">{a.percent === null ? "–" : `${a.percent}%`}</p><Progress className="my-3" value={a.percent ?? 0} label="Attendance" /><Rows items={a.days.slice(-10).reverse().map((d) => ({ title: day(d.date), right: <Status value={d.status} /> }))} />{!a.days.length && <p className="text-sm text-ink-600">No register saved yet.</p>}</Card>}</Load>;
}
export function ChildToday({ id }: { id: string }) {
  const q = useApi<S["DayOut"]>("school", `/timetable/day?day=${today()}&student_id=${id}`);
  return <Card title="Today" subtitle={day(today())}><Load q={q}>{(d) => <DayList d={d} />}</Load></Card>;
}
export function ChildCards({ id }: { id: string }) {
  const list = useList<S["CardOut"]>("school", "/report-cards", { student_id: id });
  if (list.error) return <Notice tone="red">{list.error}</Notice>;
  return list.items.length ? <Stack>{list.items.map((c) => <CardView key={c.id} c={c} />)}</Stack> : <Card><p className="text-sm text-ink-600">{list.loading ? "Loading…" : "No report card yet."}</p></Card>;
}
function CardView({ c }: { c: S["CardOut"] }) {
  const { act } = useAct();
  return <Card title={`${c.term}, ${c.academicYear}`} subtitle={`Class ${c.classLabel} · ${c.percent}%`} action={<Button size="sm" onClick={() => void act(() => download("school", `/report-cards/${c.id}.pdf`, "report-card.pdf"))}>PDF</Button>}><DataTable rows={c.subjects} pageSize={20} columns={[{ key: "name", label: "Subject" }, { key: "marks", label: "Marks", align: "right", render: (s) => s.marks ?? "–" }, { key: "max", label: "Out of", align: "right" }]} />{c.remarks && <p className="mt-3 text-sm">{c.remarks}</p>}</Card>;
}

export function Holidays() {
  const { me, can } = useMe();
  const path = `/schools/${me.active!.schoolId}/settings`;
  const q = useApi<C["SettingsIO"]>("core", path);
  const edit = can("school.settings");
  const put = async (holidays: { name: string; startsOn: string; endsOn: string }[]) => { q.set(await core(path, { method: "PUT", body: { ...q.data!, holidays } })); };
  const { act } = useAct();
  return <Page title="Holidays and short days" sub="No register and no absence message on these days" actions={edit && q.data && <><FormModal label="Short day" variant="secondary" title="Short day" subtitle="Every period gets shorter on this day" submit="Save" done="Short day saved" fields={[{ label: "Day", name: "date", type: "date", defaultValue: addDays(today(), 1), required: true }, { label: "Minutes for each period", name: "periodMinutes", type: "number", defaultValue: "30", required: true }, { label: "Reason", name: "reason", full: true }]} onSubmit={(v) => school("/timetable/short-day", { method: "PUT", body: { ...v, periodMinutes: Number(v.periodMinutes) } })} />
    <FormModal label="Add holiday" icon={Plus} title="Add a holiday" submit="Add" done="Holiday added" fields={[{ label: "Name", name: "name", required: true, full: true }, { label: "From", name: "startsOn", type: "date", required: true }, { label: "To", name: "endsOn", type: "date", required: true }]} onSubmit={(v) => put([...(q.data!.holidays ?? []), v as { name: string; startsOn: string; endsOn: string }])} /></>}>
    <Split side={<Card title="School week"><Load q={q}>{(s) => <p className="text-sm">{s.workingDays.map((d) => DAYS[d]).join(", ")}</p>}</Load></Card>}>
      <Card><Load q={q}>{(s) => <Rows items={(s.holidays ?? []).map((h, i) => ({ title: h.name, sub: h.startsOn === h.endsOn ? day(h.startsOn) : `${day(h.startsOn)} to ${day(h.endsOn)}`, right: edit && <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Remove ${h.name}`} onClick={() => void act(() => put(s.holidays!.filter((_, n) => n !== i)), "Holiday removed")} /> }))} />}</Load>{q.data && !q.data.holidays?.length && <p className="text-sm">No holiday added yet.</p>}</Card>
    </Split>
  </Page>;
}
