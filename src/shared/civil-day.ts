export function validCivilDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const [year, month, day] = value.split("-").map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return (
    year >= 1 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <=
      [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
  );
}
export function localCivilDay(date = new Date(), timeZone?: string): string {
  if (!Number.isFinite(date.getTime())) throw RangeError("Invalid instant");
  if (
    typeof Intl === "undefined" ||
    !Intl.DateTimeFormat.prototype.formatToParts
  ) {
    if (timeZone && timeZone !== "local")
      throw Error("Named time zones are unavailable");
    return `${date.getFullYear().toString().padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  const parts = new Intl.DateTimeFormat("en", {
    ...(timeZone && timeZone !== "local" ? { timeZone } : {}),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    calendar: "gregory",
    numberingSystem: "latn",
  }).formatToParts(date);
  const field = (type: string) =>
    parts.find((part) => part.type === type)!.value;
  return `${field("year").padStart(4, "0")}-${field("month")}-${field("day")}`;
}
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "local";
  } catch {
    return "local";
  }
}
export function addCivilDays(day: string, count: number): string {
  if (!validCivilDay(day) || !Number.isInteger(count) || Math.abs(count) > 3660)
    throw RangeError("Invalid civil day/offset");
  const date = new Date(`${day}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + count);
  const result = date.toISOString().slice(0, 10);
  if (!validCivilDay(result)) throw RangeError("Civil day out of range");
  return result;
}
