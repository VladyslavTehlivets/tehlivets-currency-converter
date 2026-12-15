import { describe, expect, it } from 'vitest'

import { sectionRouteOf } from '@/lib/phone-section'

describe('the section that owns a route', () => {
  it('the converter and the result belong to Convert', () => {
    expect(sectionRouteOf('/')).toBe('/')
    expect(sectionRouteOf('/result')).toBe('/')
    expect(sectionRouteOf('/result/')).toBe('/')
  })

  it('the rates and adding a rate belong to Rates', () => {
    expect(sectionRouteOf('/rates')).toBe('/rates')
    expect(sectionRouteOf('/rates/new')).toBe('/rates')
  })

  it('the method belongs to How it works', () => {
    expect(sectionRouteOf('/how-it-works')).toBe('/how-it-works')
  })

  it('sign-in and an unknown route belong to no section', () => {
    expect(sectionRouteOf('/sign-in')).toBeUndefined()
    expect(sectionRouteOf('/nowhere')).toBeUndefined()
  })
})
