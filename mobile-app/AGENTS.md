# AGENTS.md: mobile-app

Read this before changing code here. Keep it true: change it in the same commit as the code.

| File | Holds |
|---|---|
| `lib/config.dart` | The gateway's address, set when building |
| `lib/api.dart` | Every call, the tokens, `ApiProblem` |
| `lib/session.dart` | Who is signed in. Screens listen to it |
| `lib/app.dart` | Theme, and which screen comes first |
| `lib/widgets.dart` | `PagedList`, `Problem`, `day()` |
| `lib/screens/` | One file for each screen |
| `test/app_test.dart` | A small stand-in plays the gateway |

## How it works

- The app calls the gateway: `api.get('learning', '/homework')` is `GET /learning/v1/homework`. Endpoints are in each service's `docs/api.md`.
- It sends `X-Client: mobile`, so core-service gives the refresh token in the answer and not in a cookie. That token is kept in the phone's keychain, the access token only in memory.
- A refresh token works once. `refresh()` therefore runs one at a time, whatever number of calls wait for it. Only a 401 signs the person out; no internet does not.
- Tabs depend on `session.can('permission')`. The services check again.

## Rules

- Plain, short words. Show the message of an `ApiProblem` as it is.
- Material widgets come from `package:material_ui`, not from `package:flutter/material.dart`.
- No tokens or personal data in logs.
- Only the debug build may call `http://` addresses.
- Run `dart format .`, `flutter analyze` and `flutter test` before you commit.
