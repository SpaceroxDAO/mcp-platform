/**
 * Date utilities for demo data
 *
 * All dates are generated relative to "today" so demo data always looks fresh.
 * Run `npm run refresh-demo-data` before demos to regenerate dates.
 */

/**
 * Get a date relative to today
 * @param daysOffset - Number of days from today (negative = past, positive = future)
 * @param hoursOffset - Optional hours offset within that day
 * @param minutesOffset - Optional minutes offset
 */
export function relativeDate(
  daysOffset: number,
  hoursOffset: number = 10,
  minutesOffset: number = 0
): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hoursOffset, minutesOffset, 0, 0);
  return date.toISOString();
}

/**
 * Get today's date at a specific time
 */
export function today(hours: number = 10, minutes: number = 0): string {
  return relativeDate(0, hours, minutes);
}

/**
 * Get yesterday's date at a specific time
 */
export function yesterday(hours: number = 10, minutes: number = 0): string {
  return relativeDate(-1, hours, minutes);
}

/**
 * Get tomorrow's date at a specific time
 */
export function tomorrow(hours: number = 10, minutes: number = 0): string {
  return relativeDate(1, hours, minutes);
}

/**
 * Get a date N days ago
 */
export function daysAgo(days: number, hours: number = 10, minutes: number = 0): string {
  return relativeDate(-days, hours, minutes);
}

/**
 * Get a date N days from now
 */
export function daysFromNow(days: number, hours: number = 10, minutes: number = 0): string {
  return relativeDate(days, hours, minutes);
}

/**
 * Get a date N months from now
 */
export function monthsFromNow(months: number, hours: number = 10, minutes: number = 0): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

/**
 * Get a date N years from now
 */
export function yearsFromNow(years: number, hours: number = 10, minutes: number = 0): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + years);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

/**
 * Get hours (and optionally minutes) ago relative to now
 */
export function hoursAgo(hoursOffset: number, minutesOffset: number = 0): string {
  const date = new Date();
  date.setHours(date.getHours() - hoursOffset);
  date.setMinutes(date.getMinutes() - minutesOffset);
  return date.toISOString();
}

/**
 * Get minutes ago relative to now
 */
export function minutesAgo(minutesOffset: number): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - minutesOffset);
  return date.toISOString();
}

/**
 * Get hours from now
 */
export function hoursFromNow(hoursOffset: number): string {
  const date = new Date();
  date.setHours(date.getHours() + hoursOffset);
  return date.toISOString();
}

/**
 * Demo date presets for common scenarios
 */
export const DemoDatePresets = {
  // Contract-related dates
  contractCreatedRecently: () => daysAgo(3, 10, 30),
  contractCreatedThisWeek: () => daysAgo(5, 14, 15),
  contractExpiringNextYear: () => yearsFromNow(1, 10, 30),
  contractExpiringIn6Months: () => monthsFromNow(6, 0, 0),
  contractExpiringIn3Months: () => monthsFromNow(3, 9, 0),
  contractExpiringIn2Years: () => yearsFromNow(2, 14, 15),

  // Ticket-related dates
  ticketCreatedToday: () => today(8, 30),
  ticketCreatedYesterday: () => yesterday(14, 20),
  ticketCreatedThisWeek: () => daysAgo(3, 16, 0),
  ticketUpdatedRecently: () => hoursAgo(2),
  ticketSlaUrgent: () => hoursFromNow(6),
  ticketSlaNormal: () => daysFromNow(2, 9, 45),
  ticketSlaLow: () => daysFromNow(7, 11, 15),
};

/**
 * Get current timestamp for "now" actions
 */
export function now(): string {
  return new Date().toISOString();
}
