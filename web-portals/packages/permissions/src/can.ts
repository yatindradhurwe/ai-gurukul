import type { C } from "@ai-gurukul/api-client/client";

/**
 * True when the person's active role holds this right. Keys are listed in core-service's app/catalogue.py.
 * Use it to hide a button. The service checks again and always decides.
 */
export const can = (me: C["MeOut"], permission: string) => me.permissions.includes(permission);
