import { describe, expect, it } from 'vitest'

import { PRIMARY_LINKS } from '@/components/shell/primary-links'

describe('the sections of the product', () => {
  it('the tab bar has at least three sections', () => {
    expect(PRIMARY_LINKS.length).toBeGreaterThanOrEqual(3)
  })

  it('every section has its own mark', () => {
    expect(new Set(PRIMARY_LINKS.map((link) => link.mark)).size).toBe(PRIMARY_LINKS.length)
  })
})
