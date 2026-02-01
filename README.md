# MovieNight

Group movie voting with vetoes, powered by Next.js + Prisma + SQLite.

## Features

- Create sessions with participant names and up to 10 movies.
- Vote + veto (3 per participant), with hard or soft veto modes.
- Live updates via 2-second polling.
- StevenLu popular-movies picker (current or snapshot dates).
- Results ranking with tie breakers.

## Tech stack

- Next.js (App Router) + TypeScript
- TailwindCSS
- SQLite + Prisma

## Setup

```bash
npm install
```

Create a `.env` file:

```bash
DATABASE_URL="file:./dev.db"
```

Run migrations + Prisma client:

```bash
npm run prisma:migrate
```

If you deploy without running `npm install` locally (for example, copying built assets), make sure to run:

```bash
npm run prisma:generate
```

Start the dev server:

```bash
npm run dev
```

## Usage

1. Visit `/create` to build a session (name, participants, movies).
2. Share the join code or QR from `/s/[code]`.
3. Participants join, vote, and veto.
4. Finalize the session to lock votes, then view results at `/s/[code]/results`.

## StevenLu catalog caching

The app proxies StevenLu popular-movies lists via server routes to avoid CORS and rate limits:

- `GET /api/catalog/stevenlu/current`
- `GET /api/catalog/stevenlu/snapshot?date=YYYYMMDD`

Caching details:

- Successful responses are cached in SQLite for 24 hours.
- Snapshot 404 responses are cached for 1 hour.
- Fetches are server-side only; the browser never calls StevenLu directly.

## Tests

```bash
npm run test
```

## Improvements I'd add next

- Suggestion mode: allow participants to propose movies before locking.
- Two-phase flow: propose + vote, then a final 5 runoff.
- Configurable veto semantics (already supports hard/soft).
- Host authentication + role-based controls.

## Deployment notes

- Deploy to a small VPS with `npm run build` and `npm run start`.
- SQLite database is stored in `dev.db` locally; set `DATABASE_URL` to a persistent path in production.
