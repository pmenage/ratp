import { ClearKeyButton } from './ClearKeyButton'

type Props = {
  onChangeProfile?: () => void
  onClearKey: () => void
}

/** Buttons at the bottom of each page to change what the setup form saved. */
export function SettingsButtons({ onChangeProfile, onClearKey }: Props) {
  return (
    <>
      {onChangeProfile && (
        <button className="secondary" onClick={onChangeProfile}>
          Changer de profil
        </button>
      )}
      <ClearKeyButton onClearKey={onClearKey} />
    </>
  )
}
