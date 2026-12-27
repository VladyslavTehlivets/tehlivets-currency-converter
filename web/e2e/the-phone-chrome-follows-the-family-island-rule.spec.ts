import { expect, test } from '@playwright/test'

const PHONES = [
  { width: 360, height: 780, header: 328, island: 296 },
  { width: 390, height: 844, header: 358, island: 326 },
]
const THUMB_PX = 44

for (const phone of PHONES) {
  test.describe(`a ${phone.width}px phone`, () => {
    test.use({ viewport: { width: phone.width, height: phone.height } })

    test('the header is a 60px pill and the island is a 52px pill 32px narrower', async ({ page }) => {
      await page.goto('/')
      const header = page.locator('header').first()
      const island = page.getByRole('navigation', { name: 'Sections' })
      const headerBox = (await header.boundingBox())!
      const islandBox = (await island.boundingBox())!

      expect(headerBox.height).toBe(60)
      expect(islandBox.height).toBe(52)
      expect(headerBox.width).toBe(phone.header)
      expect(islandBox.width).toBe(phone.island)
      expect(headerBox.width - islandBox.width).toBeGreaterThanOrEqual(32)
      expect(islandBox.x).toBe(32)
      expect(phone.width - islandBox.x - islandBox.width).toBe(32)
      expect(phone.height - islandBox.y - islandBox.height).toBe(16)
      for (const glass of [header, island]) {
        await expect(glass).toHaveCSS('border-radius', '9999px')
        await expect(glass).toHaveCSS('backdrop-filter', 'blur(24px)')
      }
    })

    test('every tab is at least 44px', async ({ page }) => {
      await page.goto('/')
      for (const tab of await page.getByRole('navigation', { name: 'Sections' }).getByRole('link').all()) {
        const box = (await tab.boundingBox())!
        expect(box.width).toBeGreaterThanOrEqual(THUMB_PX)
        expect(box.height).toBeGreaterThanOrEqual(THUMB_PX)
      }
    })
  })
}
