"use client";

import { createScreenHost, type PanelModule } from "@ai-gurukul/ui-components/portal/screens";

// Used when this portal runs alone. In the main website the host loads the same files as a remote (tools/build-remote.mjs).
const PARTS: Record<string, () => Promise<PanelModule>> = {
  "teacher/screens": () => import("./panels/teacher/screens"),
  "teacher/pages": () => import("./panels/teacher/pages"),
  "teacher/live": () => import("./panels/teacher/live"),
  "classroom/screens": () => import("./panels/classroom/screens"),
  "classroom/pages": () => import("./panels/classroom/pages"),
  "classroom/live": () => import("./panels/classroom/live"),
};

const Host = createScreenHost((panel, part) => PARTS[`${panel}/${part}`](), true);
export function ScreenHost(props: React.ComponentProps<typeof Host>) { return <Host {...props} />; }
