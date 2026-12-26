import { useCallback, useState } from 'react'
import type { Profile } from '../types'

const STORAGE_KEY = 'bus-profile'

function readProfile(): Profile | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored === 'X' || stored === 'F' ? stored : null
}

/** Who uses the app, remembered in this browser's localStorage. */
export function useProfile() {
  const [profile, setProfile] = useState(readProfile)

  const saveProfile = useCallback((next: Profile) => {
    localStorage.setItem(STORAGE_KEY, next)
    setProfile(next)
  }, [])

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setProfile(null)
  }, [])

  return { profile, saveProfile, clearProfile }
}
