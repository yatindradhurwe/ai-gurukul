"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { CommonProps } from "./pages/common";
import { LIVE } from "@/lib/live/config";
import { SampleNotice } from "@/components/live";

type Mod = { screens: Record<string, ComponentType>; details?: Record<string, ComponentType<{ id: string }>> };

function Loading() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4">
      <div className="h-8 w-64 rounded-lg bg-ink-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-xl bg-ink-100" />)}</div>
      <div className="h-72 rounded-xl bg-ink-100" />
    </div>
  );
}

const LOADERS: Record<string, () => Promise<Mod>> = {
  "super-admin": () => import("./super-admin"),
  "school-admin": () => import("./school-admin"),
  principal: () => import("./principal"),
  teacher: () => import("./teacher"),
  counsellor: () => import("./counsellor"),
  student: () => import("./student"),
  parent: () => import("./parent"),
  learner: () => import("./learner"),
  provider: () => import("./provider"),
  seller: () => import("./seller"),
  government: () => import("./government"),
  driver: () => import("./driver"),
  warden: () => import("./warden"),
  classroom: () => import("./classroom"),
};

type PageMod = { pages: Record<string, ComponentType> };
/** Sub-pages of each panel, listed in lib/pages.ts. */
const PAGE_LOADERS: Record<string, () => Promise<PageMod>> = {
  "super-admin": () => import("./pages/super-admin"),
  "school-admin": () => import("./pages/school-admin"),
  principal: () => import("./pages/principal"),
  teacher: () => import("./pages/teacher"),
  counsellor: () => import("./pages/counsellor"),
  student: () => import("./pages/student"),
  parent: () => import("./pages/parent"),
  learner: () => import("./pages/learner"),
  provider: () => import("./pages/provider"),
  seller: () => import("./pages/seller"),
  government: () => import("./pages/government"),
  driver: () => import("./pages/driver"),
  warden: () => import("./pages/warden"),
  classroom: () => import("./pages/classroom"),
};
/** Screens that work with the real services. They replace the sample screen of the same name when LIVE is on. */
type LiveMod = Partial<Mod & PageMod>;
const LIVE_LOADERS: Record<string, () => Promise<LiveMod>> = {
  "super-admin": () => import("./live/super-admin"),
  "school-admin": () => import("./live/school-admin"),
  principal: () => import("./live/principal"),
  teacher: () => import("./live/teacher"),
  counsellor: () => import("./live/counsellor"),
  student: () => import("./live/student"),
  parent: () => import("./live/parent"),
};
type Any = ComponentType<{ id?: string }>;
async function pick(panel: string, kind: keyof LiveMod, key: string, sample: () => Promise<Any | undefined>): Promise<Any> {
  if (LIVE) {
    const real = (await LIVE_LOADERS[panel]?.())?.[kind]?.[key];
    if (real) return real as Any;
  }
  const S = (await sample()) ?? (() => <p>Screen not built yet.</p>);
  if (!LIVE) return S;
  return function Sample(props) { return <><SampleNotice /><S {...props} /></>; };
}

const pageCache: Record<string, ComponentType> = {};

/** Renders a sub-page such as /student/homework/test. */
export function SubPageHost({ panel, page }: { panel: string; page: string }) {
  const key = `${panel}/${page}`;
  pageCache[key] ??= dynamic(() => pick(panel, "pages", page, () => PAGE_LOADERS[panel]().then((m) => m.pages[page])), { loading: Loading });
  const S = pageCache[key];
  return <S />;
}

const commonCache: Record<string, ComponentType<CommonProps>> = {};
/** Renders a page every panel has: profile, notifications or help. */
export function CommonHost({ panel, page }: { panel: string; page: string }) {
  commonCache[page] ??= dynamic(() => (LIVE && page !== "help" ? import("./live/common") : import("./pages/common")).then((m) => m.common[page]), { loading: Loading });
  const S = commonCache[page];
  return <S panel={panel} />;
}

const cache: Record<string, ComponentType<{ id?: string }>> = {};
function get(panel: string, slug: string, detail: boolean) {
  const key = `${panel}/${slug}${detail ? "/:id" : ""}`;
  if (!cache[key]) {
    cache[key] = dynamic(() => pick(panel, detail ? "details" : "screens", slug, async () => {
      const m = await LOADERS[panel]();
      return (detail ? m.details?.[slug] : m.screens[slug]) as Any | undefined;
    }), { loading: Loading });
  }
  return cache[key];
}

/** Renders a panel screen, or the detail page for one record when an id is given. */
export function ScreenHost({ panel, slug, id }: { panel: string; slug: string; id?: string }) {
  const S = get(panel, slug, id !== undefined);
  return <S id={id} />;
}
