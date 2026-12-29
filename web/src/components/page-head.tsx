import { Eyebrow } from '@/components/eyebrow'

export function PageHead({
  title,
  lede,
  action,
  insideCardOnPhone = false,
  quietOnPhone = false,
}: {
  title: string
  lede: string
  action?: React.ReactNode
  insideCardOnPhone?: boolean
  quietOnPhone?: boolean
}) {
  return (
    <header
      className={`mt-3 max-md:mt-1 tiny:mt-0 mb-7 max-md:mb-(--stack-gap) flex flex-col items-start gap-5.5 md:mb-9.5 md:flex-row md:items-end md:justify-between ${insideCardOnPhone ? 'max-md:hidden' : ''} ${quietOnPhone ? 'max-md:sr-only' : ''}`}
    >
      <div>
        <div className="short:hidden">
          <Eyebrow>
            <span className="max-md:hidden">Follow the amount. Understand the rate.</span>
            <span className="md:hidden">Follow the amount</span>
          </Eyebrow>
        </div>
        <h1 className="max-w-[24ch] text-page-title">{title}</h1>
        <p className="mt-3.5 max-md:hidden">{lede}</p>
      </div>
      <div className="max-md:hidden">{action}</div>
    </header>
  )
}

export function CardHeadOnPhone({ title, lede, keepLede = false, quietOnPhone = false }: { title: string; lede: string; keepLede?: boolean; quietOnPhone?: boolean }) {
  return (
    <div className={`mb-4 short:mb-2 md:hidden ${quietOnPhone ? 'max-md:sr-only' : ''}`}>
      <h1 className="text-headline-lg">{title}</h1>
      <p className={`mt-2 ${keepLede ? '' : 'max-md:hidden'}`}>{lede}</p>
    </div>
  )
}
