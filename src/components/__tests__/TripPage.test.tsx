import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../../api/lines'
import { fetchDepartures } from '../../api/prim'
import { TRIPS } from '../../config'
import { TripPage } from '../TripPage'

vi.mock('../../api/prim', () => ({ fetchDepartures: vi.fn() }))
vi.mock('../../api/lines', () => ({ fetchLines: vi.fn() }))

beforeEach(() => {
  vi.mocked(fetchDepartures).mockReset().mockResolvedValue([])
  vi.mocked(fetchLines).mockReset().mockResolvedValue({})
})

function renderPage() {
  render(<TripPage apiKey="key" onChangeProfile={vi.fn()} onClearKey={vi.fn()} />)
}

describe('TripPage', () => {
  it.each(TRIPS)('opens $id with its stop and arrival', async (trip) => {
    renderPage()

    const label = `${trip.line.name}\\s*${trip.stop.stopName}\\s*→ ${trip.stop.arrival}`
    await userEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}`) }))

    expect(await screen.findByRole('heading', { name: trip.stop.stopName })).toBeInTheDocument()
    expect(screen.getByText(new RegExp(`vers ${trip.stop.arrival}$`))).toBeInTheDocument()
    expect(fetchDepartures).toHaveBeenCalledWith(trip.stop.stopId, 'key', expect.any(AbortSignal))
  })

  it('goes back to the list to pick another trip', async () => {
    renderPage()

    await userEvent.click(screen.getByRole('button', { name: /^123/ }))
    await userEvent.click(screen.getByRole('button', { name: /Autres arrêts/ }))
    expect(screen.getByRole('heading', { name: 'Quel arrêt ?' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^SUBB N/ }))
    expect(await screen.findByRole('heading', { name: 'Marcel Sembat' })).toBeInTheDocument()
  })
})
