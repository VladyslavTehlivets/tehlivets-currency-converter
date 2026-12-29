import { useSyncExternalStore } from 'react'

import { shortMoment } from '@/lib/moments'
import { pageCountOf } from '@/lib/pager-pages'
import type { DatedRate } from '@/lib/worksheet-api'
import { Pager, type PagerState } from '@/components/pager'
import { cn } from '@/lib/utils'
import { ListRow } from '@/components/ui/list-row'

const ROWS_BY_HEIGHT = [
  { query: '(max-height: 625px)', rows: 2 },
  { query: '(max-height: 660px)', rows: 3 },
]
const MOST_ROWS = 4

function rowsThatFit(): number {
  return ROWS_BY_HEIGHT.find(({ query }) => window.matchMedia(query).matches)?.rows ?? MOST_ROWS
}

function whenTheHeightTurns(tell: () => void): () => void {
  const heights = ROWS_BY_HEIGHT.map(({ query }) => window.matchMedia(query))
  heights.forEach((height) => height.addEventListener('change', tell))
  return () => heights.forEach((height) => height.removeEventListener('change', tell))
}

export function useRatesPerPage(): number {
  return useSyncExternalStore(whenTheHeightTurns, rowsThatFit, () => MOST_ROWS)
}

function ChevronMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-(--mark-size) shrink-0 text-on-surface-variant">
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

export function RateFeed({
  rates,
  perPage,
  onOpen,
  controls,
  ref,
}: {
  rates: DatedRate[]
  perPage: number
  onOpen: (rate: DatedRate, opener: HTMLElement) => void
  controls: (state: PagerState) => React.ReactNode
  ref: React.Ref<HTMLUListElement>
}) {
  const pages = pageCountOf(rates.length, perPage)
  return (
    <Pager label="Your rates" pages={pages} controls={controls} trackStyle={{ minWidth: `${pages * 100}%` }}>
      <ul
        ref={ref}
        tabIndex={-1}
        aria-label="Your dated rates"
        className="grid w-full grid-flow-col grid-rows-[repeat(var(--rows),60px)] auto-cols-[calc(100%/var(--pages))] focus-visible:outline-none"
        style={{ '--pages': pages, '--rows': perPage } as React.CSSProperties}
      >
        {rates.map((rate, at) => (
          <li key={rate.id} className={cn('py-1', at % perPage === 0 && 'snap-start')}>
            <ListRow onClick={(event) => onOpen(rate, event.currentTarget)}>
              <span className="min-w-0">
                <strong className="block font-semibold">
                  {rate.from} → {rate.to}
                </strong>
                <span className="block text-caption text-on-surface-variant">{shortMoment(rate.ratedAt)}</span>
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <span className="min-w-0 font-semibold tabular-nums wrap-anywhere">{rate.rate}</span>
                <ChevronMark />
              </span>
            </ListRow>
          </li>
        ))}
      </ul>
    </Pager>
  )
}
