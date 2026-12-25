# ADR 0013: Each environment answers its live sign-in doors

Status: accepted, 2026-12-24, tehlivets-currency-converter-11. The architect role decided this under the factory standard sign-in v3. Cites ADR-050 and ADR-108 of project-orchestrator, ADR 0008, ADR 0009, and `docs/adr/000-charter-drivers.md`.

## Context

Sign-in v3 (ADR-108) passes only when each registered environment answers `GET /api/auth/doors` with its declared door.
The item 3 build (ADR 0008) holds the Google door, `POST /v1/sessions`, and the dev test door. It serves no doors answer.
The one registered environment is `dev` at `http://10.13.13.4:7070`. It answers 404 at `/api/auth/doors`.
Dev sets no Google client and no test door password. So no person and no factory run can sign in there.
Google accepts a web redirect URI only on https or on a loopback host. Browsers also refuse a `Secure` cookie from a plain-http origin that is not a loopback host.

## Options

| Option | Buys | Costs |
|---|---|---|
| (a) Answer the doors that are open now: `google` only when this environment holds a Google client. `testDoor` only when the dev flag is set. | The answer is true. A missing client shows as a gap, which is the purpose of ADR-108. | Dev stays a gap until it has a client and an https origin. |
| (b) Echo the declaration in `.orchestrator/sign-in.json`. | The check passes today. | It reports a door that nobody can use. ADR-108 exists to refuse that. |
| (c) Serve the answer under `/v1/auth/doors` and redirect `/api/auth/doors` to it. | It keeps every route under `/v1`. | Two routes for one fact. The factory fixes the path. |

## Deciding factor

Only (a) keeps the answer true. A doors answer that can lie makes the live check worthless.

## Decision

- `GET /api/auth/doors` answers `200` with `{"doors":[...],"testDoor":bool}` and `Cache-Control: no-store`.
- `doors` lists `google` only when `GOOGLE_CLIENT_IDS` and `GOOGLE_CLIENT_SECRET` are both set. It never lists `github`, because this product declares no GitHub door.
- `testDoor` is true only when `DEV_TEST_DOOR_EMAIL` and `DEV_TEST_DOOR_PASSWORD` are both set.
- The route sits outside `/v1`. The factory and every client read the same stable path. It is part of the documented contract in `docs/api.md`.
- `GET /auth/test/door` is removed. The web test door reads `testDoor` through `web/src/lib/worksheet-api.ts`.
- Dev gets the values from an untracked `.env` file that `docker compose` reads. Each value defaults to empty, and an empty value closes its door.
- Dev needs an https origin before Google can register its callback `/auth/google/callback`. Vlad chooses that origin. The factory registry then names it.
- The declaration stays `{"signIn":"providers","audience":"everyone","doors":["google"]}`. The test identity stays `factory-e2e@currency.vtehsol.com` on `/sign-in`, in dev only.

## Consequences

- Production serves `testDoor: false` and no password form. This does not change.
- A run asks the secret-keeper for the Google client of `dev` and for `E2E_TEST_PASSWORD`. Nobody copies a key by hand.
- Until dev has an https origin, dev answers `{"doors":[],...}` and the `sign-in` gap stays open. That is the true state.
- A native client can read the same answer to choose the doors it shows.

## Drivers

Serve charter v1 Clients: one documented doors answer for web and native clients. Serve Scale: the answer reads configuration only, with no database read and no state. Serve Cost: no new service. Serve Pragmatism: reuse the item 3 build and delete the duplicate `/auth/test/door`. Trade away a check that passes before the door works. Scale target: 100,000 members, path to 1,000,000.
