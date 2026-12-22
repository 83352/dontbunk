const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "2026-10-09" -> "9 Oct", day first like formatWeekdayDay. Display only — the app keeps ISO dates everywhere else. */
export function formatDay(iso: string): string {
  const [, month, day] = iso.split('-');
  const name = MONTHS[Number(month) - 1];
  return name && day ? `${Number(day)} ${name}` : iso;
}

/** "2026-11-13" -> "Fri 13 Nov". The weekday is worked out in UTC so the server and the browser agree. */
export function formatWeekdayDay(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

/**
 * When CampX was read, in IST: "Wed 23 Dec, 4:05 pm". Worked out by hand, so the server and the browser print the
 * same thing. The day is always there: an app left open can be showing an older one.
 */
export function istStamp(ms: number): string {
  const ist = new Date(ms + 330 * 60_000);
  const hours = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, '0');
  return `${formatWeekdayDay(ist.toISOString().slice(0, 10))}, ${hours % 12 || 12}:${minutes} ${hours < 12 ? 'am' : 'pm'}`;
}
