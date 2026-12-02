# Habitree Frontend

Habitree helps users build habits and track progress. The frontend is a React + TypeScript SPA using Vite, Tailwind CSS and React Router. The `feat/my-habits` branch provides the API-backed personal habit workspace at `/my-habits` (the root route currently redirects there).

## Start local development

Requirements: Node.js 22, npm, Docker Desktop and access to the configured Habitree backend repository.

1. Start Docker Desktop. In the **backend** repository, configure its local environment according to its setup instructions, then run:

   ```bash
   docker compose up -d
   docker compose ps
   ```

   Django must be reachable at `http://127.0.0.1:8000`. PostgreSQL is managed by the backend Compose setup. Preserve the database volume unless you deliberately want to reset local data.
2. In the **frontend** repository, install dependencies and start Vite:

   ```bash
   npm ci
   npm run dev
   ```

3. Use `VITE_API_BASE_URL=/api` (see `.env.example`). Vite proxies `/api` to Django at port 8000. Open the Vite URL and navigate to `/my-habits`.
4. Use a valid development account and an authenticated session. Login/logout UI and the shared route guard are supplied by the authentication integration; the current branch can be exercised independently using the backend login endpoint as described below.

### Local session setup (before authentication UI is merged)

Use a disposable local account provisioned through the backend's supported registration or development-account setup. From the Vite origin, the backend contract is:

1. `GET /api/auth/csrf/` with credentials included; read `csrfToken` from the JSON response.
2. `POST /api/auth/login/` with credentials included, `Content-Type: application/json`, header `X-CSRFToken` set to the returned token, and JSON body containing `phone`, `password` and `remember_me` (boolean). A successful response supplies an access token and a refresh cookie.
3. Reload `/my-habits`. The feature can renew the in-memory access token using the refresh cookie. Never copy a real token, password or cookie into the repository or a shared report.

When the authentication UI is integrated, use its normal login/logout flow instead. The backend logout endpoint is `POST /api/auth/token/blacklist/` with credentials and CSRF; the shared authentication layer must also clear the client session.

## How the feature is organized

```text
src/
  app/router.tsx
  features/habits/
    HabitsPage.tsx
    components/
    hooks/
    services/
    utils/
    habits.css
  shared/api/axios.ts
  shared/components/
  index.css
e2e/                       # Browser tests and test-only HTTP fixtures
```

The frontend obtains habit data, progress and streak from Django. It does not generate demo habits if the API is unavailable. See the implementation guide for state transitions, data contracts and integration boundaries.

## Development checks

```bash
npx playwright install chromium
npm run lint
npm run build
npm run test:e2e
npx playwright show-report
```

The frontend tests use controlled HTTP responses in Playwright and do not require a running Django instance. For actual application use, the API and a valid session are required. Generated reports, dependencies, build output and local secrets must not be committed.

## Developer guides

- [My Habits implementation and integration](docs/my-habits.md) — feature map, API contract, state and session behavior, extension points and open integration decisions.
- [Frontend testing](docs/my-habits-testing.md) — test boundaries, local execution, fixtures and CI troubleshooting.
- [Frontend Docker](docs/frontend-docker.md) — independent container build, health check and production gateway requirements.

## Contributing

Use the existing feature/fix branch workflow and Conventional Commits. Submit changes through a pull request with passing checks and teammate review. When changing a backend response, update the corresponding schema, mapper and browser fixtures together.
