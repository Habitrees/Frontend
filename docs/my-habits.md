# My Habits

My Habits is the personal habit-tracking feature of Habitree. It provides a Persian RTL interface for viewing habits, recording or undoing scheduled check-ins, and tracking progress and streaks. The feature is available at `/my-habits` and uses the Django REST API as its source of truth.

## Getting started

The frontend uses React, TypeScript, Vite, Tailwind CSS, React Router, Axios and Zod. Use Node.js 22 and npm for local development.

Start the configured backend and database from the backend repository:

```bash
docker compose up -d
```

From the frontend repository:

```bash
npm ci
npm run dev
```

Set `VITE_API_BASE_URL=/api` in the local frontend environment. Vite forwards `/api` requests to `http://127.0.0.1:8000`. Open `/my-habits` on the Vite development server (normally port 5173). A valid authenticated session is required. Until the authentication UI is integrated, a local development session can be established through the backend's CSRF and login endpoints using a development account.

## Architecture

The feature follows a feature-based architecture. UI, state management, HTTP communication and presentation utilities are separated.

```mermaid
flowchart LR
    UI[HabitsPage and components] --> Hook[useHabits]
    Hook --> Repo[HTTP repository]
    Repo --> Session[Session and shared Axios]
    Session <-->|HTTP| API[Django REST API]
    Repo --> DTO[Zod validation and mapper]
    DTO --> Hook
```

| Path | Responsibility |
| --- | --- |
| `src/features/habits/` | Feature route, page, components and responsive styling. |
| `src/features/habits/hooks/` | Fetching, state, mutations and error recovery. |
| `src/features/habits/services/` | Repository contract, API requests, session renewal, response validation and mapping. |
| `src/features/habits/utils/` | Pagination, display ordering, Jalali dates and completion feedback. |
| `src/shared/` | Shared HTTP client and reusable UI components. |
| `src/index.css` | Global design tokens and typography. |
| `e2e/` | Browser tests and test-only HTTP fixtures. |

## API integration

All runtime habit data comes from Django; there is no mock fallback. API responses are validated in `challengesDto.ts` and converted into UI models in `habitsMapper.ts`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/challenges/` | Retrieve habits and filter counts using `filter` and `ordering` query parameters. |
| DELETE | `/api/challenges/{id}/` | Delete a habit after confirmation. Returns 204; the frontend then refreshes the habit list and counts. |
| PUT | `/api/challenges/{id}/logs/{day}/` | Record a scheduled occurrence with an empty JSON object (`{}`). |
| DELETE | `/api/challenges/{id}/logs/{day}/` | Undo a recorded occurrence; returns the updated habit, not a deleted habit. |
| GET | `/api/auth/csrf/` | Obtain the CSRF token for session renewal. |
| POST | `/api/auth/token/refresh/` | Renew the access token using the refresh cookie and CSRF header. |

The list response contains `counts` and `results`. Both log operations return the updated habit. The `day` path parameter is the server-provided Jalali local date (`YYYY-MM-DD`). Consult the backend OpenAPI documentation and the frontend DTO schemas before modifying the API contract.

The access token is held in memory; the refresh token is supplied by Django in an HttpOnly cookie. Habit requests attempt session renewal after a 401 and retry at most once. Access denial clears private feature data. Network or response-validation errors are reported without substituting synthetic habits. If a write result is uncertain, the list must be refreshed before another action.

## Feature behavior

- **Filters and sorting:** Today, All and Completed are server-backed. Sorting is requested from the server; done-today or completed cards appear after pending cards. The frontend paginates the returned list into five items per page.
- **Check-ins:** Django determines eligibility, success, progress, streaks and plant growth. The frontend displays confirmed results, refreshes the list after mutations and celebrates successful new check-ins.
- **Scheduling:** The next occurrence is calculated for display from the server's local date and schedule. Weekly rules use Saturday = 0; monthly rules account for shorter Jalali months. This calculation does not grant permission to record a log.
- **UI:** Feature styles use shared design tokens and reusable controls. The page supports responsive layouts, keyboard sorting, accessible status messages and reduced motion.

## Shared habit card

Both `/my-habits` and `/groups/:id` render `HabitCard` and share the card styles in `habits.css` and data mapping in `habitsMapper.ts`. The scope controls the appropriate heading level and personal-only deletion; check-in behavior and permissions are still supplied by each page.

- The target for each occurrence is based on the configured `goal` (not `today_goal`), using the API's actual unit for time/count targets and the expected value for binary targets. The schedule line displays the formatted value directly, without a separate label, using `period_type` and `schedule_rule`: daily, selected weekdays, or the specified day of each Jalali month.
- `HabitCardHint` displays the description on the habit title and the plant name on its image. Both are available on hover, keyboard focus and tap; Escape or an outside press dismisses the hint. The description and plant name are not permanently displayed. Both hints use the shared light Habitree surface (`--habits-soft`), dark brand text (`--brand-dark`) and matching border (`--habits-search-border`). Progress, streak values, next-due dates and check-in logic are unchanged.
- Weekday labels follow the documented read-side convention (Saturday = 0), shared with the existing next-due calculation. Currently the create-habit and create-group weekday selector uses Saturday = 6, Sunday = 0, and forwards that mapping to the respective API; the write-side convention needs confirmation with the backend owner. Creation flows were intentionally left untouched.

### Review checklist

- [x] Reuse one card, hint component, mapper and styling for both scopes.
- [x] Preserve server-supplied goal units, show schedule information and preserve recording eligibility.
- [x] Implement RTL layouts for mobile, tablet and desktop, semantic headings, focus-visible styling and accessible hint descriptions.
- [x] Update E2E expectations for both routes, hover/focus/touch, and weekday/month-day labels.
- [x] Correct the upcoming-calendar test to accept computed `flex` as well as `inline-flex` (a flex child is blockified). The row direction, alignment, actual geometry, accessibility and next-date assertions remain mandatory. No production styling changed.
- [ ] Rerun the three upcoming-calendar viewport cases after this test-only correction; not executed here at the user's request.
- [ ] Execute E2E and confirm responsive rendering at the supplied viewport sizes in the developer environment. Browser execution was stopped at the user's request; the earlier launch attempt could not locate Chromium. No E2E pass is claimed.
- [ ] Confirm read/write weekday numbering with the backend and creation-flow owners.

## Testing

From the frontend root:

```bash
npx playwright install chromium
npm run lint
npm run build
npm run test:e2e
npx playwright show-report
```

Playwright exercises the actual frontend with controlled HTTP responses in `e2e/fixtures/habits-api.ts`. The suite covers tracking, filtering, sorting, pagination, scheduling, session renewal, error recovery, keyboard interaction and responsive layouts. These tests do not require a running backend and do not verify database persistence. The frontend CI workflow runs lint, build and browser tests and publishes test artifacts. Keep fixtures aligned with the API schemas; never import them into production source files.

## Integration notes

- **Authentication and routing:** The standalone branch redirects `/` to `/my-habits`. Integrate the feature into the authenticated route tree and consolidate session renewal, logout and account-switch handling with the shared authentication layer. Keep a single Axios client and token store.
- **Shared layout and habit management:** Integrate the feature-local header/navigation with the application shell. Creation, editing and deletion of habits are not connected in this branch; do not confuse deleting a log with deleting a habit. Group habits and garden integration remain separate features.
- **API changes:** Update the DTO schema, mapper and HTTP test fixtures together. If server-side pagination or a next-occurrence field is introduced, adapt the corresponding frontend logic rather than duplicating it.
- **Deployment:** Vite's API proxy is for development. The production gateway must serve the SPA routes and forward `/api/` to Django with the appropriate cookie, CSRF and HTTPS configuration.
