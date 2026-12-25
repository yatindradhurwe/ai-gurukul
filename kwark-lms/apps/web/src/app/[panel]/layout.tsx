import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { SessionProvider } from "@/lib/live/session";
import { PANELS, getPanel } from "@/lib/panels";

export function generateStaticParams() {
  return PANELS.map((p) => ({ panel: p.id }));
}

export default async function PanelLayout({ children, params }: { children: React.ReactNode; params: Promise<{ panel: string }> }) {
  const { panel } = await params;
  if (!getPanel(panel)) notFound();
  return <SessionProvider panelId={panel}><Shell panelId={panel}>{children}</Shell></SessionProvider>;
}
