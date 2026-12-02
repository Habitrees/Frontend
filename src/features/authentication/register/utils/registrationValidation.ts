import { validatePassword } from "../../shared/utils/passwordPolicy";

export function validateRegistrationName(value: string): true | string {
  const name = value.trim();
  if (!name) return "نام و نام خانوادگی را وارد کن.";
  return Array.from(name).length <= 150 || "نام و نام خانوادگی حداکثر ۱۵۰ کاراکتر است.";
}

export function validateRegistrationUsername(value: string): true | string {
  const username = value.trim();
  if (!username) return "شناسه کاربری را وارد کن.";
  if (Array.from(username).length < 3) return "شناسه کاربری باید حداقل ۳ کاراکتر باشد.";
  if (Array.from(username).length > 30) return "شناسه کاربری حداکثر ۳۰ کاراکتر است.";
  return true;
}

/** Local checks mirror the deterministic Django rules; Django validates the rest. */
export function validateRegistrationPassword(value: string): true | string {
  return validatePassword(value);
}
