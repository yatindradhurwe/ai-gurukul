"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import { Badge, Card, FormModal, Notice, Rows, Segmented, Stack, Toggle } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { Load, Status, useAct, useApi } from "@ai-gurukul/ui-components/live";
import { core, query, type C } from "@ai-gurukul/api-client/client";
import { time } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";
import { ChildAttendance, ChildCards, ChildToday, WeekGrid } from "@ai-gurukul/ui-components/shared/erp-classes";
import { MyLeave } from "@ai-gurukul/ui-components/shared/erp-people";

/** Shows one child at a time, with a switch when there are more. */
function WithChild({ title, sub, children }: { title: string; sub: string; children: (c: C["Child"]) => React.ReactNode }) {
  const { me } = useMe();
  const [id, setId] = useState(me.children[0]?.studentId);
  const c = me.children.find((x) => x.studentId === id);
  if (!c) return <Page title={title}><Notice>No child is linked to your phone number yet. Ask the school to add your number.</Notice></Page>;
  const name = (x: C["Child"]) => `${x.name} (${x.classLabel})`;
  return <Page title={title} sub={sub} actions={me.children.length > 1 && <Segmented label="Child" options={me.children.map(name)} value={name(c)} onChange={(v) => setId(me.children.find((x) => name(x) === v)!.studentId)} />}><div key={c.studentId}>{children(c)}</div></Page>;
}

const Home = () => { const { me } = useMe(); return <WithChild title={`Hello, ${me.name}`} sub={me.active?.schoolName ?? ""}>{(c) => <Split side={<ChildAttendance id={c.studentId} />}><Card><p className="font-display text-lg font-bold">{c.name}</p><p className="text-sm text-ink-600">Class {c.classLabel}</p></Card><ChildToday id={c.studentId} /></Split>}</WithChild>; };
const ProgressPage = () => <WithChild title="Progress" sub="Report cards and the week">{(c) => <Stack><ChildCards id={c.studentId} /><Card title="Timetable"><WeekGrid by={{ student_id: c.studentId }} /></Card></Stack>}</WithChild>;
const Leave = () => { const { me } = useMe(); return <MyLeave kids={me.children} />; };

function Consent() {
  const q = useApi<C["ConsentOut"][]>("core", "/consents");
  const { act } = useAct();
  return <Page title="Consent centre" sub="You decide how your child's data is used. You can change your answer at any time.">
    <Load q={q}>{(l) => <>{[...new Set(l.map((c) => c.studentId))].map((id) => <Card key={id} title={l.find((c) => c.studentId === id)!.studentName}>
      <div className="divide-y divide-ink-100">{l.filter((c) => c.studentId === id).map((c) => <Toggle key={`${c.purpose}${c.granted}`} label={c.label} defaultOn={c.granted} sub={c.changedAt ? `Changed ${time(c.changedAt)}` : "Not answered, so it is off"}
        onChange={(on) => void act(async () => q.set(on ? await core("/consents", { body: { studentId: id, purpose: c.purpose } }) : await core(`/consents${query({ student_id: id, purpose: c.purpose })}`, { method: "DELETE" })), on ? "You said yes" : "Consent taken back").then((ok) => { if (!ok) void q.reload(); })} />)}</div></Card>)}
      {!l.length && <Notice>No child is linked to your phone number yet.</Notice>}</>}</Load>
  </Page>;
}
function ConsentHistory() {
  const q = useApi<C["ConsentRow"][]>("core", "/consents/history");
  const { me } = useMe();
  const label = useApi<C["ConsentOut"][]>("core", "/consents").data ?? [];
  return <Page title="Consent history" sub="Every answer you gave"><Card><Load q={q}>{(l) => l.length ? <Rows items={l.map((r) => ({ icon: Shield, title: label.find((x) => x.purpose === r.purpose)?.label ?? r.purpose, sub: `${me.children.find((c) => c.studentId === r.studentId)?.name ?? ""} · ${time(r.at)}`, right: <Badge tone={r.granted ? "green" : "gray"}>{r.granted ? "Yes" : "Taken back"}</Badge> }))} /> : <p className="text-sm">No answer yet.</p>}</Load></Card></Page>;
}
function MyData() {
  const q = useApi<C["RequestOut"][]>("core", "/dpdp/requests");
  const { me } = useMe();
  return <Page title="Your data" sub="Ask for a copy of your data, or ask us to delete it" actions={<FormModal label="New request" title="Ask about your data" submit="Send request" done="Request sent" fields={[{ label: "What do you want?", name: "kind", choices: [["copy", "A copy of the data"], ["deletion", "Delete the data"]] }, { label: "About", name: "studentId", choices: [["", "Me"], ...me.children.map((c): [string, string] => [c.studentId, c.name])] }, { label: "Note", name: "note", type: "textarea" }]} onSubmit={async (v) => { await core("/dpdp/requests", { body: { ...v, studentId: v.studentId || null } }); await q.reload(); }} />}>
    <Card><Load q={q}>{(l) => l.length ? <Rows items={l.map((r) => ({ title: r.kind === "copy" ? "Copy of the data" : "Delete the data", sub: `${time(r.createdAt)}${r.note ? ` · ${r.note}` : ""}`, right: <Status value={r.status} /> }))} /> : <p className="text-sm">You have not asked for anything.</p>}</Load></Card>
  </Page>;
}

export const screens = { "": Home, progress: ProgressPage, consent: Consent };
export const pages = { "notices/leave": Leave, "consent/history": ConsentHistory, "consent/data": MyData };
