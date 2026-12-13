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

export type StopSettings = {
  stopId: string
  stopName: string
  lines: string[] // empty = all lines
  direction: string // empty = all directions
}

export type ApiErrorKind = 'unauthorized' | 'quota' | 'http' | 'network'

export type Eta =
  | { kind: 'atStop' }
  | { kind: 'imminent' }
  | { kind: 'minutes'; minutes: number }
  | { kind: 'later' } // one hour or more: show the clock time instead
