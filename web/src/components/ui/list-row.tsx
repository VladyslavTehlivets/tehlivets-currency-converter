import { cn } from '@/lib/utils'

export function ListRow({ className, ...props }: Omit<React.ComponentProps<'button'>, 'type'>) {
  return (
    <button
      type="button"
      data-slot="list-row"
      className={cn(
        'flex h-full w-full cursor-pointer items-center justify-between gap-3 rounded-sm bg-quiet-fill px-4 text-left shadow-cta-quiet transition-transform duration-(--duration-control) ease-spring select-none motion-safe:active:scale-97 forced-colors:border forced-colors:border-[ButtonText]',
        className,
      )}
      {...props}
    />
  )
}
