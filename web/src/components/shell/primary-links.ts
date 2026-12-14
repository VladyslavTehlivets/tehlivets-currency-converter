import { CONVERT_ROUTE, METHOD_ROUTE, RATES_ROUTE } from '@/lib/routes'

export const PRIMARY_LINKS = [
  { href: CONVERT_ROUTE, label: 'Convert', mark: 'convert' },
  { href: RATES_ROUTE, label: 'Rates', mark: 'rates' },
  { href: METHOD_ROUTE, label: 'How it works', mark: 'method' },
] as const

export type SectionMark = (typeof PRIMARY_LINKS)[number]['mark']
