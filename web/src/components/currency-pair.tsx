import type { PlacedRefusals } from '@/lib/refusal-copy'
import { CurrencyField } from '@/components/currency-field'

export interface CurrencyPairDraft {
  from: string
  to: string
}

export function CurrencyPair({
  choices,
  pair,
  errors,
  onChange,
}: {
  choices: string[]
  pair: CurrencyPairDraft
  errors: PlacedRefusals['besideField']
  onChange: (part: Partial<CurrencyPairDraft>) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-x-3 max-md:mb-5 max-md:gap-y-2 short:mb-2.5 short:gap-y-1 tiny:mb-1 md:gap-x-5.5">
      <CurrencyField fieldId="from" label="From" choices={choices} value={pair.from} error={errors.from} onChoose={(from) => onChange({ from })} />
      <CurrencyField fieldId="to" label="To" choices={choices} value={pair.to} error={errors.to} onChoose={(to) => onChange({ to })} />
    </div>
  )
}
