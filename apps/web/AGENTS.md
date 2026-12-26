# AGENTS.md: apps/web (the website)

Read this before changing code here. It is written for people and for AI coding agents. Keep it true: change it in the same commit as the code it describes. How screens are built and named is in [README.md](README.md); which screen covers which feature is in [docs/ui-coverage.md](docs/ui-coverage.md).

## Two modes

| `NEXT_PUBLIC_LIVE` | What you get |
|---|---|
| empty | The demo: every panel, sample data, no backend, free role switching |
| `1` | Real sign-in and real data from the services |

It is read when the app is **built**. `CORE_URL` and `SCHOOL_URL` are read when the server **starts**. See `.env.example`.

In live mode a screen that has no service yet still shows its sample version, with a yellow note that says so. Never remove that note without connecting the screen.

## Services

| Repository | Port | Owns |
|---|---|---|
| core-service | 8001 | Sign-in, people, roles, schools, licences, consent, activity log |
| school-service | 8002 | Students, staff, classes, timetable, attendance, leave, admissions, inventory, report cards |

The browser never calls them directly. It calls `/api/core/v1/…` and `/api/school/v1/…` on this site, and `src/app/api/[service]/[...path]/route.ts` passes the call on. That file refuses `/v1/internal` and any path with unusual characters. Keep it strict: those paths are only for calls between services.

## Where the live code is (`src`)

| File | Holds |
|---|---|
| `lib/live/config.ts` | `LIVE`, `isId()`, `PHONE_PASSWORD` (`NEXT_PUBLIC_PHONE_PASSWORD=1`: phone and password sign-in, no SMS code) |
| `lib/live/client.ts` | `core()`, `school()`, `download()`, the access token, silent refresh, `ApiProblem` |
| `lib/live/core.d.ts`, `school.d.ts` | Types made from each service's `openapi.json`. Never edit by hand |
| `lib/live/session.tsx` | `SessionProvider`, `useMe()` (person, `can()`, switch, sign out), first password |
| `lib/live/format.ts` | Dates in India time, rupees from paise, labels |
| `components/live.tsx` | `useApi`, `useList`, `useAct`, `Load`, `ListOf`, `Status`, `SampleNotice` |
| `screens/registry.tsx` | Picks the live screen when there is one, otherwise the sample |
| `screens/live/<panel>.tsx` | Which live screens a panel has: `screens`, `pages`, `details` |
| `screens/live/super-admin.tsx` | Super Admin |
| `screens/live/erp-people.tsx` | Students, staff, leave |
| `screens/live/erp-classes.tsx` | Classes, timetable, attendance |
| `screens/live/erp-office.tsx` | Admissions, enquiries, approvals, inventory, report cards, settings |
| `screens/live/erp-forms.tsx` | Form fields and pickers shared by those screens |
| `screens/live/login.tsx`, `apply.tsx`, `import.tsx`, `roles.tsx`, `common.tsx` | Sign-in and forgot password, public admission form, Excel import, role editor, profile |

## How it works

**Session.** The access token lives only in memory. The refresh token is in an httpOnly cookie that scripts cannot read. A page load gets a new access token first, and a 401 tries once more after a refresh. When that fails the person goes to `/login?next=…`.

**Rights.** Hide a button with `can("students.edit")`, but the service always decides. Permission keys are in core-service's `app/catalogue.py`. Menu items of modules that a school has switched off are hidden in `components/Shell.tsx` (`MODULE_OF`).

**Real ids.** A UUID in the address opens the live detail screen. Demo ids still come from `data/records.ts`.

**Saving.** `FormModal` with `onSubmit` and `ConfirmButton` with `onConfirm` save for real and show the service's own message when it says no. Without them they only show the sample result.

## Connecting a screen

1. Copy the new `openapi.json` types: `npm run api:types` (reads `openapi.json` from `services/`).
2. Write the component in `screens/live/`. Load with `useApi` or `useList`, show with `Load` or `ListOf`, save with `FormModal`, `ConfirmButton` or `useAct`.
3. Add it to `screens`, `pages` or `details` in `screens/live/<panel>.tsx` under the same slug as the sample screen. The menu, tabs and search work by themselves.

## Rules

- Plain, short words. Every input has a label. Works at 390 px width.
- No tokens or personal data in `localStorage`, in addresses or in the console.
- Days are India days: use `today()` from `format.ts`, never `new Date()` for "today".
- Show the message from the service, not your own guess.
- Run `npm run typecheck`, `npm run lint` and `npm run build` before you commit.

## Not connected yet

Fees and accounts, transport, hostel, learning and Joy AI, live classes, homework and tests, messages and notifications, marketplace, ads, Parent Shop, devices and cameras, government reports. Their services do not exist yet. Hindi and Chhattisgarhi text is also missing: the chosen language is saved but screens stay in English.
