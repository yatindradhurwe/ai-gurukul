"use client";

import { useState } from "react";
import { Lock, Plus } from "lucide-react";
import { Badge, Button, Card, Notice, Rows } from "@ai-gurukul/ui-components/ui";
import { FormModal, Field, Input, Choice, Modal } from "@ai-gurukul/ui-components/ui";
import { Load, useAct, useApi } from "@ai-gurukul/ui-components/live";
import { core, type C } from "@ai-gurukul/api-client/client";
import { useMe } from "@ai-gurukul/authentication/session";

type Permission = { key: string; label: string; group: string };
type Role = C["RoleOut"];

function Boxes({ all, on }: { all: Permission[]; on: string[] }) {
  return <>{[...new Set(all.map((p) => p.group))].map((g) => (
    <fieldset key={g}><legend className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-500">{g}</legend>
      <div className="grid gap-x-4 sm:grid-cols-2">{all.filter((p) => p.group === g).map((p) => <label key={p.key} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" name="permissions" value={p.key} defaultChecked={on.includes(p.key)} className="h-4 w-4 accent-brand-600" />{p.label}</label>)}</div>
    </fieldset>
  ))}</>;
}

/** Lists the roles and lets people with the right change what each may do. */
export function RoleEditor() {
  const roles = useApi<Role[]>("core", "/roles");
  const perms = useApi<Permission[]>("core", "/permissions");
  const [open, setOpen] = useState<Role | null>(null);
  const [from, setFrom] = useState("teacher");
  const { can, me } = useMe();
  const { act, busy } = useAct();
  const manage = can("roles.manage"), atSchool = !!me.active?.schoolId;
  return (
    <Load q={roles}>{(list) => (
      <Card title="Roles" action={manage && perms.data && <FormModal wide label="New role" icon={Plus} size="sm" title="New role" subtitle="Start from a role that is close, then change the ticks" submit="Create role" done="Role created"
        onSubmit={async (v, data) => { await core("/roles", { body: { name: v.name, copyFrom: v.copyFrom, twoStep: data.has("twoStep"), permissions: data.getAll("permissions") } }); await roles.reload(); }}>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Name *"><Input name="name" required minLength={2} placeholder="e.g. Exam in-charge" /></Field><Field label="Start from" hint="Decides which menu they see"><Choice name="copyFrom" value={from} onChange={(e) => setFrom(e.target.value)} choices={list.map((r) => [r.key, r.name])} /></Field></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="twoStep" defaultChecked className="h-4 w-4 accent-brand-600" />Ask for a code after the password</label>
        <Boxes key={from} all={perms.data} on={list.find((r) => r.key === from)?.permissions ?? []} />
      </FormModal>}>
        {atSchool && manage && <div className="mb-3"><Notice>Changing a standard role makes your school&apos;s own copy. Other schools are not affected.</Notice></div>}
        <Rows items={list.map((r) => ({ title: r.name, sub: `${r.permissions.length} rights${r.twoStep ? " · two-step sign-in" : ""}`, right: <span className="inline-flex items-center gap-2">{!r.isStandard && <Badge tone="violet">Own role</Badge>}{r.key === "super_admin" ? <Badge><Lock className="h-3 w-3" />Fixed</Badge> : <Button size="sm" onClick={() => setOpen(r)}>{manage ? "Edit" : "See"}</Button>}</span> }))} />
        <Modal wide open={!!open} onClose={() => setOpen(null)} title={open?.name} subtitle="What this role may see and do" footer={manage && <><Button onClick={() => setOpen(null)}>Cancel</Button><Button type="submit" form="role-form" variant="primary" disabled={busy}>Save role</Button></>}>
          {open && perms.data && <form id="role-form" className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (await act(() => core(`/roles/${open.id}`, { method: "PATCH", body: { permissions: f.getAll("permissions"), twoStep: f.has("twoStep") } }), "Role saved")) { setOpen(null); await roles.reload(); }
          }}><fieldset disabled={!manage} className="space-y-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="twoStep" defaultChecked={open.twoStep} className="h-4 w-4 accent-brand-600" />Ask for a code after the password</label><Boxes all={perms.data} on={open.permissions} /></fieldset></form>}
        </Modal>
      </Card>
    )}</Load>
  );
}
