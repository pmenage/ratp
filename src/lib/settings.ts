import { DEFAULT_STOP } from '../config'
import type { StopSettings } from '../types'

/** "C00048, C00049" -> ["C00048", "C00049"] */
function parseLines(value: string): string[] {
  return value
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id !== '')
}

const STOP_PARAMS = ['stop', 'name', 'lines', 'dir']

/**
 * Reads the stop settings from the URL (?stop=&name=&lines=&dir=), or null
 * without any of these parameters: the profile then decides what to show.
 * Missing parameters fall back to DEFAULT_STOP. When a custom stop is given,
 * the default line and direction filters are not applied.
 */
export function readStopSettings(search: string): StopSettings | null {
  const params = new URLSearchParams(search)
  if (!STOP_PARAMS.some((name) => params.has(name))) {
    return null
  }
  const stopId = params.get('stop')
  if (stopId === null) {
    return {
      stopId: DEFAULT_STOP.stopId,
      stopName: params.get('name') ?? DEFAULT_STOP.stopName,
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
