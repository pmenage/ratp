import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useApiKey } from '../../hooks/useApiKey'

describe('useApiKey', () => {
  it('starts empty when nothing is stored', () => {
    const { result } = renderHook(() => useApiKey())

    expect(result.current.apiKey).toBe('')
  })

  it('reads the stored key', () => {
    localStorage.setItem('prim-api-key', 'stored')

    const { result } = renderHook(() => useApiKey())

    expect(result.current.apiKey).toBe('stored')
  })

  it('saves a trimmed key to localStorage', () => {
    const { result } = renderHook(() => useApiKey())

    act(() => result.current.saveKey('  new-key  '))

    expect(result.current.apiKey).toBe('new-key')
    expect(localStorage.getItem('prim-api-key')).toBe('new-key')
  })

  it('ignores a blank key', () => {
    const { result } = renderHook(() => useApiKey())

    act(() => result.current.saveKey('   '))

    expect(result.current.apiKey).toBe('')
    expect(localStorage.getItem('prim-api-key')).toBeNull()
  })

  it('clears the key from state and localStorage', () => {
    localStorage.setItem('prim-api-key', 'stored')
    const { result } = renderHook(() => useApiKey())

    act(() => result.current.clearKey())

    expect(result.current.apiKey).toBe('')
    expect(localStorage.getItem('prim-api-key')).toBeNull()
  })
})
