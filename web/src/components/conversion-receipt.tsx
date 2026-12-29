import { longDate, longMoment } from '@/lib/moments'
import { RATES_ROUTE } from '@/lib/routes'
import type { ConversionReceipt } from '@/lib/worksheet-api'
import { Bezel } from '@/components/bezel'
import { Eyebrow } from '@/components/eyebrow'
import { ExampleRatesNotice } from '@/components/notice'
import { CardHeadOnPhone, PageHead } from '@/components/page-head'
import { Pager, PagerPage } from '@/components/pager'
import { Button } from '@/components/ui/button'
import { NestedCtaLink } from '@/components/ui/nested-cta'

function pathOf(receipt: ConversionReceipt): string[] {
  const source = receipt.legs[0]?.from ?? ''
  return [`${receipt.amount} ${source}`, ...receipt.legs.map((leg) => `${leg.amountOut} ${leg.to}`)]
}

function SelectedRates({ receipt }: { receipt: ConversionReceipt }) {
  return (
    <>
      <h2 className="text-title tiny:sr-only">The selected rates</h2>
      <ul aria-label="Selected rates">
        {receipt.legs.map((leg) => (
          <li
            key={`${leg.from}-${leg.to}`}
            className="flex items-center justify-between gap-2.5 border-b border-rule py-4.5 max-md:py-2 tiny:py-1 last:border-b-0 md:gap-4.5"
          >
            <div>
              <strong className="font-semibold">
                {leg.from} → {leg.to}
              </strong>
              <p className="mt-1.25 text-caption">{longMoment(leg.ratedAt)}</p>
            </div>
            <span className="min-w-0 tabular-nums wrap-anywhere">{leg.rate}</span>
          </li>
        ))}
      </ul>
      <div className="max-md:hidden">
        <ExampleRatesNotice />
      </div>
    </>
  )
}

function ConvertedFigure({ receipt }: { receipt: ConversionReceipt }) {
  const source = receipt.legs[0]?.from ?? ''
  const target = receipt.legs.at(-1)?.to ?? ''
  return (
    <>
      <Eyebrow>Converted amount</Eyebrow>
      <div className="font-display text-metric tabular-nums wrap-anywhere">
        {receipt.result} <small className="font-body text-unit tracking-normal">{target}</small>
      </div>
      <p className="mt-2">
        {receipt.amount} {source} · Example rates · {longDate(receipt.at)}
      </p>
    </>
  )
}

function ConversionPath({ receipt }: { receipt: ConversionReceipt }) {
  return (
    <>
      <h2 className="text-title short:sr-only">The conversion path</h2>
      <ol aria-label="Conversion path" className="flex flex-wrap items-center justify-center gap-3.5 py-8.5 max-md:gap-2 max-md:py-4 short:py-2">
        {pathOf(receipt).map((node, step) => (
          <li key={step} className="flex min-w-0 items-center gap-3.5 max-md:gap-2">
            {step > 0 ? <span aria-hidden="true">→</span> : null}
            <span className="min-w-0 rounded-node bg-primary-container px-5.75 py-4.5 text-caption font-semibold text-on-primary-container tabular-nums wrap-anywhere max-md:px-3 max-md:py-2.5 short:bg-transparent short:p-0">
              {node}
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}

function StepsLabel({ receipt, onSteps }: { receipt: ConversionReceipt; onSteps: boolean }) {
  if (onSteps) return 'Back to the result'
  return receipt.legs.length === 1 ? 'Show the step' : 'Show the two steps'
}

function ResultPages({ receipt }: { receipt: ConversionReceipt }) {
  return (
    <Pager
      label="Result"
      pages={2}
      flatFromTablet
      controls={({ page, goTo }) => (
        <Button size="commit" onClick={() => goTo(page === 0 ? 1 : 0)}>
          <StepsLabel receipt={receipt} onSteps={page === 1} />
        </Button>
      )}
    >
      <PagerPage>
        <ConvertedFigure receipt={receipt} />
      </PagerPage>
      <PagerPage className="md:mt-6 md:border-t md:border-rule md:pt-6">
        <ConversionPath receipt={receipt} />
        <div className="md:hidden">
          <SelectedRates receipt={receipt} />
        </div>
      </PagerPage>
    </Pager>
  )
}

export function ConversionReceiptView({
  receipt,
  anotherConversionHref,
}: {
  receipt: ConversionReceipt
  anotherConversionHref: string
}) {
  return (
    <>
      <PageHead
        title="Here is how the amount moves."
        lede="Your conversion, step by step."
        insideCardOnPhone
        action={<NestedCtaLink href={anotherConversionHref}>Another conversion</NestedCtaLink>}
      />
      <div className="grid gap-5.5 max-md:flex max-md:flex-1 max-md:flex-col md:grid-cols-[1.45fr_1fr]">
        <Bezel fullScreenOnPhone>
          <CardHeadOnPhone title="Here is how the amount moves." lede="Your conversion, step by step." />
          <ResultPages receipt={receipt} />
          <NestedCtaLink className="mt-3 w-full short:mt-2 md:hidden" href={anotherConversionHref}>
            Another conversion
          </NestedCtaLink>
        </Bezel>
        <Bezel className="max-md:hidden">
          <SelectedRates receipt={receipt} />
          <NestedCtaLink tone="secondary" href={RATES_ROUTE}>
            Review rates
          </NestedCtaLink>
        </Bezel>
      </div>
    </>
  )
}
