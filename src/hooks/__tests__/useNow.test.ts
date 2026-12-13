import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useNow } from '../useNow'
import { NOW } from '../../test-utils/fixtures'

describe('useNow', () => {
  it('returns the current time and updates it at each interval', () => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)

    const { result } = renderHook(() => useNow(1000))
    expect(result.current).toBe(NOW)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe(NOW + 1000)
  })

  it('stops its timer on unmount', () => {
    vi.useFakeTimers()
    const { unmount } = renderHook(() => useNow(1000))

    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})
