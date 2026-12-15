import { describe, expect, it } from 'vitest'

import { cn } from '@/lib/utils'

describe('joining class names', () => {
  it('keeps a type size token next to a text colour', () => {
    expect(cn('text-fine', 'text-on-surface')).toBe('text-fine text-on-surface')
  })

  it('lets a later type size replace an earlier one', () => {
    expect(cn('text-fine', 'text-caption')).toBe('text-caption')
  })
})
