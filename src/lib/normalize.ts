// Combining marks (accents) that NFD splits off from their letter
const DIACRITICS = /\p{M}/gu

/** Lowercase without accents, to compare stop names. */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(DIACRITICS, '').toLowerCase()
}
