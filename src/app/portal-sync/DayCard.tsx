'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { addDays } from '@/domain/schedule/calendar';
import { formatWeekdayDay } from '@/lib/format-date';
import type { CalendarOverrides } from '@/lib/portal/calendar-overrides';
import type { PortalSyncResult } from '@/lib/portal/campx-client';
import { decideDay, type DayDecision, type DecisionDay } from '@/lib/portal/day-decision';
import { answerKey } from '@/lib/portal/saved-answers';
import type { PastOverrides } from '@/lib/portal/to-calculation-input';
import { useArrivedLater } from '@/lib/use-arrived-later';
import { ChevronDownIcon, HalfIcon } from '../icons';
import { Phrases } from '../Phrases';

const periodsOf = (count: number) => `${count} ${count === 1 ? 'period' : 'periods'}`;

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);

/** The answer in a word or two, then what it costs. Numbers are exact; only the words are casual. */
function answerFor(decision: DayDecision, target: number): { word: string; tone: string; says: string; facts: (string | false)[] } {
  const { skipped, periods, left, leftIfGoing, percentageAfter } = decision;
  const what = skipped === periods ? (periods === 1 ? 'it' : `all ${periodsOf(periods)}`) : periodsOf(skipped);
  const after = `you’d be at ${percentageAfter.toFixed(2)}%`;
  switch (decision.verdict) {
    case 'yes':
      return { word: 'Yes.', tone: 'text-present', says: `Bunk ${what} and you’ve still got ${left} left.`, facts: [`Go and you’d have ${leftIfGoing}`, after] };
    case 'last':
      return { word: 'Just about.', tone: 'text-amber-ink', says: `Bunk ${what} and that’s your budget gone.`, facts: ['Nothing left after this', after] };
    case 'dip':
      return {
        word: 'Yes, but…',
        tone: 'text-amber-ink',
        says: decision.firstDay ? `It’s the first day, so you’d start under ${target}%${decision.backFrom ? ` until ${formatWeekdayDay(decision.backFrom)}` : ''}.` : `You’d drop to ${percentageAfter.toFixed(2)}%, under ${target}%${decision.backFrom ? ` until ${formatWeekdayDay(decision.backFrom)}` : ' for a while'}.`,
        facts: [left === 0 ? 'Nothing left to bunk after this' : `${left} left to bunk after this`, `Go and you’d have ${leftIfGoing}`],
      };
    case 'over':
      return { word: 'No.', tone: 'text-error', says: `That’s ${periodsOf(decision.overBy)} more than you can spare. You’d finish at ${decision.finish.toFixed(2)}%.`, facts: [cap(after)] };
    case 'behind':
      return {
        word: 'Not now.',
        tone: 'text-error',
        says: `Getting back to ${target}% would take ${decision.toRecover} periods in a row, not ${decision.toRecoverIfGoing}.`,
        facts: [cap(after)],
      };
    case 'lost':
      return { word: 'No.', tone: 'text-error', says: `Bunk ${what} and ${target}% is out of reach this semester.`, facts: [cap(after)] };
    case 'out':
      return { word: 'Go.', tone: '', says: `${target}% is out of reach, but every class you attend lifts your finish.`, facts: [skipped > 0 && `Bunk ${what} and you finish at ${decision.finish.toFixed(2)}%`] };
    case 'go':
      return {
        word: 'Go, then.',
        tone: '',
        says: decision.toRecoverIfGoing ? `${decision.toRecoverIfGoing} periods in a row gets you back to ${target}%.` : `You’d have ${leftIfGoing} to bunk later.`,
        facts: [cap(after)],
      };
  }
}

/**
 * The page's own question, answered for a day: what's left of today, or the next day with classes. It starts from
 * "all of it" and can be narrowed to some classes. A what-if only: nothing is saved, and the result above never moves.
 */
export function DayCard({ days, data, overrides, now, todayIso, pastOverrides, target, arrivalDelayMs = 0 }: {
  days: DecisionDay[];
  data: PortalSyncResult;
  overrides: CalendarOverrides | null;
  now: Date;
  todayIso: string;
  pastOverrides: PastOverrides;
  target: number;
  arrivalDelayMs?: number;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  // The classes the student would go to; everything else on the day is skipped.
  const [going, setGoing] = useState<ReadonlySet<string>>(new Set());
  const arrived = useArrivedLater();
  const day = days.find((option) => option.date === picked) ?? days[0];
  const skip = useMemo(() => new Set(day.sessions.map(answerKey).filter((key) => !going.has(key))), [day, going]);
  const decision = useMemo(() => decideDay({ data, overrides, now, pastOverrides, day, skip, target }), [data, overrides, now, pastOverrides, day, skip, target]);
  const answer = answerFor(decision, target);
  const nameOf = (option: DecisionDay) => (option.isToday ? 'Today' : option.date === addDays(todayIso, 1) ? 'Tomorrow' : formatWeekdayDay(option.date));
  const countOf = (option: DecisionDay): ReactNode => {
    const periods = option.sessions.reduce((sum, session) => sum + Math.max(1, session.periods.length), 0);
    return option.isToday ? `${periods} left` : periodsOf(periods);
  };
  const toggle = (key: string) => setGoing((current) => {
    const next = new Set(current);
    if (!next.delete(key)) next.add(key);
    return next;
  });

  return (
    <section aria-labelledby="day-heading" className={`slip ${arrived ? 'animate-enter' : ''}`} style={arrived && arrivalDelayMs ? { animationDelay: `${arrivalDelayMs}ms` } : undefined}>
      <h2 id="day-heading" className="sr-only">Can I bunk {nameOf(day).toLowerCase()}?</h2>
      <div role="group" aria-label="Which day" className="flex border-b border-edge">
        {days.map((option) => {
          const selected = option.date === day.date;
          return (
            <button
              key={option.date}
              type="button"
              aria-pressed={days.length > 1 ? selected : undefined}
              disabled={days.length === 1}
              onClick={() => setPicked(option.date)}
              className={`flex min-h-11 flex-1 cursor-pointer items-center justify-between gap-2 px-4 text-[14px] leading-none font-bold transition-colors duration-150 ease-out not-first:border-l not-first:border-edge disabled:cursor-default ${selected ? 'bg-panel text-ink' : 'bg-tile text-muted hover:text-ink active:text-ink'}`}
            >
              {nameOf(option)}
              <span className="text-small font-medium text-muted">{countOf(option)}</span>
            </button>
          );
        })}
      </div>

      <div className="px-4 pt-3.5 pb-3" aria-live="polite">
        <p key={`${day.date}-${decision.verdict}`} className={`font-display text-[40px] leading-none tracking-[.005em] ${picked !== null || going.size > 0 ? 'animate-enter' : ''} ${answer.tone}`}>{answer.word}</p>
        <p className="mt-2 text-lead font-bold text-balance">{answer.says}</p>
        <p className="mt-1 text-small text-muted"><Phrases parts={answer.facts} /></p>
      </div>

      {day.sessions.length > 1 && (
        <details className="group/some border-t border-rule">
          <summary className="flex min-h-11 items-center justify-between gap-3 px-4 text-small font-semibold text-muted transition-colors duration-150 hover:text-ink">
            {decision.skipped === decision.periods ? 'Only some of them?' : decision.skipped === 0 ? 'Going to all of them' : `Bunking ${decision.skipped} of ${decision.periods}`}
            <ChevronDownIcon size={13} className="transition-transform duration-320 ease-out group-open/some:rotate-180" />
          </summary>
          <ul className="divide-y divide-rule border-t border-rule px-4">
            {day.sessions.map((session) => {
              const key = answerKey(session);
              const skipping = skip.has(key);
              const time = session.fromTime.slice(0, 5);
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-pressed={skipping}
                    aria-label={`Bunk ${session.subjectName} at ${time}`}
                    onClick={() => toggle(key)}
                    className="flex min-h-12 w-full cursor-pointer items-center gap-3 py-2 text-left"
                  >
                    <span className="text-small font-bold">{time}</span>
                    <span className="min-w-0 flex-1 text-[14px] leading-[1.25] font-semibold">
                      {session.subjectName}
                      {session.periods.length > 1 && <span className="font-normal text-muted"> · {session.periods.length} periods</span>}
                    </span>
                    <span className={`flex w-[62px] shrink-0 items-center justify-end gap-1.5 text-small ${skipping ? 'font-bold text-amber-ink' : 'font-medium text-muted'}`}>
                      {skipping && <HalfIcon size={14} className="animate-press-pop" />}
                      {skipping ? 'Bunk' : 'Go'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </section>
  );
}
