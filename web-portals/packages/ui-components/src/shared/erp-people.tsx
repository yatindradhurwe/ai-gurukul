"use client";

/** Students, staff and leave: used by School Admin, Principal, Teacher and Counsellor. */
import { useState } from "react";
import { FileDown, Plus, Printer, Upload } from "lucide-react";
import { Avatar, Badge, Button, Card, Choice, ConfirmButton, DataTable, DetailPage, Field, FormModal, GlassBadge, Grid, KV, Notice, Rows, SearchBox, Segmented, Stack, Stat, Stats, Tabs, useToast } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { ListOf, Load, Status, useAct, useApi, useDebounced, useList } from "@ai-gurukul/ui-components/live";
import { download, filled, school, type S } from "@ai-gurukul/api-client/client";
import { day, label, num, rupees, time, today } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";
import { ImportFlow } from "@ai-gurukul/ui-components/shared/import";
import { LEAVE_TYPES, STAFF_ROLES, STUDENT_FORM, academicYear, addStudent, classChoices, useClasses } from "@ai-gurukul/ui-components/shared/erp-forms";

const pct = (n: number | null) => (n === null ? "–" : `${n}%`);

/* ------------------------------------------------------------------ Students */
export function Students({ panel }: { panel: string }) {
  const [text, setText] = useState("");
  const [klass, setKlass] = useState("");
  const [status, setStatus] = useState("active");
  const [picked, setPicked] = useState<string[]>([]);
  const classes = useClasses();
  const list = useList<S["StudentRow"]>("school", "/students", { q: useDebounced(text), class_id: klass, status });
  const sum = useApi<S["Summary"]>("school", "/students/summary");
  const { can } = useMe();
  const edit = can("students.edit");
  const { act, busy } = useAct();
  const slips = (ids: string[]) => act(() => download("school", "/students/slips.pdf", "sign-in-slips.pdf", { body: { studentIds: ids } }), "Slips are ready to print").then(() => setPicked([]));
  return (
    <Page title="Students" sub="Records, sign-in slips and class changes" actions={edit && <>
      <Button icon={Upload} href={`/${panel}/students/import`}>Import</Button>
      <FormModal wide label="Add student" icon={Plus} title="Add a student" fields={STUDENT_FORM(classChoices(classes.data, "No class yet"))} submit="Add student" done="Student added" onSubmit={async (v) => { await addStudent(v); await Promise.all([list.reload(), sum.reload()]); }} />
    </>}>
      {sum.data && <Stats><Stat label="Students" value={num(sum.data.students)} /><Stat label="Signed in at least once" value={num(sum.data.signedIn)} note={`${sum.data.neverSignedIn} never`} /><Stat label="Parents on the app" value={num(sum.data.parentsOnApp)} /><Stat label="Parent phone missing" value={sum.data.parentPhoneMissing} tone={sum.data.parentPhoneMissing ? "warn" : undefined} note={sum.data.parentPhoneMissing ? "Add them" : "None"} /></Stats>}
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <SearchBox value={text} onChange={setText} placeholder="Search name, number or parent" className="w-full sm:w-72" />
          <Choice aria-label="Class" className="w-36" value={klass} onChange={(e) => { setKlass(e.target.value); setPicked([]); }} choices={classChoices(classes.data, "All classes")} />
          <Segmented label="Status" options={["Studying", "Left"]} value={status === "active" ? "Studying" : "Left"} onChange={(v) => { setStatus(v === "Left" ? "left" : "active"); setPicked([]); }} />
          {edit && status === "active" && <ConfirmButton size="sm" icon={Printer} label={picked.length ? `Slips for ${picked.length}` : "Slips for this list"} title="Print sign-in slips?" text="Each slip has a new password. Older slips of these students stop working." confirm="Make slips" done="Slips are being made" onConfirm={async () => { await slips(picked.length ? picked : list.items.map((x) => x.id)); }} />}
        </div>
        <ListOf list={list} empty="No student matches.">{(rows) => (
          <DataTable pageSize={rows.length} rowHref={(r) => `/${panel}/students/${r.id}`} rows={rows} columns={[
            ...(edit ? [{ key: "id", label: "", render: (r: S["StudentRow"]) => <input type="checkbox" aria-label={`Pick ${r.name}`} className="h-4 w-4 accent-brand-600" checked={picked.includes(r.id)} onClick={(e) => e.stopPropagation()} onChange={(e) => setPicked(e.target.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} /> }] : []),
            { key: "name", label: "Student", render: (r) => <div><p className="font-medium text-ink-900">{r.name}</p><p className="text-xs text-ink-500">{r.admissionNo}</p></div> },
            { key: "classLabel", label: "Class", render: (r) => r.classLabel || "–" }, { key: "rollNo", label: "Roll", align: "right" },
            { key: "parentName", label: "Parent", render: (r) => <div><p>{r.parentName}</p><p className="text-xs text-ink-500">{r.parentPhone ?? "No phone"}</p></div> },
            { key: "attendancePercent", label: "Attendance", align: "right", render: (r) => pct(r.attendancePercent) },
            { key: "parentOnApp", label: "Parent app", render: (r) => <Badge tone={r.parentOnApp ? "green" : "gray"}>{r.parentOnApp ? "Yes" : "Not yet"}</Badge> },
          ]} />
        )}</ListOf>
        {busy && <p className="mt-2 text-xs text-ink-600">Making the PDF…</p>}
      </Card>
    </Page>
  );
}

export function StudentDetail({ id, panel }: { id: string; panel: string }) {
  const q = useApi<S["StudentOut"]>("school", `/students/${id}`);
  const { can } = useMe();
  const att = useApi<S["MyAttendance"]>("school", can("attendance.view") ? `/attendance/students/${id}` : null);
  const cards = useList<S["CardOut"]>("school", can("reportcards.view") ? "/report-cards" : null, { student_id: id });
  const classes = useClasses();
  const { act } = useAct();
  const edit = can("students.edit");
  const patch = async (body: S["StudentPatch"]) => q.set(await school(`/students/${id}`, { method: "PATCH", body }));
  return <Load q={q}>{(s) => (
    <DetailPage back={{ href: `/${panel}/students`, label: "Students" }} title={s.name} subtitle={`${s.admissionNo} · Class ${s.classLabel || "not set"}${s.rollNo ? ` · Roll ${s.rollNo}` : ""}`} avatar={<Avatar name={s.name} size={56} />} badges={<GlassBadge>{s.status === "active" ? "Studying" : `Left ${day(s.leftOn)}`}</GlassBadge>}
      stats={[["Attendance", pct(s.attendancePercent)], ["Last sign-in", time(s.lastSignInAt)], ["Parent app", s.parentOnApp ? "Yes" : "Not yet"], ["Joined", day(s.joinedOn)]]}
      actions={edit && s.status === "active" && <>
        <Button variant="glass" icon={Printer} onClick={() => void act(() => download("school", "/students/slips.pdf", `slip-${s.name}.pdf`, { body: { studentIds: [id] } }), "New slip made. The old one stopped working.")}>Sign-in slip</Button>
        <FormModal variant="light" label="Change details" title="Change details" submit="Save" done="Student saved" fields={[{ label: "Name", name: "name", defaultValue: s.name, required: true, full: true }, { label: "Class", name: "classId", choices: classChoices(classes.data, "No class"), defaultValue: s.classId ?? "" }, { label: "Roll number", name: "rollNo", type: "number", defaultValue: String(s.rollNo ?? "") }, { label: "Date of birth", name: "dob", type: "date", defaultValue: s.dob }, { label: "Bus route", name: "busRoute", defaultValue: s.busRoute }, { label: "Address", name: "address", type: "textarea", defaultValue: s.address }]}
          onSubmit={(v) => { const moved = (v.classId || null) !== s.classId; return patch({ name: v.name, dob: v.dob, busRoute: v.busRoute, address: v.address, ...(moved && { classId: v.classId || null }), ...((!moved || v.rollNo !== String(s.rollNo ?? "")) && { rollNo: v.rollNo ? Number(v.rollNo) : null }) }); }} />
      </>}>
      <Split side={<>
        <Card title="Attendance" subtitle="Last 90 days">{att.data ? <><p className="font-display text-2xl font-bold">{pct(att.data.percent)}</p><Rows items={att.data.days.filter((d) => d.status !== "present").slice(-8).reverse().map((d) => ({ title: day(d.date), right: <Status value={d.status} /> }))} /></> : att.error ? <p className="text-sm">{att.error}</p> : <p className="text-sm text-ink-600">Not shown for your role.</p>}</Card>
        <Card title="Classes so far"><Rows items={s.history.map((h) => ({ title: h.academicYear, right: h.classLabel }))} /></Card>
      </>}>
        <Card title="Family" action={edit && <FormModal label="Add contact" size="sm" variant="secondary" title="Add a contact" subtitle="They can sign in as a parent with this phone" submit="Add" done="Contact added" fields={[{ label: "Name", name: "name", required: true }, { label: "Relation", name: "relation", type: "select", options: ["Mother", "Father", "Guardian"] }, { label: "Phone", name: "phone", type: "tel", required: true }, { label: "Email", name: "email", type: "email" }]} onSubmit={(v) => patch({ contacts: [...s.contacts, { ...filled(v), reminders: true } as S["ContactIO"]] })} />}>
          <Rows items={s.contacts.map((c, i) => ({ title: `${c.name} (${c.relation})`, sub: [c.phone, c.email].filter(Boolean).join(" · "), right: edit && s.contacts.length > 1 && <ConfirmButton size="sm" label="Remove" danger title={`Remove ${c.name}?`} text="They can no longer see this child in the app." confirm="Remove" done="Contact removed" onConfirm={() => patch({ contacts: s.contacts.filter((_, n) => n !== i) })} /> }))} />
        </Card>
        <Card title="Details"><KV items={[["Date of birth", day(s.dob)], ["Gender", s.gender], ["Address", s.address || "–"], ["Bus route", s.busRoute || "–"]]} /></Card>
        <Card title="Report cards">{cards.items.length ? <Rows items={cards.items.map((c) => ({ title: `${c.term}, ${c.academicYear}`, sub: `${c.percent}%${c.published ? "" : " · not shown to parents yet"}`, right: <Button size="sm" icon={FileDown} onClick={() => void act(() => download("school", `/report-cards/${c.id}.pdf`, `report-card-${s.name}.pdf`))}>PDF</Button> }))} /> : <p className="text-sm text-ink-600">None yet.</p>}</Card>
        {can("certificates.manage") && s.status === "active" && <Card title="Leaving the school?" subtitle="The principal approves the transfer certificate first">
          <FormModal label="Ask for a transfer certificate" variant="secondary" title="Transfer certificate" submit="Send to the principal" done="Sent for approval" fields={[{ label: "Reason", name: "reason", required: true, full: true }, { label: "Conduct", name: "conduct", defaultValue: "Good" }, { label: "All dues paid?", name: "dues", choices: [["yes", "Yes"], ["no", "No"]] }]} onSubmit={(v) => school("/certificates/transfer", { body: { studentId: id, reason: v.reason, conduct: v.conduct, duesClear: v.dues === "yes" } })} />
        </Card>}
      </Split>
    </DetailPage>
  )}</Load>;
}

export const ImportStudents = () => <Page title="Import students" sub="Add many students from one Excel file"><ImportFlow service="school" base="/students/imports" what="students" note="One row for each child. The class must already exist." back="/school-admin/students" /></Page>;

export function Promote() {
  const classes = useClasses();
  const [from, setFrom] = useState("");
  const list = useList<S["StudentRow"]>("school", from ? "/students" : null, { class_id: from, limit: 200 });
  const [stay, setStay] = useState<string[]>([]);
  const [to, setTo] = useState("");
  const [year, setYear] = useState(academicYear(1));
  const { toast } = useToast();
  return <Page title="Move students to the next class" sub="Do this once a year. Untick the children who stay in the same class.">
    <Card><div className="grid gap-3 sm:grid-cols-3">
      <Field label="From class"><Choice value={from} onChange={(e) => { setFrom(e.target.value); setStay([]); }} choices={classChoices(classes.data, "Choose")} /></Field>
      <Field label="To class"><Choice value={to} onChange={(e) => setTo(e.target.value)} choices={classChoices(classes.data?.filter((c) => c.id !== from), "Choose")} /></Field>
      <Field label="New school year"><Choice value={year} onChange={(e) => setYear(e.target.value)} choices={[academicYear(), academicYear(1)].map((y) => [y, y])} /></Field>
    </div></Card>
    {from && <Card title="Students" action={<ConfirmButton variant="primary" label={`Move ${list.items.length - stay.length}`} title="Move these students?" text={`${list.items.length - stay.length} students move and ${stay.length} stay in the same class.`} confirm="Move" done="Finished"
      onConfirm={async () => { if (!to) throw new Error("Choose the class they move to."); const r = await school<S["PromoteOut"]>("/students/promote", { body: { fromClassId: from, toClassId: to, academicYear: year, stayBackIds: stay } }); await list.reload(); setStay([]); toast(`${r.promoted} moved, ${r.stayed} stayed${r.skipped ? `, ${r.skipped} skipped because they were already moved` : ""}`); }} />}>
      <ListOf list={list} empty="This class has no students.">{(rows) => <ul className="grid gap-x-6 sm:grid-cols-2">{rows.map((r) => <li key={r.id}><label className="flex items-center gap-2 py-1.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={!stay.includes(r.id)} onChange={(e) => setStay(e.target.checked ? stay.filter((x) => x !== r.id) : [...stay, r.id])} />{r.rollNo}. {r.name}</label></li>)}</ul>}</ListOf>
    </Card>}
  </Page>;
}

export function Certificates() {
  const list = useList<S["TcOut"]>("school", "/certificates/transfer");
  const { act } = useAct();
  return <Card title="Transfer certificates" subtitle="Ask for one on the student's page"><ListOf list={list} empty="No certificate asked for.">{(rows) => <DataTable rows={rows} columns={[
    { key: "student", label: "Student" }, { key: "classLabel", label: "Class" }, { key: "reason", label: "Reason" }, { key: "duesClear", label: "Dues", render: (r) => (r.duesClear ? "Paid" : "Not paid") }, { key: "status", label: "Status", render: (r) => <Status value={r.status} /> },
    { key: "id", label: "", align: "right", render: (r) => r.status === "approved" ? <ConfirmButton size="sm" variant="primary" label="Issue" title={`Issue the certificate for ${r.student}?`} text="The student leaves the school list today and can no longer sign in." confirm="Issue" done="Certificate issued" onConfirm={async () => { await school(`/certificates/transfer/${r.id}/issue`, { method: "POST" }); await list.reload(); }} />
      : r.status === "issued" && <Button size="sm" icon={FileDown} onClick={() => void act(() => download("school", `/certificates/transfer/${r.id}.pdf`, `tc-${r.number}.pdf`))}>PDF</Button> },
  ]} />}</ListOf></Card>;
}

/* ------------------------------------------------------------------ Staff */
export function Staff() {
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const [left, setLeft] = useState("Working");
  const list = useList<S["StaffOut"]>("school", "/staff", { q: useDebounced(text), role, left: left === "Left" });
  const edit = useMe().can("staff.edit");
  return (
    <Page title="Staff" sub="Teachers and everyone else who works here" actions={edit && <FormModal wide label="Add staff" icon={Plus} title="Add a staff member" subtitle="Teachers and office staff can sign in with this phone at once" submit="Add" done="Staff member added" fields={[
      { label: "Name", name: "name", required: true, full: true }, { label: "Job", name: "role", type: "select", options: STAFF_ROLES }, { label: "Subjects", name: "subjects", placeholder: "Maths, Science", hint: "With commas between them" },
      { label: "Phone", name: "phone", type: "tel", required: true }, { label: "Email", name: "email", type: "email" }, { label: "Qualification", name: "qualification", placeholder: "M.Sc., B.Ed." }, { label: "Joined on", name: "joinedOn", type: "date", defaultValue: today(), required: true }]}
      onSubmit={async (v) => { const { subjects, ...rest } = filled(v); await school("/staff", { body: { ...rest, subjects: split(subjects) } }); await list.reload(); }} />}>
      <Tabs tabs={[
        { id: "people", label: "People", content: <Card>
          <div className="mb-3 flex flex-wrap gap-2.5"><SearchBox value={text} onChange={setText} placeholder="Search a name" className="w-full sm:w-72" /><Choice aria-label="Job" className="w-44" value={role} onChange={(e) => setRole(e.target.value)} choices={[["", "All jobs"], ...STAFF_ROLES.map((r): [string, string] => [r, r])]} /><Segmented label="Status" options={["Working", "Left"]} value={left} onChange={setLeft} /></div>
          <ListOf list={list} empty="Nobody matches.">{(rows) => <DataTable pageSize={rows.length} rowHref={(r) => `/school-admin/staff/${r.id}`} rows={rows} columns={[
            { key: "name", label: "Name", render: (r) => <div><p className="font-medium text-ink-900">{r.name}</p><p className="text-xs text-ink-500">{r.employeeNo}</p></div> }, { key: "role", label: "Job" }, { key: "subjects", label: "Subjects", render: (r) => r.subjects.join(", ") || "–" }, { key: "phone", label: "Phone" },
            { key: "today", label: "Today", render: (r) => (r.today ? <Status value={r.today} /> : "Not marked") }] } />}</ListOf>
        </Card> },
        { id: "leave", label: "Leave", content: <LeaveTable view="staff" /> },
      ]} />
    </Page>
  );
}
const split = (s?: string) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);

export function StaffDetail({ id }: { id: string }) {
  const q = useApi<S["StaffFull"]>("school", `/staff/${id}`);
  const { can } = useMe();
  const salary = can("staff.salary");
  return <Load q={q}>{(s) => (
    <DetailPage back={{ href: "/school-admin/staff", label: "Staff" }} title={s.name} subtitle={`${s.role} · ${s.employeeNo}`} avatar={<Avatar name={s.name} size={56} />} badges={<GlassBadge>{s.leftOn ? `Left ${day(s.leftOn)}` : "Working"}</GlassBadge>}
      actions={can("staff.edit") && !s.leftOn && <>
        <FormModal variant="light" label="Change details" title="Change details" submit="Save" done="Saved" fields={[{ label: "Name", name: "name", defaultValue: s.name, required: true, full: true }, { label: "Subjects", name: "subjects", defaultValue: s.subjects.join(", ") }, { label: "Qualification", name: "qualification", defaultValue: s.qualification }, ...(salary ? [{ label: "Salary a month (₹)", name: "salary", type: "number" as const, defaultValue: s.salaryPaise ? String(s.salaryPaise / 100) : "" }] : [])]}
          onSubmit={async (v) => { q.set(await school(`/staff/${id}`, { method: "PATCH", body: { name: v.name, qualification: v.qualification, subjects: split(v.subjects), ...(v.salary && { salaryPaise: Math.round(Number(v.salary) * 100) }) } })); }} />
        <FormModal variant="glass" label="Leaving" title={`${s.name} is leaving`} subtitle="Their sign-in stops and their periods need a new teacher" submit="Save last day" done="Saved" fields={[{ label: "Last day", name: "leftOn", type: "date", defaultValue: today(), required: true }, { label: "Reason", name: "reason", required: true }]} onSubmit={async (v) => { q.set(await school(`/staff/${id}/exit`, { body: v })); }} />
      </>}>
      <Grid cols={2}>
        <Card title="Details"><KV items={[["Phone", s.phone ?? "–"], ["Email", s.email ?? "–"], ["Qualification", s.qualification || "–"], ["Joined", day(s.joinedOn)], ["Subjects", s.subjects.join(", ") || "–"], ["Can sign in", s.hasSignIn ? "Yes" : "No"], ...(salary && s.salaryPaise ? [["Salary a month", rupees(s.salaryPaise)] as [string, string]] : [])]} /></Card>
        <Card title="Teaches" subtitle={s.classTeacherOf.length ? `Class teacher of ${s.classTeacherOf.join(", ")}` : undefined}>{s.teaches.length ? <Rows items={s.teaches.map((t) => ({ title: `${t.subject}, ${t.classLabel}`, right: `${t.periodsPerWeek} periods a week` }))} /> : <p className="text-sm text-ink-600">No classes yet.</p>}</Card>
      </Grid>
    </DetailPage>
  )}</Load>;
}

export function StaffRegister() {
  const [date, setDate] = useState(today());
  const q = useApi<S["DayRow"][]>("school", `/staff-attendance?day=${date}`);
  const edit = useMe().can("staff.edit");
  const { act, busy } = useAct();
  const set = (staffId: string, status: string) => q.set(q.data!.map((r) => (r.staffId === staffId ? { ...r, status } : r)));
  return <Page title="Staff register" sub="Who came to work" actions={<DateBox value={date} onChange={setDate} />}>
    <Card><Load q={q}>{(rows) => <Stack>
      <Rows items={rows.map((r) => ({ title: r.name, sub: r.role, right: edit ? <Marks value={r.status} onChange={(s) => set(r.staffId, s)} name={r.name} /> : r.status ? <Status value={r.status} /> : "Not marked" }))} />
      {edit && <div className="flex justify-end gap-2"><Button onClick={() => q.set(rows.map((r) => ({ ...r, status: r.status ?? "present" })))}>Rest are present</Button><Button variant="primary" disabled={busy || !rows.some((r) => r.status)} onClick={() => void act(async () => q.set(await school("/staff-attendance", { method: "PUT", body: { date, marks: rows.filter((r) => r.status).map((r) => ({ staffId: r.staffId, status: r.status })) } })), "Register saved")}>Save register</Button></div>}
    </Stack>}</Load></Card>
  </Page>;
}

export const DateBox = ({ value, onChange, max = today() }: { value: string; onChange: (v: string) => void; max?: string }) => <input type="date" aria-label="Date" value={value} max={max || undefined} onChange={(e) => e.target.value && onChange(e.target.value)} className="h-9 rounded-xl border border-ink-200 bg-white px-3 text-sm" />;

const MARK: [string, string, string][] = [["present", "P", "bg-emerald-600"], ["absent", "A", "bg-rose-600"], ["late", "L", "bg-amber-600"], ["leave", "Lv", "bg-ink-600"]];
export function Marks({ value, onChange, name }: { value: string | null; onChange: (s: string) => void; name: string }) {
  return <div role="radiogroup" aria-label={`Attendance of ${name}`} className="flex gap-1">{MARK.map(([k, short, on]) => (
    <button key={k} type="button" role="radio" aria-checked={value === k} aria-label={label(k)} title={label(k)} onClick={() => onChange(k)} className={`h-9 w-10 rounded-lg text-xs font-bold transition ${value === k ? `${on} text-white` : "bg-ink-100 text-ink-600 hover:bg-ink-200"}`}>{short}</button>
  ))}</div>;
}

/* ------------------------------------------------------------------ Leave */
export function LeaveTable({ view, onChange }: { view: "mine" | "students" | "staff"; onChange?: () => void }) {
  const list = useList<S["LeaveOut"]>("school", "/leave", { view });
  const { can } = useMe();
  const decides = view === "students" ? can("leave.decide") : view === "staff" && can("approvals.decide");
  const decide = async (id: string, decision: string, note = "") => { await school(`/leave/${id}`, { method: "PATCH", body: { decision, note } }); await list.reload(); onChange?.(); };
  return <Card title={view === "mine" ? "Your requests" : view === "students" ? "Student leave" : "Staff leave"}><ListOf list={list} empty="No leave asked for.">{(rows) => <DataTable rows={rows} columns={[
    { key: "person", label: "Who", render: (r) => <div><p className="font-medium text-ink-900">{r.person}</p><p className="text-xs text-ink-500">{r.classLabel}</p></div> }, { key: "leaveType", label: "Type" },
    { key: "startsOn", label: "Dates", render: (r) => (r.startsOn === r.endsOn ? day(r.startsOn) : `${day(r.startsOn)} to ${day(r.endsOn)}`) }, { key: "reason", label: "Reason" },
    { key: "status", label: "Status", render: (r) => <div><Status value={r.status} />{r.decidedByName && <p className="mt-0.5 text-xs text-ink-500">{r.decidedByName}</p>}</div> },
    { key: "id", label: "", align: "right", render: (r) => r.status === "waiting" && (view === "mine" ? <ConfirmButton size="sm" label="Take back" title="Take back this request?" text="You can ask again later." confirm="Take back" done="Request taken back" onConfirm={async () => { await school(`/leave/${r.id}/cancel`, { method: "POST" }); await list.reload(); }} />
      : decides && <Decide onDecide={(d, n) => decide(r.id, d, n)} />) },
  ]} />}</ListOf></Card>;
}
export function Decide({ onDecide }: { onDecide: (decision: string, note?: string) => Promise<unknown> }) {
  const { act, busy } = useAct();
  return <span className="inline-flex gap-2"><Button size="sm" variant="success" disabled={busy} onClick={() => void act(() => onDecide("approved"), "Approved")}>Approve</Button>
    <FormModal label="Decline" size="sm" variant="danger" title="Decline this request" submit="Decline" done="Declined" fields={[{ label: "Tell them why", name: "note", type: "textarea", required: true }]} onSubmit={(v) => onDecide("declined", v.note)} /></span>;
}

/** Leave of the signed-in person, or of a parent's child. */
export function MyLeave({ kids }: { kids?: { studentId: string; name: string }[] }) {
  const [n, setN] = useState(0);
  return <Page title="Leave" sub={kids ? "Tell the school when your child will be away" : "Ask for leave and see the answer"} actions={<FormModal label="Ask for leave" icon={Plus} title="Ask for leave" submit="Send" done="Request sent" fields={[
    ...(kids ? [{ label: "Child", name: "studentId", choices: kids.map((k): [string, string] => [k.studentId, k.name]), full: true }] : []),
    { label: "Type", name: "leaveType", type: "select", options: kids ? LEAVE_TYPES.filter((t) => !/Casual|Earned/.test(t)) : LEAVE_TYPES, full: true }, { label: "From", name: "startsOn", type: "date", defaultValue: today(), required: true }, { label: "To", name: "endsOn", type: "date", defaultValue: today(), required: true }, { label: "Reason", name: "reason", type: "textarea", required: true }]}
    onSubmit={async (v) => { await school("/leave", { body: v }); setN(n + 1); }} />}>
    {!kids && <Notice>The principal decides staff leave. Your periods show up for a cover teacher once it is approved.</Notice>}
    <LeaveTable key={n} view="mine" />
  </Page>;
}
