// Dotted globe with lines from Baku to the AWS regions
import land from './land.js';

// [name, region code, longitude, latitude, draw a line]
export const CITIES = [
  ['Frankfurt', 'eu-central-1', 8.68, 50.11, 1], ['Stockholm', 'eu-north-1', 18.07, 59.33, 1], ['Bahrain', 'me-south-1', 50.58, 26.07, 1],
  ['Mumbai', 'ap-south-1', 72.88, 19.08, 1], ['Tel Aviv', 'il-central-1', 34.78, 32.08, 1], ['London', 'eu-west-2', -0.13, 51.51, 1],
  ['Ireland', 'eu-west-1', -6.26, 53.35, 1], ['Milan', 'eu-south-1', 9.19, 45.46, 1], ['Cape Town', 'af-south-1', 18.42, -33.92, 1],
  ['Singapore', 'ap-southeast-1', 103.82, 1.35, 1], ['UAE', 'me-central-1', 55.27, 25.2, 1], ['Hyderabad', 'ap-south-2', 78.48, 17.38, 1],
  ['Spain', 'eu-south-2', -0.88, 41.65, 1], ['Malaysia', 'ap-southeast-5', 101.69, 3.14, 1], ['Paris', 'eu-west-3', 2.35, 48.86],
  ['Zurich', 'eu-central-2', 8.54, 47.38], ['Tokyo', 'ap-northeast-1', 139.7, 35.7], ['Osaka', 'ap-northeast-3', 135.5, 34.7],
  ['Seoul', 'ap-northeast-2', 127, 37.5], ['Hong Kong', 'ap-east-1', 114.2, 22.3], ['Taipei', 'ap-east-2', 121.5, 25], ['Jakarta', 'ap-southeast-3', 106.8, -6.2],
  ['Thailand', 'ap-southeast-7', 100.5, 13.75], ['Sydney', 'ap-southeast-2', 151.2, -33.9], ['Melbourne', 'ap-southeast-4', 145, -37.8], ['New Zealand', 'ap-southeast-6', 174.8, -36.8],
  ['N. Virginia', 'us-east-1', -77.4, 38.9], ['Ohio', 'us-east-2', -83, 40], ['N. California', 'us-west-1', -121.9, 37.4], ['Oregon', 'us-west-2', -119.7, 45.8],
  ['Canada', 'ca-central-1', -73.6, 45.5], ['Calgary', 'ca-west-1', -114.1, 51], ['Mexico', 'mx-central-1', -100.4, 20.6], ['São Paulo', 'sa-east-1', -46.6, -23.5],
];
export const HOME = { lon: 50, lat: 22 };
const RAD = Math.PI / 180, vec = (lon, lat) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const BAKU = vec(49.87, 40.41), NODES = CITIES.map((c) => vec(c[2], c[3]));
/** The point at part s, 0..1, of the line from Baku to B. It rises above the ball, so it can be longer than 1 */
const above = (B, s) => {
  const w = Math.acos(BAKU[0] * B[0] + BAKU[1] * B[1] + BAKU[2] * B[2]);
  const k = (1 + 0.2 * w * Math.sin(Math.PI * s)) / Math.sin(w), m = Math.sin((1 - s) * w) * k, n = Math.sin(s * w) * k;
  return [0, 1, 2].map((j) => BAKU[j] * m + B[j] * n);
};
// worked out once: in a frame the points are only turned
const LINES = CITIES.map((c, i) => (c[4] ? Array.from({ length: 41 }, (_, s) => above(NODES[i], s / 40)) : null));
let dots = null;
const load = () => {
  const s = atob(land.bits); dots = [];
  for (let i = 0; i < land.n; i++) if (s.charCodeAt(i >> 3) & (1 << (i & 7))) dots.push(vec(((i * 137.50776405) % 360) - 180, Math.asin(1 - (2 * (i + 0.5)) / land.n) / RAD));
};

/** Points of land on the unit sphere, [x, y, z] each */
export const landDots = () => { if (!dots) load(); return dots; };

// linesOnly: skips the ball and the land dots (the hero draws those with WebGL)
// o: { linesOnly, cx, cy, R, lon, lat, t, ink, hot, core, ball: [light, dark], ptr, active }
export function drawGlobe(c, o) {
  if (!dots) load();
  const { cx, cy, R } = o, u = R / 455, cl = Math.cos(o.lon * RAD), sl = Math.sin(o.lon * RAD), ca = Math.cos(o.lat * RAD), sa = Math.sin(o.lat * RAD);
  const rot = ([x, y, z]) => { const x1 = x * cl - z * sl, z1 = x * sl + z * cl; return [x1, y * ca - z1 * sa, y * sa + z1 * ca]; };
  const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  if (!o.linesOnly) {
  const g = c.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R); g.addColorStop(0, o.ball[0]); g.addColorStop(1, o.ball[1]); disc(cx, cy, R, g);
  const p = new Path2D();
  for (const v of dots) {
    // rot(v) without a new list for each of 4,000 dots
    const z1 = v[0] * sl + v[2] * cl, z = v[1] * sa + z1 * ca; if (z < 0.03) continue;
    const x = v[0] * cl - v[2] * sl, y = v[1] * ca - z1 * sa;
    let px = cx + x * R, py = cy - y * R; const r = (1.4 + 2.7 * z) * u;
    if (o.ptr && o.ptr.f > 0.01) { const dx = px - o.ptr.x, dy = py - o.ptr.y, q = 130 * u, d = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - d / q) ** 2 * o.ptr.f * 20 * u; px += (dx / d) * k; py += (dy / d) * k; }
    p.moveTo(px + r, py); p.arc(px, py, r, 0, 7);
  }
  c.fillStyle = o.ink; c.fill(p);
  }
  const seen = []; c.lineCap = 'round'; c.lineWidth = 3.4 * u;
  NODES.forEach((B, i) => {
    const end = rot(B);
    if (CITIES[i][4]) {
      c.strokeStyle = o.hot; c.beginPath(); let pen = false;
      for (const v of LINES[i]) { const [x, y, z] = rot(v); if (z < 0 && x * x + y * y < 1) { pen = false; continue; } if (pen) c.lineTo(cx + x * R, cy - y * R); else c.moveTo(cx + x * R, cy - y * R); pen = true; }
      c.stroke();
      const f = rot(above(B, (o.t * 0.2 + i * 0.137) % 1)); if (f[2] > 0) disc(cx + f[0] * R, cy - f[1] * R, 6 * u, o.core);
    }
    if (end[2] > 0.05) { const x = cx + end[0] * R, y = cy - end[1] * R; disc(x, y, (o.active === i ? 14 : 8.5) * u, o.hot); if (o.active === i) disc(x, y, 6 * u, o.core); seen.push([i, x, y]); }
  });
  const b = rot(BAKU);
  if (b[2] > 0) { const x = cx + b[0] * R, y = cy - b[1] * R; disc(x, y, 17 * u, o.hot); disc(x, y, 7.5 * u, o.core); seen.push([-1, x, y]); }
  return seen;
}
