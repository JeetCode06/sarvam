import { toWebTag, type LanguageCode } from "@/features/language/languages";

/** IRDAI's 2024 rules give 30 days from the day the policy document arrives. */
export const FREE_LOOK_DAYS = 30;

const DAY_MS = 86_400_000;

// Days are written as 2026-12-31 here, the way a date field gives them.

/** Today in India, wherever the visitor's clock is set. */
export const todayInIndia = (now = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);

/** A year with five digits cannot be read as a date, and counts as future. */
export const isFuture = (day: string, today: string): boolean =>
  Number.isNaN(Date.parse(day)) || Date.parse(day) > Date.parse(today);

/** Counts the day the policy arrived as day 1, which is the careful reading. */
export function lastDayToReturn(received: string): string {
  const last = Date.parse(received) + (FREE_LOOK_DAYS - 1) * DAY_MS;
  return new Date(last).toISOString().slice(0, received.length);
}

/** 0 on the last day, and below 0 once it has passed. */
export const daysLeft = (received: string, today: string): number =>
  (Date.parse(lastDayToReturn(received)) - Date.parse(today)) / DAY_MS;

export const writeDay = (day: string, language: LanguageCode): string =>
  new Intl.DateTimeFormat(toWebTag(language), {
    dateStyle: "long",
    numberingSystem: "latn",
    timeZone: "UTC",
  }).format(Date.parse(day));
