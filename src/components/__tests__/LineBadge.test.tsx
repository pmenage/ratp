import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LineBadge } from '../LineBadge'
import { LINE_6140 } from '../../test-utils/fixtures'

describe('LineBadge', () => {
  it('shows the line name in its colors', () => {
    render(<LineBadge lineId="C00048" line={LINE_6140} />)

    const badge = screen.getByText('6140')
    expect(badge).toHaveStyle({ background: '#ff5a00', color: '#ffffff' })
  })

  it('falls back to the line id while the line is unknown', () => {
    render(<LineBadge lineId="C00048" />)

    expect(screen.getByText('C00048')).toHaveClass('badge')
  })
})
