# Next buses — Vélizy

A small front-end-only site (React + Vite) that shows the **next 3 departures** at a bus stop, designed for a phone. The interface is in French.

The home page asks who uses the app, along with the API key:

- **X** goes straight to **bus 6140 at Dewoitine, towards Pont de Sèvres**;
- **F** picks a trip each time the app is opened:

| Bus                   | From                 | To                       |
| --------------------- | -------------------- | ------------------------ |
| SUBB North loop, free | Marcel Sembat        | Rond-Point André Malraux |
| 52                    | Denfert Rochereau    | Porte Molitor            |
| 52                    | Porte Molitor        | Denfert Rochereau        |
| 123                   | Rue du Point du Jour | Jean Jaurès              |

The profile is remembered on the phone and can be changed at the bottom of each page.

Two things to know about the data (checked in December 2026): the 6140 does not serve Dewoitine on Saturdays, and the SUBB only publishes scheduled times, not real-time ones.

## How it works

- Departures come from the **SIRI-Lite Stop Monitoring** API of [PRIM (Île-de-France Mobilités)](https://prim.iledefrance-mobilites.fr/), called directly from the browser (the API allows CORS).
- Line names and colors come from the [line reference dataset](https://data.iledefrance-mobilites.fr/explore/dataset/referentiel-des-lignes/) on IDFM open data (no key).
- Data is refreshed every 30 s while the app is open (paused when the tab is in the background); the countdown updates every second.

### What about the API key?

It is **not in the code**. On first launch, the app asks for the key and stores it in the phone's `localStorage`. The site can therefore be public on GitHub Pages without exposing the key.

Get a free key on PRIM: _My account → My API token_.

Hardening of the published site:

- a Content Security Policy (added at build time in [`vite.config.ts`](vite.config.ts)) only allows scripts from the site itself and network calls to the two IDFM APIs, so an injected script could not send the key elsewhere;
- `no-referrer` policy, and the key is sent in a header, never in a URL.

Note: on GitHub Pages, all project sites of one account share the same origin (`<user>.github.io`), hence the same `localStorage`. Only publish your own code there.

## Icon

The app has its own icon (a bus seen from the front), used as the browser tab favicon and when the site is added to the home screen:

- [`public/favicon.svg`](public/favicon.svg): favicon (with `favicon-32.png` as a fallback)
- `public/apple-touch-icon.png`: iPhone home screen
- [`public/manifest.webmanifest`](public/manifest.webmanifest) with `icon-192.png` and `icon-512.png`: Android home screen; the app then opens full screen, without the browser bar

The PNG files are generated from the SVG sources with [`icons/generate.sh`](icons/generate.sh) (macOS).

## Changing the stop

- Either edit `DEFAULT_STOP` (profile X) or `TRIPS` (profile F) in [`src/config.ts`](src/config.ts),
- or open the site with query parameters: `?stop=2159&name=Mairie%20de%20Vélizy&lines=C00051,C00043&dir=Clamart` (`lines`, comma-separated, and `dir` are optional). The URL then wins over the profile.

The stop id is the `arrid` column of the [stops dataset](https://data.iledefrance-mobilites.fr/explore/dataset/arrets/) (filter on `arrtown = Vélizy-Villacoublay`). A stop name often has one id per direction/platform; you can instead pass a full SIRI identifier such as a stop area, e.g. `?stop=STIF:StopArea:SP:462927:`. Stop areas are listed in the [relations dataset](https://data.iledefrance-mobilites.fr/explore/dataset/relations/) (`zdaid` column).

The line id is the `id_line` column of the [line reference dataset](https://data.iledefrance-mobilites.fr/explore/dataset/referentiel-des-lignes/). The direction is matched against the displayed destination, ignoring accents and case.

## Project structure

Logic and display are kept apart:

- `src/api/` — HTTP calls (PRIM real-time API, IDFM open data) and SIRI parsing
- `src/lib/` — pure functions: settings from the URL, filtering, ETA and delay computation, formatting
- `src/hooks/` — React state and effects (API key, profile, polling, line info, clock); `useDepartureBoard` composes them
- `src/components/` — presentational components, one per file; all user-facing (French) text lives here

Conventions: no default exports (except `vite.config.ts`, which Vite requires), no single-line `if (...) return`, one component per file. They are checked by the linter (see below).

## Development

```bash
npm install
npm run dev
```

## Tests

Unit tests use [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/), with jsdom as the browser environment. Each source file has its test in a `__tests__` folder next to it, with the same name plus `.test`:

```
src/lib/departures.ts        → src/lib/__tests__/departures.test.ts
src/components/SetupForm.tsx → src/components/__tests__/SetupForm.test.tsx
src/config.ts                → src/__tests__/config.test.ts
```

`__tests__` folders only contain tests (`types.ts` has none: it has no runtime code). Shared test data and setup live in `src/test-utils/`. Tests run in the `Europe/Paris` time zone so formatted times are stable.

```bash
npm test               # run once
npm run test:watch     # re-run on change
npm run test:coverage  # with a coverage report
```

## Code quality

- [oxlint](https://oxc.rs/docs/guide/usage/linter.html) ([`.oxlintrc.json`](.oxlintrc.json)) enforces the project conventions: no default exports (except `vite.config.ts`), braces on every `if`, one component per file, React hooks rules, no `any`. ESLint is not used because `typescript-eslint` does not support TypeScript 7 yet.
- [Prettier](https://prettier.io/) ([`.prettierrc.json`](.prettierrc.json)) formats the code: no semicolons, single quotes, 100 columns.

```bash
npm run lint           # check the conventions
npm run format         # format every file
npm run format:check   # check formatting without changing files
```

## Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs the linter, the format check, the tests and the build on every pull request. The deployment workflow also runs the tests, so a failing test never gets published.

[Dependabot](.github/dependabot.yml) opens weekly pull requests to update npm packages and GitHub Actions; CI checks them like any other PR.

## Deployment

The [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) workflow publishes the site on every push to `main`. One-time setup: in the GitHub repository, _Settings → Pages → Source: GitHub Actions_.

Tip: on the phone, use "Add to Home Screen" to open it like an app.
