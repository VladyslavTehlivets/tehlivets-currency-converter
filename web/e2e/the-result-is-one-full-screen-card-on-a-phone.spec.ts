import { expect, test, type Page } from '@playwright/test'

import { EUR_TO_PLN, holdInTheBrowser, plantWorksheet, PLN_TO_USD, resultRoute } from './worksheet'

test.use({ viewport: { width: 390, height: 844 } })

async function cardFillsTheSpaceBetweenTheBars(page: Page) {
  const header = await page.getByRole('banner').boundingBox()
  const bar = await page.getByRole('navigation', { name: 'Sections' }).boundingBox()
  const cards = page.locator('[data-full-screen-card]:visible')
  await expect(cards).toHaveCount(1)
  const card = await cards.boundingBox()
  expect(card!.y).toBeGreaterThanOrEqual(header!.y + header!.height)
  expect(card!.height).toBeGreaterThanOrEqual(bar!.y - (header!.y + header!.height) - 90)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const endOfCard = await cards.evaluate((element) => element.getBoundingClientRect().bottom)
  expect(endOfCard).toBeLessThanOrEqual(bar!.y)
}

test('the receipt fills the phone screen between the header and the tab bar', async ({ page, request }) => {
  const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
  await holdInTheBrowser(page, worksheetKey)
  await page.goto(resultRoute('100', 'EUR', 'USD'))
  await expect(page.getByRole('heading', { name: 'Here is how the amount moves.' })).toBeVisible()
  await cardFillsTheSpaceBetweenTheBars(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
})

test('adding a rate is one full-screen card on a phone', async ({ page }) => {
  await page.goto('/rates/new')
  await expect(page.getByRole('heading', { name: 'Keep the rate with its date.' })).toBeVisible()
  await cardFillsTheSpaceBetweenTheBars(page)
})
