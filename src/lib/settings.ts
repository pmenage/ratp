import { DEFAULT_STOP } from '../config'
import type { StopSettings } from '../types'

/**
 * Reads the stop settings from the URL (?stop=&name=&line=&dir=),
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
      line: params.get('line') ?? DEFAULT_STOP.line,
      direction: params.get('dir') ?? DEFAULT_STOP.direction,
    }
  }
  return {
    stopId,
    stopName: params.get('name') ?? stopId,
    line: params.get('line') ?? '',
    direction: params.get('dir') ?? '',
  }
}
