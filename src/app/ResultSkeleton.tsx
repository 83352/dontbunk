import type { CSSProperties } from 'react';

/** Staggers a skeleton's sweep; children inherit it unless they set their own. */
export const sweepDelay = (seconds: number) => ({ '--delay': `${seconds}s` }) as CSSProperties;

/** Label and value widths for the receipt's four lines, varied the way their words are. */
const LINES = [[104, 20], [158, 34], [134, 38], [150, 38]] as const;

/**
 * The result card's skeleton: the tier band, the number and its sentence, the ruler,
 * then the receipt's lines and its stamp. Drawn to the card's sizes, so nothing jumps when the real one takes its place.
 * Used while the page loads, and while a returning student's saved answers are read.
 */
export function ResultSkeleton({ delay = 0, untilRead }: {
  /** When its sweep starts, so it runs in order with the skeletons around it. */
  delay?: number;
  /** Marks it as a stand-in shown only when saved answers cover every question (see SyncedResult). */
  untilRead?: 'kept';
}) {
  return (
    <div aria-hidden="true" data-until-read={untilRead} className="frame @container mb-1" style={sweepDelay(delay)}>
      <div className="skeleton h-10 border-b-2 border-edge" />
      <div className="px-4 pt-3.5 pb-4">
        <div className="flex items-end gap-3.5">
          <div className="skeleton h-[88px] w-24 shrink-0" />
          <div className="grid flex-1 gap-[9px] pb-1.5">
            <div className="skeleton h-3.5 w-[86%]" />
            <div className="skeleton h-3.5 w-[62%]" />
          </div>
        </div>
      </div>
      <div className="flex h-[54px] items-end px-4"><div className="skeleton h-3 w-full" /></div>
      <div className="grid gap-x-8 border-t-2 border-edge px-4 py-1.5 @[560px]:grid-cols-2" style={sweepDelay(delay + 0.08)}>
        {LINES.map(([label, value], index) => (
          <div key={index} className="flex h-[38px] items-center justify-between">
            <div className="skeleton h-3" style={{ width: label }} />
            <div className="skeleton h-5" style={{ width: value }} />
          </div>
        ))}
      </div>
      <div className="flex h-[45px] items-center border-t border-dashed border-edge px-4"><div className="skeleton h-2.5 w-[180px]" /></div>
    </div>
  );
}
