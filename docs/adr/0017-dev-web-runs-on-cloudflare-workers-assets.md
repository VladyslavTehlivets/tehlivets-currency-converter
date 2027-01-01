# 017 · Dev web runs on Cloudflare Workers static assets

Status: proposed · 2027-01-01 · item tehlivets-currency-converter-15 · author: architect role
The architect decided this under the item request. Vlad did not review this record.
It cites ADR 000, ADR 0001, ADR 0007, ADR 0008, ADR 0013, factory ADR-122, and vps-infrastructure ADR 011.

## Context

On 2027-01-01 `https://currency-dev.vtehsol.com` and `http://10.13.13.4:7070` return the same HTML.
Cloudflare still proxies the compose container. `/v1/health` reports `local`. `/api/auth/doors` is 404.
The factory still registers `http://10.13.13.4:7070/`. Access does not stand in front of the https name.
A merge to `base-functionality` starts CI and does not deploy. ADR 0007 still serves the web export from the container.
Vlad chose on 2026-12-28 that the web frontend goes to Cloudflare. The API and Postgres stay.
The item asks that a merge put the new export on Cloudflare with no hand step.

## Options

| Option | Buys | Costs |
|---|---|---|
| (a) A Worker serves `web/out` and forwards `/v1`, `/api`, and `/auth` to the API origin. | One deployable. Same origin. Cookies stay. | One Worker hop on API calls. |
| (b) Pages holds the export. A Function forwards API and sign-in. | Pages is a static host. | Two Cloudflare products for one origin. |
| (c) Keep the full proxy of the container. | No new Worker. | The frontend still runs in the container. ADR-122 refuses that. |

## Decision

Choose (a). Frontend hosting is `cloudflare-workers-assets`.
The Worker answers at `https://currency-dev.vtehsol.com`. Cloudflare Access stands in front.
The Worker forwards `/v1/*`, `/api/*`, and `/auth/*` to the current API origin. Every other path is a static asset.
A push to `base-functionality` builds the export, stamps the commit into the page, and deploys the Worker.
The deploy job fails unless the page and `/v1/health` both name that commit for a consecutive streak.
The image bakes `REVISION` at build. Compose must not inject a newer name onto an old image.
The API and Postgres stay on the ADR 0007 compose host. This item does not move them to the main VPS.
A GitHub-hosted job cannot reach `10.13.13.4`. This product has no CI lane and no gateway tenant.
The gateway also fetches `main`, while this product merges to `base-functionality`.
The factory releaser on the Pi rebuilds compose for the merge commit. The CI probe then waits for the API stamp.
The factory registers `https://currency-dev.vtehsol.com` as `dev`. A session never writes that registry.
Local `java -jar` may still serve `web/out`. The public https origin must not read HTML from the container.
This record replaces the ADR 0007 rule that the container serves the public web export.

## Deciding factor

Only (a) hosts the public frontend on Cloudflare and keeps `/v1` and sign-in on one origin.

## Consequences

- Port yana `assert-deployed-revision.sh` and `despite-throttling.sh`. Point the probe at the page stamp and `/v1/health`.
- Port stop-procrastinar forward helpers. Do not port its full-origin proxy.
- Compose `PUBLIC_BASE_URL` becomes `https://currency-dev.vtehsol.com`.
- Factory probes pass Access with a service token from the secret-keeper.
- Moving the API to the main VPS needs a later vps-infrastructure item: a lane, a tenant, and a gateway branch for `base-functionality`.

## Drivers

Serves Hosting, Clients, Cost, and Pragmatism. Trades away one-host simplicity and a same-merge API rebuild inside GitHub Actions.
Scale target: 100,000 users. The Worker holds no user state. Postgres stays the one store on the factory Pi in the EU.
One region is enough. ADR 000 already trades away multi-region. This item adds no second store.
