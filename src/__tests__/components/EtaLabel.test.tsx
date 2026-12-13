import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EtaLabel } from '../../components/EtaLabel'
import type { Eta } from '../../types'

// 08:30 in Europe/Paris, the test time zone
const time = new Date('2026-12-14T07:30:00Z')

describe('EtaLabel', () => {
  it.each<[Eta, string]>([
    [{ kind: 'atStop' }, "À l'arrêt"],
    [{ kind: 'imminent' }, 'Imminent'],
    [{ kind: 'minutes', minutes: 7 }, '7 min'],
    [{ kind: 'later' }, '08:30'],
  ])('shows %j as "%s"', (eta, text) => {
    render(<EtaLabel eta={eta} time={time} />)

    expect(screen.getByText(text)).toHaveClass('eta')
  })
})
