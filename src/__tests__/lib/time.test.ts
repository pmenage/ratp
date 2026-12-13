import { describe, expect, it } from 'vitest'
import { formatClock, formatClockWithSeconds } from '../../lib/time'

// Tests run in the Europe/Paris time zone (see vite.config.ts).
const date = new Date('2026-12-14T07:05:42Z')

describe('formatClock', () => {
  it('formats hours and minutes in French', () => {
    expect(formatClock(date)).toBe('08:05')
  })
})

describe('formatClockWithSeconds', () => {
  it('formats hours, minutes and seconds in French', () => {
    expect(formatClockWithSeconds(date)).toBe('08:05:42')
  })
})
