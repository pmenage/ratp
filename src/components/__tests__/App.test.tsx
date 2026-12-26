import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../../api/lines'
import { fetchDepartures } from '../../api/prim'
import { App } from '../App'

vi.mock('../../api/prim', () => ({ fetchDepartures: vi.fn() }))
vi.mock('../../api/lines', () => ({ fetchLines: vi.fn() }))

function store(key: string | null, profile: string | null) {
  if (key) {
    localStorage.setItem('prim-api-key', key)
  }
  if (profile) {
    localStorage.setItem('bus-profile', profile)
  }
}

function click(name: string | RegExp) {
  return userEvent.click(screen.getByRole('button', { name }))
}

beforeEach(() => {
  vi.mocked(fetchDepartures).mockReset().mockResolvedValue([])
  vi.mocked(fetchLines).mockReset().mockResolvedValue({})
})

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('App', () => {
  it('asks for the profile and the key, then opens the stop of X directly', async () => {
    render(<App />)

    await userEvent.click(screen.getByRole('radio', { name: 'X' }))
    await userEvent.type(screen.getByPlaceholderText('Clé API'), 'my-key')
    await click('Enregistrer')

    expect(await screen.findByRole('heading', { name: 'Dewoitine' })).toBeInTheDocument()
    expect(fetchDepartures).toHaveBeenCalledWith('42009', 'my-key', expect.any(AbortSignal))
  })

  it('goes straight to the stop of X on later visits', async () => {
    store('key', 'X')
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Dewoitine' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Autres arrêts/ })).toBeNull()
  })

  it('lets F pick a trip, and loads nothing before', async () => {
    store('key', 'F')
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Quel arrêt ?' })).toBeInTheDocument()
    expect(fetchDepartures).not.toHaveBeenCalled()

    await click(/123.*Rue du Point du Jour/)

    expect(await screen.findByRole('heading', { name: 'Rue du Point du Jour' })).toBeInTheDocument()
    expect(fetchDepartures).toHaveBeenCalledWith('40822', 'key', expect.any(AbortSignal))
  })

  it('only asks for the profile when a key is already saved', async () => {
    store('key', null)
    render(<App />)

    expect(screen.queryByPlaceholderText('Clé API')).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: 'F' }))
    await click('Enregistrer')

    expect(screen.getByRole('heading', { name: 'Quel arrêt ?' })).toBeInTheDocument()
  })

  it('changes profile without losing the key', async () => {
    store('key', 'X')
    render(<App />)

    await click('Changer de profil')
    await userEvent.click(screen.getByRole('radio', { name: 'F' }))
    await click('Enregistrer')

    expect(screen.getByRole('heading', { name: 'Quel arrêt ?' })).toBeInTheDocument()
    expect(localStorage.getItem('prim-api-key')).toBe('key')
  })

  it('keeps the profile selected when the key is cleared', async () => {
    store('key', 'F')
    render(<App />)

    await click('Changer de clé API')
    await click('Effacer')

    expect(screen.getByPlaceholderText('Clé API')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'F' })).toBeChecked()
  })

  it('shows the stop of the URL without asking for a profile', async () => {
    window.history.replaceState(null, '', '/?stop=2159&name=Mairie')
    store('key', null)
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Mairie' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Changer de profil' })).toBeNull()
  })

  it('only asks for the key when the URL gives the stop', () => {
    window.history.replaceState(null, '', '/?stop=2159')
    render(<App />)

    expect(screen.queryByRole('radio')).toBeNull()
    expect(screen.getByPlaceholderText('Clé API')).toBeInTheDocument()
  })
})
