import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import pinkBloom from "../../../assets/hero-flower-pink.webp";
import purpleBloom from "../../../assets/hero-flower-purple.webp";
import blueBloom from "../../../assets/hero-flower-blue.webp";
import { useLandingSession } from "../hooks/useLandingSession";

export default function Hero() {
  const { isAuthenticated, isLoading } = useLandingSession();

  const buttonClass =
    "group inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-[12px] font-bold text-on-primary shadow-registration-button transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:bg-brand-dark hover:shadow-brand-cta-hover active:translate-y-0 active:scale-[0.98] sm:min-h-12 sm:px-6 sm:py-3 sm:text-sm";

  return (
    <section
      dir="rtl"
      className="w-full px-4 pb-10 pt-7 sm:px-6 md:px-10 md:pb-16 md:pt-12 lg:px-24 lg:pb-20"
    >
      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)_92px] items-center gap-3 overflow-hidden rounded-[26px] border border-surface-soft bg-surface-soft/55 px-4 py-7 shadow-brand-soft sm:grid-cols-[minmax(0,1fr)_145px] sm:gap-6 sm:rounded-[30px] sm:px-8 sm:py-9 md:grid-cols-[minmax(0,1fr)_220px] md:gap-10 md:px-12 md:py-12 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-16 lg:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 size-64 rounded-full bg-background/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-[38%] size-52 rounded-full bg-background/45 blur-3xl" />

        <div className="relative z-10 flex min-w-0 flex-col items-start gap-3 sm:gap-4 md:gap-5">
          <h1 className="max-w-[760px] text-right text-[21px] font-extrabold leading-[1.7] text-brand-dark sm:text-[30px] md:text-[42px] lg:text-[48px]">
            هر عادت خوب، با یک بذر کوچک شروع می‌شه.
          </h1>

          <p className="max-w-[700px] text-right text-[12px] leading-[2] text-botanical-copy sm:text-[14px] md:text-[16px]">
            عادت‌هات رو تعریف کن، هر روز ثبت کن و رشدشون رو در باغچه ببین.
          </p>

          <div className="mt-1 flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            {isLoading ? (
              <button
                type="button"
                disabled
                aria-busy="true"
                className={`${buttonClass} cursor-wait opacity-60`}
              >
                شروع کن
                <ArrowLeft className="size-4" />
              </button>
            ) : (
              <Link
                to={isAuthenticated ? "/my-habits" : "/login"}
                className={buttonClass}
              >
                شروع کن
                <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
              </Link>
            )}

            <a
              href="#features"
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-brand/20 bg-background/70 px-4 py-2.5 text-[12px] font-semibold text-brand-dark transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-brand/40 hover:bg-background hover:shadow-brand-ghost-hover active:translate-y-0 active:scale-[0.98] sm:min-h-12 sm:px-6 sm:py-3 sm:text-sm"
            >
              دیدن امکانات
            </a>
          </div>
        </div>

        <div className="relative mx-auto flex aspect-square w-full max-w-[280px] items-center justify-center">
          <div className="absolute aspect-square w-full rounded-full border border-brand/10" />
          <div className="absolute aspect-square w-[82%] rounded-full border border-dashed border-brand/10" />
          <div className="absolute aspect-square w-[65%] rounded-full bg-background/55 blur-xl" />

          <img
            src={purpleBloom}
            alt=""
            aria-hidden="true"
            className="hero-plant-side hero-plant-purple absolute z-[5] w-[43%] object-contain"
          />

          <img
            src={blueBloom}
            alt=""
            aria-hidden="true"
            className="hero-plant-side hero-plant-blue absolute z-[6] w-[39%] object-contain"
          />

          <img
            src={pinkBloom}
            alt="گل‌های رنگارنگ در حال رشد"
            className="hero-plant-main relative z-10 aspect-square w-[96%] object-contain"
          />
        </div>
      </div>
    </section>
  );
}
