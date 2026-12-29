# Currency Converter

Currency Converter turns an amount into another currency with dated rates that you keep. It uses exact decimals and routes every cross conversion through PLN. It does not supply live quotes.

## Modules

| Module | Purpose |
|---|---|
| `conversion/` | Java library. Nearest dated rate, PLN routing, exact decimal legs, missing-rate errors. |
| `worksheet-api/` | Java API `/v1`. Worksheets, dated rates, conversions, Postgres storage. See [docs/api.md](docs/api.md). |
| `web/` | Next.js static export in Soft Family R6. Nine views. Phone shell below 768px. Served by the API process. |

Decisions are in [docs/adr](docs/adr). The screen record is in [docs/design-coverage.md](docs/design-coverage.md).

## Architecture

One Java process serves `/v1` and the static web export. Rates live in Postgres. The web client holds only its worksheet key.

```mermaid
flowchart LR
    U[Visitor or holder in a browser] -->|HTTPS| W[Web export<br/>Next.js static]
    W -->|"/v1 JSON"| A[Worksheet API<br/>Javalin, Java 21]
    A --> UC[Application use cases]
    UC --> D[Worksheet domain]
    UC --> L[Conversion library]
    UC --> P[(Worksheets port)]
    DB[(Postgres)] -.implements.-> P
```

Below 768px the web client shows a glass top header, one fixed stage, and a glass bottom dock. The dock has three items: Convert, Rates, and How it works. Only the open item shows its label. The footer is hidden on phones.

Each phone screen fits one 390x844 viewport with no vertical scroll. A `Pager` holds extra pages, with dots or segment tabs. Context actions open in a bottom sheet. Phone text is 14px or larger. From 768px the desktop header stays unchanged. See [ADR 0010](docs/adr/0010-the-phone-shell-is-a-glass-header-and-a-tab-bar-of-three-sections.md) and [ADR 0014](docs/adr/0014-each-phone-screen-fits-one-viewport.md).

See [docs/api.md](docs/api.md) for the contract and [docs/adr](docs/adr) for decisions.

## Run locally

You need JDK 21, Node 22, and Docker.

1. Start Postgres: `docker compose up -d --wait postgres`
2. Build the API: `./mvnw -B -DskipTests package`
3. Build the web export: `cd web && npm ci && npm run build`
4. Start the API: `DATABASE_URL=postgresql://worksheets:worksheets@127.0.0.1:5446/worksheets java -jar worksheet-api/target/worksheet-api.jar`
5. Open `http://127.0.0.1:7070`.

## Run the dev environment

The dev environment runs store and API in Docker on the factory machine. See [ADR 0007](docs/adr/0007-the-dev-environment-runs-as-a-compose-service.md).

1. Start it: `docker compose up -d --build --wait`
2. Open `http://10.13.13.4:7070`.
3. After a reboot, run step 1 again if the `api` container did not start.

## Test

| Suite | Command |
|---|---|
| Java library and API, with Postgres running | `./mvnw -B verify` |
| Web typecheck, unit tests, build | `cd web && npm run typecheck && npm test && npm run build` |
| End to end at 390, 768, and 1440 px | `cd web && npx playwright test` |
