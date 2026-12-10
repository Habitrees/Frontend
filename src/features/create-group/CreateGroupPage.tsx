import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { ArrowLeft, Sprout, X } from "lucide-react";
import { CreateGroupStepper } from "./components/CreateGroupStepper";
import { GroupInfoStep } from "./components/GroupInfoStep";
import { HabitInfoStep } from "./components/HabitInfoStep";
import { GoalPlanStep } from "./components/GoalPlanStep";
import { RulesReminderStep } from "./components/RulesReminderStep";
import { PlantSelectionStep } from "./components/PlantSelectionStep";
import { useCreateGroupWizard, type OnGroupCreated } from "./hooks/useCreateGroupWizard";
import "./create-group.css";

export interface CreateGroupModalProps {
  onClose: () => void;
  onCreated?: OnGroupCreated;
}

export function CreateGroupModal({ onClose, onCreated }: CreateGroupModalProps) {
  const wizard = useCreateGroupWizard(onCreated);
  const contentRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const invalid = contentRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    invalid?.focus({ preventScroll: true });
    invalid?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [wizard.errors, wizard.step]);

  const continueFlow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (wizard.step < 4) wizard.next();
    else void wizard.submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && !wizard.busy) {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const step = wizard.step;
  return <div
    dir="rtl"
    className="create-group-modal fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/35 p-4 font-sans text-(--habits-ink) max-[700px]:p-2"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget && !wizard.busy) onClose();
    }}
  >
    <section
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-group-modal-title"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="flex max-h-[min(88dvh,780px)] min-h-0 w-full max-w-[820px] flex-col gap-[10px] overflow-hidden rounded-[22px] bg-background p-[18px_22px_14px] shadow-2xl outline-none max-[700px]:max-h-[calc(100dvh-16px)] max-[700px]:max-w-[560px] max-[700px]:gap-[9px] max-[700px]:rounded-[18px] max-[700px]:p-[14px]"
    >
      <header className="flex min-h-[34px] shrink-0 items-center justify-between border-b border-(--habits-border) px-1 pb-2">
        <h1 id="create-group-modal-title" className="flex items-center gap-2 text-base font-extrabold text-(--habits-ink) sm:text-xl">
          <Sprout size={22} className="text-(--habits-primary)" aria-hidden="true" />
          ساخت گروه جدید
        </h1>
        <button type="button" onClick={onClose} disabled={wizard.busy} aria-label="بستن ساخت گروه" className="rounded-full p-2 text-(--habits-primary) hover:bg-(--habits-soft) focus-visible:outline-2 focus-visible:outline-(--habits-primary) disabled:opacity-50">
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div className="shrink-0 py-1">
        <CreateGroupStepper step={step} />
      </div>

      <form onSubmit={continueFlow} noValidate className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1 [scrollbar-width:thin] [scrollbar-color:var(--habits-border)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-(--habits-border)">
          <fieldset disabled={Boolean(wizard.pendingInvitation)} className="contents">
          {step === 0 && <GroupInfoStep values={wizard.values} errors={wizard.errors} onChange={wizard.update} />}
          {step === 1 && <HabitInfoStep values={wizard.values} errors={wizard.errors} onChange={wizard.update} />}
          {step === 2 && <GoalPlanStep values={wizard.values} errors={wizard.errors} onChange={wizard.update} />}
          {step === 3 && <RulesReminderStep values={wizard.values} errors={wizard.errors} onChange={wizard.update} />}
          {step === 4 && <PlantSelectionStep values={wizard.values} errors={wizard.errors} onChange={wizard.update} />}
          </fieldset>
          {wizard.feedback && <p className={`mt-4 rounded-xl p-3 text-sm leading-6 ${wizard.feedback.kind === "success" ? "bg-sage-soft text-sage-dark" : "bg-red-50 text-(--feedback-error)"}`} role={wizard.feedback.kind === "success" ? "status" : "alert"}>{wizard.feedback.text}</p>}
        </div>

        <footer className="shrink-0 space-y-2 border-t border-(--habits-border) px-1 py-2">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <button type="button" onClick={onClose} disabled={wizard.busy} className="min-h-10 flex-1 rounded-xl px-4 text-sm font-bold text-(--habits-primary) hover:bg-(--habits-soft) disabled:opacity-50 sm:order-1 sm:flex-none">انصراف</button>
            <div dir="ltr" className="flex flex-1 gap-2 sm:order-3">
              <button type="submit" dir="rtl" disabled={wizard.busy || wizard.feedback?.kind === "success"} className="min-h-11 flex-1 rounded-xl bg-(--habits-primary) px-5 text-sm font-bold text-white transition hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--habits-primary) disabled:cursor-wait disabled:opacity-60 sm:flex-none">
                {wizard.pendingInvitation ? "ارسال دوبارهٔ دعوت‌ها" : step === 4 && !wizard.busy ? "ساخت گروه" : wizard.busy ? "در حال ساخت گروه…" : <>بعدی<ArrowLeft className="mr-2 inline" size={16} aria-hidden="true" /></>}
              </button>
              <button type="button" onClick={wizard.previous} disabled={step === 0 || wizard.busy || Boolean(wizard.pendingInvitation)} className="min-h-11 flex-1 rounded-xl border border-(--habits-border) bg-white px-5 text-sm font-bold text-(--habits-primary) hover:bg-(--habits-soft) disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">قبلی</button>
            </div>
          </div>
          <p className="text-center text-xs text-(--habits-muted)" aria-live="polite">مرحله {((step + 1).toLocaleString("fa-IR"))} از ۵ · تغییرات هنوز ذخیره نشده‌اند</p>
        </footer>
      </form>
    </section>
  </div>;
}
