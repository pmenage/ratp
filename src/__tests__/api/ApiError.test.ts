import { describe, expect, it } from 'vitest'
import { ApiError } from '../../api/ApiError'

describe('ApiError', () => {
  it('keeps the kind and status', () => {
    const error = new ApiError('quota', 429)

    expect(error).toBeInstanceOf(Error)
    expect(error.kind).toBe('quota')
    expect(error.status).toBe(429)
    expect(error.message).toBe('PRIM API error: quota (429)')
  })

  it('works without a status', () => {
    const error = new ApiError('network')

    expect(error.status).toBeUndefined()
    expect(error.message).toBe('PRIM API error: network')
  })
})
