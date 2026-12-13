import type { ApiErrorKind } from '../types'

const MESSAGES: Record<ApiErrorKind, string> = {
  unauthorized: 'Clé API refusée. Vérifie-la puis enregistre-la à nouveau.',
  quota: 'Quota API dépassé, réessaie plus tard.',
  http: 'Le service PRIM ne répond pas correctement, réessaie plus tard.',
  network: 'Pas de connexion au service PRIM.',
}

type Props = {
  kind: ApiErrorKind
}

export function ErrorBanner({ kind }: Props) {
  return <p className="error">{MESSAGES[kind]}</p>
}
