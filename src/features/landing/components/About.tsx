import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import philosophyPlant from "../../../assets/92921.svg";

export default function About() {
  return (
    <section
      id="about"
      dir="rtl"
      className="w-full px-5 py-12 sm:px-6 md:px-10 md:py-16 lg:px-24 lg:py-20"
    >
      <div className="relative mx-auto grid w-full max-w-[1180px] items-center gap-8 overflow-hidden rounded-[30px] border border-brand/10 bg-background px-5 py-7 shadow-brand-soft sm:px-8 sm:py-9 md:grid-cols-[minmax(0,1fr)_minmax(220px,310px)] md:gap-12 md:px-12 md:py-12 lg:rounded-[38px] lg:px-16">
        <div className="pointer-events-none absolute -left-24 -top-24 size-64 rounded-full bg-surface-soft/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-[38%] size-64 rounded-full bg-surface-soft/30 blur-3xl" />

        <div className="relative z-10 flex min-w-0 flex-col items-start gap-4">
          <h1 className="max-w-[660px] text-[28px] font-extrabold leading-[1.65] text-brand-dark sm:text-[32px] md:text-[38px] lg:text-[42px]">
            برای رشد، به خودت فرصت بده.
          </h1>

          <p className="max-w-[690px] text-[14px] leading-[2.15] text-botanical-copy md:text-[15px]">
            ما باور داریم تغییرهای ماندگار از کارهای کوچک شروع می‌شن؛ نه از
            برنامه‌های سنگین و انتظارهای بزرگ.
          </p>

          <p className="max-w-[690px] text-[14px] leading-[2.15] text-botanical-copy md:text-[15px]">
            Habitree همراهته تا عادت‌های خوب رو بسازی و قدم‌به‌قدم پیشرفتت رو
            ببینی. اینجا هر قدم کوچیک ارزش داره؛ حتی وقتی آهسته پیش می‌ری.
          </p>

          <p className="mt-1 text-[13px] font-semibold leading-[2] text-brand">
            با ریتم خودت، بدون مقایسه
          </p>

          <Link
            to="/register"
            className="group mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-[13px] font-bold text-on-primary shadow-registration-button transition-all duration-200 hover:-translate-y-1 hover:bg-brand-dark hover:shadow-brand-cta-hover active:translate-y-0"
          >
            ساختن اولین عادت
            <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
          </Link>
        </div>

        <div className="relative mx-auto flex w-full max-w-[310px] items-center justify-center">
          <div className="absolute inset-[2%] rounded-[34px] border border-brand/10 bg-surface-soft/35" />
          <div className="absolute -right-3 top-8 size-16 rounded-full bg-background/80 shadow-brand-soft" />
          <div className="absolute -left-2 bottom-9 size-11 rounded-full border border-brand/15 bg-background/80" />
          <div className="relative flex aspect-[0.94] w-full flex-col items-center justify-center overflow-hidden rounded-[30px] bg-surface-soft/40 px-5 py-6 shadow-brand-soft">
            <div className="absolute -right-10 -top-12 size-36 rounded-full bg-background/60 blur-2xl" />
            <img
              src={philosophyPlant}
              alt="گیاهی در گلدان، نمادی از رشد تدریجی عادت‌ها"
              className="relative z-10 mb-3 w-[72%] max-w-[190px] object-contain drop-shadow-[var(--garden-preview-shadow)] transition-transform duration-500 hover:-translate-y-1"
            />
            <p className="relative z-10 max-w-[230px] text-center text-[14px] font-extrabold leading-[2] text-brand-dark sm:text-[15px]">
              لازم نیست سریع رشد کنی؛
              <br />
              کافیه ادامه بدی.
            </p>
            <span className="absolute bottom-4 left-5 size-2 rounded-full bg-brand/25" />
            <span className="absolute right-6 top-5 size-1.5 rounded-full bg-brand/30" />
          </div>
        </div>
      </div>
    </section>
  );
}
