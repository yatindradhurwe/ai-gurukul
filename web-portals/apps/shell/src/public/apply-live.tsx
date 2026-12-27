"use client";

import { useEffect, useState } from "react";
import { Button, Card, Field, FormFields, Input, Notice } from "@ai-gurukul/ui-components/ui";
import { Load, useApi } from "@ai-gurukul/ui-components/live";
import { filled, school } from "@ai-gurukul/api-client/client";
import { APPLICATION_FIELDS } from "@ai-gurukul/ui-components/shared/erp-forms";

/** The public admission form. Each school shares its own link: /apply?school=<school code> */
export function LiveApply() {
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => setCode(new URLSearchParams(location.search).get("school") ?? ""), []);
  const info = useApi<{ name: string; board: string; district: string }>("school", code ? `/public/schools/${encodeURIComponent(code)}` : null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [number, setNumber] = useState("");
  if (code === null) return null;
  if (!code) return (
    <Card title="Which school?"><form className="max-w-sm space-y-3" onSubmit={(e) => { e.preventDefault(); setCode(String(new FormData(e.currentTarget).get("code")).trim()); }}><Field label="School code" hint="The school can tell you"><Input name="code" required placeholder="kv-durg" /></Field><Button type="submit" variant="primary">Open the form</Button></form></Card>
  );
  if (number) return <Card title="Form sent. Thank you!"><p className="text-sm">Your number is <b>{number}</b>. Please keep it. The school will call you about the next step.</p></Card>;
  return (
    <Load q={info}>{(s) => (
      <Card title={s.name} subtitle={`${s.board} · ${s.district}`}>
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true); setError("");
          try {
            const v = filled(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
            delete v.agree;
            setNumber((await school<{ number: string }>(`/public/schools/${encodeURIComponent(code)}/admissions`, { body: v, anonymous: true })).number);
          } catch (x) { setError((x as Error).message); } finally { setBusy(false); }
        }}>
          {error && <div role="alert"><Notice tone="red">{error}</Notice></div>}
          <FormFields fields={APPLICATION_FIELDS()} />
          <label className="flex items-start gap-2.5 text-sm"><input type="checkbox" name="agree" required className="mt-0.5 h-4 w-4 accent-brand-600" />I agree that the school may use these details for admission only.</label>
          <Button type="submit" variant="primary" disabled={busy}>{busy ? "Sending…" : "Send form"}</Button>
        </form>
      </Card>
    )}</Load>
  );
}
