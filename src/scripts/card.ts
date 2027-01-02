// The share card: reads the form, draws the card and its small versions, hands over the file.
// Loaded when the visitor comes near the section.
import { CARD, type Colour, type Design, type Shape } from '@/data/share';
import { SIZES, fonts, logos, skyline, type Logos } from '@/lib/art';
import { ALL, MOVES, TONE, paint, prepare, skylineOf, type Photo } from '@/lib/cards';
import { choice } from './choice';
import { canShare, png, save, share } from './give';
import { quiet, still } from './quiet';

const AWAKE = 5000, SMALL = 1 / 3, STILL = 0.6;
const form = document.querySelector<HTMLFormElement>('#card form')!, $ = <E extends HTMLElement>(s: string) => form.querySelector<E>(s)!;
const name = $<HTMLInputElement>('[name=name]'), friend = $<HTMLInputElement>('[name=friend]'), say = $('.say'), wrong = $('.wrong'), view = $('.view');
const big = $<HTMLCanvasElement>('.stage canvas'), c = big.getContext('2d')!, small = [...form.querySelectorAll<HTMLCanvasElement>('.strip canvas')];
const tone = { ...TONE }, cities = new Map<string, HTMLCanvasElement>();
let design = ALL[0], verb = $('[data-choice=verb] [aria-pressed=true]').textContent!, shape: Shape = 'post', photo: Photo | null = null, set: Logos | null = null;
/** The card's own clock, stands still while it rests */
let time = STILL;
const ptr = { x: 0, y: 0, f: 0, on: false };

const plan = (): string[] => { try { const ids: unknown = JSON.parse(localStorage.getItem('scd-plan')!); return Array.isArray(ids) ? ids : []; } catch { return []; } };
const options = (id: Design) => ({ name: name.value, friend: friend.value, verb, shape, photo, logos: set, colour: tone[id], city: id === 'baku' ? (cities.get(skylineOf(tone.baku).join()) ?? null) : null, plan: plan(), t: STILL });

// --- drawing: the large card with the next frame, the small ones one per frame after a short rest
let frame = 0, rest = 0, row: HTMLCanvasElement[] = [], raf = 0;
const now = () => { frame = 0; paint(c, design, { ...options(design), t: time, ptr }); };
const next = () => {
  if (!still()) { raf = 0; later(); return; }
  const cv = row.shift();
  if (!cv) { raf = 0; return; }
  const id = ALL[small.indexOf(cv)], [w, h] = SIZES[shape], k = cv.getContext('2d')!;
  if (cv.height !== Math.round(h * SMALL)) { cv.width = w * SMALL; cv.height = h * SMALL; }
  k.setTransform(SMALL, 0, 0, SMALL, 0, 0); paint(k, id, options(id));
  raf = requestAnimationFrame(next);
};
let ready = false;
const later = (wait = 250) => { clearTimeout(rest); if (!ready) return; rest = window.setTimeout(() => { row = [...small]; if (!raf) raf = requestAnimationFrame(next); }, wait); };
const refresh = (wait?: number) => {
  if (!frame) frame = requestAnimationFrame(now);
  later(wait);
  const who = name.value.trim();
  big.setAttribute('aria-label', `${CARD.alt}: ${$(`[value=${design}]`).textContent}, ${verb}${who && `, ${who}`}`);
};
/** The skyline in the colours of the card "baku". Each one is drawn once and then kept */
const scenery = async () => {
  const colors = skylineOf(tone.baku), key = colors.join();
  if (!cities.has(key)) { cities.set(key, await skyline(...colors)); refresh(); }
};
const gone = () => { say.textContent = CARD.failed; };

// the plan can change while the card waits
addEventListener('scd-plan', () => { if (design === 'lineup') refresh(); else later(900); });

// --- the globe and the invitation move for a few seconds when they appear or are touched, then rest
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let loop = 0, last = 0, until = 0, seen = false;
const turn = (at: number) => {
  const pace = Math.max(0, Math.min(1, (until - at) / 1200));
  if (!seen || !MOVES.includes(design) || (!pace && ptr.f < 0.01)) { loop = 0; ptr.f = 0; return; }
  loop = requestAnimationFrame(turn);
  if (at - last < 32) return;
  time += (Math.min(at - last, 50) / 1000) * pace; last = at;
  ptr.f += ((ptr.on ? pace : 0) - ptr.f) * 0.2;
  cancelAnimationFrame(frame); now();
};
const wake = () => { if (calm) return; until = performance.now() + AWAKE; if (seen && !loop) loop = requestAnimationFrame(turn); };
new IntersectionObserver((list) => { seen = list.at(-1)!.isIntersecting; if (seen) wake(); }, { threshold: 0.3 }).observe(big);
for (const type of ['pointermove', 'pointerdown'] as const) big.addEventListener(type, (e) => {
  const b = big.getBoundingClientRect();
  ptr.x = ((e.clientX - b.left) / b.width) * big.width; ptr.y = ((e.clientY - b.top) / b.height) * big.height; ptr.on = true; wake();
});
for (const type of ['pointerleave', 'pointercancel'] as const) big.addEventListener(type, () => { ptr.on = false; });

// --- the form
/** Capital letters may be in another font file than the small ones */
const letters = () => { const all = `Aa${name.value}${friend.value}`; return fonts(all + all.toLocaleUpperCase('az')); };
form.addEventListener('input', (e) => {
  if (e.target === name || e.target === friend) {
    until = 0; say.textContent = wrong.textContent = ''; name.removeAttribute('aria-invalid');
    refresh();
    // letters outside the basic alphabet are in other font files
    letters().then(() => refresh(), () => {});
  }
});
const pickColour = choice($('[data-choice=colour]'), (v) => { tone[design] = v as Colour; refresh(); scenery().catch(gone); });
const show = (id: Design) => {
  design = id; pickColour(tone[id]);
  $('.hint').textContent = (!(id === 'photo' && photo) && CARD.hints[id]) || '';
  $('.friend').hidden = id !== 'invite';
  $('.move').hidden = id !== 'photo' || !photo;
  refresh(600); wake();
};
const pickDesign = choice($('[data-choice=design]'), (v) => {
  show(v as Design);
  // on a phone the new field opens behind the button at the bottom: the page moves up by what is missing
  if (v === 'invite') $('.friend').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
});
choice($('[data-choice=verb]'), (v) => { verb = v; refresh(); });
choice($('[data-choice=shape]'), (v) => { shape = v as Shape; view.dataset.shape = v; [big.width, big.height] = SIZES[shape]; refresh(); });

const file = $<HTMLInputElement>('[type=file]');
file.addEventListener('change', async () => {
  const f = file.files?.[0];
  file.value = ''; // so that the same photo can be chosen again
  if (!f) return;
  try {
    // phone photos are huge, the card needs 1600 px at most
    const full = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(full.width, full.height));
    const img = await createImageBitmap(full, { resizeWidth: Math.round(full.width * k), resizeHeight: Math.round(full.height * k), resizeQuality: 'high' });
    full.close(); photo?.img.close();
    photo = { img, at: img.height > img.width ? 0.25 : 0.5 };
    $<HTMLInputElement>('[type=range]').value = String(photo.at * 100);
    $('.photo span').textContent = CARD.photo2; say.textContent = '';
    pickDesign('photo'); show('photo');
  } catch { say.textContent = CARD.bad; }
});
$('[type=range]').addEventListener('input', (e) => { photo!.at = Number((e.target as HTMLInputElement).value) / 100; refresh(); });

/** The finished card. Without a name there is none: the field gets the focus and the reason is said */
const finished = async () => {
  const [w, h] = SIZES[shape], cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  // without the graphics card, see games/share.ts
  paint(cv.getContext('2d', { willReadFrequently: true })!, design, { ...options(design), t: time });
  return png(cv, 'aws-scd-odlar-yurdu.png');
};
const named = () => { if (name.value.trim()) return true; wrong.textContent = CARD.empty; name.setAttribute('aria-invalid', 'true'); name.focus(); return false; };
const phone = canShare(), copy = $('[data-copy]');
if (phone) $('[type=submit]').textContent = CARD.share;
else if ('ClipboardItem' in window && navigator.clipboard) copy.hidden = false;
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!named()) return;
  try {
    const f = await finished(), how = phone ? await share(f) : (save(f), 'saved');
    say.textContent = how && CARD[how];
  } catch { say.textContent = CARD.broken; }
});
copy.addEventListener('click', () => {
  if (!named()) return;
  // Safari wants the promise, not the finished picture
  navigator.clipboard.write([new ClipboardItem({ 'image/png': finished() })]).then(() => { say.textContent = CARD.copied; }, () => { say.textContent = CARD.broken; });
});

// a name typed before this code came is kept
// the small cards are drawn once, when everything they need is here
quiet().then(letters).then(() => prepare(verb)).catch(() => {}).then(() => { refresh(); return logos(); }).then(async (l) => { set = l; await quiet(); return scenery(); }).catch(gone).then(() => { ready = true; refresh(0); });
