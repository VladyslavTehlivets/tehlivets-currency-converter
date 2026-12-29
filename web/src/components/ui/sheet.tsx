'use client'

import { Dialog } from 'radix-ui'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  focusAfterClose,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  children: React.ReactNode
  focusAfterClose?: () => HTMLElement | null | undefined
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          data-slot="sheet"
          onCloseAutoFocus={(event) => {
            const target = focusAfterClose?.()
            if (!target) return
            event.preventDefault()
            target.focus()
          }}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 flex flex-col gap-3 rounded-t-bezel bg-surface-container px-(--phone-gutter-left) pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-menu',
          )}
        >
          <span aria-hidden="true" className="mx-auto h-1.25 w-9 rounded-full bg-on-surface-variant/35" />
          <Dialog.Title className="font-display text-title font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="text-on-surface-variant">{description}</Dialog.Description>
          {children}
          <Dialog.Close asChild>
            <Button size="commit" className="w-full">
              Close
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
