# Spec · tehlivets-currency-converter-7 · The Vtehsol soft family phone UI

Item: a phone user gets a glass top header, a glass bottom tab bar, feed screens, filter chips, and full-screen cards below 768px. Desktop does not change.
Author: architect role, 2026-12-14. New decision: [ADR 0010](../../docs/adr/0010-the-phone-shell-is-a-glass-header-and-a-tab-bar-of-three-sections.md).
Skill check: `skillctl` was available. The role skill and the named skills loaded.

## Archetypes

- Problem class: transformation and presentation (`dd-problemclass-problem-classes`). Data comes in and no state changes.
- Business archetype: none. The near miss is `archetype-quantity-money`. The item changes no amount, rate, rounding, or route through PLN.
- Key question (`dd-heuristics-key-questions`): "Where am I, and how do I reach the next section with one thumb?" The shell answers it. No server model answers it.
- The `archetype-classifier` subagent gave the same result.

Reuse, checked against `pipeline/reuse-registry.md`:

| Part | Reused from | How |
|---|---|---|
| Tab bar | refd-pipeline `web/src/components/PhoneTabBar.tsx` and its unit test | Port the active-tab logic and the 3px pill. Use `next/link` and `usePathname`. |
| Tab bar checks | refd-pipeline `e2e/specs/phone-tab-bar.spec.ts`, `e2e/support/phone-screen.ts` | Port the pill inset, the glass surface, the footer clearance, the 360px check, and the laptop check. |
| Section list | this repo `web/src/components/shell/primary-links.ts` | The tab bar reads it. No second list. |
| Glass header | this repo `site-header.tsx` (`bg-glass`, `shadow-island`) | Add the phone form in the same component. |
| Filter chips | yana-wishlist `frontend/src/components/ui/choice-chip.tsx` | Port the `chip` shape and the `default` tone only. Register it in `a-control-comes-from-a-primitive`. |
| Feed and full-screen cards | this repo `Bezel` and `bezel-surface.ts` (phone radii 33px and 27px) | Compose. No `Card` primitive (ADR 0004 rejected it). |
| Thumb and fit checks | this repo `a-control-answers-to-a-thumb`, `every-route-fits-the-screen-without-sideways-scroll`, `reduced-motion-stops-movement` | Extend. |

Rejected reuse:

- refd `WiecejTelefonu.tsx` (the `More` sheet). This product has no fourth destination.
- shadcn `Drawer` and Radix `Tabs`. A dependency for three links. ADR 0004 rejected `Tabs`.
- refd swipe card (issue 275). This product has no accept or reject decision to swipe.

## Domain model

The `conversion` and `worksheet-api` domains do not change. The terms below are web read-model terms. They live in `web/src/lib` as pure functions.

| Term | Kind | Meaning |
|---|---|---|
| `Section` | value object | One app section: route, label, and mark. Three exist: Convert, Rates, How it works. |
| `sectionOf(path)` | pure function | Gives the section that owns a route, or no section. |
| `RateBook` | read model (exists) | The rates that `GET /v1/worksheet/rates` returned, at most 500. |
| `CurrencyChip` | value object | One ISO 4217 code that narrows the rate book. |
| `currencyChipsOf(rates)` | pure function | Gives the chips that narrow the book, in alphabetical order. |
| `ratesNaming(rates, currency)` | pure function | Keeps each rate whose `from` or `to` is the currency. |
| chosen chip | client state | One chip or none. It lives in component state. It resets when you leave Rates. |

Invariants:

1. The tab bar shows only when the product has at least three sections.
2. At most one tab is current. The tab of the current route's section is current.
3. `/` and `/result` belong to Convert. `/rates` and `/rates/new` belong to Rates. `/how-it-works` belongs to How it works.
4. `/sign-in` and an unknown route belong to no section. No tab is current there.
5. A chip names a currency that some rate names. A currency that every rate names gives no chip, because it does not narrow the list.
6. The chip row shows only when at least two chips exist.
7. A chip means "the rate names this currency". It never means "this currency can convert". That question belongs to `conversion/` behind the API.
8. A filter never changes the rate book. Remove still acts on the full book and keeps focus rules from item 1.

Events: none. A tap on a tab or a chip changes client state only. It is not a domain event.

## Architecture drivers

| Driver | Effect |
|---|---|
| Clients | Serves. The web client works on a phone now. The `/v1` contract and `docs/api.md` do not change. Native apps later reuse the three sections, not this code. |
| Pragmatism | Serves. Ports refd and yana parts with their tests. One tap per section is the user convenience. |
| Scale | Neutral. Static export only. No new request, no server state. The chip filter is O(n) per tap with n at most 500 (ADR 0002 cap). |
| Cost | Neutral. No dependency, no service. About 3 KB of client code. |
| Trade away | Two e2e specs rewrite their phone `Menu` branch. The tablet range 768px to 1100px keeps the current header. |

Functional driver: one-tap section change and a findable rate on a 390px phone. Quality drivers: touch targets of 44px, no sideways scroll at 360px, safe-area insets, reduced motion, and zero axe violations.

## ADR context

| ADR | Effect |
|---|---|
| 000 charter drivers | Cited. "The web client computes nothing" holds: chips narrow a list. They compute no rate. |
| 0002 rates live in a server worksheet | Read. The 500-rate cap keeps the client filter bounded and complete. |
| 0004 web client ports the yana design system | Extended. `ChoiceChip` joins the ported primitives. `Card` and `Tabs` stay rejected. |
| 0008, 0009 sign-in | Untouched. `/sign-in` keeps its footer link and its door. It is no tab. |
| 0010 (new) the phone shell | Records the glass header, the three-section tab bar, the safe-area rules, and the measures. |

`DESIGN.md` must gain the phone shell measures. The designer owns that edit. The designer also reconciles the line "Use the menu below 1101px" with the 768px phone boundary.

## Module seams

Only `web/` changes. `conversion/` and `worksheet-api/` stay untouched.

| Seam | Contract | Rule |
|---|---|---|
| `lib/routes.ts` → `lib/phone-section.ts` | `sectionOf(path: string): Section \| undefined` | `lib/` imports no component. |
| `components/shell/primary-links.ts` | `PRIMARY_LINKS` gains a `mark` for each link. It stays the one section list. | The header, the footer, and the tab bar read it. |
| `components/shell/phone-tab-bar.tsx` | `PhoneTabBar()` reads `usePathname()` and `PRIMARY_LINKS`. `nav` with `aria-label="Sections"`. | Only the shell positions fixed parts. Screens never do. |
| `components/shell/site-header.tsx` | Below 768px: sticky glass bar, brand only, top inset `max(8px, safe-area-inset-top)`. The `Menu` button and drop-down go. At 768px and wider: no change. | Desktop markup and classes stay as they are. |
| `app/layout.tsx` | Mounts `PhoneTabBar` after `SiteFooter`. Adds bottom room on phones. Adds `viewportFit: 'cover'`. | One shell decides what fits (yana ADR 029). |
| `lib/rate-book.ts` | `currencyChipsOf(rates: DatedRate[]): string[]` and `ratesNaming(rates, currency): DatedRate[]` | Chip vocabulary stays here. The shell never names a currency. |
| `components/ui/choice-chip.tsx` | `ChoiceChip` with `chosen`, `aria-pressed`, `size` from `control-scale`. | Screens style chips through the primitive only. |
| `components/rate-feed.tsx` | `RateFeed({ rates, onRemove })`: one bezel card per rate, below 768px. `RateTable` stays at 768px and wider. | Both read the same `RateBook`. The hidden form uses `display: none`. |
| `lib/worksheet-api.ts` | No change. | No new API call. |

Leaks to avoid (`module-boundaries-violation-taxonomy`): a currency code literal in the shell, a route literal outside `lib/routes.ts`, and a raw colour outside the tokens.

## Test scenarios

Unit tests (`npm test`):

| File | Test name |
|---|---|
| `lib/phone-section.test.ts` | `the converter and the result belong to Convert` |
| | `the rates and adding a rate belong to Rates` |
| | `sign-in and an unknown route belong to no section` |
| `components/shell/primary-links.test.ts` | `the tab bar has at least three sections` |
| `lib/rate-book.test.ts` | `a currency that every rate names offers no chip` |
| | `a single rate offers no chips` |
| | `chips come in alphabetical order` |
| | `a chip keeps only the rates that name its currency` |
| `components/ui/a-control-comes-from-a-primitive.test.ts` | Extended. A raw chip button fails the guard. |

End-to-end tests (`npx playwright test`). Use `page.emulateMedia({ reducedMotion: 'reduce' })` and assert that it applied.

| File | Test name |
|---|---|
| `a-phone-reaches-every-section-from-the-tab-bar.spec.ts` | `the tab bar marks the section of the current route` |
| | `every tab answers to a thumb` |
| | `the active pill stays 3px inside the bar on the first and last tab` |
| | `the tab bar has a visible glass surface` |
| | `the tab bar never covers the footer` |
| | `no tab is current on sign-in` |
| | `the tab bar is reachable by keyboard with visible focus` |
| | `the page reaches under the safe areas` |
| | `a laptop and a tablet keep the header links and show no tab bar` |
| `a-phone-finds-a-rate-by-currency.spec.ts` | `a phone shows each rate as a card with its own remove action` |
| | `a currency chip narrows the rates to that currency` |
| | `rates in one direction offer no chips` |
| `the-result-is-one-full-screen-card-on-a-phone.spec.ts` | `the receipt fills the phone screen between the header and the tab bar` |
| | `adding a rate is one full-screen card on a phone` |
| `every-route-fits-the-screen-without-sideways-scroll.spec.ts` | Extended with a 360px width. |
| `a-control-answers-to-a-thumb.spec.ts` | The `Menu` branch goes. The tab bar is in every phone sweep. |
| `every-action-is-reachable-by-keyboard-with-visible-focus.spec.ts` | The `Menu` branch becomes the tab bar path. |
| `reduced-motion-stops-movement.spec.ts` | Extended. The tab pill and the chips do not move. |
| `design-evidence.spec.ts` | Captures every screen at 390px and 1440px for the PR. |

Designer input: draw each phone screen at 390px in the Open Design project `vtehsol-family-tehlivets-currency-converter`, from `DESIGN.md` tokens only.
Screens: converter, loading, result, missing-rate, error, rates with chips, empty, rate-add, method, sign-in, and a tab bar close-up.

## Not doing

- No `More` tab and no sheet. A fourth section later adds them (ADR 0010).
- No swipe gesture. No screen holds an accept or reject decision.
- No chips at 768px and wider. The item keeps desktop unchanged. A desktop filter is a separate item.
- No chip state in the URL. No server-side filter and no paging of rates.
- No "currencies this rate can convert" filter. That is conversion logic behind the API.
- No sign-in tab and no account indicator in the header.
- No change to the tablet range 768px to 1100px.
- No API, Java, or database change. No new dependency. No icon library: the three marks are inline SVG in `currentColor`.
- No screen design in this plan. The designer draws the screens.
