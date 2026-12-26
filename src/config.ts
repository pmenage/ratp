import type { StopSettings, Trip } from './types'

// Stops shown by the app. For each stop:
//
// - stopId: stop id (`arrid` column of the IDFM "arrets" dataset) or a full SIRI
//   identifier. An `arrid` is a single platform, so it already implies the
//   direction of travel.
// - lines: IDFM line ids (`id_line` in "referentiel-des-lignes"); empty = all lines.
// - direction: text searched in the destination (accents and case ignored);
//   empty = all directions.
// - arrival: where the traveller gets off, only displayed.
//
// The URL can also set the stop, whatever the profile (see lib/settings.ts).

// Profile X: opens directly on this stop.
export const DEFAULT_STOP: StopSettings = {
  stopId: '42009',
  stopName: 'Dewoitine',
  lines: ['C00048'], // bus 6140
  direction: 'Pont de Sèvres',
}

// Profile F: picks one of these trips. The buses are not filtered on their
// destination, because a bus with a shorter route may still serve the arrival.
export const TRIPS: Trip[] = [
  {
    id: 'subb-marcel-sembat',
    line: { name: 'SUBB N', color: '#8e6538', textColor: '#ffffff' },
    note: 'Boucle nord Boulogne · gratuit',
    stop: {
      stopId: '427352',
      stopName: 'Marcel Sembat',
      lines: ['C01353'],
      direction: '',
      arrival: 'Rond-Point André Malraux',
    },
  },
  {
    id: '52-denfert-rochereau',
    line: { name: '52', color: '#82c8e6', textColor: '#000000' },
    stop: {
      stopId: '25423',
      stopName: 'Denfert Rochereau',
      lines: ['C01090'],
      direction: '',
      arrival: 'Porte Molitor',
    },
  },
  {
    id: '52-porte-molitor',
    line: { name: '52', color: '#82c8e6', textColor: '#000000' },
    stop: {
      stopId: '39564',
      stopName: 'Porte Molitor',
      lines: ['C01090'],
      direction: '',
      arrival: 'Denfert Rochereau',
    },
  },
  {
    id: '123-rue-du-point-du-jour',
    line: { name: '123', color: '#00643c', textColor: '#ffffff' },
    stop: {
      stopId: '40822',
      stopName: 'Rue du Point du Jour',
      lines: ['C01152'],
      direction: '',
      arrival: 'Jean Jaurès',
    },
  },
]

// Number of departures shown
export const DEPARTURE_COUNT = 3

// Data refresh interval (ms)
export const REFRESH_MS = 30_000
