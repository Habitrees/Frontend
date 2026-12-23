# Growth Reports

Growth Reports is Habitree's read-only reporting feature. It provides a Persian RTL interface for reviewing habit performance over daily, weekly and monthly periods. The feature is available at `/reports` through the application's existing sidebar and uses the Django REST API as the source of truth for growth statistics.

## Getting started

From the frontend repository, using the project's Node.js and npm environment:

```bash
npm ci
npm run dev
```

Open `/reports` on the Vite development server (normally port 5173) after signing in. The shared API client uses `VITE_API_BASE_URL` (normally `/api`); the Vite development proxy forwards requests to the configured backend. Set `VITE_API_PROXY_TARGET` if a different backend environment is needed. The current default target is the Habitree API.

## Architecture

The feature follows the existing feature-based architecture. Presentation, fetching, response validation, mapping and formatting are separated.

```mermaid
flowchart LR
    UI[ReportsPage and components] --> Hooks[Report hooks]
    Hooks --> Service[Reports service]
    Service --> Client[Shared Axios client]
    Client <-->|HTTP| API[Django REST API]
    Service --> DTO[Zod schema and mapper]
    DTO --> Hooks
```

| Path | Responsibility |
| --- | --- |
| `src/features/reports/routes.tsx` | Defines the reports route registered within the shared sidebar layout in `src/app/router.tsx`. |
| `src/features/reports/ReportsPage.tsx` | Owns the selected report query and renders loading, error and data states. |
| `src/features/reports/components/` | Header, report controls, summary cards, chart, tooltip, habit table, ranking and informational sections. |
| `src/features/reports/hooks/useGrowthReport.ts` | Loads reports when the query changes and manages retry, cancellation and errors. |
| `src/features/reports/hooks/useReportChartDetails.ts` | Loads and caches daily chart details on demand for the weekly view. |
| `src/features/reports/services/reports.service.ts` | Fetches growth reports using the shared authenticated Axios client. |
| `src/features/reports/services/reportsDto.ts` | Defines and validates the API response with Zod. |
| `src/features/reports/services/reportsMapper.ts` | Maps API fields into typed presentation models. |
| `src/features/reports/types.ts` | Defines query, period, summary, chart point and habit performance models. |
| `src/features/reports/utils/` | Jalali date labels and localized number, percentage and streak formatting. |
| `src/features/reports/reports.css` | Responsive, feature-scoped styling using existing global design tokens. |
| `e2e/reports.spec.ts`, `e2e/fixtures/reports-api.ts` | Browser scenarios and test-only HTTP fixtures. |

### Component interfaces

| Component | Main inputs |
| --- | --- |
| `ReportControls` | `query: ReportQuery`, `report: GrowthReport \| null`, `onChange` callback. |
| `ReportSummaryCards` | `summary: ReportSummary`. |
| `ReportChart` | `points: ReportChartPoint[]`, `summary: ReportSummary`, `period: ReportPeriod`. |
| `ReportChartTooltip` | Active chart point, optional chart-day details, position and identifier. |
| `ReportHabitTable`, `ReportHighlights` | `habits: ReportHabit[]`. |
| `ReportProgress`, `ReportStreak` | Typed progress values and accessible labels, or streak value and unit. |

## API integration

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/reports/growth/` | Retrieve aggregate statistics, chart points and per-habit performance. Also used for daily chart details. |
| GET | `/api/auth/csrf/` | Obtain a CSRF token for session renewal through the shared client. |
| POST | `/api/auth/token/refresh/` | Renew the access token through the shared authentication flow. |

The report endpoint accepts these query parameters from the frontend:

| Parameter | Description |
| --- | --- |
| `period` | `daily`, `weekly` or `monthly` (default UI selection: `weekly`). |
| `date` | Optional Jalali anchor date in `YYYY-MM-DD` format. Omit for the server's current local date. |

Example: `GET /api/reports/growth/?period=weekly&date=1405-09-11`.

### Response contract

| Field | Usage |
| --- | --- |
| `period`, `date` | Confirm the requested period and anchor date. |
| `range` | `start_date`, `end_date`, `timezone`, `previous_date` and `next_date` for range display and navigation. |
| `summary` | Success rate; success, failure, pending and due counts; active, completed and total habit counts; current and best streaks. |
| `chart` | Axis, series and points containing a key, label, success, failure and pending counts; weekly points can also contain a date. |
| `habits` | Habit identity, status, counts, success rate, current and best streaks and streak unit. |
| `filters`, `options` | Server-provided filtering metadata, validated by the DTO; additional habit filters are not exposed in the current UI. |

Streaks preserve the backend's day, week or month unit. The frontend maps the response to `GrowthReport`, `ReportSummary`, `ReportChartPoint` and `ReportHabit` without redefining backend success rates or streak calculations. Pending occurrences remain distinct from unsuccessful occurrences.

For the API contract, refer to the [Habitree OpenAPI documentation](https://api.habitree.fpna.ir/api/docs/#/), the backend reporting service and `reportsDto.ts`. Keep the schema, mapper and test fixtures aligned with API changes.

Authentication and token renewal use the shared Axios client; the feature does not introduce a separate token store. The backend is responsible for report access permissions. Invalid or failed responses produce an error state with retry, rather than fabricated values. Pending requests are cancelled when their query is no longer relevant.

## Feature behavior

- **Periods and navigation:** Weekly is selected initially. Users can switch between daily, weekly and monthly views, navigate using server-provided dates and return to the current period with Today. Today remains available in the current range without triggering another request. Forward navigation is limited to the current date.
- **Summary:** Displays success rate, current streak, best streak and active habit count using backend values.
- **Performance chart:** Daily reports group by habit, weekly reports by day and monthly reports by week. Hover, keyboard focus or touch exposes the counts for a chart point. Weekly tooltips retrieve habit names using the daily report endpoint for the selected date, and display them only if the daily counts match the weekly point. No additional report endpoint is needed. Monthly tooltips display aggregate counts, not individual habit names.
- **Habit performance:** Displays each habit's success rate, completed versus due occurrences, and current and best streaks.
- **Leading habits:** Displays up to five habits sorted by server-provided success rate, excluding habits with no resolved occurrences.
- **UI and accessibility:** Reuses the existing sidebar and shared Button, with global design tokens and Persian typography. The layout adapts to mobile, tablet and desktop. The chart provides keyboard-accessible controls and a screen-reader data table; the habit table supports horizontal scrolling on narrow screens. Loading and error states use status and alert semantics.

## Testing

From the frontend root:

```bash
npx playwright install chromium
npm run lint
npm run build
npm run test:e2e -- e2e/reports.spec.ts
npx playwright show-report
```

The reports suite uses Playwright with controlled HTTP responses in `e2e/fixtures/reports-api.ts`. It covers:

- Server-backed summary, chart, table and ranking; shared authentication and session renewal.
- Period switching, date navigation and the Today action.
- Chart details, caching and keyboard interaction.
- Server errors, retry, access denial, malformed responses and empty data.
- Shared sidebar routing and responsive layouts at 320, 768 and 1440 pixels.

Fixtures are test-only and must not be imported by production source files. These scenarios do not require a live backend and do not verify database persistence or production API availability. The suite is intended to run with the existing frontend CI. Test execution and live API verification should be confirmed before merge; passing results are not asserted in this document.

## Integration notes

- **AI:** Smart analysis and next-step suggestions are non-personalized demonstration content until the AI service is available. They do not consume or generate live report data.
- **Export and reminders:** PDF, CSV and reminder controls are disabled until the corresponding backend services are available. Export generation and reminder persistence belong to the backend.
- **Chart details:** A future API enhancement may include habit-level details directly in aggregate chart points, including monthly buckets, if needed. The current weekly tooltip uses the existing daily report API.
- **Deployment:** The production gateway must serve the SPA route and forward API requests to Django with the project's authentication, cookie, CSRF and HTTPS configuration.
