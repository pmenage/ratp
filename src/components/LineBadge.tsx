import type { LineInfo } from '../types'

type Props = {
  lineId: string
  line?: LineInfo
}

export function LineBadge({ lineId, line }: Props) {
  if (!line) {
    return <span className="badge">{lineId}</span>
  }

  return (
    <span className="badge" style={{ background: line.color, color: line.textColor }}>
      {line.name}
    </span>
  )
}
