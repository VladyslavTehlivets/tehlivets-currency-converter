'use client'

import { useCallback, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { keyedPage, pageNearest, showsDots } from '@/lib/pager-pages'

export interface PagerState {
  page: number
  pages: number
  goTo: (page: number) => void
}

export function PagerPage({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="pager-page" className={cn('w-full shrink-0 snap-start', className)} {...props} />
}

function Dots({ page, pages }: { page: number; pages: number }) {
  if (!showsDots(pages)) {
    return (
      <p aria-hidden="true" className="text-label-lg tabular-nums">
        {page + 1} / {pages}
      </p>
    )
  }
  return (
    <div aria-hidden="true" data-slot="pager-dots" className="flex items-center gap-2">
      {Array.from({ length: pages }, (_, at) => (
        <span
          key={at}
          data-current={at === page || undefined}
          className={cn('h-2 rounded-full', at === page ? 'w-6 bg-primary' : 'w-2 bg-on-surface-variant')}
        />
      ))}
    </div>
  )
}

export function Pager({
  label,
  pages,
  children,
  controls,
  trackClassName,
  trackStyle,
}: {
  label: string
  pages: number
  children: React.ReactNode
  controls?: (state: PagerState) => React.ReactNode
  trackClassName?: string
  trackStyle?: React.CSSProperties
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const current = Math.min(page, pages - 1)

  const goTo = useCallback(
    (next: number) => {
      const track = scroller.current
      if (!track) return
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      track.scrollTo({ left: next * track.clientWidth, behavior: still ? 'auto' : 'smooth' })
    },
    [],
  )

  const onScroll = () => {
    const track = scroller.current
    if (track) setPage(pageNearest(track.scrollLeft, track.clientWidth, pages))
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return
    const next = keyedPage(event.key, current, pages)
    if (next === null) return
    event.preventDefault()
    goTo(next)
  }

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-slot="pager"
      className="flex min-h-0 flex-1 flex-col gap-3 focus-visible:outline-offset-4"
    >
      <div
        ref={scroller}
        onScroll={onScroll}
        data-slot="pager-track"
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className={cn('flex min-w-full', trackClassName)} style={trackStyle}>
          {children}
        </div>
      </div>
      {pages > 1 || controls ? (
        <div className="flex flex-col items-center gap-3">
          {pages > 1 ? <Dots page={current} pages={pages} /> : null}
          {controls?.({ page: current, pages, goTo })}
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {pages > 1 ? `Page ${current + 1} of ${pages}` : ''}
      </p>
    </div>
  )
}
