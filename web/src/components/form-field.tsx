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
  children,
}: {
  fieldId: string
  label: string
  error: string | undefined
  children: React.ReactNode
}) {
  return (
    <div className="mb-5 grid gap-2 short:mb-2.5 short:gap-1 tiny:mb-1 text-left">
      <Label htmlFor={fieldId}>{label}</Label>
      {children}
      {error ? (
        <p id={errorIdFor(fieldId)} role="alert" className="flex items-start gap-1.5 text-caption text-error">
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
    <p role="alert" className="my-3 text-caption text-error empty:my-0">
      {message}
    </p>
  )
}
