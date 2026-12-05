import type { ReactNode } from "react";
import { Flame, ListChecks, Sparkles, Sprout, Target, UsersRound } from "lucide-react";

type Feature = { id: string; title: string; description: string; caption: string; icon: ReactNode };

const features: Feature[] = [
  { id: "habit-tracking", title: "مدیریت عادت‌های مثبت و منفی", description: "عادت‌های مثبتت رو تقویت کن، عادت‌های منفی رو کنترل کن و برای ثبت روزانه یادآور بذار.", caption: "ثبت روزانه و یادآور", icon: <ListChecks className="size-7" strokeWidth={1.8} /> },
  { id: "flexible-goals", title: "هدف‌گذاری متناسب با خودت", description: "برای هر عادت، هدف زمانی، تعدادی یا انجام‌دادن و انجام‌ندادن تعیین کن.", caption: "زمانی · تعدادی · دوحالته", icon: <Target className="size-7" strokeWidth={1.8} /> },
  { id: "streak", title: "استمرار با انعطاف", description: "حالت Strict یا Flexible رو انتخاب کن و استمرار عادت‌هات رو دنبال کن.", caption: "Strict · Flexible", icon: <Flame className="size-7" strokeWidth={1.8} /> },
  { id: "virtual-garden", title: "باغچه‌ای برای رشد تو", description: "هر بار عادتت رو ثبت می‌کنی، گیاهش رشد می‌کنه و با تکمیل عادت به باغچه‌ات اضافه می‌شه.", caption: "هر عادت، یک گیاه", icon: <Sprout className="size-7" strokeWidth={1.8} /> },
  { id: "group-challenges", title: "چالش در کنار دوستان", description: "با دوستات چالش مشترک بساز و پیشرفت همدیگه رو دنبال کن.", caption: "چالش‌های مشترک", icon: <UsersRound className="size-7" strokeWidth={1.8} /> },
  { id: "smart-insights", title: "گزارش و همراهی هوشمند", description: "گزارش‌هات رو ببین و از پیشنهادهای مربی هوشمند برای ادامه مسیر کمک بگیر.", caption: "گزارش و پیشنهاد هوشمند", icon: <Sparkles className="size-7" strokeWidth={1.8} /> },
];

function FeatureCard({ feature, index }: { feature: Feature; index: number }): ReactNode {
  return (
    <article className={`group relative isolate flex min-h-[285px] min-w-0 flex-col items-start overflow-hidden rounded-[28px] border border-brand/[0.055] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-brand-card sm:p-7 ${index % 3 === 1 ? "bg-[linear-gradient(145deg,var(--surface-soft),var(--background))]" : "bg-[linear-gradient(145deg,var(--background),var(--surface-soft))]"}`}>
      <div className="pointer-events-none absolute -left-12 -top-12 -z-10 size-44 rounded-full bg-surface-soft/65 blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:bg-surface-soft" />
      <div className="pointer-events-none absolute bottom-0 left-0 -z-10 h-1 w-0 rounded-full bg-brand/55 transition-all duration-500 group-hover:w-full" />
      <div className="mb-6 flex w-full items-start">
        <div className="relative flex size-[68px] items-center justify-center rounded-[22px] bg-surface-soft/70 text-brand shadow-brand-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-background group-hover:shadow-brand-medium">
          <span className="transition-transform duration-300 group-hover:scale-110">{feature.icon}</span>
        </div>
      </div>
      <h3 className="text-[16px] font-bold leading-[1.9] text-brand-dark md:text-[17px]">{feature.title}</h3>
      <p className="mt-2 flex-1 text-[13px] leading-[2.05] text-botanical-copy md:text-[14px]">{feature.description}</p>
      <span className="mt-5 inline-flex items-center rounded-full border border-brand/10 bg-background/85 px-3.5 py-1.5 text-[11px] font-semibold leading-5 text-brand shadow-sm">{feature.caption}</span>
    </article>
  );
}

export default function Features(): ReactNode {
  return (
    <section id="features" dir="rtl" className="w-full scroll-mt-8 px-6 py-14 md:px-10 md:py-20 lg:px-24 lg:py-24">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 md:gap-10">
        <div className="max-w-[720px]">
          <h2 className="text-right text-[29px] font-extrabold leading-[1.65] text-brand-dark md:text-[36px] lg:text-[40px]">ابزارهایی برای عادت‌های ماندگار</h2>
          <p className="mt-2 text-right text-[14px] leading-[2] text-botanical-copy md:text-[15px]">از تعیین هدف تا دنبال‌کردن پیشرفت، همه‌چیز رو یک‌جا مدیریت کن.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {features.map((feature, index) => <FeatureCard key={feature.id} feature={feature} index={index} />)}
        </div>
      </div>
    </section>
  );
}
