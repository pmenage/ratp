import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../../api/lines'
import { useLineInfo } from '../useLineInfo'
import { LINE_179, LINE_6140 } from '../../test-utils/fixtures'

vi.mock('../../api/lines', () => ({ fetchLines: vi.fn() }))

const fetchMock = vi.mocked(fetchLines)

async function flush() {
  await act(async () => {})
}

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockImplementation(async (ids) => {
    const known: Record<string, typeof LINE_6140> = { C00048: LINE_6140, C01200: LINE_179 }
    return Object.fromEntries(ids.filter((id) => known[id]).map((id) => [id, known[id]]))
  })
})

describe('useLineInfo', () => {
  it('fetches the given lines', async () => {
    const { result } = renderHook(() => useLineInfo(['C00048']))
    await flush()

    expect(fetchMock).toHaveBeenCalledWith(['C00048'])
    expect(result.current).toEqual({ C00048: LINE_6140 })
  })

  it('does not fetch for an empty list', async () => {
    renderHook(() => useLineInfo([]))
    await flush()

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('only fetches lines it does not know yet', async () => {
    const { result, rerender } = renderHook(({ ids }) => useLineInfo(ids), {
      initialProps: { ids: ['C00048'] },
    })
    await flush()

    rerender({ ids: ['C00048'] })
    await flush()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    rerender({ ids: ['C00048', 'C01200'] })
    await flush()
    expect(fetchMock).toHaveBeenLastCalledWith(['C01200'])
    expect(result.current).toEqual({ C00048: LINE_6140, C01200: LINE_179 })
  })

  it('ignores errors', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))

    const { result } = renderHook(() => useLineInfo(['C00048']))
    await flush()

    expect(result.current).toEqual({})
  })
})
