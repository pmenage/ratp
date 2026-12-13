import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { KeyForm } from '../../components/KeyForm'

describe('KeyForm', () => {
  it('masks the key field and links to the PRIM token page', () => {
    render(<KeyForm onSave={vi.fn()} />)

    expect(screen.getByPlaceholderText('Clé API')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('link', { name: 'PRIM Île-de-France Mobilités' })).toHaveAttribute(
      'href',
      'https://prim.iledefrance-mobilites.fr/fr/mon-jeton-api',
    )
  })

  it('sends the typed key on submit', async () => {
    const onSave = vi.fn()
    render(<KeyForm onSave={onSave} />)

    await userEvent.type(screen.getByPlaceholderText('Clé API'), 'my-key')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(onSave).toHaveBeenCalledWith('my-key')
  })
})
