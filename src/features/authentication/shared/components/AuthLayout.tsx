import type { ReactNode } from "react";
import { BotanicalWelcome } from "./BotanicalWelcome";
import type { BotanicalWelcomeProps } from "./BotanicalWelcome";
import { AuthHeader } from "./AuthHeader";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  label: string;
  recovery?: boolean;
  welcome?: BotanicalWelcomeProps;
  headerVariant?: "login" | "registration";
}

export function AuthLayout({
  children,
  title,
  label,
  recovery = false,
  welcome,
  headerVariant = "login",
}: AuthLayoutProps) {
  return (
    <main className="login-shell bg-background font-sans [&:has(#login-feedback)]:h-auto [&:has(#login-feedback)]:min-h-screen [&:has(#login-feedback)]:overflow-visible" dir="ltr">
      <title>{title}</title>
      <section className="login-area" dir="rtl" aria-label={label}>
        <AuthHeader variant={headerVariant} />
        <div className={`login-form-slot${recovery ? " recovery-form-slot" : ""}`}>{children}</div>
      </section>
      <BotanicalWelcome {...welcome} />
    </main>
  );
}
