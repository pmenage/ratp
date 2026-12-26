import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProfileField } from '../ProfileField'

describe('ProfileField', () => {
  it('offers X and F, none selected at first', () => {
    render(<ProfileField value={null} onChange={vi.fn()} />)

    expect(screen.getByRole('group', { name: 'Qui es-tu ?' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'X' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'F' })).not.toBeChecked()
  })

  it('reports the chosen profile', async () => {
    const onChange = vi.fn()
    render(<ProfileField value="X" onChange={onChange} />)

    expect(screen.getByRole('radio', { name: 'X' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'F' }))

    expect(onChange).toHaveBeenCalledWith('F')
  })
})
