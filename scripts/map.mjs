// Draws the venue map from OpenStreetMap: public/map.svg (streets) and src/assets/map.json (walking routes,
// pins and street labels). Run by hand when the venue changes: `node scripts/map.mjs`, or pass a saved
// Overpass JSON file. One unit of the drawing is one metre.
import fs from 'node:fs';

const BOX = { s: 40.3925, w: 49.8455, n: 40.407, e: 49.8755 };
const VENUE = 290818692;
// The middle of the north-east front. OpenStreetMap has no entrance node; the portico with the university's name
// was photographed 6 m from here (Wikimedia Commons, "Odlar Yurdu University.jpg") and the forecourt leads to it.
const DOOR = { lat: 40.397794, lon: 49.858031 };
const FORECOURT = 14014356921; // the point of the forecourt drive that is nearest to the door
// The gatehouse and the forecourt drive are tagged private, for cars. They belong to the venue, so people walk here.
const CAMPUS = new Set([1415404381, 1415404382, 1415404383, 1539018981, 1539018982, 1539018983, 1539018984]);
// Station exits on the street: Ganjlik exit 6 (the nearest one), Nariman Narimanov exit 1
const STATIONS = { ganjlik: 4860663059, narimanov: 4446636386 };
// The corners where one step of the description in src/data/venue.ts ends and the next one begins
const TURNS = {
  ganjlik: [[40.40137, 49.85785], [40.39852, 49.85912]],
  narimanov: [[40.39956, 49.86649], [40.40152, 49.86334], [40.39852, 49.85924]],
};
// Which streets get a name, where along the street (a point nearby), and for which route
const STREETS = [
  { name: 'Koroglu Rahimov St', osm: 'Koroğlu Rəhimov küçəsi', near: [40.4006, 49.8585], for: 'both', side: -1 },
  { name: 'Fatali Khan Khoyski Ave', osm: 'Fətəli Xan Xoyski prospekti', near: [40.4015, 49.8545], for: 'ganjlik', side: -1 },
  { name: 'Ashig Ali St', osm: 'Aşıq Alı küçəsi', near: [40.4001, 49.8617], for: 'narimanov', side: -1.2 },
  { name: 'Hasanoghlu St', osm: 'Həsənoğlu küçəsi', near: [40.4006, 49.8647], for: 'narimanov', side: -1 },
  { name: 'Tabriz St', osm: 'Təbriz küçəsi', near: [40.4007, 49.868], for: 'narimanov', side: 1.5 },
];

const area = `(${BOX.s},${BOX.w},${BOX.n},${BOX.e})`;
const QUERY = `[out:json][timeout:60];(way["highway"]${area};way["leisure"~"^(park|garden)$"]${area};way["building"]${area};);out body geom;`;

const load = async () => {
  if (process.argv[2]) return JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const r = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST', body: new URLSearchParams({ data: QUERY }), headers: { 'user-agent': 'static-map-build/1.0' },
  });
  if (!r.ok) throw new Error(`Overpass: ${r.status}`);
  return r.json();
};

const rad = Math.PI / 180;
const MY = 6371008.8 * rad;
const MX = MY * Math.cos(40.4 * rad);
const W = Math.round((BOX.e - BOX.w) * MX);
const H = Math.round((BOX.n - BOX.s) * MY);
const at = ({ lat, lon }) => [(lon - BOX.w) * MX, (BOX.n - lat) * MY];
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Distance from p to the segment a-b, and the nearest point on it */
const toSegment = (p, a, b) => {
  const l = gap(a, b) ** 2;
  const t = l && Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l));
  const q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  return { d: gap(p, q), q };
};
const toLine = (p, line) => Math.min(...line.slice(1).map((b, i) => toSegment(p, line[i], b).d));

/** How far along a line the point nearest to p is */
const along = (p, line) => {
  let best = Infinity, far = 0, answer = 0;
  line.slice(1).forEach((b, i) => {
    const { d, q } = toSegment(p, line[i], b);
    if (d < best) [best, answer] = [d, far + gap(line[i], q)];
    far += gap(line[i], b);
  });
  return answer;
};

/** Douglas-Peucker: drops points that change the line by less than `e` metres */
const simple = (pts, e) => {
  if (pts.length < 3) return pts;
  let far = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const { d } = toSegment(pts[i], pts[0], pts.at(-1));
    if (d > far) [far, k] = [d, i];
  }
  return far <= e ? [pts[0], pts.at(-1)] : [...simple(pts.slice(0, k + 1), e).slice(0, -1), ...simple(pts.slice(k), e)];
};
const draw = (pts, closed) => {
  let px, py, d = '';
  for (const [x, y] of pts.map((p) => p.map(Math.round))) {
    if (x === px && y === py) continue;
    d += !d ? `M${x} ${y}` : x === px ? `v${y - py}` : y === py ? `h${x - px}` : `l${x - px}${y < py ? '' : ' '}${y - py}`;
    [px, py] = [x, y];
  }
  return closed ? `${d}z` : d;
};
/** Joins ways that continue each other, so that the file needs fewer starts and no seams show */
const join = (lines) => {
  const key = (p) => p.map(Math.round).join();
  const open = lines.map((l) => [...l]);
  for (let i = 0; i < open.length; i++) {
    for (let j = i + 1; j < open.length; j++) {
      const [a, b] = [open[i], open[j]];
      if (key(a.at(-1)) === key(b[0])) a.push(...b.slice(1));
      else if (key(a.at(-1)) === key(b.at(-1))) a.push(...b.reverse().slice(1));
      else if (key(a[0]) === key(b.at(-1))) open[i] = [...b, ...a.slice(1)];
      else if (key(a[0]) === key(b[0])) open[i] = [...b.reverse(), ...a.slice(1)];
      else continue;
      open.splice(j, 1);
      j = i;
    }
  }
  return open;
};

const ways = (await load()).elements.filter((e) => e.type === 'way' && e.geometry);

// --- Walking routes: the cheapest way through the street network. Cost is metres, a little more where
// no footway is mapped. The printed length is always real metres. ---
const effort = ({ id, tags: { highway: h, access, foot } }) => {
  if (CAMPUS.has(id)) return 1;
  if (/no|private/.test(access) || foot === 'no' || /trunk|construction|busway|cycleway|proposed/.test(h)) return 0;
  return /footway|path|pedestrian|steps|living/.test(h) ? 1 : /residential|unclassified/.test(h) ? 1.1 : h === 'service' ? 1.25 : 1.3;
};
const place = {}, links = {};
const link = (a, b, c, what) => {
  const l = gap(place[a], place[b]);
  (links[a] ??= []).push({ to: b, l, c, what });
  (links[b] ??= []).push({ to: a, l, c, what });
};
for (const w of ways) {
  if (!w.tags.highway) continue;
  const c = effort(w);
  w.nodes.forEach((n, i) => {
    place[n] = at(w.geometry[i]);
    if (c && i) link(w.nodes[i - 1], n, c, /footway|path|steps|pedestrian/.test(w.tags.highway) ? 'footway' : w.tags.name ?? w.tags.highway);
  });
}
place.door = at(DOOR);
link(FORECOURT, 'door', 1, 'forecourt');

const walk = (from) => {
  const cost = { [from]: 0 }, back = {}, next = new Set([String(from)]);
  while (next.size) {
    const n = [...next].reduce((a, b) => (cost[a] <= cost[b] ? a : b));
    next.delete(n);
    if (n === 'door') break;
    for (const { to, l, c, what } of links[n] ?? []) {
      if (cost[n] + l * c >= (cost[to] ?? Infinity)) continue;
      cost[to] = cost[n] + l * c;
      back[to] = { n, l, what };
      next.add(String(to));
    }
  }
  if (!back.door) throw new Error(`No way from ${from} to the door`);
  const line = [place.door], legs = [];
  let metres = 0;
  for (let k = 'door'; k !== String(from); k = back[k].n) {
    const { n, l, what } = back[k];
    metres += l;
    line.unshift(place[n]);
    if (legs[0]?.what === what) legs[0].l += l; else legs.unshift({ what, l });
  }
  return { line, metres, legs };
};

/** The stairs of an exit can face away from the walk, and then the line would double back behind the pin.
 * It is drawn from the exit straight onto the pavement instead; the metres still count the whole way. */
const unhook = (line) => {
  for (let i = Math.min(line.length - 1, 12); i > 1; i--) {
    const { d, q } = toSegment(line[0], line[i - 1], line[i]);
    if (d < 9) return [line[0], q, ...line.slice(i)];
  }
  return line;
};

const building = ways.find((w) => w.id === VENUE).geometry.map(at);
const routes = {};
for (const [name, exit] of Object.entries(STATIONS)) {
  const { line: full, metres, legs } = walk(exit);
  const line = unhook(full);
  const xs = [...line, ...building].map((p) => p[0]), ys = [...line, ...building].map((p) => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round);
  // For each step: how far along the drawn line it ends, and its real length
  const short = simple(line, 1), long = (l, [lat, lon]) => along(at({ lat, lon }), l);
  let before = 0;
  const steps = [...TURNS[name], [DOOR.lat, DOOR.lon]].map((turn) => {
    const upTo = Math.round(long(full, turn) / 10) * 10, step = { end: Math.round(long(short, turn)), metres: upTo - before };
    before = upTo;
    return step;
  });
  routes[name] = { metres: Math.round(metres / 10) * 10, minutes: Math.round(metres / 80), d: draw(simple(line, 1)), start: line[0].map(Math.round), box, steps };
  console.log(`${name}: ${metres.toFixed(0)} m, ${(metres / 80).toFixed(1)} min: ${legs.map((l) => `${l.what} ${l.l.toFixed(0)}`).join(' > ')}`);
  routes[name].line = line;
}

// --- Streets, parks and the buildings along the way ---
const both = Object.values(routes).map((r) => r.line);
const layer = { small: [], middle: [], big: [] };
let parks = '', houses = '', venue = '';
for (const { id, tags, geometry } of ways) {
  const pts = geometry.map(at);
  if (id === VENUE) venue = draw(simple(pts, 0.5), true);
  else if (tags.leisure) parks += draw(simple(pts, 2), true);
  else if (tags.building) {
    const size = Math.abs(pts.reduce((s, p, i) => s + p[0] * (pts[i + 1] ?? pts[0])[1] - p[1] * (pts[i + 1] ?? pts[0])[0], 0)) / 2;
    if (size > 150 && both.some((l) => toLine(pts[0], l) < 110)) houses += draw(simple(pts.slice(0, -1), 1.5), true);
  } else {
    const h = tags.highway;
    const kind = /^(trunk|primary)/.test(h) ? 'big' : /^(secondary|tertiary)/.test(h) ? 'middle' : /^(residential|unclassified|living_street)$/.test(h) || CAMPUS.has(id) ? 'small' : '';
    if (kind && !tags.tunnel) layer[kind].push(pts);
  }
}
const road = (kind, w) => `<path d="${join(layer[kind]).map((l) => draw(simple(l, 1.5))).join('')}" stroke-width="${w}"/>`;
fs.writeFileSync('public/map.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`
  // Parks are a screen of dots, like every picture on the site
  + '<pattern id="p" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6.5" cy="6.5" r="3.4" fill="#c3c5b9"/></pattern>'
  + `<path fill="url(#p)" d="${parks}"/><path fill="#d8d8d2" d="${houses}"/>`
  + '<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">'
  + `${road('small', 6)}${road('middle', 10)}${road('big', 13)}</g></svg>\n`);

const streets = STREETS.map(({ name, osm, near, for: route, side }) => {
  const p = at({ lat: near[0], lon: near[1] });
  let best = { d: Infinity };
  for (const w of ways) {
    if (w.tags.name !== osm) continue;
    const pts = w.geometry.map(at);
    pts.slice(1).forEach((b, i) => {
      const hit = toSegment(p, pts[i], b);
      if (hit.d < best.d) best = { ...hit, a: pts[i], b };
    });
  }
  let turn = Math.atan2(best.b[1] - best.a[1], best.b[0] - best.a[0]) / rad;
  if (turn > 90) turn -= 180;
  if (turn < -90) turn += 180;
  return { name, for: route, side, x: Math.round(best.q[0]), y: Math.round(best.q[1]), turn: Math.round(turn) };
});
for (const r of Object.values(routes)) delete r.line;
fs.writeFileSync('src/assets/map.json', `${JSON.stringify({ w: W, h: H, door: place.door.map(Math.round), foot: [Math.round(building.reduce((n, p) => n + p[0], 0) / building.length), Math.round(Math.max(...building.map((p) => p[1])))], coords: [DOOR.lat, DOOR.lon], venue, routes, streets }, null, 1)}\n`);
for (const f of ['public/map.svg', 'src/assets/map.json']) console.log(`${f}: ${fs.statSync(f).size} bytes`);
