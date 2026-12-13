// Direct calls from the browser:
// - PRIM (real-time data, API key required): https://prim.iledefrance-mobilites.fr
// - IDFM open data (line reference data, no key): https://data.iledefrance-mobilites.fr
// Both APIs allow CORS, so no server is needed.
//
// Error messages are shown to the user, hence in French.

const PRIM_URL = 'https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring'
const LINES_URL =
  'https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/referentiel-des-lignes/records'

export type Departure = {
  lineId: string // e.g. "C01200"
  destination: string
  direction: string
  time: Date // expected time at the stop
  aimed?: Date // scheduled time
  atStop: boolean
}

export type LineInfo = {
  name: string
  color: string
  textColor: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message)
  }
}

/** "23178" -> "STIF:StopPoint:Q:23178:"; a full SIRI identifier is kept as is. */
export function toMonitoringRef(stop: string): string {
  return /^\d+$/.test(stop) ? `STIF:StopPoint:Q:${stop}:` : stop
}

/** SIRI-Lite fields are either a string, {value} or [{value}]. */
function text(x: unknown): string {
  if (x == null) return ''
  if (typeof x === 'string') return x
  if (Array.isArray(x)) return text(x[0])
  if (typeof x === 'object' && 'value' in x) return text((x as { value: unknown }).value)
  return ''
}

function date(x: unknown): Date | undefined {
  const s = text(x)
  if (!s) return undefined
  const d = new Date(s)
  return isNaN(d.getTime()) ? undefined : d
}

/** Lowercase without accents, to compare stop names. */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/** "STIF:Line::C01200:" -> "C01200" */
function lineCode(ref: string): string {
  const m = ref.match(/C\d{5}/)
  return m ? m[0] : ref
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any

export async function fetchDepartures(stop: string, apiKey: string): Promise<Departure[]> {
  const url = `${PRIM_URL}?MonitoringRef=${encodeURIComponent(toMonitoringRef(stop))}`
  const res = await fetch(url, { headers: { apikey: apiKey, Accept: 'application/json' } })

  if (res.status === 401 || res.status === 403) throw new ApiError('Clé API refusée', res.status)
  if (res.status === 429) throw new ApiError('Quota API dépassé, réessaie plus tard', 429)
  if (!res.ok) throw new ApiError(`Erreur PRIM (${res.status})`, res.status)

  const data: Json = await res.json()
  const deliveries: Json[] = data?.Siri?.ServiceDelivery?.StopMonitoringDelivery ?? []
  const visits: Json[] = deliveries.flatMap((d) => d?.MonitoredStopVisit ?? [])

  const departures: Departure[] = []
  for (const v of visits) {
    const j = v?.MonitoredVehicleJourney ?? {}
    const call = j.MonitoredCall ?? {}
    const time =
      date(call.ExpectedDepartureTime) ??
      date(call.ExpectedArrivalTime) ??
      date(call.AimedDepartureTime) ??
      date(call.AimedArrivalTime)
    if (!time) continue
    departures.push({
      lineId: lineCode(text(j.LineRef)),
      destination:
        text(call.DestinationDisplay) || text(j.DestinationName) || text(j.DirectionName) || '—',
      direction: text(j.DirectionName),
      time,
      aimed: date(call.AimedDepartureTime) ?? date(call.AimedArrivalTime),
      atStop: call.VehicleAtStop === true,
    })
  }

  return departures.sort((a, b) => a.time.getTime() - b.time.getTime())
}

/** Short name and colors of each line, from the open data reference (no key). */
export async function fetchLines(ids: string[]): Promise<Record<string, LineInfo>> {
  if (ids.length === 0) return {}
  const where = `id_line in (${ids.map((id) => `"${id}"`).join(',')})`
  const url = `${LINES_URL}?select=id_line,shortname_line,colourweb_hexa,textcolourweb_hexa&limit=100&where=${encodeURIComponent(where)}`
  const res = await fetch(url)
  if (!res.ok) return {}
  const data: Json = await res.json()
  const out: Record<string, LineInfo> = {}
  for (const r of data?.results ?? []) {
    out[r.id_line] = {
      name: r.shortname_line,
      color: r.colourweb_hexa ? `#${r.colourweb_hexa}` : '#0b1f3a',
      textColor: r.textcolourweb_hexa ? `#${r.textcolourweb_hexa}` : '#fff',
    }
  }
  return out
}
