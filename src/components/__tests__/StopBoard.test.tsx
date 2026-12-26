import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../../api/lines'
import { fetchDepartures } from '../../api/prim'
import { makeDeparture, makeSettings } from '../../test-utils/fixtures'
import { StopBoard } from '../StopBoard'

vi.mock('../../api/prim', () => ({ fetchDepartures: vi.fn() }))
vi.mock('../../api/lines', () => ({ fetchLines: vi.fn() }))

beforeEach(() => {
  vi.mocked(fetchLines).mockResolvedValue({})
})

describe('StopBoard', () => {
  it('shows the departures of the given stop', async () => {
    vi.mocked(fetchDepartures).mockResolvedValue([
      makeDeparture({ time: new Date(Date.now() + 5 * 60_000) }),
      makeDeparture({
        time: new Date(Date.now() + 9 * 60_000),
        destination: 'Ailleurs',
        direction: '',
      }),
    ])

    render(<StopBoard settings={makeSettings()} apiKey="key" onClearKey={vi.fn()} />)

    expect(await screen.findAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Vélizy 2' })).toBeInTheDocument()
  })
})
