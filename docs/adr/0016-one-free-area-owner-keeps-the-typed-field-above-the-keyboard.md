# 016 · One free-area owner keeps the typed field above the keyboard

Status: accepted · 2026-12-31 · item tehlivets-currency-converter-14 · author: architect role
The architect decided this under the item request. Vlad did not review this record. It cites ADR 000, ADR 0010, ADR 0012, ADR 0014, and factory ADR-122.

## Context

On a phone the keyboard takes about half of the screen.
The convert form and the rate form handle no keyboard.
The phone shell uses `100dvh`. The tab bar stays fixed at the bottom.
Safari on iPhone can pan the visual viewport. The tab bar then covers the field.
`window.visualViewport` has been widely available since August 2021 (MDN).
On 2026-12-31 caniuse shows `interactive-widget` on Chrome for Android 159 and Safari on iOS 27.3.
Older iPhone Safari still ignores that tag. The item says you must not rely on it on an iPhone.
ADR 0014 lets a shorter phone scroll. Short rules fire at 810px. Tiny rules fire at 625px.
If Android shrinks the layout viewport, those rules flip while you type. That jump is not allowed.

## Options

| Option | Buys | Costs |
|---|---|---|
| (a) One owner reads `visualViewport`. The viewport uses `resizes-visual`. | One model on every engine. Short rules stay. Playwright can stub the API. | A small client owner and CSS states. |
| (b) `resizes-content`, plus a Safari fallback. | Android shrinks the layout by itself. | Two models. Short rules flip on Android. |
| (c) A keyboard fix in each screen. | A small first diff. | Screens drift. The item asks for one shared owner. |
| (d) The VirtualKeyboard API. | An exact keyboard rectangle. | Chrome only. Safari still needs option (a). |

## Decision

Choose (a).
The deciding factor is one free-area model that keeps the short-phone rules still while you type.
- The layout viewport stays the full phone height. `interactiveWidget` is `resizes-visual`.
- One client owner reads `visualViewport.height` and `visualViewport.offsetTop`.
- It writes `--free-height` and `--free-top` on `html`.
- It sets `data-keyboard="open"` when a field has focus and free height is below 75 percent of layout height.
- A pinch zoom never opens that state. Scale must stay 1.
- While the keyboard is open, the tab bar hides. The header stays only when the designer finds room.
- Field text stays 16px or more. No page sets `maximum-scale` or `user-scalable=no`.
- From 768px the current layout stays.

## Charter drivers

- Serves: User convenience, Clients, and Pragmatism. The `/v1` contract does not change.
- Trades away: the free Android layout shrink from `resizes-content`.
- Scale target: 100,000 users. The change is static client code. It adds no request and no store.
- Regions and stores do not change. This item adds no frontend host. Frontend hosting stays none.

## Consequences

- The designer writes the phone typing pattern into `DESIGN.md`.
- ADR 0014 still allows a small stage scroll. The field, its error and the main action stay in the free area.
- Playwright has no real keyboard. A stubbed `visualViewport` drives the browser test.
- A real iPhone check and a real Android check stay open until a person runs them.

## Reuse

- Taken: yana ADR 030, 16px field text and a computed-size browser guard.
- Taken: the vlad-md ADR 099 free-area decision. Port the rules and tests, not the vanilla files.
- Taken: Praise Ready issue 246 as the behaviour pattern, with this product's recipes and colours.
- Rejected: Vaul. ADR 0014 already uses a Radix sheet.
- Rejected: a per-screen `scrollIntoView` fix. The item asks for one shared owner.
