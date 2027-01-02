// The countdown: see components/Countdown.astro. Every number is worked out from the time of day at each tick, so
// the clock cannot drift. It runs only while it is on the screen.
import { daysLeft, midnight } from '@/data/event';
import { FONT, send, setFont } from '@/lib/raster';
import { heroDays } from './days';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#131416', GROUND = '#fb8a1c';
/** ms: how long a push runs from the end of the line to today, and how long one number is in the air */
const PUSH = 640, HOP = 230;

const root = document.querySelector<HTMLElement>('.count')!, section = root.parentElement!;
const { target } = root.dataset as { target: string }, month = 'month' in root.dataset;
const words = JSON.parse(root.dataset.words!) as Record<'one' | 'many' | 'end' | 'now' | 'nowNote' | 'over' | 'overNote', string>;
const part = (name: string) => root.querySelector<HTMLElement>(`[data-c=${name}]`)!;
const cv = root.querySelector('canvas')!, c = cv.getContext('2d')!;

/** The ride to April was asked for before the pictures were there */
let wanted = false;
let days = NaN, W = 0, H = 0, pad = 0, raf = 0, timer = 0, visible = false, met = calm;
/** Where the viewer stands: 0 is today, `days` is the event */
let at = 0;
let trip: { t: number; ms: number; way: (p: number) => number } | null = null;
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

// A hundred numbers a frame are too much work for a phone, so each digit is drawn once in three sizes and two looks,
// and the line is put together from these pictures. They are made one at a time while the browser has nothing to do.
type Sheet = { size: number; cell: number; pic: HTMLCanvasElement };
let sheets: Sheet[] = [], tail: HTMLCanvasElement | null = null, ready = false;
let big = 0, front = 0, left = 0, wide = 0, rise = 0, gaps: number[] = [];
const ROOM = 0.08, TALL = 0.76 + 2 * ROOM; // of the size: the edge around a digit, and the height of its picture
/** Share of the front size, width of the outline and its colour: further away it is thinner and closer to the orange */
const SIZES: [number, number, string][] = [[0.6, 0.03, INK], [0.24, 0.042, '#33200e'], [0.11, 0.06, '#57300b']];
/** Holes of the digits, as x, y and radii. They are closed, so that no number looks through the one before it */
const HOLES: Record<string, number[][]> = { 0: [[0.5, 0.35, 0.2, 0.26]], 4: [[0.42, 0.33, 0.16, 0.14]], 6: [[0.5, 0.24, 0.18, 0.15]], 8: [[0.5, 0.53, 0.16, 0.12], [0.5, 0.2, 0.18, 0.14]], 9: [[0.5, 0.47, 0.18, 0.15]] };
const write = (on: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, line = '', thick = 0) => {
  on.save();
  // one font of 100px for every size, see write() in lib/raster.ts
  on.translate(x, y); on.scale(px / 100, px / 100); setFont(on, 800); on.lineJoin = 'round';
  on.fillStyle = on.strokeStyle = GROUND;
  let pen = 0;
  if (+text) for (const d of text) {
    for (const [a, b, w, h] of HOLES[d] ?? []) { on.beginPath(); on.ellipse(pen + a * gaps[+d] * 100, -b * 100, w * 100, h * 100, 0, 0, 7); on.fill(); }
    pen += gaps[+d] * 100;
  }
  // a gap of orange keeps it off what stands behind
  on.lineWidth = 9; on.strokeText(text, 0, 0);
  if (line) { on.lineWidth = 100 * thick; on.strokeStyle = line; on.strokeText(text, 0, 0); } else on.fillStyle = INK;
  on.fillText(text, 0, 0);
  on.restore();
};

/** All the work before the first frame, in steps */
function* prepare() {
  W = cv.clientWidth; H = cv.clientHeight; pad = parseFloat(getComputedStyle(root).paddingLeft);
  if (!W) return;
  const q = Math.min(devicePixelRatio || 1, 2), count = Math.max(0, days);
  if (cv.width !== Math.round(W * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); }
  c.setTransform(q, 0, 0, q, 0, 0);
  setFont(c, 800);
  // the browser builds the font at the first text, and the word and the digits each take their time
  const first = c.measureText(count ? String(count) : words.end);
  yield;
  gaps = Array.from({ length: 10 }, (_, d) => c.measureText(String(d)).width / 100);
  yield;
  const end = c.measureText(words.end);
  // the height of the word with the gap around it, so that the dot of an i is never cut
  wide = end.width / 100; rise = end.actualBoundingBoxAscent / 100 + 0.05; front = first.width / 100;
  // the front number takes the height, or a good part of the width; at zero the word at the end has all the room
  big = count ? Math.min(H, (W * (W < 600 ? 0.62 : 0.43)) / front) : Math.min(H / (rise + 0.25), (W - 2 * pad) / wide);
  left = pad + (first.actualBoundingBoxLeft / 100) * big;
  // until it is seen it waits at the end of the line, where the first look starts
  if (!met && count > 1) at = count - 0.6;
  yield;
  draw();
  if (!count) { ready = true; return; }
  const made: Sheet[] = [];
  for (const [part, thick, line] of SIZES) {
    const px = big * part * q, cell = Math.ceil(px * (Math.max(...gaps) + 2 * ROOM)), pic = document.createElement('canvas');
    pic.width = cell * 10; pic.height = Math.ceil(px * TALL) * 2;
    const on = pic.getContext('2d')!;
    for (let n = 0; n < 20; n++) {
      yield;
      write(on, String(n % 10), cell * (n % 10) + px * ROOM, (pic.height / 2) * (n > 9 ? 1 : 0) + px * (0.74 + ROOM), px, n > 9 ? '' : line, thick);
      send(pic);
    }
    made.push({ size: big * part, cell, pic });
  }
  if (!calm) {
    yield;
    const px = ((W - 2 * pad) / wide) * q, pic = document.createElement('canvas');
    pic.width = Math.ceil(px * (wide + 2 * ROOM)); pic.height = Math.ceil(px * (1 + 2 * ROOM));
    const on = pic.getContext('2d')!;
    write(on, words.end, px * ROOM, px * (0.76 + ROOM), px);
    send(pic); tail = pic;
  }
  sheets = made; ready = true;
  yield;
  draw();
}
const idle = (run: () => void) => { if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 400 }); else setTimeout(run, 24); };
let job: Generator | null = null;
const start = () => {
  const mine = (job = prepare());
  const step = () => { if (job !== mine) return; if (mine.next().done) { job = null; begin(); } else idle(step); };
  idle(step);
};

const draw = () => {
  const count = Math.max(0, days), phone = W < 600, room = W - 2 * pad, q = W / cv.width;
  const floor = H - big * (count ? 0.03 : 0.25), sky = H * 0.15;
  // the word grows as it comes closer, and the days end where it begins
  const rest = count - at, close = Math.max(0, 1 - rest / 3) ** 1.5;
  let space = room * (0.26 + 0.74 * close);
  if (count === 1) space = Math.min(space, room - front * big * (1 - at) - big * 0.05);
  const end = count ? Math.min(Math.max((big * 1.6) / (1 + 0.3 * Math.max(0, rest) ** 0.86), phone ? 17 : 30), space / wide, H / (rise + 0.25)) : big;
  const word = W - pad - wide * end, reach = Math.max(1, word - end * 0.3 - left);
  // The second number stands clear of the front one: beside it, or on a narrow screen above it. Further away the
  // numbers shrink faster than the steps between them, so none covers its neighbour
  const share = Math.min(0.72, (front * big * 1.03) / reach, (big * 0.84) / (floor - sky)), far = Math.max(0.8, share / (1 - share));
  const shrink = Math.min(1.6, Math.max(1.35, Math.log(3.6) / Math.log(1 + far)));
  const depth = (u: number) => (u < 0 ? 1 + u * 0.55 : 1 + far * u);
  const beat = Date.now() % 1000;
  c.clearRect(0, 0, W, H);
  let before = 1e9;
  for (let k = count; k >= 0; k--) {
    const z = depth(k - at), last = k === count, size = last ? end : big / (z < 1 ? z : z ** shrink);
    if (z < 0.3 || (k && !last && !ready)) continue;
    const text = String(count - k), x = last ? (count ? word : left) : z < 1 ? left - (1 / z - 1) * big * 1.7 : left + reach * (1 - 1 / z);
    // far away the days stand closer than a line is thick, one of them is enough
    if (!last && k && before - x < 1.6 && before > x) continue;
    if (!last) before = x;
    // a push leaves the end early enough to reach today on the second
    const p = calm ? -1 : ((beat + (PUSH * k) / Math.max(1, count)) % 1000) / HOP, up = p >= 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
    // a day that is behind us leaves to the left
    const base = z < 1 && !last ? floor : sky + (floor - sky) / Math.max(1, z);
    const y = (last ? Math.max(Math.min(count > 1 ? Math.max(base, sky + end * 0.2) : base, H - size * 0.25), size * rise) : base) - up * size * (k ? 0.12 : 0.035);
    if (last && tail && at) { const s = size / (room / wide) * q; c.drawImage(tail, x - ROOM * size, y - (0.76 + ROOM) * size, tail.width * s, tail.height * s); continue; }
    if (last || (!k && !at)) { write(c, last ? words.end : text, x, y, size); continue; }
    const sheet = sheets.findLast((s) => s.size > size) ?? sheets[0], s = (size / sheet.size) * q, tall = sheet.pic.height / 2;
    let pen = x;
    for (const d of text) {
      const w = Math.ceil((gaps[+d] + 2 * ROOM) * sheet.size / q);
      c.drawImage(sheet.pic, sheet.cell * +d, !k || up > 0.25 ? tall : 0, w, tall, pen - ROOM * size, y - (0.74 + ROOM) * size, w * s, tall * s);
      pen += gaps[+d] * size;
    }
  }
};
const frame = (now: number) => {
  raf = 0;
  if (trip) {
    const p = Math.min(1, (now - trip.t) / trip.ms);
    at = trip.way(p);
    if (p === 1) { trip = null; at = 0; }
  }
  draw();
  wake();
};
const wake = () => { if (W && visible && !document.hidden && !calm && days >= 0) raf ||= requestAnimationFrame(frame); };
const go = (ms: number, way: (p: number) => number) => { trip = { t: performance.now(), ms, way }; at = way(0); wake(); };

const ride = () => { wanted = !ready; if (ready) { met = true; go(3600, (p) => days * (1 - Math.abs(ease(p) * 2 - 1) ** 3)); } };
/** The first look starts at the end of the line and comes back to today */
const begin = () => {
  if (wanted && ready) { ride(); return; }
  if (visible && !met && ready) { met = true; if (days > 1) go(1700, (p) => (1 - ease(p)) * (days - 0.6)); }
  wake();
};

/** The words. Runs at the start and when a day begins */
const say = (n: number) => {
  const stepped = n === days - 1;
  days = n;
  const over = n < 0 && !month, counting = n > 0;
  // the month has passed and nobody filled in the day
  section.hidden = n <= -31 && !over;
  cv.hidden = over;
  part('next').hidden = !counting;
  part('n').textContent = counting ? `${n} ` : '';
  part('words').textContent = counting ? (n === 1 ? words.one : words.many) : over ? words.over : words.now;
  if (!counting) part('note').textContent = over ? words.overNote : words.nowNote;
  root.classList.toggle('still', !counting);
  heroDays(n);
  section.querySelector<HTMLElement>('.join p')!.hidden = over;
  if (W) start();
  if (stepped && !calm && ready) go(900, (p) => ease(p) - 1);
};

const tick = () => {
  clearTimeout(timer);
  const now = Date.now(), n = daysLeft(target, now), beat = calm ? 60000 : 1000;
  if (n !== days) say(n);
  if (!visible || document.hidden || n <= 0) { timer = window.setTimeout(tick, 60000); return; }
  // midnight in Baku comes at the same moment of every day, so the one of the event gives the time to the next one
  const left = Math.ceil((midnight(target) - now) / 1000) % 86400 || 86400;
  const clock = [left / 3600, (left / 60) % 60, left % 60].map((v) => String(Math.floor(v)).padStart(2, '0'));
  // without motion there are no seconds, so the clock stays right while it stands still
  part('clock').textContent = clock.slice(0, calm ? 2 : 3).join(':');
  timer = window.setTimeout(tick, beat - (now % beat) + 5);
};
tick();
const load = () => {
  document.fonts.load(`800 40px ${FONT}`, 'A0').finally(() => new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) start(); }).observe(cv));
};
if (document.readyState === 'complete') load(); else addEventListener('load', load);
new IntersectionObserver((list) => {
  visible = list.at(-1)!.intersectionRatio > 0.3;
  tick();
  begin();
}, { threshold: [0, 0.3] }).observe(cv);
document.addEventListener('visibilitychange', () => { tick(); wake(); });
if (!calm) for (const one of [part('run'), cv]) one.addEventListener('click', ride);
