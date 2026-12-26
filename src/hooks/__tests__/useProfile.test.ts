import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useProfile } from '../useProfile'

describe('useProfile', () => {
  it('starts empty when nothing valid is stored', () => {
    expect(renderHook(() => useProfile()).result.current.profile).toBeNull()

    localStorage.setItem('bus-profile', 'Z')
    expect(renderHook(() => useProfile()).result.current.profile).toBeNull()
  })

  it.each(['X', 'F'] as const)('saves %s and reads it back', (profile) => {
    const { result } = renderHook(() => useProfile())

    act(() => result.current.saveProfile(profile))

    expect(result.current.profile).toBe(profile)
    expect(renderHook(() => useProfile()).result.current.profile).toBe(profile)
  })

  it('clears the profile from state and localStorage', () => {
    localStorage.setItem('bus-profile', 'X')
    const { result } = renderHook(() => useProfile())

    act(() => result.current.clearProfile())

    expect(result.current.profile).toBeNull()
    expect(localStorage.getItem('bus-profile')).toBeNull()
  })
})
