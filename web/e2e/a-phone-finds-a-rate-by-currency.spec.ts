import { expect, test } from '@playwright/test'

import { EUR_TO_PLN, holdInTheBrowser, plantWorksheet, PLN_TO_USD } from './worksheet'

test.use({ viewport: { width: 390, height: 844 } })

test('a phone shows each rate as a card with its own remove action', async ({ page, request }) => {
  const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
  await holdInTheBrowser(page, worksheetKey)
  await page.goto('/rates')
  const feed = page.getByRole('list', { name: 'Your dated rates' })
  await expect(feed.getByRole('listitem')).toHaveCount(2)
  await expect(feed.getByRole('button', { name: /^Remove EUR → PLN/ })).toBeVisible()
  await expect(page.getByRole('table')).toBeHidden()
})

test('a currency chip narrows the rates to that currency', async ({ page, request }) => {
  const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
  await holdInTheBrowser(page, worksheetKey)
  await page.goto('/rates')
  const feed = page.getByRole('list', { name: 'Your dated rates' })
  await page.getByRole('button', { name: 'USD', exact: true }).click()
  await expect(feed.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('status').filter({ hasText: 'rates name USD' })).toHaveText('1 of 2 rates name USD')
  await page.getByRole('button', { name: 'USD', exact: true }).click()
  await expect(feed.getByRole('listitem')).toHaveCount(2)
})

test('rates in one direction offer no chips', async ({ page, request }) => {
  const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN])
  await holdInTheBrowser(page, worksheetKey)
  await page.goto('/rates')
  await expect(page.getByRole('list', { name: 'Your dated rates' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Show rates that name' })).toHaveCount(0)
})

for (const [preference, pressedScale] of [['no-preference', '0.97'], ['reduce', 'none']] as const) {
  test(`a pressed chip scales only with motion allowed, motion ${preference}`, async ({ page, request }) => {
    const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
    await holdInTheBrowser(page, worksheetKey)
    await page.emulateMedia({ reducedMotion: preference })
    await page.goto('/rates')
    const chip = page.getByRole('button', { name: 'USD', exact: true })
    await chip.hover()
    await page.mouse.down()
    await expect(chip).toHaveCSS('scale', pressedScale)
  })
}

test('the chip row does not clip the focus ring of a chip', async ({ page, request }) => {
  const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
  await holdInTheBrowser(page, worksheetKey)
  await page.goto('/rates')
  const row = page.getByRole('group', { name: 'Show rates that name' })
  const chip = row.getByRole('button', { name: 'All' })
  await chip.focus()
  const ringReach = await chip.evaluate((button) => {
    const style = getComputedStyle(button)
    return parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)
  })
  const rowBox = (await row.boundingBox())!
  const chipBox = (await chip.boundingBox())!
  expect(ringReach).toBeGreaterThan(0)
  expect(chipBox.x - rowBox.x).toBeGreaterThanOrEqual(ringReach)
  expect(chipBox.y - rowBox.y).toBeGreaterThanOrEqual(ringReach)
  expect(rowBox.y + rowBox.height - (chipBox.y + chipBox.height)).toBeGreaterThanOrEqual(ringReach)
})
