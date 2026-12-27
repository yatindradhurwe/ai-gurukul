# Web portals

The websites of AI Gurukul: one **host** and eight **portals**. Each portal is its own Next.js app with its own port. People open the host; it loads the code of a portal from that portal's server when they need it. This is called micro frontends.

| App | Name | Port | Panels |
|---|---|---|---|
| `apps/shell` | ai-gurukul-web-host | 3000 | Role picker, sign-in, admission form, certificate check, and the frame around every portal |
| `apps/school-admin` | ai-gurukul-school-admin | 3001 | School admin, Counsellor, Driver, Hostel warden |
| `apps/teacher-portal` | ai-gurukul-teacher-portal | 3002 | Teacher, Classroom display |
| `apps/student-portal` | ai-gurukul-student-portal | 3003 | Student |
| `apps/parent-portal` | ai-gurukul-parent-portal | 3004 | Parent |
| `apps/principal-portal` | ai-gurukul-principal-portal | 3005 | Principal |
| `apps/marketplace` | ai-gurukul-marketplace | 3006 | Learner, Content provider, Seller |
| `apps/internal-ops` | ai-gurukul-internal-ops | 3007 | Super admin |
| `apps/government-portal` | ai-gurukul-government-portal | 3008 | Government |

| Shared package | Holds |
|---|---|
| `packages/design-system` | Colours, fonts, Tailwind settings, the theme of each panel |
| `packages/utilities` | Menus and pages of every panel, dates and money, settings, sample data |
| `packages/api-client` | Calls to the services, the access token, types made from each service's API |
| `packages/permissions` | Which portal owns which panel, what a person may do, which menu items a school has |
| `packages/authentication` | The signed-in person |
| `packages/ui-components` | Buttons, tables, forms, charts, the frame with the menu, and the sign-in pages |

## Run it

Needs Node.js 22.12 or later and pnpm 10 (`npm install -g pnpm@10`).

```bash
pnpm install
pnpm dev                                                       # all nine, then open http://localhost:3000
pnpm --filter "./apps/shell" --filter "./apps/teacher-portal" dev    # only the host and one portal
```

This is the **demo with sample data**. For real sign-in and data, start the gateway and the services, then:

```bash
NEXT_PUBLIC_LIVE=1 pnpm dev           # Windows PowerShell: $env:NEXT_PUBLIC_LIVE="1"; pnpm dev
```

| Command | What it does |
|---|---|
| `pnpm build`, then `pnpm start` | All nine for real use |
| `pnpm typecheck`, `pnpm lint`, `pnpm test` | Checks |
| `pnpm api:types` | Makes the API types again after a service changed |

All settings are in `.env.example`.

## Adding or changing a screen

1. Menu item: `packages/utilities/src/panels.ts`, with `slug`, `label`, `icon` and the feature IDs it covers.
2. Component: `apps/<portal>/src/panels/<panel>/screens.tsx`, added to `screens` under the same slug.
3. A page inside a module: `packages/utilities/src/pages.ts`, then `pages.tsx` of the panel, under `"<module>/<page>"`.
4. Build from the parts in `@ai-gurukul/ui-components`, so every panel looks the same.

The tab, search entry and address come by themselves. To connect a screen to a service, see [AGENTS.md](AGENTS.md).

## Conventions

- Plain, short words on screen. Say what a thing does, not how it is built.
- Every screen works from 390 px phone width to desktop. Parent and Driver are built phone-first.
- Every input has a label, every icon-only button has an `aria-label`, and colour is never the only signal.
- Sample data is realistic and Indian (₹, lakh and crore, Indian names, CGBSE and CBSE).

## Not done yet

- Dark mode (feature PLT-12).
- Hindi and Chhattisgarhi text. The language switcher is in place but the screens are still in English.
- Screens without a service show sample data. The list is in [AGENTS.md](AGENTS.md). Which screen covers which feature is in [docs/ui-coverage.md](docs/ui-coverage.md).
