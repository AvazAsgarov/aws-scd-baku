// The share cards, drawn on a canvas 1080 wide. Words are in data/share.ts.
import { EVENT, TARGET, daysLeft, midnight } from '@/data/event';
import { CARD, DESIGNS, daysText, type Colour, type Design, type Shape } from '@/data/share';
import { SCHEDULE } from '@/data/schedule';
import { CAL, HOT, INK, PIN, SIZES, city, facts, fit, icon, put, wide, type Ctx, type Logos } from './art';
import { HOME, drawGlobe } from './globe.js';
import { qr } from './qr';
import { FONT, raster, type Paint } from './raster';

const L = 64, R = 1016, W = R - L;
// bg: background, ink: text, pop: accent, ball and core: the globe
type Theme = { bg: string; ink: string; pop: string; ball: string[]; core: string };
export const THEMES: Record<Colour, Theme> = {
  orange: { bg: HOT, ink: INK, pop: INK, ball: ['#ffa95a', '#ee7600'], core: '#ffffff' },
  black: { bg: INK, ink: '#ffffff', pop: HOT, ball: ['#34373d', '#191b1e'], core: '#ffffff' },
  grey: { bg: '#e8e8e4', ink: INK, pop: '#e25200', ball: ['#ffffff', '#d3d3cd'], core: '#ffffff' },
};
/** The first colour of each design */
export const TONE: Record<Design, Colour> = { globe: 'black', dots: 'orange', baku: 'black', lineup: 'grey', photo: 'black', ticket: 'orange', count: 'grey', invite: 'orange' };
/** These two move, the rest stand still */
export const MOVES: Design[] = ['globe', 'invite'];
/** The only card with the skyline is "baku" */
export const skylineOf = (colour: Colour): [string, string, string] => [THEMES[colour].ink, THEMES[colour].pop, THEMES[colour].bg];

export type Photo = { img: ImageBitmap; /** Which part shows when it does not fit: 0 top or left, 1 bottom or right */ at: number };
export type Options = {
  name: string; friend: string; verb: string; shape: Shape; colour: Colour; photo: Photo | null; /** Ids of the sessions in the visitor's plan */ plan: string[];
  logos: Logos | null; city: HTMLCanvasElement | null; t: number; ptr?: { x: number; y: number; f: number };
};
type Card = Options & { w: number; h: number; safe: number; days: number; day: string; host: string };

/** Large text: slightly tight letters, optically aligned to the left edge */
const big = (c: Ctx, text: string, y: number, size: number, color: string, x = L) => put(c, text, x - size * 0.05, y, size, 800, color, 'left', -0.035);
/** A name over two lines: first name, surname */
const halves = (s: string) => { const w = s.split(/\s+/), n = Math.ceil(w.length / 2); return w.length > 1 ? [w.slice(0, n).join(' '), w.slice(n).join(' ')] : w; };
/** The letters of a word. Intl.Segmenter keeps an emoji in one piece. Starting it takes 10 ms, so a plain Latin name goes without */
const pieces = (s: string) => ('Segmenter' in Intl && /[^\0-\u024f]/.test(s) ? [...new Intl.Segmenter().segment(s)].map((x) => x.segment) : [...s]);
/** The words of a name without emoji between them, unless there is nothing else */
const words = (s: string) => { const all = s.split(' '), real = all.filter((w) => /\p{L}/u.test(w)); return real.length ? real : all; };
const initials = (s: string) => words(s).slice(0, 2).map((w) => pieces(w)[0].toLocaleUpperCase('az')).join('');
/** Arabic, Hebrew and their relatives run from right to left and join their letters, so such a word stays whole */
const whole = (s: string) => /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.test(s);
/** Letters side by side from edge to edge, as high as the grid. An accent takes its height from the letter below it */
const letters = (parts: string[], stretch = 2.2): Paint => (c, cols, rows) => {
  c.font = `800 100px ${FONT}`; c.textAlign = 'left';
  const list = parts.map((l) => { const m = c.measureText(l); return { l, left: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, up: m.actualBoundingBoxAscent, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent }; });
  const air = 2.6, sum = list.reduce((n, m) => n + m.w, 0), tall = Math.min(...list.map((m) => rows / m.h)), k = Math.min(tall * 1.5, (cols - air * (list.length - 1)) / sum);
  let x = 0;
  for (const m of list) { const ky = Math.min(rows / m.h, k * stretch); c.save(); c.translate(x + m.left * k, (rows - m.h * ky) / 2 + m.up * ky); c.scale(k, ky); c.fillText(m.l, 0, 0); c.restore(); x += m.w * k + air; }
};
const disc = (c: Ctx, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

/** A drawing in dots, like the pictures of the page. x and y are its corner, gap is the distance between dots */
function dots(c: Ctx, paint: Paint, x: number, y: number, cols: number, rows: number, gap: number, color: string, faint?: string) {
  const on = new Path2D(), off = new Path2D(), full = new Path2D(), empty = new Path2D();
  raster(cols, rows, paint).forEach((v, i) => {
    const px = x + ((i % cols) + 0.5) * gap, py = y + (Math.floor(i / cols) + 0.5) * gap, r = (0.1 + 0.36 * v) * gap;
    // most dots have the largest or the smallest size: a short line with round ends is the same dot and a third of the work
    if (v === 0 || v === 1) { const p = v ? full : empty; p.moveTo(px, py); p.lineTo(px + 0.01, py); return; }
    const p = v > 0.12 ? on : off;
    p.moveTo(px + r, py); p.arc(px, py, r, 0, 7);
  });
  c.lineCap = 'round';
  if (faint) { c.fillStyle = c.strokeStyle = faint; c.fill(off); c.lineWidth = 0.2 * gap; c.stroke(empty); }
  c.fillStyle = c.strokeStyle = color; c.fill(on); c.lineWidth = 0.92 * gap; c.stroke(full);
}
/** Numbers from 0 to 1 that are always the same for one text */
function dice(text: string) {
  let a = 2166136261;
  for (const l of text.toLocaleLowerCase('en')) a = Math.imul(a ^ l.codePointAt(0)!, 16777619);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A carpet of dots: rings of diamonds round a middle, the same on all four sides. The name decides every ring */
function carpet(c: Ctx, name: string, x: number, y: number, cols: number, rows: number, gap: number, ink: string, pop: string) {
  const roll = dice(name), ring = Array.from({ length: 80 }, () => [roll(), roll()]), step = 2 + Math.floor(roll() * 3), lean = roll() < 0.5 ? 1 : 2;
  const a = new Path2D(), b = new Path2D();
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const u = Math.abs(i - (cols - 1) / 2), v = Math.abs(j - (rows - 1) / 2), d = Math.floor((u + v * lean) / 2), [size, tint] = ring[d % 80];
    const knot = (Math.floor(u) % (step * 2) === 0 && Math.floor(v) % step === 0), r = (knot ? 0.42 : 0.07 + 0.36 * Math.round(size * 3) / 3) * gap;
    const px = x + (i + 0.5) * gap, py = y + (j + 0.5) * gap, p = tint > 0.68 ? b : a;
    p.moveTo(px + r, py); p.arc(px, py, r, 0, 7);
  }
  c.fillStyle = ink; c.fill(a); c.fillStyle = pop; c.fill(b);
}

/** Made at the first ticket, then kept */
let code: ReturnType<typeof qr> | undefined;
function square(c: Ctx, x: number, y: number, size: number) {
  const m = size / code!.length; c.fillStyle = INK;
  code!.forEach((row, j) => row.forEach((dark, i) => { if (dark) c.fillRect(x + i * m, y + j * m, m + 0.4, m + 0.4); }));
}
function head(c: Ctx, o: Card, y: number, ink: string, pop: string, l = L, r = R) {
  c.fillStyle = pop; c.fillRect(l, y, 112, 6); put(c, o.verb, l, y + 66, 48, 700, ink);
  if (!o.logos) return;
  const set = ink === INK ? o.logos.ink : o.logos.white, h = 82;
  const box = set.map((m, i) => (i < 2 ? [h, h] : [(h * 0.8 * m.width) / m.height, h * 0.8]));
  let x = r - box.reduce((n, [a]) => n + a, 0) - h * 0.5;
  set.forEach((m, i) => { c.drawImage(m, x, y + 1 + (h - box[i][1]) / 2, box[i][0], box[i][1]); x += box[i][0] + h * 0.25; });
}
function meta(c: Ctx, o: Card, y: number, ink: string, pop: string) {
  const s = 34, x = L + s * 1.45, x2 = x + wide(c, o.day, s, 600) + s;
  icon(c, CAL, L - 3, y - s * 0.92, s / 21, pop); put(c, o.day, x, y, s, 600, ink);
  icon(c, PIN, x2, y - s * 0.92, s / 21, pop); put(c, o.host, x2 + s * 1.4, y, s, 600, ink);
}
/** The lower part: name, event, date and place */
function foot(c: Ctx, o: Card, T: Theme, name = true) {
  const y = o.h - o.safe - 66;
  if (name) {
    // the name is the largest text: a long one takes two lines before it gets small
    const one = fit(c, o.name, W, 118), two = one < 74 ? halves(o.name) : [o.name], s = two.length > 1 ? Math.min(78, ...two.map((l) => fit(c, l, W, 78))) : one;
    two.forEach((l, i) => big(c, l, y - 142 - (two.length - 1 - i) * s * 1.02, s, T.ink));
  }
  put(c, EVENT.name, L, y - 66, 52, 700, T.ink); meta(c, o, y, T.ink, T.pop);
}

/** Globes that stand still: the large card and the small one each keep theirs, so typing does not draw 4,000 dots again */
const globes = new Map<string, HTMLCanvasElement>();
function globe(c: Ctx, o: Card, T: Theme) {
  const top = o.safe + 150, r = Math.min(450, (o.h - o.safe - 330 - top) / 2), cy = (o.h - o.safe - 330 + top) / 2 + 8;
  const draw = (to: Ctx, y: number) => drawGlobe(to, { cx: 540, cy: y, R: r, lon: HOME.lon + Math.sin(o.t * 0.18) * 9, lat: HOME.lat, t: o.t, ink: T.ink, hot: T.pop, core: T.core, ball: T.ball, ptr: o.ptr, active: -2 });
  const scale = c.getTransform().a, place = `${scale}`, key = [o.colour, o.shape, o.t].join();
  const kept = globes.get(place), same = [...globes.values()].find((g) => g.dataset.key === key);
  if (same && !(o.ptr && o.ptr.f > 0.01)) { c.drawImage(same, 0, cy - 540, 1080, 1080); return; }
  // drawn again and again while it turns, kept from the second picture of the same moment on
  if (kept?.dataset.next !== key) { const cv = kept ?? document.createElement('canvas'); cv.dataset.next = key; globes.set(place, cv); draw(c, cy); return; }
  kept.width = kept.height = 1080 * scale; kept.dataset.key = key;
  const k = kept.getContext('2d')!; k.scale(scale, scale); draw(k, 540);
  c.drawImage(kept, 0, cy - 540, 1080, 1080);
}

/** The lines of the line-up, with the number that decides their colour. One session has a line for each word, two or three
    have two lines each, and in a long plan short names share a line */
function rows(names: string[]): [string, number][] {
  if (names.length === 1) return names[0].replace(/ (\S{1,3})(?= |$)/g, '\u00a0$1').split(' ').map((t) => [t, 0]);
  if (names.length < 4) return names.flatMap((n, i) => halves(n).map((t): [string, number] => [t, i]));
  const list: string[] = [];
  for (const n of names) { const last = list.at(-1); if (names.length > 6 && last && last.length + n.length < 27) list[list.length - 1] = `${last} · ${n}`; else list.push(n); }
  return list.map((t, i) => [t, i]);
}
/** Dates in Baku, four hours ahead of UTC all year. The first Intl.DateTimeFormat of a page stops a phone for 35 ms */
const NAMES = 'January February March April May June July August September October November December'.split(' ');
const baku = (at: number) => new Date(at + 4 * 36e5), DAY = (at: number) => baku(at).getUTCDate(), LONG = (at: number) => NAMES[baku(at).getUTCMonth()];
const MONTH = (at: number) => LONG(at).slice(0, LONG(at)[0] === 'S' ? 4 : 3), LAST = (at: number) => (EVENT.date ? `${DAY(at)} ${MONTH(at)}` : LONG(at));

/** Each `yield` is a place where the rest can wait for the next frame, see `slices`. Nothing may be saved or clipped there */
const draw: Record<Design, (c: Ctx, o: Card, T: Theme) => Generator<void>> = {
  *globe(c, o, T) { globe(c, o, T); yield; head(c, o, o.safe + 62, T.ink, T.pop); yield; foot(c, o, T); },
  *baku(c, o, T) {
    const story = o.shape === 'story', g = o.h - (story ? 330 : 92), cx = (541 - 29) * (1080 / 893), r = story ? 272 : 236, white = o.colour === 'orange' ? '#ffffff' : HOT;
    disc(c, cx, g - r * 0.98, r, white);
    c.fillStyle = T.bg; c.fillRect(0, g, 1080, o.h - g);
    if (o.city) city(c, o.city, 0, 1080, g);
    // the sun on the water
    if (story) for (let i = 0; i < 9; i++) { const w = [330, 250, 380, 210, 290, 170, 220, 120, 70][i], q = [0, 26, -18, 14, -30, 8, -12, 16, 0][i]; c.fillStyle = i % 3 === 1 ? T.ink : white; c.fillRect(cx + q - w / 2, g + 74 + i * 26, w, 3); }
    yield;
    head(c, o, o.safe + 62, T.ink, T.pop);
    yield;
    const N = halves(o.name), s = Math.min(story ? 210 : 178, ...N.map((l) => fit(c, l, W, 999)));
    let y = o.safe + (story ? 270 : 222) + s * 0.72;
    N.forEach((l, i) => { if (i) y += s * 1.06; big(c, l, y, s, T.ink); });
    yield;
    put(c, EVENT.name, L, y + 100, 52, 700, T.ink); meta(c, o, y + 170, T.ink, T.pop);
  },
  *photo(c, o, T) {
    const m = o.photo?.img, top = o.safe + 164, g = o.h - o.safe - 330, h = g - top;
    if (m) {
      // the photo starts below the heading so nothing covers the face
      const k = Math.max(1080 / m.width, h / m.height), w1 = 1080 / k, h1 = h / k, at = o.photo!.at;
      c.imageSmoothingQuality = 'high'; c.drawImage(m, (m.width - w1) * at, (m.height - h1) * at, w1, h1, 0, top, 1080, h);
    } else {
      const a = initials(o.name);
      wide(c, a, 100, 800);
      const m = c.measureText(a), up = m.actualBoundingBoxAscent / 100, tall = up + m.actualBoundingBoxDescent / 100, z = Math.min(fit(c, a, W * 0.92, 999), (h * 0.72) / tall);
      c.fillStyle = T.pop; c.fillRect(0, top, 1080, h);
      put(c, a, 540 - z * 0.02, top + h * 0.45 + (up - tall / 2) * z, z, 800, T.bg, 'center', -0.04);
    }
    yield;
    // the picture dissolves into dots at the bottom
    const gap = 20, rows = 9, p = new Path2D();
    for (let j = 0; j < rows; j++) for (let i = -1; i < 55; i++) { const q = ((j + 1) / rows) ** 1.1 * gap * 0.74, x = (i + 0.5 + (j % 2) / 2) * gap, y = g - (rows - 1 - j) * gap * 0.87; p.moveTo(x + q, y); p.arc(x, y, q, 0, 7); }
    c.fillStyle = T.bg; c.fill(p); c.fillRect(0, g, 1080, o.h);
    yield;
    head(c, o, o.safe + 62, T.ink, T.pop); yield; foot(c, o, T);
  },
  // the first name in large dotted letters, cut into lines as on a poster
  *dots(c, o, T) {
    head(c, o, o.safe + 62, T.ink, T.pop);
    yield;
    const word = words(o.name)[0], one = whole(word), all = one ? [word] : pieces(word.toLocaleUpperCase('az')).slice(0, 15), n = all.length, count = Math.ceil(n / (n <= 4 ? 2 : n <= 9 ? 3 : 5));
    // lines of nearly the same length: 5 letters are 3 and 2, 7 are 3, 2 and 2
    const cut = Array.from({ length: count + 1 }, (_, i) => Math.ceil((i * n) / count)), list = cut.slice(1).map((end, i) => all.slice(cut[i], end));
    const top = o.safe + 190, h = o.h - o.safe - 346 - top, gap = 14, cols = Math.floor(W / gap), rows = Math.floor(h / list.length / gap) - 2;
    for (const [i, l] of list.entries()) { dots(c, letters(l, one ? 1.3 : undefined), L, top + i * (h / list.length), cols, rows, gap, i % 2 ? (o.colour === 'orange' ? '#ffffff' : T.pop) : T.ink, o.colour === 'black' ? '#4a4d53' : '#13141640'); yield; }
    foot(c, o, T);
  },
  // a festival poster of the sessions in the visitor's plan. No times: a shared picture cannot be corrected later
  *lineup(c, o, T) {
    head(c, o, o.safe + 62, T.ink, T.pop);
    yield;
    const own = SCHEDULE.filter((s) => o.plan.includes(s.id)), names = [...new Set((own.length ? own : SCHEDULE.filter((s) => s.learn || s.icon === 'mic' || s.icon === 'bolt')).map((s) => s.name))];
    const list = rows(names);
    const top = o.safe + 214, end = o.h - o.safe - 384, air = 1.02;
    put(c, own.length ? CARD.mine : CARD.all, L, top + 22, 38, 600, T.ink);
    c.fillStyle = T.ink; c.fillRect(L, top + 48, W, 4);
    // every line as wide as the card, like the names on a festival poster, until the height is used up
    const from = top + 62, sizes: number[] = [];
    for (const [t] of list) { sizes.push(fit(c, t, W * 1.03, 250, 800)); yield; }
    const k = Math.min(1, (end - from) / sizes.reduce((n, s) => n + s * air, 0)), spare = Math.min(names.length < 4 ? 70 : 28, (end - from - k * sizes.reduce((n, s) => n + s * air, 0)) / list.length);
    let y = from;
    for (const [i, [t, n]] of list.entries()) { yield; const s = sizes[i] * k; y += s * air + spare; big(c, t, y - s * 0.16, s, n % 2 ? T.pop : T.ink); }
    yield;
    c.fillStyle = T.ink; c.fillRect(L, end + 16, W, 4);
    foot(c, o, T);
  },
  *count(c, o, T) {
    head(c, o, o.safe + 62, T.ink, T.pop);
    yield;
    const n = String(o.days), after = daysText(o.days), story = o.shape === 'story', s = Math.min(story ? 800 : 596, fit(c, n, W, 999)), y = o.safe + (story ? 240 : 218) + s * 0.71;
    big(c, n, y, s, T.pop);
    const a = fit(c, after, W, story ? 128 : 118), ya = y + 60 + a * 0.75; big(c, after, ya, a, T.ink);
    yield;
    // one bar for each day from today until the event
    const d = Math.max(1, o.days), end = midnight(TARGET), yr = story ? (ya + o.h - o.safe - 330) / 2 - 30 : ya + 62, step = W / d;
    const date = <V>(i: number, f: (at: number) => V) => f(end - (d - i) * 864e5);
    let free = L;
    for (let i = 0; i <= d; i++) {
      const x = L + i * step, first = date(i, DAY) === 1, last = i === d;
      c.fillStyle = last ? T.pop : T.ink; c.fillRect(last ? R - 8 : x, yr, last ? 8 : first || !i ? 5 : 3, first || last || !i ? 64 : 34);
      if (!first && !last) continue;
      const m = date(i, last ? LAST : MONTH), w = wide(c, m, 30, 600), lx = last ? R - w : x;
      if (last || (lx >= free && lx + w < R - 130)) { put(c, m, lx, yr + 104, 30, 600, last ? T.pop : T.ink); free = lx + w + 24; }
    }
    yield;
    foot(c, o, T);
  },
  *ticket(c, o, T) {
    const x = 60, w = 960, y = o.safe + 60, h = o.h - 2 * y, cut = y + h - 560, l = x + 52, e = x + w - 52, black = o.colour === 'black', [ink, pop, sky] = black ? [INK, '#ffffff', HOT] : ['#ffffff', HOT, INK];
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 30); c.clip();
    c.fillStyle = '#ffffff'; c.fillRect(x, y, w, h); c.fillStyle = sky; c.fillRect(x, y, w, cut - y);
    // the carpet runs from edge to edge above the tear-off line
    const gap = 20, a = y + (o.shape === 'story' ? 560 : 290), rows = Math.floor((cut - 26 - a) / gap);
    carpet(c, o.name, x, cut - 20 - rows * gap, w / gap, rows, gap, ink, pop);
    c.restore();
    yield;
    head(c, o, y + 52, ink, pop, l, e);
    yield;
    if (o.shape === 'story') { const s = fit(c, 'Community Day', e - l, 124), ty = y + 320; big(c, 'AWS Student', ty, s, ink, l); big(c, 'Community Day', ty + s, s, ink, l); } else big(c, EVENT.name, y + 236, fit(c, EVENT.name, e - l + 30, 90), ink, l);
    for (const q of [x, x + w]) disc(c, q, cut, 30, T.bg);
    c.fillStyle = T.bg; for (let i = x + 56; i < x + w - 56; i += 28.4) { c.beginPath(); c.roundRect(i, cut - 4, 16, 8, 4); c.fill(); }
    yield;
    big(c, o.name, cut + 134, fit(c, o.name, e - l, 100), INK, l);
    [o.day, o.host, CARD.organiser].forEach((v, i) => { const yy = cut + 222 + i * 104; put(c, CARD.ticket[i], l, yy, 27, 500, '#5b5e64'); put(c, v, l, yy + 44, 38, 700, INK); });
    yield;
    code ??= qr(EVENT.url);
    if (code) { square(c, e - 250, cut + 198, 250); put(c, CARD.qr, e - 125, cut + 492, 27, 600, INK, 'center'); }
  },
  *invite(c, o, T) {
    head(c, o, o.safe + 62, T.ink, T.pop);
    yield;
    const to = o.friend.trim() || CARD.pal, story = o.shape === 'story', N = [`${to},`, ...CARD.come], s = Math.min(story ? 250 : 216, ...N.map((l) => fit(c, l, W, 999)));
    let y = o.safe + (story ? 300 : 216) + s * 0.72; N.forEach((l, i) => { if (i) y += s * 0.97; big(c, l, y, s, T.ink); });
    yield;
    // a line from the sender to the friend
    const by = o.h - o.safe - 330, up = Math.min(300, by - y - 70), a = L + 18, b = R - 18, at = (p: number) => [a + (b - a) * p, by - 4 * up * p * (1 - p)] as const;
    c.strokeStyle = T.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let p = 0; p <= 1.001; p += 0.02) c.lineTo(...at(p)); c.stroke();
    disc(c, ...at((o.t * 0.22 + 0.2) % 1), 13, o.colour === 'orange' ? '#ffffff' : T.pop);
    for (const q of [a, b]) { disc(c, q, by, 18, T.ink); disc(c, q, by, 7, T.bg); }
    const half = W * 0.6; put(c, o.name, L, by + 70, fit(c, o.name, half, 44, 700), 700, T.ink); put(c, to, R, by + 70, fit(c, to, W - half - 30, 44, 700), 700, T.ink, 'right');
    foot(c, o, T, false);
  },
};

/** The card in parts: everything at once takes longer than a frame on a phone */
export function* slices(c: Ctx, design: Design, o: Options) {
  const [w, h] = SIZES[o.shape], T = THEMES[o.colour];
  c.fillStyle = T.bg; c.fillRect(0, 0, w, h);
  yield* draw[design](c, { ...o, ...facts(), w, h, safe: o.shape === 'story' ? 170 : 0, days: Math.max(0, daysLeft(TARGET)), name: o.name.trim().replace(/\s+/g, ' ') || CARD.you }, T);
}
export const paint = (c: Ctx, design: Design, o: Options) => { for (const _ of slices(c, design, o)); };
/** What the first cards would all need in one frame, done before in small steps: the font of each weight with the words on
    every card and the QR code */
export async function prepare(verb: string) {
  const c = document.createElement('canvas').getContext('2d')!, { day, host } = facts();
  const texts: [number, string][] = [[500, CARD.ticket[0]], [600, day], [600, host], [700, verb], [700, EVENT.name], [800, CARD.you]];
  const steps = [...texts.map(([weight, text]) => () => wide(c, text, 100, weight)), () => { code ??= qr(EVENT.url); }];
  for (const step of steps) { await new Promise((go) => { setTimeout(go, 20); }); step(); }
}
export const ALL = Object.keys(DESIGNS) as Design[];
