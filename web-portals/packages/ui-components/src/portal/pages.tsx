import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { LIVE, isId } from "@ai-gurukul/utilities/config";
import { DETAIL_IDS, hasDetail } from "@ai-gurukul/utilities/details";
import { COMMON_PAGES, SUBPAGES, findCommon, findSubPage } from "@ai-gurukul/utilities/pages";
import { PANELS, findItem, getPanel, navItems } from "@ai-gurukul/utilities/panels";
import { findRecord } from "@ai-gurukul/utilities/sample/records";
import { RecordDetail } from "@ai-gurukul/ui-components/RecordDetail";
import { Shell } from "@ai-gurukul/ui-components/Shell";
import { CommonHost } from "./screens";
import { OpenInHost } from "./OpenInHost";
import { SessionProvider } from "./SessionProvider";

type PageProps = { params: Promise<{ panel: string; slug?: string[] }> };
type LayoutProps = { children: ReactNode; params: Promise<{ panel: string }> };
type ScreenHost = ComponentType<{ panel: string; slug: string; page?: string; id?: string }>;

/** The /<panel>/… routes, the same in the host and in every portal. `panels` = the ones this app may show. */
export function createPanelRoutes({ panels, ScreenHost }: { panels: string[]; ScreenHost: ScreenHost }) {
  const own = PANELS.filter((p) => panels.includes(p.id));

  function pageParams() {
    return own.flatMap((p) => {
      const at = (...slug: string[]) => ({ panel: p.id, slug });
      const under = (lists: Record<string, string[]>) => Object.entries(lists).flatMap(([slug, ids]) => ids.map((id) => at(slug, id)));
      return [
        ...navItems(p).map((i) => (i.slug ? at(i.slug) : at())),
        ...under(DETAIL_IDS[p.id] ?? {}),
        ...under(Object.fromEntries(Object.entries(SUBPAGES[p.id] ?? {}).map(([slug, l]) => [slug, l.map((x) => x.id)]))),
        ...COMMON_PAGES.map((c) => at(c.id)),
      ];
    });
  }

  async function metadata({ params }: PageProps): Promise<Metadata> {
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

  async function Page({ params }: PageProps) {
    const { panel, slug } = await params;
    if (!panels.includes(panel)) return null; // the layout shows where this panel lives
    if ((slug?.length ?? 0) > 2) notFound();
    const p = getPanel(panel);
    const s = slug?.[0] ?? "";
    if (p && slug?.length === 1 && findCommon(s)) return <CommonHost panel={panel} page={s} />;
    if (!p || !findItem(p, s)) notFound();
    const id = slug?.[1] ? decodeURIComponent(slug[1]) : undefined;
    if (id === undefined) return <ScreenHost panel={panel} slug={s} />;
    if (findSubPage(panel, s, id)) return <ScreenHost panel={panel} slug={s} page={id} />;
    if (LIVE && isId(id)) return <ScreenHost panel={panel} slug={s} id={id} />;
    if (!hasDetail(panel, s, id)) notFound();
    if (findRecord(panel, s, id)) return <RecordDetail panel={panel} slug={s} id={id} />;
    return <ScreenHost panel={panel} slug={s} id={id} />;
  }

  async function Layout({ children, params }: LayoutProps) {
    const { panel } = await params;
    const p = getPanel(panel);
    if (!p) notFound();
    if (!panels.includes(panel)) return <OpenInHost panel={panel} name={p.name} />;
    return <SessionProvider panelId={panel}><Shell panelId={panel}>{children}</Shell></SessionProvider>;
  }

  return { Page, Layout, metadata, pageParams, layoutParams: () => own.map((p) => ({ panel: p.id })) };
}
