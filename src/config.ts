// Arrêt affiché, modifiable ici ou via l'URL :
//   ?stop=<id>&name=<nom>&line=<id ligne>&dir=<direction>
//
// - stop : identifiant d'arrêt (colonne arrid du jeu « arrets ») ou identifiant
//   SIRI complet. Ici la zone d'arrêt Vélizy 2, qui regroupe tous ses quais.
// - line : identifiant IDFM de la ligne (id_line du « référentiel des lignes »),
//   vide = toutes les lignes.
// - direction : texte cherché dans la destination (accents et casse ignorés),
//   vide = toutes les directions.
export const DEFAULT_STOP = {
  id: 'STIF:StopArea:SP:462927:',
  name: 'Vélizy 2',
  line: 'C00048', // bus 6140
  direction: 'Pont de Sèvres',
}

// Nombre de passages affichés
export const NB_PASSAGES = 3

// Fréquence de rafraîchissement des données (ms)
export const REFRESH_MS = 30_000
