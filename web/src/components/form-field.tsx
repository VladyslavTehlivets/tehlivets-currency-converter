import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'

export function errorIdFor(fieldId: string) {
  return `${fieldId}-error`
}

export function describedByError(fieldId: string, error: string | undefined) {
  return error ? { 'aria-invalid': true, 'aria-describedby': errorIdFor(fieldId) } : {}
}

export function FormField({
  fieldId,
  label,
  error,
  inAPair = false,
  children,
}: {
  fieldId: string
  label: string
  error: string | undefined
  inAPair?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn('mb-5 grid gap-2 short:mb-2.5 short:gap-1 tiny:mb-1 text-left', inAPair && 'max-md:contents max-md:[&>:not(label)]:order-1')}>
      <Label htmlFor={fieldId}>{label}</Label>
      {children}
      {error ? (
        <p id={errorIdFor(fieldId)} role="alert" className={cn('flex items-start gap-1.5 text-caption text-error short:leading-4.5 tiny:leading-4', inAPair && 'max-md:order-2! max-md:col-span-2')}>
          <svg aria-hidden="true" data-slot="error-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="mt-px size-4 shrink-0">
            <circle cx="8" cy="8" r="6.25" />
            <path d="M8 4.75v3.5M8 10.75v.01" />
          </svg>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}

export function FormError({ message }: { message: string | null }) {
  return (
    <p role="alert" className="my-3 text-caption text-error short:my-1 short:leading-4.5 empty:my-0">
      {message}
    </p>
  )
}
