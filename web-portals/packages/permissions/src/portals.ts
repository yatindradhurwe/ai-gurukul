import list from "./portals.json";

/** One micro frontend: its own app, its own port, and the panels (roles) it owns. The list is in portals.json. */
export type Portal = { id: string; name: string; port: number; panels: string[] };
export const PORTALS: Portal[] = list;

export const getPortal = (id: string) => PORTALS.find((p) => p.id === id);
/** The portal that owns a panel, for example "counsellor" is in school-admin. */
export const portalOf = (panel: string) => PORTALS.find((p) => p.panels.includes(panel));
/** Name of the setting with a portal's address: teacher-portal is TEACHER_PORTAL_URL. */
export const portalEnv = (id: string) => `${id.replaceAll("-", "_").toUpperCase()}_URL`;
