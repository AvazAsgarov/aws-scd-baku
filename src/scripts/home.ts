// What the home page runs, and when. Only the hero starts with the page. The code of everything below it comes with the
// first sign of the visitor: a scroll, a key or the pointer. So a phone draws the page before it reads code nobody needs yet.
import { load } from './games/load';
import { heroDays } from './days';
import { quiet } from './quiet';
import './globe';

heroDays();
load(document.querySelector<HTMLButtonElement>('[data-baku]')!);

const flames = () => import('./flames');
/** The schedule is first, because people tap there soonest. Each one starts its own work when its section comes into view */
const SECTIONS = [() => import('./schedule'), () => import('./crowd'), () => import('./countdown'), () => import('./sign'), () => import('./venue'), flames];
const SIGNS = ['scroll', 'pointermove', 'pointerdown', 'keydown', 'click'];
/** Until the browser has nothing better to do */
const pause = () => new Promise<void>((go) => { if ('requestIdleCallback' in window) requestIdleCallback(() => go(), { timeout: 300 }); else setTimeout(go); });
/** The first one at once, the others each in a pause of its own */
const wake = async () => {
  for (const type of SIGNS) removeEventListener(type, wake);
  while (SECTIONS.length) {
    // the next one does not wait for this download, on a slow line that would take seconds
    SECTIONS.shift()!().catch(() => {});
    await pause();
  }
};
/** Lays out the sections the first picture did without, see pages/index.astro */
const root = document.documentElement, parts = root.classList.contains('fresh') ? document.querySelectorAll<HTMLElement>('main > *, footer') : [];
const whole = () => { root.classList.remove('fresh'); for (const type of SIGNS) removeEventListener(type, whole, true); };
// at once when somebody acts, and before the page answers them: a jump needs the real heights
for (const type of SIGNS) addEventListener(type, whole, { passive: true, capture: true });
const unfold = async () => {
  for (const part of parts) { await pause(); part.style.contentVisibility = 'visible'; part.getBoundingClientRect(); }
  whole();
  for (const part of parts) part.style.contentVisibility = '';
};
const ready = () => {
  // it looks at the place of something inside a section, so the sections have to be there
  unfold().then(watchEnd);
  for (const type of SIGNS) addEventListener(type, wake, { passive: true });
  // a screen so high that the next section is already on it, or an address that opened the page further down
  new IntersectionObserver((list, io) => { if (list.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) { io.disconnect(); wake(); } }).observe(document.querySelector('.about')!);
};
if (document.readyState === 'complete') ready(); else addEventListener('load', ready);

// --- the Flame Towers: a click on them, or the word "baku" typed anywhere
for (const cv of document.querySelectorAll<HTMLCanvasElement>('[data-flames]')) cv.previousElementSibling!.addEventListener('click', () => flames().then((m) => m.play(cv)));
let typed = '';
addEventListener('keydown', (e) => {
  if (e.key.length !== 1 || (e.target as Element).closest?.('input[type=text], textarea')) return;
  typed = (typed + e.key.toLowerCase()).slice(-4);
  if (typed === 'baku') { typed = ''; flames().then((m) => m.playHere()); }
});
console.log('%cHello from Baku.', 'color:#fb8a1c;font:700 20px sans-serif', '\nThe Flame Towers are asleep. Type "baku" on the page to wake them up.');

// --- the share card: its code is large and comes when the visitor is near and stops scrolling
const card = document.getElementById('card')!;
new IntersectionObserver((list, io) => {
  if (!list.some((e) => e.isIntersecting)) return;
  io.disconnect();
  quiet().then(() => import('./card')).catch(() => { card.querySelector('.say')!.textContent = card.querySelector('form')!.dataset.failed!; });
}, { rootMargin: '900px 0px' }).observe(card);
// On a phone the main button stays at the bottom of the screen, but only once the card itself is in view
function watchEnd() {
  const end = card.querySelector('.end')!;
  new IntersectionObserver((list) => {
    const e = list.at(-1)!;
    end.classList.toggle('early', e.intersectionRatio < 0.6 && e.boundingClientRect.top > 64);
  }, { threshold: [0, 0.6] }).observe(card.querySelector('.stage')!);
}
