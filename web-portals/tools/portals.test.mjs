import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { portals, root } from "./portals.mjs";

const at = (...p) => path.join(root, ...p);

test("every portal has its own port and app", () => {
  assert.equal(new Set(portals.map((p) => p.port)).size, portals.length);
  assert.deepEqual(readdirSync(at("apps")).sort(), [...portals.map((p) => p.id), "shell"].sort());
});

test("every panel is in exactly one portal", () => {
  const listed = portals.flatMap((p) => p.panels);
  assert.equal(new Set(listed).size, listed.length);
  for (const p of portals) assert.deepEqual(readdirSync(at("apps", p.id, "src/panels")).sort(), [...p.panels].sort());
});

test("shared packages only use the packages below them", () => {
  const order = ["design-system", "utilities", "api-client", "permissions", "authentication", "ui-components"];
  for (const name of order) {
    const pkg = JSON.parse(readFileSync(at("packages", name, "package.json"), "utf8"));
    for (const d of Object.keys(pkg.dependencies ?? {}).filter((d) => d.startsWith("@ai-gurukul/"))) {
      assert.ok(order.indexOf(d.slice(12)) < order.indexOf(name), `${name} must not use ${d}`);
    }
  }
  assert.ok(existsSync(at("packages/ui-components/src/ui.tsx")));
});
