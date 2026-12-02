
import { Link } from "react-router-dom";
import logoSprout from "../../../assets/73806.svg";

type NavigationItem = {
  label: string;
  href: string;
};

const navigationItems: NavigationItem[] = [
  { label: "امکانات", href: "#features" },
  { label: "چطور کار می‌کند؟", href: "#how-it-works" },
  { label: "باغچه من", href: "#garden" },
  { label: "درباره ما", href: "#about" },
];

export default function Navbar() {
  return (
    <header
      dir="rtl"
      className="w-full bg-[var(--background)] px-6 py-6 md:px-10 lg:px-24"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4">

        {/* ردیف اصلی */}
        <div
          dir="ltr"
          className="grid w-full grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[auto_1fr_auto]"
        >

          {/* لوگو - سمت چپ */}
          <Link
            to="/"
            dir="rtl"
            aria-label="صفحه اصلی Habitree"
            className="flex items-center gap-2 justify-self-start lg:col-start-1"
          >
            <span className="text-[22px] font-extrabold leading-none text-[var(--brand)] lg:text-[26px]">
              habitree
            </span>

            <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[var(--brand)]">
              <img
                src={logoSprout}
                alt=""
                className="size-[26px] object-contain"
              />
            </span>
          </Link>

          {/* منوی دسکتاپ - وسط */}
          <nav
            dir="rtl"
            aria-label="منوی اصلی"
            className="hidden items-center justify-center gap-6 whitespace-nowrap text-[14px] font-medium text-[var(--muted)] lg:col-start-2 lg:flex"
          >
            {navigationItems.map((item: NavigationItem) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors duration-200 hover:text-[var(--brand)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* ورود و ثبت نام - سمت راست */}
          <div
            dir="rtl"
            className="flex items-center justify-self-end gap-2 md:gap-4 lg:col-start-3"
          >
            <Link
              to="/login"
              className="flex min-h-[48px] items-center justify-center px-2 text-[14px] text-[var(--brand-dark)] transition-colors hover:text-[var(--brand)]"
            >
              ورود
            </Link>

            <Link
              to="/register"
              className="flex min-h-[48px] items-center justify-center rounded-[12px] bg-[var(--brand)] px-4 text-[14px] font-bold text-white transition-colors hover:bg-[var(--brand-dark)] md:px-6"
            >
              ثبت‌نام
            </Link>
          </div>
        </div>

        {/* منوی موبایل و تبلت */}
        <nav
          dir="rtl"
          aria-label="منوی اصلی"
          className="flex w-full items-center justify-between gap-2 overflow-x-auto whitespace-nowrap text-[12px] font-medium text-[var(--muted)] md:text-[14px] lg:hidden"
        >
          {navigationItems.map((item: NavigationItem) => (
            <a
              key={item.href}
              href={item.href}
              className="flex min-h-[44px] shrink-0 items-center transition-colors duration-200 hover:text-[var(--brand)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* خط جداکننده */}
        <div className="h-px w-full bg-[var(--surface-soft)]" />
      </div>
    </header>
  );
}
