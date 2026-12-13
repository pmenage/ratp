import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DepartureRow } from '../../components/DepartureRow'
import { LINE_6140, NOW, inMinutes, makeDeparture } from '../fixtures'

function renderRow(departure = makeDeparture()) {
  return render(
    <ul>
      <DepartureRow departure={departure} line={LINE_6140} now={NOW} />
    </ul>,
  )
}

describe('DepartureRow', () => {
  it('shows line, destination, time and countdown', () => {
    renderRow(makeDeparture({ time: inMinutes(5), aimed: inMinutes(5) }))

    expect(screen.getByText('6140')).toBeInTheDocument()
    expect(screen.getByText('Pont de Sèvres')).toBeInTheDocument()
    expect(screen.getByText('08:05')).toBeInTheDocument()
    expect(screen.getByText('5 min')).toBeInTheDocument()
    expect(screen.queryByText(/\+\d+ min/)).toBeNull()
  })

  it('shows the delay when the bus is late', () => {
    renderRow(makeDeparture({ time: inMinutes(8), aimed: inMinutes(5) }))

    expect(screen.getByText('· +3 min')).toHaveClass('late')
  })
})
