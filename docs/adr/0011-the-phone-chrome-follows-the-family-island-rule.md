# 0011 · The phone chrome follows the family island rule

Status: accepted · 2026-12-22 · item tehlivets-currency-converter-9 · author: architect role

## Context

ADR 0010 gave phones a glass header and a glass tab bar. Item 7 then tuned the measures by hand.
On 2026-12-22 the live dev host served a 56px header and a 70px island. The island was taller than the header.
`base-functionality` already holds 60px and 52px, but the dev image was older than that commit.
The code also uses an 18px gutter and a 34px island side. The family rule uses 16px and 32px.
The catalog skill `visual-design/phone-floating-island-nav` now states one rule for every vtehsol product.

## Options

| Option | Buys | Costs |
|---|---|---|
| (a) Map the product tokens to the skill values and port the skill test. | One rule for the family. A browser test proves it at 360px and 390px. | Content gains 4px of width. Two DESIGN.md rows change. |
| (b) Keep 18px and 34px. They also give a 32px difference. | No change. | Header 354px, not 358px. The skill test fails. Each product drifts. |
| (c) Rename the tokens to the skill names. | Same names in every product. | Churn in four files for no user value. |

## Decision

Choose (a).
- `phone-gutter` is `max(16px, safe-area-inset)`. The header stands in it.
- `tab-bar-inset` is `max(32px, safe-area-inset)`. `tab-bar-max` is 420px, centred.
- `header-height` stays 60px. `tab-bar-height` stays 52px. The island is 8px lower than the header.
- `tab-bar-room` is island height plus float plus 8px.
- Header and island keep `glass-blur` 24px and `radius-full` 9999px.
- The product keeps its token names. The skill allows a mapping.
- The tab label stays 12px and the mark stays 20px. 12px is the smallest text token of the product.
- The Playwright config takes `E2E_BASE_URL`. With it set, the suite runs against that host and starts no server.

## Deciding factor

Only (a) makes the skill test pass. The item asks for that test on the live host.

## Charter drivers

- Serves: Clients (one phone chrome across the family). Pragmatism (reuse of the skill and its test). User convenience (the content gains 4px).
- Trades away: the 12px label differs from the 11px skill label. The skill test does not check it.
- Scale target: 100,000 users. The change is static CSS. It adds no request and no server state.

## Consequences

- This ADR replaces the "34px from each side" measure of ADR 0010. The rest of ADR 0010 holds.
- A change to the family rule changes the skill first, then this product.
- `deploy` must rebuild the image. `docker compose up -d` without `--build` keeps the old CSS (ADR 0007).
- Known limit: `/v1/health` reports `local` in the container. The live run proves the CSS, not the commit.
