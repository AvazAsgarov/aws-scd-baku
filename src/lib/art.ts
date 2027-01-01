// What the pictures for visitors share (lib/cards.ts and lib/poster.ts): fonts, logos, the skyline and text helpers.
// Loaded with them, never with the page.
import { FONT } from './raster';
import { BOX } from './skyline.js';

export type Ctx = CanvasRenderingContext2D;
export const INK = '#131416', HOT = '#fb8a1c';
export const SIZES = { post: [1080, 1350], story: [1080, 1920] } as const;

export const CAL = 'M5.5 4.5h13a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3zM2.5 10h19M7.5 2v5M16.5 2v5M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.7h.01M12 17.7h.01';
export const PIN = 'M12 22.5C9 18 4.5 14.5 4.5 9.3a7.5 7.5 0 0 1 15 0C19.5 14.5 15 18 12 22.5zM14.7 9.3a2.7 2.7 0 1 1-5.4 0a2.7 2.7 0 1 1 5.4 0z';
export function icon(c: Ctx, d: string, x: number, y: number, k: number, color: string) {
  c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = color; c.lineWidth = 2.1; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); c.restore();
}

const font = (c: Ctx, size: number, weight: number) => { c.font = `${weight} ${size}px ${FONT}`; };
export const wide = (c: Ctx, text: string, size: number, weight: number) => { font(c, size, weight); return c.measureText(text).width; };
/** The size at which the text is `w` wide, at most `max` */
export const fit = (c: Ctx, text: string, w: number, max: number, weight = 800) => Math.min(max, (w * 100) / (wide(c, text, 100, weight) || 1));
export function put(c: Ctx, text: string, x: number, y: number, size: number, weight: number, color: string, align: CanvasTextAlign = 'left') {
  font(c, size, weight); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(text, x, y);
}
/** Letter spacing, where the browser has it (Safari from 26) */
export const space = (c: Ctx, px: number) => { if ('letterSpacing' in c) c.letterSpacing = `${px}px`; };

async function image(src: string) { const i = new Image(); i.src = src; await i.decode(); return i; }
/** Draws a picture once at its final size, so that using it again costs nothing */
function keep(img: HTMLImageElement, w: number) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round((w * img.height) / img.width);
  cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
  return cv;
}
export type Logos = { white: HTMLCanvasElement[]; ink: HTMLCanvasElement[] };
const set = (tone: string) => Promise.all([`/logo/oyu-${tone}.webp`, '/logo/inkubasiya.webp', `/logo/aws-sbg-${tone}.svg`].map(async (src, i) => keep(await image(src), i < 2 ? 200 : 420)));

/** Runs something once. After a failure the next call tries again */
function once<V>(make: () => Promise<V>) { let p: Promise<V> | undefined; return () => (p ??= make().catch((e) => { p = undefined; throw e; })); }
export const logos = once<Logos>(async () => { const [white, ink] = await Promise.all([set('white'), set('ink')]); return { white, ink }; });
/** The font files for the letters in `text` */
export const fonts = (text: string) => Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`, text || 'A')));

const lines = once(async () => { const r = await fetch('/baki.svg'); if (!r.ok) throw new Error('no skyline'); return r.text(); });
const skylines = new Map<string, Promise<HTMLCanvasElement>>();
/** The skyline of the hero in other colours. bg covers what stands behind a building */
export function skyline(ink: string, hot: string, bg: string) {
  const key = ink + hot + bg, known = skylines.get(key);
  if (known) return known;
  const made = lines().then(async (svg) => {
    const color: Record<string, string> = { '#c9cace': ink, '#fb8a1c': hot, '#131416': bg };
    return keep(await image(`data:image/svg+xml,${encodeURIComponent(svg.replace(/#[0-9a-f]{6}/g, (c) => color[c] ?? c))}`), 1100);
  });
  skylines.set(key, made);
  made.catch(() => skylines.delete(key));
  return made;
}
/** Puts it between x0 and x1, standing on y */
export function city(c: Ctx, art: HTMLCanvasElement, x0: number, x1: number, y: number) {
  const k = (x1 - x0) / 893;
  c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, 4000); c.clip();
  c.drawImage(art, x0, y - (640 - BOX.y) * k, BOX.w * k, BOX.h * k);
  c.restore();
}

/** Date and place come from the page, so that the files with all its words are not loaded again */
export const facts = () => document.getElementById('card')!.dataset as unknown as { day: string; host: string };
