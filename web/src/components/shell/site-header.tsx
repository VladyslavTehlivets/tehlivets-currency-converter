'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'
import { CONVERT_ROUTE } from '@/lib/routes'
import { NestedCtaLink } from '@/components/ui/nested-cta'
import { reachesAThumb } from '@/components/ui/thumb-reach'
import { PRIMARY_LINKS } from '@/components/shell/primary-links'

export function SiteHeader() {
  const currentRoute = usePathname()
  return (
    <header
      data-glass
      className="mx-auto mb-(--stack-gap) flex h-(--header-height) w-full max-w-full items-center justify-between gap-2.5 rounded-full bg-glass py-2 pr-2.5 pl-4 shadow-island backdrop-blur-(--glass-blur) max-md:sticky max-md:top-(--header-top) max-md:z-30 md:relative md:mb-18 md:h-auto md:backdrop-blur-none md:w-fit md:justify-start md:gap-5 md:py-2.5 md:pr-3 md:pl-5.5 lg:gap-7.5"
    >
      <Link
        href={CONVERT_ROUTE}
        className={cn(reachesAThumb, 'flex items-center gap-2.5 font-display text-brand font-semibold whitespace-nowrap')}
      >
        <span
          aria-hidden="true"
          className="inline-grid size-7.75 place-items-center rounded-xs bg-primary text-lg text-on-primary shadow-highlight"
        >
          c
        </span>
        Currency Converter
      </Link>
      <nav
        aria-label="Primary"
        className="text-caption max-md:hidden md:flex md:gap-3.75 lg:gap-6"
      >
        {PRIMARY_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={currentRoute === link.href ? 'page' : undefined}
            className={cn(reachesAThumb, 'font-medium whitespace-nowrap aria-[current=page]:font-semibold aria-[current=page]:text-on-primary-container')}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <NestedCtaLink href={CONVERT_ROUTE} className="max-md:hidden">
        Explore
      </NestedCtaLink>
    </header>
  )
}
