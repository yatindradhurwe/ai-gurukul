import type { Config } from "tailwindcss";
import preset from "@ai-gurukul/design-system/tailwind";

export default { presets: [preset], content: ["./src/**/*.{ts,tsx}", "../../packages/*/src/**/*.{ts,tsx}"] } satisfies Config;
