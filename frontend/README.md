# Contacts Book — Frontend

A single-page Contacts Book built with React 18, TypeScript (strict), Material UI v6, Zustand, React Router v6, Framer Motion, and Vite.

## Quick start

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Requires the backend running at `VITE_API_URL` (default `http://localhost:4000`).

```bash
cp .env.example .env
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check and production build |
| `npm run preview` | Preview production build |
| `npm test` | Run unit tests (Vitest) |

## Features

- **Contact list** — sortable table (desktop) / card layout (mobile), real-time search, multi-tag filtering
- **Add / Edit** — shared `ContactForm` with validation (required first name, email format, phone format, duplicate email check)
- **Contact detail** — read-only view with avatar initials, edit and delete (with confirmation)
- **Unsaved changes** — browser warning on navigation away from a dirty form
- **Seed data** — 8 sample contacts seeded in PostgreSQL on first backend startup
- **Auth** — register/login; JWT required for create, update, delete
- **API integration** — all contact data fetched from and saved to the backend

## Architecture decisions

### State management — Zustand

I chose **Zustand** for two stores: `authStore` (JWT + user, persisted in localStorage) and `contactStore` (server-backed contacts with async fetch/CRUD). Zustand keeps auth and contact state separate while avoiding Context re-render issues. Contact data is no longer persisted locally — the API is the source of truth.

### API layer

```
src/api/
├── client.ts       fetch wrapper, ApiError, auth headers
├── contactsApi.ts  CRUD endpoints
├── authApi.ts      login/register
└── mappers.ts      snake_case ↔ camelCase
```

### Component structure

```
src/
├── components/   Layout, ContactForm (shared create/edit), ContactAvatar, TagChip
├── pages/        Route-level screens
├── hooks/        useContactFilters + filterAndSortContacts
├── store/        Zustand contact store
├── types/        Contact model and form types
└── utils/        Validation helpers
```

`ContactForm` is the single reusable form for both create and edit — no duplicated field markup.

### Search & filter

Filtering logic lives in `filterAndSortContacts` and is consumed via the `useContactFilters` hook, keeping the list page focused on presentation.

### Responsive design

- **≥ md (960px):** MUI `Table` with sortable columns
- **< md:** Animated card stack via Framer Motion

### Theming

MUI theme in `src/theme/theme.ts` — Inter font, blue/violet palette, consistent `sx` usage instead of inline styles.

## Tests

Three test suites covering real behaviour:

1. **`validation.test.ts`** — form validation (required first name, email format, duplicate email, phone format)
2. **`useContactFilters.test.ts`** — search filtering, tag filtering (AND), name/date sorting

Run with `npm test`.

## AI Usage

I used AI (Cursor) to scaffold the Vite + MUI project structure and generate initial component boilerplate. I reviewed and adjusted:

- **Zustand vs Context** — kept Zustand; AI initially suggested Context; I preferred Zustand for selective subscriptions and persist middleware.
- **Filter hook extraction** — AI put filter logic inline in the list page; I moved it to `useContactFilters.ts` per the brief.
- **Table/card responsive split** — verified breakpoint behaviour at 375px and 1280px; simplified table row animation after `motion.tr` caused invalid HTML nesting.
- **Validation regex** — reviewed phone/email patterns for reasonable real-world input rather than accepting AI defaults blindly.
- **Tests** — chose cases that would catch regressions (duplicate email on edit exemption, tag AND logic) rather than smoke tests.

I can walk through any file and explain the decisions in an interview.
