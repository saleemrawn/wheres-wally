# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A "Where's Wally" photo-tagging game. npm workspaces monorepo with two apps:

- `apps/web`: React 19 + Vite SPA (Radix Themes, Tailwind v4, react-router, react-zoom-pan-pinch, axios). The React Compiler is enabled via `@rolldown/plugin-babel` in `vite.config.ts`.
- `apps/api`: Express 5 REST API (TypeScript run with `tsx`, express-validator, Prisma 7 on PostgreSQL via `@prisma/adapter-pg`).

The API has Vitest + Supertest tests in `apps/api/tests/` (repositories are mocked with `vi.mock`; no database needed). The web app has Vitest tests colocated as `src/**/*.test.ts`, so `tsc -b` type-checks them too.

## Commands

Run from the repo root:

```sh
npm install
npm run dev:web                        # Vite dev server
npm run dev:api                        # tsx watch on apps/api/src/server.ts (app.ts only builds the app)
npm run db:setup                       # prisma generate + migrate deploy + seed (fresh database)
npm run db:seed                        # re-seed game data only (idempotent)
npm run lint --workspace=apps/web      # ESLint (web only; the API has no lint config)
npm run build --workspace=apps/web     # vite build (does not type-check)
npx tsc -b apps/web                    # type-check web
npx tsc --noEmit -p apps/api           # type-check api
npm test --workspace=apps/api          # API tests (vitest run)
npm test --workspace=apps/web          # web tests (vitest run)
npm run test:coverage --workspace=apps/api   # with 80% coverage thresholds
npx vitest run tests/characters.test.ts -t "wrong guess"   # single file/test (run from apps/api)
```

Prisma commands must run from `apps/api` (that's where `prisma.config.ts` lives):

```sh
cd apps/api
npx prisma generate          # required after a fresh clone: client is output to apps/api/generated/prisma (gitignored)
npx prisma migrate dev --name <name>
```

`apps/api/.env` needs `PORT`, `DATABASE_URL` and `CORS_ORIGIN` (the web origin, `http://localhost:5173` with Vite's default port); `lib/env.ts` refuses to start without them. `TRUST_PROXY` is optional: the number of proxy hops in front of the API (default 0), which the per-IP rate limits depend on. The web client's base URL comes from `VITE_API_URL`. The committed `apps/web/.env.development` sets it to `http://localhost:8080/api` for `npm run dev`, so run the API with `PORT=8080` (or override it in `apps/web/.env.development.local`). `lib/api.ts` throws on load if it is unset, so production builds must set it at build time. Characters, illustrations and coordinates come from `apps/api/prisma/seed-data.ts`. `prisma/seed.ts` (wired up as `migrations.seed` in `prisma.config.ts`) upserts them in one transaction: IDs stay stable, each illustration's boxes are replaced, and leaderboards and game sessions are never touched. Prisma 7's `migrate dev`/`migrate reset` do not run the seed, so run `npm run db:seed` yourself. `seed.ts` builds its own Prisma client instead of importing `lib/prisma.ts`, so it needs only `DATABASE_URL`.

## Deployment

API on Render (`render.yaml`), Postgres on Neon, web on Cloudflare Pages; see "Deployment" in `README.md`. The Render build runs `db:setup`, so migrations and the seed must stay safe to repeat. `tsx` and `prisma` are dev dependencies the API needs in production, hence `--include=dev`.

## Architecture

### API (`apps/api/src`)

Layering is routes → controllers → repositories:

- `routes/*-route.ts` wire paths; mounted in `app.ts` under `/api/characters`, `/api/games`, `/api/illustrations`, `/api/leaderboards`.
- `controllers/*-controller.ts` export both handlers and their express-validator chains (e.g. `leaderboardValidators`), which routes mount as `[...validators, validateRequest, handler]`. `middleware/validate-request.ts` sends the 400 response, so handlers only call `matchedData` (validators use `.toInt()` so values arrive typed). Handlers have no try/catch: Express 5 forwards rejected promises to `middleware/error-handler.ts`, which returns the JSON envelope (400 malformed JSON, 404 unknown route, 409 Prisma P2002, otherwise 500).
- POST routes put a limiter from `middleware/rate-limit.ts` first (per-IP, per minute; 429 with the JSON envelope). Limiter state is in memory, so it resets on restart and per Vitest test file.
- `lib/env.ts` validates required env vars at startup; read config from its `env` object rather than `process.env`.
- `repositories/*-repository.ts` are the only place that touches `prisma` (from `lib/prisma.ts`).
- Responses use the `ApiResponse` envelope in `lib/api-types.ts`: `{ success, message?, data?, errors? }`. Validation failures return 400 with `errors` set to express-validator's array. A wrong guess on `POST /characters/validate` returns **200** with `success: false`, not an error status.
- The tsconfig is very strict (`noPropertyAccessFromIndexSignature`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), so read env vars with bracket notation: `process.env["PORT"]`.

### Game sessions (server-side timing)

Leaderboard times are measured by the server, never sent by the client:

1. `POST /games` creates a `GameSession` (UUID, `startedAt`) and returns its `id`.
2. `POST /characters/validate` requires `gameId`. It returns 404 for an unknown game and 409 once the game is finished. A correct guess records a `Find` row (one per session, character and illustration; repeats are ignored).
3. `POST /games/:id/finish` returns 409 until the finds equal characters × illustrations. It then stores `finishedAt` and `timeMs` (only the first finish counts) and returns `{ timeMs, isTopTen }`.
4. `POST /leaderboards` takes `{ name, gameId }` and stores the session's `timeMs`. It returns 409 if the game is unfinished or the time is no longer top ten. A second submit for the same game also gets 409, from the unique `Leaderboard.gameSessionId`. `gameSessionId` is never returned to clients.

Abandoned sessions are never cleaned up.

### Hit detection

A `Coordinate` row is a bounding box for one character in one illustration. `getMatchingCoordinates` checks `minX <= x <= maxX` and `minY <= y <= maxY` (inclusive). Coordinates are in the illustration's unzoomed pixel space: `features/viewer/viewer.tsx` converts the click position back through the pan/zoom transform with `(mouse - position) / scale` before sending it.

### Image tokens

Images are bundled in the web app (`apps/web/src/assets`), not served by the API. `Character.imageToken` and `Illustration.imageToken` in the DB must match a key in `CHARACTER_ASSETS` (`features/character/character-assets.ts`) or `VIEWER_ASSETS` (`features/viewer/viewer-assets.ts`), e.g. `toysToysToys`. To add an image, import it into the asset map, add an entry with the matching token to `apps/api/prisma/seed-data.ts` (an illustration needs a box for every character), and run `npm run db:seed`.

### Web (`apps/web/src`)

- Code is grouped by feature under `features/<name>/`, each with a component, `use-*.ts` hooks for state and mutations, a `*-service.ts` that calls the API through `api` from `lib/api.ts` (a thin `get`/`post` wrapper around axios), and `*-types.ts`. Files are kebab-case and use named exports.
- `lib/wake-retry.ts` retries GETs (never POSTs) on network errors and 502-504 for about 90 seconds, unless the device is offline, because the free API sleeps when idle. `components/waking-message.tsx` explains the wait once loading passes 4 seconds.
- GET requests go through `hooks/use-api-query.ts`: `useApiQuery(service.getX, initialData)` fetches once on mount and returns `{ data, isLoading, error }` (`isLoading` starts `true`). Pass a stable function such as a service export, or it refetches every render.
- `features/game/game.tsx` orchestrates a game. Each illustration (in the order the API returns them) is one round, and `totalRounds = illustrations.length`. A round is complete when every character has been found (`completedIds.size === characters.length`), so every character must have a coordinate in every illustration. `use-game-session.ts` starts a server game session alongside the on-screen timer, both on load and on "play again". After the last round the timer stops and `finishGame` asks the server for the official time and `isTopTen`. If the time is top ten, the leaderboard form is shown and submits `{ name, gameId }`. The on-screen timer is for display only.
- `context/game-state.tsx` provides a global `isRunning` flag (read by the header and footer to hide navigation during a game), split into separate state and updater contexts. The contexts and hooks live in `context/game-state-context.ts`. `Game` calls `useGameRunning(canPlay)`, which sets the flag and clears it on unmount, so every way out of a game resets it.
- `utils/error.ts` turns axios errors into `ApiError` / `FormError`. `FormError` carries the express-validator errors for form fields.
