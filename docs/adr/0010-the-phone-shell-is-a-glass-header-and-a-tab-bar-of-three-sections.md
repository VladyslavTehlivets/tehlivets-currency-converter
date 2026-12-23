# 0010 · The phone shell is a glass header and a tab bar of three sections

Status: accepted · 2026-12-14 · item tehlivets-currency-converter-7 · author: architect role

## Context

Below 768px the header hides its links behind a `Menu` button. A phone user needs two taps to change section.
refd-pipeline shipped a glass bottom tab bar and a glass top header for phones (issues 272 to 276).
The portfolio rule says: show a tab bar only where the product has at least three app sections.
This product has three: Convert, Rates, and How it works. `PRIMARY_LINKS` already lists them.
ADR 0004 rejected the yana `Tabs` and Radix parts. ADR 0004 ported `thumb-reach` and `control-scale`.

## Options

| Option | Buys | Costs |
|---|---|---|
| (a) Port the refd `PhoneTabBar` idea and its spec to Next `Link` and the R6 tokens. | Proven shape and proven browser checks. One tap per section. | Three section marks to draw. Two e2e specs change. |
| (b) Keep the `Menu` button and restyle it as glass. | No new component. | Two taps stay. The item asks for a tab bar. |
| (c) A shadcn `Drawer` or Radix `Tabs` for sections. | Library behaviour. | A dependency for three links. ADR 0004 rejected `Tabs`. |

## Decision

Choose (a).
- Below 768px the shell shows a sticky glass header and a fixed glass tab bar. At 768px and wider nothing changes.
- The tab bar reads `PRIMARY_LINKS`. It has no `More` tab, because no fourth destination exists.
- A pure function maps a route to its section. `/result` belongs to Convert. `/rates/new` belongs to Rates. `/sign-in` belongs to no section.
- The bar is a full pill, 52px high, 34px from each side, and `max(16px, safe-area-inset-bottom)` from the bottom.
- The active tab is a pill inset 3px on every side, in `primary-container`. Each tab is at least 44px wide and high.
- Glass is the existing `glass` token with a backdrop blur and `shadow-island`. No new colour.
- The page adds `viewport-fit=cover`, so `env(safe-area-inset-*)` is not zero on iOS.
- The shell adds bottom room of `52px + max(16px, safe-area-inset-bottom) + 18px`, so the bar never covers the footer.
- The `Menu` button and its drop-down menu leave the phone header.
- Movement of the pill is `motion-safe` only. Superseded in part by ADR 0011: the pill is now a lens that slides on springs.

## Deciding factor

refd proved the shape and its tests on real phones. A port keeps both. The section list already exists in one place.

## Charter drivers

- Serves: Clients (the web client works on a phone now, and the `/v1` contract does not change). Pragmatism (reuse of refd and yana). User convenience (one tap per section).
- Trades away: about 3 KB of client code and two e2e specs that rewrite their phone branch.
- Scale target: 100,000 users. The change is static export only. It adds no request and no server state.

## Consequences

- Native iOS and Android clients draw their own tab bars later. They reuse the same three sections, not this code.
- A fourth section later adds a `More` tab and sheet, as refd ADR 0136 does. Do not add it before then.
- `DESIGN.md` gains the phone shell measures. The designer owns that edit.
