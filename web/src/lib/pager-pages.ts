export const MOST_DOTS = 7

export function pageCountOf(items: number, perPage: number): number {
  return Math.max(1, Math.ceil(items / perPage))
}

export function showsDots(pages: number): boolean {
  return pages > 1 && pages <= MOST_DOTS
}

export function pageNearest(scrollLeft: number, pageWidth: number, pages: number): number {
  if (pageWidth <= 0) return 0
  return Math.max(0, Math.min(pages - 1, Math.round(scrollLeft / pageWidth)))
}

export function rangeOnPage(page: number, perPage: number, items: number): { first: number; last: number } {
  const first = page * perPage + 1
  return { first: Math.min(first, items), last: Math.min(items, first + perPage - 1) }
}

export function keyedPage(key: string, page: number, pages: number): number | null {
  if (key === 'ArrowLeft') return Math.max(0, page - 1)
  if (key === 'ArrowRight') return Math.min(pages - 1, page + 1)
  return null
}
