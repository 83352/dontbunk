import type { PortalSubjectAttendance, PortalSyncResult } from './campx-client';

/**
 * Each subject's counts, added up from the classes CampX has already marked in the timetable, so they need no
 * call of their own (the portal's per-subject summary takes 30-90 s). Trusted only when they add up to exactly
 * CampX's own totals for the semester, held and attended both; otherwise null, and the summary has to be asked for.
 */
export function subjectsFromTimetable({ timetable, primaryAttendance }: Pick<PortalSyncResult, 'timetable' | 'primaryAttendance'>): PortalSubjectAttendance[] | null {
  const bySubject = new Map<string, { held: number; present: number }>();
  let held = 0;
  let present = 0;
  for (const session of timetable) {
    if (session.attended === null || session.isSuspended || session.synthetic) continue;
    const periods = Math.max(1, session.periods.length);
    const entry = bySubject.get(session.subjectName) ?? { held: 0, present: 0 };
    entry.held += periods;
    held += periods;
    if (session.attended) {
      entry.present += periods;
      present += periods;
    }
    bySubject.set(session.subjectName, entry);
  }
  if (held === 0 || held !== primaryAttendance.numberOfClasses || present !== primaryAttendance.present) return null;
  return [...bySubject].map(([subjectName, counts]) => ({
    subjectName,
    numberOfClasses: counts.held,
    present: counts.present,
    absent: counts.held - counts.present,
    percentage: Math.round((counts.present / counts.held) * 10_000) / 100,
  }));
}
