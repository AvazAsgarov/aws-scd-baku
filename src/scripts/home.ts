// What the home page runs, and when. Only the hero starts with the page. The code of everything below it comes with the
// first sign of the visitor: a scroll, a key or the pointer. So a phone draws the page before it reads code nobody needs yet.
import { load } from './games/load';
import { heroDays } from './days';
import { pause, quiet } from './quiet';
import './globe';

heroDays();

const flames = () => import('./flames');
/** The schedule is first, because people tap there soonest. Each one starts its own work when its section comes into view */
const SECTIONS: [() => Promise<{ ready?: Promise<void> }>, string?][] = [[() => import('./schedule'), '#schedule'], [() => import('./crowd')], [() => import('./countdown'), '.count'], [() => import('./sign')], [() => import('./venue'), '#venue'], [flames]];
const SIGNS = ['scroll', 'pointermove', 'pointerdown', 'keydown', 'click'];
declare const taps: Set<HTMLElement>;
/** Presses that came before the code of their section. pages/index.astro collects them, here each is done once */
const answer = (place: string) => { for (const b of [...taps]) if (b.closest(place)) { taps.delete(b); b.click(); } };
const play = document.querySelector<HTMLButtonElement>('[data-baku]')!, hero = play.closest<HTMLElement>('.hero')!;
/** Each one in a pause of its own, never inside the scroll or the press itself. The game fills the screen, so the rest waits for its end */
const wake = async (e?: Event) => {
  if (e && (hero.dataset.play === 'on' || play.contains(e.target as Node))) return;
  for (const type of SIGNS) removeEventListener(type, wake);
  for (let next; (next = SECTIONS.shift());) {
    const [code, place] = next;
    await pause();
    // the next one does not wait for this download, on a slow line that would take seconds
    code().then((m) => m.ready).then(() => { if (place) answer(place); }, () => {});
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
load(play);
answer('.hero');
console.log('%cHello from Baku.', 'color:#fb8a1c;font:700 20px sans-serif', '\nThe Flame Towers are asleep. Type "baku" on the page to wake them up.');

// --- the share card: its code is large and comes when the visitor is near and stops scrolling
const card = document.getElementById('card')!;
new IntersectionObserver((list, io) => {
  if (!list.some((e) => e.isIntersecting)) return;
  io.disconnect();
  quiet().then(() => import('./card')).then(() => answer('#card')).catch(() => { card.querySelector('.say')!.textContent = card.querySelector('form')!.dataset.failed!; });
}, { rootMargin: '900px 0px' }).observe(card);
// On a phone the main button stays at the bottom of the screen, but only once the card itself is in view
function watchEnd() {
  const end = card.querySelector('.end')!;
  new IntersectionObserver((list) => {
    const e = list.at(-1)!;
    end.classList.toggle('early', e.intersectionRatio < 0.6 && e.boundingClientRect.top > 64);
  }, { threshold: [0, 0.6] }).observe(card.querySelector('.stage')!);
}
