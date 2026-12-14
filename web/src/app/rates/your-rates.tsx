'use client'

import { useEffect, useRef, useState } from 'react'

import { currencyChipsOf, rateBookAfterRemoval, rateBookOf, ratesNaming, type RateBook } from '@/lib/rate-book'
import { METHOD_ROUTE, RATE_ADD_ROUTE } from '@/lib/routes'
import { listRates, removeRate, type DatedRate } from '@/lib/worksheet-api'
import { Bezel } from '@/components/bezel'
import { HowToBegin } from '@/components/how-to-begin'
import { ExampleRatesNotice, Notice } from '@/components/notice'
import { PageHead } from '@/components/page-head'
import { RateFeed } from '@/components/rate-feed'
import { RateTable } from '@/components/rate-table'
import { SectionHead } from '@/components/section-head'
import { ChoiceChip } from '@/components/ui/choice-chip'
import { NestedCtaLink } from '@/components/ui/nested-cta'
import { Skeleton } from '@/components/ui/skeleton'

function RatesWaiting() {
  return (
    <div role="status" aria-label="Loading your rates">
      <Skeleton />
      <Skeleton />
      <Skeleton />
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
    <div role="group" aria-label="Show rates that name" className="-mx-1.75 mb-4 flex gap-2 overflow-x-auto px-1.75">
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

function countLine(shown: number, all: number, currency: string | null): string {
  if (currency === null) return `${all} ${all === 1 ? 'rate' : 'rates'}`
  return `${shown} of ${all} rates name ${currency}`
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
  feedRef: React.Ref<HTMLUListElement>
  onRemove: (rate: DatedRate) => void
}) {
  const chips = currencyChipsOf(rates)
  const chosen = chosenCurrency !== null && chips.includes(chosenCurrency) ? chosenCurrency : null
  const shown = chosen === null ? rates : ratesNaming(rates, chosen)
  return (
    <div className="md:hidden">
      {chips.length >= MINIMUM_CHIPS_TO_NARROW ? <RateChips chips={chips} chosen={chosen} onChoose={onChoose} /> : null}
      <p role="status" className="mb-3">
        {countLine(shown.length, rates.length, chosen)}
      </p>
      <RateFeed ref={feedRef} rates={shown} onRemove={onRemove} />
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

  const remove = async (rate: DatedRate) => {
    const answer = await removeRate(rate.id)
    setBook((current) => (current?.kind === 'rates' ? rateBookAfterRemoval(current.rates, rate.id, answer) : current))
    const theVisibleList = rateFeed.current?.offsetParent ? rateFeed.current : rateTable.current
    theVisibleList?.focus()
  }

  if (book?.kind === 'how-to-begin') return <HowToBegin />

  return (
    <>
      <PageHead
        title="The rates behind the result."
        lede="Add dated rates for the directions you need."
        action={<NestedCtaLink href={RATE_ADD_ROUTE}>Add a rate</NestedCtaLink>}
      />
      <Bezel>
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
            <RateTable ref={rateTable} rates={book.rates} onRemove={remove} />
            <PhoneRates
              rates={book.rates}
              chosenCurrency={chosenCurrency}
              onChoose={setChosenCurrency}
              feedRef={rateFeed}
              onRemove={remove}
            />
            <ExampleRatesNotice />
          </>
        ) : null}
      </Bezel>
      <section className="py-12 md:py-20">
        <SectionHead title="Direction matters." lede="A rate from USD to PLN does not supply the reverse direction." />
        <NestedCtaLink tone="secondary" href={METHOD_ROUTE}>
          How selection works
        </NestedCtaLink>
      </section>
    </>
  )
}
