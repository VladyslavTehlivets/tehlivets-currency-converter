'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'
import { sectionRouteOf } from '@/lib/phone-section'
import { PRIMARY_LINKS, type SectionMark } from '@/components/shell/primary-links'
import { reachesAThumb } from '@/components/ui/thumb-reach'

const MINIMUM_SECTIONS_FOR_A_TAB_BAR = 3

const MARK_PATHS: Record<SectionMark, string> = {
  convert: 'M4 9h13m-3-3 3 3-3 3M20 15H7m3-3-3 3 3 3',
  rates: 'M4 6h16M4 12h16M4 18h10',
  method: 'M12 8v.01M12 11.5V17M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
}

function SectionMarkDrawing({ mark }: { mark: SectionMark }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-(--mark-size)"
    >
      <path d={MARK_PATHS[mark]} />
    </svg>
  )
}

export function PhoneTabBar() {
  const currentSection = sectionRouteOf(usePathname())
  if (PRIMARY_LINKS.length < MINIMUM_SECTIONS_FOR_A_TAB_BAR) return null

  return (
    <nav
      aria-label="Sections"
      data-glass
      className="fixed mx-auto max-w-(--tab-bar-max) right-(--tab-bar-inset-right) bottom-(--tab-bar-bottom) left-(--tab-bar-inset-left) z-30 flex h-(--tab-bar-height) gap-0 rounded-full border border-rule bg-glass p-(--tab-pill-inset) shadow-island backdrop-blur-(--glass-blur) md:hidden"
    >
      {PRIMARY_LINKS.map((section) => (
        <Link
          key={section.href}
          href={section.href}
          data-tab
          aria-current={currentSection === section.href ? 'page' : undefined}
          className={cn(
            reachesAThumb,
            'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-fine whitespace-nowrap text-on-surface transition-transform duration-(--duration-control) ease-spring motion-safe:active:scale-97 aria-[current=page]:bg-primary-container aria-[current=page]:font-semibold aria-[current=page]:text-on-primary-container aria-[current=page]:shadow-highlight focus-visible:outline-offset-[-6px]',
          )}
        >
          <SectionMarkDrawing mark={section.mark} />
          {section.label}
        </Link>
      ))}
    </nav>
  )
}
