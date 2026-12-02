
type Step = {
  number: string;
  title: string;
  description: string;
};

const steps: Step[] = [
  {
    number: "۰۱",
    title: "ساخت عادت",
    description: "یک هدف کوچک و یک گیاه برایش انتخاب کن.",
  },
  {
    number: "۰۲",
    title: "ثبت روزانه",
    description: "هر بار انجامش دادی، با یک تیک ثبتش کن.",
  },
  {
    number: "۰۳",
    title: "حفظ استمرار",
    description: "روزهای پیوسته را بساز؛ با ریتم خودت جلو برو.",
  },
  {
    number: "۰۴",
    title: "رشد گیاه",
    description: "با هر ثبت، جان گرفتن گیاهت را تماشا کن.",
  },
];

type StepCardProps = {
  step: Step;
};

function StepCard({ step }: StepCardProps) {
  return (
    <article className="flex w-full flex-col gap-4">
      {/* شماره مرحله و خط اتصال؛ در موبایل مخفی است */}
    <div className="hidden w-full items-center gap-4 md:flex">     

      {/* شماره مرحله در سمت راست */}
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[16px] font-bold text-[var(--brand-dark)]">
        {step.number}
      </span>      

      {/* خط اتصال در سمت چپ */}
      <div className="h-px flex-1 bg-[var(--surface-soft)]" />     

    </div>

      {/* عنوان و توضیحات */}
      <div className="flex w-full flex-col gap-2 text-right">
        <div className="flex items-start gap-4 md:hidden">
          <div className="flex min-h-12 min-w-12 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[16px] font-bold text-[var(--brand-dark)]">
            {step.number}
          </div>

          <div className="flex flex-1 flex-col gap-1">
            <h3 className="text-[19px] font-bold leading-[1.9] text-[var(--brand-dark)]">
              {step.title}
            </h3>

            <p className="text-[14px] font-normal leading-[1.9] text-[var(--muted)]">
              {step.description}
            </p>
          </div>
        </div>

        <div className="hidden flex-col gap-2 md:flex">
          <h3 className="text-[21px] font-bold leading-[1.9] text-[var(--brand-dark)]">
            {step.title}
          </h3>

          <p className="text-[14px] font-normal leading-[1.9] text-[var(--muted)]">
            {step.description}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      dir="rtl"
      className="w-full overflow-hidden px-6 py-14 md:px-10 md:py-16 lg:px-24 lg:py-20"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 md:gap-10">
        {/* عنوان بخش */}
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <p className="w-full text-[13px] font-bold leading-[1.9] text-[var(--brand)]">
            از تصمیم تا ریشه
          </p>

          <h2 className="w-full text-[28px] font-extrabold leading-[1.6] text-[var(--brand-dark)] md:text-[32px] lg:text-[36px]">
            چطور کار می‌کند؟
          </h2>

          <p className="w-full max-w-[640px] text-[14px] font-normal leading-[1.9] text-[var(--muted)] md:text-[16px]">
            چهار قدم ساده؛ نه برای بی‌نقص بودن، برای هر روز کمی بهتر شدن.
          </p>
        </div>

        {/* مراحل */}
        <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-8 md:gap-y-10 lg:grid-cols-4 lg:gap-8">
          {steps.map((step) => (
            <StepCard key={step.number} step={step} />
          ))}
        </div>
      </div>
    </section>
  );
}
