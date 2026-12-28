# 0014 · Each phone screen fits one viewport

Status: accepted · 2026-12-28 · item tehlivets-currency-converter-13 · author: architect role

## Context

Item 13 asks that every phone screen fits one 390x844 viewport with no vertical scroll.
On 2026-12-28 the dev host measured 1744px for `/` and about 982px for the other routes at 390x844.
The footer, 11px to 13px text, and the converter explainers cause the overflow.
The item allows tabs, horizontal pages with dots, bottom sheets, and a dock of at most 5 items that shows only the open label.
The Praise Ready phone mockups use a fixed stage, a scroll-snap pager, and a dock with a wide open item.

## Options

| Option | Buys | Costs |
|---|---|---|
| (a) A fixed phone stage, one `Pager` with dots or segment tabs, and a dock that gives the open item room for its label. | One primitive for tabs and dots. Platform scroll-snap. No new dependency. | The lens maps through measured cells. Two specs change. |
| (b) Keep the scroll and shrink the content. | No new part. | Fails acceptance 1 and 2. |
| (c) shadcn `Carousel` (Embla) and Radix `Tabs`. | Library behaviour. | A new dependency. ADR 0004 rejected `Tabs`. |

## Decision

Choose (a). All rules apply below 768px only. From 768px nothing changes.
- The shell is a column of `100dvh`: header, stage, and `tab-bar-room`. The stage height is the `full-screen-card` token.
- The stage uses a minimum height, not a fixed height. A shorter screen scrolls. Content never clips.
- The footer leaves the phone. The `Sign in` link moves into the phone header as a 44px control.
- One `Pager` holds the pages of a screen. It is a CSS scroll-snap row. Its indicator is dots or segment tabs.
- Dots show up to 7 pages. More pages show a `2 / 12` counter. Dots are not controls.
- The pager is a focusable region. Arrow keys move one page. A live status says `Page 2 of 3`.
- A context sheet is a Radix `Dialog` at the bottom, from the installed `radix-ui`. It ships only when a screen needs it.
- The dock is the tab bar of ADR 0010 with at most 5 items. Only the open item shows its label. The other items show the mark and keep the label as the accessible name.
- The open item takes the width of its mark and label. The other items share the rest, at 44px or more each.
- The lens keeps the springs of ADR 0011. It maps its position through the measured cell rectangles, not through `bar width / cells`.
- Below 768px no text is smaller than 14px. `caption`, `fine`, `eyebrow`, and the 13px field labels become 14px. The dock label is 14px.

## Replaces

- ADR 0010: three labelled equal tabs, and bottom room above the footer.
- ADR 0011: equal cell width in the lens geometry. The springs and the gesture stay.
- ADR 0012: the 12px tab label. All measures of the island stay.

## Deciding factor

Only (a) meets all five acceptance points without a new dependency. Dots and tabs are two indicators of one pager.

## Charter drivers

- Serves: User convenience (one screen, no scroll, 14px text). Clients (the `/v1` contract does not change). Pragmatism (platform scroll-snap, installed Radix).
- Trades away: the phone footer line, and a measure step per frame in the lens.
- Scale target: 100,000 users. The change is static export only. It adds no request and no server state. Regions and stores do not change.

## Consequences

- `DESIGN.md` gains a `Phone screen` section. The designer owns that edit.
- A long list pages by a fixed count. It never grows the stage.
- An open on-screen keyboard can make the stage scroll. That is allowed.
- Native iOS and Android clients draw their own screens later. They reuse the rule, not the code.
