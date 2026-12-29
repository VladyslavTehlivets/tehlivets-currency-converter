'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { keyedPage, pageNearest, showsDots } from '@/lib/pager-pages'

export interface PagerState {
  page: number
  pages: number
  goTo: (page: number) => void
}

export function PagerPage({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="pager-page" className={cn('w-full shrink-0 snap-start md:w-auto', className)} {...props} />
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
  flatFromTablet = false,
}: {
  label: string
  pages: number
  children: React.ReactNode
  controls?: (state: PagerState) => React.ReactNode
  trackClassName?: string
  trackStyle?: React.CSSProperties
  flatFromTablet?: boolean
}) {
  const [onAPhone, setOnAPhone] = useState(true)
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 767px)')
    const read = () => setOnAPhone(phone.matches)
    read()
    phone.addEventListener('change', read)
    return () => phone.removeEventListener('change', read)
  }, [])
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
    <div data-slot="pager" className={cn('flex min-h-0 flex-1 flex-col gap-3 short:gap-2', flatFromTablet && 'md:block')}>
      <div
        ref={scroller}
        role="group"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={flatFromTablet && !onAPhone ? undefined : 0}
        onKeyDown={onKeyDown}
        onScroll={onScroll}
        data-slot="pager-track"
        className={cn('flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-offset-4 [&::-webkit-scrollbar]:hidden', flatFromTablet && 'md:block md:overflow-visible')}
      >
        <div className={cn('flex min-w-full', flatFromTablet && 'md:block', trackClassName)} style={trackStyle}>
          {children}
        </div>
      </div>
      {pages > 1 || controls ? (
        <div className={cn('flex flex-col items-center gap-3 short:min-h-11 short:flex-row short:justify-center', flatFromTablet && 'md:hidden')}>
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
