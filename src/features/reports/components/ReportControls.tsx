import { useEffect, useId, useRef, useState } from "react";
import { CalendarCheck, CalendarDays, ChevronDown } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import type { AIReportResponse } from "../services/aiReport.service";
import type { GrowthReport, ReportQuery, ReportDateRange } from "../types";
import { MAX_REPORT_RANGE_DAYS, formatReportDate, reportRangeDays, todayReportDate } from "../utils/reportDate";
import { queryForRange, reportQueryKey } from "../utils/reportQuery";
import { ReportRangePicker } from "./ReportRangePicker";

interface ReportControlsProps {
  aiReport: AIReportResponse["data"] | null;
  aiLoading: boolean;
  aiError: string | null;
  analysisAvailable: boolean;
  onRequestAnalysis: () => Promise<AIReportResponse["data"] | null>;
  query: ReportQuery;
  report: GrowthReport | null;
  timezone?: string;
  onChange: (next: ReportQuery) => void;
}

type Endpoint = keyof ReportDateRange;
const endpoints: { key: Endpoint; label: string }[] = [
  { key: "start_date", label: "تاریخ شروع" },
  { key: "end_date", label: "تاریخ پایان" },
];

function getRangeError(range: ReportDateRange, today: string): string | null {
  if (range.start_date > range.end_date) return "تاریخ شروع نباید بعد از پایان باشد.";
  if (range.end_date > today) return "تاریخ پایان نمی‌تواند در آینده باشد.";
  if (reportRangeDays(range.start_date, range.end_date) > MAX_REPORT_RANGE_DAYS) return "بازه گزارش حداکثر ۳۶۶ روز است.";
  return null;
}

export function ReportControls({ query, report, timezone, onChange, aiReport, aiLoading, aiError, analysisAvailable, onRequestAnalysis }: ReportControlsProps) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [activeEndpoint, setActiveEndpoint] = useState<Endpoint | null>(null);
  const [draftRange, setDraftRange] = useState<ReportDateRange | null>(null);
  const controlRef = useRef<HTMLElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const errorId = useId();
  const dateValueId = useId();
  const locked = saving || aiLoading;
  const today = todayReportDate(timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
  const selectedRange: ReportDateRange = query.period === "custom"
    ? { start_date: query.start_date, end_date: query.end_date }
    : {
      start_date: report?.startDate ?? query.date ?? today,
      end_date: report?.endDate ?? query.date ?? today,
    };
  const range = draftRange ?? selectedRange;
  const dirty = range.start_date !== selectedRange.start_date || range.end_date !== selectedRange.end_date;
  const error = getRangeError(range, today);

  useEffect(() => {
    if (!activeEndpoint) return;
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !controlRef.current?.contains(event.target)) setActiveEndpoint(null);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setActiveEndpoint(null);
      (activeEndpoint === "start_date" ? startRef : endRef).current?.focus();
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [activeEndpoint]);

  function closeCalendar() {
    if (activeEndpoint) (activeEndpoint === "start_date" ? startRef : endRef).current?.focus();
    setActiveEndpoint(null);
  }

  function applyRange(nextRange: ReportDateRange) {
    if (locked) return;
    setActiveEndpoint(null);
    // Validate the new range itself rather than the previous render's draft.
    if (getRangeError(nextRange, today)) {
      setDraftRange(nextRange);
      return;
    }
    setDraftRange(null);
    setFailed(false);
    if (report && nextRange.start_date === selectedRange.start_date && nextRange.end_date === selectedRange.end_date) return;
    const next = queryForRange(nextRange);
    if (reportQueryKey(next) !== reportQueryKey(query)) onChange(next);
  }

  function selectEndpoint(key: Endpoint, date: string) {
    if (locked) return;
    const nextRange = { ...range, [key]: date };
    if (key === "start_date") {
      setDraftRange(nextRange);
      // Move directly to the second endpoint without applying a partial range.
      setActiveEndpoint("end_date");
      return;
    }
    closeCalendar();
    applyRange(nextRange);
  }

  async function savePdf(withAnalysis = analysisAvailable) {
    if (!report || locked || activeEndpoint || dirty) return;
    const snapshot = report;
    setSaving(true);
    setFailed(false);
    try {
      const analysis = withAnalysis ? aiReport ?? await onRequestAnalysis() : null;
      if (withAnalysis && !analysis) return;
      const { downloadReport } = await import("./downloadReport");
      await downloadReport(snapshot, analysis);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="reports-controls" ref={controlRef} aria-label="بازه گزارش">
      <form className="reports-filter-form" aria-label="فیلتر گزارش" onSubmit={(event) => event.preventDefault()}>
        <div className="reports-filter-fields">
          {endpoints.map(({ key, label }) => (
            <div className="reports-date-field" key={key}>
              <button type="button" className="reports-range-trigger"
                ref={key === "start_date" ? startRef : endRef}
                aria-label={`انتخاب ${label}`} aria-expanded={activeEndpoint === key} aria-haspopup="dialog"
                aria-controls={activeEndpoint === key ? panelId : undefined}
                aria-invalid={Boolean(error)} aria-describedby={`${dateValueId}-${key}${error ? ` ${errorId}` : ""}`}
                disabled={locked} onClick={() => setActiveEndpoint((open) => open === key ? null : key)}>
                <span className="reports-range-trigger-icon"><CalendarDays size={19} aria-hidden="true" /></span>
                <span className="reports-range-trigger-text">
                  <span>{label}</span>
                  <strong id={`${dateValueId}-${key}`}>{formatReportDate(range[key])}</strong>
                </span>
                <ChevronDown size={16} aria-hidden="true" className="reports-range-chevron" />
              </button>
              {activeEndpoint === key && !locked && (
                <ReportRangePicker key={key} id={panelId} label={`انتخاب ${label}`} value={range[key]} today={today}
                  onSelect={(date) => selectEndpoint(key, date)}
                  onClose={closeCalendar} />
              )}
            </div>
          ))}

        </div>
        {dirty && !error && <p className="text-fine text-login-muted">برای نمایش گزارش، تاریخ پایان را انتخاب کن؛ حتی اگر پایان تغییر نکرده است.</p>}
        {error && <p id={errorId} role="alert" className="reports-range-error">{error}</p>}
        <div className="reports-filter-actions">
          <div className="reports-export-actions" role="group" aria-label="خروجی گزارش">
            <Button className="reports-export" variant="secondary" disabled={!report || locked || Boolean(activeEndpoint) || dirty}
              title={dirty ? "ابتدا تاریخ پایان را انتخاب کن تا بازه اعمال شود" : !analysisAvailable ? "دانلود گزارش آماری این بازه" : "دانلود گزارش کامل"}
              onClick={() => void savePdf()}>
              {saving ? "در حال ساخت…" : "PDF"}
            </Button>
          </div>
          <div className="reports-filter-submit">
            <Button type="button" variant="secondary" className="reports-today-button" disabled={locked}
              onClick={() => applyRange({ start_date: today, end_date: today })}>
              <CalendarCheck size={17} aria-hidden="true" /> امروز
            </Button>
          </div>
        </div>
      </form>
      {analysisAvailable && aiError && report && <div className="reports-range-fallback">
        <p className="text-caption text-login-muted">تحلیل هوشمند این گزارش در دسترس نیست؛ خروجی آماری همچنان قابل دانلود است.</p>
        <Button className="reports-export" variant="secondary" disabled={locked || Boolean(activeEndpoint) || dirty} onClick={() => void savePdf(false)}>PDF بدون تحلیل</Button>
      </div>}
      {failed && <p role="alert" className="text-fine text-feedback-error">ساخت فایل PDF ناموفق بود. دوباره تلاش کن.</p>}
    </section>
  );
}
