import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError, fetchLines, fetchPassages, normalize, type LineInfo, type Passage } from './api'
import { DEFAULT_STOP, NB_PASSAGES, REFRESH_MS } from './config'

const KEY_STORAGE = 'prim-api-key'

const params = new URLSearchParams(window.location.search)
const STOP_ID = params.get('stop') ?? DEFAULT_STOP.id
const custom = params.has('stop')
const STOP_NAME = params.get('name') ?? (custom ? `Arrêt ${STOP_ID}` : DEFAULT_STOP.name)
const LINE = params.get('line') ?? (custom ? '' : DEFAULT_STOP.line)
const DIRECTION = params.get('dir') ?? (custom ? '' : DEFAULT_STOP.direction)

/** Garde la ligne et la direction voulues (si configurées). */
function matches(p: Passage): boolean {
  if (LINE && p.lineId !== LINE) return false
  if (DIRECTION) {
    const dir = normalize(DIRECTION)
    if (!normalize(p.destination).includes(dir) && !normalize(p.direction).includes(dir)) return false
  }
  return true
}

const hhmm = (d: Date) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

function countdown(p: Passage, now: number): string {
  if (p.atStop) return "À l'arrêt"
  const min = Math.floor((p.time.getTime() - now) / 60_000)
  if (min < 1) return 'Imminent'
  if (min >= 60) return hhmm(p.time)
  return `${min} min`
}

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(KEY_STORAGE) ?? '')
  const [passages, setPassages] = useState<Passage[] | null>(null)
  const [lines, setLines] = useState<Record<string, LineInfo>>({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [now, setNow] = useState(Date.now())

  const load = useCallback(async () => {
    if (!apiKey) return
    setLoading(true)
    try {
      const list = await fetchPassages(STOP_ID, apiKey)
      setPassages(list)
      setError(null)
      setUpdatedAt(new Date())
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        setError('Clé API refusée. Vérifie-la puis enregistre-la à nouveau.')
      } else {
        setError(e instanceof Error ? e.message : 'Erreur inconnue')
      }
    } finally {
      setLoading(false)
    }
  }, [apiKey])

  // Rafraîchit les données toutes les REFRESH_MS, seulement quand l'appli est visible
  useEffect(() => {
    if (!apiKey) return
    load()
    let timer = window.setInterval(load, REFRESH_MS)
    const onVisibility = () => {
      window.clearInterval(timer)
      if (document.visibilityState === 'visible') {
        load()
        timer = window.setInterval(load, REFRESH_MS)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [apiKey, load])

  // Compte à rebours recalculé chaque seconde, sans rappeler l'API
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  const next = useMemo(
    () => (passages ?? []).filter((p) => matches(p) && p.time.getTime() > now - 30_000).slice(0, NB_PASSAGES),
    [passages, now],
  )

  // Noms et couleurs des lignes (chargés une fois par ligne)
  useEffect(() => {
    const missing = [...new Set([...(LINE ? [LINE] : []), ...(passages ?? []).map((p) => p.lineId)])].filter((id) => !lines[id])
    if (missing.length === 0) return
    fetchLines(missing)
      .then((info) => setLines((prev) => ({ ...prev, ...info })))
      .catch(() => {})
  }, [passages, lines])

  if (!apiKey) return <KeyForm onSave={setApiKey} />

  return (
    <main>
      <header>
        <p className="label">Prochains passages</p>
        <h1>{STOP_NAME}</h1>
        {(LINE || DIRECTION) && (
          <p className="muted subtitle">
            {LINE && `Bus ${lines[LINE]?.name ?? LINE}`}
            {LINE && DIRECTION && ' · '}
            {DIRECTION && `vers ${DIRECTION}`}
          </p>
        )}
      </header>

      {error && <p className="error">{error}</p>}

      {passages === null && !error && <p className="muted">Chargement…</p>}

      {passages !== null && next.length === 0 && (
        <p className="muted">Aucun passage prévu pour le moment.</p>
      )}

      <ul className="passages">
        {next.map((p, i) => {
          const line = lines[p.lineId]
          const delay = p.aimed ? Math.round((p.time.getTime() - p.aimed.getTime()) / 60_000) : 0
          return (
            <li key={`${p.lineId}-${p.time.getTime()}-${i}`}>
              <span
                className="badge"
                style={line ? { background: line.color, color: line.textColor } : undefined}
              >
                {line?.name ?? p.lineId}
              </span>
              <div className="dest">
                <strong>{p.destination}</strong>
                <span className="muted">
                  {hhmm(p.time)}
                  {delay >= 1 && <span className="late"> · +{delay} min</span>}
                </span>
              </div>
              <span className="eta">{countdown(p, now)}</span>
            </li>
          )
        })}
      </ul>

      <footer>
        <button onClick={load} disabled={loading}>
          {loading ? 'Mise à jour…' : 'Actualiser'}
        </button>
        <p className="muted small">
          {updatedAt ? `Mis à jour à ${updatedAt.toLocaleTimeString('fr-FR')}` : ''}
        </p>
        <button
          className="link"
          onClick={() => {
            if (confirm('Effacer la clé API enregistrée sur cet appareil ?')) {
              localStorage.removeItem(KEY_STORAGE)
              setApiKey('')
              setPassages(null)
            }
          }}
        >
          Changer de clé API
        </button>
      </footer>
    </main>
  )
}

function KeyForm({ onSave }: { onSave: (key: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <main>
      <header>
        <p className="label">Configuration</p>
        <h1>Clé API PRIM</h1>
      </header>
      <p>
        Colle ta clé API du portail{' '}
        <a href="https://prim.iledefrance-mobilites.fr/fr/mon-jeton-api" target="_blank" rel="noreferrer">
          PRIM Île-de-France Mobilités
        </a>
        . Elle reste enregistrée uniquement sur cet appareil.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const key = value.trim()
          if (!key) return
          localStorage.setItem(KEY_STORAGE, key)
          onSave(key)
        }}
      >
        <input
          type="password"
          autoComplete="off"
          placeholder="Clé API"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="submit">Enregistrer</button>
      </form>
    </main>
  )
}
