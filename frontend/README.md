# TaskFlow Frontend

React + Vite UI integrated with the TaskFlow API.

## Run

**Terminal 1 — API (port 3000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (port 5173):**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**

## Demo login

| Role | Email | Password |
|------|-------|----------|
| Member | member@taskflow.com | member123 |
| Admin | (your admin email) | (your password) |

## Features

- **Login / Register** — JWT stored in localStorage, auto refresh on 401
- **Tasks** — list, filter (status/priority/assignee), pagination
- **Create tasks** — ADMIN & MANAGER
- **Status workflow** — buttons for valid next statuses (API-validated)
- **Users** — ADMIN only (create/delete org users)

## API proxy

Vite proxies `/api` → `http://localhost:3000` in development (see `vite.config.js`).

## Build for production

```bash
npm run build
npm run preview
```

Set `VITE_API_URL` to your deployed API base URL.
