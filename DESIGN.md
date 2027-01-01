---
name: Currency Converter Soft Family R6
colors:
  primary: '#207553'
  on-primary: '#ffffff'
  primary-container: '#dfece2'
  on-primary-container: '#1c6247'
  surface: '#f4f1eb'
  surface-container: '#faf9f5'
  on-surface: '#222528'
  on-surface-variant: '#595e60'
  error: '#963c34'
  error-container: '#f5e2dd'
  field: '#eeefea'
  placeholder: '#e5e8df'
  rule: '#d4d8d077'
  glass: '#ffffffa8'
  menu: '#faf9f3fa'
  scrim: '#22252840'
typography:
  display: Bricolage Grotesque
  body: Instrument Sans
rounded:
  sm: 17px
  md: 27px
  lg: 32px
  xl: 39px
  full: 9999px
spacing:
  micro: 4px
  bezel: 7px
  control: 16px
  card: 30px
  section: 80px
---

# Currency Converter design reference

## Overview

You convert an amount and inspect each selected directional rate.
The approved source remains `currency-converter-666f/soft/` in OpenDesign.
Forest green identifies this product within the cream and silver family.
This file defines the shared tokens for design, implementation, and review.
The item design document defines screens and states.

## Colors

Use the named colors above through semantic CSS properties or Tailwind tokens.
Use `primary` for the main action and `on-primary-container` for focus and quiet actions.
Use `error` with explicit error text and `error-container` for blocking notices.
The additional field, placeholder, rule, glass, and menu tokens preserve existing approved materials.

| Material token | Value | Purpose |
| --- | --- | --- |
| `gradient-bezel` | `linear-gradient(145deg, #fff9, #dadcd680)` | Silver outer surface |
| `gradient-core` | `linear-gradient(145deg, #ffffffec, #faf9f5df)` | Cream inner surface |
| `gradient-mesh` | Primary-container at 83% 8%, transparent at 48%. Silver `#e4e6e4a0` at 12% 74%, transparent at 54%. | Approved ambient canvas |
| `gradient-halo` | Primary-container ellipse, transparent at 68% | Conversion form backing |
| `glyph-fill` | `#ffffff57` | Nested CTA circle |
| `quiet-fill` | `#fff9` | Secondary CTA surface |
| `eyebrow-fill` | `#ffffff8c` | Eyebrow pill. The code already uses it as `white/55`. |

## Typography

Keep the approved self-hosted fonts and their licenses.
Use tabular numerals for amounts, rates, and dates.
Never round a decimal to fit its container.

| Token | Desktop | Phone |
| --- | --- | --- |
| `display-lg` | `clamp(38px, 5.2vw, 76px)` | 44px |
| `page-title` | `clamp(34px, 4vw, 52px)` | 37px |
| `headline-lg` | `clamp(27px, 3vw, 42px)` | 30px |
| `title` | 22px | 22px |
| `metric` | 54px | 42px |
| `brand` | 21px | 19px |
| `lead` | 18px | 17px |
| `body-md` | 16px / 25px | 16px / 25px |
| `unit`, `label-lg` | 15px, 14px | Same |
| `caption`, `fine`, `eyebrow` | 13px, 12px, 11px | 14px each (ADR 0014). No phone text is smaller than 14px. |

Heading weight is 600, line height is 1.07, and tracking is -0.045em.
Title tracking is -0.025em. Metric tracking is -0.05em and line height is 1.1.
Brand tracking is -0.04em. Eyebrow tracking is 0.13em.
Body weight is 400. Labels use weight 600 and line height 20px.

## Layout

Use the existing Tailwind spacing scale with a 4px base unit and half steps.
Use semantic spacing above for surface and section composition.
Card padding becomes 24px below 1024px. Bezel padding becomes 6px below 768px.
The product shell has a 1160px maximum width and desktop padding of 24px 44px 64px.
Phone padding is 16px at the top, `phone-gutter` at the sides, and `tab-bar-room` at the bottom. Tablet horizontal padding is 28px.
The desktop hero uses columns of 1.02fr and 1fr, with a 60px gap.
The desktop receipt uses columns of 1.45fr and 1fr.
The hero gap stays 60px on tablets and becomes 44px on phones.
Use one column below 768px. Use the phone shell below 768px. Keep the current header from 768px.
Keep the navigation position constant across routes.
Use `measure-reading: 62ch` for prose and `43ch` for hero copy.
Use `target-min: 44px`, `input-min: 49px`, `cta-min: 50px`, and `glyph-size: 38px`.
These target tokens extend the reference to make keyboard and touch requirements explicit.
Use `focus-width: 3px`, `focus-offset: 4px`, and `input-focus: 2px`.
Use `safe-area-inset-*` and `viewport-min: 100dvh` for device boundaries.
Use `overflow-wrap: anywhere` for exact amounts and long rate strings.

## Elevation and depth

| Token | Value |
| --- | --- |
| `shadow-bezel` | `inset 0 1px 0 #fffe, 0 22px 62px -30px #343b3029` |
| `shadow-core` | `inset 0 1px 0 #fff, inset 0 -1px 0 #22252806` |
| `shadow-island` | `inset 0 1px 0 #fff, 0 8px 32px #343b3010` |
| `shadow-cta` | `inset 0 1px 1px #fff9, 0 4px 12px #30362b0c` |
| `shadow-cta-quiet` | `inset 0 1px 0 #fff, 0 2px 10px #27362e08` |
| `shadow-glyph` | `inset 0 1px 1px #fff7` |
| `shadow-field` | `inset 0 2px 4px #30362b07, inset 0 -1px 0 #fff` |
| `shadow-highlight` | `inset 0 1px 0 #fff` |
| `shadow-menu` | `0 20px 40px #27362e1a` |

## Shapes

Use outer radius 39px and inner radius 32px for concentric bezels.
Use phone radii 33px and 27px. Use 17px inputs and full-radius CTAs.
Existing detail radii remain named: `xs: 10px`, `note: 18px`, `node: 20px`, `menu: 25px`, and `orb: 28px`.
Use `ease-spring: cubic-bezier(0.22, 1, 0.36, 1)`.
Use entry duration 850ms, control duration 450ms, and glyph duration 500ms.
Entry moves 20px. Hover glyph movement is 2px. Press scale is 0.97. A pressed phone tab swells to 1.06 instead, and the tab-bar lens lifts to 1.06.
Disable transitions, entry movement, skeleton pulsing, and smooth scrolling for reduced motion.

## Components

Reuse `Bezel`, `PageHead`, `SectionHead`, `Notice`, and the existing shell.
Reuse `Button`, `NestedCtaLink`, `Input`, `NativeSelect`, `Label`, and `Skeleton` from the existing component directory.
Use `commit` controls for form submission and `reachesAThumb` for smaller visible controls.
Keep nested CTA glyphs decorative. The complete CTA is one accessible control.
Keep forms labeled and connect each error through `aria-describedby` and `aria-invalid`.
Use named primitive styles for every button and button-like link.

## Phone shell

Reason: ADR 0010 gives phones a glass header and a tab bar of three sections.
ADR 0012 maps the measures to the family rule `visual-design/phone-floating-island-nav`.
These measures apply below 768px only. From 768px the shell does not change.
The shell adds no colour. It uses `glass`, `rule`, `menu`, `primary`, and `primary-container`.

| Token | Value | Reason |
| --- | --- | --- |
| `glass-blur` | 24px | Content moves under the glass header and the tab bar. |
| `phone-gutter` | `max(16px, env(safe-area-inset-left))`, the same at the right | The header stands in it. Keeps content out of a landscape notch. |
| `stack-gap` | 12px | Space between the header and the first card, and between feed cards. |
| `header-top` | `max(8px, env(safe-area-inset-top))` | Keeps the header below the status bar. |
| `header-height` | 60px | Holds the 44px brand link. |
| `tab-bar-height` | 52px | Tall enough for a 44px touch target plus the 3px `tab-pill-inset` on each side. |
| `tab-bar-inset` | `max(32px, env(safe-area-inset-left))`, the same at the right | The bar is a floating island. 32px is the 16px `phone-gutter` plus 16px, so the island is at least 32px narrower than the header. |
| `tab-bar-max` | 420px, centred with `margin-inline: auto` | Keeps the tabs in thumb reach on a landscape phone. |
| `tab-bar-bottom` | `max(16px, env(safe-area-inset-bottom))` | Keeps the bar above the home indicator. |
| `tab-pill-inset` | 3px | The current-tab pill sits inside the bar on every side. |
| `mark-size` | 20px | A section mark reads beside the 14px label of the open item. |
| `tab-bar-room` | `calc(tab-bar-height + tab-bar-bottom + 8px)` | Bottom room of the page. The bar never covers content. |
| `full-screen-card` | `calc(100dvh - header-top - header-height - stack-gap - tab-bar-room)` | One card fills the space between the header and the tab bar. |

- Glass: `glass` fill, `glass-blur` and `shadow-island`. It has no edge.
- With `prefers-reduced-transparency`, glass uses `menu` and no blur.
- Lens: a `primary-container` pill with a white inset top highlight and a faint 2px/6px shadow (no ring) (Open Design pass, Soft Family) that slides under the open tab on unit-mass springs (ADR 0011). A press lifts it to 1.06. A drag carries it with a rubber band of 15% of a cell at the ends, and speed stretches it up to +14% wide and -7% tall. A page of no tab shows no lens.
- Accent copy: a second copy of each tab in `on-primary-container` shows through as far as the lens covers it, so the label colour follows the lens. The accent copy uses weight 600 and the other copies weight 500, so the open tab differs by more than hue.
- Other tabs: `on-surface`, mark only. Their label stays in the DOM as visually hidden text, so it is the accessible name (ADR 0014). The desktop header links keep current weight 600, others 500. Marks are inline SVG in `currentColor`, 1.5 stroke.
- Open tab: mark and label side by side, `label-lg` (14px) at weight 600, 8px gap, 16px side padding. It takes the width of its content. The other tabs share the rest at `target-min` (44px) or more each.
- Chosen chip: `primary` fill, `on-primary` text, weight 600 and a leading check mark. Other chips: `quiet-fill`, weight 500 and `shadow-cta-quiet`.
- With `forced-colors`, the current tab and the chosen chip get a 2px `Highlight` border.

## Phone screen

Reason: ADR 0014 asks that each phone screen fits one 390x844 viewport with no vertical scroll.
These rules apply below 768px only. From 768px the screens do not change.
The section adds one colour, `scrim`, and the sizes below. All other values come from this file.

| Token or rule | Value | Reason |
| --- | --- | --- |
| Shell | One column of `viewport-min` (`100dvh`): header, stage, `tab-bar-room` | The page has one fixed frame. The phone footer is removed. |
| Stage | Page head, then one `Bezel` that takes the rest of the height (`flex: 1`), as a minimum height | A shorter viewport scrolls. Content never clips. |
| Page head | `Eyebrow` with 8px bottom margin, then `page-title`. No lede on a phone. | The card body carries the state text. The head stays at two lines. |
| Head gap | `stack-gap` (12px) under the page head | Same rhythm as the header gap. |
| Card foot | The main call to action sits at the bottom of the card (`margin-top: auto`) | The action stays in the thumb zone. |
| One notice slot | A card shows at most one `Notice`. A trouble notice replaces the example notice. | Keeps the stage inside the viewport. |
| `header-signin` | `primary-container` pill, `on-primary-container` text, `label-lg` weight 600, `target-min` tall, 16px side padding | The sign-in link moves from the footer into the header. On `/sign-in` it keeps the same look and adds `aria-current="page"`. A fill change alone would carry state. |
| `pager` | A CSS scroll-snap row. Each page is 100% of the card width. | One primitive for result pages, rate pages and method steps. |
| `pager-dot` | 8px circle, `on-surface-variant` | Shows the page count at about 6:1. Dots are not controls. |
| `pager-dot-current` | 24px by 8px pill, `primary` | Shape and colour both mark the current page. |
| `pager-dot-gap` | 8px | Dots read as one group. |
| Dot limit | 7 dots. More pages show a `2 / 12` counter in `label-lg`. | Dots stop being countable above 7. |
| `rate-page-size` | 4 rows | Four 60px rows fit the rates card with `Add a rate` at the card foot at 390x844. |
| `list-row-min` | 60px: `target-min` plus 8px above and below | A whole row is one tap target. A trailing chevron at `mark-size` in `on-surface-variant` shows that it opens a sheet. |
| `sheet` | Bottom dialog, full width, `surface-container` fill (opaque), `shadow-menu`, 33px top radius (phone bezel), 8px top padding, 16px plus `safe-area-inset-bottom` under the last control | Holds context actions. It covers the dock while open. |
| `sheet-grab` | 36px by 5px pill, `on-surface-variant` at 35% | Signals the sheet can close by a swipe down. Decorative only. |
| `scrim` | `#22252840` (`on-surface` at 25%) | Dims the page behind a sheet. Text under it is not read. |

- The pager is a focusable region with `aria-roledescription="carousel"` and a name. Left and Right arrows move one page.
- A visually hidden live status says `Page 2 of 3` after each move.
- A pager has a control or a text cue as well as dots. The result uses a quiet `Button` (`Show the two steps`, `Back to the result`). The method uses `Next step`. The rates list uses the live count `Rates 1–4 of 12`.
- A sheet is a Radix `Dialog` from the installed `radix-ui`. Escape, the `Close` button and a scrim tap close it. Focus returns to the row that opened it.
- A tab label, chip, button or call to action never truncates and never has a fixed width. Test it with `Jak to działa`, `Przelicz`, `Kursy`, `Як це працює`, `Конвертувати` and `Курси`.

## Control rules

Controls have no contour. Buttons, calls to action, chips, tabs, text fields, selects, the phone tab bar and the header have no border, no outline and no ring in any state. Four things stay:

- State shows by fill plus a cue that is not colour: weight 600 against 500, and a leading check mark on a chosen chip. Fill or hue alone never carries state (WCAG 1.4.1, 1.4.11).
- A fill needs 1.3:1 against its surface. The palette cannot give that to `quiet-fill` (about 1.07:1), so a resting chip or secondary button takes a lift (`shadow-cta-quiet`), not an edge. Text on every fill is at least 4.5:1.
- The keyboard focus ring stays: the global 3px `on-primary-container` outline with a 4px offset.
- An edge is lawful only under `@media (forced-colors: active)`: `ButtonText` on buttons, chips and calls to action, `CanvasText` on the tab bar, `Highlight` on the current tab and the chosen chip.

Text fields (inputs, selects, textareas) take a soft tonal inset fill, not an edge: `input-fill` (`#d8dbd1`, 1.33:1 against the card `#faf9f5`, 1.24:1 against the page surface `#f4f1eb`) with a faint inset lift (`shadow-field`). Placeholder and text on it stay at 4.5:1 or more. The focus ring stays.

An error shows by three cues together: the `input-error-fill` tone (`#ebd0ca`, 1.38:1 against the card `#faf9f5`, 1.29:1 against the page surface `#f4f1eb`), an icon before the message, and the message text in `error`. A red edge alone never marks an error. A field edge is lawful only under `@media (forced-colors: active)` (`ButtonText`, `Highlight` and 2px when invalid).

The one bordered control is the provider door (Google sign-in), because Google fixes its edge (ADR 0008). The Dev only Test door card keeps its dashed edge: it is a container, not a control.

`web/src/components/ui/controls-have-no-contour.test.ts` guards this. It fails on any contour in a button, chip, tab, link, input or select class, including a `className` a screen passes in.
- `scroll-padding-top` and `scroll-padding-bottom` keep a focused control clear of both glass bars.
- With `prefers-reduced-motion`, the lens moves at once with no lift, stretch, or swell. Chips and tabs use press scale only with motion allowed.

## Provider door

Reason: ADR 0008 adds Google sign-in. Google fixes the colours, font, and mark of its button.
These values form one named group. Only the `ProviderDoor` primitive may use the group.
The values keep Google's own notation, so a reviewer can compare them with Google's page.
The product has a light theme only, so the group has no dark values.

| Token | Value | Source |
| --- | --- | --- |
| `provider-door` | `#FFFFFF` | Google light fill |
| `provider-door-edge` | `#747775` | Google light stroke, 1px |
| `provider-door-ink` | `#1F1F1F` | Google light font colour |
| `provider-door-pressed` | `#F2F2F2` | Google neutral fill, hover and press |
| `font-provider-door` | `"Google Sans"`, then `font-body` | Google button font, Medium 500 |

Measured contrast: ink on door 16.5:1, ink on pressed 14.7:1, edge on `surface-container` 4.3:1, edge on `surface` 4.0:1.
Self-host Google Sans Medium (SIL OFL) as one Latin woff2. Preload it on `/sign-in` only.
Keep the Google G in `web/public/brand/` and reference it only from `ProviderDoor`.
Never recolour, redraw, or stretch the mark. Remove only its flat white backing to transparency.
The door is 44px tall, full width, pill radius, with a 20px mark 10px from the label.

## Sign-in page

Reason: sign-in v3 (ADR 0013) shows only the doors that `GET /api/auth/doors` lists. These rules place them.
The page adds no colour and no size outside this file.

| Token or rule | Value | Reason |
| --- | --- | --- |
| Phone view height | `full-screen-card` as minimum height, one flex column | The door card sits on the bottom of the free space, above the tab bar, in the thumb zone. |
| Phone door card | `margin-top: auto` | A notice grows the card upward, so the door does not move under the thumb. |
| Desktop rows | hero and door card in row 1, test door in row 2 of the right column, rows centred, 24px row gap | The hero stays level with the door card when the test door shows. |
| `test-door-edge` | 1px dashed `on-surface-variant` at 35% | The dev region reads as a separate region. `rule` was too faint to see. |
| Test door badge | `Eyebrow` with the text "Dev only" | Reuses the eyebrow pill. No new badge style. |
| Door skeleton | `Skeleton` at 44px tall, `full` radius | Holds the door's place while the doors answer loads. |
| Last notice | no bottom margin when no control follows it | The card keeps even padding. |

## Phone typing

Reason: item tehlivets-currency-converter-14 and ADR 0016. On a phone the keyboard takes about half of the screen.
One Free Area owner writes `--free-top` and `--free-height` on `html`. CSS reads those values. No screen owns a local keyboard fix.
These rules apply below 768px only. From 768px the current layout stays.
This section adds no colour. It adds the sizes below. All other values come from this file.

| Token or rule | Value | Reason |
| --- | --- | --- |
| `--free-top` | `visualViewport.offsetTop` | The typing surface starts where the visible page starts. |
| `--free-height` | `visualViewport.height` | The typing surface is as tall as the visible page. |
| `--roomy-height` | 420px | At 390x844 with free height near 55 percent, the header still fits. At 390x664 and 360x640 it does not. |
| Keyboard open | `data-keyboard="open"` when a field has focus, scale is 1, and free height is below 75 percent of layout height | A pinch zoom never opens typing mode. |
| Keyboard close | blur, or free height grows above 85 percent | The gap stops a flicker. |
| Viewport | `interactiveWidget` is `resizes-visual` | ADR 0016. Do not use `resizes-content`. Safari uses `visualViewport`. |
| Coordinates | The stage starts at `--free-top` and is `--free-height` tall | Never subtract keyboard height twice. |

### The seven rules

1. What you type stays in view. The field, its label, its error line and its main action sit above the keyboard.
2. The rest steps aside. While a field has focus, the tab bar hides. It returns when the keyboard closes. The header stays only when free height is at least `--roomy-height`. When the header stays, it keeps the brand and Sign in. Below that, `data-free-room="tight"` hides the header.
3. A form in a sheet rests on the keyboard. Sheet content scrolls inside the sheet. The title and the action row stay in view. The rates sheet has no field today.
4. A short entry is one labelled field with its action. This product has no short-entry screen and no long text. Do not add either. Amount and Rate stay in their forms. The action stays under the form.
5. Nothing jumps. Focus does not zoom the page. Closing the keyboard leaves no leftover page scroll. The place in the list stays.
6. The keyboard matches the field. `type`, `inputmode`, `enterkeyhint`, `autocomplete` and `autocapitalize` fit the field. Enter does the next useful thing.
7. Closing is easy. A tap outside the typing area, or a scroll of the stage, closes the keyboard and keeps the text. A sheet scroll keeps the keyboard.

### Field kinds

| Kind | Screens | Rest | Keyboard open | Error with keyboard open |
| --- | --- | --- | --- | --- |
| Short decimal | `/` Amount. `/rates/new` Rate. | The full form and the main action. The tab bar is visible. The tab bar never covers the action. | The focused field, its label and the main action stay. Sibling fields stay when free height is roomy. They hide when free height is tight or an error is open. The tab bar hides. | Same, with the inline error under the field. Amount: "Enter a positive number with a dot for decimals, like 12.50." Rate: "Enter a positive rate with a dot for decimals, like 4.25." |
| Native choice | `/` and `/rates/new` From and To. | Two 49px selects in one row. | The OS picker is the keyboard. The pair, its error and the main action stay. | The pair stays. From: "Choose a currency from the list." To: "Choose two different currencies." |
| Date-time | `/` Conversion date. `/rates/new` Rate date. | The date field after the pair. | The date picker is the keyboard. The field, its error and the main action stay. | "Choose a date and time from 1900 to 2100." |
| Email and password | `/sign-in` Test email and Test password, when the test door is open. | Both fields and `Sign in to dev`. | The focused field and `Sign in to dev` stay. The other field may leave view. | The required line stays under the field. Password Enter is Go. |

### Screens and tests

| Screen | Field | Kind | Test |
| --- | --- | --- | --- |
| `/` | `#amount` | Short decimal | `the-phone-keyboard-keeps-the-conversion-field-in-view` |
| `/` | `#from`, `#to` | Native choice | `the-phone-keyboard-keeps-the-conversion-field-in-view` |
| `/` | `#at` | Date-time | `the-phone-keyboard-keeps-the-conversion-field-in-view` |
| `/rates/new` | `#from`, `#to` | Native choice | `the-phone-keyboard-keeps-the-rate-field-in-view` |
| `/rates/new` | `#rate` | Short decimal | `the-phone-keyboard-keeps-the-rate-field-in-view` |
| `/rates/new` | `#ratedAt` | Date-time | `the-phone-keyboard-keeps-the-rate-field-in-view` |
| `/sign-in` | `#test-email` | Email | `the-phone-keyboard-keeps-the-test-door-field-in-view` |
| `/sign-in` | `#test-password` | Password | `the-phone-keyboard-keeps-the-test-door-field-in-view` |

`/rates`, `/result` and `/how-it-works` have no field. Confirmation after a conversion has no field.

### Other typing rules

| Part | Rule |
| --- | --- |
| Zoom | Field text is 16px or more (`body-md`). Never set `maximum-scale` or `user-scalable=no`. |
| Action | The main action stays at the card foot, directly above the keyboard. Height is `cta-min` (50px). |
| Card head | While typing, the hero title, the page head, the card eyebrow and the example notice hide. The field label stays. |
| Space | Reuse phone gutters, 49px fields (`input-min`), 50px actions and 44px targets. |
| Error | Error fill `input-error-fill`, error text `error`, icon and corrective text. `role="alert"` and `aria-describedby`. Focus moves to the first refused field. |
| Focus | Keep the existing 2px field focus ring. Escape dismisses typing first. |
| Restore | Save window scroll and stage scroll before focus. Restore them after blur. Moving between fields keeps typing mode. |
| Desktop | From 768px a hardware keyboard does not shrink the page. |

Amount and Rate use `inputmode="decimal"`, `autocomplete="off"` and `autocapitalize="none"`. Amount uses Enter Next. Rate uses Enter Next. The last date field uses Enter Done.
From and To stay native selects. Dates stay `datetime-local`.
Test email uses `type="email"`, `autocomplete="username"`, `autocapitalize="none"` and Enter Next.
Test password uses `type="password"`, `autocomplete="current-password"` and Enter Go.
A small stage scroll is allowed. A cut card or a hidden action is not.

## Do and do not

Keep the approved typography, bezel materials, and restrained spring motion.
Keep exact amounts and requested dates visible with the selected rates.
Do not add uploads, live quotes, invented deployments, or another color scheme.
Add accounts only through the provider door below (ADR 0008).
Do not treat prototype sample data or local storage as a production service.
