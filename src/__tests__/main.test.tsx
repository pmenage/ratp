import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../components/App', () => ({ App: () => <p>App rendered</p> }))

beforeEach(() => {
  vi.resetModules()
})

afterEach(() => {
  document.body.innerHTML = ''
})

describe('main', () => {
  it('renders the app into #root', async () => {
    document.body.innerHTML = '<div id="root"></div>'

    await act(async () => {
      await import('../main')
    })

    expect(screen.getByText('App rendered')).toBeInTheDocument()
  })

  it('fails clearly without a #root element', async () => {
    await expect(import('../main')).rejects.toThrow('Missing #root element')
  })
})
