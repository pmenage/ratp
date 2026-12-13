/**
 * A signal that aborts after `timeoutMs`, or as soon as `signal` aborts.
 *
 * AbortSignal.any only exists from Safari / iOS 17.4, while the app targets
 * iOS 16.4+, so older browsers get an equivalent built by hand.
 */
export function withTimeout(signal: AbortSignal | undefined, timeoutMs: number): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutMs)
  if (!signal) {
    return timeout
  }
  if (typeof AbortSignal.any === 'function') {
    return AbortSignal.any([signal, timeout])
  }

  const controller = new AbortController()
  for (const source of [signal, timeout]) {
    if (source.aborted) {
      controller.abort(source.reason)
      break
    }
    source.addEventListener('abort', () => controller.abort(source.reason), { once: true })
  }
  return controller.signal
}
