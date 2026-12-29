'use client'

import type { RateDraft } from '@/lib/draft-checks'
import type { Refusal } from '@/lib/worksheet-api'
import { placeRefusals, RATE_FIELDS } from '@/lib/refusal-copy'
import { CurrencyPair } from '@/components/currency-pair'
import { describedByError, FormError, FormField } from '@/components/form-field'
import { useFocusOnTheFirstRefusal } from '@/components/focus-the-first-refusal'
import { Input } from '@/components/ui/input'
import { NestedCtaButton } from '@/components/ui/nested-cta'

export function RateForm({
  choices,
  draft,
  refusals,
  onDraftChange,
  onKeep,
}: {
  choices: string[]
  draft: RateDraft
  refusals: Refusal[]
  onDraftChange: (draft: RateDraft) => void
  onKeep: () => void
}) {
  const { besideField, onTheForm } = placeRefusals(refusals, RATE_FIELDS)
  const change = (part: Partial<RateDraft>) => onDraftChange({ ...draft, ...part })
  useFocusOnTheFirstRefusal(refusals, RATE_FIELDS)

  return (
    <form
      noValidate
      className="max-md:flex max-md:flex-1 max-md:flex-col"
      aria-label="Your dated rate"
      onSubmit={(event) => {
        event.preventDefault()
        onKeep()
      }}
    >
      <CurrencyPair choices={choices} pair={draft} errors={besideField} onChange={change} />
      <FormField fieldId="rate" label="Rate" error={besideField.rate}>
        <Input
          id="rate"
          name="rate"
          inputMode="decimal"
          autoComplete="off"
          required
          value={draft.rate}
          onChange={(event) => change({ rate: event.target.value })}
          {...describedByError('rate', besideField.rate)}
        />
      </FormField>
      <FormField fieldId="ratedAt" label="Rate date" error={besideField.ratedAt}>
        <Input
          id="ratedAt"
          name="ratedAt"
          type="datetime-local"
          required
          value={draft.ratedAt}
          onChange={(event) => change({ ratedAt: event.target.value })}
          {...describedByError('ratedAt', besideField.ratedAt)}
        />
      </FormField>
      <FormError message={onTheForm} />
      <NestedCtaButton className="max-md:mt-auto max-md:w-full">Keep rate</NestedCtaButton>
    </form>
  )
}
