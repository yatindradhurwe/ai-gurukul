"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Button, Field, Input, Notice } from "@/components/ui";
import { ApiProblem, core, setToken, type C } from "./client";
import { LIVE } from "./config";

export type Me = C["MeOut"];
type Ctx = {
  me: Me;
  can: (permission: string) => boolean;
  reload: () => Promise<void>;
  /** changes the active school or role and opens its panel */
  switchTo: (membershipId: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const SessionContext = createContext<Ctx | null>(null);

/** The signed-in person, or null in the sample-data demo. */
export const useSession = () => useContext(SessionContext);
/** For live screens, which only render once someone is signed in. */
export function useMe() {
  const s = useSession();
  if (!s) throw new Error("useMe needs a signed-in person");
  return s;
}

export function SessionProvider({ panelId, children }: { panelId: string; children: ReactNode }) {
  return LIVE ? <Live panelId={panelId}>{children}</Live> : <>{children}</>;
}

function Live({ panelId, children }: { panelId: string; children: ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [problem, setProblem] = useState("");
  const toLogin = useCallback(() => router.replace(`/login?next=${encodeURIComponent(location.pathname)}`), [router]);

  const reload = useCallback(async () => {
    try {
      setMe(await core<Me>("/me"));
      setProblem("");
    } catch (e) {
      if (e instanceof ApiProblem && e.status === 401) toLogin();
      else setProblem(e instanceof Error ? e.message : "Something went wrong.");
    }
  }, [toLogin]);

  useEffect(() => {
    void reload();
    window.addEventListener("signed-out", toLogin);
    return () => window.removeEventListener("signed-out", toLogin);
  }, [reload, toLogin]);

  const panel = me?.active?.panel;
  const wrong = !!me && panel !== panelId;
  useEffect(() => {
    if (wrong && panel) router.replace(`/${panel}`);
  }, [wrong, panel, router]);

  if (problem) return <Centre><p className="font-semibold">{problem}</p><Button className="mt-4" variant="primary" onClick={() => { setProblem(""); void reload(); }}>Try again</Button></Centre>;
  if (!me || (wrong && panel)) return <Centre><p aria-busy="true">Opening AI Gurukul…</p></Centre>;
  if (!panel) return <Centre><p>Your account has no active role. Ask your school or Kwark to add one.</p><Button className="mt-4" href="/login">Back to sign in</Button></Centre>;
  if (me.mustChangePassword) return <NewPassword onDone={reload} />;

  const value: Ctx = {
    me,
    can: (p) => me.permissions.includes(p),
    reload,
    switchTo: async (membershipId) => {
      const t = await core<C["Tokens"]>("/me/switch", { body: { membershipId } });
      setToken(t);
      // A full load drops every cached answer that belonged to the other school.
      location.assign(`/${t.panel}`);
    },
    signOut: async () => {
      await core("/auth/logout", { method: "POST" }).catch(() => {});
      location.assign("/login");
    },
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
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
