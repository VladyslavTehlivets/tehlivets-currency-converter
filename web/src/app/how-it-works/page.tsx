import type { Metadata } from 'next'

import { Bezel } from '@/components/bezel'
import { PageHead } from '@/components/page-head'
import { MethodSteps } from './method-steps'

export const metadata: Metadata = { title: 'How conversion works' }

export default function HowItWorksPage() {
  return (
    <>
      <PageHead title="A result you can follow." lede="The worksheet keeps each choice visible." />
      <Bezel fullScreenOnPhone>
        <MethodSteps />
      </Bezel>
    </>
  )
}
