import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TRIPS } from '../../config'
import { TripList } from '../TripList'

describe('TripList', () => {
  it('shows the line, both ends and the note of each trip', () => {
    render(<TripList trips={TRIPS} onSelect={vi.fn()} />)

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'SUBB NMarcel Sembat→ Rond-Point André MalrauxBoucle nord Boulogne · gratuit',
      '52Denfert Rochereau→ Porte Molitor',
      '52Porte Molitor→ Denfert Rochereau',
      '123Rue du Point du Jour→ Jean Jaurès',
    ])
  })

  it('reports the chosen trip', async () => {
    const onSelect = vi.fn()
    render(<TripList trips={TRIPS} onSelect={onSelect} />)

    await userEvent.click(screen.getByRole('button', { name: /SUBB N/ }))

    expect(onSelect).toHaveBeenCalledWith(TRIPS[0])
  })
})
