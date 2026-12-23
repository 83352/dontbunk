'use client';

import { useRef, useState } from 'react';
import type { AttendanceResult } from '@/domain/attendance/types';
import { formatWeekdayDay, istStamp } from '@/lib/format-date';
import { useArrivedLater } from '@/lib/use-arrived-later';
import { useCountUp } from '@/lib/use-count-up';
import { InfoTip } from '../InfoTip';
import { RefreshIcon, ShareIcon } from '../icons';
import { missedShare, type Habits } from '@/lib/portal/habits';
import { shareCard } from '@/lib/share-card';
import type { Tier } from './result-tier';
import { FestiveVerdict } from '../christmas/FestiveVerdict';
import { NewYearVerdict } from '../new-year/NewYear';

/** The top of the card, title band and number, is filled with its tier's colour; the ink is made for that fill. */
const TIER_STYLES: Record<Tier, string> = {
  lime: 'bg-tier-lime text-tier-lime-ink',
  yellow: 'bg-tier-yellow text-tier-yellow-ink',
  orange: 'bg-tier-orange text-tier-orange-ink',
  red: 'bg-tier-red text-tier-red-ink',
};
const TIER_LABELS: Record<Tier, string> = { lime: 'Safe', yellow: 'Careful', orange: 'Tight', red: 'Danger' };
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Anton's advance widths in em for what a big number is made of. Anton has no tabular figures,
 * so the 1 is narrower than the other digits; '–' is the widened range dash (`.rng`, margins included).
 */
const ANTON_EM: Partial<Record<string, number>> = { '1': 0.331, '.': 0.229, '%': 1.057, '–': 0.552 };
const ANTON_DIGIT_EM = 0.494;

/**
 * A font size that keeps an Anton number on one line inside its `@container` card: `maxPx`, or
 * smaller when `text` wouldn't fit the card's width less `insetPx` (the padding on both sides).
 * Worked out from the text itself, so the server and the browser agree; 4% spare covers other renderers.
 */
export function fitDisplaySize(text: string, maxPx: number, insetPx: number): string {
  let ems = 0;
  for (const char of text) ems += ANTON_EM[char] ?? ANTON_DIGIT_EM;
  return `min(${maxPx}px, calc((100cqi - ${insetPx}px) / ${(ems * 1.04).toFixed(3)}))`;
}

/** Explains the days-you-can-miss range in terms of this student's own remaining timetable. */
function daysRangeTip(result: AttendanceResult): string {
  const { min, max } = result.fullDaysRange;
  const load = result.weekdayLoad;
  if (load.length === 0) return 'No regular college days left to count.';
  const longest = load.reduce((best, day) => (day.periods > best.periods ? day : best));
  const shortest = load.reduce((best, day) => (day.periods < best.periods ? day : best));
  if (min === max) {
    return `Your days left are about the same length, so ${result.maximumBunks} bunks cover ${min} full ${min === 1 ? 'day' : 'days'} either way.`;
  }
  return `Longest day: ${WEEKDAY_NAMES[longest.weekday]} (${longest.periods} periods). Shortest: ${WEEKDAY_NAMES[shortest.weekday]} (${shortest.periods}). Skip your longest days and ${result.maximumBunks} bunks cover ${min} ${min === 1 ? 'day' : 'days'}; skip your shortest and they cover ${max}. Exam days aren't counted.`;
}

/** How long after the card starts coming in its numbers start counting: once it's mostly visible. */
const COUNT_AFTER_LIFT_MS = 140;

/** The headline answer plus the numbers behind it. Everything is measured against 75%, the college minimum. */
export function ResultCard({ result, tier, fetchedAt, habits = null, onRefresh, refreshing = false, refreshIssue = null, arrivalDelayMs = 0, restored = false }: {
  result: AttendanceResult;
  tier: Tier;
  /** When CampX was read, for the "Updated" stamp. */
  fetchedAt: number;
  /** Where the bunks went, for the shared picture; null when there's too little to say. */
  habits?: Habits | null;
  /** Reads CampX again; without it (a sign-in that wasn't kept) the stamp is plain text. */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Why the last refresh failed, if it did. */
  refreshIssue?: string | null;
  /** When the whole page arrives with it (a sign-in), how long the card waits so it lifts in after the page around it. */
  arrivalDelayMs?: number;
  /** Read on load from answers saved on an earlier visit, not unlocked by an answer just given. */
  restored?: boolean;
}) {
  // Shown as is on a page that loads with it; lifts in, numbers counting, when it arrives later.
  // Read from saved answers on load, it takes its skeleton's place with a quick fade, numbers already set.
  const [restoredAtMount] = useState(restored);
  const arrived = useArrivedLater() && !restoredAtMount;
  const count: CountTiming = { delayMs: arrived ? arrivalDelayMs + COUNT_AFTER_LIFT_MS : 0, countIn: !restoredAtMount };
  const target = result.targetPercentage;
  const recovery = result.recoveryToTarget;
  // Below 75% there are two cases: a run of periods gets you back, or nothing does this semester.
  const unreachable = !recovery.reachable;
  const needsRecovery = unreachable || (recovery.periodsRequired ?? 0) > 0;
  const mode = unreachable ? 'unreachable' : needsRecovery ? 'recovery' : 'budget';
  const headline = mode === 'unreachable' ? recovery.bestAchievablePercentage : mode === 'recovery' ? (recovery.periodsRequired ?? 0) : result.maximumBunks;
  const shownHeadline = useCountUp(headline, count);
  const { min, max } = result.fullDaysRange;
  const backBy = recovery.completesOn ? formatWeekdayDay(recovery.completesOn) : null;
  const days = recovery.minimumCollegeDays ?? 0;

  const title = mode === 'unreachable' ? 'Best you can finish' : mode === 'recovery' ? `Get back to ${target}%` : 'Your bunk budget';
  const shown = mode === 'unreachable' ? `${shownHeadline.toFixed(2)}%` : String(Math.round(shownHeadline));
  const finalHeadline = mode === 'unreachable' ? `${headline.toFixed(2)}%` : String(headline);
  const explanation = mode === 'unreachable'
    ? <>{target}% is out of reach this semester. This is where you finish if you attend every period left.</>
    : mode === 'recovery'
      ? <>{headline === 1 ? 'period' : 'periods in a row'} to get back to {target}%</>
      : <>{headline === 1 ? 'period' : 'periods'} you can bunk and still finish at {result.finalPercentageAtMaximumBunks.toFixed(2)}%</>;
  const standing = result.heldPeriods === 0 ? 'Nothing is marked yet.' : `You're at ${result.currentPercentage.toFixed(2)}% now.`;
  // One plain sentence for screen readers, with the final numbers rather than the counting-up ones.
  const spoken = mode === 'unreachable'
    ? `${target}% is out of reach this semester. The best you can finish at is ${finalHeadline}. ${standing}`
    : mode === 'recovery'
      ? `Attend ${headline} periods in a row to get back to ${target}%${backBy ? `, back by ${backBy}` : ''}. ${standing}`
      : `You can bunk ${headline} periods and still finish at ${result.finalPercentageAtMaximumBunks.toFixed(2)}%. ${standing}`;
  // The band glows when an answer changes the result under it, never when the card first shows:
  // on page load nothing has changed, and on arrival the lift already carries the moment.
  const bandKey = `${tier}-${headline}`;
  const [restingBand, setRestingBand] = useState<string | null>(bandKey);
  if (restingBand !== null && restingBand !== bandKey) setRestingBand(null);

  // The receipt's small notes, worded once for the card and the shared picture.
  const daysNote = `${days} college ${days === 1 ? 'day' : 'days'}`;
  const leftNote = result.examPeriodsRemaining > 0 ? `+${result.examPeriodsRemaining} exam` : `${result.teachingWeeks} ${result.teachingWeeks === 1 ? 'week' : 'weeks'}`;
  const heldNote = `${result.attendedPeriods} attended`;

  const band = useRef<HTMLDivElement>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const share = async () => {
    if (!band.current) return;
    const colours = getComputedStyle(band.current);
    const outcome = await shareCard({
      title: mode === 'unreachable' ? 'Best I can finish' : mode === 'recovery' ? title : 'My bunk budget',
      tier: TIER_LABELS[tier],
      number: finalHeadline,
      line: mode === 'unreachable' ? `the best I can finish at, attending everything`
        : mode === 'recovery' ? `periods in a row to get back to ${target}%`
          : `${headline === 1 ? 'period' : 'periods'} I can bunk and still finish at ${result.finalPercentageAtMaximumBunks.toFixed(2)}%`,
      ruler: { from: rulerStart(result.heldPeriods === 0 ? target : result.currentPercentage, target), current: result.heldPeriods === 0 ? null : result.currentPercentage, target },
      rows: [
        ...(mode === 'budget' ? [
          { label: 'Full days off', value: min === max ? `${min}` : `${min}–${max}` },
          { label: 'Bunks a week', note: 'on average', value: result.periodsPerWeek.toFixed(1) },
        ] : mode === 'recovery' ? [
          { label: `Back at ${target}%`, note: daysNote, value: backBy ?? '—' },
          { label: 'Attend all, finish at', value: `${recovery.bestAchievablePercentage.toFixed(2)}%` },
        ] : [
          { label: `Short of ${target}% by`, note: 'points', value: Math.max(0, target - recovery.bestAchievablePercentage).toFixed(2) },
        ]),
        { label: 'Periods left', note: leftNote, value: String(result.regularRemainingPeriods) },
        { label: 'Held so far', note: heldNote, value: String(result.heldPeriods) },
      ],
      bunks: habits && {
        summary: habits.worst ? `${WEEKDAY_NAMES[habits.worst.weekday]}s, mostly` : `${habits.missed} so far`,
        days: habits.weekdays.map((day) => ({ label: WEEKDAY_NAMES[day.weekday].slice(0, 3), share: missedShare(day), worst: day.weekday === habits.worst?.weekday })),
        facts: [
          ...(habits.topSubject && habits.topSubject.missed > 0 ? [{ label: 'Bunked most', value: habits.topSubject.name, count: habits.topSubject.missed }] : []),
          { label: 'Attended in a row', value: String(habits.streak) },
        ],
      },
      stamp: `From CampX, ${istStamp(fetchedAt)}`,
      fill: colours.backgroundColor,
      ink: colours.color,
    });
    setShareNote(outcome === 'saved' ? 'Saved as a picture.' : outcome === 'failed' ? 'Couldn’t make the picture. Try again.' : null);
  };

  return (
    // relative z-10: lets the info tip inside open over the block below instead of under it.
    // mb-1: the hard shadow takes 5px of the gap, so the next block sits a little further off.
    // @container: the stats go four across once the card itself is wide enough, wherever it sits.
    // animate-lift: arriving after the page is up, it comes in flat and lifts onto its shadow.
    <section
      aria-labelledby="result-heading"
      data-result-tier={tier}
      className={`frame @container relative z-10 mb-1 ${arrived ? 'animate-lift' : restoredAtMount ? 'animate-appear' : ''}`}
      style={arrived && arrivalDelayMs ? { animationDelay: `${arrivalDelayMs}ms` } : undefined}
    >
      <p className="sr-only" aria-live="polite">{spoken}</p>
      <div ref={band} className={TIER_STYLES[tier]}>
        {/* Re-mounted when the answer changes, so the flash marks the new number. The ruler under it stays, so its pointer slides. */}
        <div key={bandKey} className={restingBand === null ? 'animate-flash' : ''}>
        <div className="flex h-10 items-center justify-between gap-3 border-b-2 border-edge pr-3.5 pl-4">
          <h2 id="result-heading" className="text-[14px] leading-none font-bold">{title}</h2>
          <span className="shrink-0 text-[15px] leading-none font-extrabold tracking-[-.005em]">{TIER_LABELS[tier]}</span>
        </div>
        {/* Muted grey would fail on the red fill, so the lines under the number keep the tier's ink and differ by size and weight. */}
        <div className="px-4 pt-3.5 pb-4">
          {/* The number and its sentence read as one statement; a wide number ("71.23%") puts the sentence underneath. */}
          <div className="flex flex-wrap items-baseline-last gap-x-3.5 gap-y-1">
            {/* Sized from the final number, so a wide one still fits a small phone and nothing jumps while it counts. */}
            <div
              aria-hidden="true"
              className="-ml-[3px] flex-none font-display text-hero tracking-[-.01em] whitespace-nowrap"
              style={{ fontSize: fitDisplaySize(finalHeadline, 96, 32) }}
            >
              {shown}
            </div>
            {/* Kept to two or three short lines on a wide card, so it still reads as one statement with the number. */}
            <p aria-hidden="true" className="max-w-[21em] flex-[1_1_150px] text-[17.5px] leading-[1.28] font-bold tracking-[-.01em] text-balance">{explanation}</p>
          </div>
          <FestiveVerdict mode={mode} tier={tier} />
          <NewYearVerdict mode={mode} tier={tier} />
        </div>
        </div>
        <Ruler current={result.heldPeriods === 0 ? null : result.currentPercentage} target={target} />
      </div>
      {/* The receipt: what you can do with it first, then the counts it comes from. */}
      <dl className="grid gap-x-8 border-t-2 border-edge px-4 py-1.5 @[560px]:grid-cols-2">
        {mode === 'budget' && (
          <>
            <Line
              label="Full days off"
              value={min === max ? <Count value={min} count={count} /> : <><Count value={min} count={count} /><span className="rng">–</span><Count value={max} count={count} /></>}
              tip={<InfoTip label="How full days off is worked out">{daysRangeTip(result)}</InfoTip>}
            />
            <Line label="Bunks a week" note="on average" value={<Count value={result.periodsPerWeek} decimals={1} count={count} />} />
          </>
        )}
        {mode === 'recovery' && (
          <>
            <Line label={`Back at ${target}%`} note={daysNote} value={backBy ?? '—'} />
            <Line label="Attend all, finish at" value={<><Count value={recovery.bestAchievablePercentage} decimals={2} count={count} />%</>} />
          </>
        )}
        {mode === 'unreachable' && (
          <Line label={`Short of ${target}% by`} note="points" value={<Count value={Math.max(0, target - recovery.bestAchievablePercentage)} decimals={2} count={count} />} />
        )}
        <Line
          label="Periods left"
          note={leftNote}
          value={<Count value={result.regularRemainingPeriods} count={count} />}
        />
        <Line label="Held so far" note={heldNote} value={<Count value={result.heldPeriods} count={count} />} />
      </dl>
      <Stamp onShare={share} shareNote={shareNote} fetchedAt={fetchedAt} onRefresh={onRefresh} refreshing={refreshing} issue={refreshIssue} />
    </section>
  );
}

/** When the card's numbers start counting, and whether they count at all. */
type CountTiming = { delayMs: number; countIn: boolean };

function Count({ value, decimals = 0, count }: { value: number; decimals?: number; count: CountTiming }) {
  return <>{useCountUp(value, count).toFixed(decimals)}</>;
}

/** One line of the receipt: what it is, a dotted leader, and the number in Anton. */
function Line({ label, value, note, tip }: { label: string; value: React.ReactNode; note?: string; tip?: React.ReactNode }) {
  return (
    <div className="flex min-h-[38px] items-center gap-2">
      <dt className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[14px] leading-[1.25] font-semibold">
        {label}
        {tip}
        {note && <span className="text-small font-normal text-muted">{note}</span>}
      </dt>
      <span aria-hidden="true" className="leader min-w-4 flex-1" />
      <dd className="shrink-0 font-display text-[22px] leading-none tracking-[.005em] whitespace-nowrap">{value}</dd>
    </div>
  );
}

/** Percentages the ruler starts from: a round ten, with room below the lower of the student and the target. */
const rulerStart = (current: number, target: number) => Math.max(0, Math.min(60, Math.floor((Math.min(current, target) - 5) / 10) * 10));

/**
 * Where the student stands against the target, printed along the foot of the colour as a ruler: a tick every 1%
 * (every 2% on a long one), the target as a full-height mark, and a pointer that slides when an answer moves it.
 * The two labels sit on the outer sides of their marks, so they never meet however close the marks are.
 * (Both labels are placed with `left`: two small elements, moved once per answer.)
 */
function Ruler({ current, target }: { current: number | null; target: number }) {
  const from = rulerStart(current ?? target, target);
  const at = (percentage: number) => ((Math.min(100, Math.max(from, percentage)) - from) / (100 - from)) * 100;
  const step = 100 - from > 50 ? 2 : 1;
  const ticks = Array.from({ length: Math.floor((100 - from) / step) + 1 }, (_, index) => from + index * step);
  const above = current !== null && current >= target;
  const label = current === null ? '' : `${current.toFixed(2)}% now`;
  // On the pointer's outer side, held inside the ruler at either end. About how wide the label is, from its length.
  const width = label.length * 8.2;
  const labelLeft = current === null ? '' : above
    ? `clamp(${at(target)}% + 7px, ${at(current)}% - 6px, 100% - ${width}px)`
    : `max(min(${at(current)}% + 6px, ${at(target)}% - 7px) - ${width}px, 0px)`;
  return (
    <div className="relative mx-4 h-[54px]">
      <p className="sr-only">{current === null ? `Nothing marked yet. ${target}% needed.` : `You're at ${current.toFixed(2)}% now. ${target}% needed.`}</p>
      <div aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} className={`absolute bottom-0 w-px bg-current ${tick % 10 === 0 ? 'h-3 opacity-80' : 'h-1.5 opacity-45'}`} style={{ left: `${at(tick)}%` }} />
        ))}
        <span className="absolute bottom-0 h-[34px] w-[2px] -translate-x-1/2 bg-current" style={{ left: `${at(target)}%` }} />
        <span
          className="absolute bottom-[20px] text-small leading-none whitespace-nowrap"
          style={above || current === null ? { right: `calc(${100 - at(target)}% + 7px)` } : { left: `calc(${at(target)}% + 7px)` }}
        >
          {target}% needed
        </span>
        {current !== null && (
          <>
            <span className="absolute bottom-[13px] h-0 w-0 -translate-x-1/2 border-x-[7px] border-t-[10px] border-x-transparent border-t-current transition-[left] duration-[650ms] ease-out" style={{ left: `${at(current)}%` }} />
            <span
              className={`absolute bottom-[29px] text-[14px] leading-none font-bold whitespace-nowrap transition-[left] duration-[650ms] ease-out ${above ? '' : 'text-right'}`}
              style={{ left: labelLeft, width }}
            >
              {label}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/** The foot of the receipt: when CampX was read, and a tap to read it again. A refresh that fails says so here and keeps the old read. */
function Stamp({ fetchedAt, onRefresh, refreshing, issue, onShare, shareNote }: { shareNote: string | null; fetchedAt: number; onShare: () => void; onRefresh?: () => void; refreshing: boolean; issue: string | null }) {
  return (
    <div className="border-t border-dashed border-edge px-4">
      <div className="flex min-h-12 flex-wrap items-center gap-x-1">
        {/* The time never breaks: where the row is too narrow for it all, Share and Refresh go under it. */}
        <span className="mr-auto py-2 pr-1 font-mono whitespace-nowrap text-meta leading-[1.35] font-medium text-muted">From CampX<br />{istStamp(fetchedAt)}</span>
        <div className="-mx-2 flex items-center gap-x-1">
        <button type="button" onClick={onShare} className="btn-quiet gap-1.5 px-2 no-underline"><ShareIcon size={13} />Share</button>
        {onRefresh && (
          <button type="button" onClick={onRefresh} disabled={refreshing} className="btn-quiet gap-1.5 px-2 no-underline disabled:opacity-100">
            <RefreshIcon size={13} className={refreshing ? 'animate-turn' : ''} />
            {refreshing ? 'Checking' : 'Refresh'}
          </button>
        )}
        </div>
      </div>
      <p role="status" className="text-small">{(issue || shareNote) && !refreshing && <span className="animate-enter block pb-3">{issue ?? shareNote}</span>}</p>
    </div>
  );
}
