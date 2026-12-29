'use client'

import type { ConversionDraft } from '@/lib/draft-checks'
import type { Refusal } from '@/lib/worksheet-api'
import { CONVERSION_FIELDS, placeRefusals } from '@/lib/refusal-copy'
import { CurrencyPair } from '@/components/currency-pair'
import { describedByError, FormError, FormField } from '@/components/form-field'
import { useFocusOnTheFirstRefusal } from '@/components/focus-the-first-refusal'
import { Input } from '@/components/ui/input'
import { NestedCtaButton } from '@/components/ui/nested-cta'

export function ConversionForm({
  choices,
  draft,
  refusals,
  onDraftChange,
  onConvert,
}: {
  choices: string[]
  draft: ConversionDraft
  refusals: Refusal[]
  onDraftChange: (draft: ConversionDraft) => void
  onConvert: () => void
}) {
  const { besideField, onTheForm } = placeRefusals(refusals, CONVERSION_FIELDS)
  const change = (part: Partial<ConversionDraft>) => onDraftChange({ ...draft, ...part })
  useFocusOnTheFirstRefusal(refusals, CONVERSION_FIELDS)

  return (
    <form
      noValidate
      className="max-md:flex max-md:flex-1 max-md:flex-col"
      aria-label="Your conversion"
      onSubmit={(event) => {
        event.preventDefault()
        onConvert()
      }}
    >
      <FormField fieldId="amount" label="Amount" error={besideField.amount}>
        <Input
          id="amount"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          required
          value={draft.amount}
          onChange={(event) => change({ amount: event.target.value })}
          {...describedByError('amount', besideField.amount)}
        />
      </FormField>
      <CurrencyPair choices={choices} pair={draft} errors={besideField} onChange={change} />
      <FormField fieldId="at" label="Conversion date" error={besideField.at}>
        <Input
          id="at"
          name="at"
          type="datetime-local"
          required
          value={draft.at}
          onChange={(event) => change({ at: event.target.value })}
          {...describedByError('at', besideField.at)}
        />
      </FormField>
      <FormError message={onTheForm} />
      <NestedCtaButton className="max-md:mt-auto max-md:w-full">Convert amount</NestedCtaButton>
    </form>
  )
}
