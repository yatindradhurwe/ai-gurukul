# AI Gurukul website

AI-enabled LMS, school ERP and course marketplace for Kwark Technologies Pvt. Ltd.

This folder holds the web app: every panel and screen. By default it runs as a **demo with sample data**. With `NEXT_PUBLIC_LIVE=1` it uses the real services `core-service` and `school-service` for sign-in, Super Admin and the school ERP. How that works is in [AGENTS.md](AGENTS.md). The Flutter mobile app comes next, in `apps/mobile`.

| | |
|---|---|
| Panels | 14 (Super Admin, School Admin, Principal, Teacher, Counsellor, Student, Parent, Learner, Content Provider, Seller, Government, Driver, Hostel warden, Classroom display) |
| Screens | 131 main screens and 240 pages inside them, plus profile, notifications and help in every panel, record detail pages, and the public pages (role picker, sign-in, forgot password, admission form, certificate check) |
| Feature register | 289 of 290 features have a screen. See [docs/ui-coverage.md](docs/ui-coverage.md). |

## Run it

Needs Node.js 20.19 or later (or 22.12 or later).

```bash
npm install
npm run dev        # http://localhost:3000
```

To use the real services, start them first, copy `.env.example` to `.env.local`, then run `npm run dev` again.

Other commands: `npm run build`, `npm run lint`, `npm run typecheck`.

Open `/` to pick a role. Every screen's footer lists the feature IDs (from the feature register Excel) that the screen covers, with phase, priority and owning microservice.

## Stack

- Next.js 15 (App Router) with TypeScript, every screen pre-rendered
- Tailwind CSS 3 with design tokens in `tailwind.config.ts`. `brand-*` colours are CSS variables, so each panel gets its own colour theme and gradient (set in `lib/themes.ts`, defined in `app/globals.css`)
- Plus Jakarta Sans for text and headings; Fredoka for headings in the student-facing panels (Student, Learner, Classroom). Self-hosted with `@fontsource`
- Module Federation: each panel is its own build, loaded when it is opened. See [AGENTS.md](AGENTS.md)
- `lucide-react` icons, `recharts` charts

## Folder layout

```
src/
  app/                      routes: / (role picker), /login, /forgot-password, /apply, /verify, /[panel]/[[...slug]]
  components/
    ui.tsx                  design system: Button, Card, Stat, DataTable, Tabs, Drawer, Modal, form fields, Badge…
    kit.tsx                 building blocks for pages: Page, Split, Table, Wizard, Quiz, Paper (print), Thread, LiveRoom…
    charts.tsx              TrendChart, BarsChart, LinesChart, DonutChart, Spark
    Shell.tsx               sidebar, top bar, Ctrl/Cmd K search, language and role switcher, phone tab bar
  lib/panels.ts             every panel, its menu, and the feature IDs each screen covers
  lib/pages.ts              the pages inside each module
  screens/<panel>.tsx       the screens of one panel, exported as `screens`
  screens/pages/<panel>.tsx the pages inside the modules, exported as `pages`
  screens/shared.tsx        pieces used by several panels: timetable grid, bus map, Joy chat, attendance marker, course card
  screens/registry.tsx      loads each panel's screens on demand
  federation/               how the website loads the panels, and what it shares with them
  data/mock.ts              sample names, schools, classes (all made up)
  data/features.json        the feature register, exported from the spec
```

## Adding or changing a screen

1. Add the menu item to the panel in `src/lib/panels.ts` with its `slug`, `label`, `icon` and the feature IDs it covers.
2. Write the component in `src/screens/<panel>.tsx` and add it to that file's `screens` object under the same slug.
3. Build from the parts in `components/ui.tsx` and `components/charts.tsx` so every panel looks the same.
4. Keep the sample data realistic and Indian (₹, lakh and crore, Indian names, CGBSE and CBSE).

To add a page inside a module, add it to `src/lib/pages.ts`, then add the component to `pages` in `src/screens/pages/<panel>.tsx` under `"<module>/<page>"`. The tab, search entry and route come by themselves.

## Conventions

- Plain, short words on screen. Say what a thing does, not how it is built.
- Every screen works from 390 px phone width to desktop. Parent and Driver are built phone-first.
- Every input has a label, every icon-only button has an `aria-label`, and colour is never the only signal.
- Buttons without real logic show a "sample action" toast. Replace these when the APIs are wired in.

## Not done yet

- Dark mode (feature PLT-12).
- Hindi and Chhattisgarhi text. The language switcher is in place but the screens are still in English.
- Screens of the services that do not exist yet. They show sample data. See the list in [AGENTS.md](AGENTS.md).
- The Flutter app (`apps/mobile`).
