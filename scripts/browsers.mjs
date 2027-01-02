// Opens the built site in Firefox and WebKit (the engine of Safari) and fails on an error.
// CI runs it after the build: node scripts/browsers.mjs [folder for screenshots]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { firefox, webkit } from 'playwright';

const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg' };

// The same addresses as on Vercel: /rules is rules.html, an unknown one is 404.html
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  const found = [join('dist', path), join('dist', `${path}.html`), join('dist', path, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
  const file = found ?? 'dist/404.html';
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'text/plain' });
  res.end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const problems = [];
const visit = async (browser, name, width) => {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: width < 500 });
  const page = await context.newPage();
  const say = (text) => problems.push(`${name} ${width}: ${text}`);
  page.on('pageerror', (e) => say(e.message));
  // The browser itself reports the 404 status of the page that is meant to be missing
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) say(m.text()); });
  for (const path of ['/', '/rules', '/missing']) {
    await page.goto(base + path);
    await page.waitForTimeout(800);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0, i = 0; y < height; y += 700, i++) {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(350);
      if (shots) await page.screenshot({ path: join(shots, `${name}-${width}${path.replace('/', '-')}-${String(i).padStart(2, '0')}.png`) });
    }
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) say(`${path} scrolls ${wide} px sideways`);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc || i.src));
    for (const src of broken) say(`${path} has a broken picture: ${src}`);
    if (!(await page.locator('h1').first().isVisible())) say(`${path} has no visible heading`);
  }
  await context.close();
};

await Promise.all(Object.entries({ firefox, webkit }).map(async ([name, type]) => {
  const browser = await type.launch();
  for (const width of [390, 1440]) await visit(browser, name, width);
  await browser.close();
}));
server.close();
for (const p of problems) console.error(p);
console.log(problems.length ? `${problems.length} problems` : 'Firefox and WebKit: no problems');
process.exitCode = problems.length ? 1 : 0;
