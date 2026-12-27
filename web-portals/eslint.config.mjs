import { FlatCompat } from "@eslint/eslintrc";
const compat = new FlatCompat({ baseDirectory: import.meta.dirname });
export default [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  { settings: { next: { rootDir: "apps/*/" } }, rules: { "@next/next/no-html-link-for-pages": "off", "import/no-anonymous-default-export": "off" } },
  { ignores: ["**/.next/**", "**/node_modules/**", "**/public/remote/**", "**/next-env.d.ts"] },
];
