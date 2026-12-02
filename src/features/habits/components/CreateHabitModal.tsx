import { useEffect, useRef, useState } from 'react';
import { Check, Sprout, X } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useCreateHabitWizard } from '../hooks/useCreateHabitWizard';
import type { CreateHabitInput } from '../types';
import { CreateHabitStepContent } from './CreateHabitStepContent';

const stepLabels = ['اطلاعات عادت', 'هدف و برنامه', 'قوانین و یادآوری', 'انتخاب گیاه'];

interface CreateHabitModalProps {
  busy?: boolean;
  submitError?: string | null;
  onDismiss: () => void;
  onSubmit: (input: CreateHabitInput) => Promise<boolean>;
}

export function CreateHabitModal({ busy = false, submitError, onDismiss, onSubmit }: CreateHabitModalProps) {
  const wizard = useCreateHabitWizard();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const isBusy = busy || submitting;

  useEffect(() => {
    const previousActiveElement = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousActiveElement?.focus();
    };
  }, []);

  const handleContinue = async () => {
    if (wizard.step < 3) {
      wizard.next();
      return;
    }
    if (!wizard.validateCurrentStep()) return;

    setSubmitting(true);
    const success = await onSubmit(wizard.buildInput());
    if (success) {
      onDismiss();
      return;
    }
    setSubmitting(false);
  };

  return <div className="create-habit-overlay" onMouseDown={(event) => {
    if (event.target === event.currentTarget && !isBusy) onDismiss();
  }}>
    <div
      ref={dialogRef}
      className="create-habit-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-habit-title-heading"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !isBusy) onDismiss();
        if (event.key !== 'Tab') return;
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
    >
      <header className="create-habit-header">
        <div className="create-habit-brand">
          <Sprout size={27} strokeWidth={1.7} aria-hidden="true" />
          <h2 id="create-habit-title-heading">ساخت عادت جدید</h2>
        </div>
        <button type="button" className="create-habit-close" onClick={onDismiss} disabled={isBusy} aria-label="بستن ساخت عادت">
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <ol className="create-habit-stepper" aria-label="مراحل ساخت عادت">
        {stepLabels.map((label, index) => {
          const complete = index < wizard.step;
          const current = index === wizard.step;
          return <li key={label} className={`${complete ? 'is-complete' : ''}${current ? ' is-current' : ''}`} aria-current={current ? 'step' : undefined}>
            <span className="create-habit-step-number">
              {complete ? <Check size={18} strokeWidth={2.5} aria-label="تکمیل‌شده" /> : (index + 1).toLocaleString('fa-IR')}
            </span>
            <span className="create-habit-step-label">{label}</span>
            <span className="create-habit-step-line" />
          </li>;
        })}
      </ol>

      <main className="create-habit-content">
        <div className="create-habit-content-inner">
          <CreateHabitStepContent
            step={wizard.step}
            values={wizard.values}
            fieldErrors={wizard.fieldErrors}
            onFieldChange={wizard.setField}
          />
          {submitError && <p className="create-habit-server-error" role="alert">{submitError}</p>}
        </div>
      </main>

      <footer className="create-habit-footer">
        <button type="button" className="create-habit-cancel" onClick={onDismiss} disabled={isBusy}>انصراف</button>
        <div className="create-habit-footer-actions">
          <Button
            variant="brand"
            className="create-habit-next"
            type="button"
            onClick={() => { void handleContinue(); }}
            disabled={isBusy}
          >
            <span aria-hidden="true">←</span>
            {isBusy ? 'در حال ذخیره…' : wizard.step === 3 ? 'ساخت عادت' : 'بعدی'}
          </Button>
          <button
            type="button"
            className="create-habit-previous"
            onClick={wizard.previous}
            disabled={wizard.step === 0 || isBusy}
          >قبلی</button>
        </div>
      </footer>
      <p className="create-habit-progress-note">مرحله {((wizard.step + 1).toLocaleString('fa-IR'))} از ۴ · تغییرات هنوز ذخیره نشده‌اند</p>
    </div>
  </div>;
}
