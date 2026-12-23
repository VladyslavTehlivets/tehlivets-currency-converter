import { expect, test, type Page } from '@playwright/test'

const PHONE = { width: 390, height: 844 }
const PULL_AWAY_PX = 120
const REST_BEFORE_LETTING_GO_MS = 250

const lensOn = (page: Page) => page.locator('[data-slot="phone-tab-lens"]')
const tabs = (page: Page) => page.locator('[data-slot="phone-tab-row"] a')

async function tintsOf(page: Page) {
  return page
    .locator('[data-slot="phone-tab-tint"] > span')
    .evaluateAll((cells) => cells.map((cell) => Math.round(Number(getComputedStyle(cell).opacity) * 100) / 100))
    .catch(() => [] as number[])
}

async function centreOf(page: Page, index: number) {
  const box = (await tabs(page).nth(index).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test.use({ viewport: PHONE })

test('the lens rests under the open section and its accent copy is the only one shown', async ({ page }) => {
  await page.goto('/how-it-works')
  await expect(lensOn(page)).toHaveCSS('opacity', '1')
  await expect.poll(() => tintsOf(page)).toEqual([0, 0, 1])
  const lens = (await lensOn(page).boundingBox())!
  const tab = (await tabs(page).nth(2).boundingBox())!
  expect(Math.abs(lens.x - tab.x)).toBeLessThan(1)
})

test('a drag carries the lens to the nearest tab and opens it once', async ({ page }) => {
  await page.goto('/how-it-works')
  const from = await centreOf(page, 2)
  const to = await centreOf(page, 1)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move((from.x + to.x) / 2, from.y, { steps: 6 })
  await expect.poll(async () => (await tintsOf(page)).filter((tint) => tint > 0).length).toBe(2)
  await page.mouse.move(to.x, to.y, { steps: 6 })
  await page.waitForTimeout(REST_BEFORE_LETTING_GO_MS)
  await page.mouse.up()
  await expect(page).toHaveURL(/\/rates$/)
  await expect.poll(() => tintsOf(page)).toEqual([0, 1, 0])
})

test('arrow keys start from the focused tab, not from the open page', async ({ page }) => {
  await page.goto('/how-it-works')
  await tabs(page).nth(0).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/\/rates$/)
  await expect.poll(() => tintsOf(page)).toEqual([0, 1, 0])
})

test('a page of no tab shows no lens and no accent copy, and a press on a tab brings them together', async ({ page }) => {
  await page.goto('/sign-in')
  await expect(lensOn(page)).toHaveCSS('opacity', '0')
  expect(await tintsOf(page)).toEqual([0, 0, 0])
  const at = await centreOf(page, 1)
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await expect(lensOn(page)).toHaveCSS('opacity', '1')
  await expect.poll(() => tintsOf(page)).toEqual([0, 1, 0])
  await page.mouse.move(at.x, at.y - PULL_AWAY_PX, { steps: 4 })
  await expect(lensOn(page)).toHaveCSS('opacity', '0')
  expect(await tintsOf(page)).toEqual([0, 0, 0])
  await page.mouse.move(at.x, at.y, { steps: 4 })
  await expect(lensOn(page)).toHaveCSS('opacity', '1')
  await expect.poll(() => tintsOf(page)).toEqual([0, 1, 0])
  await page.mouse.move(at.x, at.y - PULL_AWAY_PX, { steps: 4 })
  await page.mouse.up()
  await expect(page).toHaveURL(/\/sign-in$/)
})

test('a pull away from the bar sends the lens home and opens nothing', async ({ page }) => {
  await page.goto('/how-it-works')
  const at = await centreOf(page, 0)
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await page.mouse.move(at.x, at.y - PULL_AWAY_PX, { steps: 4 })
  await expect.poll(() => tintsOf(page)).toEqual([0, 0, 1])
  await page.mouse.up()
  await expect(page).toHaveURL(/\/how-it-works$/)
})

test('a modified or middle click does not move the lens', async ({ page }) => {
  await page.goto('/how-it-works')
  const at = await centreOf(page, 0)
  await page.keyboard.down('Control')
  await page.mouse.click(at.x, at.y)
  await page.keyboard.up('Control')
  await page.mouse.click(at.x, at.y, { button: 'middle' })
  await expect(page).toHaveURL(/\/how-it-works$/)
  expect(await tintsOf(page)).toEqual([0, 0, 1])
})

test('with reduced motion the lens moves at once with no lift', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/how-it-works')
  const at = await centreOf(page, 0)
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await expect(lensOn(page)).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await page.mouse.up()
})
