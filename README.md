# Habitree Frontend

Habitree helps users build habits and track progress. The frontend is a responsive React + TypeScript SPA using Vite, React Router, Tailwind CSS v4 and Axios to communicate with the Django REST API. It includes authentication and the API-backed My Habits workspace.

## Requirements

- Node.js 22 and npm
- Access to the Habitree Django API (deployed or local)
- Docker Desktop and access to the backend repository if running Django locally

## Local development

In the frontend repository, create `.env.local` from `.env.example` if it does not already exist:

```bash
cp .env.example .env.local
```

On Windows Command Prompt (CMD):

```cmd
copy .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Choose one API configuration below, then install dependencies and start Vite:

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. Use `/login` to sign in with a valid development or test account, then open the My Habits workspace at `/my-habits`. The integrated login flow is intended to navigate directly to `/my-habits` after successful authentication.

### Option A — deployed backend

Set the following in `.env.local` for direct API access:

```env
VITE_API_BASE_URL=https://api.habitree.fpna.ir/api
VITE_ENABLE_AUTH_REGISTRATION_MOCK=false
VITE_ENABLE_AUTH_RECOVERY_MOCK=false
```

Direct browser requests require the deployed backend to allow the frontend origin and support credentialed requests, CSRF validation and refresh cookies. Verify the login and session renewal flows against the deployed environment; mocked E2E tests do not establish that production integration works.

### Option B — local Django backend

Start Docker Desktop. In the **backend** repository, configure its local environment according to its setup instructions, then run:

```bash
docker compose up -d
docker compose ps
```

Django should be reachable at `http://127.0.0.1:8000`. PostgreSQL is managed by the backend Compose setup. Preserve the database volume unless you intentionally want to reset local data.

In the frontend `.env.local` file, use:

```env
VITE_API_BASE_URL=/api
VITE_ENABLE_AUTH_REGISTRATION_MOCK=false
VITE_ENABLE_AUTH_RECOVERY_MOCK=false
```

The local Vite proxy target is normally `http://127.0.0.1:8000`. If Django is published on another host port, set `VITE_API_PROXY_TARGET` to the correct URL if supported by the current `vite.config.ts`; otherwise coordinate the proxy configuration with the team. Restart Vite after changing environment variables.

### Environment and session security

- Keep both authentication mock flags set to `false` when testing real APIs.
- Never put API secrets, Django credentials, SMS provider credentials or other server secrets in `VITE_` variables; they are exposed to the browser.
- Do not commit `.env.local`, passwords, tokens or cookies. Commit only non-sensitive example configuration.
- Use the normal authentication UI rather than manually creating sessions in the browser console.

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Existing application home |
| `/login` | Login |
| `/register` | Start registration |
| `/register/verify-code` | Registration OTP verification |
| `/register/details` | Complete registration |
| `/forgot-password` | Start password recovery |
| `/verify-reset-code` | Recovery OTP verification |
| `/reset-password` | Reset password |
| `/my-habits` | Personal habit workspace |

Registration and password recovery keep their respective providers and step flows. Successful login should navigate to `/my-habits` using the shared authentication session. A dedicated authenticated route guard and the remaining cross-feature navigation must be verified before claiming complete route protection or integration.

## Architecture

```text
src/
  app/
    router.tsx
  features/
    authentication/
      login/
      register/
      recovery/
      shared/
    habits/
      HabitsPage.tsx
      components/
      hooks/
      services/
      utils/
      habits.css
  shared/
    api/axios.ts
    components/
  index.css
e2e/                       # Browser tests and test-only HTTP fixtures
docs/                      # Feature implementation and testing guides
```

The feature-based architecture separates pages, components, hooks, services and utilities. Shared UI components and centralized design tokens in `src/index.css` are reused across features.

### Authentication and shared API

Authentication and My Habits share the Axios client in `src/shared/api/axios.ts`. The integration uses a memory-only access JWT and a Django-managed HttpOnly refresh cookie. CSRF tokens are obtained from the backend JSON response rather than by reading the HttpOnly cookie.

The session API contract includes:

- `GET /api/auth/csrf/` — obtain `csrfToken` with credentials included.
- `POST /api/auth/login/` — send `phone`, `password` and `remember_me` (boolean), JSON content type, credentials and `X-CSRFToken`; a successful response supplies an access token and a refresh cookie.
- `POST /api/auth/token/refresh/` — renew the access token using the refresh cookie, credentials and CSRF header.
- `POST /api/auth/token/blacklist/` — invalidate the refresh session and clear the client session through the shared logout flow.

The shared client is responsible for protected request authentication, renewal and retry. The My Habits session adapter retains feature-specific error handling without implementing a separate refresh flow. This behavior must be covered by integration checks, including invalid or expired sessions and concurrent requests.

### My Habits

My Habits obtains habit data, progress and streak from Django. It does not generate demo habits if the API is unavailable. Session failures must not leave private habit data visible. See the feature implementation guide for state transitions, data contracts and integration boundaries.

## Quality checks

From the frontend repository:

```bash
npx playwright install chromium
npm run lint
npm run build
npm run test:e2e
```

To view the Playwright HTML report after running tests:

```bash
npx playwright show-report
```

Playwright uses controlled HTTP responses for deterministic browser tests against the Vite development server. These mocked scenarios do not require a live Django instance. Actual application use requires a working API and an authenticated session.

The frontend CI workflow is intended to run lint, build and E2E checks and upload Playwright reports and failure artifacts. Verify the merged workflow and actual results in the pull request. Generated reports, dependencies, build output and local secrets must not be committed.

### Integration verification

Before merging My Habits into `develop`, verify:

- [ ] Lint and production build pass.
- [ ] Authentication and My Habits E2E tests pass with the integrated router and API client.
- [ ] Successful login navigates to `/my-habits`; failed login remains on the login screen.
- [ ] Registration, recovery and logout still work.
- [ ] Session renewal occurs through one shared mechanism; expired sessions do not expose private habit data.
- [ ] Direct access and reload of `/my-habits` are handled appropriately for authenticated and unauthenticated users.
- [ ] Responsive layouts and design tokens are preserved for both features.
- [ ] Real backend integration is verified separately from mocked tests.
- [ ] CI checks and teammate review are complete.

## Developer guides

### Authentication

- [Authentication implementation](docs/authentication-implementation.md) — API contracts, token/session limitations, responsive rules, test matrix and sequence diagrams.
- [Authentication rubric checklist](docs/authentication-rubric-checklist.md)
- [Authentication backend test plan](docs/authentication-backend-test-plan.md)
- [Authentication architecture](docs/authentication-architecture.md)
- [Authentication API integration](docs/auth-integration-api2.md)
- [Registration implementation](docs/registration-implementation.md)
- [Password recovery implementation](docs/auth-recovery-implementation.md)
- [OTP countdown handoff](docs/otp-countdown-handoff.md)

### My Habits

- [My Habits implementation and integration](docs/my-habits.md) — feature map, API contract, state and session behavior, extension points and integration decisions.
- [My Habits testing](docs/my-habits-testing.md) — test boundaries, local execution, fixtures and CI troubleshooting.

### Infrastructure and API reference

- [Frontend Docker](docs/frontend-docker.md) — independent container build, health check and production gateway requirements.
- Backend Swagger UI: `/api/docs/` when Django is running; deployed API reference: [Swagger UI](https://api.habitree.fpna.ir/api/docs/) (subject to deployment availability).

Feature guides written before integration may still describe the former root redirect, manual session setup or separate session adapter. Review those references against the integrated implementation before marking documentation complete.

## Contributing

Use the existing feature/fix branch workflow and Conventional Commits. Submit changes through a pull request to `develop` with passing checks and teammate review. Do not push directly to `main`. When a backend response changes, update the corresponding schema, mapper and browser fixtures together. Keep the implementation and feature-specific documentation aligned.
