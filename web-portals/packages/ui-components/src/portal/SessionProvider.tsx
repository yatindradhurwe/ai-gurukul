"use client";

import { useState, type ReactNode } from "react";
import { core } from "@ai-gurukul/api-client/client";
import { SessionContext, useSignedIn } from "@ai-gurukul/authentication/session";
import { LIVE } from "@ai-gurukul/utilities/config";
import { Button, Field, Input, Notice } from "@ai-gurukul/ui-components/ui";

/** Shows a panel only to someone who is signed in. In the sample-data demo everyone may look. */
export function SessionProvider({ panelId, children }: { panelId: string; children: ReactNode }) {
  return LIVE ? <Live panelId={panelId}>{children}</Live> : <>{children}</>;
}

function Live({ panelId, children }: { panelId: string; children: ReactNode }) {
  const { session, panel, wrong, problem, retry } = useSignedIn(panelId);
  if (problem) return <Centre><p className="font-semibold">{problem}</p><Button className="mt-4" variant="primary" onClick={retry}>Try again</Button></Centre>;
  if (!session || (wrong && panel)) return <Centre><p aria-busy="true">Opening AI Gurukul…</p></Centre>;
  if (!panel) return <Centre><p>Your account has no active role. Ask your school or Kwark to add one.</p><Button className="mt-4" href="/login">Back to sign in</Button></Centre>;
  if (session.me.mustChangePassword) return <NewPassword onDone={session.reload} />;
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

const Centre = ({ children }: { children: ReactNode }) => <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center text-sm text-ink-700">{children}</div>;

function NewPassword({ onDone }: { onDone: () => Promise<void> }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-pop ring-1 ring-ink-200/60"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (f.get("next") !== f.get("again")) return setError("The two new passwords are not the same.");
          setBusy(true); setError("");
          try {
            await core("/auth/password/change", { body: { currentPassword: f.get("current"), newPassword: f.get("next") } });
            await onDone();
          } catch (x) { setError((x as Error).message); setBusy(false); }
        }}
      >
        <h1 className="font-display text-xl font-bold">Choose your own password</h1>
        <p className="text-sm text-ink-600">You signed in with a temporary password. Pick a new one that only you know.</p>
        {error && <div role="alert"><Notice tone="red">{error}</Notice></div>}
        <Field label="Temporary password"><Input name="current" type="password" required autoComplete="current-password" /></Field>
        <Field label="New password" hint="At least 10 characters"><Input name="next" type="password" minLength={10} required autoComplete="new-password" /></Field>
        <Field label="Type it again"><Input name="again" type="password" minLength={10} required autoComplete="new-password" /></Field>
        <Button type="submit" variant="primary" full size="lg" disabled={busy}>Save password</Button>
      </form>
    </div>
  );
}
