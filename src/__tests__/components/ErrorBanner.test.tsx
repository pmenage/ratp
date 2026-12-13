import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ErrorBanner } from '../../components/ErrorBanner'
import type { ApiErrorKind } from '../../types'

describe('ErrorBanner', () => {
  it.each<[ApiErrorKind, string]>([
    ['unauthorized', 'Clé API refusée. Vérifie-la puis enregistre-la à nouveau.'],
    ['quota', 'Quota API dépassé, réessaie plus tard.'],
    ['http', 'Le service PRIM ne répond pas correctement, réessaie plus tard.'],
    ['network', 'Pas de connexion au service PRIM.'],
  ])('shows the French message for %s', (kind, message) => {
    render(<ErrorBanner kind={kind} />)

    expect(screen.getByText(message)).toHaveClass('error')
  })
})
