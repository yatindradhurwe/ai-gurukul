// Starts one app on its own port:  node ../../tools/run.mjs dev | build | start   (run it inside apps/<app>)
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { portals } from "./portals.mjs";
import { buildRemote, watchRemote } from "./build-remote.mjs";

const app = path.basename(process.cwd());
const portal = portals.find((p) => p.id === app);
if (!portal && app !== "shell") throw new Error(`${app} is not in packages/permissions/src/portals.json`);
const port = process.env.PORT || String(portal?.port ?? 3000);
const command = process.argv[2];
const next = createRequire(path.join(process.cwd(), "package.json")).resolve("next/dist/bin/next");

if (portal && command === "build") await buildRemote(portal);
if (portal && command === "dev") await watchRemote(portal);
const args = command === "build" ? ["build"] : [command, "-p", port];
spawn(process.execPath, [next, ...args], { stdio: "inherit" }).on("exit", (code) => process.exit(code ?? 1));
