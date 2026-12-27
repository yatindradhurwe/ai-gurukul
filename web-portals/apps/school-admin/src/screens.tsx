"use client";

import { createScreenHost, type PanelModule } from "@ai-gurukul/ui-components/portal/screens";

// Used when this portal runs alone. In the main website the host loads the same files as a remote (tools/build-remote.mjs).
const PARTS: Record<string, () => Promise<PanelModule>> = {
  "school-admin/screens": () => import("./panels/school-admin/screens"),
  "school-admin/pages": () => import("./panels/school-admin/pages"),
  "school-admin/live": () => import("./panels/school-admin/live"),
  "counsellor/screens": () => import("./panels/counsellor/screens"),
  "counsellor/pages": () => import("./panels/counsellor/pages"),
  "counsellor/live": () => import("./panels/counsellor/live"),
  "driver/screens": () => import("./panels/driver/screens"),
  "driver/pages": () => import("./panels/driver/pages"),
  "driver/live": () => import("./panels/driver/live"),
  "warden/screens": () => import("./panels/warden/screens"),
  "warden/pages": () => import("./panels/warden/pages"),
  "warden/live": () => import("./panels/warden/live"),
};

const Host = createScreenHost((panel, part) => PARTS[`${panel}/${part}`](), true);
export function ScreenHost(props: React.ComponentProps<typeof Host>) { return <Host {...props} />; }
