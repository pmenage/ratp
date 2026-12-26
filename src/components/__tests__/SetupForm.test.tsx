import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SetupForm } from '../SetupForm'

function renderForm(overrides: Partial<Parameters<typeof SetupForm>[0]> = {}) {
  const props = {
    askKey: true,
    askProfile: true,
    initialProfile: null,
    onSaveKey: vi.fn(),
    onSaveProfile: vi.fn(),
    ...overrides,
  }
  render(<SetupForm {...props} />)
  return props
}

function submit() {
  return userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
}

describe('SetupForm', () => {
  it('masks the key field and links to the PRIM token page', () => {
    renderForm()

    expect(screen.getByPlaceholderText('Clé API')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('link', { name: 'PRIM Île-de-France Mobilités' })).toHaveAttribute(
      'href',
      'https://prim.iledefrance-mobilites.fr/fr/mon-jeton-api',
    )
  })

  it('sends the profile and the key on submit', async () => {
    const props = renderForm()

    await userEvent.click(screen.getByRole('radio', { name: 'F' }))
    await userEvent.type(screen.getByPlaceholderText('Clé API'), 'my-key')
    await submit()

    expect(props.onSaveProfile).toHaveBeenCalledWith('F')
    expect(props.onSaveKey).toHaveBeenCalledWith('my-key')
  })

  it('sends nothing without a profile', async () => {
    const props = renderForm()

    await userEvent.type(screen.getByPlaceholderText('Clé API'), 'my-key')
    await submit()

    expect(props.onSaveProfile).not.toHaveBeenCalled()
    expect(props.onSaveKey).not.toHaveBeenCalled()
  })

  it('sends nothing without a key', async () => {
    const props = renderForm({ initialProfile: 'X' })

    await submit()

    expect(props.onSaveProfile).not.toHaveBeenCalled()
    expect(props.onSaveKey).not.toHaveBeenCalled()
  })

  it('leaves the saved key alone when only asking for the profile', async () => {
    const props = renderForm({ askKey: false })

    await userEvent.click(screen.getByRole('radio', { name: 'X' }))
    await submit()

    expect(props.onSaveProfile).toHaveBeenCalledWith('X')
    expect(props.onSaveKey).not.toHaveBeenCalled()
  })
})
