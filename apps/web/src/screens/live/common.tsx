"use client";

import type { ComponentType } from "react";
import { Bell, Smartphone } from "lucide-react";
import { Avatar, Card, ConfirmButton, Empty, FormModal, KV, Rows, Toggle } from "@/components/ui";
import { Page, Split } from "@/components/kit";
import { Load, useAct, useApi } from "@/components/live";
import { core, type C } from "@/lib/live/client";
import { time } from "@/lib/live/format";
import { useMe } from "@/lib/live/session";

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

const Inbox = () => <Page narrow title="Notifications" sub="Messages for you"><Card><Empty icon={Bell} title="No notifications" text="Notifications start when the messaging service is connected." /></Card></Page>;

export const common: Record<string, ComponentType<{ panel: string }>> = { me: Me, inbox: Inbox };
