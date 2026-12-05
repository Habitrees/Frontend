import { useState } from "react";
import { ChevronDown } from "lucide-react";

const questions = [
  {
    question: "Habitree چه کمکی به من می‌کند؟",
    answer:
      "می‌توانی عادت‌های مثبتت را تقویت کنی، عادت‌های منفی را زیر نظر بگیری و روند پیشرفتت را در طول زمان ببینی.",
  },
  {
    question: "برای هر عادت چه نوع هدفی می‌توانم تعیین کنم؟",
    answer:
      "برای هر عادت می‌توانی هدف زمانی، تعدادی یا دوحالته (انجام‌دادن و انجام‌ندادن) مشخص کنی.",
  },
  {
    question: "تفاوت حالت Strict و Flexible چیست؟",
    answer:
      "در حالت Strict با انجام‌ندادن عادت در بازه تعیین‌شده، زنجیره استمرار قطع می‌شود. در حالت Flexible برای جبران یک روز فرصت محدودی داری؛ قوانین آن برای هر چالش مشخص است.",
  },
  {
    question: "گیاه هر عادت چطور رشد می‌کند؟",
    answer:
      "با ثبت پیشرفت عادت، گیاه مربوط به آن مرحله‌به‌مرحله رشد می‌کند و پس از تکمیل عادت به باغچه‌ات اضافه می‌شود.",
  },
  {
    question: "آیا می‌توانم با دوستانم عادت مشترک داشته باشم؟",
    answer:
      "Habitree امکان تعریف چالش‌های گروهی را در نظر گرفته است. اطلاعات هر کاربر به‌صورت پیش‌فرض خصوصی است و فقط داده‌های مربوط به چالش مشترک در گروه نمایش داده می‌شود.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      dir="rtl"
      className="w-full scroll-mt-8 px-6 py-14 md:px-10 md:py-16 lg:px-24 lg:py-20"
    >
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-7">
        <div>
          <h1 className="text-[27px] font-extrabold leading-[1.65] text-brand-dark md:text-[32px]">
            سؤالات متداول
          </h1>
          <p className="mt-2 text-[14px] leading-[2] text-botanical-copy">
            پاسخ چند سؤال درباره ساخت عادت و استفاده از Habitree.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {questions.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-answer-${index}`;

            return (
              <div
                key={item.question}
                className={`rounded-2xl border transition-colors duration-200 ${
                  isOpen
                    ? "border-brand/25 bg-surface-soft/35"
                    : "border-surface-soft bg-background"
                }`}
              >
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex min-h-[62px] w-full items-center justify-between gap-4 px-5 py-4 text-right"
                  >
                    <span className="text-[14px] font-bold leading-[1.9] text-brand-dark md:text-[15px]">
                      {item.question}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`size-5 shrink-0 text-brand transition-transform duration-200 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>
                </h2>
                <div hidden={!isOpen} id={panelId} className="px-5 pb-5">
                  <p className="border-t border-brand/10 pt-3 text-[13px] leading-[2.1] text-botanical-copy md:text-[14px]">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
