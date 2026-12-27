"use client";

import type { ComponentType } from "react";
import { Bell, Smartphone } from "lucide-react";
import { Avatar, Button, Card, ConfirmButton, Empty, FormModal, KV, Rows, Toggle } from "@ai-gurukul/ui-components/ui";
import { Page, Split } from "@ai-gurukul/ui-components/kit";
import { ListOf, Load, useAct, useApi, useList } from "@ai-gurukul/ui-components/live";
import { core, notifications, type C, type N } from "@ai-gurukul/api-client/client";
import { time } from "@ai-gurukul/utilities/format";
import { useMe } from "@ai-gurukul/authentication/session";

function Me() {
  const { me, reload } = useMe();
  const sessions = useApi<C["SessionOut"][]>("core", "/me/sessions");
  const { act } = useAct();
  const isStudent = !!me.studentId;
  return (
    <Page title="My profile" sub={`${me.active?.roleName} · ${me.active?.schoolName ?? "Kwark"}`}>
      <Split side={<Card title="Signed in on">
        <Load q={sessions}>{(list) => <Rows items={list.map((s) => ({
          icon: Smartphone, title: s.device || "Unknown device", sub: s.current ? "This device" : `${s.ip} · ${time(s.lastUsedAt)}`,
          right: !s.current && <ConfirmButton size="sm" label="Sign out" title="Sign out this device?" text={s.device} confirm="Sign out" done="Device signed out" onConfirm={async () => { await core(`/me/sessions/${s.id}`, { method: "DELETE" }); await sessions.reload(); }} />,
        }))} />}</Load>
      </Card>}>
        <Card title="Your details" action={!isStudent && <FormModal label="Change name" size="sm" variant="secondary" title="Change your name" submit="Save" done="Name saved" fields={[{ label: "Name", name: "name", defaultValue: me.name, required: true, full: true }]} onSubmit={async (v) => { await core("/me", { method: "PATCH", body: v }); await reload(); }} />}>
          <div className="mb-4 flex items-center gap-4"><Avatar name={me.name} size={56} /><p className="font-display text-lg font-bold">{me.name}</p></div>
          <KV items={[["Phone", me.phone ?? "–"], ["Email", me.email ?? "–"], ["Language", me.language], ["Role", me.active?.roleName ?? "–"]]} />
          <p className="mt-3 text-xs text-ink-600">Your phone and email are how you sign in. Ask your school to change them.</p>
        </Card>
        <Card title="Sign-in and safety">
          {!isStudent && <Toggle label="Two-step sign-in" sub="Asks for a code after your password" defaultOn={me.twoStep} onChange={(on) => void act(() => core("/me", { method: "PATCH", body: { twoStep: on } }), "Saved").then(reload)} />}
          <div className="mt-2"><FormModal label="Change password" variant="secondary" title="Change password" subtitle="Your other devices will be signed out" submit="Save password" done="Password changed" fields={[{ label: "Current password", name: "currentPassword", type: "password", required: true }, { label: "New password", name: "newPassword", type: "password", hint: "At least 10 characters", required: true }]} onSubmit={async (v) => { await core("/auth/password/change", { body: v }); await sessions.reload(); }} /></div>
          {!isStudent && <p className="mt-2 text-xs text-ink-600">No password yet? Use &quot;Forgot password&quot; on the sign-in page to set one.</p>}
        </Card>
      </Split>
    </Page>
  );
}

const AUDIENCE: [string, string][] = [["everyone", "Everyone"], ["teacher", "Teachers"], ["student", "Students"], ["parent", "Parents"], ["principal", "Principal"], ["counsellor", "Counsellors"], ["accountant", "Accountants"], ["transport_manager", "Transport managers"], ["driver", "Drivers"], ["warden", "Wardens"], ["school_admin", "School admins"]];

function SchoolInbox() {
  const { can } = useMe();
  const list = useList<N["InboxItem"]>("notifications", "/inbox");
  const { act, busy } = useAct();
  const fresh = list.items.filter((m) => !m.read).map((m) => m.id);
  const read = (ids: string[]) => act(async () => {
    for (let i = 0; i < ids.length; i += 200) await notifications("/inbox/read", { body: { ids: ids.slice(i, i + 200) } });
    await list.reload();
    window.dispatchEvent(new Event("inbox-changed"));
  });
  return (
    <Page narrow title="Notifications" sub="Messages for you" actions={<>
      {fresh.length > 0 && <Button disabled={busy} onClick={() => void read(fresh)}>Mark these as read</Button>}
      {can("notices.send") && <FormModal label="Send a notice" title="Send a notice" subtitle="People see it in their notifications" submit="Send" done="Notice sent" fields={[
        { label: "Send to", name: "audience", choices: AUDIENCE, required: true, full: true }, { label: "Title", name: "title", required: true, full: true }, { label: "Message", name: "body", type: "textarea" },
      ]} onSubmit={async (v) => { await notifications("/notices", { body: { title: v.title, body: v.body, audience: [v.audience] } }); await list.reload(); window.dispatchEvent(new Event("inbox-changed")); }} />}
    </>}>
      <Card>
        <ListOf list={list} empty="Notices from your school will show here.">{(items) => <Rows items={items.map((m) => ({
          icon: Bell, title: m.title,
          sub: <>{m.body && <span className="block whitespace-pre-line">{m.body}</span>}{[m.fromName, time(m.createdAt)].filter(Boolean).join(" · ")}</>,
          right: !m.read && <Button size="sm" disabled={busy} onClick={() => void read([m.id])}>Mark as read</Button>,
        }))} />}</ListOf>
      </Card>
    </Page>
  );
}

function Inbox() {
  const { me } = useMe();
  if (me.active?.schoolId) return <SchoolInbox />;
  return <Page narrow title="Notifications" sub="Messages for you"><Card><Empty icon={Bell} title="No notifications" text="Notifications belong to a school. Your account is not part of one." /></Card></Page>;
}

export const common: Record<string, ComponentType<{ panel: string }>> = { me: Me, inbox: Inbox };
