import { shortMoment } from '@/lib/moments'
import type { DatedRate } from '@/lib/worksheet-api'
import { Bezel } from '@/components/bezel'
import { Button } from '@/components/ui/button'

export function RateFeed({
  rates,
  onRemove,
  ref,
}: {
  rates: DatedRate[]
  onRemove: (rate: DatedRate) => void
  ref: React.Ref<HTMLUListElement>
}) {
  return (
    <ul ref={ref} tabIndex={-1} aria-label="Your dated rates" className="flex flex-col gap-(--stack-gap) focus-visible:outline-none">
      {rates.map((rate) => (
        <li key={rate.id}>
          <Bezel className="animate-none">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <strong className="font-semibold">
                  {rate.from} → {rate.to}
                </strong>
                <p className="mt-1 font-body text-headline-lg font-semibold tracking-normal tabular-nums wrap-anywhere text-on-surface">{rate.rate}</p>
                <p className="mt-1 text-caption">{shortMoment(rate.ratedAt)}</p>
              </div>
              <Button
                size="commit"
                aria-label={`Remove ${rate.from} → ${rate.to} at ${shortMoment(rate.ratedAt)}`}
                onClick={() => onRemove(rate)}
              >
                Remove
              </Button>
            </div>
          </Bezel>
        </li>
      ))}
    </ul>
  )
}
