/**
 * The edition's drawings: flat cut-paper shapes with an ink outline, like the rest of the slip.
 * Colours come from the --xmas-* custom properties in christmas.css, so light and dark each get their own.
 */
type Art = { className?: string };

/** Two holly leaves and three berries. The leaves keep the ink outline so they read on any tier fill. */
export function HollySprig({ className }: Art) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 13 C9 13 7 11 3.5 11.5 C4.5 9.5 3.5 8 4.5 6.5 C6.5 7.5 8 6 9.5 7.5 C10.5 9 11 11 12 13Z" fill="var(--xmas-holly)" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 13 C15 13 17 11 20.5 11.5 C19.5 9.5 20.5 8 19.5 6.5 C17.5 7.5 16 6 14.5 7.5 C13.5 9 13 11 12 13Z" fill="var(--xmas-holly)" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="10" cy="15.5" r="2.4" fill="var(--xmas-berry)" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="14" cy="15.5" r="2.4" fill="var(--xmas-berry)" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="18.8" r="2.4" fill="var(--xmas-berry)" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** A five-point star, for Christmas Eve on the calendar. */
export function Star({ className }: Art) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20l1.4-6.4L2.7 9.2l6.5-.7z" fill="var(--xmas-gold)" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** A bauble, for New Year's Eve on the calendar. */
export function Bauble({ className }: Art) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="9.5" y="2.5" width="5" height="3.5" fill="var(--xmas-gold)" stroke="#111" strokeWidth="1.6" />
      <circle cx="12" cy="14" r="8" fill="var(--xmas-berry)" stroke="#111" strokeWidth="1.6" />
      <path d="M5 12.5c4 2 10 2 14 0" fill="none" stroke="#fffdf7" strokeWidth="1.8" />
    </svg>
  );
}

/** The hat on the logo: red felt, a fur brim and a pompom, all outlined in the header's ink. */
export function SantaHatArt() {
  return (
    <svg viewBox="0 0 30 26" aria-hidden="true">
      <path d="M4 19 C6 10 11 4 18 4.5 C23 5 26 9 27 13 C24.5 11.5 22 11.5 21 13 C20.5 15 21.5 17.5 23 19Z" fill="#d81a2a" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M2.5 18.5 C9 16.5 17 16.5 24.5 18.5 L24 23.5 C17 21.5 9.5 21.5 3 23.5Z" fill="#fffdf7" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" />
      <circle className="xmas-pom" cx="26.5" cy="15.5" r="3.4" fill="#fffdf7" stroke="#000" strokeWidth="1.6" />
    </svg>
  );
}

/** A wrapped present: lime paper, an orange ribbon. */
export function Present({ className }: Art) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="3" y="8" width="18" height="13" fill="#b7f14a" stroke="#111" strokeWidth="1.8" />
      <rect x="2" y="5.5" width="20" height="4" fill="#b7f14a" stroke="#111" strokeWidth="1.8" />
      <path d="M12 5.5v15.5" stroke="#ff4b00" strokeWidth="3" />
      <path d="M12 5.5C9 1.5 5.5 3 8 5.5M12 5.5c3-4 6.5-2.5 4 0" fill="none" stroke="#111" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** A lump of coal. */
export function Coal({ className }: Art) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 15l2-6 5-3 6 1 3 5-1 6-6 3-6-1z" fill="#2a2724" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 10l3-1.5M14 9.5l2 1" stroke="#6d675e" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** The sleigh and one reindeer, drawn as a single flat silhouette with cream highlights. */
export function SleighArt() {
  return (
    <svg viewBox="0 0 176 58" aria-hidden="true">
      {/* the reins */}
      <path d="M56 30 C70 26 86 24 104 26" fill="none" stroke="#111" strokeWidth="1.6" />
      {/* reindeer */}
      <g stroke="#111" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M108 30 C112 22 126 21 138 24 L146 18 L150 20 L146 27 C146 33 142 36 136 36 L114 36 C110 36 107 34 108 30Z" fill="#8a5a3b" />
        <path d="M114 36 L108 46 M120 36 L118 47 M132 36 L138 46 M138 35 L146 44" fill="none" />
        <path d="M146 18 L144 8 M144 12 L139 9 M147 18 L153 10 M151 13 L156 12" fill="none" />
        <circle cx="152" cy="22" r="2.6" fill="#d81a2a" />
      </g>
      {/* sleigh */}
      <g stroke="#111" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M8 22 L54 22 C58 22 60 26 58 32 L54 40 L14 40 C10 40 8 36 8 32Z" fill="#d81a2a" />
        <path d="M8 26 L58 26" stroke="#f4d035" strokeWidth="2" />
        <path d="M14 40 L12 46 M50 40 L52 46" fill="none" />
        <path d="M2 46 L60 46 C64 46 66 43 66 40" fill="none" strokeLinecap="round" />
        {/* the sack, a little peaked */}
        <path d="M14 22 C12 12 20 8 26 10 C30 6 40 8 40 14 C44 16 44 20 42 22Z" fill="#b7f14a" />
        {/* the driver: a cream beard, a red hat */}
        <circle cx="48" cy="16" r="5" fill="#fffdf7" />
        <path d="M43 13 C44 6 52 6 54 12Z" fill="#d81a2a" />
      </g>
    </svg>
  );
}
