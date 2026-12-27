"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { LIVE } from "@ai-gurukul/utilities/config";
import { SampleNotice } from "@ai-gurukul/ui-components/live";
import { Button } from "@ai-gurukul/ui-components/ui";
import type { CommonProps } from "./common";

type Any = ComponentType<{ id?: string }>;
/** What a panel's file may export. `live` replaces the sample screen of the same name when the real services are on. */
export type PanelModule = Partial<Record<"screens" | "pages" | "details", Record<string, ComponentType<{ id: string }> | ComponentType>>>;
export type Part = "screens" | "pages" | "live";
/** Brings one part of a panel: the host fetches it from the portal's own server, a portal has it in its own code. */
export type LoadPart = (panel: string, part: Part) => Promise<PanelModule>;

function Loading() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4">
      <div className="h-8 w-64 rounded-lg bg-ink-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-xl bg-ink-100" />)}</div>
      <div className="h-72 rounded-xl bg-ink-100" />
    </div>
  );
}

function LoadFailed() {
  return (
    <div role="alert" className="rounded-xl bg-white p-6 text-center text-sm text-ink-700 ring-1 ring-ink-200/60">
      <p className="font-semibold">This screen could not be opened. Check your internet and try again.</p>
      <Button className="mt-4" variant="primary" onClick={() => location.reload()}>Try again</Button>
    </div>
  );
}

const commonCache: Record<string, ComponentType<CommonProps>> = {};
/** Renders a page every panel has: profile, notifications or help. */
export function CommonHost({ panel, page }: { panel: string; page: string }) {
  commonCache[page] ??= dynamic(() => (LIVE && page !== "help" ? import("./common-live") : import("./common")).then((m) => m.common[page]), { loading: Loading });
  const S = commonCache[page];
  return <S panel={panel} />;
}

/** Makes the component that shows any screen of a panel. `ssr` false = only the browser loads it. */
export function createScreenHost(load: LoadPart, ssr: boolean) {
  async function find(panel: string, kind: "screens" | "pages" | "details", key: string): Promise<Any> {
    if (LIVE) {
      const real = (await load(panel, "live"))[kind]?.[key];
      if (real) return real as Any;
    }
    const sample = await load(panel, kind === "pages" ? "pages" : "screens");
    const S = (sample[kind]?.[key] as Any | undefined) ?? (() => <p>Screen not built yet.</p>);
    if (!LIVE) return S;
    return function Sample(props) { return <><SampleNotice /><S {...props} /></>; };
  }

  /** One panel that cannot be loaded must not take the menu and the other screens down with it. */
  async function pick(...args: Parameters<typeof find>): Promise<Any> {
    try {
      return await find(...args);
    } catch (e) {
      if (typeof window === "undefined") throw e;
      console.error(e);
      return LoadFailed;
    }
  }

  const cache: Record<string, Any> = {};
  /** /student/homework is a screen, /student/homework/test a page, /school-admin/students/<id> the details of one record. */
  return function ScreenHost({ panel, slug, page, id }: { panel: string; slug: string; page?: string; id?: string }) {
    const [kind, key] = page ? ["pages", `${slug}/${page}`] as const : [id === undefined ? "screens" : "details", slug] as const;
    const name = `${panel}:${kind}:${key}`;
    cache[name] ??= dynamic(() => pick(panel, kind, key), { loading: Loading, ssr });
    const S = cache[name];
    return <S id={id} />;
  };
}
