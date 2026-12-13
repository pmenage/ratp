// Stop shown by the app. Change it here or through the URL:
//   ?stop=<id>&name=<name>&line=<line id>&dir=<direction>
//
// - id: stop id (`arrid` column of the IDFM "arrets" dataset) or a full SIRI
//   identifier. Here the Vélizy 2 stop area, which groups all its platforms.
// - line: IDFM line id (`id_line` in "referentiel-des-lignes"); empty = all lines.
// - direction: text searched in the destination (accents and case ignored);
//   empty = all directions.
export const DEFAULT_STOP = {
  id: 'STIF:StopArea:SP:462927:',
  name: 'Vélizy 2',
  line: 'C00048', // bus 6140
  direction: 'Pont de Sèvres',
}

// Number of departures shown
export const DEPARTURE_COUNT = 3

// Data refresh interval (ms)
export const REFRESH_MS = 30_000
