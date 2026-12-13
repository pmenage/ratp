import { describe, expect, it } from 'vitest'
import { normalize } from '../../lib/normalize'

describe('normalize', () => {
  it('removes accents and lowercases', () => {
    expect(normalize('PONT DE SÈVRES')).toBe('pont de sevres')
    expect(normalize('Vélizy à Clamart')).toBe('velizy a clamart')
  })

  it('leaves plain text unchanged apart from case', () => {
    expect(normalize('Robinson RER')).toBe('robinson rer')
  })
})
