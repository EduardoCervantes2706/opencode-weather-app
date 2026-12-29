# AGENTS.md

## Repo snapshot
- Small Bun + TypeScript CLI project (single entrypoint: `index.ts`); currently a scaffold (`console.log` only).
- No `src/` layout, tests, CI, or extra workspaces/config beyond the root files.
- Package manager/runtime: Bun (`bun.lock` present). `node_modules/` is checked into the working tree state is irrelevant; do not hand-edit it.

## Commands (verified)
- Install deps: `bun install`
- Run app: `bun run index.ts`
- Typecheck: `bun run typecheck` (runs `bun check`; passes on a clean checkout)

No lint/format/test scripts are configured in `package.json`. Do not invent them; if you add one, wire it in `package.json`.

## Code & config constraints
- ESM project (`"type": "module"`). TS is strict with bundler-style resolution (`moduleResolution: bundler`, `allowImportingTsExtensions: true`, `verbatimModuleSyntax: true`, `noEmit: true`); keep imports/type syntax compatible with these settings.
- Types come from Bun (`tsconfig` sets `"types": ["bun"]`).

## Product intent (from `README.md`, not yet implemented)
- Build a Spanish-language console weather app with this menu flow: default-city weather, all saved cities weather, search+add city, delete city, set default city, temperature unit setting (°C/°F implied), exit.
- Data source is Open-Meteo (no API key shown): geocode first, then forecast.
  - Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1&language=es&format=json`
  - Forecast: `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m`
- README states the end goal includes producing an executable binary; follow Bun's standard compile flow when implementing that.

## When changing things
- Keep the CLI/menu text and behavior aligned with the README unless the user asks otherwise.
- Prefer updating `README.md`/`package.json` scripts alongside behavior or command changes so this file stays true.
