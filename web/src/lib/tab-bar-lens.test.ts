import { beforeEach, describe, expect, test } from 'vitest'

import { createTabBarLens, type LensView, type PointerSample, type TabBarEnv } from '@/lib/tab-bar-lens'

const CELLS = 3
const BAR = { top: 700, width: 300 }
const CELL_PX = BAR.width / CELLS
const FRAME_MS = 1000 / 60

type Harness = ReturnType<typeof harness>

function harness(options: { section: number; still?: boolean }) {
  let clock = 0
  let nextId = 1
  const frames = new Map<number, (now: number) => void>()
  const timers = new Map<number, { at: number; run: () => void }>()
  const log = { vibrations: [] as number[], went: [] as number[], pressed: [] as (number | null)[] }
  let view: LensView = { transform: '', visible: false, tints: [] }
  const motion = { still: options.still ?? false }

  const env: TabBarEnv = {
    cells: CELLS,
    frame: (callback) => {
      const id = nextId++
      frames.set(id, callback)
      return id
    },
    cancelFrame: (id) => void frames.delete(id),
    later: (run, ms) => {
      const id = nextId++
      timers.set(id, { at: clock + ms, run })
      return id
    },
    cancelLater: (id) => void timers.delete(id),
    reducedMotion: () => motion.still,
    vibrate: (ms) => void log.vibrations.push(ms),
    bar: () => BAR,
    paint: (next) => {
      view = next
    },
    press: (cell) => void log.pressed.push(cell),
    go: (cell) => void log.went.push(cell),
  }
  const lens = createTabBarLens(env, options.section)
  lens.repaint()

  const advance = (ms: number) => {
    const end = clock + ms
    while (clock < end) {
      clock = Math.min(end, clock + FRAME_MS)
      const due = [...timers].filter(([, timer]) => timer.at <= clock)
      due.forEach(([id, timer]) => {
        timers.delete(id)
        timer.run()
      })
      const running = [...frames]
      frames.clear()
      running.forEach(([, callback]) => callback(clock))
    }
  }

  return {
    lens,
    log,
    motion,
    now: () => clock,
    view: () => view,
    pendingFrames: () => frames.size,
    pendingTimers: () => timers.size,
    advance,
    lensCell: () => lens.state().lens.spring.x,
  }
}

const touch = (extra: Partial<PointerSample> = {}): PointerSample => ({
  pointerId: 1,
  isPrimary: true,
  pointerType: 'touch',
  button: 0,
  buttons: 1,
  clientX: CELL_PX * 0.5,
  clientY: BAR.top + 20,
  timeStamp: 0,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...extra,
})

const centreOf = (cell: number) => CELL_PX * (cell + 0.5)

function press(h: Harness, cell: number, extra: Partial<PointerSample> = {}) {
  h.lens.down(touch({ clientX: centreOf(cell), timeStamp: h.now(), ...extra }), cell)
}

function dragTo(h: Harness, from: number, toX: number, extra: Partial<PointerSample> = {}, steps = 12) {
  const startX = centreOf(from)
  for (let i = 1; i <= steps; i++) {
    h.advance(FRAME_MS)
    h.lens.move(touch({ clientX: startX + ((toX - startX) * i) / steps, timeStamp: h.now(), ...extra }))
  }
}

const release = (h: Harness, at: number | null, extra: Partial<PointerSample> = {}) =>
  h.lens.up(touch({ timeStamp: h.now(), ...extra }), at)

const settle = (h: Harness) => h.advance(1500)

const shownCell = (h: Harness) => h.lensCell()

describe('a tap', () => {
  let h: Harness
  beforeEach(() => {
    h = harness({ section: 0 })
  })

  test('the lens heads to the pressed tab at once, buzzes for 8 ms and the page opens by the link click', () => {
    press(h, 1)
    h.advance(600)
    expect(shownCell(h)).toBeCloseTo(1, 2)
    expect(h.log.vibrations).toEqual([8])
    release(h, 1)
    expect(h.log.went).toEqual([])
  })

  test('the lens lands on the tab when the route follows', () => {
    press(h, 1)
    release(h, 1)
    h.advance(100)
    h.lens.setSection(1)
    settle(h)
    expect(shownCell(h)).toBe(1)
    expect(h.view().visible).toBe(true)
    expect(h.view().tints.map((t) => Math.round(t))).toEqual([0, 1, 0])
  })

  test('the lens goes back when the chosen page never opens', () => {
    press(h, 2)
    release(h, 2)
    h.advance(400)
    expect(shownCell(h)).toBeGreaterThan(1.5)
    settle(h)
    settle(h)
    expect(h.lens.state().section).toBe(0)
    expect(shownCell(h)).toBe(0)
    expect(h.pendingTimers()).toBe(0)
  })

  test('a browser cancel puts the lens back on the open tab', () => {
    press(h, 2)
    h.advance(300)
    h.lens.cancel({ pointerId: 1, timeStamp: h.now() })
    settle(h)
    expect(shownCell(h)).toBe(0)
    expect(h.log.went).toEqual([])
  })

  test('a release on another tab without a drag reverts and does not navigate', () => {
    press(h, 1)
    release(h, 2)
    settle(h)
    expect(shownCell(h)).toBe(0)
    expect(h.log.went).toEqual([])
  })

  test('the pressed tab is reported and cleared', () => {
    press(h, 1)
    release(h, 1)
    expect(h.log.pressed).toEqual([1, null])
  })
})

describe('a route change from anywhere else', () => {
  test('moves the lens with no buzz', () => {
    const h = harness({ section: 0 })
    h.lens.setSection(2)
    settle(h)
    expect(shownCell(h)).toBe(2)
    expect(h.log.vibrations).toEqual([])
  })

  test('a page of no tab hides the lens and every accent copy together', () => {
    const h = harness({ section: 1 })
    h.lens.setSection(-1)
    settle(h)
    expect(h.view().visible).toBe(false)
    expect(h.view().tints).toEqual([0, 0, 0])
  })

  test('coming back to a tab from a page of no tab shows the lens on it without a flight from elsewhere', () => {
    const h = harness({ section: -1 })
    h.lens.setSection(2)
    expect(shownCell(h)).toBe(2)
    expect(h.view().visible).toBe(true)
    expect(h.view().tints[2]).toBe(1)
  })

  test('a route change during a drag does not yank the lens from the finger', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(1))
    h.lens.setSection(2)
    h.advance(100)
    expect(shownCell(h)).toBeCloseTo(1, 1)
  })
})

describe('a drag', () => {
  test('the lens follows the finger and lands on the nearest tab, opening it once', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(1) + 10)
    expect(shownCell(h)).toBeGreaterThan(0.9)
    h.advance(300)
    release(h, 1)
    settle(h)
    expect(h.log.went).toEqual([1])
    h.lens.setSection(1)
    settle(h)
    expect(shownCell(h)).toBe(1)
  })

  test('the lens stays visible and the accent copy follows it all the way', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    const seen: boolean[] = []
    const startX = centreOf(0)
    for (let i = 1; i <= 20; i++) {
      h.advance(FRAME_MS)
      h.lens.move(touch({ clientX: startX + i * 10, timeStamp: h.now() }))
      seen.push(h.view().visible)
    }
    expect(seen.every(Boolean)).toBe(true)
    expect(Math.max(...h.view().tints)).toBeGreaterThan(0.2)
  })

  test('past the ends the lens rubber-bands and squeezes, it never leaves the bar', () => {
    const h = harness({ section: 2 })
    press(h, 2)
    dragTo(h, 2, centreOf(2) + 400)
    expect(shownCell(h)).toBeLessThan(2.16)
    expect(shownCell(h)).toBeGreaterThan(2)
    expect(h.view().transform).toMatch(/scale\(0\./)
    release(h, 2)
    settle(h)
    expect(h.log.went).toEqual([])
  })

  test('crossing a tab buzzes once per tab', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(2))
    expect(h.log.vibrations).toEqual([8, 8])
  })

  test('landing on the tab it started from opens nothing', () => {
    const h = harness({ section: 1 })
    press(h, 1)
    dragTo(h, 1, centreOf(1) + 30)
    h.advance(500)
    release(h, 1)
    settle(h)
    expect(h.log.went).toEqual([])
    expect(shownCell(h)).toBe(1)
  })

  test('a finger that rests before it lets go carries no fling', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(0) + 30, {}, 3)
    h.advance(300)
    release(h, 0)
    settle(h)
    expect(h.log.went).toEqual([])
  })

  test('a fast fling is projected to a further tab', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(0) + 90, {}, 3)
    release(h, 0)
    settle(h)
    expect(h.log.went).toEqual([2])
  })
})

describe('the echo click', () => {
  function afterADrag() {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(1))
    h.advance(400)
    release(h, 1)
    return h
  }

  test('blocks the click a drag leaves behind', () => {
    const h = afterADrag()
    expect(h.lens.blocksClick({ timeStamp: h.now() + 50, detail: 1 })).toBe(true)
  })

  test('never blocks the keyboard Enter, even right after a drag', () => {
    const h = afterADrag()
    expect(h.lens.blocksClick({ timeStamp: h.now() + 50, detail: 0 })).toBe(false)
  })

  test('stops blocking after 600 ms', () => {
    const h = afterADrag()
    expect(h.lens.blocksClick({ timeStamp: h.now() + 700, detail: 1 })).toBe(false)
  })

  test('a fresh press clears the block, so the next tap is never swallowed', () => {
    const h = afterADrag()
    press(h, 2)
    expect(h.lens.blocksClick({ timeStamp: h.now() + 50, detail: 1 })).toBe(false)
  })

  test('a plain tap leaves nothing to block', () => {
    const h = harness({ section: 0 })
    press(h, 1)
    release(h, 1)
    expect(h.lens.blocksClick({ timeStamp: h.now() + 10, detail: 1 })).toBe(false)
  })
})

describe('presses that are not for the lens', () => {
  test.each([
    ['a ctrl click', { ctrlKey: true }],
    ['a meta click', { metaKey: true }],
    ['a shift click', { shiftKey: true }],
    ['an alt click', { altKey: true }],
    ['a middle mouse click', { pointerType: 'mouse', button: 1 }],
    ['a right mouse click', { pointerType: 'mouse', button: 2 }],
    ['a second finger', { isPrimary: false }],
  ] as const)('%s moves nothing and starts nothing', (_name, extra) => {
    const h = harness({ section: 0 })
    press(h, 2, extra)
    h.advance(500)
    expect(shownCell(h)).toBe(0)
    expect(h.lens.state().dragging).toBe(false)
    expect(h.log.vibrations).toEqual([])
    expect(h.log.pressed).toEqual([])
    expect(h.lens.blocksClick({ timeStamp: 10, detail: 1 })).toBe(false)
  })

  test('a press that is not on a tab starts nothing', () => {
    const h = harness({ section: 0 })
    h.lens.down(touch(), null)
    expect(h.lens.state().dragging).toBe(false)
  })
})

describe('a second finger', () => {
  test('cannot steer, end or cancel the drag of the first, lostpointercapture of another pointer included', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(1))
    const other = { pointerId: 2, isPrimary: false, clientX: centreOf(2) }
    h.lens.move(touch({ ...other, timeStamp: h.now() }))
    h.lens.up(touch({ ...other, timeStamp: h.now() }), 2)
    h.lens.cancel({ pointerId: 2, timeStamp: h.now() })
    h.advance(300)
    expect(h.lens.state().dragging).toBe(true)
    expect(shownCell(h)).toBeCloseTo(1, 1)
    release(h, 1)
    settle(h)
    expect(h.log.went).toEqual([1])
  })

  test('cannot start a second drag while the first one is held', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    h.lens.down(touch({ pointerId: 2, isPrimary: true, clientX: centreOf(2) }), 2)
    h.advance(300)
    expect(shownCell(h)).toBeCloseTo(0, 1)
  })
})

describe('a pull away from the bar', () => {
  test('a straight pull up beyond 64 px cancels before any sideways slop', () => {
    const h = harness({ section: 0 })
    press(h, 2)
    h.advance(300)
    h.lens.move(touch({ clientX: centreOf(2), clientY: BAR.top - 70, timeStamp: h.now() }))
    h.advance(400)
    expect(shownCell(h)).toBeCloseTo(0, 1)
    release(h, null, { clientY: BAR.top - 70 })
    expect(h.lens.blocksClick({ timeStamp: h.now() + 10, detail: 1 })).toBe(true)
    settle(h)
    expect(h.log.went).toEqual([])
  })

  test('a pull of exactly 64 px does not cancel', () => {
    const h = harness({ section: 0 })
    press(h, 2)
    h.lens.move(touch({ clientX: centreOf(2), clientY: BAR.top - 64, timeStamp: h.now() }))
    h.advance(400)
    expect(shownCell(h)).toBeCloseTo(2, 1)
  })

  test('on a tab page the lens goes home and stays visible while the finger is away', () => {
    const h = harness({ section: 0 })
    press(h, 1)
    dragTo(h, 1, centreOf(2))
    h.lens.move(touch({ clientX: centreOf(2), clientY: BAR.top - 90, timeStamp: h.now() }))
    h.advance(500)
    expect(shownCell(h)).toBeCloseTo(0, 1)
    expect(h.view().visible).toBe(true)
    expect(h.view().tints.map((t) => Math.round(t))).toEqual([1, 0, 0])
  })

  test('on a page of no tab the lens and the accent copy hide together and recover when the finger returns', () => {
    const h = harness({ section: -1 })
    press(h, 1)
    expect(h.view().visible).toBe(true)
    h.advance(300)
    expect(h.view().tints[1]).toBe(1)
    h.lens.move(touch({ clientX: centreOf(1), clientY: BAR.top - 90, timeStamp: h.now() }))
    h.advance(100)
    expect(h.view().visible).toBe(false)
    expect(h.view().tints).toEqual([0, 0, 0])
    h.lens.move(touch({ clientX: centreOf(1), clientY: BAR.top + 10, timeStamp: h.now() }))
    h.advance(300)
    expect(h.view().visible).toBe(true)
    expect(h.view().tints[1]).toBe(1)
    expect(shownCell(h)).toBeCloseTo(1, 1)
  })

  test('on a page of no tab a drag keeps the lens visible mid-way and recovers after a pull up', () => {
    const h = harness({ section: -1 })
    press(h, 0)
    dragTo(h, 0, centreOf(1))
    expect(h.view().visible).toBe(true)
    h.lens.move(touch({ clientX: centreOf(1), clientY: BAR.top - 90, timeStamp: h.now() }))
    h.advance(50)
    expect(h.view().visible).toBe(false)
    h.lens.move(touch({ clientX: centreOf(1), clientY: BAR.top + 5, timeStamp: h.now() }))
    h.advance(200)
    expect(h.view().visible).toBe(true)
    expect(shownCell(h)).toBeCloseTo(1, 1)
  })
})

describe('a pointerup that never comes', () => {
  test.each([
    ['the window lost focus, or the page was hidden', (h: Harness) => h.lens.abort(h.now())],
    ['the pointer capture was lost', (h: Harness) => h.lens.cancel({ pointerId: 1, timeStamp: h.now() })],
    [
      'a mouse moves with no button down',
      (h: Harness) => h.lens.move(touch({ pointerType: 'mouse', buttons: 0, clientX: centreOf(2), timeStamp: h.now() })),
    ],
  ] as const)('%s: the drag ends and the lens goes back', (_name, lose) => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(1))
    lose(h)
    settle(h)
    expect(h.lens.state().dragging).toBe(false)
    expect(shownCell(h)).toBe(0)
    expect(h.log.went).toEqual([])
    expect(h.log.pressed.at(-1)).toBeNull()
  })

  test('the page coming back from the back-forward cache starts from a clean lens on the open tab', () => {
    const h = harness({ section: 1 })
    press(h, 2)
    dragTo(h, 2, centreOf(0))
    h.lens.reset(1)
    expect(h.lens.state().dragging).toBe(false)
    expect(shownCell(h)).toBe(1)
    expect(h.view().tints.map((t) => Math.round(t))).toEqual([0, 1, 0])
    expect(h.pendingFrames()).toBe(0)
    expect(h.pendingTimers()).toBe(0)
    expect(h.lens.blocksClick({ timeStamp: 1, detail: 1 })).toBe(false)
  })
})

describe('a page of no tab', () => {
  test('shows no lens and no accent copy at rest', () => {
    const h = harness({ section: -1 })
    expect(h.view().visible).toBe(false)
    expect(h.view().tints).toEqual([0, 0, 0])
  })

  test('a tap shows the lens on the pressed tab at once, without a flight from the first tab', () => {
    const h = harness({ section: -1 })
    press(h, 2)
    expect(shownCell(h)).toBe(2)
    expect(h.view().visible).toBe(true)
  })

  test('after a release the lens waits for the page, then hides if it never opens', () => {
    const h = harness({ section: -1 })
    press(h, 2)
    release(h, 2)
    h.advance(300)
    expect(h.view().visible).toBe(true)
    settle(h)
    expect(h.view().visible).toBe(false)
    expect(h.view().tints).toEqual([0, 0, 0])
  })

  test('a drag that lands opens the landing tab and keeps the lens until the page is there', () => {
    const h = harness({ section: -1 })
    press(h, 0)
    dragTo(h, 0, centreOf(2))
    h.advance(300)
    release(h, 2)
    h.advance(300)
    expect(h.log.went).toEqual([2])
    expect(h.view().visible).toBe(true)
    h.lens.setSection(2)
    settle(h)
    expect(shownCell(h)).toBe(2)
  })
})

describe('reduced motion', () => {
  test('the lens moves at once, with no lift and no stretch, and a drag still follows the finger', () => {
    const h = harness({ section: 0, still: true })
    press(h, 2)
    h.advance(FRAME_MS * 2)
    expect(shownCell(h)).toBe(2)
    expect(h.view().transform).toBe('translateX(200%) scale(1, 1)')
    release(h, 2)
    h.lens.setSection(2)
    h.advance(100)
    expect(h.view().transform).toBe('translateX(200%) scale(1, 1)')
  })

  test('a route change moves the lens in one frame', () => {
    const h = harness({ section: 0, still: true })
    h.lens.setSection(1)
    h.advance(FRAME_MS * 2)
    expect(shownCell(h)).toBe(1)
  })

  test('the lens is lifted and stretched when motion is welcome', () => {
    const h = harness({ section: 0 })
    press(h, 1)
    h.advance(80)
    expect(h.view().transform).not.toMatch(/scale\(1, 1\)$/)
  })
})

describe('the frame loop', () => {
  test('stops when everything is at rest, and restarts for the next move', () => {
    const h = harness({ section: 0 })
    h.lens.setSection(1)
    settle(h)
    expect(h.pendingFrames()).toBe(0)
    h.lens.setSection(2)
    expect(h.pendingFrames()).toBe(1)
    settle(h)
    expect(shownCell(h)).toBe(2)
    expect(h.pendingFrames()).toBe(0)
  })

  test('idles while a finger rests on the bar, and wakes when it moves', () => {
    const h = harness({ section: 0 })
    press(h, 1)
    settle(h)
    expect(h.pendingFrames()).toBe(0)
    h.lens.move(touch({ clientX: centreOf(1) + 20, timeStamp: h.now() }))
    h.lens.move(touch({ clientX: centreOf(1) + 40, timeStamp: h.now() }))
    expect(h.pendingFrames()).toBe(1)
    h.advance(500)
    expect(h.pendingFrames()).toBe(0)
    expect(shownCell(h)).toBeCloseTo(1 + 40 / CELL_PX, 1)
  })

  test('a resting finger that moves again after the loop idled still drags the lens and lands', () => {
    const h = harness({ section: 0 })
    press(h, 0)
    dragTo(h, 0, centreOf(1))
    h.advance(800)
    expect(h.pendingFrames()).toBe(0)
    dragTo(h, 1, centreOf(2))
    h.advance(400)
    release(h, 2)
    settle(h)
    expect(h.log.went).toEqual([2])
  })

  test('dispose stops the frames and the timers', () => {
    const h = harness({ section: 0 })
    press(h, 1)
    release(h, 1)
    expect(h.pendingTimers()).toBe(1)
    h.lens.dispose()
    expect(h.pendingFrames()).toBe(0)
    expect(h.pendingTimers()).toBe(0)
  })

  test('after dispose the lens still works for the next mount (Strict Mode runs the effect twice)', () => {
    const h = harness({ section: 0 })
    h.lens.dispose()
    h.lens.setSection(2)
    settle(h)
    expect(shownCell(h)).toBe(2)
  })
})
