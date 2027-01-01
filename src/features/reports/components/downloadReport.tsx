import { Document, Font, Page, Text, View, pdf, Svg, Circle } from "@react-pdf/renderer";
import regular from "vazirmatn/fonts/ttf/Vazirmatn-Regular.ttf?url";
import bold from "vazirmatn/fonts/ttf/Vazirmatn-Bold.ttf?url";
import type { AIReportResponse } from "../services/aiReport.service";
import type { GrowthReport } from "../types";
import { formatNumber as num, formatPercent as percent, formatStreak as streak } from "../utils/reportFormat";

Font.register({ family: "Vazir", fonts: [{ src: regular }, { src: bold, fontWeight: 700 }] });

const plum = "#6e2948";
const sage = "#2f6b55";
const heading = { fontSize: 14, fontWeight: 700, color: plum, marginTop: 13, marginBottom: 6 };
const row = { flexDirection: "row-reverse" as const, alignItems: "center" as const, justifyContent: "space-between" as const };
const periods = { daily: "روزانه", weekly: "هفتگی", monthly: "ماهانه", custom: "بازه دلخواه" };
const next = { daily: "فردا", weekly: "هفته آینده", monthly: "ماه آینده", custom: "بازه بعدی" };

function suggestions(title: string, items?: string[]) {
  if (!items?.length) return null;
  return <>
    <Text style={heading} minPresenceAhead={32}>{title}</Text>
    {items.map((item, i) => (
      <View key={i} style={{ flexDirection: "row-reverse", marginBottom: 4, paddingHorizontal: 10, paddingVertical: 4,
        backgroundColor: "#f0f6f1", borderRight: "3 solid #91b69f" }}>
        <Text style={{ width: 22, fontWeight: 700, color: sage }}>{num(i + 1)}</Text>
        <Text style={{ flex: 1 }}>{item}</Text>
      </View>
    ))}
  </>;
}

export async function downloadReport(report: GrowthReport, ai: AIReportResponse["data"] | null) {
  const s = report.summary;
  const a = ai?.overall_analysis;
  const metrics = [
    ["زنجیره فعلی تا امروز", streak(s.currentStreak, s.currentStreakUnit)],
    ["بهترین زنجیره کل سابقه", streak(s.bestStreak, s.bestStreakUnit)],
    ["عادت فعال", num(s.activeHabits)],
    ["نوبت انجام‌شده", num(s.successCount)],
  ];
  const groups = [
    { title: "عادت‌هایی که خوب پیش رفتند", list: ai?.successful_habits, color: sage },
    { title: "عادت‌هایی که نیاز به توجه دارند", list: ai?.struggling_habits, color: plum },
  ];
  const rate = Math.max(0, Math.min(100, s.successRate));
  const blob = await pdf(
    <Document title="گزارش رشد هبیتری" language="fa">
      <Page size="A4" style={{ paddingHorizontal: 36, paddingTop: 56, paddingBottom: 52,
        fontFamily: "Vazir", direction: "rtl", textAlign: "right", fontSize: 11, lineHeight: 1.9, color: "#382e35" }}>
        <View fixed style={{ ...row, position: "absolute", top: 19, left: 36, right: 36,
          borderBottom: "1 solid #e6dedf", paddingBottom: 5, fontSize: 9, color: plum }}>
          <Text>مسیر رشد تو    /    گزارش {periods[report.period]}</Text>
          <Text style={{ fontWeight: 700, color: sage, fontSize: 12 }}>Habitree</Text>
        </View>
        <View style={{ ...row, backgroundColor: plum, color: "#ffffff", padding: 16, borderRadius: 12 }}>
          <View>
            <Text style={{ fontSize: 21, fontWeight: 700, marginBottom: 10 }}>گزارش رشد تو</Text>
            <Text>{report.rangeLabel}</Text>
            <Text>از {num(s.dueCount)} نوبت، {num(s.successCount)} انجام‌شده، {num(s.failureCount)} ناموفق و {num(s.pendingCount)} در انتظار</Text>
          </View>
          <View style={{ width: 90, height: 90 }}>
            <Svg width={90} height={90} viewBox="0 0 90 90">
              <Circle cx={45} cy={45} r={40} stroke="#90546e" strokeWidth={6} />
              {rate > 0 && <Circle cx={45} cy={45} r={40} stroke="#c7e7cd" strokeWidth={6}
                transform="rotate(-90 45 45)" strokeDasharray={`${rate * Math.PI * .8} 252`} />}
            </Svg>
            <Text style={{ position: "absolute", top: 18, width: 90, textAlign: "center", fontSize: 17, fontWeight: 700 }}>{percent(rate)}</Text>
            <Text style={{ position: "absolute", top: 47, width: 90, textAlign: "center", fontSize: 9 }}>نرخ تکمیل</Text>
          </View>
        </View>
        <View style={{ ...row, marginTop: 10 }}>
          {metrics.map(([label, value], i) => (
            <View key={label} style={{ width: "24%", borderRadius: 8, padding: 8, textAlign: "center",
              backgroundColor: i < 2 ? "#edf5ef" : "#faf0f3" }}>
              <Text style={{ fontSize: 14, fontWeight: 700, color: i < 2 ? sage : plum, marginBottom: 4 }}>{value}</Text>
              <Text style={{ fontSize: 9 }}>{label}</Text>
            </View>
          ))}
        </View>
        {ai ? <>
        <Text style={heading} minPresenceAhead={40}>تحلیل هوشمند عادت‌های تو</Text>
        {ai.weekly_progress?.analysis && <Text>{ai.weekly_progress.analysis}</Text>}
        {a?.summary && <Text style={{ marginTop: 4 }}>{a.summary}</Text>}
        {a?.general_recommendation && <Text style={{ marginTop: 8, padding: 10, backgroundColor: "#fbf2e6", borderRadius: 6 }}>
          <Text style={{ fontWeight: 700, color: plum }}>پیشنهاد کلی    </Text>{a.general_recommendation}
        </Text>}
        {suggestions("اقدام‌های پیشنهادی", a?.action_items)}
        {suggestions(`پیشنهادهای ${next[report.period]}`, a?.next_week_recommendations)}
        {groups.some(group => group.list?.length) && <Text break style={{ ...heading, marginTop: 0, fontSize: 18 }}>تحلیل و پیشنهاد برای هر عادت</Text>}
        {groups.map(({ title, list, color }) => list?.length ? <View key={title}>
          <Text style={{ ...heading, color }} minPresenceAhead={135}>{title}</Text>
          {list.map((h, i) => <View key={i} style={{ marginBottom: 7, padding: 10, borderRadius: 7, border: "1 solid #e7e2df" }}>
            <View style={{ ...row, color, fontWeight: 700 }} minPresenceAhead={28}>
              <Text style={{ maxWidth: "85%" }}>{h.title}</Text><Text>{percent(h.completion_rate)}</Text>
            </View>
            {h.analysis && <Text>{h.analysis}</Text>}
            {h.cause_analysis && <Text>{h.cause_analysis}</Text>}
            {[h.recommendation, h.improvement_recommendation].map((tip, j) => tip ?
              <Text key={j} style={{ color, marginTop: 3 }}><Text style={{ fontWeight: 700 }}>پیشنهاد    </Text>{tip}</Text> : null)}
          </View>)}
        </View> : null)}
        </> : <Text style={heading}>گزارش آماری — بدون تحلیل هوشمند</Text>}
        {report.habits.length > 0 && <>
          <Text style={heading} minPresenceAhead={65}>عملکرد عادت‌ها</Text>
          {[["عادت", "موفقیت", "انجام‌شده", "ناموفق", "در انتظار", "زنجیره فعلی", "بهترین زنجیره"],
            ...report.habits.map(h => [h.title, percent(h.successRate), num(h.completed), num(h.failed), num(h.pending),
              streak(h.currentStreak, h.streakUnit), streak(h.bestStreak, h.streakUnit)])].map((cells, i) =>
              <View key={i} wrap={false} style={{ ...row, padding: 5, fontSize: 9, backgroundColor: i === 0 ? sage : i % 2 ? "#eff5f1" : "#fff", color: i ? "#382e35" : "#fff" }}>
                {cells.map((cell, j) => <Text key={j} style={{ width: j ? "12.5%" : "25%", textAlign: j ? "center" : "right" }}>{cell}</Text>)}
              </View>)}
        </>}
        <View fixed style={{ ...row, position: "absolute", bottom: 17, left: 36, right: 36, paddingTop: 4,
          borderTop: "1 solid #e6dedf", color: "#75656b", fontSize: 9 }}>
          <Text>{report.rangeLabel}</Text>
          <Text render={({ pageNumber, totalPages }) => `صفحه ${num(pageNumber)} از ${num(totalPages)}`} />
        </View>
      </Page>
    </Document>
  ).toBlob();

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = report.period === "custom"
    ? `Habitree-custom-${report.startDate}-${report.endDate}.pdf`
    : `Habitree-${report.period}-${report.date}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
