import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import type { HabitCardData } from '../services/habitsMapper';

interface UpdateHabitInput { title: string; subtitle: string }

const editSchema = z.object({
  title: z.string().trim().min(1, 'نام عادت را وارد کنید.').max(150, 'نام عادت طولانی است.'),
  subtitle: z.string().trim().max(2000, 'توضیح عادت طولانی است.'),
});

interface EditHabitDialogProps {
  habit: Pick<HabitCardData, 'title' | 'subtitle'>;
  onSave: (values: UpdateHabitInput) => Promise<boolean>;
  onDismiss: () => void;
}

/** Presentational edit dialog; API wiring is outside the current feature. */
export function EditHabitDialog({ habit, onSave, onDismiss }: EditHabitDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<UpdateHabitInput>({
    resolver: zodResolver(editSchema),
    defaultValues: { title: habit.title, subtitle: habit.subtitle },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  const submit = handleSubmit(async (values) => {
    setSaveError(null);
    try {
      if (await onSave(values)) { onDismiss(); return; }
    } catch {
      // The parent owns the API operation; keep the dialog open on failure.
    }
    setSaveError('ذخیره تغییرات انجام نشد. دوباره تلاش کنید.');
  });

  return (
    <dialog ref={dialogRef} className="habit-edit-dialog" dir="rtl"
      aria-labelledby="edit-habit-title" aria-describedby="edit-habit-description"
      onCancel={(event) => { event.preventDefault(); if (!isSubmitting) onDismiss(); }}>
      <h2 id="edit-habit-title">ویرایش عادت</h2>
      <p id="edit-habit-description">نام و توضیح عادت را ویرایش کنید.</p>
      <form noValidate onSubmit={(event) => { void submit(event); }}>
        <Input id="edit-habit-name" label="نام عادت" maxLength={150}
          error={errors.title?.message} {...register('title')} />
        <Input id="edit-habit-subtitle" label="توضیح کوتاه" maxLength={2000}
          error={errors.subtitle?.message} {...register('subtitle')} />
        {saveError && <p role="alert" className="edit-error">{saveError}</p>}
        <div className="edit-actions">
          <Button type="button" variant="brand" className="edit-cancel" onClick={onDismiss} disabled={isSubmitting}>انصراف</Button>
          <Button type="submit" variant="brand" disabled={isSubmitting}>ذخیره تغییرات</Button>
        </div>
      </form>
    </dialog>
  );
}
