import { describe, expect, it } from 'vitest'

import { sectionOf } from '@/lib/phone-section'

describe('the section that owns a route', () => {
  it('the converter and the result belong to Convert', () => {
    expect(sectionOf('/')?.label).toBe('Convert')
    expect(sectionOf('/result')?.label).toBe('Convert')
    expect(sectionOf('/result/')?.label).toBe('Convert')
  })

  it('the rates and adding a rate belong to Rates', () => {
    expect(sectionOf('/rates')?.label).toBe('Rates')
    expect(sectionOf('/rates/new')?.label).toBe('Rates')
  })

  it('the method belongs to How it works', () => {
    expect(sectionOf('/how-it-works')?.label).toBe('How it works')
  })

  it('sign-in and an unknown route belong to no section', () => {
    expect(sectionOf('/sign-in')).toBeUndefined()
    expect(sectionOf('/nowhere')).toBeUndefined()
  })
})
