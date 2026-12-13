import { useEffect, useState } from 'react'
import { fetchLines } from '../api/lines'
import type { LineInfo } from '../types'

/** Names and colors of the given lines, each fetched once. */
export function useLineInfo(lineIds: string[]): Record<string, LineInfo> {
  const [lines, setLines] = useState<Record<string, LineInfo>>({})
  const missingKey = lineIds.filter((id) => !lines[id]).join(',')

  useEffect(() => {
    if (!missingKey) {
      return
    }
    fetchLines(missingKey.split(','))
      .then((info) => setLines((previous) => ({ ...previous, ...info })))
      .catch(() => {
        // Line names are cosmetic: the line id is shown instead.
      })
  }, [missingKey])

  return lines
}
