import { describe, expect, it } from 'vitest';
import { applyTabIcon, type IconLink } from './tab-icon';

function link(href: string): IconLink & { attrs: Record<string, string> } {
  const attrs: Record<string, string> = { href };
  return {
    attrs,
    getAttribute: (name) => attrs[name] ?? null,
    setAttribute: (name, value) => {
      attrs[name] = value;
    },
  };
}

const svg = () => link('/icon.svg?icon.3ro8ez-mpleoa.svg');
const ico = () => link('/favicon.ico?favicon.3595_lc422cm6.ico');

describe('applyTabIcon', () => {
  it('points the links at the day files by day', () => {
    const links = [svg(), ico()];
    expect(applyTabIcon(links, true)).toBe(true);
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon-day.svg', '/favicon-day.ico']);
  });

  it('puts the original links back, hashes and all, at night', () => {
    const links = [svg(), ico()];
    applyTabIcon(links, true);
    expect(applyTabIcon(links, false)).toBe(true);
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon.svg?icon.3ro8ez-mpleoa.svg', '/favicon.ico?favicon.3595_lc422cm6.ico']);
  });

  it('changes nothing when the links are already right', () => {
    const links = [svg(), ico()];
    expect(applyTabIcon(links, false)).toBe(false);
    applyTabIcon(links, true);
    expect(applyTabIcon(links, true)).toBe(false);
  });

  it('takes a link that React re-rendered with its original href back to the day file', () => {
    const [l] = [svg()];
    applyTabIcon([l], true);
    l.attrs.href = '/icon.svg?icon.newhash.svg';
    expect(applyTabIcon([l], true)).toBe(true);
    expect(l.attrs.href).toBe('/icon-day.svg');
    applyTabIcon([l], false);
    expect(l.attrs.href).toBe('/icon.svg?icon.newhash.svg');
  });

  it('never touches the manifest or other links, even in season', () => {
    const others = [link('/manifest.webmanifest'), link('/other.svg')];
    const before = others.map((l) => ({ ...l.attrs }));
    expect(applyTabIcon(others, true, 'christmas')).toBe(false);
    expect(others.map((l) => l.attrs)).toEqual(before);
  });

  it('skips a link with no href', () => {
    const empty = link('');
    expect(applyTabIcon([empty], true)).toBe(false);
  });

  it('puts the season\'s hat on the tab icons, by day and by night', () => {
    const links = [svg(), ico()];
    applyTabIcon(links, false, 'christmas');
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon-xmas.svg', '/favicon-xmas.ico']);
    applyTabIcon(links, true, 'christmas');
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon-day-xmas.svg', '/favicon-day-xmas.ico']);
    applyTabIcon(links, true, 'newyear');
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon-day-ny.svg', '/favicon-day-ny.ico']);
    applyTabIcon(links, false, 'newyear');
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon-ny.svg', '/favicon-ny.ico']);
  });

  it('takes the hat off when the season ends or the decorations are switched off', () => {
    const links = [svg(), ico()];
    applyTabIcon(links, false, 'christmas');
    expect(applyTabIcon(links, false, null)).toBe(true);
    expect(links.map((l) => l.attrs.href)).toEqual(['/icon.svg?icon.3ro8ez-mpleoa.svg', '/favicon.ico?favicon.3595_lc422cm6.ico']);
  });

  it('puts the hat on the home-screen icon in season, and never its day twin', () => {
    const apple = link('/apple-icon.png?apple-icon.20bi0p1u0uulv.png');
    expect(applyTabIcon([apple], true, null)).toBe(false);
    applyTabIcon([apple], true, 'christmas');
    expect(apple.attrs.href).toBe('/apple-icon-xmas.png');
    applyTabIcon([apple], false, 'newyear');
    expect(apple.attrs.href).toBe('/apple-icon-ny.png');
    applyTabIcon([apple], true, null);
    expect(apple.attrs.href).toBe('/apple-icon.png?apple-icon.20bi0p1u0uulv.png');
  });
});
