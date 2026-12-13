import { useState } from 'react'

type Props = {
  onClearKey: () => void
}

/**
 * Two-step button: the first tap asks for confirmation inside the page
 * (native confirm() dialogs are blocked or auto-cancelled in some webviews).
 */
export function ClearKeyButton({ onClearKey }: Props) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button className="secondary" onClick={() => setConfirming(true)}>
        Changer de clé API
      </button>
    )
  }

  return (
    <div className="confirm">
      <p>Effacer la clé API enregistrée sur cet appareil ?</p>
      <div className="confirm-actions">
        <button className="secondary" onClick={() => setConfirming(false)}>
          Annuler
        </button>
        <button className="danger" onClick={onClearKey}>
          Effacer
        </button>
      </div>
    </div>
  )
}
