import type { ApiErrorKind } from '../types'

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    readonly status?: number,
  ) {
    super(`PRIM API error: ${kind}${status ? ` (${status})` : ''}`)
    this.name = 'ApiError'
  }
}
