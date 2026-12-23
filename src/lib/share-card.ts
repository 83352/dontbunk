/** The site's address as the picture prints it, and as the message beside it links it. */
const LINK = 'dontbunk.vercel.app';

/** What the shared picture says: the answer, four numbers, then where the bunks went. */
export type ShareCard = {
  /** What the big number is, after "Teja's" or "My": "bunk budget". */
  subject: string;
  tier: string;
  number: string;
  line: string;
  /** The percentage now against the target; `from` is where the ruler starts. */
  ruler: { from: number; current: number | null; target: number };
  metrics: { label: string; value: string }[];
  bunks: {
    summary: string;
    days: { label: string; share: number; worst: boolean }[];
    topSubject: string | null;
  } | null;
  /** The day CampX was read. */
  date: string;
  fill: string;
  ink: string;
};

/** "Teja's bunk budget", or "My bunk budget" without a name. */
export const shareTitle = (name: string, subject: string) => `${name.trim() ? `${name.trim()}\u2019s` : 'My'} ${subject}`;

const WIDTH = 1080;
/** The card inside the picture, and the padding inside the card. */
const X = 60;
const Y = 60;
const W = WIDTH - 2 * X - 16;
const PAD = 56;
const LEFT = X + PAD;
const RIGHT = X + W - PAD;
const INNER = RIGHT - LEFT;
const EDGE = 8;

// The picture is always the light card, whichever theme the page is in (tokens.css's light values).
const DARK = '#111111';
const GROUND = '#f4f1e8';
const PANEL = '#fffef9';
const MUTED = '#55555a';
const AMBER = '#b56d00';
const LIME = '#b7f14a';

const TITLE_H = 116;
const RULER_H = 150;
const METRIC_H = 156;
const BAR_H = 170;
const FOOT_H = 140;

/** The card as a tall PNG, in the page's own fonts and the tier's colours. It's as long as what it has to say. */
export async function drawShareCard({ subject, tier, number, line, ruler, metrics, bunks, date, fill, ink }: ShareCard, name: string): Promise<Blob | null> {
  const sans = getComputedStyle(document.body).fontFamily;
  const display = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || sans;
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
  /** The text cut to fit, with an ellipsis. */
  const cut = (text: string, font: string, room: number) => {
    if (widthOf(text, font) <= room) return text;
    let kept = text;
    while (kept.length > 1 && widthOf(`${kept}\u2026`, font) > room) kept = kept.slice(0, -1);
    return `${kept.trimEnd()}\u2026`;
  };

  // Measured first: the canvas has to know its height before anything is drawn (resizing clears it).
  let size = 360;
  while (widthOf(number, `400 ${size}px ${display}`) > INNER && size > 120) size -= 10;
  const numberH = Math.ceil(context.measureText(number).actualBoundingBoxAscent);
  const bandH = TITLE_H + 52 + numberH + 84 + RULER_H;
  const metricsH = 36 + Math.ceil(metrics.length / 2) * METRIC_H + 12;
  const bunksH = bunks ? 118 + 48 + BAR_H + 56 + (bunks.topSubject ? 70 : 0) + 36 : 0;
  const h = bandH + metricsH + bunksH + FOOT_H;
  canvas.width = WIDTH;
  canvas.height = Y + h + 16 + Y;
  context.textBaseline = 'alphabetic';

  // The card: hard shadow, edge, panel, and the tier's colour on top.
  rect(0, 0, WIDTH, canvas.height, GROUND);
  rect(X + 16, Y + 16, W, h, DARK);
  rect(X, Y, W, h, DARK);
  rect(X + EDGE, Y + EDGE, W - 2 * EDGE, h - 2 * EDGE, PANEL);
  rect(X + EDGE, Y + EDGE, W - 2 * EDGE, bandH - EDGE, fill);
  rect(X, Y + TITLE_H, W, 6, DARK);
  const tierFont = `800 44px ${sans}`;
  write(tier, RIGHT, Y + 78, tierFont, ink, 'right');
  // A long name first gets smaller type, then loses its own end, never the words after it.
  const room = INNER - widthOf(tier, tierFont) - 40;
  let title = shareTitle(name, subject);
  let titleSize = 46;
  while (titleSize > 36 && widthOf(title, `700 ${titleSize}px ${sans}`) > room) titleSize -= 2;
  const titleFont = `700 ${titleSize}px ${sans}`;
  for (let kept = name.trim(); kept.length > 1 && widthOf(title, titleFont) > room;) {
    kept = kept.slice(0, -1).trimEnd();
    title = shareTitle(`${kept}\u2026`, subject);
  }
  write(title, LEFT, Y + 78, titleFont, ink);

  let y = Y + TITLE_H + 52 + numberH;
  write(number, LEFT - 4, y, `400 ${size}px ${display}`, ink);
  write(line, LEFT, y + 72, `700 48px ${sans}`, ink);

  // The ruler along the foot of the colour, a tick every ten. Its labels sit on the outer sides of their marks, as on the page.
  const foot = Y + bandH;
  const at = (percentage: number) => LEFT + ((Math.min(100, Math.max(ruler.from, percentage)) - ruler.from) / (100 - ruler.from)) * INNER;
  context.globalAlpha = 0.5;
  for (let tick = ruler.from; tick <= 100; tick += 10) rect(at(tick) - 2, foot - 24, 4, 24, ink);
  context.globalAlpha = 1;
  const above = ruler.current === null || ruler.current >= ruler.target;
  rect(at(ruler.target) - 3, foot - 92, 6, 92, ink);
  write(`${ruler.target}% needed`, at(ruler.target) + (above ? -18 : 18), foot - 56, `400 34px ${sans}`, ink, above ? 'right' : 'left');
  if (ruler.current !== null) {
    const now = `${ruler.current.toFixed(2)}% now`;
    const nowFont = `700 38px ${sans}`;
    const nowWidth = widthOf(now, nowFont);
    const nowLeft = above
      ? Math.min(Math.max(at(ruler.target) + 18, at(ruler.current) - 18), RIGHT - nowWidth)
      : Math.max(LEFT, Math.min(at(ruler.current) + 18, at(ruler.target) - 18) - nowWidth);
    write(now, nowLeft, foot - 78, nowFont, ink);
    const tip = at(ruler.current);
    context.beginPath();
    context.moveTo(tip - 20, foot - 62);
    context.lineTo(tip + 20, foot - 62);
    context.lineTo(tip, foot - 34);
    context.fill();
  }
  rect(X, foot, W, 6, DARK);

  // The numbers two by two, each over its name.
  metrics.forEach((metric, index) => {
    const x = LEFT + (index % 2) * (INNER / 2 + 16);
    const top = foot + 36 + Math.floor(index / 2) * METRIC_H;
    write(metric.value, x, top + 74, `400 76px ${display}`, DARK);
    write(metric.label, x, top + 118, `400 34px ${sans}`, MUTED);
  });
  y = foot + metricsH;

  if (bunks) {
    rect(LEFT, y, INNER, 3, DARK);
    write('My bunks', LEFT, y + 76, `700 42px ${sans}`, DARK);
    write(bunks.summary, RIGHT, y + 76, `400 34px ${sans}`, MUTED, 'right');
    // One column a weekday, as tall as the share of it missed.
    const base = y + 118 + 48 + BAR_H;
    const longest = Math.max(...bunks.days.map((day) => day.share), 1);
    const gap = 28;
    const column = (INNER - gap * (bunks.days.length - 1)) / bunks.days.length;
    bunks.days.forEach((day, index) => {
      const x = LEFT + index * (column + gap);
      const tall = Math.max(4, (day.share / longest) * BAR_H);
      rect(x, base - tall, column, tall, day.worst ? AMBER : DARK);
      write(`${day.share}%`, x + column / 2, base - tall - 16, `${day.worst ? 700 : 400} 34px ${sans}`, DARK, 'center');
      write(day.label, x + column / 2, base + 44, `${day.worst ? 700 : 400} 34px ${sans}`, day.worst ? DARK : MUTED, 'center');
    });
    if (bunks.topSubject) {
      const label = 'Bunked most';
      const labelFont = `400 34px ${sans}`;
      const valueFont = `700 34px ${sans}`;
      const start = LEFT + widthOf(label, labelFont) + 18;
      write(label, LEFT, base + 56 + 62, labelFont, MUTED);
      write(cut(bunks.topSubject, valueFont, RIGHT - start), start, base + 56 + 62, valueFont, DARK);
    }
  }

  // The foot: whose picture this is, and where to get your own.
  const strip = Y + h - FOOT_H;
  rect(X, strip, W, FOOT_H, DARK);
  const mark = `400 68px ${display}`;
  write('dont', LEFT, strip + 94, mark, GROUND);
  write('bunk', LEFT + widthOf('dont', mark), strip + 94, mark, LIME);
  write(LINK, RIGHT, strip + 68, `700 42px ${sans}`, GROUND, 'right');
  write(date, RIGHT, strip + 110, `400 28px ${sans}`, '#bdb9ae', 'right');
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

/** Opens the phone's share sheet with the picture and a tappable link, or saves the picture where there isn't one. */
export async function sharePicture(blob: Blob): Promise<'shared' | 'saved' | 'failed'> {
  try {
    const file = new File([blob], 'dontbunk.png', { type: 'image/png' });
    const withLink = { files: [file], text: `Can you bunk? https://${LINK}` };
    const share = [withLink, { files: [file] }].find((data) => navigator.canShare?.(data));
    if (share) {
      await navigator.share(share);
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
