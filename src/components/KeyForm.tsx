import { useState, type FormEvent } from 'react'

const PRIM_TOKEN_URL = 'https://prim.iledefrance-mobilites.fr/fr/mon-jeton-api'

type Props = {
  onSave: (key: string) => void
}

export function KeyForm({ onSave }: Props) {
  const [value, setValue] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSave(value)
  }

  return (
    <main>
      <header>
        <p className="label">Configuration</p>
        <h1>Clé API PRIM</h1>
      </header>
      <p>
        Colle ta clé API du portail{' '}
        <a href={PRIM_TOKEN_URL} target="_blank" rel="noreferrer">
          PRIM Île-de-France Mobilités
        </a>
        . Elle reste enregistrée uniquement sur cet appareil.
      </p>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          autoComplete="off"
          placeholder="Clé API"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit">Enregistrer</button>
      </form>
    </main>
  )
}
