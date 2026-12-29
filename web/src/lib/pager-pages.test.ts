import { describe, expect, test } from 'vitest'

import { keyedPage, pageCountOf, pageNearest, rangeOnPage, showsDots } from '@/lib/pager-pages'

describe('pages of a phone screen', () => {
  test('twelve rates at four a page make three pages', () => {
    expect(pageCountOf(12, 4)).toBe(3)
    expect(pageCountOf(13, 4)).toBe(4)
  })

  test('an empty list still has one page', () => {
    expect(pageCountOf(0, 4)).toBe(1)
  })

  test('dots show for two to seven pages and give way to a counter above', () => {
    expect([1, 2, 7, 8].map(showsDots)).toEqual([false, true, true, false])
  })

  test('the page nearest the scroll position is the current page', () => {
    expect(pageNearest(0, 300, 3)).toBe(0)
    expect(pageNearest(160, 300, 3)).toBe(1)
    expect(pageNearest(900, 300, 3)).toBe(2)
    expect(pageNearest(10, 0, 3)).toBe(0)
  })

  test('the range names the first and the last item on the page', () => {
    expect(rangeOnPage(0, 4, 12)).toEqual({ first: 1, last: 4 })
    expect(rangeOnPage(2, 4, 10)).toEqual({ first: 9, last: 10 })
    expect(rangeOnPage(0, 4, 0)).toEqual({ first: 0, last: 0 })
  })

  test('arrow keys move one page and stop at the ends', () => {
    expect(keyedPage('ArrowRight', 0, 3)).toBe(1)
    expect(keyedPage('ArrowRight', 2, 3)).toBe(2)
    expect(keyedPage('ArrowLeft', 0, 3)).toBe(0)
    expect(keyedPage('Enter', 1, 3)).toBeNull()
  })
})
