# Growth Reports

Growth Reports is Habitree's read-only reporting feature. It provides a Persian RTL interface for reviewing historical habit performance over a selected Jalali date range, with general statistics and habit details on demand. The feature is available at `/reports` within the existing authenticated sidebar layout. Django is the source of truth for growth statistics.

## Getting started

From the frontend repository:

```bash
npm ci
npm run dev
```

Sign in and open `/reports`. The shared API client uses `VITE_API_BASE_URL` (normally `/api`); set `VITE_API_PROXY_TARGET` to select a backend environment. The default development proxy target is the Habitree API.

## Architecture

```mermaid
flowchart LR
    UI[ReportsPage and components] --> Hooks[Report hooks]
    Hooks --> Service[Report service]
    Service --> Client[Shared authenticated Axios]
    Client <-->|HTTP| API[Django REST API]
    Service --> DTO[Zod validation and mapper]
    DTO --> Hooks
    Hooks --> AI[Existing n8n AI workflow]
    UI --> PDF[PDF export]
```

| Path | Responsibility |
| --- | --- |
| `src/features/reports/ReportsPage.tsx` | Selected report query, state, chart, summary, habits and AI results. |
| `components/ReportControls.tsx` | Independent start/end date fields, automatic apply after end selection, Today and aggregate PDF export. |
| `components/ReportRangePicker.tsx` | Report calendar for one historical endpoint, with independent month/year navigation. |
| `components/downloadReport.tsx` | Client-side PDF generation using React PDF and embedded Vazirmatn fonts. |
| `hooks/useGrowthReport.ts` | Query-specific loading, cancellation, error and retry states; a null query performs no read. |
| `components/ReportChart.tsx` | General single-day occurrence bars and multi-day trend. |
| `components/ReportHabitTable.tsx` | Per-habit interval statistics and one expandable detail panel with focus restoration. |
| `components/ReportHabitContinuity.tsx` | Independently loaded status timeline with successful-occurrence segments; local status for single-day reports. |
| `components/ReportHabitTrend.tsx` | Recharts line visualization, daily percentage, tooltip and expandable date-level details. |
| `components/ReportAxisHint.tsx` | Visible axis titles with hover, focus and touch explanations. |
| `utils/reportTrend.ts` | Display-only daily rates and successful-occurrence segments from API counts. |
| `components/ReportChartTooltip.tsx` | Status counts and habit names from the already-loaded daily report. |
| `hooks/useAIReport.ts` | On-demand AI generation using the selected report and previous-period comparison. |
| `services/reports.service.ts` | Shared authenticated GET and response/query matching. |
| `services/reportsDto.ts`, `services/reportsMapper.ts` | Zod validation and typed UI model mapping. |
| `services/aiReport.service.ts` | Existing AI request mapping, mode availability and response validation. |
| `types.ts`, `utils/reportQuery.ts`, `utils/reportDate.ts` | Report modes, query serialization, Jalali labels and civil-date arithmetic. |
| `reports.css` | Scoped responsive styling with existing design tokens. |
| Shared UI and date utilities | Existing Button, Jalali month helpers and design tokens are reused; the shared single-date picker is unchanged. |

Paths without a `src/` prefix are relative to `src/features/reports/`. Controls receive a typed `ReportQuery` and a validated `GrowthReport`. Each calendar receives one endpoint, the current day and selection/close callbacks. Selecting a start date drafts it without a read and opens and focuses the end calendar automatically. Selecting a valid end date automatically applies both dates; to retain the existing end after changing the start, select the same end date again. No separate Apply button is needed. Today applies the current day immediately. Choosing a habit in the performance table opens its details below the table and leaves the general report visible.

## API integration

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/reports/growth/` | Summary, day-level chart points, per-habit performance and unfiltered habit options. |
| GET | `/api/auth/csrf/` | Existing shared session renewal. |
| POST | `/api/auth/token/refresh/` | Existing shared access-token renewal. |

The growth endpoint accepts mutually exclusive query modes:

| Mode | Parameters |
| --- | --- |
| Preset | `period=daily\|weekly\|monthly`, optional Jalali `date=YYYY-MM-DD`. |
| Custom | Both Jalali `start_date` and `end_date` (inclusive). Do not send `period` or `date`. |

Examples:

```http
GET /api/reports/growth/?period=daily&date=1405-09-11
GET /api/reports/growth/?start_date=1405-09-07&end_date=1405-09-10
GET /api/reports/growth/?start_date=1405-09-07&end_date=1405-09-10&habit_id=3
```

The daily query is used automatically when both endpoints are the same day; otherwise the custom query is used. Weekly and monthly API modes remain supported by the backend but are not exposed as controls. The endpoint accepts optional positive integer `habit_id` in either mode. The general report never sends `habit_id`. Opening multi-day habit details sends `habit_id` for the same applied dates; closing them does not reload the general response. Single-day habit details use the already-loaded per-habit counts. The selected habit ID comes from the validated general response’s `habits` entries. A filtered response must match both the date query and selected habit.

The custom interval must be ordered and at most 366 days (including both endpoints). Reports use historical dates up to today. Dates are transmitted in ASCII Jalali format regardless of locale; the picker selects Jalali date keys and uses shared civil-date conversion utilities for interval arithmetic.

### Response contract

| Field | Usage |
| --- | --- |
| `period`, `date` | Custom response has `period: "custom"` and `date` equal to the inclusive end date; preset response retains the requested period and anchor. |
| `range` | `start_date`, `end_date`, `timezone`, `previous_date`, `next_date`; custom adds `previous_start_date`, `previous_end_date`, `next_start_date`, `next_end_date`. |
| `summary` | Server success rate, completed/failed/pending/due occurrences, active habits and streaks. |
| `chart` | `habits`, `days` or `weeks` axis and chart points; custom mode supplies a daily point per inclusive date. |
| `habits` | Habit identity, statuses, due/success/failure/pending counts, success rate and streak values/units. |
| `filters`, `options` | The habit filter is validated against the request, and `options.habits` supplies the full authorized option list. |

The implementation follows the [OpenAPI documentation](https://api.habitree.fpna.ir/api/docs/#/Reports/reports_growth_retrieve) and backend `reports/serializers.py` / `reports/services.py` on develop (commit `94c12e85884bd6df5ded18d1120aa80d5eec0ba2`). A response is displayed only when its period, requested dates and habit scope match. The frontend uses server summary rates and streaks unchanged. The overview derives each day’s percentage from validated outcome counts. The habit timeline connects consecutive successful scheduled occurrences for visualization only; it does not calculate the official streak or replace server statistics.

## Feature behavior

- **Date selection:** Today is the initial report. The start and end fields each open a single historical Jalali calendar with their own selected month and year. Month arrows move one month; month/year controls allow direct jumps. The interval may span months or years, up to 366 inclusive days. Dates in the future, reversed bounds and longer intervals are rejected before sending a request. A start-date selection opens and focuses the end calendar automatically without requesting statistics. Escape or closing the calendar allows the end to be selected later. Selecting an end date validates the complete new interval and applies it immediately if valid; invalid intervals remain drafts and send no request. Selecting the existing end again commits a changed start without a separate Apply button. Applying an unchanged successful query does not reload. The Today action immediately applies today's date and closes any previous habit details when the applied interval changes.
- **Habit details:** Select a habit name in the performance table to open its panel below the table. Only one panel opens at a time; choosing it again or closing it restores focus to its trigger. General summary, chart, table, AI and PDF stay scoped to all habits. A single-day detail uses local counts; multi-day details use an independent request with their own loading/error/retry. Changing the applied interval closes the panel.
- **Chart:** Single-day overview bars display successful, failed and pending occurrences. Multi-day overview displays only each day’s successful finalized percentage, with dates on the horizontal axis and percentages vertically. A monotone curve rounds the visual transitions between actual daily points without changing their values or connecting missing results. Pending and unscheduled days do not contribute to the denominator; days without finalized results have no percentage point. The habit detail uses a categorical timeline: completed, incomplete and pending on the vertical axis; scheduled dates on the horizontal calendar axis, with unscheduled dates left blank. Green segments connect consecutive successful scheduled occurrences across unscheduled days. Failed and pending occurrences interrupt the segment; pending does not count as failure. Multiple statuses on an exceptional day are shown separately. This is not the official strict/flexible streak, which remains server-sourced. Axis hints and expandable accessible tables expose exact date-level data.
- **Streaks:** Django calculates current/best streaks over the habit's recorded history through today (not solely over the chosen date interval). The labels clarify their scope; range-specific success/failure/pending counts are taken directly from the report response.
- **Summary:** The success count appears once in the overview; the success rate, active habits, current and best streaks remain server-sourced. The AI results and their existing ranking remain unchanged.
- **AI:** For a single day, the existing n8n workflow receives the daily report payload with dates, general summary and all habit statistics. The preceding comparison also uses all habits; opening habit details does not reset or scope AI results. Custom analysis remains disabled by default pending confirmation of the AI workflow contract. After the workflow accepts `report_type: "custom"` and confirms the selected start/end dates in its response, set `VITE_ENABLE_CUSTOM_REPORT_AI=true` and rebuild/restart. The preceding comparison uses the backend-provided previous custom range. Daily analysis is never presented as analysis for a multi-day interval.
- **PDF:** Daily export generates analysis if necessary; multi-day export includes statistics for the selected interval, with AI text only when the custom workflow is enabled and generation succeeds. PDF always uses the full applied interval and all habits, regardless of the opened habit details. While an uncommitted date change is present, export is disabled. If requested AI generation fails, a statistics-only PDF remains available. CSV is not exposed.
- **Accessibility:** Semantic headings/tables, labeled date and habit controls, expandable habit details with focus restoration, focus restoration, Escape dismissal, visible focus, status and error feedback, and responsive layout. The trend chart and calendar are scoped to Reports; other feature calendars are unchanged.

## Testing

```bash
npm run lint
npm run build
npm run test:e2e -- e2e/reports.spec.ts e2e/reports-range.spec.ts e2e/reports-ai.spec.ts e2e/report-trend.spec.ts
```

Playwright uses controlled API responses and the merged shared authentication behavior, in `e2e/fixtures/reports-api.ts`. The suites cover single-day and multi-day selection, independent month/year navigation, automatic end-calendar opening and focus, dismissal without a request, automatic end-date apply, selection of the existing end after a start-only edit, unchanged end selection, cross-year intervals, ordering validation, future-date protection, unchanged selections, Today, the 366-day limit, responsive fields, on-demand habit query serialization, opening/closing/switching details, axis hints, daily percentages and successful-occurrence segments (including unscheduled, failed, pending and mixed days), no-data behavior, independent retries, unfiltered PDF, unfiltered AI inputs and retention of existing AI results and the default custom-AI-disabled behavior. Keep the custom AI flag off for the default suite; add live contract verification and enabled-workflow tests with the AI team before enabling it.

## Integration notes

- No authentication, router, session store or backend endpoints are replaced by this feature.
- FS sections 6.6, 6.9 and the acceptance criteria call for progress/success statistics, current/best streaks and weekly/monthly reports; arbitrary date intervals cover these reporting periods and annual intervals within the API limit. Scheduled AI reporting and backend PDF/CSV delivery remain separate integration responsibilities.
- The contract was checked against the provided Swagger and backend source. Authenticated live API and n8n custom-mode calls still require integration verification.
- Tests, lint and build are not executed as part of this delivery; verify before merge.

## Delivery checklist

- Feature-based React/TypeScript, shared Button and Jalali utilities, existing design tokens, scoped styles and existing authenticated route reused.
- Semantic sections, single page h1, native labels/buttons, keyboard focus, status labels and accessible chart tables reviewed in source.
- Responsive layout rules and Playwright desktop/tablet/mobile coverage written; Recharts reuses the project’s existing dependency; visual and runtime checks remain pending.
- Figma was not edited; the requested report controls and chart design intentionally supersede the previous layout. No authentication, shared calendar, other feature or route changes.
- Report tests and documentation updated. Lint, build and tests not executed under the delivery rules.
