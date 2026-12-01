# tehlivets-currency-converter-6: dev environment is down

Evidence: `.orchestrator/evidence/tehlivets-currency-converter-6/` (`probes.txt`, `janitor-replay.txt`).

## Symptom

The probe of `http://10.13.13.4:7070/` has failed since 2026-12-01T00:51:21Z. The error is `fetch failed`.
At 01:58Z, `curl` could not connect and no process listened on port 7070.

## DNS

Not broken. The host is an IP literal. 10.13.13.4 is the `wg0` address of this machine, and `wg0` holds it.
Public DNS answers NXDOMAIN for the text `10.13.13.4`. That answer is expected. The item title is a false signal.
No zone is involved. No DNS change helps.

## TLS

Not applicable. The URL uses plain HTTP.

## Proxy

Not applicable. This environment has no nginx vhost. `vps-infrastructure` does not own it.

## Service

First broken layer.

| Fact | Value |
|---|---|
| `currency-converter-api-1` | Restarting, exit 1, 101 restarts at 01:58Z |
| API error | `UnknownHostException: postgres` at store startup |
| `currency-converter-postgres-1` | Absent, not stopped |
| Project network | Present. Only the API joined it since the boot. |
| Machine boot | 2026-12-01 01:23 CET, before the first failed probe at 01:51 CET |
| Port bind on `wg0` | Not the fault. The API process starts, then exits. |

## Deploy

Not broken. The last five `ci` runs are green. The repository has no deploy workflow (ADR 0007).
A person or a run starts dev from the main clone with `docker compose up -d --build --wait`.

## Cause

The dev store container does not exist, so the API cannot start.

The `postgres` service in `docker-compose.yml` has no restart policy and no named volume.
The factory janitor treats such a compose container as abandoned.
It stops and removes the container, even a running one, when all these facts are true:

1. The container is more than one hour old.
2. No session runs in this project.
3. The compose working directory is inside the project.

`ORCH_JANITOR_CONTAINERS=on` is set on this machine. The replay of the janitor rule returns `reclaim: true` for this service.
The `api` service has `restart: unless-stopped`, so the janitor keeps it.

Inferred, not logged:

- The janitor removed the store after the last session ended. The heartbeat log does not name removed containers.
- The API then served the static home page without a store. The probe and the health check read only `/`.
- The reboot restarted the API. It then failed on the missing store.
- A `docker compose down` from a checkout without the `api` service would leave the same state. This diagnosis does not exclude it.

## Fix

Code or configuration. Owner: the implementer, in this repository. Vlad has no action.

1. In `docker-compose.yml`, add `restart: unless-stopped` to the `postgres` service.
2. In the same service, add the volume `postgres-data:/var/lib/postgresql/data`.
3. Declare the top-level volume `postgres-data:` under `volumes:`.
4. In `web/src/dev-environment.test.ts`, add `volumes?: { type: string; source: string; target: number | string }[]` to `ComposeService`.
5. Add a test that expects `service('postgres').restart` to be `unless-stopped`.
6. Add a test that expects one `volume` mount, source `postgres-data`, target `/var/lib/postgresql/data`.
7. In ADR 0007, record both settings and the janitor reason under Consequences. Keep the ADR at 60 lines or less.

Each setting alone stops the janitor. Keep both. The policy restores the store after a reboot. The volume keeps the data.

## Restore and verify

1. After the merge, update the main clone to the merge commit.
2. Run `docker compose up -d --build --wait` from the main clone.
3. Run `docker compose ps`. Both services must be healthy.
4. Run `orchestrator urls tehlivets-currency-converter --probe`. The dev URL must answer.
5. Open the app and start a worksheet. This proves that the API reaches the store.
6. Run `orchestrator clean containers` without `--apply`. It must refuse `currency-converter-postgres-1`.
7. Leave the stack running. Do not run `docker compose down` or `docker compose stop postgres` on this project.

## Risks

- The new volume starts empty. Earlier dev data can remain in unnamed volumes. Do not prune volumes.
- All worktrees share the compose project `currency-converter`. An old branch can recreate the store without the new settings.
- The main clone has untracked `web/.deployed.config.ts` and `web/e2e/_debug.spec.ts`. The image build copies them and type-checks them.
- Do not delete those files. If they break the build, build from a clean checkout of the merge commit.

## Not in this fix

- The health check and `/v1/health` do not read the store. A store check is a separate change.
- The boot race on `wg0` stays a known limit of ADR 0007. It did not cause this outage.
- Factory owner (`project-orchestrator`): the probe must skip DNS for IP-literal hosts. Item 5 reported this too.
- Factory owner: the janitor must log each removed container in the heartbeat log.
