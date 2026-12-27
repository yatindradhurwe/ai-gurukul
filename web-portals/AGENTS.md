# AGENTS.md: web-portals

Read this before changing code here. It is written for people and for AI coding agents. Keep it true: change it in the same commit as the code it describes. The list of apps, ports and packages is in [README.md](README.md).

## How the host and the portals work together

1. The browser opens the host (`apps/shell`). It has the menu, the session, the router and the pages every panel has.
2. For `/teacher/homework` the host looks up which portal owns the panel `teacher` in `packages/permissions/src/portals.json`.
3. It loads `/remotes/teacher-portal/remoteEntry.js` from its own address. `apps/shell/src/app/remotes/` fetches that file from the portal's server (`TEACHER_PORTAL_URL`). So the browser sees one site, and no CORS is needed.
4. The portal's code gets React, the router, the session, the UI kit and the API client from the host. There is one copy of each on the page.

A portal opened on its own port is a complete website: same frame, sign-in and pages, with its own panels only. For other panels it links to `NEXT_PUBLIC_HOST_URL`. When a portal's server is down, only its screens show a message; the others work.

| File | Holds |
|---|---|
| `packages/permissions/src/portals.json` | The portals: id, port, panels. Everything else reads this list |
| `tools/run.mjs` | `dev`, `build` and `start` of one app |
| `tools/build-remote.mjs` | Builds a portal as a remote with Rspack into `public/remote/` (not in git) |
| `tools/shared.json` | What the host gives to the portals |
| `apps/shell/src/remotes.ts` | The host's side: `loadPart(panel, "screens" \| "pages" \| "live")` |
| `apps/shell/src/styles.ts` | Loads each portal's stylesheet and turns on one at a time |
| `packages/ui-components/src/portal/screens.tsx` | Picks the live screen when there is one, otherwise the sample. Used by the host and the portals |
| `packages/utilities/src/{panels,pages}.ts` | The menu of every panel. The host needs it before the portal is loaded |

- A portal may use a module of `packages/` only if its name is in `tools/shared.json`. The session and the access token live there, so a second copy would break sign-in. The build stops when a portal bundles one. Add a new name to both `shared.json` and `remotes.ts`; the type check compares them. The exception is `ui-components/src/shared/`: screens used by several portals, which are copied into each.
- A portal can be built and published alone, as long as the shared packages it uses did not change. After a change in `packages/`, build all of them.
- Portals never import from each other. What two of them need goes into `packages/`.
- Packages may use only the ones before them in this order: `design-system`, `utilities`, `api-client`, `permissions`, `authentication`, `ui-components`. `pnpm test` checks it.
- `@module-federation/nextjs-mf` is not used because it does not support the App Router.
- In the host, screens are loaded in the browser and are not part of the first HTML.

## Two modes

| `NEXT_PUBLIC_LIVE` | What you get |
|---|---|
| empty | The demo: every panel, sample data, no backend, free role switching |
| `1` | Real sign-in and real data from the services |

It is read when an app is **built**, like the other `NEXT_PUBLIC_` settings. Build all apps with the same value. `API_GATEWAY_URL` and the portal addresses are read when a server **starts**. See `.env.example`.

In live mode a screen that has no service yet still shows its sample version, with a yellow note that says so. Never remove that note without connecting the screen.

## Calls to the services

The browser calls `/api/<service>/v1/…` on the site it is on. `packages/api-client/src/pass.ts` passes the call to the gateway. It refuses `/v1/internal` and any path with unusual characters. Keep it strict.

| File in `packages/` | Holds |
|---|---|
| `api-client/src/client.ts` | `core()`, `school()`, `learning()`, `ai()`, `notifications()`, `marketplace()`, `download()`, the access token, silent refresh, `ApiProblem` |
| `api-client/src/*.d.ts` | Types made from each service's `openapi.json`. Never edit by hand |
| `authentication/src/session.tsx` | `useMe()`: person, `can()`, switch school or role, sign out |
| `ui-components/src/live.tsx` | `useApi`, `useList`, `useAct`, `Load`, `ListOf`, `Status`, `SampleNotice` |
| `ui-components/src/portal/` | Session loading, sign-in, forgot password, profile and inbox, for the host and every portal |
| `ui-components/src/shared/` | Screens of several panels: `erp-people`, `erp-classes`, `erp-office`, `erp-forms`, `import`, `roles` |
| `utilities/src/config.ts` | `LIVE`, `isId()`, `PHONE_PASSWORD`, `HOST_URL` |

**Session.** The access token lives only in memory. The refresh token is in an httpOnly cookie that scripts cannot read. A page load gets a new access token first, and a 401 tries once more after a refresh. When that fails the person goes to `/login?next=…`.

**Rights.** Hide a button with `can("students.edit")`, but the service always decides. Permission keys are in core-service's `app/catalogue.py`. Menu items of modules that a school has switched off are hidden in `permissions/src/menu.ts`.

**Real ids.** A UUID in the address opens the live detail screen. Demo ids still come from `utilities/src/sample/records.ts`.

**Saving.** `FormModal` with `onSubmit` and `ConfirmButton` with `onConfirm` save for real and show the service's own message when it says no. Without them they only show the sample result.

## Connecting a screen

1. `pnpm api:types` when the service's API changed.
2. Write the component. Used by one panel: next to `apps/<portal>/src/panels/<panel>/live.tsx`. Used by several portals: `packages/ui-components/src/shared/`.
3. Load with `useApi` or `useList`, show with `Load` or `ListOf`, save with `FormModal`, `ConfirmButton` or `useAct`.
4. Add it to `screens`, `pages` or `details` in that `live.tsx`, under the same slug as the sample screen.

## Adding a portal

Copy `apps/parent-portal`, change its `package.json`, `routes.ts` and `screens.tsx`, and add it to `portals.json`. Then add it to `infrastructure/docker-compose.yml` and `.env.example`.

## Rules

- Plain, short words. Every input has a label. Works at 390 px width.
- No tokens or personal data in `localStorage`, in addresses or in the console.
- Days are India days: use `today()` from `utilities/format`, never `new Date()` for "today".
- Show the message from the service, not your own guess.
- Run `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` before you commit.

## Not connected yet

- The service exists, the screens do not use it yet: books and homework (learning), Joy (ai), courses (marketplace). Only the inbox and "Send a notice" use notification-service.
- No service yet: fees and accounts, transport, hostel, live classes, tests, chat, ads, Parent Shop, devices and cameras, government reports.
- Hindi and Chhattisgarhi text: the chosen language is saved but screens stay in English.
