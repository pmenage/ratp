import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BoardFooter } from '../../components/BoardFooter'

function renderFooter(overrides: Partial<Parameters<typeof BoardFooter>[0]> = {}) {
  const props = {
    loading: false,
    updatedAt: null,
    onRefresh: vi.fn(),
    onClearKey: vi.fn(),
    ...overrides,
  }
  render(<BoardFooter {...props} />)
  return props
}

describe('BoardFooter', () => {
  it('refreshes on click', async () => {
    const props = renderFooter()

    await userEvent.click(screen.getByRole('button', { name: 'Actualiser' }))

    expect(props.onRefresh).toHaveBeenCalledTimes(1)
  })

  it('disables the refresh button while loading', () => {
    renderFooter({ loading: true })

    expect(screen.getByRole('button', { name: 'Mise à jour…' })).toBeDisabled()
  })

  it('shows the time of the last update', () => {
    renderFooter({ updatedAt: new Date('2026-12-14T07:05:42Z') })

    expect(screen.getByText('Mis à jour à 08:05:42')).toBeInTheDocument()
  })

  it('offers to change the API key', () => {
    renderFooter()

    expect(screen.getByRole('button', { name: 'Changer de clé API' })).toBeInTheDocument()
  })
})
