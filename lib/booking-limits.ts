export function getUtcDayRange(date: Date) {
  const start = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0)
  );
  const end = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999)
  );
  return { start, end };
}

export function getUtcWeekRange(date: Date) {
  // Week starts on Monday in UTC
  const day = date.getUTCDay(); // 0 (Sun) .. 6 (Sat)
  const diffToMonday = (day + 6) % 7;

  const monday = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() - diffToMonday,
      0,
      0,
      0,
      0
    )
  );

  const end = new Date(monday.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);

  return { start: monday, end };
}

export function addDaysUtc(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}
