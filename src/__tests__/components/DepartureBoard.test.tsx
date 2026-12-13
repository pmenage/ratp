import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DepartureBoard } from '../../components/DepartureBoard'
import { LINE_6140, NOW, makeDeparture, makeSettings } from '../fixtures'

function renderBoard(overrides: Partial<Parameters<typeof DepartureBoard>[0]> = {}) {
  render(
    <DepartureBoard
      settings={makeSettings()}
      departures={[]}
      lines={{}}
      now={NOW}
      error={null}
      isFirstLoad={false}
      loading={false}
      updatedAt={null}
      onRefresh={vi.fn()}
      onClearKey={vi.fn()}
      {...overrides}
    />,
  )
}

describe('DepartureBoard', () => {
  it('shows a loading message on first load', () => {
    renderBoard({ isFirstLoad: true })

    expect(screen.getByText('Chargement…')).toBeInTheDocument()
  })

  it('shows a message when no bus is expected', () => {
    renderBoard()

    expect(screen.getByText('Aucun passage prévu pour le moment.')).toBeInTheDocument()
  })

  it('shows the error instead of the loading message', () => {
    renderBoard({ isFirstLoad: true, error: 'network' })

    expect(screen.getByText('Pas de connexion au service PRIM.')).toBeInTheDocument()
    expect(screen.queryByText('Chargement…')).toBeNull()
  })

  it('lists the departures', () => {
    renderBoard({ departures: [makeDeparture()], lines: { C00048: LINE_6140 } })

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.queryByText('Aucun passage prévu pour le moment.')).toBeNull()
  })

  it('shows the stop header and the footer', () => {
    renderBoard()

    expect(screen.getByRole('heading', { name: 'Vélizy 2' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Actualiser' })).toBeInTheDocument()
  })
})
