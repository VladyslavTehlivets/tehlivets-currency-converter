import { expect, test, type Page } from '@playwright/test'

import { motionHasSettled, NINE_SCREENS, openTheConverter, visitEachScreen, type ScreenState } from './nine-screens'
import { EUR_TO_PLN, holdInTheBrowser, plantWorksheet, PLN_TO_USD, resultRoute, type PlantedRate } from './worksheet'

const PHONE = { width: 390, height: 844 }
// Safari with its bars leaves about 664px of a 390x844 phone.
const PHONES = [PHONE, { width: 390, height: 664 }, { width: 375, height: 553 }, { width: 360, height: 640 }, { width: 360, height: 780 }]
const THUMB_PX = 44
const LEAST_TEXT_PX = 14

const MANY_RATES: PlantedRate[] = ['USD', 'GBP', 'CHF', 'CZK', 'SEK', 'NOK'].flatMap((code) => [
  { from: code, to: 'PLN', rate: '4.1', ratedAt: '2026-03-02T12:00:00Z' },
  { from: 'PLN', to: code, rate: '0.24', ratedAt: '2026-03-02T12:00:00Z' },
])

async function refuseEveryField(page: Page, number: string, date: string, commit: string) {
  await page.getByRole('textbox', { name: number, exact: true }).fill('x')
  await page.getByLabel('To', { exact: true }).selectOption(await page.getByLabel('From', { exact: true }).inputValue())
  await page.getByLabel(date).fill('')
  await page.getByRole('button', { name: commit }).click()
  await expect(page.locator('main [aria-invalid="true"]')).toHaveCount(3)
}

async function theRatesDoNotAnswer(page: Page) {
  await page.route('**/v1/worksheet/rates', (route) => route.fulfill({ status: 500, body: '{}' }))
  await holdInTheBrowser(page, 'any-key')
  await openTheConverter(page)
  await expect(page.getByText('The worksheet did not answer. Try again.')).toBeVisible()
}

const MORE_SCREENS: ScreenState[] = [
  {
    name: 'converter-with-every-field-refused',
    open: async (page) => {
      await openTheConverter(page)
      await refuseEveryField(page, 'Amount', 'Conversion date', 'Convert amount')
    },
  },
  {
    name: 'converter-without-an-answer',
    open: theRatesDoNotAnswer,
  },
  {
    name: 'converter-without-an-answer-and-every-field-refused',
    open: async (page) => {
      await theRatesDoNotAnswer(page)
      await refuseEveryField(page, 'Amount', 'Conversion date', 'Convert amount')
    },
  },
  {
    name: 'rate-add-with-every-field-refused',
    open: async (page) => {
      await page.goto('/rates/new')
      await refuseEveryField(page, 'Rate', 'Rate date', 'Keep rate')
    },
  },
  {
    name: 'rates-on-several-pages',
    open: async (page, request) => {
      const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD, ...MANY_RATES])
      await holdInTheBrowser(page, worksheetKey)
      await page.goto('/rates')
      await expect(page.getByRole('list', { name: 'Your dated rates' })).toBeVisible()
    },
  },
  {
    name: 'result-with-a-long-amount',
    open: async (page, request) => {
      const { worksheetKey } = await plantWorksheet(request, [EUR_TO_PLN, PLN_TO_USD])
      await holdInTheBrowser(page, worksheetKey)
      await page.goto(resultRoute('123456789.55', 'EUR', 'USD'))
      await expect(page.getByRole('heading', { name: 'Here is how the amount moves.' })).toBeVisible()
    },
  },
  {
    name: 'sign-in',
    open: async (page) => {
      await page.goto('/sign-in')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    },
  },
]

async function howFarThePageScrolls(page: Page) {
  return page.evaluate(() => ({
    scrolled: document.documentElement.scrollHeight,
    visible: window.innerHeight,
    hidden: [document.documentElement, document.body].some((root) => ['hidden', 'clip'].includes(getComputedStyle(root).overflowY)),
  }))
}

async function textSmallerThan(page: Page, least: number) {
  return page.evaluate((limit) => {
    const small: string[] = []
    for (const element of document.body.querySelectorAll('*')) {
      const ownText = Array.from(element.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent?.trim() ?? '')
        .join('')
      if (!ownText) continue
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      const hiddenForEyes = box.width <= 1 || box.height <= 1 || style.display === 'none' || style.visibility === 'hidden'
      if (hiddenForEyes) continue
      const size = parseFloat(style.fontSize)
      if (size < limit) small.push(`${ownText.slice(0, 30)} is ${size}px`)
    }
    return small
  }, least)
}

async function controlsBelowAThumb(page: Page, thumb: number) {
  return page.evaluate((least) => {
    const short: string[] = []
    const half = least / 2 - 1
    for (const control of document.querySelectorAll('button, a[href], input, select, textarea')) {
      const box = control.getBoundingClientRect()
      if (box.width === 0 || box.height === 0 || getComputedStyle(control).visibility === 'hidden') continue
      if (control.closest('[data-slot="pager-track"]') && (box.right < 0 || box.left > window.innerWidth)) continue
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2
      const reaches = [y - half, y + half].every((at) => {
        const hit = document.elementFromPoint(x, Math.min(Math.max(at, 1), window.innerHeight - 1))
        return hit !== null && (hit === control || control.contains(hit))
      })
      const name = control.getAttribute('aria-label') ?? control.textContent?.trim().slice(0, 30) ?? control.tagName
      if (!reaches && box.height < least) short.push(`${name} is ${box.height}px tall`)
    }
    return short
  }, thumb)
}

test.use({ viewport: PHONE })

async function actionsBehindTheDock(page: Page) {
  return page.evaluate(() => {
    const dock = document.querySelector('nav[aria-label="Sections"]')!.getBoundingClientRect()
    return Array.from(document.querySelectorAll('main button, main a[href], main input, main select')).flatMap((control) => {
      const box = control.getBoundingClientRect()
      const name = control.getAttribute('aria-label') ?? control.textContent?.trim().slice(0, 30) ?? control.tagName
      return box.width > 1 && box.height > 1 && box.bottom > dock.top ? [`${name} is behind the dock`] : []
    })
  })
}

for (const phone of PHONES) {
  test(`every phone screen fits one ${phone.width}x${phone.height} viewport with overflow visible`, async ({ browser, request }) => {
    const spills: string[] = []
    await visitEachScreen(
      browser,
      request,
      { viewport: phone },
      async (page, screen) => {
        await motionHasSettled(page)
        const height = await howFarThePageScrolls(page)
        if (height.scrolled > height.visible) spills.push(`${screen.name} is ${height.scrolled}px tall in ${height.visible}px`)
        for (const spill of await actionsBehindTheDock(page)) spills.push(`${screen.name}: ${spill}`)
        if (height.hidden) spills.push(`${screen.name} hides its overflow`)
      },
      [...NINE_SCREENS, ...MORE_SCREENS],
    )
    expect(spills).toEqual([])
  })
}

test('no phone screen has text under 14px or a control under 44px', async ({ browser, request }) => {
  const failures: string[] = []
  await visitEachScreen(
    browser,
    request,
    { viewport: PHONE },
    async (page, screen) => {
      await motionHasSettled(page)
      for (const small of await textSmallerThan(page, LEAST_TEXT_PX)) failures.push(`${screen.name}: ${small}`)
      for (const short of await controlsBelowAThumb(page, THUMB_PX)) failures.push(`${screen.name}: ${short}`)
    },
    [...NINE_SCREENS, ...MORE_SCREENS],
  )
  expect(failures).toEqual([])
})

for (const [language, labels] of [
  ['Polish', ['Przelicz', 'Kursy', 'Jak to działa']],
  ['Ukrainian', ['Конвертувати', 'Курси', 'Як це працює']],
] as const) {
  test(`a ${language} tab label never clips in the dock`, async ({ page }) => {
    for (const route of ['/', '/rates', '/how-it-works']) {
      await page.goto(route)
      await page.evaluate((words) => {
        const bar = document.querySelector('nav[aria-label="Sections"]')!
        bar.querySelectorAll<HTMLElement>('a[data-i]').forEach((tab, at) => {
          tab.lastChild!.textContent = words[at]!
        })
        bar.querySelectorAll<HTMLElement>('[data-slot="phone-tab-tint"] > span').forEach((tab, at) => {
          tab.lastChild!.textContent = words[at]!
        })
      }, labels)
      const clipped = await page.evaluate(() => {
        const bar = document.querySelector('nav[aria-label="Sections"]')!.getBoundingClientRect()
        return Array.from(document.querySelectorAll<HTMLElement>('nav[aria-label="Sections"] a[data-i]')).flatMap((tab) => {
          const link = tab.getBoundingClientRect()
          const words = tab.querySelector<HTMLElement>('[data-slot="tab-label"]')
          const wordsBox = words?.getBoundingClientRect()
          const spills = tab.scrollWidth > tab.clientWidth || link.left < bar.left || link.right > bar.right
          const wordsSpill = wordsBox ? wordsBox.width > 1 && (wordsBox.right > link.right + 1 || wordsBox.left < link.left - 1) : false
          return spills || wordsSpill ? [tab.textContent ?? ''] : []
        })
      })
      expect(clipped, `${language} on ${route}`).toEqual([])
    }
  })
}
