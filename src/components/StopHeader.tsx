import type { StopSettings } from '../types'

type Props = {
  settings: StopSettings
  lineName?: string
}

export function StopHeader({ settings, lineName }: Props) {
  const parts: string[] = []
  if (settings.line) {
    parts.push(`Bus ${lineName ?? settings.line}`)
  }
  if (settings.direction) {
    parts.push(`vers ${settings.direction}`)
  }

  return (
    <header>
      <p className="label">Prochains passages</p>
      <h1>{settings.stopName}</h1>
      {parts.length > 0 && <p className="muted subtitle">{parts.join(' · ')}</p>}
    </header>
  )
}
