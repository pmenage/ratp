# Prochains bus — Vélizy

Petit site 100 % front (React + Vite) qui affiche les **3 prochains passages en temps réel** à un arrêt de bus, pensé pour le téléphone.

Configuré pour le **bus 6140 à Vélizy 2, direction Pont de Sèvres** (zone d'arrêt `462927`, ligne `C00048`).

## Comment ça marche

- Les horaires viennent de l'API **SIRI-Lite Stop Monitoring** de [PRIM (Île-de-France Mobilités)](https://prim.iledefrance-mobilites.fr/), appelée directement depuis le navigateur (l'API autorise le CORS).
- Les noms et couleurs des lignes viennent du [référentiel des lignes](https://data.iledefrance-mobilites.fr/explore/dataset/referentiel-des-lignes/) en open data (sans clé).
- Données rafraîchies toutes les 30 s quand l'appli est ouverte (pause quand l'onglet est en arrière-plan), compte à rebours mis à jour chaque seconde.

### Et la clé API ?

Elle **n'est pas dans le code**. Au premier lancement, l'appli demande la clé et la garde dans le `localStorage` du téléphone. Le site peut donc être public sur GitHub Pages sans exposer la clé.

Clé gratuite à créer sur PRIM : *Mon compte → Mon jeton API*.

## Changer d'arrêt

- Soit modifier `DEFAULT_STOP` dans [`src/config.ts`](src/config.ts) (arrêt, ligne, direction),
- soit ouvrir le site avec des paramètres : `?stop=2159&name=Mairie%20de%20Vélizy&line=C00051&dir=Clamart` (`line` et `dir` sont facultatifs).

L'identifiant de ligne est la colonne `id_line` du [référentiel des lignes](https://data.iledefrance-mobilites.fr/explore/dataset/referentiel-des-lignes/). La direction est cherchée dans la destination affichée, sans tenir compte des accents ni des majuscules.

L'identifiant est la colonne `arrid` du jeu de données [Arrêts](https://data.iledefrance-mobilites.fr/explore/dataset/arrets/) (filtrer sur `arrtown = Vélizy-Villacoublay`). Attention, un même nom d'arrêt a souvent un identifiant par sens/quai. On peut aussi passer un identifiant SIRI complet, par ex. `?stop=STIF:StopArea:SP:XXXXX:`.

## Développement

```bash
npm install
npm run dev
```

## Mise en ligne

Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publie le site à chaque push sur `main`. À faire une fois : dans le dépôt GitHub, *Settings → Pages → Source : GitHub Actions*.

Astuce : sur le téléphone, « Ajouter à l'écran d'accueil » pour l'ouvrir comme une appli.
