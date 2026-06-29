# Contacts Book Assignment

Full-stack Contacts Book assignment with separate **frontend** (React SPA, client-side CRUD) and **backend** (REST API with JWT + PostgreSQL).

## Structure

```
├── frontend/   Step 1 — React 18 + MUI + Zustand + Vite
└── backend/    Step 2 — Express + PostgreSQL + JWT
```

The two projects are **fully integrated** — the frontend loads and mutates contacts via the REST API and PostgreSQL.

## Getting started (full stack)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET (min 16 chars)

npm install
npm run dev    # http://localhost:4000 — seeds 8 sample contacts on first run
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:4000

npm install
npm run dev    # http://localhost:5173
```

### 3. Use the app

1. Open the frontend — contacts load from the API  
2. **Register** or **Sign in** (required for add/edit/delete)  
3. CRUD operations persist in PostgreSQL  

## Tech stack summary

| Layer | Stack |
|-------|-------|
| Frontend | React 18, TypeScript strict, MUI v6, Zustand, React Router v6, Framer Motion, Vitest |
| Backend | Node 18+, Express, TypeScript strict, PostgreSQL, JWT, bcrypt, Jest + Supertest |
| Deploy | Backend on **Render**, frontend on **Vercel** — see [DEPLOYMENT.md](./DEPLOYMENT.md) |

## AI Usage (overview)

Both subprojects include an **AI Usage** section in their READMEs describing what was AI-assisted vs manually reviewed. Key theme: AI accelerated scaffolding; architectural choices (Zustand, PostgreSQL/Render, hook extraction, test cases, error shape) were deliberate human decisions.
