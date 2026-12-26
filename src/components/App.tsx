import { useState } from 'react'
import { DEFAULT_STOP } from '../config'
import { useApiKey } from '../hooks/useApiKey'
import { useProfile } from '../hooks/useProfile'
import { readStopSettings } from '../lib/settings'
import { SetupForm } from './SetupForm'
import { StopBoard } from './StopBoard'
import { TripPage } from './TripPage'

export function App() {
  const { apiKey, saveKey, clearKey } = useApiKey()
  const { profile, saveProfile, clearProfile } = useProfile()
  // A stop given in the URL is shown whatever the profile
  const [urlStop] = useState(() => readStopSettings(window.location.search))

  if (!apiKey || (!urlStop && !profile)) {
    return (
      <SetupForm
        askKey={!apiKey}
        askProfile={!urlStop}
        initialProfile={profile}
        onSaveKey={saveKey}
        onSaveProfile={saveProfile}
      />
    )
  }

  if (urlStop) {
    return <StopBoard settings={urlStop} apiKey={apiKey} onClearKey={clearKey} />
  }

  if (profile === 'F') {
    return <TripPage apiKey={apiKey} onChangeProfile={clearProfile} onClearKey={clearKey} />
  }

  return (
    <StopBoard
      settings={DEFAULT_STOP}
      apiKey={apiKey}
      onChangeProfile={clearProfile}
      onClearKey={clearKey}
    />
  )
}
