// Arrêt affiché. Pour en changer, remplacer STOP_ID par l'identifiant
// trouvé dans le jeu de données « arrets » d'IDFM (colonne arrid),
// ou ouvrir l'appli avec ?stop=<arrid> dans l'URL.
export const DEFAULT_STOP = {
  id: '23178',
  name: 'Vélizy 2',
}

// Nombre de passages affichés
export const NB_PASSAGES = 3

// Fréquence de rafraîchissement des données (ms)
export const REFRESH_MS = 30_000
