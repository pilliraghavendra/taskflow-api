# TaskFlow API

Production-ready backend for a role-based team task management system (SDE-II take-home).

## Tech stack

- Node.js, Express.js
- MySQL + Sequelize ORM (migrations)
- Redis (task list caching)
- JWT access tokens + opaque refresh tokens (DB-backed rotation)
- express-validator, Swagger/OpenAPI, Docker

## Architecture

Clean Architecture layering:

```
Routes → Controllers → Services → Repositories → Models
                ↓
         Middleware (auth, RBAC, validation, errors)
```

RBAC is enforced in **middleware** (`authorize(permission)`), not in controllers.

## Using your existing MySQL tables

If you already created tables manually (e.g. `organizations`, `users`, `tasks`, `refresh_tokens`), **do not run** `npm run db:migrate` on that database.

1. Point `.env` at your database:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=your_database_name
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
SKIP_DB_MIGRATE=true
```

2. **Hash plain-text passwords** (required for login — the API uses bcrypt):

```bash
npm run db:hash-passwords
```

3. **Refresh tokens:** Rows inserted manually in `refresh_tokens` will not match the API (tokens are stored as SHA-256 hashes). Clear the table and log in via the API:

```sql
TRUNCATE TABLE refresh_tokens;
```

Then `POST /api/auth/login` to issue valid tokens.

4. Optional performance indexes (recommended):

```sql
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
```

### Schema mapping

| Your column | App field |
|-------------|-----------|
| `users.password` | bcrypt password |
| `refresh_tokens.token` | SHA-256 hash of opaque refresh token |
| `tasks.due_date` | `DATETIME` |
| `users` / `organizations` | `created_at` only (no `updated_at`) |

---

## Quick start (Docker)

```bash
cd backend
docker compose up --build
```

| Service | URL |
|---------|-----|
| API | http://localhost:3000/api |
| Swagger UI | http://localhost:3000/api-docs |
| Health | http://localhost:3000/api/health |

## Local development

```bash
cp .env.example .env
# Start MySQL and Redis locally, then:
npm install
npm run db:migrate
npm run dev
```

### Run tests

```bash
# Create test database: CREATE DATABASE taskflow_test;
cp .env.test.example .env.test
npm test
```

Requires MySQL and Redis running locally with credentials from `.env.test`.

## API overview

### Authentication

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Register user + organization |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/refresh` | — | Rotate refresh token |
| POST | `/api/auth/logout` | Bearer | Revoke refresh token |

### Users (ADMIN)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users` | List org users |
| POST | `/api/users` | Create user |
| GET | `/api/users/:id` | Get user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

### Tasks

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/api/tasks` | All | List (pagination, filters) |
| POST | `/api/tasks` | ADMIN, MANAGER | Create task |
| GET | `/api/tasks/:id` | All* | Get task |
| PUT | `/api/tasks/:id` | All* | Update task |
| PATCH | `/api/tasks/:id/status` | Assignee, MANAGER, ADMIN | Status workflow |
| DELETE | `/api/tasks/:id` | ADMIN, MANAGER | Delete task |

\*Members only see/update tasks assigned to them.

#### Task listing examples

```
GET /api/tasks?page=1&limit=10
GET /api/tasks?status=TODO
GET /api/tasks?priority=HIGH
GET /api/tasks?assignee_id=5
```

#### Status workflow

```
TODO → IN_PROGRESS → IN_REVIEW → DONE
         ↓              ↓           ↓
       BLOCKED ← ← ← ← ← ← ← ← ← ← ←
BLOCKED → TODO | IN_PROGRESS | IN_REVIEW
```

Only **assignee**, **MANAGER**, or **ADMIN** may change status (enforced in middleware + service).

### RBAC matrix

| Permission | ADMIN | MANAGER | MEMBER |
|------------|:-----:|:-------:|:------:|
| Manage users | ✓ | | |
| Create/delete tasks | ✓ | ✓ | |
| Assign members | ✓ | ✓ | |
| View org tasks | ✓ | ✓ | assigned only |
| Update assigned task | ✓ | ✓ | ✓ (own) |
| Change status | ✓ | ✓ | ✓ (if assignee) |

> **Projects:** The schema uses `organizations` as the tenant boundary (no separate `projects` table per assignment DB spec). Task collections are scoped by `organization_id`.

## Validation errors

```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "due_date must be a future date"
}
```

## Caching strategy

- **What:** Task list responses per assignee
- **Key:** `taskflow:tasks:user:{userId}`
- **TTL:** 5 minutes (300s)
- **When cached:** Default list (`page=1`, `limit=10`) with no `status`/`priority` filters, for assignee-scoped queries (including MEMBER self-list)

### Cache invalidation

Invalidate assignee cache keys when:

- Task created
- Task updated (including assignee change — old + new assignee)
- Task deleted
- Status changed

Implementation: `cacheService.invalidateTaskListCaches()` called from `taskService` after mutations.

## Database design

| Table | Purpose |
|-------|---------|
| `organizations` | Multi-tenant boundary |
| `users` | Auth, roles, org membership |
| `refresh_tokens` | Hashed opaque tokens, rotation audit |
| `tasks` | Work items with workflow state |

**Indexes on `tasks`:** `status`, `assignee_id`, `due_date` (+ `organization_id`, `priority` for query performance).

**Design decisions:**

- Refresh tokens stored as SHA-256 hashes (never plaintext in DB)
- Roles as MySQL ENUM for constraint enforcement
- `organization_id` on tasks for tenant isolation
- Soft workflow rules in application layer with explicit transition map

## Project structure

```
backend/src/
├── config/         # database, jwt, redis, permissions, swagger
├── controllers/
├── services/
├── repositories/
├── middleware/     # authenticate, rbac, loadTask, validate, errors
├── models/
├── routes/
├── validators/
├── utils/
├── database/migrations/
├── app.js
└── server.js
```

## Future improvements

- Separate `projects` table linked to tasks
- Rate limiting and account lockout
- Event-driven cache invalidation (pub/sub)
- Soft deletes and audit log table
- OpenTelemetry tracing
- CI pipeline with Testcontainers
- Role hierarchy inheritance
- WebSocket real-time task updates

## License

MIT
