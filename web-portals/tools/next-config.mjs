import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["api-client", "authentication", "design-system", "permissions", "ui-components", "utilities"].map((n) => `@ai-gurukul/${n}`),
  outputFileTracingRoot: path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
  // eslint runs once for the whole workspace: pnpm lint
  eslint: { ignoreDuringBuilds: true },
  // The Dockerfile sets this to get a small server without node_modules.
  output: process.env.STANDALONE === "1" ? "standalone" : undefined,
};
