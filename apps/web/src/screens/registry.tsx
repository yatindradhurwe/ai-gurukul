"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { CommonProps } from "./pages/common";
import { LIVE } from "@/lib/live/config";
import { loadPanel } from "@/federation/remotes";
import { SampleNotice } from "@/components/live";
import { Button } from "@/components/ui";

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

// In the browser a panel comes from its own remote (see federation/remotes.ts). Its code is used directly in two places:
// on the server, which pre-renders the first HTML, and in `npm run dev`, for hot reload.
// The condition must stay inline: it is what keeps the panels out of the website's own browser files.
const LOADERS: Record<string, () => Promise<Mod>> | null = typeof window === "undefined" || process.env.NODE_ENV === "development" ? {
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
} : null;

type PageMod = { pages: Record<string, ComponentType> };
/** Sub-pages of each panel, listed in lib/pages.ts. */
const PAGE_LOADERS: Record<string, () => Promise<PageMod>> | null = typeof window === "undefined" || process.env.NODE_ENV === "development" ? {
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
} : null;
/** Screens that work with the real services. They replace the sample screen of the same name when LIVE is on. */
type LiveMod = Partial<Mod & PageMod>;
const LIVE_LOADERS: Record<string, () => Promise<LiveMod>> | null = typeof window === "undefined" || process.env.NODE_ENV === "development" ? {
  "super-admin": () => import("./live/super-admin"),
  "school-admin": () => import("./live/school-admin"),
  principal: () => import("./live/principal"),
  teacher: () => import("./live/teacher"),
  counsellor: () => import("./live/counsellor"),
  student: () => import("./live/student"),
  parent: () => import("./live/parent"),
} : null;
/** Panels that have a file in ./live. */
const HAS_LIVE = ["super-admin", "school-admin", "principal", "teacher", "counsellor", "student", "parent"];

const screensOf = (panel: string) => (LOADERS ? LOADERS[panel]() : loadPanel<Mod>(panel, "screens"));
const pagesOf = (panel: string) => (PAGE_LOADERS ? PAGE_LOADERS[panel]() : loadPanel<PageMod>(panel, "pages"));
async function liveOf(panel: string): Promise<LiveMod | undefined> {
  if (!HAS_LIVE.includes(panel)) return undefined;
  return LIVE_LOADERS ? LIVE_LOADERS[panel]() : loadPanel<LiveMod>(panel, "live");
}

function LoadFailed() {
  return (
    <div role="alert" className="rounded-xl bg-white p-6 text-center text-sm text-ink-700 ring-1 ring-ink-200/60">
      <p className="font-semibold">This screen could not be opened. Check your internet and try again.</p>
      <Button className="mt-4" variant="primary" onClick={() => location.reload()}>Try again</Button>
    </div>
  );
}

type Any = ComponentType<{ id?: string }>;
async function find(panel: string, kind: keyof LiveMod, key: string, sample: () => Promise<Any | undefined>): Promise<Any> {
  if (LIVE) {
    const real = (await liveOf(panel))?.[kind]?.[key];
    if (real) return real as Any;
  }
  const S = (await sample()) ?? (() => <p>Screen not built yet.</p>);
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

const pageCache: Record<string, ComponentType> = {};

/** Renders a sub-page such as /student/homework/test. */
export function SubPageHost({ panel, page }: { panel: string; page: string }) {
  const key = `${panel}/${page}`;
  pageCache[key] ??= dynamic(() => pick(panel, "pages", page, () => pagesOf(panel).then((m) => m.pages[page])), { loading: Loading });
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
      const m = await screensOf(panel);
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
