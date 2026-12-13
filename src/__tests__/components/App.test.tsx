import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../components/App'
import { useDepartureBoard } from '../../hooks/useDepartureBoard'
import { NOW, makeSettings } from '../fixtures'

vi.mock('../../hooks/useDepartureBoard', () => ({ useDepartureBoard: vi.fn() }))

const board = {
  settings: makeSettings(),
  hasApiKey: true,
  saveKey: vi.fn(),
  clearKey: vi.fn(),
  isFirstLoad: false,
  upcoming: [],
  lines: {},
  now: NOW,
  error: null,
  loading: false,
  updatedAt: null,
  refresh: vi.fn(),
}

beforeEach(() => {
  vi.mocked(useDepartureBoard).mockReturnValue(board)
})

describe('App', () => {
  it('asks for the API key when none is saved', () => {
    vi.mocked(useDepartureBoard).mockReturnValue({ ...board, hasApiKey: false })

    render(<App />)

    expect(screen.getByRole('heading', { name: 'Clé API PRIM' })).toBeInTheDocument()
  })

  it('shows the departure board once a key is saved', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Vélizy 2' })).toBeInTheDocument()
  })
})
