import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SettingsButtons } from '../SettingsButtons'

describe('SettingsButtons', () => {
  it('changes the profile in one tap', async () => {
    const onChangeProfile = vi.fn()
    render(<SettingsButtons onChangeProfile={onChangeProfile} onClearKey={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Changer de profil' }))

    expect(onChangeProfile).toHaveBeenCalledTimes(1)
  })

  it('hides the profile button when there is no profile to change', () => {
    render(<SettingsButtons onClearKey={vi.fn()} />)

    expect(screen.queryByRole('button', { name: 'Changer de profil' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Changer de clé API' })).toBeInTheDocument()
  })
})
