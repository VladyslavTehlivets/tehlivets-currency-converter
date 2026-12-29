// Tab bar motion (Lucent tab bar spec v3): unit-mass springs by damping ζ and response T, k = (2π/T)², c = 4πζ/T

export type SpringConfig = { damping: number; response: number }
export type SpringState = { x: number; v: number }

export const SPRING_TAP: SpringConfig = { damping: 1, response: 0.36 }
export const SPRING_RELEASE: SpringConfig = { damping: 0.82, response: 0.36 }
export const SPRING_CATCH_UP: SpringConfig = { damping: 1, response: 0.1 }
export const SPRING_LIFT_IN: SpringConfig = { damping: 1, response: 0.2 }
export const SPRING_LIFT_OUT: SpringConfig = { damping: 0.75, response: 0.3 }

export const LIFT_SCALE = 1.06
export const DRAG_SLOP_PX = 8
export const CANCEL_ABOVE_PX = 64
const MAX_STEP_S = 1 / 240
const RUBBER_COEFFICIENT = 0.55
const RUBBER_LIMIT_CELLS = 0.15
const STRETCH_PER_PX_S = 1 / 3200
const STRETCH_MAX_X = 0.14
const STRETCH_MAX_Y = 0.07
const DECELERATION_RATE = 0.99
const REST_DISTANCE = 0.001
const REST_SPEED = 0.01

// Advances one spring towards `target` by `dt` seconds, in substeps of at most 1/240 s, from the current x and v
export function stepSpring(state: SpringState, target: number, config: SpringConfig, dt: number): SpringState {
  const stiffness = ((2 * Math.PI) / config.response) ** 2
  const friction = (4 * Math.PI * config.damping) / config.response
  let { x, v } = state
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP_S))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    v += (-stiffness * (x - target) - friction * v) * h
    x += v * h
  }
  return { x, v }
}

export const atRest = (state: SpringState, target: number) =>
  Math.abs(state.x - target) < REST_DISTANCE && Math.abs(state.v) < REST_SPEED

// Where a fling would stop: v · 0.99 / (1 − 0.99) per 1000 of a second
export const projected = (velocity: number) => ((velocity / 1000) * DECELERATION_RATE) / (1 - DECELERATION_RATE)

// Past an end the lens gives way less and less, saturating at 15% of a cell
export function rubberBand(overshoot: number) {
  const limit = RUBBER_LIMIT_CELLS
  return limit * (1 - 1 / ((RUBBER_COEFFICIENT * Math.abs(overshoot)) / limit + 1)) * Math.sign(overshoot)
}

// Lens position in cells with the rubber band applied past the first and the last tab
export function banded(x: number, last: number) {
  if (x < 0) return rubberBand(x)
  if (x > last) return last + rubberBand(x - last)
  return x
}

// Stretch along the travel from the speed in px/s: up to +14% wide and −7% tall
export function stretchOf(speedPxPerS: number) {
  const s = Math.abs(speedPxPerS) * STRETCH_PER_PX_S
  return { x: 1 + Math.min(STRETCH_MAX_X, s), y: 1 - Math.min(STRETCH_MAX_Y, s / 2) }
}

export const nearestTab = (x: number, last: number) => Math.max(0, Math.min(last, Math.round(x)))

const smoothstep = (from: number, to: number, t: number) => {
  const k = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return k * k * (3 - 2 * k)
}

// How strongly a cell shows the accent copy: smoothstep(0.2 → 0.85) of how much of it the lens covers
export function tintOf(lensX: number, cell: number) {
  const covered = Math.max(0, 1 - Math.abs(lensX - cell))
  return smoothstep(0.2, 0.85, covered)
}

export type LensState = {
  spring: SpringState
  target: number
  config: SpringConfig
  lift: SpringState
  liftTarget: number
  liftConfig: SpringConfig
}

// One frame of the lens: the finger owns it while it drags; reduced motion moves it at once, with no lift
export function advanceLens(state: LensState, frame: { still: boolean; dragging: boolean; dt: number }): LensState {
  const { still, dragging, dt } = frame
  let spring = state.spring
  if (dragging) spring = { x: state.target, v: dt > 0 ? (state.target - spring.x) / dt : 0 }
  else if (still) spring = { x: state.target, v: 0 }
  else spring = stepSpring(spring, state.target, state.config, dt)
  let lift = still ? { x: 1, v: 0 } : stepSpring(state.lift, state.liftTarget, state.liftConfig, dt)
  if (!dragging && atRest(spring, state.target) && atRest(lift, state.liftTarget)) {
    spring = { x: state.target, v: 0 }
    lift = { x: state.liftTarget, v: 0 }
  }
  return { ...state, spring, lift }
}

const round = (n: number) => Math.round(n * 1000) / 1000

// The CSS transform of the lens. Against a wall it squeezes instead of leaving the bar; reduced motion gets no stretch or lift
export function lensTransform(
  spring: SpringState,
  lift: SpringState,
  options: { still: boolean; cellPx: number; cells: number; rects?: CellRect[] },
) {
  const last = options.cells - 1
  let x = spring.x
  let squeeze = 1
  if (x < 0) {
    squeeze = 1 + x
    x /= 2
  } else if (x > last) {
    squeeze = 1 - (spring.x - last)
    x = last + (spring.x - last) / 2
  }
  const stretch = options.still ? { x: 1, y: 1 } : stretchOf(spring.v * options.cellPx)
  const scale = options.still ? 1 : lift.x
  const shift = options.rects ? `${round(lensPlacement(spring.x, options.rects).left)}px` : `${round(x * 100)}%`
  return `translateX(${shift}) scale(${round(scale * squeeze * stretch.x)}, ${round(scale * stretch.y)})`
}

export type CellRect = { left: number; width: number }

const lerp = (from: number, to: number, k: number) => from + (to - from) * k

function between(rects: CellRect[], x: number, read: (rect: CellRect) => number) {
  const last = rects.length - 1
  const at = Math.max(0, Math.min(last, x))
  const i = Math.min(last - 1, Math.floor(at))
  if (last === 0) return read(rects[0]!)
  return lerp(read(rects[i]!), read(rects[i + 1]!), at - i)
}

// Where the lens stands in px over cells of unequal width: both its left edge and its width follow the cells it covers
export function lensPlacement(x: number, rects: CellRect[]) {
  const last = rects.length - 1
  const inside = Math.max(0, Math.min(last, x))
  const left = between(rects, x, (rect) => rect.left)
  const width = between(rects, x, (rect) => rect.width)
  const past = x < 0 ? x / 2 : x > last ? (x - last) / 2 : 0
  const edge = x < 0 ? rects[0]! : rects[last]!
  return { left: left + (inside === x ? 0 : past * edge.width), width }
}

// The finger's place in cells: a straight line between the centres of the cells
export function cellAt(px: number, rects: CellRect[]) {
  const centres = rects.map((rect) => rect.left + rect.width / 2)
  const last = centres.length - 1
  if (px <= centres[0]!) return (px - centres[0]!) / rects[0]!.width
  if (px >= centres[last]!) return last + (px - centres[last]!) / rects[last]!.width
  const i = centres.findIndex((centre, at) => at < last && px < centres[at + 1]! && px >= centre)
  return i + (px - centres[i]!) / (centres[i + 1]! - centres[i]!)
}

export type PressEvent = {
  pointerType: string
  button: number
  isPrimary: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  altKey: boolean
}

// Only a plain press starts the lens: primary pointer, left mouse button, no modifier (those open a new tab)
export const startsAPress = (e: PressEvent) =>
  e.isPrimary &&
  !(e.pointerType === 'mouse' && e.button !== 0) &&
  !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)

// A click right after a drag is the drag's own echo. A keyboard click (detail 0) or a later tap is never blocked
export const blocksClick = (blockedUntil: number, click: { timeStamp: number; detail: number }) =>
  click.detail > 0 && click.timeStamp < blockedUntil

export type Release = 'tap' | 'revert' | 'land'

// tap: the link's own click follows; revert: the lens goes back to the open tab; land: a drag settles on a tab
export function releaseOf(
  drag: { moved: boolean; cancelled: boolean; pressed: number },
  release: { cancelledByBrowser: boolean; releasedOn: number | null },
): Release {
  if (release.cancelledByBrowser || drag.cancelled) return 'revert'
  if (drag.moved) return 'land'
  return release.releasedOn === drag.pressed ? 'tap' : 'revert'
}

// The tab an arrow key, Home or End reaches from the FOCUSED tab (not the open page); null for any other key or a modifier
export function keyTarget(
  key: string,
  focused: number,
  cells: number,
  modifiers: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean },
): number | null {
  if (modifiers.ctrlKey || modifiers.metaKey || modifiers.shiftKey || modifiers.altKey) return null
  const last = cells - 1
  if (key === 'ArrowLeft') return nearestTab(focused - 1, last)
  if (key === 'ArrowRight') return nearestTab(focused + 1, last)
  if (key === 'Home') return 0
  if (key === 'End') return last
  return null
}
