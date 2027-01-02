import { BOX, TOWERS } from './skyline.js';

// The Flame Towers as a screen of dots: fire, sparks and the national flag.
// All numbers are in the units of lib/skyline.js, so the same drawing works at any size.
export type View = { x: number; y: number; w: number; h: number };
/** What each canvas shows, and the part of the hero drawing that reacts to a click */
export const VIEWS: Record<'city' | 'close', View> = { city: { x: 400, y: 306, w: 280, h: 380 }, close: { x: 440, y: 376, w: 200, h: 183 } };
export const TOUCH: View = { x: 440, y: 396, w: 200, h: 166 };
const pct = (v: number, all: number) => `${(v / all) * 100}%`;
/** CSS that puts a view on the skyline picture, or over its whole box */
export const place = (v: View, city = true) => city
  ? `left:${pct(v.x - BOX.x, BOX.w)};top:${pct(v.y - BOX.y, BOX.h)};width:${pct(v.w, BOX.w)};height:${pct(v.h, BOX.h)}`
  : 'inset:0;width:100%;height:100%';
export type Look = {
  /** ms, moves the flames */
  t: number;
  /** How far up the fire has climbed, 0..1 */
  level: number;
  /** The flag slides in from the left, later out the same way, 0..1 each */
  flagIn: number;
  flagOut: number;
  /** Opacity of the whole show. The line drawing underneath shows through as it goes to 0 */
  fade: number;
  sparks: boolean;
};
type Dot = { x: number; y: number; up: number };

const BASE = 560, LEFT = 446, SPAN = 188;
const INK = '#131416', LINE = '#c9cace', DIM = '#3d4148';
const FIRE = ['#f04e00', '#fb8a1c', '#ffd27a'], FLAG = ['#509e2f', '#ef3340', '#00b5e2'], WHITE = '#ffffff';
const TIPS = [[464, 401.5], [620, 429], [558.6, 456]];
// Roofs in front of the towers in the hero. The light has to stay behind them
const ROOFS = 'M0 0H1000V554H631V561.5H604.5V568.5H597.5V578.5H570.5V569H560V558H543.5V554H515.5V558.5H498.5V554.5H484V549H445V546.5H0z';

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
const wave = Math.sin;

/** White crescent and star in the red band of the tallest tower */
const emblem = (x: number, y: number) =>
  (Math.hypot(x - 476, y - 481) < 11 && Math.hypot(x - 480.4, y - 481) > 8.6) || Math.hypot(x - 485.2, y - 481) < 3.2;

export function flames(c: CanvasRenderingContext2D, city: boolean) {
  const shapes = TOWERS.map((d) => new Path2D(d + 'z')), lines = TOWERS.map((d) => new Path2D(d)), roofs = new Path2D(ROOFS);
  const CELL = city ? 3 : 2.5; // the large drawing has room for finer dots
  c.setTransform(1, 0, 0, 1, 0, 0);
  const dots = shapes.map((shape, n) => {
    // the corners of the curves are around the shape, so only the dots between them have to be tried
    const at = TOWERS[n].match(/[\d.]+/g)!.map(Number).filter((_: number, i: number) => i % 2 === 0), from = Math.min(...at), to = Math.max(...at);
    const list: Dot[] = [];
    for (let y = BASE + 15; y > 396; y -= CELL) for (let x = LEFT; x < LEFT + SPAN; x += CELL)
      if (x > from && x < to && c.isPointInPath(shape, x, y)) list.push({ x, y, up: (BASE - y) / (BASE - TIPS[n][1]) });
    return list;
  });

  return (view: View, look: Look) => {
    const { t, level, fade } = look, k = c.canvas.width / view.w;
    const from = LEFT - 40 + look.flagOut * (SPAN + 80), to = LEFT - 40 + look.flagIn * (SPAN + 80);
    const flag = look.flagIn > 0 && look.flagOut < 1;
    const isFlag = (x: number, y: number) => { if (!flag) return false; const at = x + wave(y * 0.06) * 9; return at < to && at > from; };
    const paint = (color: string, path: Path2D) => { c.fillStyle = color; c.fill(path); };

    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    if (fade <= 0) return;
    c.setTransform(k, 0, 0, k, -view.x * k, -view.y * k); c.globalAlpha = fade;
    c.save(); if (city) c.clip(roofs);
    for (const n of [2, 0, 1]) { // the small tower stands behind the other two
      const heap = new Map<string, Path2D>();
      for (const { x, y, up } of dots[n]) {
        let color: string, size: number;
        if (isFlag(x, y)) {
          const cloth = wave(x * 0.075 - t * 0.0042 + up * 1.5);
          const band = up + cloth * 0.022;
          color = n === 0 && emblem(x, y) ? WHITE : FLAG[band > 0.655 ? 2 : band > 0.33 ? 1 : 0];
          size = 0.44 + cloth * 0.05;
        } else {
          const lick = wave(x * 0.26 + n * 2 + wave(t * 0.0021 + y * 0.05) * 1.6) + wave(y * 0.13 + t * 0.0085 + n) + 0.7 * wave(y * 0.31 + x * 0.17 + t * 0.013);
          const heat = level * 1.1 - Math.max(0, up) * 0.82 + lick * 0.13 - (1 - level) * 0.35;
          color = heat > 0.93 ? FIRE[2] : heat > 0.48 ? FIRE[1] : heat > 0.1 ? FIRE[0] : DIM;
          size = heat > 0.1 ? 0.2 + 0.27 * clamp(heat) : 0.15;
        }
        let path = heap.get(color);
        if (!path) heap.set(color, (path = new Path2D()));
        path.moveTo(x + size * CELL, y); path.arc(x, y, size * CELL, 0, 7);
      }
      paint(INK, shapes[n]);
      c.save(); c.clip(shapes[n]); heap.forEach((path, color) => paint(color, path)); c.restore();
      c.strokeStyle = LINE; c.lineWidth = city ? 1.7 : 2.4 / (k / Math.min(devicePixelRatio || 1, 2)); c.lineJoin = c.lineCap = 'round'; c.stroke(lines[n]);
    }
    c.restore();

    if (look.sparks) TIPS.forEach(([x, y], n) => {
      for (let i = 0; i < 16; i++) {
        const age = (t / 2600 + i * 0.618) % 1, side = wave(i * 12.9 + n * 5), colours = isFlag(x, y) ? FLAG : FIRE;
        const px = x + side * (5 + age * 30) + wave(t * 0.002 + i) * 5 * age, py = y + 12 - age * (55 + 40 * wave(i * 7.3) ** 2);
        c.globalAlpha = fade * level * clamp(age * 6); c.fillStyle = colours[i % 3];
        c.beginPath(); c.arc(px, py, (city ? 2.3 : 1.35) * (1 - age), 0, 7); c.fill();
      }
    });

    // the bay picks up the colours, as short lines like the rest of the water
    if (city) { c.lineWidth = 1.7; c.lineCap = 'round'; for (let row = 0; row < 6; row++) TIPS.forEach(([x], n) => {
      const mid = x + (n === 0 ? 20 : n === 1 ? -22 : -12), half = (22 - row * 2.4) * (0.75 + 0.25 * wave(t * 0.004 + row * 1.9 + n));
      c.globalAlpha = fade * level * (0.95 - row * 0.12);
      c.strokeStyle = isFlag(mid, 500) ? FLAG[row >> 1] : FIRE[(row + n) % 2];
      const y = 653.5 + row * 5, off = wave(row * 2.4 + n) * 7;
      c.beginPath(); c.moveTo(mid + off - half, y); c.lineTo(mid + off + half, y); c.stroke();
    }); }
    c.globalAlpha = 1;
  };
}
