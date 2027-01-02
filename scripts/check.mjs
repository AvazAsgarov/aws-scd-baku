// Checks the built site: npm run build && npm run check:site
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { EVENT } from '../src/data/event.ts';

const KB = 1024;
const BUDGET = { script: 10.5 * KB, style: 14 * KB, html: 13 * KB }; // of one page at its start, compressed
const ALL_SCRIPTS = 55 * KB; // together, with what loads later
const errors = [];
const pages = globSync('dist/**/*.html').map((file) => file.replaceAll('\\', '/'));
if (!pages.includes('dist/index.html')) throw new Error('No dist/index.html. Run npm run build first.');

const html = new Map(pages.map((file) => [file, readFileSync(file, 'utf8')]));
const find = (path) => [`dist${path}`, `dist${path}.html`, `dist${path}/index.html`].find((f) => existsSync(f) && statSync(f).isFile());
const gzip = (text) => gzipSync(text).length;
/** A script and every script it imports at its start. Those it loads later with import() are not in the list */
const withImports = (file, list = new Set()) => {
  if (list.has(file)) return list;
  list.add(file);
  for (const [, name] of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*["'`]\.\/([^"'`]+\.js)["'`]/g)) withImports(`dist/_astro/${name}`, list);
  return list;
};

for (const [file, text] of html) {
  const fail = (what) => errors.push(`${file}: ${what}`);
  const code = [...text.matchAll(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/g)];
  const markup = text.replace(/<(script|style)\b([^>]*)>[\s\S]*?<\/\1>/g, '<$1$2></$1>');
  // what the page loads at its start. A <template> waits for a press
  const size = { script: 0, style: 0, html: gzip(markup) }, scripts = new Set(), later = [...markup.matchAll(/<template\b[\s\S]*?<\/template>/g)].join();
  for (const [, name, attributes, inline] of code) if (!/src=/.test(attributes)) size[name] += gzip(inline);
  // The minifier must not put a scroll timeline into "animation", browsers ignore such a line
  if (code.some(([, name, , css]) => name === 'style' && /animation:[^;}]*\s--/.test(css))) fail('a scroll timeline is inside "animation"');
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) if (ids.indexOf(id) !== ids.lastIndexOf(id)) fail(`the id "${id}" is there twice`);
  if (/<[a-z][^>]*\son[a-z]+=/.test(markup)) fail('the security policy blocks inline event handlers, use addEventListener');
  if (/<img(?![^>]*\salt)[^>]*>/.test(markup)) fail('a picture has no alt');
  if (!markup.includes('content-security-policy')) fail('no content security policy');

  for (const [, address] of markup.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (address.startsWith('http:')) fail(`not a secure address: ${address}`);
    if (!/^[/#]/.test(address) || address.startsWith('/_vercel/')) continue;
    const [path, hash] = address.split('#');
    const target = path ? find(path === '/' ? '/index' : path) : file;
    if (!target) fail(`broken link ${address}`);
    else if (hash && !html.get(target)?.includes(`id="${hash}"`)) fail(`nothing has the id of ${address}`);
    if (target?.endsWith('.css')) size.style += gzip(readFileSync(target));
    if (target?.endsWith('.js') && !later.includes(address)) withImports(target, scripts);
  }
  for (const script of scripts) size.script += gzip(readFileSync(script));
  for (const [what, bytes] of Object.entries(size)) if (bytes > BUDGET[what]) fail(`${what}: ${(bytes / KB).toFixed(1)} KB, the budget is ${BUDGET[what] / KB} KB`);
  console.log(file, Object.entries(size).map(([what, bytes]) => `${what} ${(bytes / KB).toFixed(1)} KB`).join(', '));
}
for (const file of ['dist/index.html', 'dist/sitemap.xml', 'dist/robots.txt'])
  if (!readFileSync(file, 'utf8').includes(EVENT.url)) errors.push(`${file}: does not contain ${EVENT.url}`);

const all = globSync('dist/_astro/*.js').reduce((sum, file) => sum + gzip(readFileSync(file)), 0);
if (all > ALL_SCRIPTS) errors.push(`all scripts: ${(all / KB).toFixed(1)} KB, the budget is ${ALL_SCRIPTS / KB} KB`);
console.log(`all scripts, with those that load later: ${(all / KB).toFixed(1)} KB`);

// Astro scopes classes, not keyframes: the same name in two components would break one of them
const keyframes = globSync('src/components/*.astro').flatMap((file) => readFileSync(file, 'utf8').match(/@keyframes [\w-]+/g) ?? []);
for (const name of keyframes) if (keyframes.indexOf(name) !== keyframes.lastIndexOf(name)) errors.push(`two components use ${name}`);

if (errors.length) {
  console.error(`\n${errors.length} problems:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log('No problems.');
