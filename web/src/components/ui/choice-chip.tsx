import { cn } from '@/lib/utils'
import { reachesAThumb } from '@/components/ui/thumb-reach'
import { aControlAt } from '@/components/ui/control-scale'

type ChoiceChipProps = Omit<React.ComponentProps<'button'>, 'type' | 'aria-pressed'> & { chosen: boolean }

export function ChoiceChip({ chosen, className, ...props }: ChoiceChipProps) {
  return (
    <button
      type="button"
      data-chip
      aria-pressed={chosen}
      className={cn(
        reachesAThumb,
        aControlAt.commit,
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-[transform,background-color] duration-(--duration-control) ease-spring select-none motion-safe:active:scale-97',
        chosen ? 'bg-primary text-on-primary' : 'bg-quiet-fill text-on-surface shadow-cta-quiet',
        className,
      )}
      {...props}
    />
  )
}
