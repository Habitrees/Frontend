import { CalendarCheck, SlidersHorizontal, Sprout } from "lucide-react";
import type { ReactNode } from "react";

type Step = {
  number: string;
  title: string;
  description: string;
  icon: ReactNode;
};

const steps: Step[] = [
  {
    number: "۰۱",
    title: "عادتت را تعریف کن",
    description: "نوع هدف و زمان‌بندی رو مشخص کن.",
    icon: <SlidersHorizontal className="size-6" strokeWidth={1.8} />,
  },
  {
    number: "۰۲",
    title: "هر روز ثبت کن",
    description: "عملکردت رو در زمان مناسب ثبت کن.",
    icon: <CalendarCheck className="size-6" strokeWidth={1.8} />,
  },
  {
    number: "۰۳",
    title: "پیشرفتت را ببین",
    description: "استمرارت و رشد گیاهت رو دنبال کن.",
    icon: <Sprout className="size-6" strokeWidth={1.8} />,
  },
];

export default function HowItWorks(): ReactNode {
  return (
    <section
      id="how-it-works"
      dir="rtl"
      className="w-full scroll-mt-8 bg-surface-soft/25 px-6 py-12 md:px-10 md:py-14 lg:px-24 lg:py-16"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 md:gap-10">
        <h2 className="text-center text-[27px] font-extrabold leading-[1.6] text-brand-dark md:text-[32px]">
          چطور کار می‌کند؟
        </h2>

        <div className="relative grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-8">
          <div className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-[29px] hidden border-t border-dashed border-brand/25 md:block" />
          {steps.map((step) => (
            <article
              key={step.number}
              className="relative flex min-w-0 items-center gap-4 md:flex-col md:gap-3 md:text-center"
            >
              <div className="relative z-10 flex size-[58px] shrink-0 items-center justify-center rounded-[20px] border border-brand/10 bg-background text-brand shadow-brand-step">
                {step.icon}
                <span className="absolute -left-2 -top-2 flex size-6 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-on-primary">
                  {step.number}
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="text-[16px] font-bold leading-[1.9] text-brand-dark md:text-[17px]">
                  {step.title}
                </h3>
                <p className="text-[13px] leading-[1.9] text-botanical-copy">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
