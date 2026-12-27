import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));
/** The micro frontends: id, port and panels. */
export const portals = read("packages/permissions/src/portals.json");
/** What the host gives to every remote. */
export const sharedNames = Object.keys(read("tools/shared.json"));
