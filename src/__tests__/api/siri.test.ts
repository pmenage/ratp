import { describe, expect, it } from 'vitest'
import { readDate, readLineCode, readText, toMonitoringRef } from '../../api/siri'

describe('readText', () => {
  it('reads a plain string', () => {
    expect(readText('Vélizy 2')).toBe('Vélizy 2')
  })

  it('reads a {value} object', () => {
    expect(readText({ value: 'Pont de Sèvres' })).toBe('Pont de Sèvres')
  })

  it('reads the first item of a [{value}] array', () => {
    expect(readText([{ value: 'First' }, { value: 'Second' }])).toBe('First')
  })

  it('returns an empty string for missing or unknown values', () => {
    expect(readText(undefined)).toBe('')
    expect(readText(null)).toBe('')
    expect(readText([])).toBe('')
    expect(readText(42)).toBe('')
    expect(readText({ other: 'x' })).toBe('')
  })
})

describe('readDate', () => {
  it('parses an ISO date', () => {
    expect(readDate('2026-12-14T08:00:00.000+01:00')?.toISOString()).toBe(
      '2026-12-14T07:00:00.000Z',
    )
  })

  it('returns undefined for missing or invalid dates', () => {
    expect(readDate(undefined)).toBeUndefined()
    expect(readDate('')).toBeUndefined()
    expect(readDate('not a date')).toBeUndefined()
  })
})

describe('readLineCode', () => {
  it('extracts the line code from a SIRI line reference', () => {
    expect(readLineCode('STIF:Line::C01200:')).toBe('C01200')
  })

  it('returns the reference unchanged when it has no line code', () => {
    expect(readLineCode('unknown')).toBe('unknown')
  })
})

describe('toMonitoringRef', () => {
  it('turns a numeric stop id into a stop point reference', () => {
    expect(toMonitoringRef('23178')).toBe('STIF:StopPoint:Q:23178:')
  })

  it('keeps a full SIRI identifier as is', () => {
    expect(toMonitoringRef('STIF:StopArea:SP:462927:')).toBe('STIF:StopArea:SP:462927:')
  })
})
