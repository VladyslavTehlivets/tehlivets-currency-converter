# 0011 · The phone tab bar lens moves on springs

Status: accepted · 2026-12-23 · author: architect role

## Context

ADR 0010 made the tab bar a glass island and marked the open tab with a fixed pill.
Vlad asked on 2026-12-22 for the same motion on every glass toolbar: the Lucent tab bar spec v3.
stop-procrastinar and yana-wishlist already ship it.

## Replaces

This ADR replaces one rule of ADR 0010: the fixed, static current-tab pill and its `motion-safe` movement. The pill becomes the lens below. All other rules of ADR 0010 stay: size, insets, glass, 44px targets, safe areas, and the opaque panel for reduced transparency.

## Decision

- A glass lens slides under the open tab on unit-mass springs. A press lifts it by 6%. A drag carries it with a rubber band at the ends. Speed stretches it. The accent copy of each tab shows as far as the lens covers it. A tap gives an 8 ms buzz.
- The motion lives in `tab-bar-motion.ts` (springs, pure helpers). The gesture lives in `tab-bar-lens.ts`, a state machine with no DOM. The component only wires events to it.
- The tabs stay plain links. A tap opens a page by the link click. A drag opens the landing tab by the router and blocks its echo click for 600 ms. A keyboard click is never blocked.
- The lens and the accent copy show together: on a tab page, while a finger holds the bar, and while a chosen page loads. A page of no tab shows neither.
- A chosen page that never opens returns the lens to the open tab after 1.5 s.
- Reduced motion moves the lens at once with no lift, stretch or swell. Reduced transparency keeps the opaque panel of ADR 0010.
- Arrow keys, Home and End start from the focused tab.
