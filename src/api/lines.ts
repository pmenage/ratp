// Line names and colors from the IDFM open data line reference (no key needed).

import type { LineInfo } from '../types'
import { withTimeout } from './signals'

const LINES_URL =
  'https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/referentiel-des-lignes/records'

const TIMEOUT_MS = 10_000

// Line ids come from the URL and the API: only plain ids go into the query.
const VALID_ID = /^[A-Za-z0-9]+$/
const DEFAULT_COLOR = '#0b1f3a'
const DEFAULT_TEXT_COLOR = '#fff'

type LineRecord = {
  id_line: string
  shortname_line: string
  colourweb_hexa: string | null
  textcolourweb_hexa: string | null
}

function toHex(value: string | null, fallback: string): string {
  if (!value) {
    return fallback
  }
  return `#${value}`
}

export async function fetchLines(ids: string[]): Promise<Record<string, LineInfo>> {
  const validIds = ids.filter((id) => VALID_ID.test(id))
  if (validIds.length === 0) {
    return {}
  }
  const where = `id_line in (${validIds.map((id) => `"${id}"`).join(',')})`
  const select = 'id_line,shortname_line,colourweb_hexa,textcolourweb_hexa'
  const url = `${LINES_URL}?select=${select}&limit=100&where=${encodeURIComponent(where)}`

  const res = await fetch(url, { signal: withTimeout(undefined, TIMEOUT_MS) })
  if (!res.ok) {
    return {}
  }
  const data: { results?: LineRecord[] } = await res.json()

  const lines: Record<string, LineInfo> = {}
  for (const record of data.results ?? []) {
    lines[record.id_line] = {
      name: record.shortname_line,
      color: toHex(record.colourweb_hexa, DEFAULT_COLOR),
      textColor: toHex(record.textcolourweb_hexa, DEFAULT_TEXT_COLOR),
    }
  }
  return lines
}
