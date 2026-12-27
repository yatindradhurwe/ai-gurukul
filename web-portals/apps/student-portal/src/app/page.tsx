import { PortalHome } from "@ai-gurukul/ui-components/portal/PortalHome";
import { getPortal } from "@ai-gurukul/permissions/portals";

const portal = getPortal("student-portal")!;
export default function Home() { return <PortalHome name={portal.name} panels={portal.panels} />; }
