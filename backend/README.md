# Contacts Book — Backend

Production-minded REST API for contacts with JWT authentication, PostgreSQL, Express, and TypeScript (strict).

## Quick start

### Prerequisites

- Node.js 18+
- PostgreSQL (local or Render)

### Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

npm install
npm run dev
```

Server runs at [http://localhost:4000](http://localhost:4000).

Migrations run automatically on startup — no manual DB setup required.

### Render deployment

1. Create a **PostgreSQL** instance on Render.
2. Create a **Web Service** pointing to this `backend` folder.
3. Set environment variables:
   - `DATABASE_URL` — from Render Postgres (Internal URL)
   - `JWT_SECRET` — long random string
   - `JWT_EXPIRES_IN` — e.g. `7d`
   - `NODE_ENV` — `production`
4. Build command: `npm install && npm run build`
5. Start command: `npm start`

Render Postgres requires SSL in production; the pool config enables it when `NODE_ENV=production`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server with hot reload (tsx) |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled server |
| `npm test` | Integration tests (Jest + Supertest) |

## API endpoints

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Register user, returns JWT |
| POST | `/auth/login` | No | Login, returns JWT |

### Contacts

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/contacts` | No | List contacts (`?search=`, `?tag=`, `?sort=`, `?order=`) |
| GET | `/contacts/:id` | No | Get single contact |
| POST | `/contacts` | **JWT** | Create contact |
| PUT | `/contacts/:id` | **JWT** | Update contact |
| DELETE | `/contacts/:id` | **JWT** | Delete contact |

### Error format

All errors return consistent JSON:

```json
{
  "error": "Validation failed",
  "details": ["first_name: first_name is required"]
}
```

Status codes: `200`, `201`, `400`, `401`, `404`, `500`.

## Project structure

```
src/
├── config/       Environment validation (Zod)
├── controllers/  Request handlers
├── db/           PostgreSQL pool + migrations
├── middleware/   JWT auth, error handler
├── routes/       Route definitions
├── types/        Shared TypeScript interfaces
├── validators/   Zod schemas for request bodies
└── test/         Jest setup
```

## Security

- Passwords hashed with **bcrypt** (12 rounds) — never stored in plaintext
- JWT payload contains only `userId` and `username`
- Write endpoints protected by Bearer token middleware
- Secrets loaded from `.env` (see `.env.example`); `.env` is gitignored

## Tests

Integration tests in `src/contacts.test.ts`:

1. Authenticated POST creates contact → `201`
2. Unauthenticated POST → `401`
3. GET non-existent ID → `404`
4. POST missing required fields → `400` with validation details
5. GET with `search` query filters results
6. Auth register/login flows

### Running tests

```bash
cp .env.test.example .env.test
# Ensure PostgreSQL is running and test DB exists:
# createdb contacts_book_test

npm test
```

Tests truncate `users` and `contacts` between runs.

## AI Usage

AI helped generate the initial Express folder layout and Zod validation schemas. I reviewed and changed:

- **PostgreSQL over SQLite** — per deployment plan (Render); added SSL config for production.
- **Migration on startup** — kept simple `CREATE TABLE IF NOT EXISTS` in code rather than a separate migration runner; sufficient for this scope and reviewer-friendly.
- **Error handling** — unified `AppError` class so every route returns the same JSON shape.
- **JWT scope** — trimmed payload to `userId` + `username` only; rejected AI suggestion to embed email/roles.
- **Test DB isolation** — added `.env.test` and truncate-between-tests instead of sharing dev data.
- **List endpoint filtering** — kept query params (`search`, `tag`, `sort`) as parameterized SQL to avoid injection.

I understand each layer and can explain trade-offs in a code walkthrough.
