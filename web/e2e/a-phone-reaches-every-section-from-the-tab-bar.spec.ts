import { expect, test, type Locator, type Page } from '@playwright/test'

import { EUR_TO_PLN, holdInTheBrowser, plantWorksheet, PLN_TO_USD } from './worksheet'

const PHONE = { width: 390, height: 844 }
const TABLET = { width: 768, height: 1024 }
const LAPTOP = { width: 1440, height: 900 }
const THUMB_PX = 44
const PILL_INSET_PX = 3
const BAR_EDGE_PX = 1

const tabBarOn = (page: Page) => page.getByRole('navigation', { name: 'Sections' })

async function pressAndHold(page: Page, control: Locator) {
  await control.hover()
  await page.mouse.down()
}

test.describe('a phone', () => {
  test.use({ viewport: PHONE })

  test('the tab bar marks the section of the current route', async ({ page }) => {
    for (const [route, section] of [
      ['/', 'Convert'],
      ['/rates', 'Rates'],
      ['/rates/new', 'Rates'],
      ['/how-it-works', 'How it works'],
    ] as const) {
      await page.goto(route)
      await expect(tabBarOn(page).locator('[aria-current="page"]')).toHaveText(section)
    }
  })

  test('every tab label is 12px', async ({ page }) => {
    await page.goto('/')
    for (const tab of await tabBarOn(page).getByRole('link').all()) {
      await expect(tab).toHaveCSS('font-size', '12px')
    }
  })

  for (const [preference, pressedScale] of [['no-preference', '1.06'], ['reduce', 'none']] as const) {
    test(`a pressed tab scales only with motion allowed, motion ${preference}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: preference })
      await page.goto('/')
      const rates = tabBarOn(page).getByRole('link', { name: 'Rates' })
      await pressAndHold(page, rates)
      await expect(rates).toHaveCSS('scale', pressedScale)
    })
  }

  test('no tab is current on sign-in', async ({ page }) => {
    await page.goto('/sign-in')
    await expect(tabBarOn(page)).toBeVisible()
    await expect(tabBarOn(page).locator('[aria-current="page"]')).toHaveCount(0)
  })

  test('every tab answers to a thumb', async ({ page }) => {
    await page.goto('/')
    for (const tab of await tabBarOn(page).getByRole('link').all()) {
      const box = await tab.boundingBox()
      expect(box?.height).toBeGreaterThanOrEqual(THUMB_PX)
      expect(box?.width).toBeGreaterThanOrEqual(THUMB_PX)
    }
  })

  test('the active pill stays 3px inside the bar on the first and last tab', async ({ page }) => {
    for (const [route, index] of [['/', 0], ['/how-it-works', 2]] as const) {
      await page.goto(route)
      const bar = await tabBarOn(page).boundingBox()
      const pill = await tabBarOn(page).getByRole('link').nth(index).boundingBox()
      const insideTheEdge = index === 0 ? pill!.x - bar!.x : bar!.x + bar!.width - (pill!.x + pill!.width)
      expect(insideTheEdge).toBeCloseTo(PILL_INSET_PX + BAR_EDGE_PX, 0)
      expect(pill!.y - bar!.y).toBeCloseTo(PILL_INSET_PX + BAR_EDGE_PX, 0)
      expect(bar!.y + bar!.height - (pill!.y + pill!.height)).toBeCloseTo(PILL_INSET_PX + BAR_EDGE_PX, 0)
    }
  })

  test('the tab bar has a visible glass surface', async ({ page }) => {
    await page.goto('/')
    const surface = await tabBarOn(page).evaluate((bar) => {
      const style = getComputedStyle(bar)
      return { fill: style.backgroundColor, blur: style.backdropFilter, shadow: style.boxShadow }
    })
    expect(surface.fill).not.toBe('rgba(0, 0, 0, 0)')
    expect(surface.blur).toContain('blur')
    expect(surface.shadow).not.toBe('none')
  })

  test('the tab bar is a floating island smaller than the header', async ({ page }) => {
    await page.goto('/how-it-works')
    const header = await page.getByRole('banner').boundingBox()
    const bar = await tabBarOn(page).boundingBox()
    expect(header!.height).toBe(60)
    expect(bar!.height).toBe(52)
    expect(header!.width - bar!.width).toBeGreaterThanOrEqual(32)
    expect(PHONE.height - (bar!.y + bar!.height)).toBe(16)
  })

  test('the tab bar never covers the footer', async ({ page }) => {
    await page.goto('/how-it-works')
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const footer = await page.getByRole('contentinfo').boundingBox()
    const bar = await tabBarOn(page).boundingBox()
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(bar!.y)
  })

  test('the page reaches under the safe areas', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/)
  })

  test('the tab bar is reachable by keyboard with visible focus', async ({ page }) => {
    await page.goto('/')
    const rates = tabBarOn(page).getByRole('link', { name: 'Rates' })
    await rates.focus()
    await expect(rates).toBeFocused()
    expect(await rates.evaluate((link) => getComputedStyle(link).outlineStyle)).not.toBe('none')
  })

  test('a tab bar answers a tap with the section', async ({ page, request }) => {
    const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
    await holdInTheBrowser(page, worksheetKey)
    await page.goto('/')
    await tabBarOn(page).getByRole('link', { name: 'Rates' }).click()
    await expect(page).toHaveURL(/\/rates$/)
  })
})

for (const [name, viewport] of [['a tablet', TABLET], ['a laptop', LAPTOP]] as const) {
  test(`${name} keeps the header links and shows no tab bar`, async ({ browser }) => {
    const context = await browser.newContext({ viewport })
    const page = await context.newPage()
    await page.goto('/')
    await expect(tabBarOn(page)).toBeHidden()
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    await context.close()
  })
}
