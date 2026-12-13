import { afterEach, describe, expect, it } from 'vitest'
import { withTimeout } from '../signals'

const nativeAny = AbortSignal.any

// jsdom's AbortSignal.timeout ignores fake timers: use a short real delay.
const SHORT_MS = 20

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

afterEach(() => {
  AbortSignal.any = nativeAny
})

/** Simulates Safari / iOS before 17.4, which has no AbortSignal.any. */
function removeAbortSignalAny() {
  // @ts-expect-error -- deliberately missing in older browsers
  AbortSignal.any = undefined
}

describe.each([
  ['with AbortSignal.any', () => {}],
  ['without AbortSignal.any (iOS < 17.4)', removeAbortSignalAny],
])('withTimeout %s', (_name, setup) => {
  it('aborts after the timeout', async () => {
    setup()

    const signal = withTimeout(new AbortController().signal, SHORT_MS)
    expect(signal.aborted).toBe(false)

    await wait(SHORT_MS * 3)
    expect(signal.aborted).toBe(true)
    expect(signal.reason.name).toBe('TimeoutError')
  })

  it('aborts as soon as the caller aborts', () => {
    setup()
    const controller = new AbortController()

    const signal = withTimeout(controller.signal, 10_000)
    controller.abort()

    expect(signal.aborted).toBe(true)
    expect(signal.reason.name).toBe('AbortError')
  })

  it('is already aborted when the caller signal is', () => {
    setup()
    const controller = new AbortController()
    controller.abort()

    expect(withTimeout(controller.signal, 10_000).aborted).toBe(true)
  })
})

describe('withTimeout without a caller signal', () => {
  it('is a plain timeout signal', async () => {
    const signal = withTimeout(undefined, SHORT_MS)
    await wait(SHORT_MS * 3)

    expect(signal.aborted).toBe(true)
  })
})
