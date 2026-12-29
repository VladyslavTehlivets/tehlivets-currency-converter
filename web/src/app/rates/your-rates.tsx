'use client'

import { memo, useCallback, useEffect, useRef, useState } from 'react'

import { shortMoment } from '@/lib/moments'
import { rangeOnPage } from '@/lib/pager-pages'
import { currencyChipsOf, rateBookAfterRemoval, rateBookOf, ratesNaming, type RateBook } from '@/lib/rate-book'
import { METHOD_ROUTE, RATE_ADD_ROUTE } from '@/lib/routes'
import { listRates, removeRate, type DatedRate } from '@/lib/worksheet-api'
import { Bezel } from '@/components/bezel'
import { HowToBegin } from '@/components/how-to-begin'
import { ExampleRatesNotice, Notice } from '@/components/notice'
import { PageHead } from '@/components/page-head'
import { RateFeed, useRatesPerPage } from '@/components/rate-feed'
import { RateTable as RateTableView } from '@/components/rate-table'
import { SectionHead } from '@/components/section-head'
import { ChoiceChip } from '@/components/ui/choice-chip'
import { NestedCtaLink } from '@/components/ui/nested-cta'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'

const RateTable = memo(RateTableView)

function RatesWaiting() {
  return (
    <div role="status" aria-label="Loading your rates" className="max-md:flex max-md:flex-1 max-md:flex-col">
      <div className="max-md:hidden">
        <Bezel>
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </Bezel>
      </div>
      <div className="flex flex-1 flex-col md:hidden">
        <Bezel fullScreenOnPhone>
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </Bezel>
      </div>
    </div>
  )
}

function RateChips({
  chips,
  chosen,
  onChoose,
}: {
  chips: string[]
  chosen: string | null
  onChoose: (currency: string | null) => void
}) {
  return (
    <div role="group" aria-label="Show rates that name" className="-mx-2 -mt-2 flex shrink-0 gap-2 overflow-x-auto p-2">
      <ChoiceChip chosen={chosen === null} onClick={() => onChoose(null)}>
        All
      </ChoiceChip>
      {chips.map((currency) => (
        <ChoiceChip key={currency} chosen={chosen === currency} onClick={() => onChoose(chosen === currency ? null : currency)}>
          {currency}
        </ChoiceChip>
      ))}
    </div>
  )
}

function countLine(page: number, perPage: number, shown: number, all: number, currency: string | null): string {
  const { first, last } = rangeOnPage(page, perPage, shown)
  const span = `Rates ${first}–${last} of ${shown}`
  return currency === null ? span : `${span} naming ${currency} (${all} kept)`
}

function PhoneRates({
  rates,
  chosenCurrency,
  onChoose,
  feedRef,
  onRemove,
}: {
  rates: DatedRate[]
  chosenCurrency: string | null
  onChoose: (currency: string | null) => void
  feedRef: React.RefObject<HTMLUListElement | null>
  onRemove: (rate: DatedRate) => void
}) {
  const [opened, setOpened] = useState<DatedRate | null>(null)
  const perPage = useRatesPerPage()
  const opener = useRef<HTMLElement | null>(null)
  const chips = currencyChipsOf(rates)
  const chosen = chosenCurrency !== null && chips.includes(chosenCurrency) ? chosenCurrency : null
  const shown = chosen === null ? rates : ratesNaming(rates, chosen)
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 short:gap-2 md:hidden">
      {chips.length >= MINIMUM_CHIPS_TO_NARROW ? <RateChips chips={chips} chosen={chosen} onChoose={onChoose} /> : null}
      <RateFeed
        key={`${chosen ?? 'all'}-${perPage}`}
        ref={feedRef}
        rates={shown}
        perPage={perPage}
        onOpen={(rate, row) => {
          opener.current = row
          setOpened(rate)
        }}
        controls={({ page }) => (
          <p role="status" className="text-label-lg tabular-nums">
            {countLine(page, perPage, shown.length, rates.length, chosen)}
          </p>
        )}
      />
      <NestedCtaLink className="mt-auto w-full" href={RATE_ADD_ROUTE}>
        Add a rate
      </NestedCtaLink>
      <Sheet
        open={opened !== null}
        focusAfterClose={() => (opener.current?.isConnected ? opener.current : feedRef.current)}
        onOpenChange={(open) => !open && setOpened(null)}
        title={opened ? `${opened.from} → ${opened.to}` : ''}
        description={opened ? `${opened.rate} · ${shortMoment(opened.ratedAt)}` : ''}
      >
        {opened ? (
          <Button
            size="commit"
            className="w-full"
            aria-label={`Remove ${opened.from} → ${opened.to} at ${shortMoment(opened.ratedAt)}`}
            onClick={() => {
              onRemove(opened)
              setOpened(null)
            }}
          >
            Remove
          </Button>
        ) : null}
      </Sheet>
    </div>
  )
}

const MINIMUM_CHIPS_TO_NARROW = 2

export function YourRates() {
  const [book, setBook] = useState<RateBook | null>(null)
  const [chosenCurrency, setChosenCurrency] = useState<string | null>(null)
  const rateTable = useRef<HTMLTableElement>(null)
  const rateFeed = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let stillWanted = true
    listRates().then((answer) => {
      if (stillWanted) setBook(rateBookOf(answer))
    })
    return () => {
      stillWanted = false
    }
  }, [])

  const remove = useCallback(async (rate: DatedRate) => {
    const answer = await removeRate(rate.id)
    setBook((current) => (current?.kind === 'rates' ? rateBookAfterRemoval(current.rates, rate.id, answer) : current))
    const theVisibleList = rateFeed.current?.offsetParent ? rateFeed.current : rateTable.current
    theVisibleList?.focus()
  }, [])

  if (book?.kind === 'how-to-begin') return <HowToBegin />

  return (
    <>
      <PageHead
        title="The rates behind the result."
        lede="Add dated rates for the directions you need."
        action={<NestedCtaLink href={RATE_ADD_ROUTE}>Add a rate</NestedCtaLink>}
      />
      {book === null ? <RatesWaiting /> : null}
      {book?.kind === 'trouble' ? (
        <Notice tone="trouble" role="alert">
          {book.message}
        </Notice>
      ) : null}
      {book?.kind === 'rates' ? (
        <>
          {book.trouble ? (
            <Notice tone="trouble" role="alert">
              {book.trouble}
            </Notice>
          ) : null}
          <Bezel className="max-md:hidden">
            <RateTable ref={rateTable} rates={book.rates} onRemove={remove} />
            <ExampleRatesNotice />
          </Bezel>
          <Bezel fullScreenOnPhone className="md:hidden">
            <PhoneRates
              rates={book.rates}
              chosenCurrency={chosenCurrency}
              onChoose={setChosenCurrency}
              feedRef={rateFeed}
              onRemove={remove}
            />
          </Bezel>
        </>
      ) : null}
      <section className="py-12 max-md:hidden md:py-20">
        <SectionHead title="Direction matters." lede="A rate from USD to PLN does not supply the reverse direction." />
        <NestedCtaLink tone="secondary" href={METHOD_ROUTE}>
          How selection works
        </NestedCtaLink>
      </section>
    </>
  )
}
