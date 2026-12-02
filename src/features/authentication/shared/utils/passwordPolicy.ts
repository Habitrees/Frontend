export interface PasswordRequirement {
  id: "minLength" | "notNumeric";
  label: string;
  met: boolean;
}

// Django MinimumLengthValidator and NumericPasswordValidator. Common-password
// and user-attribute similarity checks are authoritative on the backend.
const passwordRuleDefinitions = [
  {
    id: "minLength",
    label: "حداقل ۸ کاراکتر",
    test: (value: string) => Array.from(value).length >= 8,
  },
  {
    id: "notNumeric",
    label: "فقط عدد نباشد",
    test: (value: string) => value.length > 0 && !/^\p{Nd}+$/u.test(value),
  },
] as const;

export function getPasswordRequirements(value: string): PasswordRequirement[] {
  return passwordRuleDefinitions.map((rule) => ({
    id: rule.id, label: rule.label, met: rule.test(value),
  }));
}

export function validatePassword(value: string, fieldLabel = "رمز عبور"): true | string {
  if (!value) return `${fieldLabel} را وارد کن.`;
  if (Array.from(value).length < 8) return `${fieldLabel} باید حداقل ۸ کاراکتر داشته باشد.`;
  if (/^\p{Nd}+$/u.test(value)) return `${fieldLabel} نباید فقط عدد باشد.`;
  return true;
}
