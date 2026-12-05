/** Converts Persian/Arabic digits and separators to a JavaScript number. */
export function parseLocalizedNumber(value: string): number {
  const normalized = value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[٬,]/g, '')
    .replace(/٫/g, '.')
    .trim();
  return Number(normalized);
}
