import type { LineInfo, StopSettings } from '../types'

type Props = {
  settings: StopSettings
  lines: Record<string, LineInfo>
}

export function StopHeader({ settings, lines }: Props) {
  const lineNames = settings.lines.map((id) => lines[id]?.name ?? id)
  const parts: string[] = []
  if (lineNames.length > 0) {
    parts.push(`Bus ${lineNames.join(', ')}`)
  }
  const towards = settings.arrival ?? settings.direction
  if (towards) {
    parts.push(`vers ${towards}`)
  }

  return (
    <header>
      <p className="label">Prochains passages</p>
      <h1>{settings.stopName}</h1>
      {parts.length > 0 && <p className="muted subtitle">{parts.join(' · ')}</p>}
    </header>
  )
}
