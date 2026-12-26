// Builds the panels as Module Federation remotes: public/remotes/<panel>/remoteEntry.js
//   npm run build:remotes                 all panels
//   npm run build:remotes -- teacher      only these
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { rspack } from "@rspack/core";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "src");
const out = path.join(root, "public/remotes");
const sharedNames = Object.keys(JSON.parse(readFileSync(path.join(src, "federation/shared.json"), "utf8")));

// A panel is any name that has both screens/<panel>.tsx and screens/pages/<panel>.tsx.
const all = readdirSync(path.join(src, "screens/pages")).map((f) => path.basename(f, ".tsx")).filter((p) => existsSync(path.join(src, `screens/${p}.tsx`)));
const asked = process.argv.slice(2);
const unknown = asked.filter((p) => !all.includes(p));
if (unknown.length) {
  console.error(`No such panel: ${unknown.join(", ")}. Panels: ${all.join(", ")}`);
  process.exit(1);
}
const panels = asked.length ? asked : all;
if (!asked.length) rmSync(out, { recursive: true, force: true });

const config = (panel) => {
  const name = `gurukul_${panel.replaceAll("-", "_")}`;
  const live = path.join(src, `screens/live/${panel}.tsx`);
  return {
    name: panel,
    context: root,
    mode: "production",
    target: ["web", "es2020"],
    devtool: false,
    entry: {},
    output: { path: path.join(out, panel), publicPath: "auto", uniqueName: name, filename: "[name].js", chunkFilename: "[contenthash].js", clean: true },
    resolve: { extensions: [".tsx", ".ts", ".js", ".json"], alias: { "@": src } },
    module: {
      rules: [{
        test: /\.tsx?$/,
        loader: "builtin:swc-loader",
        options: { jsc: { parser: { syntax: "typescript", tsx: true }, transform: { react: { runtime: "automatic" } }, target: "es2020" } },
        type: "javascript/auto",
      }],
    },
    performance: { hints: false },
    plugins: [
      new rspack.container.ModuleFederationPlugin({
        name,
        filename: "remoteEntry.js",
        exposes: {
          "./screens": path.join(src, `screens/${panel}.tsx`),
          "./pages": path.join(src, `screens/pages/${panel}.tsx`),
          ...(existsSync(live) && { "./live": live }),
        },
        // import: false = never bundle a copy. The host always provides these.
        shared: Object.fromEntries(sharedNames.map((n) => [n, { singleton: true, import: false, requiredVersion: false }])),
      }),
    ],
  };
};

// A second copy of React, the session or the router would break sign-in without an error, so refuse to build one.
const hostOnly = /[\\/]src[\\/](components|lib|data|federation)[\\/]|node_modules[\\/](react|react-dom|next)[\\/]/;

rspack(panels.map(config), (err, stats) => {
  if (err) throw err;
  if (stats.hasErrors()) {
    console.error(stats.toString({ preset: "errors-only", colors: true }));
    process.exit(1);
  }
  let bad = false;
  for (const s of stats.stats) {
    const { modules, assets } = s.toJson({ all: false, modules: true, nestedModules: true, assets: true, modulesSpace: Infinity, nestedModulesSpace: Infinity });
    const flat = modules.flatMap((m) => [m, ...(m.modules ?? [])]);
    const copies = [...new Set(flat.map((m) => m.nameForCondition ?? "").filter((n) => hostOnly.test(n)))];
    if (copies.length) {
      bad = true;
      console.error(`${s.compilation.name}: add these to src/federation/shared.json and remotes.ts:\n  ${copies.map((c) => path.relative(root, c)).join("\n  ")}`);
    }
    console.log(`${s.compilation.name.padEnd(14)} ${Math.round(assets.reduce((n, a) => n + a.size, 0) / 1024)} kB`);
  }
  if (bad) process.exit(1);
});
