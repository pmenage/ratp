import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/ApiError'
import { fetchDepartures } from '../../api/prim'
import { useDepartures } from '../useDepartures'
import { makeDeparture } from '../../test-utils/fixtures'

vi.mock('../../api/prim', () => ({ fetchDepartures: vi.fn() }))

const fetchMock = vi.mocked(fetchDepartures)
const REFRESH_MS = 30_000

let visibility: DocumentVisibilityState = 'visible'

function setVisibility(state: DocumentVisibilityState) {
  visibility = state
  document.dispatchEvent(new Event('visibilitychange'))
}

/** Lets pending promises (the fetch) settle. */
async function flush() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  visibility = 'visible'
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => visibility,
  })
  fetchMock.mockReset()
  fetchMock.mockResolvedValue([makeDeparture()])
})

afterEach(() => {
  visibility = 'visible'
})

describe('useDepartures', () => {
  it('does nothing without an API key', async () => {
    const { result } = renderHook(() => useDepartures('stop', '', REFRESH_MS))
    await flush()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current.departures).toBeNull()
  })

  it('loads departures on mount', async () => {
    const { result } = renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    expect(fetchMock).toHaveBeenCalledWith('stop', 'key', expect.any(AbortSignal))
    expect(result.current.departures).toEqual([makeDeparture()])
    expect(result.current.error).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.updatedAt).toBeInstanceOf(Date)
  })

  it('refreshes at every interval', async () => {
    renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    await advance(REFRESH_MS)
    await advance(REFRESH_MS)

    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('pauses while hidden and refreshes as soon as visible again', async () => {
    renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    act(() => setVisibility('hidden'))
    await advance(REFRESH_MS * 3)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    act(() => setVisibility('visible'))
    await flush()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('reports the kind of an ApiError', async () => {
    fetchMock.mockRejectedValue(new ApiError('unauthorized', 401))

    const { result } = renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    expect(result.current.error).toBe('unauthorized')
    expect(result.current.loading).toBe(false)
  })

  it('reports other errors as network errors', async () => {
    fetchMock.mockRejectedValue(new Error('boom'))

    const { result } = renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    expect(result.current.error).toBe('network')
  })

  it('clears the error after a successful refresh', async () => {
    fetchMock.mockRejectedValueOnce(new ApiError('quota', 429))
    const { result } = renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()
    expect(result.current.error).toBe('quota')

    await advance(REFRESH_MS)

    expect(result.current.error).toBeNull()
  })

  it('skips a refresh while the previous one is still running', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const { result } = renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    await act(async () => {
      await result.current.refresh()
    })
    await advance(REFRESH_MS)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result.current.loading).toBe(true)
  })

  it('resets when the key is removed', async () => {
    const { result, rerender } = renderHook(
      ({ apiKey }) => useDepartures('stop', apiKey, REFRESH_MS),
      { initialProps: { apiKey: 'key' } },
    )
    await flush()

    rerender({ apiKey: '' })
    await flush()

    expect(result.current.departures).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('ignores a late answer for the previous key and loads the new one at once', async () => {
    let answerOldKey: (departures: ReturnType<typeof makeDeparture>[]) => void = () => {}
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (answerOldKey = resolve)))
    fetchMock.mockResolvedValueOnce([makeDeparture({ destination: 'New key' })])

    const { result, rerender } = renderHook(
      ({ apiKey }) => useDepartures('stop', apiKey, REFRESH_MS),
      { initialProps: { apiKey: 'old-key' } },
    )
    await flush()
    const oldSignal = fetchMock.mock.calls[0][2]

    rerender({ apiKey: 'new-key' })
    await flush()
    expect(oldSignal?.aborted).toBe(true)
    expect(fetchMock).toHaveBeenLastCalledWith('stop', 'new-key', expect.any(AbortSignal))

    await act(async () => answerOldKey([makeDeparture({ destination: 'Old key' })]))
    expect(result.current.departures?.[0].destination).toBe('New key')
    expect(result.current.loading).toBe(false)
  })

  it('ignores an error from a cancelled request', async () => {
    let failOldKey: (error: Error) => void = () => {}
    fetchMock.mockReturnValueOnce(new Promise((_, reject) => (failOldKey = reject)))
    fetchMock.mockResolvedValueOnce([makeDeparture()])

    const { result, rerender } = renderHook(
      ({ apiKey }) => useDepartures('stop', apiKey, REFRESH_MS),
      { initialProps: { apiKey: 'old-key' } },
    )
    await flush()
    rerender({ apiKey: 'new-key' })
    await flush()

    await act(async () => failOldKey(new ApiError('unauthorized', 401)))
    expect(result.current.error).toBeNull()
  })

  it('stops refreshing after unmount', async () => {
    const { unmount } = renderHook(() => useDepartures('stop', 'key', REFRESH_MS))
    await flush()

    unmount()
    await advance(REFRESH_MS * 2)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
