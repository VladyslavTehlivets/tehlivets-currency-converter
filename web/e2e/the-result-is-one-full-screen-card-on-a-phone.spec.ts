import { expect, test, type Page } from '@playwright/test'

import { EUR_TO_PLN, holdInTheBrowser, plantWorksheet, PLN_TO_USD, resultRoute } from './worksheet'

test.use({ viewport: { width: 390, height: 844 } })

async function cardFillsTheSpaceBetweenTheBars(page: Page) {
  const header = await page.getByRole('banner').boundingBox()
  const bar = await page.getByRole('navigation', { name: 'Sections' }).boundingBox()
  const card = await page.getByRole('main').locator('> div, > section').first().boundingBox()
  expect(card!.height).toBeGreaterThanOrEqual(bar!.y - (header!.y + header!.height) - 90)
}

test('the receipt fills the phone screen between the header and the tab bar', async ({ page, request }) => {
  const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
  await holdInTheBrowser(page, worksheetKey)
  await page.goto(resultRoute('100', 'EUR', 'USD'))
  await expect(page.getByRole('heading', { name: 'Here is how the amount moves.' })).toBeVisible()
  await cardFillsTheSpaceBetweenTheBars(page)
})

test('adding a rate is one full-screen card on a phone', async ({ page }) => {
  await page.goto('/rates/new')
  await expect(page.getByRole('heading', { name: 'Keep the rate with its date.' })).toBeVisible()
  await cardFillsTheSpaceBetweenTheBars(page)
})
