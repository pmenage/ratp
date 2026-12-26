import { useState, type FormEvent } from 'react'
import type { Profile } from '../types'
import { ProfileField } from './ProfileField'

const PRIM_TOKEN_URL = 'https://prim.iledefrance-mobilites.fr/fr/mon-jeton-api'

type Props = {
  askKey: boolean
  askProfile: boolean
  initialProfile: Profile | null
  onSaveKey: (key: string) => void
  onSaveProfile: (profile: Profile) => void
}

/** Home page: asks for the profile and the API key, or only for the missing one. */
export function SetupForm(props: Props) {
  const { askKey, askProfile, initialProfile, onSaveKey, onSaveProfile } = props
  const [key, setKey] = useState('')
  const [profile, setProfile] = useState(initialProfile)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (askProfile && profile) {
      onSaveProfile(profile)
    }
    if (askKey) {
      onSaveKey(key)
    }
  }

  return (
    <main>
      <header>
        <p className="label">Prochains bus</p>
        <h1>Configuration</h1>
      </header>
      <form onSubmit={handleSubmit}>
        {askProfile && <ProfileField value={profile} onChange={setProfile} />}
        {askKey && (
          <>
            <p>
              Colle ta clé API du portail{' '}
              <a href={PRIM_TOKEN_URL} target="_blank" rel="noreferrer">
                PRIM Île-de-France Mobilités
              </a>
              . Elle reste enregistrée uniquement sur cet appareil.
            </p>
            <input
              type="password"
              autoComplete="off"
              placeholder="Clé API"
              required
              value={key}
              onChange={(event) => setKey(event.target.value)}
            />
          </>
        )}
        <button type="submit">Enregistrer</button>
      </form>
    </main>
  )
}
