// The countdown of the README, as a picture: https://<the site>/api/countdown
//
// It is the line of days of the page (src/scripts/countdown.ts) without its scripts: GitHub shows README pictures
// through a proxy that allows neither scripts nor fonts. So the time left is worked out when somebody asks for the
// picture, the letters are paths, and CSS turns the strips of digits. At midnight in Baku the next day takes its place
// by itself. The date comes from src/data/event.ts. How it works and how to test it: docs/DEPLOY.md, "The countdown in the README".
import { EVENT, TARGET, daysLeft, midnight } from '../src/data/event.ts';
import { FACES } from './_glyphs.ts';
import { width, write } from './_type.ts';

const INK = '#131416', GROUND = '#fb8a1c';
const W = 1200, H = 610, PAD = 56, ROOM = W - 2 * PAD;
/** The line of days stands between these heights */
const SKY = 96, FLOOR = 408;
/** Seconds in a day. Baku is four hours ahead of UTC all year */
const DAY = 86400, BAKU = 4 * 3600;
/** So many days are in one picture. Whoever leaves the page open for longer sees the date without a number */
const DAYS = 3;
const DIGIT = Math.max(...[...'0123456789'].map((d) => FACES[600].glyphs[d][0])) / 1000 - 0.03;

const r = (v: number) => Math.round(v * 100) / 100;
const date = (format: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...format, timeZone: 'Asia/Baku' }).format(midnight(TARGET));
/** "April" while the day is open, "15 April" once it is set */
const END = date(EVENT.date ? { day: 'numeric', month: 'long' } : { month: 'long' });
const FULL = date(EVENT.date ? { day: 'numeric', month: 'long', year: 'numeric' } : { month: 'long', year: 'numeric' });

const two = (big: string, small: string) => write(big, PAD, 494, 64) + write(small, PAD, 556, 40, 600, -0.01);
/** Nothing to count: one large word */
const still = (word: string, big: string, small: string) =>
  write(word, PAD, 352, Math.min(330, ROOM / width(word, 800)), 800) + two(big, small);
const name = () => still(FULL, EVENT.name, 'Odlar Yurdu University, Baku');

/** One day of the picture. `push`: seconds since the last full one, for the push that runs down the line */
function day(n: number, used: Set<number>, push = -1): string {
  if (n <= 0) {
    if (EVENT.date) return n === 0 ? still(END, 'We meet today', 'Odlar Yurdu University, Baku') : still('Thank you', 'for coming', `We met on ${FULL}`);
    // the month is here and nobody filled in the day. After it there is nothing left to promise
    return n > -30 ? still(END, 'This is the month', 'The exact day is still coming') : name();
  }
  const front = width(String(n), 800, 0), long = width(END, 800);
  const big = Math.min(FLOOR + 24, (W * 0.43) / front), left = PAD - big * 0.012;
  // the word grows as it comes closer, and the days end where it begins
  const close = Math.max(0, 1 - n / 3) ** 1.5;
  let space = ROOM * (0.26 + 0.74 * close);
  if (n === 1) space = Math.min(space, ROOM - front * big - big * 0.05);
  const end = Math.min(Math.max((big * 1.6) / (1 + 0.3 * n ** 0.86), 72), space / long, 330);
  const word = W - PAD - long * end, reach = word - end * 0.3 - left;
  // further away the numbers shrink faster than the steps between them, so none covers its neighbour
  const share = Math.min(0.72, (front * big * 1.03) / reach, (big * 0.84) / (FLOOR - SKY)), far = Math.max(0.8, share / (1 - share));
  const shrink = Math.min(1.6, Math.max(1.35, Math.log(3.6) / Math.log(1 + far)));
  const at = (k: number) => SKY + (FLOOR - SKY) / (1 + far * k);

  let line = '', before = Infinity;
  for (let k = n - 1; k >= 0; k--) {
    const z = 1 + far * k, size = big / z ** shrink, x = left + reach * (1 - 1 / z);
    // far away the days stand closer than a line is thick, one of them is enough
    if (k && before - x < 3) continue;
    before = x;
    used.add(n - k);
    const look = !k ? 'f' : size > big * 0.24 ? 'a' : size > big * 0.11 ? 'b' : 'c';
    const wait = push < 0 ? '' : ` style="animation-delay:-${r((push + (0.64 * k) / n) % 1)}s"`;
    line += `<g class="${look}" transform="translate(${r(x)} ${r(at(k))})scale(${r(size) / 1000})"><use href="#n${n - k}"${wait && ` class="p"${wait}`}/></g>`;
  }
  const words = EVENT.date ? [`${n === 1 ? 'day' : 'days'} until we meet`, `on ${FULL}`] : [`${n === 1 ? 'day' : 'days'} until 1 ${END}`, 'Exact day soon'];
  return write(END, word, Math.max(at(n), 40 + end * 0.76), end, 800) + line + two(words[0], words[1]);
}

/** A digit that changes by itself: a strip of digits behind a window, moved one step at a time */
const strip = (x: number, size: number, digits: number[], each: number, gone: number) => {
  const all = digits.length * each;
  return `<svg x="${r(x)}" y="${556 - size * 0.8}" width="${r(DIGIT * size)}" height="${size}" viewBox="0 0 ${DIGIT * 1000} 1000"><g style="animation:s${digits.length} ${all}s steps(${digits.length}) -${r(gone % all)}s infinite">${digits
    .map((d, i) => `<use href="#c${d}" x="${r((DIGIT * 1000 - FACES[600].glyphs[d][0]) / 2)}" y="${i * 1000 + 800}"/>`).join('')}</g></svg>`;
};
const down = (from: number) => Array.from({ length: from + 1 }, (_, i) => from - i);

/** Hours, minutes and seconds to midnight in Baku, `gone` seconds after the last one */
function clock(gone: number) {
  const size = 88, colon = 0.3 * size, pair = 2 * DIGIT * size, x = W - PAD - 3 * pair - 2 * colon, hours = down(23);
  const dots = (at: number) => write(':', at + (colon - width(':') * size) / 2, 550, size);
  return write('next day in', x + 4, 470, 40, 600, -0.01)
    + strip(x, size, hours.map((h) => Math.floor(h / 10)), 3600, gone) + strip(x + pair / 2, size, hours.map((h) => h % 10), 3600, gone)
    + dots(x + pair)
    + strip(x + pair + colon, size, down(5), 600, gone) + strip(x + 1.5 * pair + colon, size, down(9), 60, gone)
    + dots(x + 2 * pair + colon)
    + strip(x + 2 * pair + 2 * colon, size, down(5), 10, gone) + strip(x + 2.5 * pair + 2 * colon, size, down(9), 1, gone);
}

/** The whole picture for one moment. `calm`: without the push and the clock, for people who asked for less motion */
export function picture(now = Date.now(), calm = false): string {
  const n = daysLeft(TARGET, now), gone = (now / 1000 + BAKU) % DAY, used = new Set<number>();
  let days = '', rules = '';
  for (let i = 0; i <= DAYS; i++) {
    const m = n - i, from = i * DAY - gone, to = from + DAY;
    days += `<g class="d${i}">${i === DAYS && m > 0 ? name() : day(m, used, i || calm ? -1 : (now / 1000) % 1)}${m > 0 && i < DAYS && !calm ? `<g class="clock">${clock(gone)}</g>` : ''}</g>`;
    const play = [i && `on 0s ${r(from)}s forwards`, i < DAYS && `off 0s ${r(to)}s forwards`].filter(Boolean).join(',');
    rules += `.d${i}{${i ? 'visibility:hidden;' : ''}animation:${play}}`;
  }
  const { glyphs } = FACES[800];
  const numbers = [...used].map((v) => {
    let pen = 0, edge = '', face = '';
    for (const d of String(v)) { edge += `<use href="#h${d}" x="${pen}"/>`; face += `<use href="#g${d}" x="${pen}"/>`; pen += glyphs[d][0]; }
    // a gap of orange keeps a number off what stands behind it
    return `<g id="n${v}"><g fill="${GROUND}" stroke="${GROUND}" stroke-width="90">${edge}</g>${face}</g>`;
  }).join('');
  const shapes = [...'0123456789'].map((d) => `<path id="h${d}" d="${glyphs[d][2]}"/><path id="g${d}" d="${glyphs[d][1]}"/><path id="c${d}" d="${FACES[600].glyphs[d][1]}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" fill="${INK}" stroke-linejoin="round">`
    + `<title>Countdown to ${EVENT.name}, ${FULL}, Baku</title>`
    + `<style>.a,.b,.c{fill:${GROUND};paint-order:stroke}.a{stroke:${INK};stroke-width:30}.b{stroke:#33200e;stroke-width:42}.c{stroke:#57300b;stroke-width:60}`
    + `.p{animation:hop 1s 6 both}.f .p{animation-name:nod}`
    + `@keyframes hop{0%,23%,to{transform:none}5%,18%{fill:${GROUND}}5.1%,17.9%{fill:${INK}}11.5%{transform:translateY(-120px)}}@keyframes nod{0%,23%,to{transform:none}11.5%{transform:translateY(-35px)}}`
    + [6, 10, 24].map((v) => `@keyframes s${v}{to{transform:translateY(-${v * 1000}px)}}`).join('')
    + `@keyframes on{to{visibility:visible}}@keyframes off{to{visibility:hidden}}${rules}`
    // without motion there are no seconds, and a clock that stands still would be wrong
    + `@media(prefers-reduced-motion:reduce){.p{animation:none}.clock{display:none}}</style>`
    + `<defs>${shapes}${numbers}</defs><rect width="${W}" height="${H}" rx="8" fill="${GROUND}"/>${days}</svg>`;
}

// Nobody may keep a copy: GitHub's proxy and the browser ask again every time
const FRESH = { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0', Pragma: 'no-cache', Expires: '0' };

/** It reads nothing but the method, so there is nothing to send it */
export const answer = (request: Request, calm = false) =>
  request.method === 'GET' || request.method === 'HEAD'
    ? new Response(request.method === 'HEAD' ? null : picture(Date.now(), calm), { headers: { ...FRESH, 'Content-Type': 'image/svg+xml; charset=utf-8' } })
    : new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });

export default { fetch: (request: Request): Response => answer(request) };
