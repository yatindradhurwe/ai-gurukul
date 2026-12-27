import { createPanelRoutes } from "@ai-gurukul/ui-components/portal/pages";
import { PANELS } from "@ai-gurukul/utilities/panels";
import { ScreenHost } from "./screens";

/** The host shows every panel. Their screens come from the portals. */
export const routes = createPanelRoutes({ panels: PANELS.map((p) => p.id), ScreenHost });
