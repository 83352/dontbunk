'use client';

import { useEffect, useState } from 'react';

/** Set once the student has tapped a seasonal hat; from then on the hint never shows again, any season. */
const HINT_KEY = 'dontbunk.hatHint';
/** The page settles first: the hint arrives after the student has had a look. */
const HINT_AFTER_MS = 2500;

export const INVITE = 'Tap the hat';

type Stage = 'none' | 'shown' | 'done';

/**
 * The hint on the header's hat: a "Tap the hat" tag beside the logo and a wiggle of the hat, so the
 * surprise (the sleigh, the fireworks) gets found. It shows only to someone who has never tapped a hat.
 * After the first tap the tag counts down the taps left; once the surprise plays it is gone.
 *
 * `streak` is the taps so far in the current run (0 when none); `goal` is how many set off the surprise.
 * `label` is the tag's text, or null for no hint. Call `done()` when the surprise starts.
 */
export function useHatHint(streak: number, goal: number) {
  const [stage, setStage] = useState<Stage>('none');

  useEffect(() => {
    // Read when the timer fires, so a hat tapped before then (already found) gets no hint.
    const timer = window.setTimeout(() => {
      if (!hintSeen()) setStage((current) => (current === 'none' ? 'shown' : current));
    }, HINT_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (streak === 0) return;
    try {
      localStorage.setItem(HINT_KEY, 'tapped');
    } catch {
      // Nothing to keep it in; the hint shows again next visit.
    }
  }, [streak]);

  const label = hintLabel(stage, streak, goal);
  return {
    label,
    /** The hat wiggles only while it is asking; once tapped, the tag does the counting. */
    inviting: label === INVITE,
    done: () => setStage('done'),
  };
}

function hintSeen(): boolean {
  try {
    return localStorage.getItem(HINT_KEY) !== null;
  } catch {
    // Storage blocked: no hint, rather than one that comes back on every visit.
    return true;
  }
}

export function hintLabel(stage: Stage, streak: number, goal: number): string | null {
  if (stage === 'none' || stage === 'done') return null;
  if (streak === 0) return INVITE;
  return `${goal - streak} more`;
}
