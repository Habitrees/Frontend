import { normalizePhone } from "../../../../shared/utils/phone";

/** Visual readiness only. Django remains authoritative for phone validity. */
export function isMobileComplete(value: string): boolean {
  const mobile = normalizePhone(value);
  return validateMobile(mobile) === true && !/^09\d{0,8}$/.test(mobile)
    && mobile.replace(/\D/g, "").length >= 7;
}

export function validateMobile(value: string): true | string {
  const mobile = normalizePhone(value);
  if (!mobile) return "شماره موبایل را وارد کن.";
  // Django validates the country code and number using phonenumbers.
  return Array.from(mobile).length <= 32 || "شماره موبایل حداکثر ۳۲ کاراکتر است.";
}
