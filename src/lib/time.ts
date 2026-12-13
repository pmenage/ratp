/** "08:05" */
export function formatClock(date: Date): string {
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

/** "08:05:42" */
export function formatClockWithSeconds(date: Date): string {
  return date.toLocaleTimeString('fr-FR')
}
