'use client';

import { useEffect, useRef } from 'react';

type Flake = { x: number; y: number; r: number; speed: number; sway: number; phase: number; layer: number; angle: number; spin: number; tint: number };

/** Far, middle and near: smaller, slower and fainter the further off, and the wind moves the near ones most. */
const LAYERS = [
  { share: 0.5, r: [0.7, 1.3], speed: [10, 18], alpha: 0.4, wind: 0.45 },
  { share: 0.35, r: [1.4, 2.2], speed: [22, 34], alpha: 0.65, wind: 0.75 },
  { share: 0.15, r: [2.4, 3.4], speed: [40, 58], alpha: 0.85, wind: 1 },
] as const;

const between = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low);

/**
 * Snow behind the page: a fixed canvas under the cards, so it falls on the ground and never over a number.
 * Battery first: at most 60 frames a second, a capped pixel ratio, fewer flakes on a small screen,
 * paused while the tab is hidden, and not started at all under reduced motion.
 */
export function Snow({ confetti = false }: { confetti?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let colour = '#fff';
    let tints: string[] = [];
    let frame = 0;
    let last = 0;
    let clock = 0;

    const readColour = () => {
      const style = getComputedStyle(canvas);
      colour = style.getPropertyValue('--xmas-flake').trim() || '#fff';
      tints = style.getPropertyValue('--ny-confetti').split(',').map((tint) => tint.trim()).filter(Boolean);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Confetti is sparser and slower than snow: a few pieces still in the air after the party.
      const count = Math.round(Math.min(130, Math.max(28, (width * height) / 9000)) * (confetti ? 0.3 : 1));
      flakes = [];
      LAYERS.forEach((layer, index) => {
        for (let n = 0; n < Math.round(count * layer.share); n++) {
          flakes.push({ x: Math.random() * width, y: Math.random() * height, r: between(layer.r), speed: between(layer.speed) * (confetti ? 0.6 : 1), sway: 6 + Math.random() * 14, phase: Math.random() * Math.PI * 2, layer: index, angle: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 5, tint: Math.floor(Math.random() * 8) });
        }
      });
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const step = last ? Math.min((now - last) / 1000, 0.05) : 0;
      if (last && now - last < 15) return;
      last = now;
      clock += step;
      // Gusts: two slow waves, so the wind rises, turns and settles rather than blowing one way.
      const wind = Math.sin(clock * 0.11) * 16 + Math.sin(clock * 0.37 + 1) * 7;
      context.clearRect(0, 0, width, height);
      context.fillStyle = colour;
      if (confetti) {
        for (const piece of flakes) {
          const layer = LAYERS[piece.layer];
          piece.y += piece.speed * step;
          piece.x += wind * layer.wind * 0.5 * step;
          piece.angle += piece.spin * step;
          if (piece.y - 6 > height) { piece.y = -6; piece.x = Math.random() * width; }
          if (piece.x < -20) piece.x += width + 40;
          else if (piece.x > width + 20) piece.x -= width + 40;
          const size = piece.r * 2.2;
          context.globalAlpha = layer.alpha + 0.1;
          context.fillStyle = tints.length ? tints[piece.tint % tints.length] : colour;
          context.save();
          context.translate(piece.x + Math.sin(clock * 0.9 + piece.phase) * piece.sway * 0.25, piece.y);
          context.rotate(piece.angle);
          // A paper strip turning over: its width swings with the spin.
          context.fillRect(-size / 2, -size * 0.22 * Math.abs(Math.cos(piece.angle * 1.7)) - 0.5, size, size * 0.44 * Math.abs(Math.cos(piece.angle * 1.7)) + 1);
          context.restore();
        }
        context.globalAlpha = 1;
        return;
      }
      for (let layerIndex = 0; layerIndex < LAYERS.length; layerIndex++) {
        const layer = LAYERS[layerIndex];
        context.globalAlpha = layer.alpha;
        context.beginPath();
        for (const flake of flakes) {
          if (flake.layer !== layerIndex) continue;
          flake.y += flake.speed * step;
          flake.x += wind * layer.wind * step;
          if (flake.y - flake.r > height) { flake.y = -flake.r; flake.x = Math.random() * width; }
          if (flake.x < -20) flake.x += width + 40;
          else if (flake.x > width + 20) flake.x -= width + 40;
          const x = flake.x + Math.sin(clock * 0.9 + flake.phase) * flake.sway * 0.25;
          context.moveTo(x + flake.r, flake.y);
          context.arc(x, flake.y, flake.r, 0, Math.PI * 2);
        }
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const start = () => { if (!frame) { last = 0; frame = requestAnimationFrame(draw); } };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const onVisibility = () => (document.hidden ? stop() : start());

    readColour();
    resize();
    start();
    // The flakes change colour with light and dark.
    const schemeWatch = new MutationObserver(readColour);
    schemeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scheme'] });
    const systemScheme = window.matchMedia('(prefers-color-scheme: dark)');
    systemScheme.addEventListener('change', readColour);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      schemeWatch.disconnect();
      systemScheme.removeEventListener('change', readColour);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [confetti]);

  return <canvas ref={canvasRef} className="xmas-snow" aria-hidden="true" />;
}
