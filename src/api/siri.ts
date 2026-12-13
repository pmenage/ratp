// Helpers to read SIRI-Lite JSON, where fields are either a string,
// {value} or [{value}].

export function readText(x: unknown): string {
  if (x == null) {
    return ''
  }
  if (typeof x === 'string') {
    return x
  }
  if (Array.isArray(x)) {
    return readText(x[0])
  }
  if (typeof x === 'object' && 'value' in x) {
    return readText((x as { value: unknown }).value)
  }
  return ''
}

export function readDate(x: unknown): Date | undefined {
  const s = readText(x)
  if (!s) {
    return undefined
  }
  const d = new Date(s)
  if (isNaN(d.getTime())) {
    return undefined
  }
  return d
}

/** "STIF:Line::C01200:" -> "C01200" */
export function readLineCode(ref: string): string {
  const match = ref.match(/C\d{5}/)
  if (!match) {
    return ref
  }
  return match[0]
}

/** "23178" -> "STIF:StopPoint:Q:23178:"; a full SIRI identifier is kept as is. */
export function toMonitoringRef(stop: string): string {
  if (/^\d+$/.test(stop)) {
    return `STIF:StopPoint:Q:${stop}:`
  }
  return stop
}
