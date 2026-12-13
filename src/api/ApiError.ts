import type { ApiErrorKind } from '../types'

export class ApiError extends Error {
  constructor(
    public kind: ApiErrorKind,
    public status?: number,
  ) {
    super(`PRIM API error: ${kind}${status ? ` (${status})` : ''}`)
  }
}
