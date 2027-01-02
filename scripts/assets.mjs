// Draws the pictures that come from code, so they always match the site:
//   public/baki.svg   the Baku skyline
//   public/cover.jpg  the picture shown when somebody shares the link
//   src/lib/land.js   land dots of the globe (only when missing)
// Run it after changing the skyline, the globe or the logos: `npm run assets`.
// The date on the cover is typed below, change it there when the day is known.
import fs from 'node:fs';
import { createRequire } from 'node:module';

if (!fs.existsSync('src/lib/land.js')) {
  const { feature } = await import('topojson-client'), { geoContains } = await import('d3-geo');
  const world = JSON.parse(fs.readFileSync(createRequire(import.meta.url).resolve('world-atlas/land-110m.json'), 'utf8'));
  const land = feature(world, world.objects.land), n = 16000, bits = Buffer.alloc(n / 8);
  for (let i = 0; i < n; i++) {
    const lat = (Math.asin(1 - (2 * (i + 0.5)) / n) * 180) / Math.PI, lon = ((i * 137.50776405) % 360) - 180;
    if (lat > -60 && geoContains(land, [lon, lat])) bits[i >> 3] |= 1 << (i & 7);
  }
  fs.writeFileSync('src/lib/land.js', `export default ${JSON.stringify({ n, bits: bits.toString('base64') })};\n`);
}

const { createCanvas, GlobalFonts, Path2D, loadImage } = await import('@napi-rs/canvas');
globalThis.Path2D = Path2D;
const { HOME, drawGlobe } = await import('../src/lib/globe.js'), { paintSkyline, skylineSvg } = await import('../src/lib/skyline.js');
const BG = '#131416', HOT = '#fb8a1c', LINE = '#c9cace', INK = '#ffffff';

fs.writeFileSync('public/baki.svg', skylineSvg(LINE, HOT, BG));

// 2000 × 1050, the same composition as the hero: the globe rises behind the city
const W = 2000, H = 1050, GROUND = 930;
for (const w of [500, 700]) GlobalFonts.register(fs.readFileSync(`node_modules/@fontsource/geologica/files/geologica-latin-${w}-normal.woff2`), `G${w}`);
const cv = createCanvas(W, H), c = cv.getContext('2d');
c.fillStyle = BG; c.fillRect(0, 0, W, H);
drawGlobe(c, { cx: 1400, cy: 500, R: 440, lon: HOME.lon, lat: HOME.lat, t: 0.8, ink: INK, hot: HOT, core: INK, ball: ['#34373d', '#191b1e'], active: -2 });
const k = 1.62;
c.save(); c.translate(W - 893 * k, GROUND); c.scale(k, k); c.translate(-29, -640); paintSkyline(c, LINE, HOT, BG); c.restore();
c.fillStyle = BG; c.fillRect(0, GROUND, W - 893 * k, H - GROUND); c.fillStyle = LINE; c.fillRect(0, GROUND - 1, W - 890 * k, 2.6);

const text = (t, x, y, size, weight, color = INK) => { c.font = `${size}px G${weight}`; c.fillStyle = color; c.fillText(t, x, y); };
c.letterSpacing = '-5px'; text('AWS Student', 86, 190, 124, 700); text('Community Day', 86, 310, 124, 700); c.letterSpacing = '0px';
text('April 2027', 92, 402, 44, 700, HOT); text('Odlar Yurdu University, Baku', 92, 460, 44, 500);
const logos = await Promise.all(['oyu-white-160.webp', 'inkubasiya-160.webp', 'aws-sbg-white.svg'].map((f) => loadImage(`public/logo/${f}`)));
let x = 92;
logos.forEach((m, i) => { const h = i < 2 ? 96 : 80, w = (h * m.width) / m.height; c.drawImage(m, x, 560 - h / 2, w, h); x += w + 26; });
fs.writeFileSync('public/cover.jpg', await cv.encode('jpeg', 86));
console.log('public/baki.svg, public/cover.jpg');
