import { normalizePhone } from "../../../../shared/utils/phone";

export function validateMobile(value: string): true | string {
  const mobile = normalizePhone(value);
  if (!mobile) return "شماره موبایل را وارد کن.";
  // Django validates the country code and number using phonenumbers.
  return Array.from(mobile).length <= 32 || "شماره موبایل حداکثر ۳۲ کاراکتر است.";
}
