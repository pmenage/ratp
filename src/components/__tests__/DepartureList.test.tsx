import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DepartureList } from '../DepartureList'
import { LINE_6142, LINE_6140, NOW, inMinutes, makeDeparture } from '../../test-utils/fixtures'

describe('DepartureList', () => {
  it('renders one row per departure, in order', () => {
    const departures = [
      makeDeparture({ lineId: 'C00049', time: inMinutes(2) }),
      makeDeparture({ lineId: 'C00048', time: inMinutes(9) }),
    ]

    render(
      <DepartureList
        departures={departures}
        lines={{ C00048: LINE_6140, C00049: LINE_6142 }}
        now={NOW}
      />,
    )

    const rows = screen.getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('6142')
    expect(rows[1]).toHaveTextContent('6140')
  })

  it('renders an empty list', () => {
    render(<DepartureList departures={[]} lines={{}} now={NOW} />)

    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })
})
