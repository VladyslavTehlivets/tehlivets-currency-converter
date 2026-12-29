import {
  CANCEL_ABOVE_PX,
  DRAG_SLOP_PX,
  LIFT_SCALE,
  SPRING_CATCH_UP,
  SPRING_LIFT_IN,
  SPRING_LIFT_OUT,
  SPRING_RELEASE,
  SPRING_TAP,
  type LensState,
  type PressEvent,
  type SpringConfig,
  advanceLens,
  atRest,
  banded,
  cellAt,
  type CellRect,
  lensPlacement,
  blocksClick,
  lensTransform,
  nearestTab,
  projected,
  releaseOf,
  startsAPress,
  tintOf,
} from '@/lib/tab-bar-motion'

const TAP_VIBRATION_MS = 8
const MAX_FRAME_S = 1 / 15
const VELOCITY_WINDOW_MS = 80
const CLICK_AFTER_DRAG_MS = 600
const LOCK_DISTANCE = 0.02
const NAVIGATION_PATIENCE_MS = 1500

export type PointerSample = PressEvent & {
  pointerId: number
  buttons: number
  clientX: number
  clientY: number
  timeStamp: number
}

export type LensView = { transform: string; visible: boolean; tints: number[]; width?: number }

export type TabBarEnv = {
  cells: number
  frame: (callback: (now: number) => void) => number
  cancelFrame: (id: number) => void
  later: (callback: () => void, ms: number) => number
  cancelLater: (id: number) => void
  reducedMotion: () => boolean
  vibrate: (ms: number) => void
  bar: () => { top: number; width: number; left?: number; cells?: CellRect[] }
  paint: (view: LensView) => void
  press: (cell: number | null) => void
  go: (cell: number) => void
}

type Drag = {
  pointerId: number
  pressed: number
  x0: number
  grab: number
  left: number
  cells?: CellRect[]
  barTop: number
  cell: number
  moved: boolean
  locked: boolean
  cancelled: boolean
  finger: number
  samples: { x: number; t: number }[]
}

// A finger that rested before it let go has no speed: a stale last sample counts as zero
function fingerSpeed(samples: Drag['samples'], at: number) {
  const last = samples[samples.length - 1]
  if (!last || at - last.t > VELOCITY_WINDOW_MS) return 0
  const first = samples.find((s) => last && last.t - s.t <= VELOCITY_WINDOW_MS)
  if (!last || !first || last.t === first.t) return 0
  return ((last.x - first.x) / (last.t - first.t)) * 1000
}

const restingLens = (cell: number): LensState => ({
  spring: { x: cell, v: 0 },
  target: cell,
  config: SPRING_TAP,
  lift: { x: 1, v: 0 },
  liftTarget: 1,
  liftConfig: SPRING_LIFT_IN,
})

// The lens of the phone tab bar as a state machine with no DOM: the component feeds it pointer events and the route,
// it paints through env. `section` is the cell of the open page, or -1 when the page belongs to no tab.
export function createTabBarLens(env: TabBarEnv, firstSection: number) {
  const last = env.cells - 1
  let section = firstSection
  let pending: number | null = null
  let drag: Drag | null = null
  let lens = restingLens(Math.max(0, firstSection))
  let heading = Math.max(0, firstSection)
  let frameId = 0
  let lastFrameAt = 0
  let settleId = 0
  let blockedUntil = 0

  // The lens and its accent copy show together: on a tab page, while a finger holds the bar, or while a chosen page loads
  const shown = () => section >= 0 || pending !== null || (drag !== null && !drag.cancelled)

  const paint = () => {
    const visible = shown()
    const { spring, lift } = lens
    const inBar = Math.max(0, Math.min(last, spring.x))
    const bar = env.bar()
    env.paint({
      transform: lensTransform(spring, lift, {
        still: env.reducedMotion(),
        cellPx: bar.width / env.cells,
        cells: env.cells,
        rects: bar.cells,
      }),
      width: bar.cells ? lensPlacement(spring.x, bar.cells).width : undefined,
      visible,
      tints: Array.from({ length: env.cells }, (_, cell) => (visible ? tintOf(inBar, cell) : 0)),
    })
  }

  const tick = (now: number) => {
    frameId = 0
    const dt = Math.min(MAX_FRAME_S, (now - (lastFrameAt || now)) / 1000)
    lastFrameAt = now
    const still = env.reducedMotion()
    const following = Boolean(drag?.moved && !drag.cancelled)
    lens = advanceLens(lens, { still, dragging: following && (drag?.locked === true || still), dt })
    if (drag && following && !drag.locked && Math.abs(lens.spring.x - lens.target) < LOCK_DISTANCE) drag.locked = true
    paint()
    const settled = atRest(lens.spring, lens.target) && atRest(lens.lift, lens.liftTarget)
    if (settled) {
      lastFrameAt = 0
      return
    }
    frameId = env.frame(tick)
  }

  const run = () => {
    if (!frameId) frameId = env.frame(tick)
  }

  const head = (cell: number, config: SpringConfig, haptic: boolean) => {
    if (haptic && heading !== cell) env.vibrate(TAP_VIBRATION_MS)
    heading = cell
    lens = { ...lens, target: cell, config }
    run()
  }

  const lift = (up: boolean) => {
    lens = { ...lens, liftTarget: up ? LIFT_SCALE : 1, liftConfig: up ? SPRING_LIFT_IN : SPRING_LIFT_OUT }
    run()
  }

  const snapTo = (cell: number) => {
    lens = { ...lens, spring: { x: cell, v: 0 } }
  }

  const clearSettle = () => {
    if (settleId) env.cancelLater(settleId)
    settleId = 0
  }

  // A chosen page that never opens (aborted, refused) must not leave the lens on the wrong tab
  const armSettle = () => {
    clearSettle()
    settleId = env.later(() => {
      settleId = 0
      pending = null
      if (drag) return
      if (section >= 0) head(section, SPRING_TAP, false)
      paint()
      run()
    }, NAVIGATION_PATIENCE_MS)
  }

  const goBack = () => {
    pending = null
    if (section >= 0) head(section, SPRING_TAP, false)
    paint()
    run()
  }

  const pull = (d: Drag) => {
    if (d.cancelled) return
    d.cancelled = true
    d.locked = false
    env.press(null)
    lift(false)
    if (section >= 0) head(section, SPRING_TAP, false)
    paint()
  }

  const comeBack = (d: Drag) => {
    d.cancelled = false
    d.locked = false
    if (section < 0) snapTo(d.moved ? Math.max(0, Math.min(last, d.finger)) : d.pressed)
    if (d.moved) {
      lens = { ...lens, target: banded(d.finger, last), config: SPRING_CATCH_UP }
    } else {
      env.press(d.pressed)
      head(d.pressed, SPRING_TAP, false)
    }
    lift(true)
    paint()
  }

  const owns = (pointerId: number) => drag !== null && drag.pointerId === pointerId

  const finish = (stamp: number, how: { cancelledByBrowser: boolean; releasedOn: number | null }) => {
    const d = drag
    if (!d) return
    drag = null
    env.press(null)
    lift(false)
    const outcome = releaseOf(d, how)
    if (outcome === 'tap') {
      pending = d.pressed
      armSettle()
      paint()
      return
    }
    if (d.moved || d.cancelled) blockedUntil = stamp + CLICK_AFTER_DRAG_MS
    if (outcome === 'revert') {
      goBack()
      return
    }
    const speed = fingerSpeed(d.samples, stamp)
    const landing = nearestTab(lens.spring.x + projected(speed) / d.cell, last)
    heading = landing
    lens = {
      ...lens,
      spring: d.locked ? { x: lens.spring.x, v: speed / d.cell } : lens.spring,
      target: landing,
      config: SPRING_RELEASE,
    }
    if (landing === section) {
      pending = null
    } else {
      pending = landing
      armSettle()
      env.go(landing)
    }
    paint()
    run()
  }

  return {
    // `at` is the tab under the finger, or null when the press is not on a tab
    down(event: PointerSample, at: number | null) {
      if (drag || at === null || !startsAPress(event)) return
      blockedUntil = 0
      clearSettle()
      const bar = env.bar()
      if (!shown()) snapTo(at)
      pending = null
      drag = {
        pointerId: event.pointerId,
        pressed: at,
        x0: event.clientX,
        left: bar.left ?? 0,
        cells: bar.cells,
        grab: bar.cells ? cellAt(event.clientX - (bar.left ?? 0), bar.cells) : 0,
        barTop: bar.top,
        cell: bar.width / env.cells,
        moved: false,
        locked: heading === at && atRest(lens.spring, at),
        cancelled: false,
        finger: at,
        samples: [{ x: event.clientX, t: event.timeStamp }],
      }
      env.press(at)
      lift(true)
      head(at, SPRING_TAP, true)
      paint()
    },

    move(event: PointerSample) {
      const d = drag
      if (!d || !owns(event.pointerId)) return
      if (event.pointerType === 'mouse' && event.buttons === 0) {
        finish(event.timeStamp, { cancelledByBrowser: true, releasedOn: null })
        return
      }
      if (event.clientY < d.barTop - CANCEL_ABOVE_PX) {
        pull(d)
        return
      }
      const dx = event.clientX - d.x0
      if (d.cancelled) comeBack(d)
      if (!d.moved && Math.abs(dx) < DRAG_SLOP_PX) return
      if (!d.moved) {
        d.moved = true
        env.press(null)
      }
      d.samples.push({ x: event.clientX, t: event.timeStamp })
      if (d.samples.length > 8) d.samples.shift()
      d.finger = d.cells ? d.pressed + cellAt(event.clientX - d.left, d.cells) - d.grab : d.pressed + dx / d.cell
      lens = { ...lens, target: banded(d.finger, last), config: SPRING_CATCH_UP }
      const near = nearestTab(d.finger, last)
      if (near !== heading) {
        heading = near
        env.vibrate(TAP_VIBRATION_MS)
      }
      paint()
      run()
    },

    up(event: PointerSample, releasedOn: number | null) {
      if (!owns(event.pointerId)) return
      finish(event.timeStamp, { cancelledByBrowser: false, releasedOn })
    },

    cancel(event: Pick<PointerSample, 'pointerId' | 'timeStamp'>) {
      if (!owns(event.pointerId)) return
      finish(event.timeStamp, { cancelledByBrowser: true, releasedOn: null })
    },

    // The pointerup went missing: the window lost focus, the page was hidden, the pointer capture was lost
    abort(stamp: number) {
      finish(stamp, { cancelledByBrowser: true, releasedOn: null })
    },

    // The page changed: a tab page (cell) or a page of no tab (-1)
    setSection(next: number) {
      if (next === section && pending === null) {
        paint()
        return
      }
      const wasShown = shown()
      section = next
      pending = null
      clearSettle()
      if (!drag && next >= 0) {
        if (!wasShown) snapTo(next)
        head(next, SPRING_TAP, false)
      }
      paint()
      run()
    },

    // The page came back from the back-forward cache: nothing of the old gesture is true any more
    reset(next: number) {
      if (frameId) env.cancelFrame(frameId)
      frameId = 0
      lastFrameAt = 0
      clearSettle()
      drag = null
      pending = null
      section = next
      heading = Math.max(0, next)
      lens = restingLens(heading)
      blockedUntil = 0
      env.press(null)
      paint()
    },

    blocksClick(click: { timeStamp: number; detail: number }) {
      return blocksClick(blockedUntil, click)
    },

    repaint: paint,

    dispose() {
      if (frameId) env.cancelFrame(frameId)
      frameId = 0
      lastFrameAt = 0
      clearSettle()
      drag = null
      pending = null
      env.press(null)
    },

    state: () => ({ section, heading, pending, dragging: drag !== null, lens }),
  }
}

export type TabBarLens = ReturnType<typeof createTabBarLens>
