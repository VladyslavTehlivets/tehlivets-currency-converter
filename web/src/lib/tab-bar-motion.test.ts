import { describe, expect, test } from 'vitest'
import {
  LIFT_SCALE,
  SPRING_LIFT_IN,
  SPRING_RELEASE,
  SPRING_TAP,
  type SpringState,
  advanceLens,
  atRest,
  banded,
  cellAt,
  lensPlacement,
  blocksClick,
  keyTarget,
  lensTransform,
  nearestTab,
  projected,
  releaseOf,
  startsAPress,
  stepSpring,
  stretchOf,
  tintOf,
} from '@/lib/tab-bar-motion'

const FRAME_S = 1 / 60

const settle = (from: SpringState, target: number, config = SPRING_TAP) => {
  let state = from
  let frames = 0
  let peak = from.x
  while (!atRest(state, target) && frames < 600) {
    state = stepSpring(state, target, config, FRAME_S)
    peak = Math.max(peak, state.x)
    frames++
  }
  return { state, frames, peak }
}

describe('tab bar springs', () => {
  test('the tap spring lands on the tab without overshoot in under a second', () => {
    const { state, frames, peak } = settle({ x: 0, v: 0 }, 3)
    expect(state.x).toBeCloseTo(3, 2)
    expect(peak).toBeLessThanOrEqual(3.0001)
    expect(frames).toBeLessThan(60)
  })

  test('the release spring overshoots by about one percent', () => {
    const { peak } = settle({ x: 0, v: 0 }, 1, SPRING_RELEASE)
    expect(peak).toBeGreaterThan(1.005)
    expect(peak).toBeLessThan(1.03)
  })

  test('an interrupted flight keeps its position and velocity', () => {
    const mid = stepSpring({ x: 0, v: 0 }, 3, SPRING_TAP, 0.1)
    const turned = stepSpring(mid, 1, SPRING_TAP, FRAME_S)
    expect(Math.abs(turned.x - mid.x)).toBeLessThan(0.2)
    expect(turned.v).toBeGreaterThan(0)
  })
})

describe('drag', () => {
  test('inside the bar the lens follows the finger 1:1', () => {
    expect(banded(1.4, 3)).toBe(1.4)
  })

  test('past the ends it rubber-bands and never gives more than 15% of a cell', () => {
    expect(banded(-0.1, 3)).toBeLessThan(0)
    expect(banded(-0.1, 3)).toBeGreaterThan(-0.1)
    expect(banded(-50, 3)).toBeGreaterThan(-0.15)
    expect(banded(50, 3)).toBeLessThan(3.15)
  })

  test('a fling is projected with the 0.99 deceleration rate', () => {
    expect(projected(1000)).toBeCloseTo(99, 5)
    expect(projected(-500)).toBeCloseTo(-49.5, 5)
  })

  test('the landing tab is the nearest one, clamped to the bar', () => {
    expect(nearestTab(1.49, 3)).toBe(1)
    expect(nearestTab(1.51, 3)).toBe(2)
    expect(nearestTab(7, 3)).toBe(3)
    expect(nearestTab(-2, 3)).toBe(0)
  })

  test('the lens stretches with speed up to +14% wide and −7% tall', () => {
    expect(stretchOf(0)).toEqual({ x: 1, y: 1 })
    expect(stretchOf(3200 * 0.1).x).toBeCloseTo(1.1, 5)
    expect(stretchOf(100000).x).toBeCloseTo(1.14, 5)
    expect(stretchOf(100000).y).toBeCloseTo(0.93, 5)
  })
})

describe('tint', () => {
  test('a covered cell shows the accent fully, an uncovered one not at all', () => {
    expect(tintOf(2, 2)).toBe(1)
    expect(tintOf(2, 1)).toBe(0)
  })

  test('mid-flight the two cells under the lens blend', () => {
    expect(tintOf(1.5, 1)).toBeCloseTo(tintOf(1.5, 2), 5)
    expect(tintOf(1.5, 1)).toBeGreaterThan(0.3)
    expect(tintOf(1.5, 1)).toBeLessThan(0.7)
  })
})

describe('press rules', () => {
  const plain = { pointerType: 'touch', button: 0, isPrimary: true, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }

  test('a plain primary press starts the lens', () => {
    expect(startsAPress(plain)).toBe(true)
    expect(startsAPress({ ...plain, pointerType: 'mouse' })).toBe(true)
  })

  test('a second finger, a middle or right mouse button and every modifier do not', () => {
    expect(startsAPress({ ...plain, isPrimary: false })).toBe(false)
    expect(startsAPress({ ...plain, pointerType: 'mouse', button: 1 })).toBe(false)
    expect(startsAPress({ ...plain, pointerType: 'mouse', button: 2 })).toBe(false)
    for (const key of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'] as const) expect(startsAPress({ ...plain, [key]: true })).toBe(false)
  })

  test('the echo click of a drag is blocked, a keyboard click and a late click are not', () => {
    expect(blocksClick(1600, { timeStamp: 1200, detail: 1 })).toBe(true)
    expect(blocksClick(1600, { timeStamp: 1200, detail: 0 })).toBe(false)
    expect(blocksClick(1600, { timeStamp: 1600, detail: 1 })).toBe(false)
  })

  test('a release decides between tap, revert and land', () => {
    const drag = { moved: false, cancelled: false, pressed: 1 }
    expect(releaseOf(drag, { cancelledByBrowser: false, releasedOn: 1 })).toBe('tap')
    expect(releaseOf(drag, { cancelledByBrowser: false, releasedOn: 2 })).toBe('revert')
    expect(releaseOf(drag, { cancelledByBrowser: false, releasedOn: null })).toBe('revert')
    expect(releaseOf(drag, { cancelledByBrowser: true, releasedOn: 1 })).toBe('revert')
    expect(releaseOf({ ...drag, moved: true }, { cancelledByBrowser: false, releasedOn: 2 })).toBe('land')
    expect(releaseOf({ ...drag, moved: true, cancelled: true }, { cancelledByBrowser: false, releasedOn: 2 })).toBe('revert')
  })
})

describe('keys', () => {
  const none = { ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }

  test('arrows start from the focused tab, not from the open page', () => {
    expect(keyTarget('ArrowRight', 0, 3, none)).toBe(1)
    expect(keyTarget('ArrowLeft', 2, 3, none)).toBe(1)
    expect(keyTarget('ArrowLeft', 0, 3, none)).toBe(0)
    expect(keyTarget('ArrowRight', 2, 3, none)).toBe(2)
    expect(keyTarget('Home', 2, 3, none)).toBe(0)
    expect(keyTarget('End', 0, 3, none)).toBe(2)
  })

  test('other keys and any modifier (Alt+Left is the browser back) are left alone', () => {
    expect(keyTarget('Enter', 1, 3, none)).toBeNull()
    expect(keyTarget('ArrowLeft', 1, 3, { ...none, altKey: true })).toBeNull()
    expect(keyTarget('ArrowRight', 1, 3, { ...none, metaKey: true })).toBeNull()
  })
})

describe('the lens frame', () => {
  const rest = (cell: number) => ({
    spring: { x: cell, v: 0 },
    target: cell,
    config: SPRING_TAP,
    lift: { x: 1, v: 0 },
    liftTarget: 1,
    liftConfig: SPRING_LIFT_IN,
  })

  test('reduced motion moves the lens at once with no lift and no stretch', () => {
    const moving = advanceLens({ ...rest(0), target: 2, liftTarget: LIFT_SCALE }, { still: true, dragging: false, dt: 1 / 60 })
    expect(moving.spring).toEqual({ x: 2, v: 0 })
    expect(moving.lift).toEqual({ x: 1, v: 0 })
    expect(lensTransform({ x: 1, v: 5 }, { x: 1.06, v: 0 }, { still: true, cellPx: 100, cells: 3 })).toBe('translateX(100%) scale(1, 1)')
  })

  test('with motion the lens lifts and stretches', () => {
    const t = lensTransform({ x: 1, v: 5 }, { x: LIFT_SCALE, v: 0 }, { still: false, cellPx: 100, cells: 3 })
    expect(t).toMatch(/^translateX\(100%\) scale\(1\.2/)
  })

  test('the finger owns the lens while it drags', () => {
    const next = advanceLens({ ...rest(0), target: 1.3 }, { still: false, dragging: true, dt: 1 / 60 })
    expect(next.spring.x).toBe(1.3)
  })

  test('against a wall the lens squeezes instead of leaving the bar', () => {
    expect(lensTransform({ x: -0.1, v: 0 }, { x: 1, v: 0 }, { still: false, cellPx: 100, cells: 3 })).toBe('translateX(-5%) scale(0.9, 1)')
  })
})

describe('a dock whose open tab is wider than the others', () => {
  const dock = [
    { left: 0, width: 44 },
    { left: 44, width: 140 },
    { left: 184, width: 44 },
  ]

  test('the lens rests on the cell it is on, with that cell width', () => {
    expect(lensPlacement(1, dock)).toEqual({ left: 44, width: 140 })
    expect(lensPlacement(2, dock)).toEqual({ left: 184, width: 44 })
  })

  test('half way between two cells the lens is half way in left edge and width', () => {
    expect(lensPlacement(0.5, dock)).toEqual({ left: 22, width: 92 })
  })

  test('past the last tab the lens leaves half the overshoot', () => {
    expect(lensPlacement(2.2, dock).left).toBeCloseTo(184 + 0.1 * 44)
  })

  test('the finger reads as a cell number through the cell centres', () => {
    expect(cellAt(22, dock)).toBe(0)
    expect(cellAt(114, dock)).toBe(1)
    expect(cellAt(206, dock)).toBe(2)
    expect(cellAt(68, dock)).toBeCloseTo(0.5)
  })

  test('the transform moves in pixels when the cells are measured', () => {
    expect(lensTransform({ x: 1, v: 0 }, { x: 1, v: 0 }, { still: true, cellPx: 76, cells: 3, rects: dock })).toBe('translateX(44px) scale(1, 1)')
  })
})
