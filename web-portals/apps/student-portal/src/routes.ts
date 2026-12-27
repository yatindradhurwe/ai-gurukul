import { createPanelRoutes } from "@ai-gurukul/ui-components/portal/pages";
import { getPortal } from "@ai-gurukul/permissions/portals";
import { ScreenHost } from "./screens";

export const routes = createPanelRoutes({ panels: getPortal("student-portal")!.panels, ScreenHost });
