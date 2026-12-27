"use client";

import { useEffect } from "react";
import { showStyles } from "./styles";

/** Switches on the Tailwind classes of the portal that owns this panel, and switches the others off. */
export function PortalStyles({ panel }: { panel: string }) {
  useEffect(() => showStyles(panel), [panel]);
  return null;
}
