import { Link } from "react-router-dom";
import brandIcon from "../../../assets/73806.svg";

type FooterLink = {
  label: string;
  href: string;
};

const productLinks: FooterLink[] = [
  { label: "صفحه اصلی", href: "/" },
  { label: "امکانات", href: "/#features" },
  { label: "نحوه کار", href: "/#how-it-works" },
];

const aboutLinks: FooterLink[] = [
  { label: "درباره ما", href: "/about" },
  { label: "سؤالات متداول", href: "/faq" },
];

function FooterLinkList({ links }: { links: FooterLink[] }) {
  return (
    <nav className="flex flex-col items-start gap-3">
      {links.map((link) => {
        const className =
          "group inline-flex items-center gap-2 text-[13px] leading-7 text-on-primary/75 transition-all duration-200 hover:translate-x-[-3px] hover:text-on-primary";

        const content = (
          <>
            <span className="size-1.5 rounded-full bg-on-primary/35 transition-all duration-200 group-hover:scale-125 group-hover:bg-on-primary" />
            {link.label}
          </>
        );

        return link.href.startsWith("/#") ? (
          <a key={link.href} href={link.href} className={className}>
            {content}
          </a>
        ) : (
          <Link key={link.href} to={link.href} className={className}>
            {content}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Footer() {
  return (
    <footer
      dir="rtl"
      className="relative isolate w-full overflow-hidden bg-brand px-6 pb-6 pt-10 text-on-primary md:px-10 md:pb-7 md:pt-12 lg:px-24"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-24 -top-28 -z-10 size-80 rounded-full bg-brand-dark/55 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 right-[34%] -z-10 size-80 rounded-full bg-surface-soft/15 blur-3xl" />

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
        {/* Main footer content */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.1fr)] md:gap-x-16 lg:gap-x-24">
          {/* Brand - Right side */}
          <div className="col-span-2 flex min-w-0 flex-col items-start gap-3 md:col-span-1">
            <Link
              to="/"
              aria-label="بازگشت به صفحه اصلی Habitree"
              className="group flex items-center gap-3"
            >
              <span className="text-[25px] font-extrabold tracking-tight text-on-primary transition-opacity group-hover:opacity-85 md:text-[28px]">
                habitree
              </span>

              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-dark shadow-brand-deep transition-transform duration-300 group-hover:-translate-y-1">
                <img
                  src={brandIcon}
                  alt=""
                  className="size-[27px] object-contain"
                />
              </span>
            </Link>

            <p className="max-w-[350px] text-[13px] leading-[2] text-on-primary/80 md:text-[14px]">
              عادت‌های کوچک بساز، قدم‌به‌قدم رشد کن.
            </p>
          </div>

          {/* Link columns - Left side */}
          <div className="col-span-2 grid grid-cols-2 gap-x-8 md:col-span-1 md:gap-x-12 lg:gap-x-16">
            {/* Quick access */}
            <div className="flex flex-col items-start gap-3">
              <h3 className="text-[15px] font-bold text-on-primary">
                دسترسی سریع
              </h3>

              <FooterLinkList links={productLinks} />
            </div>

            {/* About */}
            <div className="flex flex-col items-start gap-3">
              <h3 className="text-[15px] font-bold text-on-primary">
                بیشتر درباره Habitree
              </h3>

              <FooterLinkList links={aboutLinks} />
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="h-px w-full bg-on-primary/20" />

        <div className="flex items-center justify-center text-[12px] leading-[1.9] text-on-primary/70">
          <p>© {new Date().getFullYear()} Habitree · تمامی حقوق محفوظ است.</p>
        </div>
      </div>
    </footer>
  );
}
