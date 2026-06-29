# Deploy: Render (backend) + Vercel (frontend)

Yes — this stack works. The frontend calls the backend over HTTPS via `VITE_API_URL`. Follow these steps in order.

## Architecture

```
Vercel (React SPA)  ──HTTPS──▶  Render Web Service (Express API)  ──▶  Render PostgreSQL
     │                                    │
  VITE_API_URL                    DATABASE_URL + CORS_ORIGIN
  (build-time env)                  (runtime env)
```

---

## 1. Render — PostgreSQL

1. [Render Dashboard](https://dashboard.render.com) → **New +** → **PostgreSQL**
2. Name it (e.g. `contacts-book-db`), choose region, create
3. Copy the **Internal Database URL** (use this from your web service on Render)

---

## 2. Render — Web Service (backend)

1. **New +** → **Web Service** → connect your Git repo
2. Settings:

| Setting | Value |
|---------|--------|
| **Root Directory** | `backend` |
| **Runtime** | Node |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |

3. **Environment variables:**

| Key | Value |
|-----|--------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Internal Database URL from step 1 |
| `JWT_SECRET` | Long random string (32+ chars) |
| `JWT_EXPIRES_IN` | `7d` |
| `CORS_ORIGIN` | Your Vercel URL, e.g. `https://contacts-book.vercel.app` |

> **Important:** `CORS_ORIGIN` must exactly match your Vercel frontend URL (include `https://`, no trailing slash). For preview deploys too, use comma-separated values: `https://contacts-book.vercel.app,https://contacts-book-git-main-you.vercel.app`

4. Deploy and note your API URL, e.g. `https://contacts-book-api.onrender.com`
5. Test: open `https://YOUR-API.onrender.com/health` → should return `{"status":"ok"}`

Migrations and seed data run automatically on startup.

---

## 3. Vercel — Frontend

1. [Vercel Dashboard](https://vercel.com) → **Add New Project** → import repo
2. Settings:

| Setting | Value |
|---------|--------|
| **Root Directory** | `frontend` |
| **Framework Preset** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

3. **Environment variable** (required before first deploy):

| Key | Value |
|-----|--------|
| `VITE_API_URL` | `https://YOUR-API.onrender.com` (Render URL from step 2) |

> **Critical:** Vite bakes `VITE_API_URL` in at **build time**. If you change the Render URL later, **redeploy** the Vercel project.

4. Deploy → open your Vercel URL

`vercel.json` is included for React Router — routes like `/login` and `/contacts/1` work on refresh.

---

## 4. Post-deploy checklist

- [ ] `GET https://YOUR-API.onrender.com/health` returns OK
- [ ] `GET https://YOUR-API.onrender.com/contacts` returns seeded contacts
- [ ] Vercel app loads contact list (not “Failed to load contacts”)
- [ ] Register / login works
- [ ] Add / edit / delete works after login
- [ ] Browser DevTools → Network: no CORS errors

---

## Common issues

| Problem | Fix |
|---------|-----|
| CORS error in browser | Set `CORS_ORIGIN` on Render to exact Vercel URL |
| Contacts fail to load | Check `VITE_API_URL` on Vercel; must be `https://` Render URL |
| 404 on `/login` refresh | Ensure `frontend/vercel.json` is deployed |
| API slow first request | Render free tier cold-starts (~30s idle) |
| DB connection failed | Use Render **Internal** DATABASE_URL on the web service |
| Auth works locally, not prod | Redeploy Vercel after setting `VITE_API_URL` |

---

## Local vs production

| | Local | Production |
|---|--------|------------|
| Frontend | `http://localhost:5173` | `https://*.vercel.app` |
| Backend | `http://localhost:4000` | `https://*.onrender.com` |
| API env | `frontend/.env` | Vercel env vars |
| CORS | `http://localhost:5173` | Vercel URL in `CORS_ORIGIN` |

---

## Optional: custom domain

- Vercel: add domain in project settings
- Render: add custom domain for API
- Update `CORS_ORIGIN` and `VITE_API_URL` to match, then redeploy both
