import { cn } from '@/lib/utils'
import { reachesAThumb } from '@/components/ui/thumb-reach'
import { aControlAt } from '@/components/ui/control-scale'

type ChoiceChipProps = Omit<React.ComponentProps<'button'>, 'type' | 'aria-pressed'> & { chosen: boolean }

function CheckMark() {
  return (
    <svg data-slot="chip-check" aria-hidden="true" viewBox="0 0 16 16" className="mr-1.5 -ml-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

export function ChoiceChip({ chosen, className, children, ...props }: ChoiceChipProps) {
  return (
    <button
      type="button"
      data-chip
      aria-pressed={chosen}
      className={cn(
        reachesAThumb,
        aControlAt.commit,
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full whitespace-nowrap transition-[transform,background-color] duration-(--duration-control) ease-spring select-none motion-safe:active:scale-97',
        chosen
          ? 'bg-primary font-semibold text-on-primary forced-colors:border forced-colors:border-[Highlight]'
          : 'bg-quiet-fill font-medium text-on-surface shadow-cta-quiet forced-colors:border forced-colors:border-[ButtonText]',
        className,
      )}
      {...props}
    >
      {chosen && <CheckMark />}
      {children}
    </button>
  )
}
