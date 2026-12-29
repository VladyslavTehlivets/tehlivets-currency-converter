'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { sectionRouteOf } from '@/lib/phone-section'
import { createTabBarLens, type LensView, type PointerSample, type TabBarLens } from '@/lib/tab-bar-lens'
import { keyTarget } from '@/lib/tab-bar-motion'
import { PRIMARY_LINKS, type SectionMark } from '@/components/shell/primary-links'
import { reachesAThumb } from '@/components/ui/thumb-reach'

const MINIMUM_SECTIONS_FOR_A_TAB_BAR = 3

const MARK_PATHS: Record<SectionMark, string> = {
  convert: 'M4 9h13m-3-3 3 3-3 3M20 15H7m3-3-3 3 3 3',
  rates: 'M4 6h16M4 12h16M4 18h10',
  method: 'M12 8v.01M12 11.5V17M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
}

function SectionMarkDrawing({ mark }: { mark: SectionMark }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-(--mark-size)"
    >
      <path d={MARK_PATHS[mark]} />
    </svg>
  )
}

const TAB_FACE =
  'flex items-center justify-center rounded-full text-label-lg whitespace-nowrap transition-transform duration-(--duration-control) ease-spring'

const faceOf = (open: boolean) => (open ? 'flex-none gap-2 px-4' : 'min-w-11 flex-1')

function TabLabel({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <span data-slot="tab-label" className={open ? undefined : 'sr-only'}>
      {children}
    </span>
  )
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const sampleOf = (event: PointerEvent | React.PointerEvent): PointerSample => ({
  pointerId: event.pointerId,
  isPrimary: event.isPrimary,
  pointerType: event.pointerType,
  button: event.button,
  buttons: event.buttons,
  clientX: event.clientX,
  clientY: event.clientY,
  timeStamp: event.timeStamp,
  ctrlKey: event.ctrlKey,
  metaKey: event.metaKey,
  shiftKey: event.shiftKey,
  altKey: event.altKey,
})

const tabUnder = (target: EventTarget | null) => {
  const anchor = target instanceof Element ? target.closest<HTMLElement>('a[data-i]') : null
  return anchor ? Number(anchor.dataset.i) : null
}

/**
 * The phone tab bar: a glass lens slides under the open tab on a spring (Lucent tab bar spec v3).
 * A press lifts it, a drag carries it across the tabs with a rubber band at the ends, speed stretches it,
 * and the accent copy of each tab shows through as far as the lens covers it. Tabs stay plain links.
 * The state machine lives in tab-bar-lens.ts; this component only wires the DOM to it.
 */
export function PhoneTabBar() {
  const router = useRouter()
  const index = PRIMARY_LINKS.findIndex((link) => link.href === sectionRouteOf(usePathname()))
  const count = PRIMARY_LINKS.length

  const rowRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLSpanElement>(null)
  const tintRefs = useRef<(HTMLSpanElement | null)[]>([])
  const indexRef = useRef(index)
  const seeded = useRef(index)
  const controller = useRef<TabBarLens | null>(null)
  const [pressed, setPressed] = useState<number | null>(null)

  controller.current ??= createTabBarLens(
    {
      cells: count,
      frame: (callback) => requestAnimationFrame(callback),
      cancelFrame: (id) => cancelAnimationFrame(id),
      later: (callback, ms) => window.setTimeout(callback, ms),
      cancelLater: (id) => window.clearTimeout(id),
      reducedMotion,
      vibrate: (ms) => {
        try {
          navigator.vibrate?.(ms)
        } catch {
          return
        }
      },
      bar: () => {
        const row = rowRef.current
        const box = row?.getBoundingClientRect()
        const cells = Array.from(row?.querySelectorAll<HTMLElement>('a[data-i]') ?? [], (tab) => ({
          left: tab.offsetLeft,
          width: tab.offsetWidth,
        }))
        return { top: box?.top ?? 0, width: box?.width ?? 0, left: box?.left ?? 0, cells }
      },
      paint: (view: LensView) => {
        const lens = lensRef.current
        if (!lens) return
        lens.style.transform = view.transform
        if (view.width !== undefined) lens.style.width = `${view.width}px`
        lens.style.opacity = view.visible ? '1' : '0'
        tintRefs.current.forEach((tint, cell) => {
          if (tint) tint.style.opacity = String(view.tints[cell] ?? 0)
        })
      },
      press: setPressed,
      go: (cell) => router.push(PRIMARY_LINKS[cell]!.href),
    },
    index,
  )

  useLayoutEffect(() => {
    indexRef.current = index
    controller.current?.setSection(index)
  }, [index])

  useEffect(() => {
    const lens = controller.current
    if (!lens) return
    lens.repaint()
    const onMove = (event: PointerEvent) => lens.move(sampleOf(event))
    const onUp = (event: PointerEvent) =>
      lens.up(sampleOf(event), tabUnder(document.elementFromPoint(event.clientX, event.clientY)))
    const onCancel = (event: PointerEvent) => lens.cancel(event)
    const onLost = (event: PointerEvent) => lens.cancel(event)
    const onGone = (event: Event) => lens.abort(event.timeStamp)
    const onHidden = (event: Event) => {
      if (document.hidden) lens.abort(event.timeStamp)
    }
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) lens.reset(indexRef.current)
    }
    const onResize = () => lens.repaint()
    const resizeWatch = new ResizeObserver(onResize)
    if (rowRef.current) resizeWatch.observe(rowRef.current)
    document.fonts?.ready.then(onResize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('lostpointercapture', onLost)
    window.addEventListener('blur', onGone)
    window.addEventListener('pagehide', onGone)
    window.addEventListener('pageshow', onShow)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onHidden)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('lostpointercapture', onLost)
      window.removeEventListener('blur', onGone)
      window.removeEventListener('pagehide', onGone)
      window.removeEventListener('pageshow', onShow)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onHidden)
      resizeWatch.disconnect()
      lens.dispose()
    }
  }, [])

  if (count < MINIMUM_SECTIONS_FOR_A_TAB_BAR) return null

  const onPointerDown = (event: React.PointerEvent) => controller.current?.down(sampleOf(event), tabUnder(event.target))

  const onClick = (event: React.MouseEvent) => {
    if (controller.current?.blocksClick(event)) event.preventDefault()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const from = tabUnder(event.target)
    if (from === null) return
    const to = keyTarget(event.key, from, count, event)
    if (to === null) return
    event.preventDefault()
    if (to === from) return
    rowRef.current?.querySelectorAll<HTMLElement>('a[data-i]')[to]?.focus()
    router.push(PRIMARY_LINKS[to]!.href)
  }

  return (
    <nav
      aria-label="Sections"
      data-glass
      className="fixed mx-auto max-w-(--tab-bar-max) right-(--tab-bar-inset-right) bottom-(--tab-bar-bottom) left-(--tab-bar-inset-left) z-30 h-(--tab-bar-height) rounded-full bg-glass p-(--tab-pill-inset) shadow-island forced-colors:border forced-colors:border-[CanvasText] backdrop-blur-(--glass-blur) md:hidden"
    >
      <div
        ref={rowRef}
        data-slot="phone-tab-row"
        className="relative flex h-full touch-pan-y select-none"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      >
        <span
          ref={lensRef}
          aria-hidden="true"
          data-slot="phone-tab-lens"
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-primary-container shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_2px_6px_rgb(27_29_26/0.08)] will-change-transform"
          style={{ width: 44, opacity: 0 }}
        />
        {PRIMARY_LINKS.map((section, at) => (
          <Link
            key={section.href}
            href={section.href}
            data-tab
            data-i={at}
            draggable={false}
            aria-current={index === at ? 'page' : undefined}
            onClick={onClick}
            className={cn(
              reachesAThumb,
              TAB_FACE,
              faceOf(index === at),
              index === at ? 'font-semibold' : 'font-medium',
              'text-on-surface focus-visible:outline-offset-[-6px] [-webkit-touch-callout:none]',
              pressed === at && 'motion-safe:scale-106',
            )}
          >
            <SectionMarkDrawing mark={section.mark} />
            <TabLabel open={index === at}>{section.label}</TabLabel>
          </Link>
        ))}
        <div aria-hidden="true" data-slot="phone-tab-tint" className="pointer-events-none absolute inset-0 flex">
          {PRIMARY_LINKS.map((section, at) => (
            <span
              key={section.href}
              ref={(el) => {
                tintRefs.current[at] = el
              }}
              className={cn(TAB_FACE, faceOf(index === at), 'font-semibold text-on-primary-container', pressed === at && 'motion-safe:scale-106')}
              style={{ opacity: at === seeded.current ? 1 : 0 }}
            >
              <SectionMarkDrawing mark={section.mark} />
              {index === at ? <TabLabel open>{section.label}</TabLabel> : null}
            </span>
          ))}
        </div>
      </div>
    </nav>
  )
}
