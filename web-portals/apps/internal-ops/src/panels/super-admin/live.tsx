"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Building2, IndianRupee, Plus, Radio, School, Send, Shield, Upload, Users } from "lucide-react";
import { Avatar, Badge, Button, Card, Chips, ConfirmButton, DataTable, DetailPage, FormModal, GlassBadge, Grid, Hero, KV, Notice, Rows, SearchBox, Stack, Stat, Stats, Tabs, Toggle, type FormField } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { ListOf, Load, Status, useAct, useApi, useDebounced, useList } from "@ai-gurukul/ui-components/live";
import { core, filled, type C } from "@ai-gurukul/api-client/client";
import { addDays, day, label, num, rupees, time, today } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";
import { ImportFlow } from "@ai-gurukul/ui-components/shared/import";
import { RoleEditor } from "@ai-gurukul/ui-components/shared/roles";

type SchoolRow = C["SchoolOut"];
const BOARDS = ["CGBSE", "CBSE", "ICSE", "State other"];
const usePlans = () => useApi<C["PlanOut"][]>("core", "/plans").data?.filter((p) => p.active) ?? [];
const plans = (l: C["PlanOut"][]): [string, string][] => l.map((p) => [p.id, `${p.name}, ${rupees(p.pricePaise)} a student a month`]);

function AddSchool({ onDone, variant = "primary" }: { onDone?: () => void; variant?: "primary" | "light" }) {
  const list = usePlans();
  const router = useRouter();
  if (!useMe().can("schools.manage")) return null;
  const fields: FormField[] = [
    { label: "School name", name: "name", placeholder: "e.g. Govt. HSS Arang", required: true, full: true },
    { label: "Board", name: "board", type: "select", options: BOARDS },
    { label: "Teaching language", name: "medium", type: "select", options: ["Hindi", "English", "Hindi and English"] },
    { label: "District", name: "district", required: true, placeholder: "e.g. Durg" },
    { label: "UDISE code", name: "udiseCode", placeholder: "11 digits" },
    { label: "Plan", name: "planId", choices: plans(list) },
    { label: "Licence ends", name: "licenceEndsOn", type: "date", defaultValue: addDays(today(), 365) },
    { label: "Students (approx.)", name: "approxStudents", type: "number", placeholder: "e.g. 1200" },
    { label: "School code", name: "code", placeholder: "Made from the name if empty", hint: "Students type it to sign in" },
    { label: "Address", name: "address", type: "textarea" },
    { label: "School admin's name", name: "adminName", required: true },
    { label: "School admin's phone", name: "adminPhone", type: "tel", required: true, placeholder: "98765 43210" },
    { label: "School admin's email", name: "adminEmail", type: "email", full: true },
  ];
  return (
    <FormModal label="Add school" icon={Plus} variant={variant} wide title="Add a school" subtitle="The school admin gets a message and can sign in at once" fields={fields} submit="Create school" done="School created"
      onSubmit={async (v) => {
        const { adminName, adminPhone, adminEmail, approxStudents, ...rest } = filled(v);
        const made = await core<C["Created"]>("/schools", { body: { ...rest, ...(approxStudents && { approxStudents: Number(approxStudents) }), admin: { name: adminName, phone: adminPhone, email: adminEmail } } });
        onDone?.();
        router.push(`/super-admin/institutes/${made.school.id}`);
      }} />
  );
}

/* ------------------------------------------------------------------ Overview */
function Overview() {
  const q = useApi<C["Overview"]>("core", "/platform/overview");
  const health = useApi<C["Check"][]>("core", "/platform/health");
  const { me } = useMe();
  return (
    <Stack>
      <Hero eyebrow={day(today())} title="Platform overview" subtitle={`Signed in as ${me.name}`} emoji="🛰️" actions={<AddSchool variant="light" />} />
      <Load q={q}>{(o) => <>
        <Stats cols={5}>
          <Stat label="Schools" value={num(o.schools)} note={`${o.schoolsThisMonth} added this month`} icon={School} />
          <Stat label="Students" value={num(o.students)} note={`${num(o.activeThisWeek)} active this week`} icon={Users} />
          <Stat label="Online right now" value={num(o.signedInNow)} note="Used the app in the last 20 minutes" icon={Radio} />
          <Stat label="Billed this year" value={rupees(o.billedPaise)} note={`${rupees(o.collectedPaise)} collected`} icon={IndianRupee} />
          <Stat label="Data requests" value={o.openDataRequests} note={o.openDataRequests ? "Waiting for an answer" : "None waiting"} tone={o.openDataRequests ? "warn" : undefined} icon={Shield} />
        </Stats>
        <Grid cols={3}>
          <Card title="Schools needing attention" className="xl:col-span-2">
            <DataTable empty="Every school is fine" rowHref={(r) => `/super-admin/institutes/${r.id}`} rows={o.needsAttention as Record<string, string>[]} columns={[
              { key: "name", label: "School" }, { key: "district", label: "District" }, { key: "issue", label: "Issue" },
              { key: "licenceEndsOn", label: "Licence ends", render: (r) => day(r.licenceEndsOn) },
              { key: "status", label: "Status", render: (r) => <Status value={r.status} /> },
            ]} />
          </Card>
          <Card title="System health"><Load q={health}>{(l) => <HealthRows list={l} />}</Load></Card>
        </Grid>
      </>}</Load>
    </Stack>
  );
}
const HealthRows = ({ list }: { list: C["Check"][] }) => <Rows items={list.map((c) => ({ title: c.name, sub: c.detail, right: <Badge tone={c.ok ? "green" : "red"}>{c.ok ? "Working" : "Needs attention"}</Badge> }))} />;

/* ------------------------------------------------------------------ Institutes */
const STATUSES: Record<string, string> = { All: "", Active: "active", Pilot: "pilot", "Renewal due": "renewal_due", Expired: "expired", Suspended: "suspended" };
function Institutes() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("All");
  const list = useList<SchoolRow>("core", "/schools", { q: useDebounced(text), status: STATUSES[status] });
  const o = useApi<C["Overview"]>("core", "/platform/overview").data;
  const manage = useMe().can("schools.manage");
  return (
    <Page title="Institutes and licences" sub="Add schools, manage plans and turn modules on or off for each school" actions={manage && <><Button icon={Upload} href="/super-admin/institutes/import">Import schools</Button><AddSchool /></>}>
      {o && <Stats>
        <Stat label="Schools" value={num(o.schools)} note={`${o.pilots} on pilot`} />
        <Stat label="Renewals in 30 days" value={o.renewalsDue} tone={o.renewalsDue ? "warn" : undefined} note={o.renewalsDue ? "Call them soon" : "None"} />
        <Stat label="Ad-free plan" value={o.adFreeSchools} />
        <Stat label="Suspended" value={o.suspended} />
      </Stats>}
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2.5"><SearchBox value={text} onChange={setText} placeholder="Search school, code or UDISE" className="w-full sm:w-72" /><Chips options={Object.keys(STATUSES)} value={status} onChange={setStatus} /></div>
        <ListOf list={list} empty="No school matches. Add one with the button above.">{(rows) => (
          <DataTable pageSize={rows.length} rowHref={(r) => `/super-admin/institutes/${r.id}`} rows={rows} columns={[
            { key: "name", label: "School", render: (r) => <div><p className="font-medium text-ink-900">{r.name}</p><p className="text-xs text-ink-500">{r.code}</p></div> },
            { key: "board", label: "Board" }, { key: "district", label: "District" }, { key: "planName", label: "Plan" },
            { key: "students", label: "Students", align: "right", render: (r) => num(r.students) },
            { key: "modules", label: "Modules on", render: (r) => `${r.modules.length} of 12`, sort: (r) => r.modules.length },
            { key: "licenceEndsOn", label: "Licence ends", render: (r) => day(r.licenceEndsOn) },
            { key: "status", label: "Status", render: (r) => <Status value={r.status} /> },
          ]} />
        )}</ListOf>
      </Card>
    </Page>
  );
}

type Person = { userId: string; membershipId: string; name: string; role: string; roleName: string; status: string; phone: string | null; email: string | null };
type Feature = { module: string; label: string; enabled: boolean; needsConsent: boolean };

function SchoolDetail({ id }: { id: string }) {
  const q = useApi<SchoolRow>("core", `/schools/${id}`);
  const people = useApi<Person[]>("core", `/schools/${id}/people`);
  const features = useApi<Feature[]>("core", `/schools/${id}/features`);
  const { can } = useMe();
  const manage = can("schools.manage"), billing = can("billing.manage");
  const { act } = useAct();
  const patch = async (body: C["SchoolPatch"]) => { await core(`/schools/${id}`, { method: "PATCH", body }); await q.reload(); };
  return <Load q={q}>{(s) => (
    <DetailPage back={{ href: "/super-admin/institutes", label: "Institutes" }} title={s.name} subtitle={`${s.code} · ${s.board} · ${s.district}, ${s.state}`} avatar={<Avatar name={s.name} size={56} />}
      badges={<><GlassBadge>{label(s.status)}</GlassBadge><GlassBadge>{s.planName}</GlassBadge></>}
      stats={[["Students", num(s.students)], ["Active this week", num(s.activeThisWeek)], ["Modules on", `${s.modules.length} of 12`], ["Licence ends", day(s.licenceEndsOn)]]}
      actions={manage && (s.status === "suspended"
        ? <ConfirmButton variant="light" label="Open again" title={`Open ${s.name} again?`} text="Staff, students and parents can sign in again." confirm="Open again" done="School is open again" onConfirm={() => patch({ status: s.planId === "pilot" ? "pilot" : "active" })} />
        : <ConfirmButton variant="glass" danger label="Suspend" title={`Suspend ${s.name}?`} text="Nobody from this school can use the platform until you open it again. No data is deleted." confirm="Suspend" done="School suspended" onConfirm={() => patch({ status: "suspended" })} />)}>
      <Tabs tabs={[
        { id: "about", label: "About", content: <Split side={<Card title="People who run it" action={manage && <FormModal label="Add" size="sm" variant="secondary" icon={Plus} title="Add an admin or principal" submit="Add and invite" done="Invitation sent" fields={[{ label: "Name", name: "name", required: true }, { label: "Role", name: "role", choices: [["school_admin", "School admin"], ["principal", "Principal"]] }, { label: "Phone", name: "phone", type: "tel", required: true }, { label: "Email", name: "email", type: "email" }]} onSubmit={async (v) => { await core("/users", { body: { ...filled(v), schoolId: id } }); await people.reload(); }} />}>
            <Load q={people}>{(l) => <Rows items={l.map((p) => ({ title: p.name, sub: `${p.roleName} · ${p.phone ?? p.email}`, right: <Status value={p.status} /> }))} />}</Load>
          </Card>}>
            <Card title="School details" action={manage && <FormModal label="Edit" size="sm" variant="secondary" title="Edit school" submit="Save" done="School saved" onSubmit={(v) => patch(filled(v) as C["SchoolPatch"])} fields={[
              { label: "Name", name: "name", defaultValue: s.name, required: true, full: true }, { label: "Board", name: "board", type: "select", options: BOARDS, defaultValue: s.board }, { label: "Teaching language", name: "medium", defaultValue: s.medium },
              { label: "District", name: "district", defaultValue: s.district, required: true }, { label: "UDISE code", name: "udiseCode", defaultValue: s.udiseCode ?? "" }, { label: "Address", name: "address", type: "textarea", defaultValue: s.address }]} />}>
              <KV items={[["School code", s.code], ["UDISE code", s.udiseCode ?? "–"], ["Board", s.board], ["Teaching language", s.medium], ["Students expected", num(s.approxStudents)], ["Address", s.address || "–"]]} />
            </Card>
          </Split> },
        { id: "modules", label: "Modules", content: <Card title="Modules" subtitle="A module that is off disappears from the school's menus, and its data stays safe">
            <Load q={features}>{(l) => <div className="grid gap-x-8 md:grid-cols-2">{l.map((f) => <Toggle key={f.module} disabled={!manage} label={f.label} sub={f.needsConsent ? "Works only for children whose parents said yes" : undefined} defaultOn={f.enabled}
              onChange={(on) => void act(() => core(`/schools/${id}/features`, { method: "PUT", body: { modules: { [f.module]: on } } }), `${f.label} is ${on ? "on" : "off"}`).then(() => Promise.all([features.reload(), q.reload()]))} />)}</div>}</Load>
          </Card> },
        ...(billing ? [{ id: "licence", label: "Licence and invoices", content: <Billing school={s} onChange={q.reload} /> }] : []),
        ...(can("audit.view") ? [{ id: "log", label: "Activity", content: <Card><AuditTable schoolId={id} /></Card> }] : []),
      ]} />
    </DetailPage>
  )}</Load>;
}

function Billing({ school: s, onChange }: { school: SchoolRow; onChange: () => Promise<void> }) {
  const licences = useApi<C["LicenceOut"][]>("core", `/schools/${s.id}/licences`);
  const invoices = useList<C["InvoiceOut"]>("core", "/school-invoices", { school_id: s.id });
  const list = usePlans();
  const name = (id: string) => list.find((p) => p.id === id)?.name ?? id;
  const start = s.licenceEndsOn && s.licenceEndsOn >= today() ? addDays(s.licenceEndsOn, 1) : today();
  return (
    <Stack>
      <Card title="Licences" action={<FormModal key={start} label="Renew or change plan" size="sm" title="Renew or change plan" submit="Save licence" done="Licence saved" fields={[
        { label: "Plan", name: "planId", choices: plans(list), defaultValue: s.planId, full: true }, { label: "Starts", name: "startsOn", type: "date", defaultValue: start, required: true }, { label: "Ends", name: "endsOn", type: "date", defaultValue: addDays(start, 364), required: true },
        { label: "Students to bill", name: "students", type: "number", defaultValue: String(s.students || s.approxStudents), required: true }, { label: "Note", name: "note" }]}
        onSubmit={async (v) => { await core(`/schools/${s.id}/licences`, { body: { ...v, students: Number(v.students) } }); await Promise.all([licences.reload(), onChange()]); }} />}>
        <Load q={licences}>{(l) => <DataTable rows={l} empty="No licence yet" columns={[
          { key: "planId", label: "Plan", render: (r) => name(r.planId) }, { key: "startsOn", label: "From", render: (r) => day(r.startsOn) }, { key: "endsOn", label: "To", render: (r) => day(r.endsOn) },
          { key: "students", label: "Students", align: "right" }, { key: "pricePaise", label: "Price a month", align: "right", render: (r) => rupees(r.pricePaise * r.students) },
          { key: "id", label: "", align: "right", render: (r) => r.pricePaise > 0 && <FormModal label="Make invoice" size="sm" variant="secondary" title="Make an invoice" subtitle="Price before GST" submit="Make invoice" done="Invoice made" fields={[{ label: "Period starts", name: "periodStart", type: "date", defaultValue: r.startsOn, required: true }, { label: "Months", name: "months", type: "number", defaultValue: "3", required: true }]}
            onSubmit={async (v) => { await core(`/schools/${s.id}/invoices`, { body: { licenceId: r.id, periodStart: v.periodStart, months: Number(v.months) } }); await invoices.reload(); }} /> },
        ]} />}</Load>
      </Card>
      <Card title="Invoices"><Invoices list={invoices} /></Card>
    </Stack>
  );
}

function Invoices({ list, names }: { list: ReturnType<typeof useList<C["InvoiceOut"]>>; names?: Record<string, string> }) {
  return <ListOf list={list} empty="No invoice yet.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[
    { key: "number", label: "Number" }, ...(names ? [{ key: "schoolId", label: "School", render: (r: C["InvoiceOut"]) => names[r.schoolId] ?? "–" }] : []),
    { key: "periodStart", label: "Period", render: (r) => `${day(r.periodStart)} to ${day(r.periodEnd)}` },
    { key: "amountPaise", label: "Amount", align: "right", render: (r) => rupees(r.amountPaise) }, { key: "dueOn", label: "Due", render: (r) => day(r.dueOn) },
    { key: "status", label: "Status", render: (r) => <Status value={r.status === "due" && r.dueOn < today() ? "overdue" : r.status} /> },
    { key: "id", label: "", align: "right", render: (r) => r.status === "due" && <span className="inline-flex gap-2">
      <FormModal label="Mark paid" size="sm" variant="secondary" title={`${r.number} is paid?`} subtitle="Records money you already received. It does not take a payment." submit="Mark as paid" done="Saved as paid" fields={[{ label: "Bank reference or UTR", name: "reference", required: true, full: true }]} onSubmit={async (v) => { await core(`/school-invoices/${r.id}`, { method: "PATCH", body: { status: "paid", ...v } }); await list.reload(); }} />
      <ConfirmButton size="sm" label="Cancel" danger title={`Cancel ${r.number}?`} text="The school does not have to pay a cancelled invoice." confirm="Cancel invoice" done="Invoice cancelled" onConfirm={async () => { await core(`/school-invoices/${r.id}`, { method: "PATCH", body: { status: "cancelled" } }); await list.reload(); }} /></span> },
  ]} />}</ListOf>;
}

function Plans() {
  const q = useApi<C["PlanOut"][]>("core", "/plans");
  const billing = useMe().can("billing.manage");
  const form = (p?: C["PlanOut"]) => (
    <FormModal key={p?.id ?? "new"} label={p ? "Edit" : "New plan"} size={p ? "sm" : undefined} variant={p ? "secondary" : "primary"} title={p ? `Edit ${p.name}` : "New plan"} subtitle={p ? "Running licences keep their old price" : undefined} submit="Save plan" done="Plan saved" fields={[
      { label: "Name", name: "name", defaultValue: p?.name, required: true }, { label: "Price a student a month (₹)", name: "price", type: "number", defaultValue: p ? String(p.pricePaise / 100) : "", required: true },
      { label: "Shortest term (months)", name: "minTermMonths", type: "number", defaultValue: String(p?.minTermMonths ?? 12) }, { label: "Shows ads to parents", name: "showsAds", choices: [["no", "No"], ["yes", "Yes"]], defaultValue: p?.showsAds ? "yes" : "no" }]}
      onSubmit={async (v) => { await core(p ? `/plans/${p.id}` : "/plans", { method: p ? "PUT" : "POST", body: { name: v.name, pricePaise: Math.round(Number(v.price) * 100), minTermMonths: Number(v.minTermMonths), showsAds: v.showsAds === "yes", active: p?.active ?? true, limits: p?.limits ?? {} } }); await q.reload(); }} />
  );
  return <Page title="Plans" sub="What schools can buy" actions={billing && form()}>
    <Load q={q}>{(l) => <Grid cols={3}>{l.map((p) => <Card key={p.id} title={p.name} action={billing && form(p)}>
      <p className="font-display text-2xl font-bold">{rupees(p.pricePaise)}</p><p className="mb-3 text-xs text-ink-600">a student a month, before GST</p>
      <KV cols={1} items={[["Schools on it", p.schools ?? 0], ["Shortest term", `${p.minTermMonths} months`], ["Ads for parents", p.showsAds ? "Yes" : "No"]]} />
    </Card>)}</Grid>}</Load>
  </Page>;
}

const ImportSchools = () => <Page title="Import schools" sub="Add many schools from one Excel file"><ImportFlow service="core" base="/schools-imports" what="schools" note="Each school starts on the pilot plan, and its admin gets a message." back="/super-admin/institutes" /></Page>;

/* ------------------------------------------------------------------ Users and roles */
function UsersScreen() {
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const list = useList<C["UserOut"]>("core", "/users", { q: useDebounced(text), role, staff_only: true });
  const roles = useApi<C["RoleOut"][]>("core", "/roles");
  const schools = useList<SchoolRow>("core", "/schools", { limit: 100 });
  const { can, me } = useMe();
  const manage = can("users.manage");
  const patch = async (u: C["UserOut"], body: C["UserPatch"]) => { await core(`/users/${u.id}`, { method: "PATCH", body }); await list.reload(); };
  return (
    <Page title="Users and roles" sub="Everyone who works on the platform or in a school" actions={manage && <FormModal label="Invite user" icon={Send} title="Invite a user" subtitle="They sign in with this phone number or email" submit="Send invite" done="User added" fields={[
      { label: "Name", name: "name", required: true, full: true }, { label: "Phone", name: "phone", type: "tel" }, { label: "Email", name: "email", type: "email" },
      { label: "Role", name: "role", choices: (roles.data ?? []).filter((r) => r.key !== "student" && r.key !== "parent").map((r) => [r.key, r.name]) },
      { label: "School", name: "schoolId", choices: [["", "None (Kwark, government, public)"], ...schools.items.map((s): [string, string] => [s.id, s.name])] }]}
      onSubmit={async (v) => { await core("/users", { body: filled(v) }); await list.reload(); }} />}>
      <Tabs tabs={[
        { id: "people", label: "People", content: <Card>
          <div className="mb-3 flex flex-wrap gap-2.5"><SearchBox value={text} onChange={setText} placeholder="Search name, phone or email" className="w-full sm:w-72" />
            <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)} className="h-10 rounded-xl border border-ink-200 bg-white px-3 text-sm"><option value="">All roles</option>{roles.data?.map((r) => <option key={r.id} value={r.key}>{r.name}</option>)}</select></div>
          <ListOf list={list} empty="Nobody matches.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[
            { key: "name", label: "Name", render: (r) => <div><p className="font-medium text-ink-900">{r.name}</p><p className="text-xs text-ink-500">{r.phone ?? r.email}</p></div> },
            { key: "memberships", label: "Works as", render: (r) => r.memberships.map((m) => <p key={m.id} className="text-xs">{m.roleName}{m.schoolName && `, ${m.schoolName}`}</p>) },
            { key: "twoStep", label: "Two-step", render: (r) => (r.twoStep ? "On" : "Off") }, { key: "lastSignInAt", label: "Last sign-in", render: (r) => time(r.lastSignInAt) },
            { key: "status", label: "Status", render: (r) => <Status value={r.status} /> },
            { key: "id", label: "", align: "right", render: (r) => manage && r.id !== me.id && (r.status === "suspended"
              ? <ConfirmButton size="sm" label="Allow again" title={`Let ${r.name} sign in again?`} text="Their roles stay as they were." confirm="Allow" done="Done" onConfirm={() => patch(r, { status: "active" })} />
              : <ConfirmButton size="sm" danger label="Suspend" title={`Suspend ${r.name}?`} text="They are signed out everywhere and cannot sign in." confirm="Suspend" done="User suspended" onConfirm={() => patch(r, { status: "suspended" })} />) },
          ]} />}</ListOf>
        </Card> },
        { id: "roles", label: "Roles", content: <RoleEditor /> },
      ]} />
    </Page>
  );
}
const NewRole = () => <Page title="Roles" sub="What each role may see and do"><RoleEditor /></Page>;

function Sessions() {
  const [text, setText] = useState("");
  const list = useList<C["SessionRow"]>("core", "/sessions", { q: useDebounced(text) });
  return <Page title="Who is signed in" sub="End a session when a phone or laptop is lost"><Card>
    <SearchBox value={text} onChange={setText} placeholder="Search a name" className="mb-3 w-full sm:w-72" />
    <ListOf list={list} empty="Nobody is signed in with this name.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[
      { key: "name", label: "Name" }, { key: "device", label: "Device", render: (r) => <span className="line-clamp-1 max-w-xs">{r.device || "Unknown"}</span> }, { key: "ip", label: "Network address" }, { key: "lastUsedAt", label: "Last used", render: (r) => time(r.lastUsedAt) },
      { key: "id", label: "", align: "right", render: (r) => <ConfirmButton size="sm" danger label="Sign out" title={`Sign out ${r.name}?`} text="They need to sign in again on that device." confirm="Sign out" done="Session ended" onConfirm={async () => { await core(`/sessions/${r.id}`, { method: "DELETE" }); await list.reload(); }} /> },
    ]} />}</ListOf>
  </Card></Page>;
}

/* ------------------------------------------------------------------ Platform, security, reports */
function Platform() {
  const q = useApi<C["Check"][]>("core", "/platform/health");
  return <Page title="Platform health" sub="Checked just now" actions={<Button onClick={() => void q.reload()}>Check again</Button>}>
    <Card title="Services"><Load q={q}>{(l) => <HealthRows list={l} />}</Load></Card>
    <Notice>Server load, backups and incident history appear here once the platform runs on its hosting account.</Notice>
  </Page>;
}

export function AuditTable({ schoolId }: { schoolId?: string }): ReactNode {
  const [text, setText] = useState("");
  const list = useList<C["AuditOut"]>("core", "/audit", { q: useDebounced(text), school_id: schoolId });
  return <>
    <SearchBox value={text} onChange={setText} placeholder="Search a person or action" className="mb-3 w-full sm:w-72" />
    <ListOf list={list} empty="Nothing happened yet.">{(rows) => <DataTable pageSize={rows.length} rows={rows} columns={[
      { key: "at", label: "When", render: (r) => time(r.at) }, { key: "actorName", label: "Who", render: (r) => r.actorName || "System" }, { key: "action", label: "What", render: (r) => label(r.action.replace(".", ": ")) },
      { key: "details", label: "Details", render: (r) => <span className="line-clamp-2 max-w-sm break-words text-xs text-ink-600">{Object.entries(r.details).map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`).join(", ")}</span> }, { key: "ip", label: "Network address" },
    ]} />}</ListOf>
  </>;
}

const KINDS: Record<string, string> = { copy: "Wants a copy of their data", deletion: "Wants data deleted" };
function Security() {
  const q = useApi<C["RequestOut"][]>("core", "/dpdp/requests");
  const { can } = useMe();
  const decide = (r: C["RequestOut"], status: C["RequestPatch"]["status"], text: string) => (
    <FormModal label={text} size="sm" variant="secondary" title={text} submit={text} done="Saved" fields={[{ label: "Note for the record", name: "note", type: "textarea", required: status !== "in_progress" }]} onSubmit={async (v) => { await core(`/dpdp/requests/${r.id}`, { method: "PATCH", body: { status, ...filled(v) } }); await q.reload(); }} />
  );
  return <Page title="Security and privacy" sub="Data requests under the DPDP Act, and the activity log">
    <Tabs tabs={[
      { id: "requests", label: "Data requests", count: q.data?.filter((r) => !r.closedAt).length, content: <Card>
        <Notice>Closing a request here records the decision. The copy or the deletion itself is still done by hand.</Notice>
        <div className="h-3" /><Load q={q}>{(l) => <DataTable rows={l} empty="No request yet" columns={[
          { key: "askedBy", label: "Who" }, { key: "kind", label: "Request", render: (r) => KINDS[r.kind] ?? r.kind }, { key: "createdAt", label: "Asked", render: (r) => time(r.createdAt) }, { key: "note", label: "Note" }, { key: "status", label: "Status", render: (r) => <Status value={r.status} /> },
          { key: "id", label: "", align: "right", render: (r) => can("dpdp.manage") && !r.closedAt && <span className="inline-flex gap-2">{r.status === "open" && decide(r, "in_progress", "Start")}{decide(r, "done", "Done")}{decide(r, "rejected", "Reject")}</span> },
        ]} />}</Load></Card> },
      { id: "log", label: "Activity log", content: <Card><AuditTable /></Card> },
    ]} />
  </Page>;
}

function Finance() {
  const [status, setStatus] = useState("All");
  const invoices = useList<C["InvoiceOut"]>("core", "/school-invoices", { status: status === "All" ? "" : status.toLowerCase() });
  const schools = useList<SchoolRow>("core", "/schools", { limit: 100 });
  const o = useApi<C["Overview"]>("core", "/platform/overview").data;
  return <Page title="School invoices" sub="Licence money from schools. Marketplace money comes with the marketplace service.">
    {o && <Stats cols={3}><Stat label="Billed this year" value={rupees(o.billedPaise)} /><Stat label="Collected" value={rupees(o.collectedPaise)} /><Stat label="Still to collect" value={rupees(o.billedPaise - o.collectedPaise)} icon={Building2} /></Stats>}
    <Card><div className="mb-3"><Chips options={["All", "Due", "Paid", "Cancelled"]} value={status} onChange={setStatus} /></div><Invoices list={invoices} names={Object.fromEntries(schools.items.map((s) => [s.id, s.name]))} /></Card>
  </Page>;
}

export const screens = { "": Overview, institutes: Institutes, users: UsersScreen, platform: Platform, security: Security, finance: Finance };
export const details = { institutes: SchoolDetail };
export const pages = { "institutes/onboard": () => <Page title="Add a school" sub="Fill in one form. The school admin finishes the rest."><Card><AddSchool /></Card></Page>, "institutes/import": ImportSchools, "institutes/plans": Plans, "users/new-role": NewRole, "users/sessions": Sessions };
