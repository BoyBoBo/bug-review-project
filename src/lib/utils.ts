// ============================================================
// General Utility Functions
// ============================================================

/**
 * Format a date string into a human-readable format.
 * BUG: JavaScript getMonth() returns 0-11, but this function
 * adds 1 inconsistently. When displaying, month will be off by one
 * for any date created via new Date() month input.
 */
export function formatDate(dateStr: string | Date): string {
  const date = typeof dateStr === "string" ? new Date(dateStr) : dateStr;

  const year = date.getFullYear();
  // BUG: getMonth() is 0-indexed (0=Jan, 11=Dec)
  // Without +1, January shows as month 0
  const month = date.getMonth(); // Should be date.getMonth() + 1
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();

  return `${year}-${padZero(month)}-${padZero(day)} ${padZero(hours)}:${padZero(minutes)}`;
}

/**
 * Pad a number with a leading zero if less than 10.
 */
function padZero(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

/**
 * Generate a random ID string.
 * BUG: Math.random() is not cryptographically secure.
 * For unique IDs, crypto.randomUUID() should be used instead.
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);
}

/**
 * Capitalize the first letter of a string.
 * BUG: Throws on empty string - doesn't handle edge case
 */
export function capitalize(str: string): string {
  return str[0].toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Truncate a string to a maximum length with ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

/**
 * Deep clone an object.
 * BUG: Uses JSON.parse/stringify which loses:
 * - Date objects (become strings)
 * - undefined values (removed)
 * - Functions (removed)
 * - Circular references (throws)
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if a value is empty (null, undefined, empty string, empty array).
 * BUG: Returns false for the number 0, treating it as non-empty,
 * but also returns false for whitespace-only strings
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value as object).length === 0;
  return true; // BUG: Should be `return false` - numbers (including 0) are not "empty"
}
