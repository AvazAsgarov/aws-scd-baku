// "Keep Baku online": the windows of the skyline are servers, they go dark and the visitor lights them again.
// Loaded on the first press of the button in components/Game.astro, which also holds the words and the styles.
// Everything is plain elements above the drawing and the browser moves the cloud and the time line by itself,
// so a clock of 20 beats a second is enough and nothing is painted while nothing changes.
import { BAKU as G } from '@/data/games';
import { TOWERS } from '@/lib/skyline.js';
import { CITY, FLAMES, apart, pick, type Spot } from './spots';

const BOX = { x: 29, y: 396, w: 901, h: 290 }; // of public/baki.svg, as in lib/skyline.js
const NAV = 64; // px: the bar of the page
const KEY = 'keep-baku-online';
/** The towers in the back first */
const BACK = [2, 0, 1].map((i) => TOWERS[i]);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const frame = () => new Promise((go) => { requestAnimationFrame(go); });
const say = (text: string, n: string) => text.replace('#', n);

/** Above the visitor's own best result. Private windows may refuse the storage */
function best(n: number) {
  let old = 0;
  try { old = Number(localStorage.getItem(KEY)) || 0; if (n > old) localStorage.setItem(KEY, String(n)); } catch { /* plays without a memory */ }
  return old;
}

function play(button: HTMLButtonElement) {
  const template = button.nextElementSibling as HTMLTemplateElement;
  const hero = button.closest<HTMLElement>('.hero')!, city = hero.querySelector<HTMLElement>('.city')!, fire = city.querySelector('button')!;
  const t = template.dataset as Record<string, string>;
  const stage = (template.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
  const $ = <E extends HTMLElement>(name: string) => stage.querySelector<E>(`[data-g=${name}]`)!;
  const up = $('up'), left = $('left'), note = $('note'), keys = $('keys'), bar = $('bar'), cloud = $<HTMLButtonElement>('cloud'), result = $('result');
  hero.append(stage);

  let grid: HTMLElement, spots: Spot[] = [], near = false, panes: SVGPathElement[] = [], cells: HTMLButtonElement[] = [];
  /** When each window went dark, -1 while it is lit */
  let off: number[] = [];
  let beat: ReturnType<typeof setInterval> | 0 = 0, last = 0, time = 0, sum = 0, next = 0, auto = 0, shown = 0, dark = 0, came = 0, sky = -1, clouds: number[] = [], on = false, seen = true;
  let fly: Animation | null = null, tick: Animation | null = null;

  // ---- The skyline moves closer, and back ----
  const move = (change: () => void) => {
    const a = city.getBoundingClientRect(); change();
    const b = city.getBoundingClientRect();
    return city.animate([{ transformOrigin: '0 0', transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: calm ? 0 : 650, easing: 'cubic-bezier(.3,.1,.1,1)' }).finished;
  };
  /** The part of the hero on the screen, and how much of it the numbers and a passing cloud take */
  const room = () => { const H = Math.min(hero.clientHeight, innerHeight - NAV); return { W: hero.clientWidth, H, HEAD: H > 760 ? 150 : H < 400 ? 60 : 104 }; };
  /** px for one unit: the whole city, or the three towers */
  const scale = (close: boolean) => { const { W, H, HEAD } = room(); return close ? Math.min(W / 200, Math.max(Math.min(1.85, (H - HEAD) / 216), (H - HEAD) / 264)) : Math.min((W - 40) / BOX.w, (H - HEAD) / BOX.h, 1.9); };
  const fit = () => {
    const { W, H, HEAD } = room(), s = scale(near), x = near ? W / 2 - (540 - BOX.x) * s : W - BOX.w * s;
    const y = near ? Math.max(HEAD, H - 288 * s) - 2 * s : H - BOX.h * s;
    city.style.cssText = `left:${x}px;right:auto;top:${y}px;bottom:auto;width:${BOX.w * s}px`;
    let gap = 99;
    spots.forEach((a, i) => spots.forEach((b, j) => { if (j < i) gap = Math.min(gap, apart(a, b)); }));
    grid?.style.setProperty('--cell', `${Math.max(G.touch, Math.min(64, Math.floor(gap * s * 10) / 10))}px`);
    cloud.style.top = `${near ? Math.max(HEAD - 26, y - 46) : Math.max(HEAD - 10, y - 10)}px`;
  };
  const choose = () => {
    const all = pick(CITY, G.touch / scale(false), G.windows), close = pick(FLAMES, G.touch / scale(true), G.windows);
    near = all.length < 20 && close.length >= all.length;
    spots = near ? close : all;
  };
  const build = () => {
    grid = document.createElement('div');
    grid.className = 'windows';
    grid.innerHTML = `<svg viewBox="${Object.values(BOX).join(' ')}" aria-hidden="true"><g>${BACK.map((d) => `<path d="${d}"/>`).join('')}</g>${spots.map((s) => `<path d="${s.d}" style="animation-delay:${Math.round(300 + Math.abs(s.x - 480) * 1.3)}ms;${s.w ? `stroke-width:${s.w}` : 'stroke:none;fill:currentColor'}"/>`).join('')}</svg>`
      + spots.map((s, i) => `<button type="button" tabindex="-1" aria-label="${t.window} ${i + 1}" style="left:${((s.x - BOX.x) / BOX.w) * 100}%;top:${((s.y - BOX.y) / BOX.h) * 100}%"></button>`).join('');
    panes = [...grid.querySelectorAll<SVGPathElement>('svg>path')]; cells = [...grid.querySelectorAll('button')];
    city.append(grid);
  };

  // ---- Rules ----
  const set = (i: number, lit: boolean) => {
    if (off[i] < 0 === lit) return;
    off[i] = lit ? -1 : time; dark += lit ? -1 : 1;
    panes[i].classList.toggle('off', !lit); cells[i].classList.toggle('off', !lit);
    cells[i].ariaLabel = `${lit ? t.window : t.dark} ${i + 1}`;
  };
  /** A lit window answers with a ring of dots, in the place of the finger */
  const thank = (i: number) => {
    if (calm) return;
    const el = cells[i]; el.classList.remove('hit'); void el.ariaLabel;
    panes[i].animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
    requestAnimationFrame(() => el.classList.add('hit'));
  };
  const fail = () => {
    if (dark >= spots.length - 1) return;
    let k = Math.floor(Math.random() * (spots.length - dark)), i = 0;
    for (; off[i] >= 0 || k-- > 0; i++);
    set(i, false);
  };
  const send = () => {
    came = time; sky = 1; cloud.hidden = false; cloud.classList.remove('got');
    const W = hero.clientWidth, w = cloud.offsetWidth, x = W * (0.2 + Math.random() * 0.5);
    fly = cloud.animate(calm ? [{ transform: `translateX(${x}px)`, opacity: 0 }, { transform: `translateX(${x}px)`, opacity: 1, offset: 0.1 }, { transform: `translateX(${x}px)`, opacity: 1, offset: 0.9 }, { transform: `translateX(${x}px)`, opacity: 0 }]
      : [{ transform: `translateX(${-w}px)` }, { transform: `translateX(${W}px)` }], { duration: G.cross, fill: 'both' });
  };
  const hide = () => { sky = -1; if (document.activeElement === cloud) cells[0].focus(); cloud.hidden = true; fly?.cancel(); };
  const helped = () => {
    if (sky < 1) return;
    sky = 0; auto = time + G.auto; came = time - G.cross + 500; fly?.pause(); cloud.classList.add('got');
    // the light runs through the city from the place of the cloud
    const from = cloud.getBoundingClientRect(), at = from.x + from.width / 2, box = city.getBoundingClientRect();
    spots.forEach((s, i) => { set(i, true); panes[i].style.transitionDelay = `${Math.round(Math.abs(((s.x - BOX.x) / BOX.w) * box.width + box.x - at) / (box.width / 900))}ms`; });
    grid.classList.add('auto'); note.textContent = t.auto; note.classList.add('hot');
  };
  const numbers = () => {
    const share = (time ? (sum / time) * 100 : 100).toFixed(1);
    // the text node stays the same, so that only these letters are laid out again
    const a = up.firstChild as Text, b = left.firstChild as Text;
    if (a.data !== share) a.data = share;
    const s = String(Math.ceil((G.length - time) / 1000));
    if (b.data !== s) { b.data = s; left.classList.toggle('last', time > G.length - 5000); }
  };
  const count = () => {
    const now = performance.now(), step = Math.min(250, now - last); last = now;
    time += step; sum += step * (1 - dark / spots.length);
    if (time >= G.length) { sum -= (time - G.length) * (1 - dark / spots.length); time = G.length; numbers(); return finish(); }
    if (time >= next) { fail(); next = time + G.slow + (G.fast - G.slow) * (time / G.length); }
    if (time < auto) for (let i = 0; i < off.length; i++) { if (off[i] >= 0 && time - off[i] > G.heal) set(i, true); }
    else if (auto) { auto = 0; grid.classList.remove('auto'); note.textContent = ''; note.classList.remove('hot'); }
    if (clouds.length && time >= clouds[0]) { clouds.shift(); send(); }
    if (sky >= 0 && time - came > G.cross) hide();
    if (time - shown > 240) { shown = time; numbers(); }
  };
  /** Time stands still while nobody can see the game */
  const awake = () => {
    const go = on && seen && !document.hidden;
    if (go && !beat) { last = performance.now(); beat = setInterval(count, 50); tick?.play(); if (sky > 0) fly?.play(); }
    if (!go && beat) { clearInterval(beat); beat = 0; tick?.pause(); fly?.pause(); }
  };

  // ---- Pointer and keys ----
  const press = (el: Element | null) => {
    if (el === cloud) helped();
    const i = cells.indexOf(el as HTMLButtonElement);
    if (i >= 0 && on && off[i] >= 0) { set(i, true); thank(i); if (note.textContent === t.hint) note.textContent = ''; }
  };
  const down = (e: Event) => { const el = (e.target as Element).closest('button'); if (el === cloud || cells.includes(el!)) { e.preventDefault(); press(el); } };
  const key = (e: KeyboardEvent) => {
    // "baku" lights the towers on the rest of the page
    if (e.key.length === 1) e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (!on || e.ctrlKey || e.metaKey || e.altKey) return;
    const at = document.activeElement, i = cells.indexOf(at as HTMLButtonElement);
    const go = (el?: HTMLElement) => { if (el) { e.preventDefault(); el.focus({ preventScroll: true }); } };
    if (e.key === ' ' || e.key === 'Enter') { if (i >= 0 || at === cloud) { e.preventDefault(); if (!e.repeat) press(at); } return; }
    if (e.key === 'Tab') {
      const list = cells.filter((_, n) => off[n] >= 0);
      if (sky > 0 && at !== cloud && !e.shiftKey) return go(cloud);
      return go(e.shiftKey ? list.findLast((c) => cells.indexOf(c) < i) ?? list.at(-1) : list.find((c) => cells.indexOf(c) > i) ?? list[0]);
    }
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!way) return;
    e.preventDefault();
    // the nearest window that way, a dark one before the lit ones
    const from = spots[i] ?? { x: 540, y: 520 };
    let pickd = -1, least = 1e9;
    spots.forEach((s, n) => {
      const dx = s.x - from.x, dy = s.y - from.y, along = dx * way[0] + dy * way[1], side = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
      if (n === i || along < 4) return;
      const far = along + side * 2 + (off[n] >= 0 ? 0 : 1e4);
      if (far < least) { least = far; pickd = n; }
    });
    go(cells[pickd]);
  };

  // ---- Beginning and end ----
  const begin = async () => {
    hero.dataset.play = 'on'; result.hidden = true; $('hud').hidden = false;
    scrollTo({ top: 0, behavior: 'instant' });
    document.dispatchEvent(new Event('globe:pause'));
    time = sum = auto = shown = dark = 0; next = G.first; sky = -1;
    // in steps with a frame between them, so that the page answers the press before the city starts to move
    await frame(); if (signal.aborted) return;
    choose(); build();
    off = spots.map(() => -1);
    clouds = G.clouds.map((at) => at + (Math.random() * 2 - 1) * G.jitter);
    note.textContent = t.hint; keys.hidden = false; numbers();
    await frame(); if (signal.aborted) return;
    cells[0].focus({ preventScroll: true });
    await move(fit);
    // closed meanwhile, perhaps with a new game already in its place
    if (signal.aborted || hero.dataset.play !== 'on') return;
    tick = bar.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: G.length, fill: 'both' });
    on = true; awake();
  };
  const clear = () => {
    on = false; clearInterval(beat); beat = 0; hide(); tick?.cancel(); note.classList.remove('hot');
    const old = grid;
    old.classList.add('gone'); setTimeout(() => old.remove(), 300);
    return move(() => { city.style.cssText = ''; });
  };
  const close = () => {
    if (on || grid?.isConnected) clear();
    ears.abort(); watch.disconnect(); delete hero.dataset.play; stage.remove();
    document.dispatchEvent(new Event('globe:resume'));
    button.focus({ preventScroll: true });
  };
  /** The number runs up to the result, fast first and slow at the end */
  const roll = (el: HTMLElement, n: number) => {
    if (calm) return;
    const from = performance.now(), step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - from) / 850));
      el.textContent = `${(n * (1 - (1 - p) ** 4)).toFixed(1)}%`;
      if (p < 1 && el.isConnected) requestAnimationFrame(step);
    };
    step(from);
  };
  const finish = () => {
    const n = Math.floor((sum / G.length) * 1000) / 10, text = n.toFixed(1), old = best(n), title = $('title'), told = $('told');
    const back = clear();
    hero.dataset.play = 'end'; $('hud').hidden = true; result.hidden = false; told.textContent = '';
    title.innerHTML = t.result.replace('#%', `<b>${text}%</b>`);
    roll(title.querySelector('b')!, n);
    $('best').textContent = [n >= G.win ? t.won : t.goal, n > old ? old && t.record : say(t.best, old.toFixed(1))].filter(Boolean).join(' ');
    // the last quick taps of the game must not press a button of the result
    result.classList.add('wait');
    setTimeout(() => { result.classList.remove('wait'); if (!result.hidden) title.focus({ preventScroll: true }); }, 1000);
    document.dispatchEvent(new Event('globe:resume'));
    if (n >= G.win) back.then(() => { if (!signal.aborted && hero.dataset.play === 'end') fire.click(); });
    // the image is ready before the press, a browser shares only right after one
    const link = `${t.url}/#play`, ready = import('./share').then((m) => m.poster(text, n >= G.win, JSON.parse(t.poster), t.event, t.url.replace('https://', '')));
    ready.catch(() => {});
    $('share').onclick = async () => {
      const words = say(t.message, text);
      let file: File;
      try { file = await ready; } catch { told.textContent = `${t.broken} ${link}`; return; }
      if (navigator.canShare?.({ files: [file] })) try {
        await navigator.share({ files: [file], text: `${words} ${link}` }); told.textContent = t.shared; return;
      } catch (e) { if ((e as Error).name === 'AbortError') { told.textContent = t.cancelled; return; } }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      try { await navigator.clipboard.writeText(`${words} ${link}`); told.textContent = t.saved; } catch { told.textContent = `${t.savedOnly} ${link}`; }
    };
  };

  const ears = new AbortController(), { signal } = ears;
  addEventListener('resize', () => { if (hero.dataset.play === 'on') fit(); }, { signal });
  document.addEventListener('keydown', key, { signal });
  document.addEventListener('visibilitychange', awake, { signal });
  hero.addEventListener('pointerdown', down, { signal });
  hero.addEventListener('click', down, { signal }); // screen readers press without a pointer
  $('again').onclick = begin;
  for (const el of stage.querySelectorAll<HTMLElement>('[data-g=close]')) el.onclick = close;
  const watch = new IntersectionObserver((list) => { seen = list.at(-1)!.isIntersecting; awake(); });
  watch.observe(hero);
  begin();
}

const button = document.querySelector<HTMLButtonElement>('[data-baku]')!;
button.onclick = () => play(button);
play(button);
