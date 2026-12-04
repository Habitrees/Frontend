import { useWatch } from "react-hook-form";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { PhoneNumberInput } from "../../shared/components/PhoneNumberInput";
import { PasswordInput } from "../../shared/components/PasswordInput";
import { AuthSubmitButton } from "../../shared/components/AuthSubmitButton";
import { RegistrationPrompt } from "../../shared/components/RegistrationPrompt";
import { isMobileComplete, validateMobile } from "../../shared/utils/phoneValidation";
import { useLogin } from "../hooks/useLogin";

export function LoginForm() {
  const mobileId = "login-mobile";
  const passwordId = "login-password";
  const { form, state, submit, clearFeedback } = useLogin();
  const loading = state.status === "loading";
  const { mobile, password } = useWatch({ control: form.control });
  const mobileComplete = isMobileComplete(mobile ?? "") && !form.formState.errors.mobile;
  const passwordComplete = Boolean(password) && !form.formState.errors.password;

  return (
    <form className="flex w-full max-w-[440px] flex-col gap-10" noValidate autoComplete="on" onSubmit={submit} onChange={clearFeedback} aria-labelledby="login-heading" aria-describedby={state.status === "error" ? "login-feedback" : undefined} aria-busy={loading}>
      <div className="text-right">
        <h1 id="login-heading" className="text-login-heading-mobile font-extrabold text-login-text sm:text-login-heading">خوش اومدی، منتظرت بودیم !</h1>
        <p className="mt-2 text-body leading-relaxed text-login-muted">وارد شو؛ وقت رسیدگی به عادت‌های خوب توست.</p>
      </div>
      <div className="flex flex-col gap-5">
        <PhoneNumberInput
          id={mobileId}
          label="شماره موبایل"
          placeholder="شماره موبایلت رو وارد کن"
          autoComplete="username"
          aria-required="true"
          complete={mobileComplete}
          error={form.formState.errors.mobile?.message}
          readOnly={loading}
          {...form.register("mobile", { validate: validateMobile })}
        />
        <PasswordInput
          id={passwordId}
          label="رمز عبور"
          autoComplete="current-password"
          placeholder="رمز عبورت رو وارد کن"
          aria-required="true"
          complete={passwordComplete}
          error={form.formState.errors.password?.message}
          readOnly={loading}
          {...form.register("password", { required: "رمز عبور را وارد کن." })}
        />
        {state.status === "error" && (
          <p id="login-feedback" role="alert" className="rounded-xl border border-feedback-error bg-input-surface px-4 py-3 text-body font-semibold leading-relaxed text-feedback-error">
            {state.message}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-caption">
          <label className="relative flex min-h-6 cursor-pointer items-center gap-2 text-login-muted">
            <input type="checkbox" className="peer sr-only" disabled={loading} {...form.register("rememberMe")} />
            <span aria-hidden="true" className="flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-input-border bg-input-surface text-on-primary peer-checked:border-login-primary peer-checked:bg-login-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-login-primary peer-disabled:opacity-70 [&>svg]:invisible peer-checked:[&>svg]:visible"><Check size={13} strokeWidth={2.5} /></span>
            مرا به خاطر بسپار
          </label>
          <Link className="min-h-6 font-semibold text-login-primary underline underline-offset-4 hover:text-sage-dark" to="/forgot-password">رمزت رو فراموش کردی؟</Link>
        </div>
        <AuthSubmitButton loading={loading} complete={mobileComplete && passwordComplete} loadingLabel="در حال ورود…">ورود</AuthSubmitButton>
        {state.status === "success" && <p role="status" className="text-center text-caption text-reassurance">ورود انجام شد.</p>}
      </div>
      <RegistrationPrompt />
    </form>
  );
}
