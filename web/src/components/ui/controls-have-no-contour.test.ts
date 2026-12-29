import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'
import { Button, buttonVariants } from '@/components/ui/button'
import { ChoiceChip } from '@/components/ui/choice-chip'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { fieldSurface } from '@/components/ui/field-surface'
import { FormField } from '@/components/form-field'
import { NestedCtaButton, nestedCtaVariants } from '@/components/ui/nested-cta'
import { CONTROL_STEPS } from '@/components/ui/control-scale'
import { openingTagsOf } from './jsx-tags'

const SRC = join(import.meta.dirname, '..', '..')
const read = (...path: string[]) => readFileSync(join(SRC, ...path), 'utf8')
const GLOBALS = read('app', 'globals.css')

// The one bordered control: the Google sign-in door keeps its brand edge (ADR 0008).
const EXCEPTION = join('components', 'ui', 'provider-door.tsx')

const NO_EDGE = /^(border-0|border-none|outline-none|outline-hidden|ring-0)$/

// A token draws a contour when it is a border, outline, ring or divide utility, or a zero-blur spread
// shadow. Two kinds of prefix make it lawful: forced-colors (the browser drops every fill there) and
// focus (the keyboard ring stays).
function isContour(token: string): boolean {
  const parts = token.split(':')
  const prefixes = parts.slice(0, -1)
  const base = (parts.at(-1) ?? '').replace(/^!/, '')
  if (prefixes.includes('forced-colors')) return false
  if (prefixes.some((prefix) => prefix === 'focus' || prefix === 'focus-visible' || prefix === 'focus-within')) return false
  if (NO_EDGE.test(base)) return false
  return (
    /^-?(border|outline|ring|divide)(-|$)/.test(base) ||
    /^(inset-)?shadow-\[[^\]]*\b0_0_0_\d/.test(base)
  )
}

const tokensOf = (classes: string) => classes.split(/\s+/).filter(Boolean)
const contoursIn = (classes: string) => tokensOf(classes).filter(isContour)
const markupClasses = (html: string) => [...html.matchAll(/class="([^"]*)"/g)].map((found) => found[1] ?? '').join(' ')
const stringsIn = (text: string) => [...text.matchAll(/'([^']*)'|"([^"]*)"|`([^`]*)`/g)].map((found) => found[1] ?? found[2] ?? found[3] ?? '').join(' ')

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : []
  })
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
  const linear = (channel: number) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!)
}
const contrast = (one: string, other: string) => {
  const [hi, lo] = [luminance(one), luminance(other)].sort((a, b) => b - a)
  return (hi! + 0.05) / (lo! + 0.05)
}
const token = (name: string) => GLOBALS.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`))?.[1] ?? ''
const over = (white: number, hex: string) => {
  const mixed = [1, 3, 5].map((at) => Math.round(255 * white + parseInt(hex.slice(at, at + 2), 16) * (1 - white)).toString(16).padStart(2, '0'))
  return `#${mixed.join('')}`
}

// A field selector is [data-slot='input'], [data-slot='native-select'] or a bare input, select or textarea.
// Its edge (border, outline, ring or zero-blur spread shadow) is lawful only inside a forced-colors media
// block, or on the keyboard-focus state. Parsed, so an edge written anywhere else in the file is found.
const FIELD_SELECTOR = /\[data-slot=['"]?(input|native-select)['"]?\]|(^|[\s>+~,(])(input|select|textarea)(?![\w-])/
const EDGE_PROPERTY = /^(border|outline)(-|$)|^box-shadow$/
function fieldEdgesOutsideForcedColors(css: string): string[] {
  const found: string[] = []
  postcss.parse(css).walkDecls((decl) => {
    const rule = decl.parent
    if (rule?.type !== 'rule') return
    const lawful = (at: postcss.Container | postcss.Document | undefined): boolean =>
      at?.type === 'atrule' && /forced-colors/.test((at as postcss.AtRule).params) ? true : at?.parent ? lawful(at.parent) : false
    if (lawful(rule)) return
    if (!EDGE_PROPERTY.test(decl.prop)) return
    if (decl.prop === 'box-shadow' && !/\b0\s+0\s+0\s+\d/.test(decl.value)) return
    const selectors = (rule as postcss.Rule).selectors.filter(
      (selector) => FIELD_SELECTOR.test(selector) && !/:focus(-visible|-within)?\b/.test(selector),
    )
    for (const selector of selectors) found.push(`${selector} { ${decl.prop}: ${decl.value} }`)
  })
  return found
}

describe('the contour detector', () => {
  it('flags every way of drawing an edge, in any state', () => {
    for (const bad of [
      'border', 'border-2', 'border-rule', 'border-transparent', 'border-[#aaa]', 'border-t', 'md:border-b', 'hover:border-primary',
      'aria-pressed:border-primary', 'aria-[current=page]:border', 'outline', 'outline-2', 'outline-primary', 'ring', 'ring-1', 'ring-primary/30',
      'data-[x=y]:ring-2', 'divide-x', 'divide-rule', 'shadow-[0_0_0_1px_red]', 'shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgb(0_0_0/0.2)]', '!border',
    ]) {
      expect(isContour(bad), bad).toBe(true)
    }
  })

  it('lets through the keyboard ring, the forced-colors fallback and ordinary fills and lifts', () => {
    for (const fine of [
      'focus-visible:ring-2', 'focus-visible:outline-offset-[-6px]', 'forced-colors:border', 'forced-colors:border-[ButtonText]',
      'forced-colors:aria-pressed:border-[Highlight]', 'bg-primary', 'bg-primary-container', 'shadow-cta-quiet', 'shadow-[0_2px_6px_#0001]',
      'border-0', 'outline-none', 'rounded-full', 'font-semibold',
    ]) {
      expect(isContour(fine), fine).toBe(false)
    }
  })

  it('sees a contour a caller passes through className', () => {
    const html = renderToStaticMarkup(createElement(Button, { className: 'border border-rule ring-1' }, 'x'))
    expect(contoursIn(markupClasses(html))).toEqual(['border', 'border-rule', 'ring-1'])
  })
})

describe('buttons have no contour', () => {
  for (const variant of ['secondary', 'muted'] as const) {
    it(`draws no border, outline or ring on the ${variant} button at any size or shape`, () => {
      for (const size of CONTROL_STEPS) {
        for (const shape of ['text', 'flush', 'icon'] as const) {
          const html = renderToStaticMarkup(createElement(Button, { variant, size, shape: shape as 'text' }, 'x'))
          expect(contoursIn(markupClasses(html)), `${variant} ${size} ${shape}`).toEqual([])
        }
      }
    })
  }

  for (const tone of ['primary', 'secondary'] as const) {
    it(`draws no contour on the ${tone} call to action`, () => {
      expect(contoursIn(nestedCtaVariants({ tone }))).toEqual([])
      expect(contoursIn(markupClasses(renderToStaticMarkup(createElement(NestedCtaButton, { tone }, 'x'))))).toEqual([])
    })
  }

  it('keeps a forced-colors edge on buttons, chips and calls to action', () => {
    expect(buttonVariants({})).toContain('forced-colors:border-[ButtonText]')
    expect(nestedCtaVariants({})).toContain('forced-colors:border-[ButtonText]')
    expect(markupClasses(renderToStaticMarkup(createElement(ChoiceChip, { chosen: false }, 'x')))).toContain('forced-colors:border-[ButtonText]')
  })

  it('keeps the global keyboard focus ring', () => {
    expect(GLOBALS).toMatch(/:focus-visible\s*\{\s*outline:\s*3px solid/)
  })

  it('has no ring-shaped shadow token', () => {
    const tokens = [...GLOBALS.matchAll(/--shadow-[a-z-]+:\s*([^;]+);/g)].map((found) => found[1] ?? '')
    expect(tokens.length).toBeGreaterThan(5)
    expect(tokens.filter((value) => /(^|,)\s*(inset\s+)?0 0 0 \d/.test(value))).toEqual([])
  })
})

describe('chips and tabs have no contour and show the selected state without hue alone', () => {
  const chip = (chosen: boolean, className?: string) => renderToStaticMarkup(createElement(ChoiceChip, { chosen, className }, 'USD'))

  it('draws no contour on a chip in either state', () => {
    expect(contoursIn(markupClasses(chip(true)))).toEqual([])
    expect(contoursIn(markupClasses(chip(false)))).toEqual([])
  })

  it('tells a chosen chip from a resting one by fill, weight and a check mark', () => {
    const on = markupClasses(chip(true))
    const off = markupClasses(chip(false))
    expect(on).toContain('bg-primary')
    expect(off).toContain('bg-quiet-fill')
    expect(on).not.toContain('bg-quiet-fill')
    expect(on).toContain('font-semibold')
    expect(off).toContain('font-medium')
    expect(on).not.toContain('font-medium')
    expect(chip(true)).toContain('data-slot="chip-check"')
    expect(chip(false)).not.toContain('chip-check')
    expect(chip(true)).toContain('aria-pressed="true"')
  })

  it('lifts the resting chip, because its fill is too close to the page for a fill alone', () => {
    const surface = token('surface')
    const resting = over(0.6, surface)
    expect(contrast(resting, surface)).toBeLessThan(1.3)
    expect(markupClasses(chip(false))).toContain('shadow-cta-quiet')
  })

  it('keeps the chosen fill and its text readable and far from the resting fill', () => {
    expect(contrast(token('primary'), token('on-primary'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(token('primary'), over(0.6, token('surface')))).toBeGreaterThanOrEqual(3)
    expect(contrast(token('primary-container'), token('on-primary-container'))).toBeGreaterThanOrEqual(4.5)
  })

  it('draws the dock with no border and its lens with no ring, a heavier label and a fill', () => {
    const dock = read('components', 'shell', 'phone-tab-bar.tsx')
    expect(contoursIn(stringsIn(dock))).toEqual([])
    expect(dock).toContain('bg-primary-container')
    expect(dock).toMatch(/'font-medium'/)
    expect(dock).toMatch(/'text-on-surface/)
    expect(dock).toMatch(/'font-semibold text-on-primary-container'/)
    expect(dock).toContain('forced-colors:border-[CanvasText]')
  })

  it('draws the current link of the desktop header heavier than the rest', () => {
    const header = read('components', 'shell', 'site-header.tsx')
    expect(header).toContain("'font-medium whitespace-nowrap aria-[current=page]:font-semibold")
  })

  it('keeps the forced-colors edge on the current tab and the chosen chip', () => {
    expect(GLOBALS).toMatch(/@media \(forced-colors: active\)\s*\{[^}]*\[aria-current='page'\]\[data-tab\][^}]*Highlight/)
  })
})

describe('no screen puts a contour back on a control', () => {
  const CONTROLS = ['Button', 'ChoiceChip', 'NestedCtaButton', 'NestedCtaLink', 'Link', 'button', 'Input', 'NativeSelect', 'input', 'select', 'textarea']
  const CONTROL_FILES = [
    'components/ui/button.tsx', 'components/ui/choice-chip.tsx', 'components/ui/nested-cta.tsx',
    'components/shell/phone-tab-bar.tsx', 'components/shell/site-header.tsx',
    'components/ui/field-surface.ts', 'components/ui/input.tsx', 'components/ui/native-select.tsx',
  ]

  it('finds no edge in a Button, chip, call to action or link className outside the sign-in door', () => {
    const found: string[] = []
    let tags = 0
    for (const path of sourceFiles(SRC)) {
      const name = path.slice(SRC.length + 1)
      if (name === EXCEPTION) continue
      const source = readFileSync(path, 'utf8')
      for (const control of CONTROLS) {
        for (const { tag } of openingTagsOf(source, control)) {
          tags += 1
          const edges = contoursIn(stringsIn(tag))
          if (edges.length > 0) found.push(`${name} <${control}>: ${edges.join(' ')}`)
        }
      }
    }
    expect(tags).toBeGreaterThan(15)
    expect(found).toEqual([])
  })

  it('finds no edge anywhere in the control primitives, the dock or the header', () => {
    const found = CONTROL_FILES.flatMap((name) =>
      contoursIn(stringsIn(read(...name.split('/')))).map((edge) => `${name}: ${edge}`),
    )
    expect(found).toEqual([])
  })

  it('keeps the provider door as the one bordered button', () => {
    expect(contoursIn(stringsIn(read('components', 'ui', 'provider-door.tsx'))).length).toBeGreaterThan(0)
  })
})

describe('text fields have no contour and show state by fill, icon and text', () => {
  const FILL = token('input-fill')
  const ERROR_FILL = token('input-error-fill')
  const surface = '#faf9f5'
  const html = (element: React.ReactElement) => markupClasses(renderToStaticMarkup(element))

  it('draws no border, outline or ring on an input, a select or the shared field surface', () => {
    expect(contoursIn(fieldSurface)).toEqual([])
    expect(contoursIn(html(createElement(Input, {})))).toEqual([])
    expect(contoursIn(html(createElement(NativeSelect, {}, createElement('option', {}, 'USD'))))).toEqual([])
  })

  it('sees an edge a caller passes to an input through className', () => {
    expect(contoursIn(html(createElement(Input, { className: 'border border-rule' })))).toEqual(['border', 'border-rule'])
  })

  it('fills a field with a tone that differs from its surface by at least 1.3:1', () => {
    expect(contrast(FILL, surface)).toBeGreaterThanOrEqual(1.3)
    expect(contrast(ERROR_FILL, surface)).toBeGreaterThanOrEqual(1.3)
    expect(fieldSurface).toContain('bg-input-fill')
  })

  it('keeps text, placeholder and the error message readable on both fills', () => {
    for (const fill of [FILL, ERROR_FILL]) {
      expect(contrast(token('on-surface'), fill)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(token('on-surface-variant'), fill)).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast(token('error'), ERROR_FILL)).toBeGreaterThanOrEqual(4.5)
  })

  it('shows an error by tonal fill plus an icon plus text, not by a red edge', () => {
    expect(fieldSurface).toContain('aria-invalid:bg-input-error-fill')
    const form = renderToStaticMarkup(createElement(FormField, { fieldId: 'a', label: 'A', error: 'Enter a number', children: createElement('input') }))
    expect(form).toContain('data-slot="error-icon"')
    expect(form).toContain('Enter a number')
  })

  it('finds a field edge written anywhere outside the forced-colors block', () => {
    for (const bad of [
      `[data-slot="input"]{border:1px solid red}`,
      `@layer base{[data-slot='native-select']{outline:1px solid red}}`,
      `@media (min-width:1px){input{box-shadow:0 0 0 1px red}}`,
      `form textarea, p{border-color:red}`,
    ]) {
      expect(fieldEdgesOutsideForcedColors(`${GLOBALS}\n${bad}`), bad).not.toEqual([])
    }
    expect(fieldEdgesOutsideForcedColors(`@media (forced-colors: active){input{border:1px solid ButtonText}}`)).toEqual([])
    expect(fieldEdgesOutsideForcedColors(`input:focus-visible{outline:2px solid red}`)).toEqual([])
  })

  it('keeps the focus ring and draws an edge only under forced-colors', () => {
    expect(fieldSurface).toContain('focus-visible:outline-2')
    expect(GLOBALS).toMatch(/@media \(forced-colors: active\)\s*\{[^@]*\[data-slot='input'\][^@]*border:\s*1px solid ButtonText/)
    expect(fieldEdgesOutsideForcedColors(GLOBALS)).toEqual([])
  })
})
