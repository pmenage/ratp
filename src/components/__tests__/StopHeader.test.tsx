import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StopHeader } from '../StopHeader'
import { LINE_6140, makeSettings } from '../../test-utils/fixtures'

describe('StopHeader', () => {
  it('shows the stop name, the line names and the direction', () => {
    render(<StopHeader settings={makeSettings()} lines={{ C00048: LINE_6140 }} />)

    expect(screen.getByRole('heading', { name: 'Vélizy 2' })).toBeInTheDocument()
    // C00049 is not loaded yet: its id is shown instead of its name
    expect(screen.getByText('Bus 6140, C00049 · vers Pont de Sèvres')).toBeInTheDocument()
  })

  it('shows the arrival rather than the direction', () => {
    const settings = makeSettings({ lines: [], arrival: 'Porte Molitor' })
    render(<StopHeader settings={settings} lines={{}} />)

    expect(screen.getByText('vers Porte Molitor')).toBeInTheDocument()
  })

  it('shows only the direction without line filter', () => {
    render(<StopHeader settings={makeSettings({ lines: [] })} lines={{}} />)

    expect(screen.getByText('vers Pont de Sèvres')).toBeInTheDocument()
  })

  it('hides the subtitle without any filter', () => {
    const { container } = render(
      <StopHeader settings={makeSettings({ lines: [], direction: '' })} lines={{}} />,
    )

    expect(container.querySelector('.subtitle')).toBeNull()
  })
})
