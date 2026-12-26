import type { Profile } from '../types'

const PROFILES: Profile[] = ['X', 'F']

type Props = {
  value: Profile | null
  onChange: (profile: Profile) => void
}

export function ProfileField({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend>Qui es-tu ?</legend>
      <div className="profiles">
        {PROFILES.map((profile) => (
          <label key={profile}>
            <input
              type="radio"
              name="profile"
              value={profile}
              required
              checked={value === profile}
              onChange={() => onChange(profile)}
            />
            {profile}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
