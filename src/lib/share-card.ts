/** What the shared picture says: the result card, then where the bunks went. Nothing in it names the student. */
export type ShareCard = {
  title: string;
  tier: string;
  number: string;
  line: string;
  /** The percentage now against the target; `from` is where the ruler starts. */
  ruler: { from: number; current: number | null; target: number };
  rows: { label: string; note?: string; value: string }[];
  bunks: {
    summary: string;
    days: { label: string; share: number; worst: boolean }[];
    /** `count` follows the value and is never cut off when a long subject name is. */
    facts: { label: string; value: string; count?: number }[];
  } | null;
  /** When CampX was read. */
  stamp: string;
  fill: string;
  ink: string;
};

const WIDTH = 1080;
/** The card inside the picture, and the padding inside the card. */
const X = 60;
const Y = 60;
const W = WIDTH - 2 * X - 16;
const PAD = 48;
const LEFT = X + PAD;
const RIGHT = X + W - PAD;
const INNER = RIGHT - LEFT;
const EDGE = 8;

// The picture is always the light card, whichever theme the page is in (tokens.css's light values).
const DARK = '#111111';
const GROUND = '#f4f1e8';
const PANEL = '#fffef9';
const MUTED = '#55555a';
const TILE = '#f0ece1';
const AMBER = '#b56d00';

const TITLE_H = 104;
const LINE_H = 58;
const RULER_H = 140;
const ROW_H = 78;
const DAY_H = 56;
const FACT_H = 58;
const STAMP_H = 84;

/** The card as a tall PNG, in the page's own fonts and the tier's colours. It's as long as what it has to say. */
export async function drawShareCard({ title, tier, number, line, ruler, rows, bunks, stamp, fill, ink }: ShareCard): Promise<Blob | null> {
  const sans = getComputedStyle(document.body).fontFamily;
  const root = getComputedStyle(document.documentElement);
  const display = root.getPropertyValue('--font-display') || sans;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return null;
  await document.fonts.ready;

  const widthOf = (text: string, font: string) => {
    context.font = font;
    return context.measureText(text).width;
  };
  const write = (text: string, x: number, y: number, font: string, colour: string, align: CanvasTextAlign = 'left') => {
    context.font = font;
    context.fillStyle = colour;
    context.textAlign = align;
    context.fillText(text, x, y);
  };
  const rect = (x: number, y: number, w: number, h: number, colour: string) => {
    context.fillStyle = colour;
    context.fillRect(x, y, w, h);
  };

  // Measured first: the canvas has to know its height before anything is drawn (resizing clears it).
  let size = 330;
  while (widthOf(number, `400 ${size}px ${display}`) > INNER && size > 120) size -= 10;
  // Anton's figures stand about .73em tall off the baseline.
  context.font = `400 ${size}px ${display}`;
  const numberH = Math.ceil(context.measureText(number).actualBoundingBoxAscent);
  const lineFont = `700 46px ${sans}`;
  const lines: string[] = [];
  for (const word of line.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && widthOf(`${last} ${word}`, lineFont) <= INNER) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const bandH = TITLE_H + 44 + numberH + 24 + lines.length * LINE_H + RULER_H;
  const rowsH = 20 + rows.length * ROW_H + 20;
  const bunksH = bunks ? 104 + bunks.days.length * DAY_H + 20 + bunks.facts.length * FACT_H + 24 : 0;
  const h = bandH + rowsH + bunksH + STAMP_H;
  canvas.width = WIDTH;
  canvas.height = Y + h + 140;
  context.textBaseline = 'alphabetic';

  // The card: hard shadow, edge, panel, and the tier's colour on top.
  rect(0, 0, WIDTH, canvas.height, GROUND);
  rect(X + 16, Y + 16, W, h, DARK);
  rect(X, Y, W, h, DARK);
  rect(X + EDGE, Y + EDGE, W - 2 * EDGE, h - 2 * EDGE, PANEL);
  rect(X + EDGE, Y + EDGE, W - 2 * EDGE, bandH - EDGE, fill);
  rect(X, Y + TITLE_H, W, 6, DARK);
  write(title, LEFT, Y + 71, `600 40px ${sans}`, ink);
  write(tier, RIGHT, Y + 71, `700 42px ${sans}`, ink, 'right');

  let y = Y + TITLE_H + 44 + numberH;
  write(number, LEFT - 4, y, `400 ${size}px ${display}`, ink);
  y += 24;
  for (const text of lines) write(text, LEFT, (y += LINE_H) - 12, lineFont, ink);

  // The ruler along the foot of the colour. Its labels sit on the outer sides of their marks, as on the page.
  const foot = Y + bandH;
  const at = (percentage: number) => LEFT + ((Math.min(100, Math.max(ruler.from, percentage)) - ruler.from) / (100 - ruler.from)) * INNER;
  const step = 100 - ruler.from > 50 ? 2 : 1;
  for (let tick = ruler.from; tick <= 100; tick += step) {
    const long = tick % 10 === 0;
    context.globalAlpha = long ? 0.8 : 0.45;
    rect(at(tick) - 1.5, foot - (long ? 34 : 18), 3, long ? 34 : 18, ink);
  }
  context.globalAlpha = 1;
  const above = ruler.current === null || ruler.current >= ruler.target;
  rect(at(ruler.target) - 3, foot - 92, 6, 92, ink);
  write(`${ruler.target}% needed`, at(ruler.target) + (above ? -18 : 18), foot - 56, `400 32px ${sans}`, ink, above ? 'right' : 'left');
  if (ruler.current !== null) {
    const now = `${ruler.current.toFixed(2)}% now`;
    const nowFont = `700 36px ${sans}`;
    const nowWidth = widthOf(now, nowFont);
    const nowLeft = above
      ? Math.min(Math.max(at(ruler.target) + 18, at(ruler.current) - 18), RIGHT - nowWidth)
      : Math.max(LEFT, Math.min(at(ruler.current) + 18, at(ruler.target) - 18) - nowWidth);
    write(now, nowLeft, foot - 82, nowFont, ink);
    const tip = at(ruler.current);
    context.beginPath();
    context.moveTo(tip - 20, foot - 68);
    context.lineTo(tip + 20, foot - 68);
    context.lineTo(tip, foot - 40);
    context.fill();
  }
  rect(X, foot, W, 6, DARK);

  // Label, a muted note, dotted leaders, and the number in Anton.
  y = foot + 20;
  for (const row of rows) {
    const baseline = y + 52;
    const labelFont = `600 38px ${sans}`;
    const noteFont = `400 32px ${sans}`;
    const valueFont = `400 60px ${display}`;
    write(row.label, LEFT, baseline, labelFont, DARK);
    let end = LEFT + widthOf(row.label, labelFont);
    if (row.note) {
      write(row.note, end + 14, baseline, noteFont, MUTED);
      end += 14 + widthOf(row.note, noteFont);
    }
    write(row.value, RIGHT, baseline + 8, valueFont, DARK, 'right');
    const stop = RIGHT - widthOf(row.value, valueFont) - 20;
    for (let dot = end + 20; dot < stop; dot += 16) rect(dot, baseline - 10, 4, 4, '#a5a29a');
    y += ROW_H;
  }
  y = foot + rowsH;

  if (bunks) {
    rect(X, y, W, 4, DARK);
    write('My bunks', LEFT, y + 68, `700 42px ${sans}`, DARK);
    write(bunks.summary, RIGHT, y + 68, `500 34px ${sans}`, MUTED, 'right');
    y += 104;
    const longest = Math.max(...bunks.days.map((day) => day.share), 1);
    const barLeft = LEFT + 100;
    const barWidth = INNER - 100 - 110;
    for (const day of bunks.days) {
      const font = `${day.worst ? 700 : 400} 34px ${sans}`;
      write(day.label, LEFT, y + 36, font, day.worst ? DARK : MUTED);
      rect(barLeft, y + 8, barWidth, 34, TILE);
      rect(barLeft, y + 8, (day.share / longest) * barWidth, 34, day.worst ? AMBER : DARK);
      write(`${day.share}%`, RIGHT, y + 36, font, DARK, 'right');
      y += DAY_H;
    }
    y += 20;
    for (const fact of bunks.facts) {
      const labelFont = `400 34px ${sans}`;
      const valueFont = `600 34px ${sans}`;
      const suffix = fact.count === undefined ? '' : `, ${fact.count}`;
      const room = INNER - widthOf(fact.label, labelFont) - 40;
      let value = fact.value;
      while (value.length > 1 && widthOf(`${value}…${suffix}`, valueFont) > room && widthOf(`${fact.value}${suffix}`, valueFont) > room) value = value.slice(0, -1);
      write(fact.label, LEFT, y + 38, labelFont, MUTED);
      write(`${value === fact.value ? value : `${value.trimEnd()}…`}${suffix}`, RIGHT, y + 38, valueFont, DARK, 'right');
      y += FACT_H;
    }
    y += 24;
  }

  // The tear line and the stamp.
  for (let dash = X + EDGE; dash < X + W - EDGE; dash += 24) rect(dash, y, Math.min(14, X + W - EDGE - dash), 3, DARK);
  write(stamp, LEFT, y + 51, `400 30px ${sans}`, MUTED);

  write('dontbunk', X, canvas.height - 38, `400 64px ${display}`, DARK);
  write('dontbunk.vercel.app', X + W + 16, canvas.height - 42, `500 34px ${sans}`, DARK, 'right');
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

/** Opens the phone's share sheet with the picture, or saves it where there isn't one. */
export async function shareCard(card: ShareCard): Promise<'shared' | 'saved' | 'failed'> {
  try {
    const blob = await drawShareCard(card);
    if (!blob) return 'failed';
    const file = new File([blob], 'dontbunk.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return 'shared';
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return 'saved';
  } catch (error) {
    // Closing the share sheet isn't a failure.
    return error instanceof DOMException && error.name === 'AbortError' ? 'shared' : 'failed';
  }
}
