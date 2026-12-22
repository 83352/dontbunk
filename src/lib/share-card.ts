/** What the shared picture says. Nothing in it names the student. */
export type ShareCard = { title: string; tier: string; number: string; line: string; fill: string; ink: string };

const WIDTH = 1080;
const HEIGHT = 1080;

/** The card as a square PNG, in the page's own fonts and the tier's colours. */
export async function drawShareCard({ title, tier, number, line, fill, ink }: ShareCard): Promise<Blob | null> {
  const styles = getComputedStyle(document.body);
  const display = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || styles.fontFamily;
  const sans = styles.fontFamily;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) return null;
  await document.fonts.ready;

  const DARK = '#141414';
  context.fillStyle = '#f4f1e8';
  context.fillRect(0, 0, WIDTH, HEIGHT);
  // The card: hard shadow, edge, tier fill.
  const [x, y, w, h] = [70, 90, 924, 760];
  context.fillStyle = DARK;
  context.fillRect(x + 16, y + 16, w, h);
  context.fillRect(x, y, w, h);
  context.fillStyle = fill;
  context.fillRect(x + 8, y + 8, w - 16, h - 16);
  context.fillStyle = DARK;
  context.fillRect(x, y + 104, w, 6);

  context.fillStyle = ink;
  context.textBaseline = 'alphabetic';
  context.font = `600 40px ${sans}`;
  context.fillText(title, x + 48, y + 72);
  context.font = `700 42px ${sans}`;
  context.textAlign = 'right';
  context.fillText(tier, x + w - 48, y + 72);
  context.textAlign = 'left';

  let size = 440;
  do {
    context.font = `400 ${size}px ${display}`;
    size -= 10;
  } while (context.measureText(number).width > w - 96 && size > 120);
  context.fillText(number, x + 44, y + 540);

  context.font = `700 50px ${sans}`;
  let row = '';
  let baseline = y + 632;
  for (const word of line.split(' ')) {
    if (row && context.measureText(`${row} ${word}`).width > w - 96) {
      context.fillText(row, x + 48, baseline);
      baseline += 62;
      row = word;
    } else row = row ? `${row} ${word}` : word;
  }
  context.fillText(row, x + 48, baseline);

  context.fillStyle = DARK;
  context.font = `400 72px ${display}`;
  context.fillText('dontbunk', x, 990);
  context.font = `500 34px ${sans}`;
  context.textAlign = 'right';
  context.fillText('dontbunk.vercel.app', x + w, 984);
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
