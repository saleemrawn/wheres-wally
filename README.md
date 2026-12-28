# Where's Wally

A photo-tagging game where players race against the clock to find characters in a series of illustrations. Built with an Express REST API and PostgreSQL, which validates guesses and tracks game times server-side, alongside a React frontend.

> **Disclaimer:** This is a personal, non-commercial project built for learning. It is not affiliated with or endorsed by the original copyright holders. All characters, illustrations and trademarks belong to their respective owners. If you are a rights holder and would like something removed, please open an issue.

## Getting started

### Prerequisites

- Node.js 22.12 or later
- A PostgreSQL database

### 1. Install dependencies

```sh
git clone https://github.com/saleemrawn/wheres-wally.git
cd wheres-wally
npm install
```

### 2. Configure the API

Create `apps/api/.env`:

```sh
PORT=8080
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/wheres_wally
CORS_ORIGIN=http://localhost:5173
```

`CORS_ORIGIN` must match the URL the web app runs on. The API refuses to start if any of these variables is missing.

### 3. Configure the web app

There is nothing to set up for development. The committed `apps/web/.env.development` sets `VITE_API_URL` to `http://localhost:8080/api`. If you use a different `PORT`, override it in `apps/web/.env.development.local`:

```sh
VITE_API_URL=http://localhost:3000/api
```

Production builds must set `VITE_API_URL` at build time.

### 4. Set up the database

Create an empty PostgreSQL database for `DATABASE_URL`. Then, from the repo root:

```sh
npm run db:setup
```

This generates the Prisma client, applies the migrations to create the tables, and seeds the characters, illustrations and coordinates the game needs. To reload only the game data later, run `npm run db:seed`. Re-seeding is safe: it updates rows in place and leaves leaderboards and game sessions alone.

The seed data lives in `apps/api/prisma/seed-data.ts`. An `imageToken` must match a key in `CHARACTER_ASSETS` (`apps/web/src/features/character/character-assets.ts`) or `VIEWER_ASSETS` (`apps/web/src/features/viewer/viewer-assets.ts`), because the images are bundled with the web app. Each illustration is one round, and a round ends when every character has been found. So every character needs a coordinate in every illustration. A coordinate is a bounding box in the illustration's full-size pixel space.

### 5. Run the app

In two terminals from the repo root:

```sh
npm run dev:api
npm run dev:web
```

## Testing

```sh
npm test -w apps/api
npm test -w apps/web
```

The API tests mock the repositories, so they don't need a database. To check the API's 80% coverage thresholds:

```sh
npm run test:coverage -w apps/api
```

## Build

To lint, type-check and build:

```sh
npm run lint -w apps/web
npx tsc -b apps/web
npx tsc --noEmit -p apps/api
npm run build -w apps/web
```

`vite build` doesn't type-check, so run `tsc` as well.

## Deployment

The API runs on [Render](https://render.com), the database on [Neon](https://neon.com) and the web app on [Cloudflare Pages](https://pages.cloudflare.com). All three have a free plan. `.node-version` sets the Node.js version for both hosts.

### 1. Database (Neon)

Create a project in AWS London (`eu-west-2`). The API runs in Frankfurt (`region` in `render.yaml`). Copy the **direct** connection string (turn connection pooling off), because Prisma migrations can't run through the pooler.

### 2. API (Render)

Create a Blueprint from this repository. It reads `render.yaml` and asks for:

- `DATABASE_URL`: the Neon connection string.
- `CORS_ORIGIN`: the web app's exact origin, with no trailing slash, e.g. `https://<project>.pages.dev`. Use the custom domain instead if there is one.

Every deploy applies new migrations and re-seeds the game data.

`TRUST_PROXY` is the number of proxies in front of the API. It lets the rate limits see each visitor's own address. On Render it's 3, which `render.yaml` sets. If it is too low, visitors share a limit. If it is too high, a visitor can dodge the limit by faking `X-Forwarded-For`. It defaults to 0, which is right for local development.

### 3. Web app (Cloudflare Pages)

Create a Pages project from this repository:

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build -w apps/web` |
| Build output directory | `apps/web/dist` |
| Root directory | leave empty |
| Environment variable | `VITE_API_URL` = `https://<render-service>.onrender.com/api` |

`VITE_API_URL` is built into the app, so redeploy after changing it. Preview deployments use other origins, so the API's CORS rule blocks them.

The free API sleeps after 15 minutes without traffic and takes about a minute to wake up. Meanwhile, the web app retries its GET requests and tells the visitor why they are waiting.
