import { useState } from "react";
import type { ChangeEvent, ComponentProps } from "react";
import { UserRound } from "lucide-react";
import { Input } from "../../../../shared/components/Input";
import { normalizePhone } from "../../../../shared/utils/phone";

type PhoneNumberInputProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "icon" | "inputMode" | "hint"
>;

export function PhoneNumberInput({
  autoComplete = "tel",
  onChange,
  onInput,
  ...props
}: PhoneNumberInputProps) {
  const [value, setValue] = useState(() =>
    normalizePhone(String(props.value ?? props.defaultValue ?? ""))
  );

  function updateInput(input: HTMLInputElement) {
    // Normalize digit scripts, but do not strip +, country codes or formatting.
    // Never truncate a foreign number into a different local number.
    const cleaned = normalizePhone(input.value);
    if (input.value !== cleaned) input.value = cleaned;
    setValue(cleaned);
  }

  const handleInput: NonNullable<PhoneNumberInputProps["onInput"]> = (
    event
  ) => {
    updateInput(event.currentTarget);
    onInput?.(event);
  };
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    updateInput(event.currentTarget);
    onChange?.(event);
  }

  const hint = /^09\d{0,8}$/.test(value)
    ? `شماره موبایل ایران معمولاً ۱۱ رقم است (الان ${value.length.toLocaleString(
        "fa-IR"
      )} رقم).`
    : undefined;

  return (
    <Input
      {...props}
      type="tel"
      dir="ltr"
      inputMode="tel"
      autoComplete={autoComplete}
      icon={<UserRound size={20} strokeWidth={1.7} />}
      onInput={handleInput}
      onChange={handleChange}
      hint={hint}
    />
  );
}
