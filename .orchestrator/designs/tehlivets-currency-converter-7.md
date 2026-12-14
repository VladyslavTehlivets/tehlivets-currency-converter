# tehlivets-currency-converter-7 · Design: the phone shell and the phone screens

Status: complete

Designer role, 2026-12-14. Plan: the item spec. Decision: ADR 0010. Shared reference: root `DESIGN.md`, section Phone shell.
Prototype: Open Design project `vtehsol-family-tehlivets-currency-converter`, file `phone/index.html`. Open it bare for the gallery. Add `?screen=<name>` for one screen.
Renders: design-render artefacts of this item, 390px captures `390/<screen>.png` and `390/<screen>-end.png`, and 1440px captures `1440/<screen>.png`. Measures: `measurements.json`.
Stitch: not used. The earlier run spent one generation that timed out. Open Design holds the prototype, so no Stitch quota is spent again.

## Screens

Below 768px the phone form applies. From 768px, and at 1440px, every screen stays as the current build. The 1440px captures are that baseline.
Copy does not change. Every title, lede, label, and message is the current app text.

### Shell at 390px

- Header: one sticky glass pill, 56px high, `header-top` from the top, full width inside the gutters. It holds the brand link only. The `Menu` button, the drop-down, and `Explore` go.
- Tab bar: fixed glass pill, 70px high, 32px from each side, `tab-bar-bottom` from the bottom. Three equal tabs: Convert, Rates, How it works. A 20px mark sits over a 12px label. Tab positions never change (Jakob, serial position).
- Current tab: `primary-container` pill, 3px inside the bar, label at 600, `aria-current="page"`. `nav` has `aria-label="Sections"`.
- Section of a route: `/` and `/result` are Convert. `/rates` and `/rates/new` are Rates. `/how-it-works` is How it works. `/sign-in` and unknown routes have no current tab.
- Footer: the credit line and Sign in only. The tab bar holds the other three links (Hick: no duplicate choices). It starts `tab-bar-room` below the content, so it is never beside the bar.
- Page head eyebrow ("Follow the amount. Understand the rate.") is hidden below 768px. It wrapped to two lines and told the user nothing new.

### Screens by route

| Screen | Section | At 390px | At 1440px |
|---|---|---|---|
| `converter` | Convert | Hero title and lead, then the form card with eyebrow "Your conversion". From and To share one row. The hero eyebrow and "Review your rates" are hidden: the Rates tab replaces them. Example notice, then "See what the number means" as two stacked cards. | No change |
| `converter-loading` | Convert | Hero, then the form card with bones in the field order. | No change |
| `converter-trouble` | Convert | Hero, then the form card with the trouble notice above the fields. | No change |
| `error` | Convert | Full-screen card: refused heading and lede inside the card, the form, the error under its field, focus on the first refusal. | No change |
| `loading` | Convert | Full-screen card: "Finding the closest dated rate." and bones in receipt order. | No change |
| `result` | Convert | Full-screen card: title and lede, eyebrow "Converted amount", metric, the path nodes, the selected rates, the example notice. "Another conversion" (primary) and "Review rates" (quiet) sit full width at the card end. | No change |
| `result-long` | Convert | As `result`. A 25-digit amount wraps with `overflow-wrap: anywhere` and never rounds. | No change |
| `missing-rate` | Convert | Full-screen centred card: "One step needs a rate.", lede, "No result yet.", the missing direction, then "Add the missing rate" and "Change the conversion" full width at the end. | No change |
| `trouble` | Convert | Full-screen centred card: "No result yet.", the alert, then "Try again" and "Change the conversion" full width. | No change |
| `rates` | Rates | Page head with "Add a rate". Chip row: All, then the chips from `currencyChipsOf`. Count line. One bezel card per rate: direction, rate at `headline-lg`, date, Remove at the right. Example notice. "Direction matters." section. | No change, the table stays |
| `rates-filtered` | Rates | As `rates`, one chip chosen. Count line "2 of 5 rates name USD". | No change |
| `rates-one-direction` | Rates | As `rates` with no chip row, because fewer than two chips exist. | No change |
| `empty` | Rates | Full-screen centred card: "Start with a rate.", lede, the orb, "Keep your first dated rate.", one full-width "Add a rate". | No change |
| `rate-add` | Rates | Full-screen card: title and lede, From and To in one row, Rate, Rate date. "Keep rate" full width at the card end. | No change |
| `rate-add-error` | Rates | As `rate-add`, the error under the Rate field. | No change |
| `method` | How it works | Page head, then one card with four numbered steps. Step text is `caption`. | No change |
| `sign-in` | none | Eyebrow, title, lead, the provider door card. No tab is current. | No change |
| `tab-bar` | Rates | Close-up of the bar with its measures. | No tab bar |

Full-screen card rule: below 768px the page head moves inside the card at `headline-lg`. The card has `min-height: full-screen-card`. The main action sits at the card end (Fitts: near the thumb).

### Rate card and chips

- Chips: "All" first, then each `CurrencyChip` in alphabetical order. "All" is pressed when no chip is chosen. "All" is a control, not a `CurrencyChip`.
- Each chip is a `ChoiceChip` with `aria-pressed`. The row is a `group` named "Show rates that name".
- A second tap on a chosen chip returns to All. If a removal takes away the chosen currency, the filter returns to All.
- The chip row scrolls inside itself with the gutters as bleed. The page does not scroll sideways.
- The count line is `role="status"`: "5 rates", or "2 of 5 rates name USD".
- Remove names its rate: "Remove EUR → PLN at 2 Mar 2026, 12:00". After Remove, focus moves to the feed list (`tabindex="-1"`), as it moves to the table now.

## States

| Surface | Empty | Loading | Error | Success |
|---|---|---|---|---|
| Rate feed | `empty`, full-screen card with one action | `rates-loading`: three bone cards, `role="status"` "Loading your rates" | `rates-trouble`: alert in place of the feed. `rates-remove-trouble`: alert above the chips | `rates`, `rates-filtered`, `rates-one-direction` |
| Conversion form | The first draft is filled | `converter-loading` | `error`: message under the field, `aria-invalid`, `aria-describedby`, focus on the first refusal. `converter-trouble`: status notice above the fields | Opens `loading`, then `result` |
| Result | `empty` | `loading` | `missing-rate`, `trouble` (`role="alert"`) | `result`, `result-long` |
| Rate form | The Rate field is blank | The button ignores a second tap, as now | `rate-add-error`: message under the field, focus on the first refusal | Opens `rates` |

## Tokens

The design adds no colour. It uses these `DESIGN.md` colours:

| Role | Token |
|---|---|
| Glass header and tab bar | `glass` `#ffffffa8`, edge `rule` `#d4d8d077`, `shadow-island` |
| Glass with reduced transparency | `menu` `#faf9f3fa`, no blur |
| Current tab | `primary-container` `#dfece2`, label `on-primary-container` `#1c6247` |
| Other tabs, card text | `on-surface` `#222528` |
| Secondary text, dates, count line | `on-surface-variant` `#595e60` |
| Chosen chip, main action | `primary` `#207553`, `on-primary` `#ffffff` |
| Other chips, Remove, quiet actions | `quiet-fill`, `shadow-cta-quiet` |
| Errors | `error` `#963c34` on `error-container` `#f5e2dd` |
| Bones | `placeholder` `#e5e8df` |
| Fields | `field` `#eeefea`, `shadow-field` |

Measures: the Phone shell table in `DESIGN.md` (`glass-blur`, `phone-gutter`, `stack-gap`, `header-top`, `header-height`, `tab-bar-height`, `tab-bar-inset`, `tab-bar-bottom`, `tab-pill-inset`, `mark-size`, `tab-bar-room`, `full-screen-card`). This commit adds them with their reasons. It also replaces "Use the menu below 1101px" and names `eyebrow-fill`, which the code already uses.
Type: phone values of `display-lg`, `page-title`, `headline-lg`, `title`, `metric`, `brand`, `lead`, `label-lg`, `caption`, `fine`, `eyebrow`.
Radii: `radius-bezel` 33px and `radius-core` 27px on phones, `full`, `sm`, `note`, `node`, `orb`, `xs`.
Primitives: `Bezel`, `PageHead`, `Notice`, `Button` (`commit`), `NestedCtaLink`, `NestedCtaButton`, `Input`, `NativeSelect`, `Label`, `Skeleton`, `ProviderDoor`, and the new `ChoiceChip` (`commit` size, `quiet-fill`, `aria-pressed`). Tabs are `next/link` with `reachesAThumb`. No bare `<button>`.

Architecture (`frontend-ui-stack`): the rate book is server state from `listRates`. The chosen chip is client state in the Rates screen and resets when you leave it. The current tab comes from the route through `sectionOf(path)`. No state is shared between the shell and the screens.

## Mobile

- Thumb reach: the tab bar is in the bottom zone. The main action of each full-screen card is at its end, full width.
- Targets: tabs, chips, Remove, Sign in, and the brand link are at least 44 × 44px. Main actions are 50px high. Measured: no control under 44px on any screen.
- Safe areas: `viewport-fit=cover`. `header-top`, `tab-bar-bottom`, `phone-gutter`, and `tab-bar-inset` use `env(safe-area-inset-*)`.
- Height: `body` and `full-screen-card` use `100dvh`.
- Inputs are 16px, so iOS does not zoom.
- Sideways scroll: measured 0px on all 21 screens at 360px and at 390px, and 0px at 1440px.
- Pill inset: measured 3px on all sides. The first and last tabs touch the bar edges, so the pill stays 3px inside the bar.
- Focus: `scroll-padding` keeps a focused control clear of both glass bars. The tab focus ring sits 6px inside the tab.
- Reduced motion: no entry movement, no press scale, no bone pulse. The pill never slides. Renders used reduced motion.
- Forced colours: the current tab and the chosen chip get a `Highlight` border.

### Design loop findings

| Finding | Result |
|---|---|
| The footer text showed beside the tab bar under full-screen cards. | Fixed: the footer starts `tab-bar-room` below the content. |
| The page head eyebrow wrapped to two lines at 390px. | Fixed: hidden below 768px. |
| The earlier prototype changed copy on phones. | Fixed: copy is the app text. Phone and desktop share markup. |
| The earlier prototype used inline colour styles on rate cards. | Fixed: classes on tokens. |
| Full-page captures paint the fixed bar mid-page. | Fixed: captures are viewport size, at the top and at the end. |
| A path node wraps with a leading arrow. | Rejected: the arrow stays with its node, and the order reads. A vertical path adds a layout for one case. |
| Content shows in the 8px above the sticky header when you scroll. | Rejected: on iOS the status bar covers that strip. refd ships the same. |
| "Try again" is a quiet button beside a quiet link. | Rejected: it is the current `Button` primitive. This item keeps controls as they are. |

## Not doing

- No More tab, no sheet, and no swipe.
- No chips from 768px. No chip state in the URL. No server filter.
- No confirm step or undo for Remove.
- No change from 768px to 1440px. No copy change.
- No dark theme. No new colour, icon library, or dependency.
- No Stitch screens. Open Design holds the prototype.
