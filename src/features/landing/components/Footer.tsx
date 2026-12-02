
import { Link } from "react-router-dom";

import brandIcon from "../../../assets/73806.svg";

type FooterLink = {
  label: string;
  href: string;
};

const discoveryLinks: FooterLink[] = [
  { label: "امکانات", href: "#features" },
  { label: "چطور کار می‌کند؟", href: "#how-it-works" },
  { label: "درباره ما", href: "#about" },
];

const supportLinks: FooterLink[] = [
  { label: "ارتباط با ما", href: "#about" },
  { label: "حریم خصوصی", href: "#privacy" },
  { label: "شرایط استفاده", href: "#terms" },
];

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <h3 className="text-[15px] font-bold leading-[1.9] text-[var(--brand-dark)]">
        {title}
      </h3>

      {links.map((link: FooterLink) => (
        <a
          key={link.label}
          href={link.href}
          className="flex min-h-11 w-full items-center text-[14px] leading-[1.9] text-[var(--muted)] transition-colors hover:text-[var(--brand)]"
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}

export default function Footer() {
  return (
    <footer
      dir="rtl"
      className="w-full bg-[var(--background)] px-6 pb-8 pt-12 md:px-10 lg:px-24"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">

        {/* محتوای اصلی فوتر */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">

          {/* معرفی برند */}
          <div className="flex min-w-0 flex-col items-start gap-4 lg:w-[400px] lg:shrink-0">
            <Link
              to="/"
              aria-label="صفحه اصلی Habitree"
              className="flex items-center gap-2"
            >
              <span className="text-[22px] font-extrabold text-[var(--brand)] lg:text-[26px]">
                habitree
              </span>

              <span className="flex size-10 items-center justify-center rounded-[14px] bg-[var(--brand)] lg:size-[42px]">
                <img
                  src={brandIcon}
                  alt=""
                  className="size-[26px] object-contain"
                />
              </span>
            </Link>

            <p className="text-[14px] leading-[1.9] text-[var(--muted)]">
              همراه کوچک تو برای عادت‌های ماندگار و روزهای سبزتر.
            </p>
          </div>

          {/* گروه لینک‌ها */}
          <div className="grid grid-cols-2 gap-6 lg:flex lg:flex-1 lg:justify-between lg:gap-10">
            <FooterLinkGroup
              title="همراهت هستیم"
              links={supportLinks}
            />

            <FooterLinkGroup
              title="کشف Habitree"
              links={discoveryLinks}
            />
          </div>
        </div>

        {/* جداکننده */}
        <div className="h-px w-full bg-[var(--surface-soft)]" />

        {/* کپی‌رایت */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] leading-[1.9] text-[var(--muted)]">
          <p>
            © Habitree · با حوصله، برای رشد تو
          </p>

          <p className="whitespace-nowrap">
            همراه همیشگیت
          </p>
        </div>
      </div>
    </footer>
  );
}
