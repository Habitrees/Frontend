
import { Link } from "react-router-dom";

import philosophyPlant from "../../../assets/92921.svg";
import ctaPlant from "../../../assets/4aa48.svg";
import heartIcon from "../../../assets/e6329.svg";

export default function About() {
  return (
    <section
      id="about"
      dir="rtl"
      className="w-full overflow-hidden"
    >
      {/* معرفی Habitree */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-14 md:gap-8 md:px-10 md:py-16 lg:flex-row lg:items-center lg:gap-[104px] lg:px-24 lg:pb-20 lg:pt-6">

        {/* متن معرفی */}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-4 text-right">
          <p className="text-[13px] font-bold leading-[1.9] text-[var(--brand)]">
            درباره Habitree
          </p>

          <h2 className="text-[28px] font-extrabold leading-[1.6] text-[var(--brand-dark)] md:text-[36px]">
            برای رشد، به خودت فرصت بده.
          </h2>

          <p className="text-base leading-[1.9] text-[var(--muted)]">
            ما باور داریم تغییرهای ماندگار از کارهای کوچک شروع می‌شوند؛
            نه از برنامه‌های سنگین و انتظارهای بزرگ.
          </p>

          <p className="text-[15px] leading-[1.9] text-[var(--muted)]">
            Habitree همراهی آرام برای ساختن عادت‌هاست. اینجا هر تیک فقط
            یک کار انجام‌شده نیست؛ نشانه زمانی است که برای خودت گذاشته‌ای.
            باغچه‌ات یادآوری می‌کند که تلاش‌های کوچک، ارزش دیده شدن دارند.
          </p>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[var(--brand-dark)]">
              با ریتم خودت، بدون مقایسه
            </span>

            <img
              src={heartIcon}
              alt=""
              className="size-[18px] object-contain"
            />
          </div>
        </div>

        {/* تصویر و پیام فلسفه Habitree */}
        <div className="flex w-full flex-col items-center gap-4 rounded-[32px] bg-[var(--background)] p-8 lg:h-[356px] lg:w-[440px] lg:shrink-0">
          <img
            src={philosophyPlant}
            alt="تصویر گیاه در حال رشد"
            className="size-40 object-contain lg:size-[184px]"
          />

          <p className="text-center text-xl font-bold leading-[1.9] text-[var(--brand-dark)] md:text-2xl">
            «لازم نیست سریع رشد کنی؛ کافی‌ست ادامه بدهی.»
          </p>
        </div>
      </div>

      {/* دعوت به ثبت‌نام */}
      <div className="mx-auto w-full max-w-[1440px] px-6 pb-16 md:px-10 lg:px-24 lg:pb-16">
        <div className="flex w-full flex-col items-center gap-6 rounded-[32px] bg-[var(--brand-dark)] p-8 md:flex-row md:gap-6 md:p-12 lg:gap-20">

          {/* تصویر */}
          <div className="flex size-40 shrink-0 items-center justify-center rounded-[24px] bg-[var(--background)] md:size-[184px] lg:size-[240px]">
            <img
              src={ctaPlant}
              alt="تصویر گیاه"
              className="size-[144px] object-contain md:size-[160px] lg:size-[216px]"
            />
          </div>

          {/* متن و دکمه */}
          <div className="flex min-w-0 flex-1 flex-col items-start gap-4 text-right">
            <p className="text-[13px] leading-[1.9] text-[var(--surface-soft)]">
              اولین برگ، منتظر توست
            </p>

            <h2 className="text-[28px] font-extrabold leading-[1.6] text-[var(--background)] lg:text-[36px]">
              امروز، بذر فردای بهترت را بکار.
            </h2>

            <p className="text-[15px] leading-[1.9] text-[var(--surface-soft)]">
              یک عادت کوچک انتخاب کن. بقیه مسیر را قدم‌به‌قدم،
              کنار هم رشد می‌دهیم.
            </p>

            <Link
              to="/register"
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--brand)] px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-[var(--brand)]/90 md:w-auto"
            >
              رایگان ثبت‌نام کن
            </Link>

            <p className="text-xs leading-[1.9] text-[var(--surface-soft)]">
              شروع رایگان · بدون نیاز به کارت بانکی
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
