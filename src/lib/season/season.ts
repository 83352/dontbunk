/**
 * Seasonal editions: Christmas from 1 to 31 December, then New Year from 1 to 7 January (IST).
 *
 * Everything seasonal hangs off attributes on <html>, set before the first paint by `seasonScript`:
 * `data-season="christmas" | "newyear"` (the header shows the switch), `data-festive` with the same value
 * while the decorations are on, `data-xmas="eve" | "day"` on 24 and 25 December and `data-ny="day"` on
 * 1 January. CSS shows each edition's decorations (src/app/christmas/christmas.css,
 * src/app/new-year/new-year.css); the moving parts mount only while `data-festive` is set. Nothing here
 * touches the numbers.
 *
 * To drop an edition, set its flag to false: its script branch, switch and decorations all go.
 */
export const CHRISTMAS_EDITION = true;
export const NEW_YEAR_EDITION = true;

export type Season = 'christmas' | 'newyear';

/** 'off:christmas:2026' means the student switched Christmas off this December; it comes back next year. */
const FESTIVE_KEY = 'dontbunk.festive';

/** The edition running on an IST date string (YYYY-MM-DD), if any. */
export function seasonFor(istDate: string): Season | null {
  const month = istDate.slice(5, 7);
  if (month === '12') return CHRISTMAS_EDITION ? 'christmas' : null;
  if (month === '01' && Number(istDate.slice(8, 10)) <= 7) return NEW_YEAR_EDITION ? 'newyear' : null;
  return null;
}

/** Runs in <head>, before anything is drawn. Reads today in IST, so the device's time zone doesn't matter. */
export const seasonScript = `(function(){try{var d=document.documentElement;`
  + `var t=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());`
  + `var m=t.slice(5,7),n=t.slice(8,10),s=null;`
  + `if(m==='12'&&${CHRISTMAS_EDITION})s='christmas';if(m==='01'&&+n<=7&&${NEW_YEAR_EDITION})s='newyear';if(!s)return;`
  + `d.setAttribute('data-season',s);`
  + `if(s==='christmas'){if(n==='24')d.setAttribute('data-xmas','eve');if(n==='25')d.setAttribute('data-xmas','day')}`
  + `if(s==='newyear'&&n==='01')d.setAttribute('data-ny','day');`
  + `if(localStorage.getItem(${JSON.stringify(FESTIVE_KEY)})==='off:'+s+':'+t.slice(0,4))return;`
  + `d.setAttribute('data-festive',s)}catch(e){}})()`;

/** The edition whose decorations are up, or '' when none are. */
export function festiveSeason(): Season | '' {
  const value = document.documentElement.getAttribute('data-festive');
  return value === 'christmas' || value === 'newyear' ? value : '';
}

/** The edition running today (set before the first paint), whether or not its decorations are switched off. */
export function currentSeason(): Season | null {
  const value = document.documentElement.getAttribute('data-season');
  return value === 'christmas' || value === 'newyear' ? value : null;
}

/** Flips the decorations, crossfading where the browser can. Switching back on forgets the choice. */
export function toggleFestive(): void {
  const season = currentSeason();
  if (!season) return;
  const on = !festiveSeason();
  const year = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(new Date());
  try {
    if (on) window.localStorage.removeItem(FESTIVE_KEY);
    else window.localStorage.setItem(FESTIVE_KEY, `off:${season}:${year}`);
  } catch {
    /* storage unavailable: the switch still holds for this page */
  }
  const apply = () => {
    if (on) document.documentElement.setAttribute('data-festive', season);
    else document.documentElement.removeAttribute('data-festive');
  };
  const fade = typeof document.startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fade) { apply(); return; }
  let done = false;
  const once = () => { if (!done) { done = true; apply(); } };
  document.startViewTransition(once);
  // A tab that isn't drawing never runs the transition's callback.
  window.setTimeout(once, 300);
}

/** For useSyncExternalStore: re-read when <html>'s festive attributes change (the switch, another tab's switch). */
export function subscribeFestive(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-festive', 'data-season'] });
  const onStorage = (event: StorageEvent) => {
    const season = currentSeason();
    if (event.key !== FESTIVE_KEY || !season) return;
    if (event.newValue?.startsWith(`off:${season}:`)) document.documentElement.removeAttribute('data-festive');
    else document.documentElement.setAttribute('data-festive', season);
  };
  window.addEventListener('storage', onStorage);
  return () => {
    observer.disconnect();
    window.removeEventListener('storage', onStorage);
  };
}

export type Tier = 'lime' | 'yellow' | 'orange' | 'red';
export type ResultMode = 'budget' | 'recovery' | 'unreachable';
