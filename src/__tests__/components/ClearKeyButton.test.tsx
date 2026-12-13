import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ClearKeyButton } from '../../components/ClearKeyButton'

describe('ClearKeyButton', () => {
  it('asks for confirmation before clearing', async () => {
    const onClearKey = vi.fn()
    render(<ClearKeyButton onClearKey={onClearKey} />)

    await userEvent.click(screen.getByRole('button', { name: 'Changer de clé API' }))

    expect(screen.getByText('Effacer la clé API enregistrée sur cet appareil ?')).toBeInTheDocument()
    expect(onClearKey).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Effacer' }))
    expect(onClearKey).toHaveBeenCalledTimes(1)
  })

  it('goes back without clearing on cancel', async () => {
    const onClearKey = vi.fn()
    render(<ClearKeyButton onClearKey={onClearKey} />)

    await userEvent.click(screen.getByRole('button', { name: 'Changer de clé API' }))
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }))

    expect(onClearKey).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Changer de clé API' })).toBeInTheDocument()
  })
})
