/** Colour theme and mood for each panel. Theme names match [data-theme] blocks in globals.css. */
export type ThemeName = "indigo" | "violet" | "fuchsia" | "blue" | "sky" | "teal" | "emerald" | "rose" | "orange";

export const PANEL_THEME: Record<string, { theme: ThemeName; kid?: boolean; emoji: string; tagline: string }> = {
  "super-admin": { theme: "indigo", emoji: "🛰️", tagline: "Mission control" },
  "school-admin": { theme: "blue", emoji: "🏫", tagline: "School office" },
  principal: { theme: "violet", emoji: "🎓", tagline: "Leadership desk" },
  teacher: { theme: "teal", emoji: "🧑‍🏫", tagline: "Teach smarter" },
  counsellor: { theme: "indigo", emoji: "🤝", tagline: "Admissions desk" },
  student: { theme: "fuchsia", kid: true, emoji: "🚀", tagline: "Learn, play, grow" },
  parent: { theme: "rose", emoji: "💞", tagline: "Stay close" },
  learner: { theme: "orange", kid: true, emoji: "📚", tagline: "Skill up" },
  provider: { theme: "sky", emoji: "🎬", tagline: "Create and earn" },
  seller: { theme: "emerald", emoji: "🛍️", tagline: "Sell to parents" },
  government: { theme: "blue", emoji: "🏛️", tagline: "District view" },
  driver: { theme: "orange", emoji: "🚌", tagline: "Safe rides" },
  warden: { theme: "rose", emoji: "🛏️", tagline: "Hostel care" },
  classroom: { theme: "sky", kid: true, emoji: "🖥️", tagline: "Smart board" },
};

export const themeOf = (panelId: string) => PANEL_THEME[panelId] ?? { theme: "indigo" as ThemeName, emoji: "✨", tagline: "" };

/** Rainbow accents for icons, stats and tiles that should look lively without meaning anything. */
export const RAINBOW = [
  { chip: "from-violet-500 to-fuchsia-500", soft: "bg-violet-50 text-violet-700", ring: "ring-violet-200", dot: "bg-violet-500", icon: "text-violet-300", hex: "#8B5CF6" },
  { chip: "from-sky-500 to-cyan-400", soft: "bg-sky-50 text-sky-700", ring: "ring-sky-200", dot: "bg-sky-500", icon: "text-sky-300", hex: "#0EA5E9" },
  { chip: "from-amber-400 to-orange-500", soft: "bg-amber-50 text-amber-800", ring: "ring-amber-200", dot: "bg-amber-500", icon: "text-amber-300", hex: "#F59E0B" },
  { chip: "from-emerald-500 to-teal-400", soft: "bg-emerald-50 text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500", icon: "text-emerald-300", hex: "#10B981" },
  { chip: "from-rose-500 to-pink-500", soft: "bg-rose-50 text-rose-700", ring: "ring-rose-200", dot: "bg-rose-500", icon: "text-rose-300", hex: "#F43F5E" },
  { chip: "from-indigo-500 to-blue-500", soft: "bg-indigo-50 text-indigo-700", ring: "ring-indigo-200", dot: "bg-indigo-500", icon: "text-indigo-300", hex: "#6366F1" },
] as const;

export function rainbow(key: string | number) {
  const n = typeof key === "number" ? key : [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
  return RAINBOW[Math.abs(n) % RAINBOW.length];
}
