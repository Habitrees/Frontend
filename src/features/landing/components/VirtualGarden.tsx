
import sproutIcon from "../../../assets/4a8e7.svg";
import plantWater from "../../../assets/a8e5f.svg";
import plantReading from "../../../assets/bf79d.svg";
import plantCalm from "../../../assets/9c0ae.svg";
import plantWalking from "../../../assets/73717.svg";

// ==========================================
// Types
// ==========================================

type HabitPlant = {
  title: string;
  image: string;
};

type WeeklyDay = {
  day: string;
  count: number;
};

type StatCardProps = {
  value: string;
  label: string;
};

// ==========================================
// Data
// ==========================================

const habitPlants: HabitPlant[] = [
  { title: "نوشیدن آب", image: plantWater },
  { title: "مطالعه روزانه", image: plantReading },
  { title: "آرامش ذهن", image: plantCalm },
  { title: "پیاده‌روی", image: plantWalking },
];

const weeklyDays: WeeklyDay[] = [
  { day: "ش", count: 2 },
  { day: "ی", count: 2 },
  { day: "د", count: 2 },
  { day: "س", count: 3 },
  { day: "چ", count: 3 },
  { day: "پ", count: 4 },
  { day: "ج", count: 2 },
];

const todayHabits = [
  {
    title: "مطالعه روزانه",
    description: "۱۰ صفحه از یک کتاب",
    streak: "۲۱ روز",
    completed: true,
  },
  {
    title: "نوشیدن آب",
    description: "۸ لیوان آب در روز",
    streak: "۷ روز",
    completed: true,
  },
  {
    title: "پیاده‌روی",
    description: "۲۰ دقیقه فعالیت",
    streak: "۳ روز",
    completed: false,
  },
  {
    title: "آرامش ذهن",
    description: "۱۰ دقیقه تمرکز",
    streak: "۵ روز",
    completed: false,
  },
];

// ==========================================
// Stat Card
// ==========================================

function StatCard({ value, label }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--background)] px-2 py-3 md:py-4">
      <span className="whitespace-nowrap text-[19px] font-extrabold text-[var(--brand-dark)] md:text-[25px]">
        {value}
      </span>

      <span className="text-center text-[10px] leading-6 text-[var(--muted)] md:text-[12px]">
        {label}
      </span>
    </div>
  );
}

// ==========================================
// Dashboard Sidebar
// ==========================================

function DashboardSidebar() {
  const menuItems = [
    { label: "امروز", icon: "▦", active: true },
    { label: "باغچه من", icon: "♧", active: false },
    { label: "گزارش‌ها", icon: "▥", active: false },
    { label: "چالش‌ها", icon: "♧", active: false },
  ];

  return (
    <aside
      dir="rtl"
      className="hidden w-[112px] shrink-0 flex-col gap-4 border-l border-[var(--surface-soft)] pl-3 lg:flex xl:w-[120px]"
    >
      {/* منوی کناری */}

      <div className="flex flex-col gap-2">
        <p className="mb-1 px-2 text-[10px] text-[var(--muted)]">
          فضای شخصی من
        </p>

        {menuItems.map((item) => (
          <a
            key={item.label}
            href="#garden"
            className={`flex min-h-[38px] items-center gap-2 rounded-xl px-2 text-[11px] transition-colors ${
              item.active
                ? "bg-[var(--surface-soft)] font-bold text-[var(--brand-dark)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-soft)]"
            }`}
          >
            <span className="flex size-4 shrink-0 items-center justify-center">
              {item.icon}
            </span>

            <span>{item.label}</span>
          </a>
        ))}
      </div>

      {/* پیام انگیزشی */}

      <div className="mt-2 rounded-xl bg-[#f7f0eb] p-3">
        <div className="mb-2 text-[15px] text-[var(--brand)]">
          ♡
        </div>

        <p className="text-[10px] font-bold leading-6 text-[var(--brand-dark)]">
          روزهای سخت هم بخشی از مسیرند.
        </p>

        <p className="text-[10px] leading-5 text-[var(--muted)]">
          استمرار، مهربانانه ادامه می‌دهد.
        </p>
      </div>
    </aside>
  );
}

// ==========================================
// Garden Plants
// ==========================================

function GardenPlants() {
  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl bg-[#edf3ef] p-3 md:p-4">

      <h3 className="text-right text-[13px] font-bold leading-7 text-[var(--brand-dark)]">
        باغچه کوچک سارا
      </h3>

      <div className="grid grid-cols-2 gap-x-2 gap-y-3">
        {habitPlants.map((plant: HabitPlant) => (
          <div
            key={plant.title}
            className="flex min-w-0 flex-col items-center gap-1"
          >
            <img
              src={plant.image}
              alt=""
              className="size-[72px] object-contain md:size-[82px]"
            />

            <span className="text-center text-[10px] leading-5 text-[var(--brand-dark)]">
              {plant.title}
            </span>
          </div>
        ))}
      </div>

      <p className="text-center text-[10px] leading-6 text-[var(--muted)]">
        هر کدام، نشانه یک قدم از تو.
      </p>
    </div>
  );
}

// ==========================================
// Weekly Rhythm
// ==========================================

function WeeklyRhythm() {
  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl border border-[var(--surface-soft)] bg-white p-3 md:p-4">

      <h3 className="text-right text-[13px] font-bold text-[var(--brand-dark)]">
        ریتم این هفته
      </h3>

      <div className="flex h-[100px] items-end gap-2">
        {weeklyDays.map((item: WeeklyDay, index: number) => (
          <div
            key={`${item.day}-${index}`}
            className="flex min-w-0 flex-1 flex-col items-center gap-2"
          >
            <span className="text-[9px] text-[var(--muted)]">
              {item.count}
            </span>

            <div
              className={`w-full max-w-[25px] rounded-[5px] ${
                index === 0
                  ? "bg-[var(--brand)]"
                  : "bg-[var(--surface-soft)]"
              }`}
              style={{
                height: `${item.count * 13}px`,
              }}
            />

            <span className="text-[9px] text-[var(--muted)]">
              {item.day}
            </span>
          </div>
        ))}
      </div>

      <p className="text-right text-[10px] leading-6 text-[var(--muted)]">
        ۱۸ از ۲۸ ثبت هفتگی · ۶۴٪ پیشرفت
      </p>
    </div>
  );
}

// ==========================================
// Today Habits
// ==========================================

function TodayHabits() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-[var(--surface-soft)] bg-white p-3 md:p-4">

      {/* عنوان و تعداد عادت‌ها */}

      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] text-[var(--brand)]">
          ۲ از ۴ انجام شده
        </span>

        <h3 className="text-[13px] font-bold text-[var(--brand-dark)]">
          عادت‌های امروز
        </h3>
      </div>

      {/* نوار پیشرفت */}

      <div className="h-[5px] w-full overflow-hidden rounded-full bg-[var(--surface-soft)]">
        <div className="h-full w-1/2 rounded-full bg-[var(--brand)]" />
      </div>

      {/* لیست عادت‌ها */}

      <div className="flex flex-col">
        {todayHabits.map((habit) => (
          <div
            key={habit.title}
            className="flex items-center gap-2 border-b border-[var(--surface-soft)] py-3 last:border-b-0 md:py-3.5"
          >

            {/* وضعیت انجام عادت */}

            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${
                habit.completed
                  ? "bg-[var(--brand)] text-white"
                  : "bg-[var(--surface-soft)] text-[var(--brand-dark)]"
              }`}
              aria-label={habit.completed ? "انجام شده" : "انجام نشده"}
            >
              {habit.completed ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path
                    d="m5 12 4 4L19 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <span className="text-lg">+</span>
              )}
            </div>

            {/* عنوان و توضیحات */}

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-right text-[12px] font-bold text-[var(--brand-dark)]">
                {habit.title}
              </span>

              <span className="text-right text-[10px] leading-5 text-[var(--muted)]">
                {habit.description}
              </span>

              <span className="text-right text-[9px] leading-5 text-[var(--muted)]">
                امروز به عادتت رسیدگی کردی
              </span>
            </div>

            {/* استمرار */}

            <div className="flex shrink-0 flex-col items-center gap-1">
              <span className="text-[11px] font-bold text-[var(--brand)]">
                {habit.streak}
              </span>

              <span className="text-[9px] text-[var(--muted)]">
                استمرار
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* افزودن عادت */}

      <button
        type="button"
        className="flex min-h-[36px] w-full items-center justify-center gap-2 rounded-xl bg-[#faf4f6] text-[11px] font-medium text-[var(--brand)] transition-colors hover:bg-[var(--surface-soft)]"
      >
        <span className="text-base">+</span>
        ساخت عادت تازه
      </button>
    </div>
  );
}

// ==========================================
// Virtual Garden
// ==========================================

export default function VirtualGarden() {
  return (
    <section
      id="garden"
      dir="rtl"
      className="w-full px-4 py-10 md:px-8 md:py-14 lg:px-12 lg:py-16"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 md:gap-10">

        {/* عنوان اصلی بخش */}

        <div className="flex w-full flex-col items-center gap-2 text-center">
          <p className="text-[13px] font-bold leading-[1.9] text-[var(--brand)]">
            یک نگاه به Habitree
          </p>

          <h2 className="text-[28px] font-extrabold leading-[1.6] text-[var(--brand-dark)] md:text-[32px] lg:text-[36px]">
            جایی برای دیدن رشدت
          </h2>

          <p className="max-w-[640px] text-[14px] leading-[1.9] text-[var(--muted)] md:text-[16px]">
            عادت‌ها، استمرار و باغچه‌ات؛ همه در یک فضای آرام و روشن، کنار هم.
          </p>
        </div>

        {/* پیش‌نمایش داشبورد */}

        <div className="w-full overflow-hidden rounded-[24px] border border-[var(--surface-soft)] bg-white shadow-[0px_16px_40px_0px_var(--surface-soft)] md:rounded-[28px]">

          {/* سربرگ داشبورد */}

          <div
            dir="ltr"
            className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-[var(--surface-soft)] p-4 md:p-5"
          >
            {/* سمت چپ */}

            <span
              dir="rtl"
              className="rounded-full bg-[var(--surface-soft)] px-3 py-2 text-[11px] font-medium text-[var(--brand-dark)]"
            >
              پیش‌نمایش مفهومی
            </span>

            {/* سمت راست */}

            <div
              dir="rtl"
              className="flex items-center gap-2"
            >
              <span className="text-[14px] font-extrabold text-[var(--brand)]">
                باغچه سارا
              </span>

              <img
                src={sproutIcon}
                alt=""
                className="size-[22px] object-contain"
              />
            </div>
          </div>

          {/* محتوای داشبورد */}

          <div className="flex flex-col gap-5 p-3 md:gap-6 md:p-5 lg:flex-row lg:items-stretch lg:p-4">

            {/* سایدبار سمت راست */}

            <DashboardSidebar />

            {/* محتوای اصلی */}

            <main className="flex min-w-0 flex-1 flex-col gap-4 md:gap-5">

              {/* خوش‌آمدگویی */}

              <div className="flex flex-col gap-1">
                <h3 className="text-right text-[20px] font-extrabold leading-[1.9] text-[var(--brand-dark)] md:text-[25px]">
                  سلام سارا، وقت رشد کردنه!
                </h3>

                <p className="text-right text-[11px] leading-[1.9] text-[var(--muted)] md:text-[12px]">
                  جمعه، ۱۸ آبان · امروز هم یک قدم برای خودت
                </p>
              </div>

              {/* کارت‌های آماری */}

              <div
                dir="rtl"
                className="flex w-full gap-2 md:gap-3"
              >
                <StatCard
                  value="۴"
                  label="عادت فعال"
                />

                <StatCard
                  value="۲۱ روز"
                  label="بیشترین استمرار"
                />

                <StatCard
                  value="۵۰٪"
                  label="پیشرفت امروز"
                />
              </div>

              {/* لیست عادت‌ها و باغچه */}

              <div
                dir="rtl"
                className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_194px] lg:gap-4 xl:grid-cols-[minmax(0,1fr)_210px]"
              >

                {/* عادت‌های امروز - ستون سمت راست */}

                <TodayHabits />

                {/* باغچه و نمودار - ستون سمت چپ */}

                <div className="flex min-w-0 flex-col gap-4">
                  <GardenPlants />
                  <WeeklyRhythm />
                </div>

              </div>
            </main>
          </div>
        </div>

        {/* توضیحات پایین داشبورد */}

        <p className="text-center text-[11px] leading-[1.9] text-[var(--muted)]">
          این تصویر یک پیش‌نمایش مفهومی از محیط Habitree است.
        </p>
      </div>
    </section>
  );
}
