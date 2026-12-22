'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { CAMPX_PORTAL_URL } from '@/lib/campx-url';
import { istStamp } from '@/lib/format-date';
import { describeLast, parseLastResult } from '@/lib/portal/last-result';
import { readRawLast, subscribeSaved } from '@/lib/portal/saved-answers';
import { DotPulse } from '../DotPulse';

/**
 * CampX didn't answer, but the student is still signed in: one tap tries again (never the password form), and the
 * last result this device showed stands in meanwhile, plainly dated.
 */
export function TroubleCard({ message, onRetry, retrying }: { message: string; onRetry: () => void; retrying: boolean }) {
  const raw = useSyncExternalStore(subscribeSaved, readRawLast, () => null);
  const last = useMemo(() => parseLastResult(raw), [raw]);
  const shown = last && describeLast(last);
  return (
    <section className="grid gap-3.5 lg:max-w-[560px]" aria-labelledby="trouble-heading">
      <div className="frame mb-1 p-4 phone:p-6">
        <h1 id="trouble-heading" className="font-display text-h1-lg tracking-[.005em]">CampX isn&rsquo;t answering</h1>
        <p role="alert" className="mt-2.5 text-body text-muted">{message} You&rsquo;re still signed in.</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={onRetry} disabled={retrying} className="btn-primary phone:w-fit phone:px-8">
            {retrying ? <>Trying again<DotPulse /></> : 'Try again'}
          </button>
          <a className="btn-quiet" href={CAMPX_PORTAL_URL} target="_blank" rel="noopener noreferrer">Open CampX<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
      {last && shown && (
        <div className="slip px-4 pt-3.5 pb-4">
          <h2 className="text-[14px] leading-none font-bold">Last time you checked</h2>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="font-display text-[44px] leading-none">{shown.number}</span>
            <span className="text-body font-bold">{shown.label}</span>
          </p>
          <p className="mt-2 font-mono text-meta font-medium text-muted">CampX, {istStamp(last.fetchedAt)}</p>
        </div>
      )}
    </section>
  );
}
