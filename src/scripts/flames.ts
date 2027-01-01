// Plays the show on the Flame Towers. See components/FlameShow.astro and lib/flames.ts
import { VIEWS, clamp, flames, type Look } from '@/lib/flames';
import { travel } from './travel';

// The closing show starts by itself, so it stays under 5 seconds and runs once
const TIMES = { city: { flag: 4000, back: 8600, end: 10800 }, close: { flag: 100, back: 3400, end: 4700 } };
const SWEEP = 1100, STILL: Look = { t: 1700, level: 1, flagIn: 0, flagOut: 0, fade: 1, sparks: false };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Show = { cv: HTMLCanvasElement; play: () => void };

function prepare(cv: HTMLCanvasElement): Show {
  const scene = cv.dataset.flames as 'city' | 'close', city = scene === 'city';
  const c = cv.getContext('2d')!, view = VIEWS[scene], time = TIMES[scene];
  let paint: ReturnType<typeof flames> | null = null;
  let raf = 0, begin = 0, timer = 0, playing = false, near = false, done = false, clock = 0;

  const visible = () => { const b = cv.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
  // Between shows the hero drawing is empty, and the closing one burns as high as the page is scrolled
  const progress = () => { const b = cv.getBoundingClientRect(); return clamp((innerHeight - b.top) / b.height); };
  const rest = () => {
    if (!paint) return;
    if (city) paint(view, { ...STILL, fade: 0 });
    else if (calm) paint(view, STILL);
    else { const p = progress(); paint(view, { ...STILL, t: clock + p * 2600, level: clamp(p * 1.15 - 0.1) }); }
  };
  const frame = (now: number) => {
    raf = 0;
    const t = now - begin;
    if (!visible()) { playing = false; return; } // nobody is looking: the show is over
    if (t > time.end) { playing = false; clock += time.end; rest(); return; }
    const show = { flagIn: clamp((t - time.flag) / SWEEP), flagOut: clamp((t - time.back) / SWEEP), sparks: true };
    paint!(view, city
      ? { ...show, t, level: clamp(t / 1500) * clamp((time.end - t) / 900), fade: clamp(t / 350) * clamp((time.end - t) / 700) }
      : { ...show, t: clock + progress() * 2600 + t, level: 1, fade: 1 });
    raf = requestAnimationFrame(frame);
  };
  const size = () => {
    const w = cv.offsetWidth, q = Math.min(devicePixelRatio || 1, 2);
    if (!w || cv.width === Math.round(w * q)) return;
    cv.width = Math.round(w * q); cv.height = Math.round((w * q * view.h) / view.w);
    if (!playing && visible()) rest();
  };
  const start = () => { paint ??= flames(c, city); size(); };
  const play = () => {
    start(); done = true;
    if (calm) {
      paint!(view, { ...STILL, flagIn: 1 });
      clearTimeout(timer); timer = window.setTimeout(rest, 6000);
      return;
    }
    cancelAnimationFrame(raf); playing = true; begin = performance.now(); raf = requestAnimationFrame(frame);
  };

  const scroll = () => {
    if (!near || playing || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!visible()) return;
      rest();
      if (!city && !calm && !done && progress() >= 1) play();
    });
  };
  // The closing towers get ready a little before they appear, and are painted only on the screen
  new IntersectionObserver((list) => {
    near = list.at(-1)!.isIntersecting;
    if (!near) return;
    if (!city) start();
    scroll();
  }, { rootMargin: city ? '0px' : '200px 0px' }).observe(cv);
  if (!city) {
    new ResizeObserver(size).observe(cv);
    addEventListener('scroll', scroll, { passive: true });
  }
  cv.previousElementSibling!.addEventListener('click', play);
  return { cv, play };
}

const shows = [...document.querySelectorAll<HTMLCanvasElement>('[data-flames]')].map(prepare);
const onScreen = ({ cv }: Show) => { const b = cv.getBoundingClientRect(); return b.bottom > innerHeight * 0.3 && b.top < innerHeight * 0.7; };

let typed = '';
addEventListener('keydown', async (e) => {
  if (e.key.length !== 1 || (e.target as Element).closest?.('input[type=text], textarea')) return;
  typed = (typed + e.key.toLowerCase()).slice(-4);
  if (typed !== 'baku') return;
  typed = '';
  // the towers in view answer; if there are none, go up to the hero
  const here = shows.filter(onScreen);
  if (here.length) return here.forEach((s) => s.play());
  await travel(document.getElementById('top')!);
  shows[0].play();
});
console.log('%cHello from Baku.', 'color:#fb8a1c;font:700 20px sans-serif', '\nThe Flame Towers are asleep. Type "baku" on the page to wake them up.');
