import { Eyebrow } from '@/components/eyebrow'

export function PageHead({
  title,
  lede,
  action,
  insideCardOnPhone = false,
}: {
  title: string
  lede: string
  action?: React.ReactNode
  insideCardOnPhone?: boolean
}) {
  return (
    <header
      className={`mt-3 mb-7 flex flex-col items-start gap-5.5 md:mb-9.5 md:flex-row md:items-end md:justify-between ${insideCardOnPhone ? 'max-md:hidden' : ''}`}
    >
      <div>
        <div className="max-md:hidden">
          <Eyebrow>Follow the amount. Understand the rate.</Eyebrow>
        </div>
        <h1 className="max-w-[24ch] text-page-title">{title}</h1>
        <p className="mt-3.5">{lede}</p>
      </div>
      {action}
    </header>
  )
}

export function CardHeadOnPhone({ title, lede }: { title: string; lede: string }) {
  return (
    <div className="mb-5 md:hidden">
      <h1 className="text-headline-lg">{title}</h1>
      <p className="mt-2">{lede}</p>
    </div>
  )
}
