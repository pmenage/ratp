import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../ApiError'
import { fetchDepartures } from '../prim'
import { inMinutes, jsonResponse, makeSiriResponse, makeVisit } from '../../test-utils/fixtures'

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockReset()
})

describe('fetchDepartures', () => {
  it('calls PRIM with the monitoring ref and the key in a header', async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeSiriResponse([])))

    await fetchDepartures('STIF:StopArea:SP:462927:', 'secret-key')

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(
      'https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?MonitoringRef=STIF%3AStopArea%3ASP%3A462927%3A',
    )
    expect(url).not.toContain('secret-key')
    expect(init.headers.apikey).toBe('secret-key')
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('maps visits to departures sorted by time', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        makeSiriResponse([
          makeVisit({ line: 'C01200', destination: 'Robinson RER', expected: inMinutes(12) }),
          makeVisit({ line: 'C00048', expected: inMinutes(3), aimed: inMinutes(1), atStop: true }),
        ]),
      ),
    )

    const departures = await fetchDepartures('462927', 'key')

    expect(departures).toEqual([
      {
        lineId: 'C00048',
        destination: 'Pont de Sèvres',
        direction: 'Pont de Sèvres',
        time: inMinutes(3),
        aimed: inMinutes(1),
        atStop: true,
      },
      {
        lineId: 'C01200',
        destination: 'Robinson RER',
        direction: 'Robinson RER',
        time: inMinutes(12),
        aimed: inMinutes(12),
        atStop: false,
      },
    ])
  })

  it('falls back to arrival and aimed times, and to other destination fields', async () => {
    const visit = {
      MonitoredVehicleJourney: {
        LineRef: { value: 'STIF:Line::C00048:' },
        DirectionName: [{ value: 'Direction only' }],
        MonitoredCall: { AimedArrivalTime: inMinutes(7).toISOString() },
      },
    }
    fetchMock.mockResolvedValue(jsonResponse(makeSiriResponse([visit])))

    const [departure] = await fetchDepartures('462927', 'key')

    expect(departure.time).toEqual(inMinutes(7))
    expect(departure.destination).toBe('Direction only')
  })

  it('skips visits without any time', async () => {
    const visit = { MonitoredVehicleJourney: { MonitoredCall: {} } }
    fetchMock.mockResolvedValue(jsonResponse(makeSiriResponse([visit])))

    expect(await fetchDepartures('462927', 'key')).toEqual([])
  })

  it('returns an empty list when the response has no delivery', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}))

    expect(await fetchDepartures('462927', 'key')).toEqual([])
  })

  it.each([
    [401, 'unauthorized'],
    [403, 'unauthorized'],
    [429, 'quota'],
    [500, 'http'],
  ])('throws an ApiError for HTTP %i', async (status, kind) => {
    fetchMock.mockResolvedValue(jsonResponse({}, status))

    const error = await fetchDepartures('462927', 'key').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.kind).toBe(kind)
    expect(error.status).toBe(status)
  })

  it('lets the caller cancel the request, without reporting a network error', async () => {
    const controller = new AbortController()
    fetchMock.mockImplementation((_url, init) => {
      controller.abort()
      return Promise.reject(init.signal.reason)
    })

    const error = await fetchDepartures('462927', 'key', controller.signal).catch((e) => e)

    expect(error).not.toBeInstanceOf(ApiError)
    expect(error.name).toBe('AbortError')
  })

  it('throws a network ApiError when fetch fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const error = await fetchDepartures('462927', 'key').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.kind).toBe('network')
  })
})
