import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PANELS, findItem, getPanel, navItems } from "@/lib/panels";
import { DETAIL_IDS, hasDetail } from "@/lib/details";
import { COMMON_PAGES, SUBPAGES, findCommon, findSubPage } from "@/lib/pages";
import { CommonHost, ScreenHost, SubPageHost } from "@/screens/registry";
import { RecordDetail } from "@/components/RecordDetail";
import { findRecord } from "@/data/records";
import { LIVE, isId } from "@/lib/live/config";

type Params = Promise<{ panel: string; slug?: string[] }>;

// Real records have ids that are not known when the app is built. Unknown ids still end in notFound() below.
export const dynamicParams = true;

export function generateStaticParams() {
  const screens = PANELS.flatMap((p) => navItems(p).map((i) => ({ panel: p.id, slug: i.slug ? [i.slug] : [] })));
  const details = Object.entries(DETAIL_IDS).flatMap(([panel, bySlug]) =>
    Object.entries(bySlug).flatMap(([slug, ids]) => ids.map((id) => ({ panel, slug: [slug, id] }))),
  );
  const pages = Object.entries(SUBPAGES).flatMap(([panel, bySlug]) =>
    Object.entries(bySlug).flatMap(([slug, list]) => list.map((x) => ({ panel, slug: [slug, x.id] }))),
  );
  const common = PANELS.flatMap((p) => COMMON_PAGES.map((c) => ({ panel: p.id, slug: [c.id] })));
  return [...screens, ...details, ...pages, ...common];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { panel, slug } = await params;
  const p = getPanel(panel);
  const item = p && findItem(p, slug?.[0] ?? "");
  const common = findCommon(slug?.[0] ?? "");
  if (p && common) return { title: `${common.label} · ${p.name}` };
  if (!p || !item) return { title: "Not found" };
  const id = slug?.[1] ? decodeURIComponent(slug[1]) : undefined;
  const sub = id ? findSubPage(panel, slug![0], id) : undefined;
  if (sub) return { title: `${sub.label} · ${item.label} · ${p.name}` };
  if (id && isId(id)) return { title: `${item.label} · ${p.name}` };
  const rec = id ? findRecord(panel, slug![0], id) : null;
  return { title: id ? `${rec?.view.title ?? id} · ${item.label} · ${p.name}` : `${item.label} · ${p.name}` };
}

export default async function ScreenPage({ params }: { params: Params }) {
  const { panel, slug } = await params;
  if ((slug?.length ?? 0) > 2) notFound();
  const p = getPanel(panel);
  const s = slug?.[0] ?? "";
  if (p && slug?.length === 1 && findCommon(s)) return <CommonHost panel={panel} page={s} />;
  if (!p || !findItem(p, s)) notFound();
  const id = slug?.[1] ? decodeURIComponent(slug[1]) : undefined;
  if (id !== undefined && findSubPage(panel, s, id)) return <SubPageHost panel={panel} page={`${s}/${id}`} />;
  if (LIVE && id !== undefined && isId(id)) return <ScreenHost panel={panel} slug={s} id={id} />;
  if (id !== undefined && !hasDetail(panel, s, id)) notFound();
  if (id !== undefined && findRecord(panel, s, id)) return <RecordDetail panel={panel} slug={s} id={id} />;
  return <ScreenHost panel={panel} slug={s} id={id} />;
}
