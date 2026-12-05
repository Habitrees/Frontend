import { Link } from "react-router-dom";
import logoSprout from "../../../assets/73806.svg";

export default function Navbar() {
  return (
    <header
      dir="rtl"
      className="w-full border-b border-surface-soft/80 bg-background px-5 py-4 md:px-10 lg:px-24"
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
        <Link
          to="/"
          aria-label="صفحه اصلی Habitree"
          className="flex shrink-0 items-center gap-2"
        >
          <span className="text-[22px] font-extrabold leading-none text-brand lg:text-[26px]">
            habitree
          </span>
          <span className="flex size-[40px] items-center justify-center rounded-[13px] bg-brand shadow-brand-logo md:size-[42px]">
            <img src={logoSprout} alt="" className="size-[25px] object-contain" />
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <Link
            to="/login"
            className="flex min-h-[42px] items-center justify-center rounded-[11px] px-3 text-[13px] font-semibold text-brand-dark transition-colors hover:bg-surface-soft/45 md:min-h-[46px] md:px-4 md:text-[14px]"
          >
            ورود
          </Link>
          <Link
            to="/register"
            className="flex min-h-[42px] items-center justify-center rounded-[11px] bg-brand px-4 text-[13px] font-bold text-on-primary shadow-registration-button transition-all hover:-translate-y-0.5 hover:bg-brand-dark md:min-h-[46px] md:px-5 md:text-[14px]"
          >
            ثبت‌نام
          </Link>
        </div>
      </div>
    </header>
  );
}
