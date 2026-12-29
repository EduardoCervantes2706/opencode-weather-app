# AGENTS.md

## Repo snapshot
- Small Bun + TypeScript CLI. Entrypoint: `src/index.ts` -> `src/presentation/menu.ts` (menu/flow), `src/actions/*` (user actions), `src/api/*` (Open-Meteo), `src/storage/*` (JSON persistence), `src/types/*`, `src/utils/*`. The `src/` layout follows `references/file-structure.md`.
- No tests, CI, or extra workspaces/config beyond root files. Package manager/runtime: Bun (`bun.lock` present). Do not hand-edit `node_modules/`.

## Commands (verified)
- Install deps: `bun install`
- Run app: `bun run index.ts` (or `bun run start`)
- Typecheck: `bun run typecheck` (runs `bun check`)
- Build binary: `bun run build` (`bun build ./index.ts --compile --outfile weather`)

No lint/format/test scripts are configured in `package.json`. Do not invent them; if you add one, wire it in `package.json`.

## Code & config constraints
- ESM project (`"type": "module"`). TS is strict with bundler-style resolution (`moduleResolution: bundler`, `allowImportingTsExtensions: true`, `verbatimModuleSyntax: true`, `noEmit: true`); keep imports/type syntax compatible with these settings.
- Types come from Bun (`tsconfig` sets `"types": ["bun"]`).

## Product/behavior (implemented)
- Spanish console weather CLI (menu 1-8, no gaps): 1 default-city weather, 2 all saved cities, 3 search+add city, 4 delete city, 5 set default city, 6 toggle °C/°F, 7 7-day forecast for default city, 8 exit.
- Data source is Open-Meteo (no API key): geocode first, then forecast.
  - Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=10&language=es&format=json` (up to 10 matches; when adding a city the user picks from matches if ambiguous)
  - Forecast (current): `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m&temperature_unit=<celsius|fahrenheit>`
  - Forecast (7-day daily): `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=<celsius|fahrenheit>&timezone=auto&forecast_days=7`
- Local persistence is `weather-data.json` in the project root (gitignored); schema `{ defaultCity, cities: [{name,country,latitude,longitude}], unit }`. `src/storage/` is the only disk layer (`dataFile.ts` handles reads/writes; `citiesStorage.ts` and `settingsStorage.ts` expose domain operations).

## When changing things
- Keep CLI/menu text and behavior aligned with `README.md` unless the user asks otherwise.
- If you change commands/behavior/storage, update `README.md`, `package.json` scripts, and this file together.

## Revisiones
- Se implementa el archivo @ideas-revision.md para hacer mejoras en la app. 
