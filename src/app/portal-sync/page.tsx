import { connection } from 'next/server';
import { SITE_UNDER_MAINTENANCE } from '@/lib/maintenance';
import { PageShell } from '../PageShell';
import type { PortalSyncState } from './actions';
import { PortalSyncForm } from './PortalSyncForm';
import { canRemember, hasRememberedSignIn } from './remember';
import { loadSyncState, readStoredSession } from './session';

/** The per-subject summary can take the portal up to ~50 s, so allow the function that long. */
export const maxDuration = 60;

/** Signed-in visitors land straight on their result; everyone else gets the login form. */
export default async function PortalSyncPage() {
  // The layout shows the maintenance notice instead; don't touch the portal behind it.
  if (SITE_UNDER_MAINTENANCE) return null;
  // Always per visit: without secrets nothing below reads a cookie, and a build would freeze the page
  // as it was then (no "Keep me signed in", an old clock).
  await connection();
  const stored = await readStoredSession();
  // Whether the student chose "Keep me signed in". The `resume` action checks it properly and uses it; nothing here does.
  const remembered = await hasRememberedSignIn();
  let initialState: PortalSyncState = stored ? await loadSyncState(stored, [], true, { willSignBackIn: remembered }) : { status: 'idle' };
  // A page render can't store a new sign-in, so the page asks for it right after loading (see PortalSyncForm).
  if (remembered && (!stored || (initialState.status === 'error' && initialState.sessionExpired))) initialState = { status: 'resuming' };
  // CampX is slow or down, not the sign-in: the page offers to try again instead of asking for the password.
  else if (initialState.status === 'error' && !initialState.sessionExpired) initialState = { ...initialState, stillSignedIn: true };

  return (
    <PageShell>
      <PortalSyncForm initialState={initialState} canRemember={canRemember()} />
    </PageShell>
  );
}
