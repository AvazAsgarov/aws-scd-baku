// Draws the small README pictures from the data of the site: the two buttons, the strip of sponsors and the three marks
// of "Where we are". Run it when registration, the date or a sponsor changes: node docs/images/make.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { EVENT } from '../../src/data/event.ts';
import { SPONSORS } from '../../src/data/sponsors.ts';
import { width, write } from '../../api/_type.ts';

const INK = '#131416', ORANGE = '#fb8a1c', GREY = '#e8e8e4';
const save = (name, w, h, label, body) =>
  writeFileSync(`docs/images/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${h}" viewBox="0 0 ${Math.round(w)} ${h}" role="img"><title>${label}</title>${body}</svg>\n`);

// The same words as on the site, see `join` in src/data/text.ts. Ink on orange and ink on grey can be read on a light and on a dark page
const button = (name, label, ground) => {
  const size = 18, w = width(label, 600, -0.01) * size + 52;
  save(name, w, 52, label, `<rect width="${Math.round(w)}" height="52" rx="6" fill="${ground}"/><g fill="${INK}">${write(label, 26, 32.5, size, 600, -0.01)}</g>`);
};
button('button-join', EVENT.registerUrl ? 'Register' : EVENT.date ? 'Follow on Luhive' : 'Get the date on Luhive', ORANGE);
button('button-site', 'Open the site', GREY);

// Sponsors' logos are made for white, so on a dark page they need it behind all of them. Like on the site, a wide logo gets less height
const W = 1200, EDGE = 56, GAP = 72, AREA = 27000, NAME = 46;
const all = SPONSORS.map((s, i) => {
  if (!s.logo.endsWith('.svg')) throw new Error(`${s.logo}: the strip of sponsors needs an SVG`);
  const h = Math.min(120, Math.sqrt((AREA * s.h) / s.w)) * (s.name ? 0.75 : 1), w = (h * s.w) / s.h;
  // every logo keeps its own colours under its own names
  const art = readFileSync(`public/logo/${s.logo}`, 'utf8').replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '').trim()
    .replace(/\bid="/g, `id="s${i}-`).replace(/url\(#/g, `url(#s${i}-`).replace(/href="#/g, `href="#s${i}-`);
  const box = art.match(/viewBox="[^"]+"/)?.[0] ?? `viewBox="0 0 ${s.w} ${s.h}"`, fill = art.match(/<svg[^>]*?(\sfill="[^"]+")/)?.[1] ?? '';
  const inside = art.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return { w: w + (s.name ? 20 + width(s.name) * NAME : 0), draw: (x, y) =>
    `<svg x="${x.toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" ${box}${fill}>${inside}</svg>${s.name ? `<g fill="${INK}">${write(s.name, x + w + 20, y + NAME * 0.36, NAME)}</g>` : ''}` };
});
const rows = [[]];
for (const one of all) {
  const row = rows.at(-1), long = row.reduce((sum, o) => sum + o.w + GAP, 0);
  if (row.length && long + one.w > W - 2 * EDGE) rows.push([one]); else row.push(one);
}
const ROW = 190, H = rows.length * ROW;
save('sponsors', W, H, SPONSORS.map((s) => s.name || s.alt).join(', '), `<rect width="${W}" height="${H}" rx="8" fill="#fff"/>` + rows.map((row, i) => {
  const free = W - 2 * EDGE - row.reduce((sum, o) => sum + o.w, 0), gap = row.length > 1 ? Math.min(free / (row.length - 1), 140) : 0;
  let x = EDGE;
  return row.map((o) => { const art = o.draw(x, ROW * (i + 0.5)); x += o.w + gap; return art; }).join('');
}).join(''));

// A full dot, a half one and an empty one. Grey and orange can be seen on both themes
const mark = (name, label, body) => save(name, 16, 16, label, body);
mark('mark-settled', 'Settled', `<circle cx="8" cy="8" r="7" fill="${ORANGE}"/>`);
mark('mark-started', 'Started', `<circle cx="8" cy="8" r="6" fill="none" stroke="${ORANGE}" stroke-width="2"/><path d="M8 2a6 6 0 0 0 0 12z" fill="${ORANGE}"/>`);
mark('mark-next', 'Next', '<circle cx="8" cy="8" r="6" fill="none" stroke="#8b8c89" stroke-width="2"/>');
