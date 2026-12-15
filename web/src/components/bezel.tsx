import { cn } from '@/lib/utils'
import { coreFillsItsBezel, entersOnArrival, fillsAPhoneScreen, innerCore, outerBezel } from '@/components/ui/bezel-surface'

export function Bezel({
  className,
  children,
  fullScreenOnPhone = false,
  ...props
}: React.ComponentProps<'div'> & { fullScreenOnPhone?: boolean }) {
  return (
    <div data-full-screen-card={fullScreenOnPhone || undefined} className={cn(outerBezel, entersOnArrival, fullScreenOnPhone && fillsAPhoneScreen, className)} {...props}>
      <div className={cn(innerCore, fullScreenOnPhone && coreFillsItsBezel)}>{children}</div>
    </div>
  )
}
