import { DEFAULT_STOP } from '../config'
import type { StopSettings } from '../types'

/** "C00048, C01200" -> ["C00048", "C01200"] */
function parseLines(value: string): string[] {
  return value
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id !== '')
}

/**
 * Reads the stop settings from the URL (?stop=&name=&lines=&dir=),
 * falling back to DEFAULT_STOP. When a custom stop is given, the default
 * line and direction filters are not applied.
 */
export function readStopSettings(search: string): StopSettings {
  const params = new URLSearchParams(search)
  const stopId = params.get('stop')
  if (stopId === null) {
    return {
      stopId: DEFAULT_STOP.id,
      stopName: params.get('name') ?? DEFAULT_STOP.name,
      lines: parseLines(params.get('lines') ?? DEFAULT_STOP.lines.join(',')),
      direction: params.get('dir') ?? DEFAULT_STOP.direction,
    }
  }
  return {
    stopId,
    stopName: params.get('name') ?? stopId,
    lines: parseLines(params.get('lines') ?? ''),
    direction: params.get('dir') ?? '',
  }
}
