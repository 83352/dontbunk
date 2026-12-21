'use client';

import { INVITE } from '@/lib/season/use-hat-hint';

/**
 * The small tag under a seasonal hat ("Tap the hat", then "4 more", "3 more" ...), from `useHatHint`.
 * The hat's own aria-label already says what to do, so the tag is decoration for screen readers.
 */
export function HatHintTag({ label, className }: { label: string | null; className: string }) {
  if (label === null) return null;
  return (
    <span key={label === INVITE ? 'invite' : 'count'} className={`hat-hint ${className}`} aria-hidden="true">
      {label}
    </span>
  );
}
