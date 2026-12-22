# Spec · tehlivets-currency-converter-9 · The phone chrome follows the family island rule

Item: the phone header and the glass island follow the catalog skill `visual-design/phone-floating-island-nav`.
Author: architect role, 2026-12-22. New decision: [ADR 0011](../../docs/adr/0011-the-phone-chrome-follows-the-family-island-rule.md).
Skill check: `skillctl` was available. The role skill, the island skill, and the named lenses loaded.

## Archetypes

- Problem class: transformation and presentation (`dd-problemclass-problem-classes`). No state changes.
- Business archetype: none (`archetype-catalog-overview-001`). The near miss is `archetype-quantity-money`. The item has no amount and no rate.
- Key question (`dd-heuristics-key-questions`): "Does the phone chrome of this product match the family rule?" One model answers it: the skill token table. A browser test checks the rendered result against it.
- The `archetype-classifier` subagent gave the same result. It found no algorithm archetype.

Why the live host fails, measured on 2026-12-22:

| Fact | Value |
|---|---|
| Live dev CSS | `--header-height:56px`, `--tab-bar-height:70px`, gutter 18px, inset 32px |
| `base-functionality` at `8aad48a` | header 60px, island 52px, gutter 18px, inset 34px |
| Live container | built before commit `1b72c96`, `/v1/health` revision `local` |
| Skill rule | header 60px in a 16px gutter, island 52px, side 32px, float 16px, max 420px |

Two causes exist. The dev image is stale. The code gutter and inset differ from the rule.

Reuse, checked against `pipeline/reuse-registry.md` and the catalog:

| Part | Reused from | How |
|---|---|---|
| Rule and values | `visual-design/phone-floating-island-nav` | Map the product tokens to the skill values. |
| Browser test | the skill "Test it" table | Port it as one spec at 360x780 and 390x844. |
| Tab bar and header | this repo `phone-tab-bar.tsx`, `site-header.tsx` (item 7) | Keep both. Change tokens and one class. |
| Live run | the untracked `web/.deployed.config.ts` idea in the main clone | Replace it with `E2E_BASE_URL` in `playwright.config.ts`. |
| Served-build guard | registry row "The e2e server proves its build" | Keep it for local runs. Skip it on a live run, because the container reports `local`. |

Rejected reuse:

- Skill token names (`--island-height`, `--island-side`). Renaming churns four files and adds no user value. The skill allows a mapping.
- Skill tab label 11px and tab icon 22px. The product's smallest text token is 12px (`text-fine`), and item 7 pinned it with a test. The skill test does not check these.
- Project-orchestrator `dashboard/src/components/ui/tab-bar.tsx`. This repo already has a working tab bar.

## Domain model

The `conversion` and `worksheet-api` domains do not change. The terms are presentation tokens in `web/src/app/globals.css`, below 768px.

| Term | Kind | Value |
|---|---|---|
| `phone-gutter` (left, right) | value object, CSS token | `max(16px, env(safe-area-inset-left))`, the same at the right |
| `header-height` | CSS token | 60px (no change) |
| `tab-bar-height` | CSS token | 52px (no change) |
| `tab-bar-inset` (left, right) | CSS token | `max(32px, env(safe-area-inset-left))`, the same at the right |
| `tab-bar-max` | new CSS token | 420px. The island centres with `margin-inline: auto`. |
| `tab-bar-bottom` | CSS token | `max(16px, env(safe-area-inset-bottom))` (no change) |
| `tab-bar-room` | CSS token | `tab-bar-height + tab-bar-bottom + 8px` (was 18px) |
| `glass-blur` | CSS token | 24px (no change), on the header and the island |
| `radius-full` | CSS token | 9999px (no change), on the header and the island |

Invariants, at every phone width below 768px with no safe area:

1. The header is 60px high, a 9999px pill, and 16px from each side.
2. The island is 52px high, a 9999px pill, and 32px from each side, up to 420px wide.
3. The island is lower than the header and at least 32px narrower.
4. The gap under the island is 16px, or the safe-area inset when larger.
5. The header and the island use the same blur of 24px.
6. Every tab is at least 44 x 44px.
7. The island never covers the footer.

Expected boxes: header 328px at 360 and 358px at 390. Island 296px at 360 and 326px at 390.
The current tab is about 96px at 360px with three equal tabs. That meets the 92px skill target with no change.
Events: none.

## Architecture drivers

| Driver | Effect |
|---|---|
| Clients | Serves. One phone chrome across the family. `/v1` and `docs/api.md` do not change. |
| Pragmatism | Serves. Reuses the skill values and the skill test. User convenience: content gains 4px of width. |
| Scale | Neutral. Static CSS only. No request, no server state. 100,000 users see the same file. |
| Cost | Neutral. No dependency, no service. |
| Trade away | The tab label stays 12px against the 11px skill label. The full-screen card grows 10px. |

Functional driver: the skill test passes on the live dev host. Quality drivers: 44px targets, no sideways scroll at 360px, safe areas, reduced transparency.
Constraint: ADR 0007. The dev host is a compose service on the factory machine. Only a rebuild changes its CSS.

## ADR context

| ADR | Effect |
|---|---|
| 000 charter drivers | Cited. The change adds no client logic. |
| 0004 the web client ports the yana design system | Read. The token system stays. No new colour. |
| 0007 the dev environment runs as a compose service | Read. `deploy` must run `docker compose up -d --build --wait` from the merged `base-functionality`. |
| 0010 the phone shell | Amended by 0011. The "34px from each side" measure goes. All else holds. |
| 0011 (new) the phone chrome follows the family island rule | Records the token map, the 420px cap, the 12px label, and `E2E_BASE_URL`. |

`DESIGN.md` must change the `phone-gutter` and `tab-bar-inset` rows and add `tab-bar-max`. The designer owns that edit.

## Module seams

Only `web/` changes. `conversion/` and `worksheet-api/` stay untouched.

| Seam | Contract | Rule |
|---|---|---|
| `app/globals.css` phone block | The token values in the Domain model table. | Only this block holds phone measures. No literal px in components. |
| `components/shell/phone-tab-bar.tsx` | Adds `max-w-(--tab-bar-max) mx-auto`. Keeps `nav` with `aria-label="Sections"`. | Only the shell positions fixed parts. |
| `components/shell/site-header.tsx` | No change. It reads `header-height`, `glass-blur`, `rounded-full`. | Desktop classes stay. |
| `app/layout.tsx` | No change. It reads the gutter and `tab-bar-room`. | One shell decides what fits. |
| `web/playwright.config.ts` | `E2E_BASE_URL` set: `baseURL` is that value, no `webServer`, no `before-any-spec` dependency. Unset: no change. | The live run never writes to the dev store. The island spec only reads pages. |
| `lib/worksheet-api.ts` | No change. | No new API call. |

Leaks to avoid (`module-boundaries-violation-taxonomy`): a px literal for a phone measure in a component, and a second copy of a token value in a test. The test may hold the expected numbers from the skill table, because they are the specification.

## Test scenarios

End-to-end, new file `web/e2e/the-phone-chrome-follows-the-floating-island-rule.spec.ts`. Run each test at 360x780 and at 390x844.

| Test name |
|---|
| `the header is a 60px pill in the 16px gutter at ${width}px` |
| `the island is a 52px pill 32px from each side at ${width}px` |
| `the island floats 16px above the bottom at ${width}px` |
| `the island is lower and at least 32px narrower than the header at ${width}px` |
| `the header and the island share a 24px blur and a 9999px radius at ${width}px` |
| `every tab answers to a thumb at ${width}px` |
| `the island stays 420px wide and centred on a 740px landscape phone` |

Measure with `getBoundingClientRect()`. Assert `backdrop-filter` contains `blur(24px)` and `border-radius` is `9999px`.
Pages: `/`, `/rates`, `/how-it-works`. These read only, so the live run writes no worksheet.

Changed specs:

| File | Change |
|---|---|
| `a-phone-reaches-every-section-from-the-tab-bar.spec.ts` | Remove `the tab bar is a floating island smaller than the header`. The new spec owns it. |
| `the-result-is-one-full-screen-card-on-a-phone.spec.ts` | Must stay green with the 10px taller card. |
| `every-route-fits-the-screen-without-sideways-scroll.spec.ts` | Must stay green at 360px. |

Proof runs:

1. Local: `cd web && npx playwright test`.
2. Live, after `deploy`: `E2E_BASE_URL=http://10.13.13.4:7070 npx playwright test the-phone-chrome-follows-the-floating-island-rule`.

## Not doing

- No 11px tab label and no 22px mark. ADR 0011 keeps 12px and 20px.
- No token rename to the skill names.
- No dark mode. The product has no dark scheme.
- No `More` tab and no count badge. The product has three sections (ADR 0010).
- No revision stamp in the dev image. The ADR 0007 known limit stays. A separate item can port the yana stamp.
- No change at 768px and wider.
