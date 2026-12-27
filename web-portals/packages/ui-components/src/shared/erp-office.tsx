"use client";

/** Admissions, enquiries, approvals, inventory, report cards and settings. */
import { HOST_URL } from "@ai-gurukul/utilities/config";
import { useState } from "react";
import { Check, Copy, Phone, Plus } from "lucide-react";
import { Badge, Button, Card, Chips, Choice, ConfirmButton, DataTable, Field, FormFields, FormModal, Input, KV, Modal, Notice, Rows, SearchBox, Stack, Stat, Stats, Tabs, Timeline, useToast } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { ListOf, Load, Status, useAct, useApi, useDebounced, useList } from "@ai-gurukul/ui-components/live";
import { core, filled, school, type C, type S } from "@ai-gurukul/api-client/client";
import { day, label, time, today, withZone } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";
import { APPLICATION_FIELDS, CLASS_FIELD, DAYS, classChoices, gradeName, useClasses } from "@ai-gurukul/ui-components/shared/erp-forms";
import { Decide } from "@ai-gurukul/ui-components/shared/erp-people";
import { RoleEditor } from "@ai-gurukul/ui-components/shared/roles";

type App = S["ApplicationOut"];
type Enquiry = S["EnquiryOut"];

/* ------------------------------------------------------------------ Admissions */
const STAGES = ["form_submitted", "documents_check", "test_interview", "principal_review", "admitted", "enrolled", "rejected"];
const newApplication = (onDone: () => unknown, e?: S["EnquiryFull"]) => (
  <FormModal wide key={e?.id} label={e ? "Start admission form" : "New application"} icon={Plus} title="Admission form" subtitle="Papers can come later" fields={APPLICATION_FIELDS(e)} submit="Save application" done="Application saved"
    onSubmit={async (v) => { await school("/admissions", { body: { ...filled(v), ...(e && { enquiryId: e.id }) } }); await onDone(); }} />
);

export function Admissions({ only, title = "Admissions" }: { only?: string; title?: string }) {
  const [text, setText] = useState("");
  const [stage, setStage] = useState(only ?? "");
  const [open, setOpen] = useState<string | null>(null);
  const list = useList<App>("school", "/admissions", { q: useDebounced(text), stage });
  const sum = useApi<Record<string, number>>("school", "/admissions/summary");
  const { can, me } = useMe();
  const code = useApi<C["SchoolOut"]>("core", can("school.settings") ? `/schools/${me.active!.schoolId}` : null).data?.code;
  const { toast } = useToast();
  const reload = () => Promise.all([list.reload(), sum.reload()]);
  return (
    <Page title={title} sub="From the form to the class" actions={can("admissions.edit") && <>
      {code && <Button icon={Copy} onClick={() => void navigator.clipboard.writeText(`${HOST_URL || location.origin}/apply?school=${code}`).then(() => toast("Link to the online form copied"))}>Copy online form link</Button>}
      {newApplication(reload)}</>}>
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2.5"><SearchBox value={text} onChange={setText} placeholder="Search child, parent or number" className="w-full sm:w-72" />
          {!only && <Choice aria-label="Stage" className="w-56" value={stage} onChange={(e) => setStage(e.target.value)} choices={[["", "All stages"], ...STAGES.map((s): [string, string] => [s, `${label(s)} (${sum.data?.[s] ?? 0})`])]} />}</div>
        <ListOf list={list} empty="No application here.">{(rows) => <DataTable pageSize={rows.length} rows={rows} onRowClick={(r) => setOpen(r.id)} columns={[
          { key: "childName", label: "Child", render: (r) => <div><p className="font-medium text-ink-900">{r.childName}</p><p className="text-xs text-ink-500">{r.number}</p></div> }, { key: "classSought", label: "For", render: (r) => gradeName(r.classSought) }, { key: "parentName", label: "Parent", render: (r) => <div>{r.parentName}<p className="text-xs text-ink-500">{r.phone}</p></div> },
          { key: "documents", label: "Papers", render: (r) => `${r.documents.filter((d) => d.status === "verified").length} of ${r.documents.length} checked` }, { key: "source", label: "Came by", render: (r) => (r.source === "public" ? "Online form" : "Office") }, { key: "createdAt", label: "Date", render: (r) => day(r.createdAt) }, { key: "stage", label: "Stage", render: (r) => <Status value={r.stage} /> },
        ]} />}</ListOf>
      </Card>
      {open && <ApplicationView id={open} onClose={() => setOpen(null)} onChange={reload} />}
    </Page>
  );
}

function ApplicationView({ id, onClose, onChange }: { id: string; onClose: () => void; onChange: () => Promise<unknown> }) {
  const q = useApi<App>("school", `/admissions/${id}`);
  const classes = useClasses();
  const { can } = useMe();
  const { act, busy } = useAct();
  const edit = can("admissions.edit");
  const patch = async (body: S["ApplicationPatch"]) => { q.set(await school(`/admissions/${id}`, { method: "PATCH", body })); await onChange(); };
  const enrol = can("students.edit");
  return <Modal wide open onClose={onClose} title={q.data?.childName ?? "Application"} subtitle={q.data && `${q.data.number} · ${gradeName(q.data.classSought)} · ${q.data.session}`}><Load q={q}>{(a) => <Stack>
    <div className="flex flex-wrap items-center gap-2"><Status value={a.stage} />{edit && !["enrolled", "rejected", "admitted"].includes(a.stage) && <>
      {a.stage === "form_submitted" && <Button size="sm" disabled={busy} onClick={() => void act(() => patch({ stage: "documents_check" }), "Moved on")}>Check papers</Button>}
      {a.stage === "documents_check" && <Button size="sm" disabled={busy} onClick={() => void act(() => patch({ stage: "test_interview" }), "Moved on")}>Test or interview</Button>}
      {a.stage !== "principal_review" && <Button size="sm" variant="primary" disabled={busy} onClick={() => void act(() => patch({ stage: "principal_review" }), "Sent to the principal")}>Send to principal</Button>}
      <FormModal label="Reject" size="sm" variant="danger" title="Reject this application" submit="Reject" done="Application rejected" fields={[{ label: "Reason", name: "note", type: "textarea", required: true }]} onSubmit={(v) => patch({ stage: "rejected", note: v.note })} /></>}</div>
    {a.stage === "principal_review" && <Notice>The principal decides this one on the Approvals page.</Notice>}
    {a.stage === "admitted" && (enrol ? <FormModal label="Put in a class" icon={Check} title={`Enrol ${a.childName}`} subtitle="Makes the student record and the parent's sign-in" submit="Enrol" done="Student enrolled" fields={[{ label: "Class", name: "classId", choices: classChoices(classes.data?.filter((c) => c.grade === a.classSought)), full: true }, { label: "Roll number", name: "rollNo", type: "number", hint: "Next free number if empty" }, { label: "Admission number", name: "admissionNo", hint: "Made for you if empty" }]}
      onSubmit={async (v) => { await school(`/admissions/${id}/enrol`, { body: { ...filled(v), ...(v.rollNo && { rollNo: Number(v.rollNo) }) } }); await Promise.all([q.reload(), onChange()]); }} /> : <Notice tone="green">Admitted. The school office puts the child in a class.</Notice>)}
    <KV items={[["Date of birth", day(a.dob)], ["Gender", a.gender], ["Parent", a.parentName], ["Phone", a.phone], ["Email", a.email ?? "–"], ["Last school", a.previousSchool || "–"], ["Address", a.address || "–"], ["Note", a.note || "–"]]} />
    <Card title="Papers" subtitle="Tick what you have seen. Do not write Aadhaar numbers here."><Rows items={a.documents.map((d, i) => ({ title: d.kind, sub: d.note, right: edit && a.stage !== "enrolled" ? <Choice aria-label={d.kind} className="h-9 w-32" value={d.status} disabled={busy} onChange={(e) => void act(() => patch({ documents: a.documents.map((x, n) => (n === i ? { ...x, status: e.target.value as typeof x.status } : x)) }), "Saved")} choices={["missing", "received", "verified", "rejected"].map((s) => [s, label(s)])} /> : <Status value={d.status} /> }))} /></Card>
  </Stack>}</Load></Modal>;
}

/* ------------------------------------------------------------------ Enquiries, leads, follow-ups */
const CHANNELS = ["Website form", "Phone call", "Walk-in", "WhatsApp", "School fair", "Referral"];
const HEAT: [string, string][] = [["hot", "Hot"], ["warm", "Warm"], ["cold", "Cold"]];
const addEnquiry = (onDone: () => unknown, lead = false) => <FormModal label={lead ? "New lead" : "Log an enquiry"} icon={Plus} title={lead ? "New lead" : "Log an enquiry"} submit="Save" done="Enquiry saved" fields={[
  { label: "Child's name", name: "childName", required: true }, CLASS_FIELD, { label: "Parent's name", name: "parentName", required: true }, { label: "Phone", name: "phone", type: "tel", required: true, placeholder: "98765 43210" }, { label: "Email", name: "email", type: "email" },
  { label: "How they reached us", name: "channel", type: "select", options: CHANNELS }, { label: "Interest", name: "heat", choices: HEAT, defaultValue: "warm" }, { label: "Asked about", name: "askedAbout", type: "textarea", placeholder: "Fees, bus, hostel…" }]}
  onSubmit={async (v) => { await school("/enquiries", { body: { ...filled(v), isLead: lead } }); await onDone(); }} />;

export function Enquiries({ leads }: { leads?: boolean }) {
  const [text, setText] = useState("");
  const [stage, setStage] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const list = useList<Enquiry>("school", "/enquiries", { q: useDebounced(text), stage: stage === "All" ? "" : stage.toLowerCase(), leads });
  const sum = useApi<S["Funnel"]>("school", "/enquiries/summary");
  const reload = () => Promise.all([list.reload(), sum.reload()]);
  const edit = useMe().can("admissions.edit");
  return <Page title={leads ? "Leads" : "Enquiries"} sub={leads ? "Families who are likely to join" : "Everyone who asked about admission"} actions={edit && addEnquiry(reload, leads)}>
    {sum.data && <FunnelStats f={sum.data} />}
    <Card>
      <div className="mb-3 flex flex-wrap items-center gap-2.5"><SearchBox value={text} onChange={setText} placeholder="Search child, parent or phone" className="w-full sm:w-72" /><Chips options={["All", "New", "Contacted", "Counselling", "Applied", "Lost"]} value={stage} onChange={setStage} /></div>
      <ListOf list={list} empty="Nobody here yet.">{(rows) => <DataTable pageSize={rows.length} rows={rows} onRowClick={(r) => setOpen(r.id)} columns={[
        { key: "childName", label: "Child", render: (r) => <div><p className="font-medium text-ink-900">{r.childName}</p><p className="text-xs text-ink-500">{r.number}</p></div> }, { key: "classSought", label: "For", render: (r) => gradeName(r.classSought) }, { key: "parentName", label: "Parent", render: (r) => <div>{r.parentName}<p className="text-xs text-ink-500">{r.phone}</p></div> }, { key: "channel", label: "Came by" },
        { key: "heat", label: "Interest", render: (r) => <Status value={r.heat} /> }, { key: "createdAt", label: "Asked on", render: (r) => day(r.createdAt) }, { key: "stage", label: "Stage", render: (r) => <Status value={r.stage} /> },
      ]} />}</ListOf>
    </Card>
    {open && <EnquiryView id={open} onClose={() => setOpen(null)} onChange={reload} />}
  </Page>;
}
const FunnelStats = ({ f }: { f: S["Funnel"] }) => <Stats><Stat label="Enquiries" value={f.enquiries} note={`${f.waiting} not called yet`} tone={f.waiting ? "warn" : undefined} /><Stat label="Open leads" value={f.openLeads} note={`${f.hot} hot`} /><Stat label="Follow-ups today" value={f.followupsToday} note={f.followupsOverdue ? `${f.followupsOverdue} late` : "None late"} tone={f.followupsOverdue ? "down" : undefined} /><Stat label="Lost" value={f.lost} /></Stats>;

function EnquiryView({ id, onClose, onChange }: { id: string; onClose: () => void; onChange: () => Promise<unknown> }) {
  const q = useApi<S["EnquiryFull"]>("school", `/enquiries/${id}`);
  const edit = useMe().can("admissions.edit");
  const { act } = useAct();
  const patch = async (body: S["EnquiryPatch"]) => { q.set(await school(`/enquiries/${id}`, { method: "PATCH", body })); await onChange(); };
  return <Modal wide open onClose={onClose} title={q.data?.childName ?? "Enquiry"} subtitle={q.data && `${q.data.number} · ${gradeName(q.data.classSought)}`}><Load q={q}>{(e) => <Stack>
    <div className="flex flex-wrap items-center gap-2"><Status value={e.stage} /><Status value={e.heat} />{e.isLead && <Badge tone="violet">Lead</Badge>}
      {edit && !["applied", "lost"].includes(e.stage) && <>
        <LogFollowup id={id} onDone={async (x) => { q.set(x); await onChange(); }} />
        {!e.isLead && <Button size="sm" onClick={() => void act(() => patch({ isLead: true }), "Now a lead")}>Make a lead</Button>}
        <FormModal label="Counselling" size="sm" variant="secondary" title="Book a counselling session" submit="Book" done="Session booked" fields={[{ label: "When", name: "startsAt", hint: "Date and time", type: "datetime-local" as "text", required: true }, { label: "Where", name: "mode", type: "select", options: ["At school", "Phone", "Video call"] }, { label: "Who comes", name: "who", type: "select", options: ["Child and parent", "Parent only", "Child only"] }]} onSubmit={async (v) => { await school("/counselling-sessions", { body: { ...v, startsAt: withZone(v.startsAt), enquiryId: id } }); await Promise.all([q.reload(), onChange()]); }} />
        {newApplication(async () => { await Promise.all([q.reload(), onChange()]); }, e)}
        <FormModal label="Lost" size="sm" variant="danger" title="Mark as lost" submit="Mark as lost" done="Marked as lost" fields={[{ label: "Why", name: "lostReason", required: true, full: true, placeholder: "Joined another school" }]} onSubmit={(v) => patch({ stage: "lost", lostReason: v.lostReason })} /></>}</div>
    {e.samePhone.length > 0 && <Notice tone="amber">The same phone also asked for {e.samePhone.map((x) => `${x.childName} (${x.number})`).join(", ")}.</Notice>}
    <KV items={[["Parent", e.parentName], ["Phone", <a key="p" className="inline-flex items-center gap-1 text-brand-700" href={`tel:${e.phone}`}><Phone className="h-3.5 w-3.5" />{e.phone}</a>], ["Email", e.email ?? "–"], ["Came by", e.channel], ["Asked about", e.askedAbout || "–"], ...(e.lostReason ? [["Lost because", e.lostReason] as [string, string]] : [])]} />
    <Card title="What happened so far">{e.followups.length ? <Timeline items={e.followups.map((f) => ({ time: f.doneAt ? time(f.doneAt) : `Planned for ${time(f.dueAt)}`, title: `${f.kind}${f.byName ? `, ${f.byName}` : ""}`, sub: [f.note, f.outcome].filter(Boolean).join(". "), tone: f.doneAt ? "green" : "amber" }))} /> : <p className="text-sm text-ink-600">Nobody has called yet.</p>}</Card>
  </Stack>}</Load></Modal>;
}
const KINDS = ["Call", "WhatsApp", "Meeting", "School visit", "Reminder", "Email"];
const LogFollowup = ({ id, onDone }: { id: string; onDone: (e: S["EnquiryFull"]) => Promise<unknown> }) => <FormModal label="Log or plan a follow-up" size="sm" title="Follow-up" subtitle="Leave the date empty if it already happened" submit="Save" done="Follow-up saved" fields={[{ label: "Type", name: "kind", type: "select", options: KINDS }, { label: "Planned for", name: "dueAt", type: "datetime-local" as "text" }, { label: "Note", name: "note", type: "textarea" }]}
  onSubmit={async (v) => { await onDone(await school(`/enquiries/${id}/followups`, { body: { kind: v.kind, note: v.note, dueAt: v.dueAt ? withZone(v.dueAt) : null } })); }} />;

export function Followups() {
  const [when, setWhen] = useState("Today");
  const list = useList<S["FollowupOut"]>("school", "/followups", { when: when === "Late" ? "overdue" : when.toLowerCase() });
  const edit = useMe().can("admissions.edit");
  return <Page title="Follow-ups" sub="Calls and visits you promised"><Card><div className="mb-3"><Chips options={["Late", "Today", "Upcoming", "Done"]} value={when} onChange={setWhen} /></div>
    <ListOf list={list} empty={when === "Late" ? "Nothing is late." : "No follow-up here."}>{(rows) => <Rows items={rows.map((f) => ({ title: `${f.kind}: ${f.parentName}, for ${f.childName}`, sub: `${time(f.doneAt ?? f.dueAt)} · ${f.phone}${f.note ? ` · ${f.note}` : ""}${f.outcome ? ` · ${f.outcome}` : ""}`, right: edit && !f.doneAt && <FormModal label="Done" size="sm" title={`${f.kind} with ${f.parentName}`} submit="Save" done="Follow-up saved" fields={[{ label: "What did they say?", name: "outcome", type: "textarea", required: true }, { label: "Move to", name: "stage", choices: [["", "No change"], ["contacted", "Contacted"], ["counselling", "Counselling"], ["lost", "Lost"]] }, { label: "Next follow-up", name: "nextAt", type: "datetime-local" as "text" }]} onSubmit={async (v) => { await school(`/followups/${f.id}/done`, { body: { ...filled(v), ...(v.nextAt && { nextAt: withZone(v.nextAt) }) } }); await list.reload(); }} /> }))} />}</ListOf></Card></Page>;
}

export function Counselling() {
  const list = useList<S["app__erp__admissions__SessionOut"]>("school", "/counselling-sessions");
  const edit = useMe().can("admissions.edit");
  return <Page title="Counselling" sub="Meetings with families. Book one from an enquiry."><Card><ListOf list={list} empty="No session booked.">{(rows) => <DataTable rows={rows} columns={[
    { key: "startsAt", label: "When", render: (r) => time(r.startsAt) }, { key: "childName", label: "Child" }, { key: "classSought", label: "For", render: (r) => gradeName(r.classSought) }, { key: "mode", label: "Where" }, { key: "advice", label: "Advice", render: (r) => r.advice || "–" }, { key: "status", label: "Status", render: (r) => <Status value={r.status} /> },
    { key: "id", label: "", align: "right", render: (r) => edit && r.status === "scheduled" && <FormModal label="Write result" size="sm" title={`Session with ${r.childName}`} submit="Save" done="Session saved" fields={[{ label: "Result", name: "status", choices: [["done", "Done"], ["missed", "They did not come"]], full: true }, { label: "Child's interests", name: "interests", type: "textarea", defaultValue: r.interests }, { label: "Advice given", name: "advice", type: "textarea", defaultValue: r.advice }]} onSubmit={async (v) => { await school(`/counselling-sessions/${r.id}`, { method: "PATCH", body: v }); await list.reload(); }} /> },
  ]} />}</ListOf></Card></Page>;
}

export function CounsellorHome() {
  const f = useApi<S["Funnel"]>("school", "/enquiries/summary");
  const apps = useApi<Record<string, number>>("school", "/admissions/summary");
  const { me, can } = useMe();
  const bars = (d: Record<string, unknown>) => { const l = Object.entries(d) as [string, number][]; return l.length ? <Rows items={l.map(([k, v]) => ({ title: label(k), right: <b>{v}</b> }))} /> : <p className="text-sm text-ink-600">Nothing yet.</p>; };
  return <Page title={`Hello, ${me.name}`} sub={me.active?.schoolName ?? ""} actions={can("admissions.edit") && addEnquiry(f.reload)}>
    <Load q={f}>{(x) => <><FunnelStats f={x} /><Split side={<><Card title="How families reached us">{bars(x.byChannel)}</Card></>}><Card title="Leads by stage">{bars(x.byStage)}</Card><Card title="Applications by stage" action={<Button size="sm" href={`/${me.active?.panel}/admissions`}>Open</Button>}>{apps.data && bars(apps.data)}</Card></Split></>}</Load>
  </Page>;
}

export const SourcesPage = () => { const f = useApi<S["Funnel"]>("school", "/enquiries/summary"); return <Page title="Where enquiries come from"><Card><Load q={f}>{(x) => <DataTable rows={Object.entries(x.byChannel as Record<string, number>).map(([k, n]) => ({ k, n }))} empty="No enquiry yet" columns={[{ key: "k", label: "Channel" }, { key: "n", label: "Enquiries", align: "right" }]} />}</Load></Card></Page>; };

/* ------------------------------------------------------------------ Approvals */
export function Approvals({ history }: { history?: boolean }) {
  const list = useList<S["ApprovalOut"]>("school", "/approvals", { status: history ? "decided" : "waiting" });
  const can = useMe().can("approvals.decide");
  return <Page title={history ? "Decided" : "Approvals"} sub={history ? "What was approved and declined" : "Admissions, staff leave and transfer certificates waiting for you"}><Card><ListOf list={list} empty={history ? "Nothing decided yet." : "Nothing is waiting. Well done."}>{(rows) => <Rows items={rows.map((a) => ({
    title: a.title, sub: `${a.summary} · asked by ${a.askedByName}, ${time(a.createdAt)}${a.note ? ` · "${a.note}"` : ""}`,
    right: history ? <div><Status value={a.status} /><p className="mt-0.5 text-xs text-ink-500">{a.decidedByName}, {day(a.decidedAt)}</p></div> : can && <Decide onDecide={async (decision, note = "") => { await school(`/approvals/${a.id}`, { method: "PATCH", body: { decision, note } }); await list.reload(); }} />,
  }))} />}</ListOf></Card></Page>;
}

/* ------------------------------------------------------------------ Inventory */
const CATEGORIES = ["Library", "Lab", "Sports", "Furniture", "Stationery", "Other"];
export function Inventory({ only }: { only?: string }) {
  const [text, setText] = useState("");
  const [cat, setCat] = useState(only ?? "All");
  const list = useList<S["ItemOut"]>("school", "/inventory", { q: useDebounced(text), category: cat === "All" ? "" : cat });
  const moves = useList<S["MoveOut"]>("school", "/inventory-movements");
  const out = useList<S["MoveOut"]>("school", "/inventory-movements", { kind: "issued" });
  const edit = useMe().can("inventory.edit");
  // The key stays the same when a failed save is sent again, so nothing is counted twice.
  const move = async (id: string, body: object, key: string) => { await school(`/inventory/${id}/movements`, { body, headers: { "Idempotency-Key": key } }); await Promise.all([list.reload(), moves.reload(), out.reload()]); };
  const button = (r: S["ItemOut"], kind: "received" | "issued" | "written_off", text_: string) => { const key = `${r.id}-${kind}-${moves.total}-${r.stock}-${today()}`; return <FormModal label={text_} size="sm" variant="secondary" title={`${text_}: ${r.name}`} subtitle={`${r.stock} ${r.unit} in stock`} submit="Save" done="Stock updated" fields={[{ label: "How many", name: "quantity", type: "number", defaultValue: "1", required: true }, ...(kind === "issued" ? [{ label: "Given to", name: "person", required: true }, { label: "Bring back by", name: "dueOn", type: "date" as const }] : []), { label: "Note", name: "note" }]} onSubmit={(v) => move(r.id, { kind, ...filled(v), quantity: Number(v.quantity) }, key)} />; };
  return <Page title={only ? `${only} books` : "Inventory"} sub="What the school owns and who has it" actions={edit && <FormModal label="Add item" icon={Plus} title="Add an item" submit="Add" done="Item added" fields={[{ label: "Name", name: "name", required: true }, { label: "Category", name: "category", type: "select", options: CATEGORIES, defaultValue: only }, { label: "Counted in", name: "unit", defaultValue: "pcs" }, { label: "Warn below", name: "lowAt", type: "number", defaultValue: "0" }, { label: "Kept in", name: "location", full: true }]} onSubmit={async (v) => { await school("/inventory", { body: { ...filled(v), lowAt: Number(v.lowAt) } }); await list.reload(); }} />}>
    <Tabs tabs={[
      { id: "stock", label: "Stock", content: <Card><div className="mb-3 flex flex-wrap gap-2.5"><SearchBox value={text} onChange={setText} placeholder="Search an item" className="w-full sm:w-72" />{!only && <Chips options={["All", ...CATEGORIES]} value={cat} onChange={setCat} />}</div>
        <ListOf list={list} empty="No item here.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[{ key: "name", label: "Item" }, { key: "category", label: "Category" }, { key: "location", label: "Kept in", render: (r) => r.location || "–" }, { key: "stock", label: "In stock", align: "right", render: (r) => <span className="inline-flex items-center gap-2">{r.low && <Badge tone="red">Low</Badge>}{r.stock} {r.unit}</span> }, { key: "id", label: "", align: "right", render: (r) => edit && <span className="inline-flex gap-2">{button(r, "received", "Add stock")}{button(r, "issued", "Give out")}{button(r, "written_off", "Write off")}</span> }]} />}</ListOf></Card> },
      { id: "out", label: "Given out", content: <Card><ListOf list={{ ...out, items: out.items.filter((m) => m.stillOut) }} empty="Everything is back.">{(rows) => <DataTable rows={rows} columns={[{ key: "item", label: "Item" }, { key: "person", label: "Who has it" }, { key: "stillOut", label: "How many", align: "right" }, { key: "dueOn", label: "Bring back by", render: (r) => <span>{day(r.dueOn)} {r.dueOn && r.dueOn < today() && <Badge tone="red">Late</Badge>}</span> }, { key: "id", label: "", align: "right", render: (r) => edit && <ConfirmButton size="sm" label="Is back" title={`${r.item} is back?`} text={`${r.stillOut} from ${r.person} go back in stock.`} confirm="Yes" done="Back in stock" onConfirm={() => move(r.itemId, { kind: "returned", quantity: r.stillOut, issueId: r.id }, `back-${r.id}-${r.stillOut}`)} /> }]} />}</ListOf></Card> },
      { id: "log", label: "History", content: <Card><ListOf list={moves} empty="Nothing moved yet.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[{ key: "item", label: "Item" }, { key: "kind", label: "What", render: (r) => label(r.kind) }, { key: "quantity", label: "How many", align: "right" }, { key: "person", label: "Person", render: (r) => r.person || "–" }, { key: "byName", label: "Saved by" }, { key: "note", label: "Note" }]} />}</ListOf></Card> },
    ]} />
  </Page>;
}

/* ------------------------------------------------------------------ Report cards */
export function ReportCards() {
  const list = useList<S["CardOut"]>("school", "/report-cards");
  const classes = useClasses();
  const edit = useMe().can("reportcards.edit");
  const [klass, setKlass] = useState("");
  const students = useList<S["StudentRow"]>("school", klass ? "/students" : null, { class_id: klass, limit: 200 });
  const subjects = useApi<S["SubjectOut"][]>("school", klass ? `/classes/${klass}/subjects` : null);
  return <Page title="Report cards" sub="Marks by term. Parents see a card only after you publish it." actions={edit && <FormModal wide label="Write a card" icon={Plus} title="Report card" submit="Save card" done="Report card saved" onSubmit={async (v) => {
    await school("/report-cards", { method: "PUT", body: { studentId: v.studentId, term: v.term, remarks: v.remarks, published: v.published === "yes", subjects: (subjects.data ?? []).map((s) => ({ name: s.subject, max: Number(v.max), marks: v[`m:${s.subject}`] === "" ? null : Number(v[`m:${s.subject}`]) })) } });
    await list.reload();
  }}>
    <div className="grid gap-3 sm:grid-cols-2"><Field label="Class"><Choice value={klass} onChange={(e) => setKlass(e.target.value)} required choices={classChoices(classes.data, "Choose")} /></Field><Field label="Student"><Choice name="studentId" required choices={students.items.map((s) => [s.id, `${s.rollNo}. ${s.name}`])} /></Field></div>
    <FormFields fields={[{ label: "Term", name: "term", type: "select", options: ["Term 1", "Term 2", "Final"] }, { label: "Marks out of", name: "max", type: "number", defaultValue: "100", required: true }]} />
    {subjects.data?.length ? <div className="grid gap-3 sm:grid-cols-3">{subjects.data.map((s) => <Field key={s.subject} label={s.subject}><Input name={`m:${s.subject}`} type="number" min={0} step="0.5" /></Field>)}</div> : klass && <Notice tone="amber">This class has no subjects yet.</Notice>}
    <FormFields fields={[{ label: "Remarks", name: "remarks", type: "textarea" }, { label: "Show to parents now?", name: "published", choices: [["no", "Not yet"], ["yes", "Yes"]] }]} />
  </FormModal>}>
    <Card><ListOf list={list} empty="No report card yet.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[{ key: "student", label: "Student" }, { key: "classLabel", label: "Class" }, { key: "term", label: "Term", render: (r) => `${r.term}, ${r.academicYear}` }, { key: "percent", label: "Result", align: "right", render: (r) => `${r.percent}%` }, { key: "published", label: "Parents", render: (r) => <Badge tone={r.published ? "green" : "gray"}>{r.published ? "Can see it" : "Not yet"}</Badge> }]} />}</ListOf></Card>
  </Page>;
}

/* ------------------------------------------------------------------ School settings */
export function Settings() {
  const { me, can, reload } = useMe();
  const base = `/schools/${me.active!.schoolId}`;
  const q = useApi<C["SettingsIO"]>("core", `${base}/settings`);
  const about = useApi<C["SchoolOut"]>("core", `${base}`);
  const brand = useApi<C["BrandingIO"]>("core", `${base}/branding`);
  const { act, busy } = useAct();
  const save = (e: React.FormEvent<HTMLFormElement>, now: C["SettingsIO"]) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), g = (k: string) => String(f.get(k));
    void act(async () => q.set(await core(`${base}/settings`, { method: "PUT", body: { language: g("language"), dayStarts: g("dayStarts"), dayEnds: g("dayEnds"), absenceAlertTime: g("absenceAlertTime"), workingDays: f.getAll("workingDays").map(Number), academicYear: { name: g("yearName"), startsOn: g("yearStarts"), endsOn: g("yearEnds") }, holidays: now.holidays } })), "Settings saved");
  };
  return <Page title="Settings" sub={me.active?.schoolName ?? ""}><Tabs tabs={[
    { id: "day", label: "School day and year", content: <Card><Load q={q}>{(s) => <form className="space-y-4" onSubmit={(e) => save(e, s)}>
      <FormFields fields={[{ label: "School year", name: "yearName", defaultValue: s.academicYear.name, required: true }, { label: "Language", name: "language", type: "select", options: ["English", "Hindi", "Chhattisgarhi"], defaultValue: s.language }, { label: "Year starts", name: "yearStarts", type: "date", defaultValue: s.academicYear.startsOn, required: true }, { label: "Year ends", name: "yearEnds", type: "date", defaultValue: s.academicYear.endsOn, required: true },
        { label: "School opens", name: "dayStarts", type: "time", defaultValue: s.dayStarts.slice(0, 5), required: true }, { label: "School closes", name: "dayEnds", type: "time", defaultValue: s.dayEnds.slice(0, 5), required: true }, { label: "Tell parents about absence at", name: "absenceAlertTime", type: "time", defaultValue: s.absenceAlertTime.slice(0, 5), required: true, hint: "Starts when the message service is connected" }]} />
      <fieldset><legend className="mb-1 text-xs font-semibold text-ink-700">Working days</legend><div className="flex flex-wrap gap-4">{DAYS.map((d, i) => <label key={d} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="workingDays" value={i} defaultChecked={s.workingDays.includes(i)} className="h-4 w-4 accent-brand-600" />{d}</label>)}</div></fieldset>
      <div className="flex justify-between"><Button href="/school-admin/timetable/holidays">Holidays</Button><Button type="submit" variant="primary" disabled={busy}>Save</Button></div>
    </form>}</Load></Card> },
    { id: "brand", label: "Name and look", content: <Card><Load q={brand}>{(b) => <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.currentTarget)); void act(async () => { brand.set(await core(`${base}/branding`, { method: "PUT", body: v })); await reload(); }, "Saved"); }}>
      <FormFields fields={[{ label: "Name in the app", name: "appName", defaultValue: b.appName, required: true }, { label: "Main colour", name: "colour", defaultValue: b.colour, hint: "Like #3730A3", required: true }, { label: "Logo address", name: "logoUrl", defaultValue: b.logoUrl, placeholder: "https://", full: true }, { label: "School website", name: "webAddress", defaultValue: b.webAddress, full: true }]} />
      <div className="flex justify-end"><Button type="submit" variant="primary" disabled={busy || !can("school.branding")}>Save</Button></div></form>}</Load></Card> },
    { id: "roles", label: "Roles", content: <RoleEditor /> },
    { id: "plan", label: "Plan and modules", content: <Card><Load q={about}>{(s) => <><KV items={[["Plan", s.planName], ["Licence ends", day(s.licenceEndsOn)], ["School code", s.code], ["UDISE code", s.udiseCode ?? "–"], ["Modules on", s.modules.map(label).join(", ")]]} /><p className="mt-3 text-xs text-ink-600">Kwark changes the plan and the modules.</p></>}</Load></Card> },
  ]} /></Page>;
}
