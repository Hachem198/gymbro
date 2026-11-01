# Fitness Buddy

Expo app (`mobile`), Express API (`backend`), and shared types (`models`). pnpm workspace. Postgres runs on your machine.

## Install

- **Node.js** 22.12 or newer. 20.19+ also works. [Prisma 7](https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-7) rejects older Node.
- **pnpm** 11. The workspace config (`allowBuilds`, the Expo CLI patch) needs it. With Node 22:

  ```bash
  corepack enable
  corepack prepare pnpm@11.21.0 --activate
  ```

- **PostgreSQL 16**, installed locally. See below.
- **Mobile only:** [Expo Go](https://expo.dev/go) on a phone, or a simulator.
  - iOS simulator: Xcode (macOS).
  - Android emulator: Android Studio, with an AVD created.
  - macOS: [Watchman](https://facebook.github.io/watchman/) is worth installing. Metro is more reliable with it (`brew install watchman`).

```bash
pnpm install
cp backend/.env.example backend/.env
```

`pnpm install` generates the Prisma client. You do not need a database for that step.

## Postgres

The API reads `DATABASE_URL` from `backend/.env`:

```
postgresql://postgres:postgres@localhost:5432/fitness_buddy
```

Create a `postgres` role with password `postgres`, and a database named `fitness_buddy`. The schema has no tables yet. The server only checks that it can connect (`SELECT 1`), so an empty database is enough.

### macOS (Homebrew)

```bash
brew install postgresql@16
brew services start postgresql@16

# Apple Silicon. Intel Homebrew is /usr/local/opt/postgresql@16/bin.
export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"

createuser -s postgres
psql -d postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
createdb -O postgres fitness_buddy
```

Put that `PATH` line in `~/.zshrc` if `psql` is not found in a new shell.

### Linux (Debian / Ubuntu)

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';"
sudo -u postgres createdb fitness_buddy
```

`localhost` connects over TCP. Ubuntu’s default `pg_hba.conf` uses `scram-sha-256` for `127.0.0.1`, which matches the password above.

### Windows

Install PostgreSQL 16 from [the official installer](https://www.postgresql.org/download/windows/). Set the superuser password to `postgres` during setup, leave the port at `5432`, then:

```bash
psql -U postgres -c "CREATE DATABASE fitness_buddy;"
```

If your local user or password is different, change `DATABASE_URL` in `backend/.env`. Keep the database name `fitness_buddy`.

## Run

Two terminals, from the repo root.

```bash
pnpm backend
```

API on [http://localhost:4000](http://localhost:4000). `GET /health` returns `{ "success": true, "data": { "status": "ok" } }` when Postgres answers. The dev script regenerates the Prisma client and restarts on file changes.

```bash
pnpm start
```

Metro opens. Press `i` for the iOS simulator, `a` for Android, or scan the QR code with Expo Go. The app does not call the API yet, so it runs without the backend.

Shortcuts:

```bash
pnpm ios       # simulator, macOS + Xcode
pnpm android   # emulator
pnpm typecheck
```

## Layout

| Path | What |
| --- | --- |
| `mobile/` | Expo 53 app (`@fitness-buddy/mobile`) |
| `backend/` | Express + Prisma (`@fitness-buddy/backend`). Entry is `backend/index.ts`. |
| `models/` | Shared types (`@fitness-buddy/models`) |
| `backend/.env` | `PORT` (default `4000`) and `DATABASE_URL`. Gitignored. |
| `backend/prisma/schema.prisma` | Database schema. Client output is `backend/generated/`, also gitignored. |

## When the API will not start

- `DATABASE_URL is missing` — `backend/.env` is missing or the variable is empty. Copy `.env.example`.
- `postgres connection failed` — Postgres is not running, or the role, password, port, or database name does not match `DATABASE_URL`.
- Port `4000` already taken — change `PORT` in `backend/.env`.
