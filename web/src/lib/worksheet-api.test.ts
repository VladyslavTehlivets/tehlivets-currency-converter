import { afterEach, describe, expect, it, vi } from 'vitest'

import { readSignInDoors } from '@/lib/worksheet-api'

afterEach(() => vi.unstubAllGlobals())

describe('the sign-in doors answer', () => {
  it('a doors answer that fails reads as no doors and no test door', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    expect(await readSignInDoors()).toEqual({ doors: [], testDoor: false })
  })

  it('a doors answer with a non-200 status reads as no doors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 404 })))
    expect(await readSignInDoors()).toEqual({ doors: [], testDoor: false })
  })

  it('keeps google and the test door flag and drops a door it does not know', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ doors: ['google', 'github'], testDoor: true }), { status: 200 })),
    )
    expect(await readSignInDoors()).toEqual({ doors: ['google'], testDoor: true })
  })
})
