import { typeSizeAt } from "@/components/ui/control-scale"

export const fieldSurface = `w-full min-w-0 rounded-sm bg-input-fill text-on-surface shadow-field ${typeSizeAt.commit} transition-colors placeholder:text-on-surface-variant focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary-container disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:bg-input-error-fill aria-invalid:focus-visible:bg-input-error-fill`
