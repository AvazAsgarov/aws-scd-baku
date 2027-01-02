// The picture beside "Run by students, for students": a crowd, one dot for one person, orange for those who stand in
// front. The same people fill the three halls, then walk into another shape for the fact the visitor looks at.
// Frames are drawn only while somebody walks.
import { raster, word } from '@/lib/raster';
import { turn } from './quiet';

/** x, y, and 1 for an orange dot */
type Spot = [x: number, y: number, hot?: number];
const cv = document.querySelector<HTMLCanvasElement>('[data-crowd]')!, c = cv.getContext('2d')!;
const facts = [...cv.closest('section')!.querySelectorAll<HTMLElement>('dl>div')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** step is the distance between two people, size the same on its way there */
let W = 0, H = 0, step = 0, size = 0, raf = 0, last = 0, fact = 0, seen = calm, px = -999, py = 0;
/** Where they are, where they go, and how slowly */
let people: [at: Spot, to: Spot, pace: number][] = [];

const fit = (list: Spot[], w: number, h: number) => list.map(([x, y, hot]): Spot => [(W - w * step) / 2 + x * step, (H - h * step) / 2 + y * step, hot]);
/** A plan of the three halls from above, in steps of one seat. On a phone two of them stand beside the large one */
const halls = () => {
  const wide = W > H * 1.25, [w, h, mx, my, wx, wy, sx, sy] = wide ? [29.9, 13.2, 9.2, 1, 20.6, 0, 20, 7.2] : [20.5, 18.6, 10.2, 0, 0, 13, 10.6, 12.6];
  // rows of seats bend around the stage
  const list: Spot[] = [[mx, my + 0.6, 1]];
  const ring = (x: number, y: number, r: number, n: number, from: number, by: number) => { for (let i = 0; i < n; i++) list.push([x + Math.cos(from + by * i) * r, y + Math.sin(from + by * i) * r]); };
  for (let r = 3; r < 11; r++) { const n = Math.round(r * 2.3); ring(mx, my, r, n + 1, 0.42, 2.3 / n); }
  // four tables with one helper each
  for (let i = 0; i < 32; i++) list.push([wx + (i % 8) + (i % 8 > 3 ? 1 : 0), wy + [0, 1.5, 3.6, 5.1][i >> 3], +(i % 4 === 1 && i % 16 > 7)]);
  // people stand around the stands
  for (const [x, y] of [[1.4, 1.2], [6.2, 0.9], [3.7, 4.2], [8.4, 4.5]]) { list.push([sx + x, sy + y, 1]); ring(sx + x, sy + y, 1.5, 8, x, 0.785); }
  step = Math.min(W / (w + 1), H / (h + 1));
  return fit(list, w, h);
};
/** The same people stand as letters, as large as their number allows */
const letters = (text: string) => {
  // the first try, on 20 rows, tells how many rows there is room for
  for (let rows = 20, first = true; ; first = false) {
    const cols = Math.floor((W / H) * rows), list: Spot[] = [];
    raster(cols, rows, word(text, 0.94)).forEach((v, i) => { if (v > 0.5) list.push([i % cols, Math.floor(i / cols)]); });
    if (!first && list.length <= people.length) { step = H / rows; return fit(list, cols - 1, rows - 1); }
    rows = first ? Math.round(rows * Math.sqrt(people.length / (list.length || 1))) : rows - 1;
  }
};
const byX = (a: Spot, b: Spot) => a[0] - b[0];

const draw = (now: number) => {
  const dt = Math.min(now - last, 50), ink = new Path2D(), hot = new Path2D();
  let busy = false;
  last = now; size += (step - size) * (calm ? 1 : 0.12);
  c.clearRect(0, 0, W, H);
  for (const [at, to, pace] of people) {
    const dx = to[0] - px, dy = to[1] - py, d = Math.hypot(dx, dy) || 1, away = Math.max(0, (step * 3.4) / d - 1) * 0.6, k = calm ? 1 : 1 - Math.exp(-dt / pace);
    const x = to[0] + dx * away - at[0], y = to[1] + dy * away - at[1], path = at[2] ? hot : ink;
    at[0] += x * k; at[1] += y * k;
    if (Math.abs(x) + Math.abs(y) > 0.3) busy = true;
    path.moveTo(at[0] + size * 0.32, at[1]); path.arc(at[0], at[1], size * 0.32, 0, 7);
  }
  c.fillStyle = '#131416'; c.fill(ink);
  c.fillStyle = '#f04e00'; c.fill(hot);
  raf = busy && seen ? requestAnimationFrame(draw) : 0;
};
const wake = () => { if (!raf && W) { last = performance.now(); raf = requestAnimationFrame(draw); } };
const gather = (next: number) => {
  fact = next;
  facts.forEach((f, i) => f.classList.toggle('on', i === fact));
  const to = (fact ? letters(['</>', '?'][fact - 1]) : halls()).sort(byX);
  people.forEach((p, i) => { p[1] = to[Math.floor((i * to.length) / people.length)]; });
  wake();
};

new ResizeObserver(() => turn(() => {
  const q = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  if (!w) return;
  W = w; H = h; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
  // at first they stand anywhere, and come in when the picture is seen
  if (!people.length) people = halls().sort(byX).map((to, i) => [[to[0] + (((i * 0.618) % 1) - 0.5) * W * 0.5, ((i * 0.755) % 1) * H, to[2]], to, 110 + ((i * 61) % 97) * 1.7]);
  gather(fact);
})).observe(cv);
new IntersectionObserver((list) => { if (list.at(-1)!.isIntersecting) { seen = true; wake(); } }, { threshold: 0.45 }).observe(cv);

if (!calm) {
  cv.addEventListener('pointermove', (e) => { px = e.offsetX; py = e.offsetY; wake(); });
  cv.addEventListener('pointerleave', () => { px = -999; wake(); });
}
const look = (f: EventTarget | null) => { const i = facts.indexOf(f as HTMLElement); if (i !== fact) gather(i); };
for (const f of facts) f.addEventListener('pointerenter', () => look(f));
// without a mouse the fact on the reading line leads
if (matchMedia('(hover: none)').matches) {
  const io = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) look(e.target); }, { rootMargin: '-64% 0px -35% 0px' });
  for (const f of facts) io.observe(f);
}
