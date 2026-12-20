import type { LocalDate } from "./types";

export function localDate(time: Date): LocalDate {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${time.getFullYear()}-${two(time.getMonth() + 1)}-${two(time.getDate())}`;
}

export function nextLocalDate(time: Date): LocalDate {
  // Calendar arithmetic, not +24h: some days are 23 or 25 hours long.
  return localDate(new Date(time.getFullYear(), time.getMonth(), time.getDate() + 1));
}

/** The last minute of a day written as `YYYY-MM-DD`. */
export function endOfLocalDate(date: LocalDate): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day, 23, 59);
}

export function previousLocalDate(date: LocalDate): LocalDate {
  const end = endOfLocalDate(date);
  end.setDate(end.getDate() - 1);
  return localDate(end);
}
