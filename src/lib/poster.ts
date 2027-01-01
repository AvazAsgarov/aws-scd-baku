// Draws the schedule as a picture for Instagram: a post of 1080 × 1350 or a story of 1080 × 1920
import { EVENT } from '@/data/event';
import { DRAFT, HALLS, SCHEDULE, type Hall, type Session } from '@/data/schedule';
import { IMAGE, type Shape } from '@/data/share';
import { T } from '@/data/text';
import { CAL, HOT, INK, PIN, SIZES, facts, fit, icon, put, wide, type Ctx, type Logos } from './art';
import { HOME, drawGlobe } from './globe.js';

const WHITE = '#ffffff', SOFT = '#c9cace', L = 60, R = 1020;

/** what: 'all', 'mine' or a hall */
export function drawSchedule(c: Ctx, shape: Shape, what: string, plan: string[], city: HTMLCanvasElement, logos: Logos['white']) {
  const [W, H] = SIZES[shape], story = shape === 'story', { day, host } = facts();
  const mine = what === 'mine', one = what in HALLS;
  const list = SCHEDULE.filter((s) => (mine ? plan.includes(s.id) : !one || s.hall === what || s.everyone)), rows = list.filter((s) => !s.open), bands = list.filter((s) => s.open);
  const title = mine ? T.prog.plan : one ? HALLS[what as Hall].name : T.prog.title;
  c.fillStyle = INK; c.fillRect(0, 0, W, H);

  // heading
  const top = story ? 180 : 60, rule = top + (story ? 330 : 292);
  c.fillStyle = HOT; c.fillRect(L, top, 124, 6);
  put(c, EVENT.name, L, top + 70, 46, 700, WHITE);
  const x1 = L + 78 + wide(c, day, 31, 600);
  icon(c, CAL, L - 3, top + 94, 1.55, HOT); put(c, day, L + 48, top + 124, 31, 600, WHITE);
  icon(c, PIN, x1, top + 94, 1.55, HOT); put(c, host, x1 + 46, top + 124, 31, 600, WHITE);
  const big = Math.min(story ? 150 : 118, fit(c, title, story ? 960 : 600, 150, 700)); put(c, title, L - big * 0.05, rule - big * 0.33, big, 700, WHITE);

  // the lower part: logos and the address of the site
  const cityH = (960 * city.height) / city.width, foot = story ? H - 40 - cityH - 30 - 92 : H - 60 - 92;
  if (story) c.drawImage(city, L, H - 40 - cityH, 960, cityH);
  const box = logos.map((m, i) => (i < 2 ? [80, 80] : [(64 * m.width) / m.height, 64]));
  let x = L; logos.forEach((m, i) => { c.drawImage(m, x, foot + 46 - box[i][1] / 2, box[i][0], box[i][1]); x += box[i][0] + 18; });
  put(c, EVENT.url.replace('https://', ''), R, foot + (DRAFT ? 41 : 58), 33, 700, WHITE, 'right');
  if (DRAFT) put(c, T.prog.draft, R, foot + 79, 26, 500, SOFT, 'right');

  // the table: rows grow into the free space, and a large rest gets the skyline or the globe
  const from = rule + 14, band = 76, room = foot - 26 - from - bands.length * (band + 14), art = story ? 380 : cityH + 30;
  let h = rows.length ? Math.min(story ? 170 : 150, room / rows.length) : 0;
  if (room - h * rows.length < art && rows.length) h = Math.min(story ? 240 : 215, room / rows.length);
  const more = h >= 94, size = more ? Math.min(46, h * 0.36) : Math.min(40, h * 0.5), x2 = L + 5.3 * Math.max(38, Math.min(size, 40));
  const left = room - h * rows.length, cityW = Math.min(560, R - L - wide(c, title, big, 700) - 40), cityT = (cityW / city.width) * city.height * 0.843;
  if (!story && left < art) c.drawImage(city, 0, 0, city.width, city.height * 0.843, R - cityW, rule - cityT, cityW, cityT);
  c.fillStyle = SOFT; c.fillRect(L, rule - 1, R - L, 2);
  let y = from;
  const line = (s: Session, a: string, yy: number, f: number, ink: string, hot: string, soft: string, pad: number) => {
    const note = one ? (s.open ? `${s.from}–${s.to}` : `${IMAGE.until} ${s.to}`) : HALLS[s.hall].name, nf = Math.max(27, f * 0.76), max = R - pad - x2 - wide(c, note, nf, 500) - 24;
    if (a) put(c, a, L + pad, yy, s.open ? f * 0.86 : f, 700, hot);
    put(c, s.name, x2, yy, fit(c, s.name, max, f, 600), 600, ink); put(c, note, R - pad, yy, nf, 500, soft, 'right');
  };
  for (const s of bands) { c.fillStyle = HOT; c.beginPath(); c.roundRect(L, y, R - L, band, 10); c.fill(); line(s, IMAGE.allDay, y + band / 2 + 12, 35, INK, INK, INK, 18); y += band + 14; }
  rows.forEach((s, i) => {
    const same = i > 0 && rows[i - 1].from === s.from, l = same ? x2 : L;
    if (i) { c.fillStyle = '#ffffff2e'; c.fillRect(l, y - 1, R - l, 2); }
    const mid = y + h / 2; line(s, same ? '' : s.from, more ? mid - size * 0.12 : mid + size * 0.35, size, WHITE, HOT, SOFT, 0);
    if (more) put(c, s.text, x2, mid + size * 0.92, fit(c, s.text, R - x2, size * 0.7, 500), 500, SOFT);
    y += h;
  });
  if (!story && left >= art) c.drawImage(city, L, foot - 30 - cityH, 960, cityH);
  if (story && left >= art) drawGlobe(c, { cx: W / 2, cy: y + left / 2, R: Math.min(300, left / 2 - 40), lon: HOME.lon, lat: HOME.lat, t: 0.8, ink: WHITE, hot: HOT, core: INK, ball: ['#34373d', '#191b1e'], active: -2 });
}
