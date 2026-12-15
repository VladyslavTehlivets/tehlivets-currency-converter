import { CONVERT_ROUTE, METHOD_ROUTE, RATE_ADD_ROUTE, RATES_ROUTE, RESULT_ROUTE } from '@/lib/routes'

const SECTION_OF_ROUTE: Record<string, string> = {
  [CONVERT_ROUTE]: CONVERT_ROUTE,
  [RESULT_ROUTE]: CONVERT_ROUTE,
  [RATES_ROUTE]: RATES_ROUTE,
  [RATE_ADD_ROUTE]: RATES_ROUTE,
  [METHOD_ROUTE]: METHOD_ROUTE,
}

function withoutTrailingSlash(path: string): string {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
}

export function sectionRouteOf(path: string): string | undefined {
  return SECTION_OF_ROUTE[withoutTrailingSlash(path)]
}
