"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiProblem, core, setToken, type C } from "@ai-gurukul/api-client/client";
import { can } from "@ai-gurukul/permissions/can";

export type Me = C["MeOut"];
export type Session = {
  me: Me;
  can: (permission: string) => boolean;
  reload: () => Promise<void>;
  /** changes the active school or role and opens its panel */
  switchTo: (membershipId: string) => Promise<void>;
  signOut: () => Promise<void>;
};
/** Filled by SessionProvider in ui-components/portal. One copy for the page: the host gives it to every portal. */
export const SessionContext = createContext<Session | null>(null);

/** The signed-in person, or null in the sample-data demo. */
export const useSession = () => useContext(SessionContext);
/** For live screens, which only render once someone is signed in. */
export function useMe() {
  const s = useSession();
  if (!s) throw new Error("useMe needs a signed-in person");
  return s;
}

/** Loads the signed-in person. Sends them to /login when nobody is signed in, and to their own panel when this is another one. */
export function useSignedIn(panelId: string) {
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

  const session: Session | null = me && {
    me,
    can: (p) => can(me, p),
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
  const retry = () => { setProblem(""); void reload(); };
  return { session, panel, wrong, problem, retry };
}
