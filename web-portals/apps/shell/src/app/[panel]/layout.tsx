import { routes } from "@/routes";
import { PortalStyles } from "@/PortalStyles";

export const generateStaticParams = routes.layoutParams;

export default async function PanelLayout(props: { children: React.ReactNode; params: Promise<{ panel: string }> }) {
  return <><PortalStyles panel={(await props.params).panel} /><routes.Layout {...props} /></>;
}
