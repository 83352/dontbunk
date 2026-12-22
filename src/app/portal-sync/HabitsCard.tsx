import type { Habits } from '@/lib/portal/habits';
import { ChevronDownIcon } from '../icons';

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Where this semester's bunks went, by weekday: a bar as long as the share of that day's periods missed. A closed
 * dropdown like Subjects, because it's for looking back, not for deciding today.
 */
export function HabitsCard({ habits }: { habits: Habits }) {
  const { weekdays, worst, topSubject, missed, streak } = habits;
  const share = (day: { held: number; missed: number }) => Math.round((day.missed / day.held) * 100);
  const longest = Math.max(...weekdays.map(share), 1);
  return (
    <details className="slip group/habits">
      <summary className="group/title flex min-h-14 items-center justify-between gap-3 py-2 pr-3.5 pl-4">
        <h2 className="section-title">Your bunks</h2>
        <span className="flex items-center gap-2 text-small font-medium text-muted">
          {worst ? `${DAY[worst.weekday]}s, mostly` : `${missed} so far`}
          <ChevronDownIcon size={14} className="[transition:rotate_.32s_var(--ease-out)] group-open/habits:rotate-180" />
        </span>
      </summary>
      <div className="border-t border-rule px-4 pt-3.5 pb-4">
        <p className="text-small text-muted">Share of each day&rsquo;s periods you missed.</p>
        <ul className="mt-2.5 grid gap-2">
          {weekdays.map((day) => {
            const isWorst = day.weekday === worst?.weekday;
            return (
              <li key={day.weekday} className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 text-small">
                <span className={isWorst ? 'font-bold' : 'text-muted'}>{DAY[day.weekday].slice(0, 3)}</span>
                <span aria-hidden="true" className="h-3 bg-tile"><span className={`block h-full ${isWorst ? 'bg-amber' : 'bg-ink'}`} style={{ width: `${(share(day) / longest) * 100}%` }} /></span>
                <span className="w-[86px] text-right"><b className="font-bold">{share(day)}%</b> <span className="text-muted">{day.missed} of {day.held}</span></span>
              </li>
            );
          })}
        </ul>
        <dl className="mt-3.5 grid gap-1.5 border-t border-rule pt-3 text-small">
          {topSubject && topSubject.missed > 0 && (
            <div className="flex justify-between gap-4"><dt className="shrink-0 text-muted">Bunked most</dt><dd className="min-w-0 text-right font-semibold">{topSubject.name}, {topSubject.missed}</dd></div>
          )}
          <div className="flex justify-between gap-4"><dt className="text-muted">Attended in a row, till the last one marked</dt><dd className="font-semibold">{streak}</dd></div>
        </dl>
      </div>
    </details>
  );
}
