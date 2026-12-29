"use client"

import { Pager, PagerPage } from '@/components/pager'
import { Button } from '@/components/ui/button'

const STEPS = [
  {
    title: '1 · Choose the direction',
    detail: 'From and to currencies define the rate you need. A rate from USD to PLN does not supply the reverse direction.',
  },
  {
    title: '2 · Find the nearest date',
    detail:
      'Select the available rate nearest to your conversion date, before or after it. When two rates are equally near, the earlier rate wins.',
  },
  {
    title: '3 · Pass through the base',
    detail:
      'The base currency is PLN. A non-base pair converts through it in two steps. Each step shows its selected rate, and the multiplication stays exact.',
  },
  {
    title: '4 · Keep missing rates visible',
    detail: 'The worksheet stops when the required direction has no rate. It names the direction you can add.',
  },
] as const

export function MethodSteps() {
  return (
    <>
      <ol aria-label="How conversion works" className="max-md:hidden">
        {STEPS.map((step) => (
          <li key={step.title} className="border-b border-rule py-4.5 last:border-b-0">
            <h2 className="font-body text-body-md font-semibold tracking-normal">{step.title}</h2>
            <p className="mt-1.25 text-caption">{step.detail}</p>
          </li>
        ))}
      </ol>
      <div className="flex min-h-0 flex-1 flex-col md:hidden">
        <Pager
          label="The four steps"
          pages={STEPS.length}
          controls={({ page, pages, goTo }) => (
            <Button size="commit" onClick={() => goTo(page + 1 < pages ? page + 1 : 0)}>
              {page + 1 < pages ? 'Next step' : 'Back to the first step'}
            </Button>
          )}
        >
          {STEPS.map((step) => (
            <PagerPage key={step.title} className="flex flex-col justify-center">
              <h2 className="font-body text-title font-semibold tracking-normal">{step.title}</h2>
              <p className="mt-3 max-w-none text-body-md">{step.detail}</p>
            </PagerPage>
          ))}
        </Pager>
      </div>
    </>
  )
}
