import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../lines'
import { jsonResponse } from '../../test-utils/fixtures'

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockReset()
})

describe('fetchLines', () => {
  it('does not call the API for an empty list', async () => {
    expect(await fetchLines([])).toEqual({})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('queries the requested line ids without any API key', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [] }))

    await fetchLines(['C00048', 'C01200'])

    const [url, init] = fetchMock.mock.calls[0]
    expect(decodeURIComponent(url)).toContain('id_line in ("C00048","C01200")')
    expect(init.headers).toBeUndefined()
  })

  it('only puts plain ids in the query', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [] }))

    await fetchLines(['C00048', 'C1") or ("x', ''])

    const [url] = fetchMock.mock.calls[0]
    expect(decodeURIComponent(url)).toContain('id_line in ("C00048")')
  })

  it('does not call the API when no id is valid', async () => {
    expect(await fetchLines(['"bad"'])).toEqual({})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('maps records to names and colors, with fallbacks', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        results: [
          {
            id_line: 'C00048',
            shortname_line: '6140',
            colourweb_hexa: 'ff5a00',
            textcolourweb_hexa: 'ffffff',
          },
          {
            id_line: 'C01200',
            shortname_line: '179',
            colourweb_hexa: null,
            textcolourweb_hexa: null,
          },
        ],
      }),
    )

    expect(await fetchLines(['C00048', 'C01200'])).toEqual({
      C00048: { name: '6140', color: '#ff5a00', textColor: '#ffffff' },
      C01200: { name: '179', color: '#0b1f3a', textColor: '#fff' },
    })
  })

  it('returns an empty map on HTTP errors', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500))

    expect(await fetchLines(['C00048'])).toEqual({})
  })

  it('returns an empty map when results are missing', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}))

    expect(await fetchLines(['C00048'])).toEqual({})
  })
})
