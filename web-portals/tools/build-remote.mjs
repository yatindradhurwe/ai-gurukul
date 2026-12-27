// Builds one portal as a Module Federation remote into apps/<portal>/public/remote: remoteEntry.js, its parts and remote.css.
// tools/run.mjs calls this. The portal's own website is built by Next.js from the same source.
import { mkdirSync, watch, writeFileSync } from "node:fs";
import path from "node:path";
import autoprefixer from "autoprefixer";
import { createJiti } from "jiti";
import postcss from "postcss";
import { rspack } from "@rspack/core";
import tailwindcss from "tailwindcss";
import { root, sharedNames } from "./portals.mjs";

// A second copy of React, the session or the router would break sign-in without an error, so refuse to build one.
// Only packages/ui-components/src/shared may be copied into a portal: those screens keep nothing in memory.
const hostOnly = /[\\/]packages[\\/](?!ui-components[\\/]src[\\/]shared[\\/])|node_modules[\\/](react|react-dom|next)[\\/]/;

const dirs = (portal) => ({ app: path.join(root, "apps", portal.id), out: path.join(root, "apps", portal.id, "public/remote") });

function config(portal, mode) {
  const { app, out } = dirs(portal);
  const name = `gurukul_${portal.id.replaceAll("-", "_")}`;
  return {
    context: app,
    mode,
    target: ["web", "es2022"],
    devtool: false,
    entry: {},
    output: { path: out, publicPath: "auto", uniqueName: name, filename: "[name].js", chunkFilename: "[contenthash].js", clean: { keep: "remote.css" } },
    resolve: { extensions: [".tsx", ".ts", ".js", ".json"] },
    module: {
      rules: [{
        test: /\.tsx?$/,
        loader: "builtin:swc-loader",
        options: { jsc: { parser: { syntax: "typescript", tsx: true }, transform: { react: { runtime: "automatic" } }, target: "es2022" } },
        type: "javascript/auto",
      }],
    },
    performance: { hints: false },
    plugins: [
      new rspack.container.ModuleFederationPlugin({
        name,
        filename: "remoteEntry.js",
        exposes: Object.fromEntries(portal.panels.flatMap((p) => ["screens", "pages", "live"].map((part) => [`./${p}/${part}`, `./src/panels/${p}/${part}.tsx`]))),
        // import: false = never bundle a copy. The host always provides these.
        shared: Object.fromEntries(sharedNames.map((n) => [n, { singleton: true, import: false, requiredVersion: false }])),
      }),
    ],
  };
}

/** The Tailwind classes of this portal and of every shared package. Fonts, resets and colours come from the host. */
async function css(portal) {
  const { app, out } = dirs(portal);
  const preset = await createJiti(import.meta.url).import("../packages/design-system/src/tailwind.ts", { default: true });
  const content = [path.join(app, "src/**/*.{ts,tsx}"), path.join(root, "packages/*/src/**/*.{ts,tsx}")].map((p) => p.replaceAll("\\", "/"));
  const { css: text } = await postcss([tailwindcss({ presets: [preset], content }), autoprefixer]).process("@tailwind utilities;", { from: undefined });
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, "remote.css"), text);
}

function problems(stats) {
  if (stats.hasErrors()) return stats.toString({ preset: "errors-only", colors: true });
  const { modules } = stats.toJson({ all: false, modules: true, nestedModules: true, modulesSpace: Infinity, nestedModulesSpace: Infinity });
  const copies = new Set(modules.flatMap((m) => [m, ...(m.modules ?? [])]).map((m) => m.nameForCondition ?? "").filter((n) => hostOnly.test(n)));
  return copies.size ? `These must come from the host. Add them to tools/shared.json and apps/shell/src/remotes.ts:\n  ${[...copies].map((c) => path.relative(root, c)).join("\n  ")}` : "";
}

export async function buildRemote(portal) {
  const stats = await new Promise((ok, fail) => rspack(config(portal, "production"), (e, s) => (e ? fail(e) : ok(s))));
  const bad = problems(stats);
  if (bad) {
    console.error(`${portal.id}: ${bad}`);
    process.exit(1);
  }
  await css(portal);
  const size = stats.toJson({ all: false, assets: true }).assets.reduce((n, a) => n + a.size, 0);
  console.log(`${portal.id} remote: ${Math.round(size / 1024)} kB`);
}

/** Development: builds again after each change. Reload the host's page to see it. */
export async function watchRemote(portal) {
  await css(portal);
  await new Promise((ok) => rspack(config(portal, "development")).watch({}, (e, stats) => {
    const bad = e ? String(e) : problems(stats);
    if (bad) console.error(`${portal.id}: ${bad}`);
    ok();
  }));
  let timer;
  const again = () => { clearTimeout(timer); timer = setTimeout(() => css(portal).catch(console.error), 200); };
  for (const dir of [path.join(dirs(portal).app, "src"), path.join(root, "packages")]) watch(dir, { recursive: true }, again);
}
