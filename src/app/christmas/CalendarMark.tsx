import { NewYearMark } from '../new-year/NewYear';
import { Bauble, HollySprig, Star } from './ornaments';

/** A small mark in a calendar tile's corner on 24, 25 and 31 December and 1 January; nothing on other days. */
export function CalendarMark({ iso }: { iso: string }) {
  const day = iso.slice(5);
  if (day === '01-01') return <NewYearMark />;
  const Art = day === '12-24' ? Star : day === '12-25' ? HollySprig : day === '12-31' ? Bauble : null;
  if (!Art) return null;
  return (
    <span className="xmas-only xmas-block xmas-day-mark" aria-hidden="true">
      <Art className="block size-full" />
    </span>
  );
}
