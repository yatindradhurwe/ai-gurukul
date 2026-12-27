// Makes the TypeScript types of every service from its openapi.json. Run after a service's API changes: pnpm api:types
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { root } from "./portals.mjs";

const cli = path.join(path.dirname(createRequire(import.meta.url).resolve("openapi-typescript/package.json")), "bin/cli.js");
const services = { core: "core", school: "school", learning: "learning", ai: "ai", notifications: "notification", marketplace: "marketplace" };
for (const [name, folder] of Object.entries(services)) {
  execFileSync(process.execPath, [cli, path.join(root, `../${folder}-service/openapi.json`), "-o", path.join(root, `packages/api-client/src/${name}.d.ts`)], { stdio: "inherit" });
}
