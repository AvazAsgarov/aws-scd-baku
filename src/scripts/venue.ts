// The map of the venue: changes the route, leads the walker, enlarges the map on a phone, copies the address.
import { turn } from './quiet';

const root = document.querySelector<HTMLElement>('#venue')!;
const get = <T extends Element = HTMLElement>(q: string, from: ParentNode = root) => from.querySelector<T>(q)!;
const all = <T extends Element = HTMLElement>(q: string, from: ParentNode = root) => [...from.querySelectorAll<T>(q)];
const view = get('.view'), size = get<HTMLButtonElement>('.size');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const DRAW = 2400, MOVE = 700, FADE = 300;

// Nothing here redraws a picture of the map. Each plate is painted once and stays ready as a layer of the size of
// the view. Changing the route moves and scales both plates together while the upper one fades in or out. The route
// grows on a small canvas, where each frame adds only the new piece. Lengths are metres, as in the drawing.
type Camera = { s: number; x: number; y: number };
const routeOf = (el: HTMLElement) => {
  let x = 0, y = 0;
  // The corners of a path made of M, l, h and v
  const line = [...get('.edge', el).getAttribute('d')!.matchAll(/([Mlhv])([^Mlhvz]*)/g)].map(([, c, v]) => {
    const [a, b = 0] = v.match(/-?\d+/g)!.map(Number);
    [x, y] = c === 'M' ? [a, b] : [x + (c === 'v' ? 0 : a), y + (c === 'v' ? a : b)];
    return [x, y];
  });
  const far = [0];
  line.slice(1).forEach(([x, y], i) => far.push(far[i] + Math.hypot(x - line[i][0], y - line[i][1])));
  return {
    el, line, far, length: far.at(-1)!, canvas: get<HTMLCanvasElement>('canvas', el), walks: get('.walks', el), tip: get('.tip', el),
    box: el.dataset.box!.split(' ').map(Number), ends: el.dataset.ends!.split(' ').map(Number), metres: +el.dataset.metres!,
  };
};
type Route = ReturnType<typeof routeOf>;
const plates = new Map(all('.plate').map((el) => [el.dataset.plate!, {
  el, sheet: get('.sheet', el), unlit: get<SVGElement>('.unlit', el), at: { s: 0, x: 0, y: 0 } as Camera, k: 1, stop: 1,
  routes: new Map(all('.route', el).map((r) => [r.dataset.route!, routeOf(r)])),
}]));
type Plate = typeof plates extends Map<string, infer P> ? P : never;

const spot = ({ line, far }: Route, l: number) => {
  let i = 1;
  while (i < far.length - 1 && far[i] < l) i++;
  const t = (l - far[i - 1]) / (far[i] - far[i - 1] || 1);
  return [0, 1].map((n) => line[i - 1][n] + (line[i][n] - line[i - 1][n]) * t) as [number, number];
};
const moved = (p: Plate, r: Route, l: number) => {
  const [x, y] = spot(r, l);
  return `translate(${((x - r.box[0]) * p.at.s).toFixed(2)}px,${((y - r.box[1]) * p.at.s).toFixed(2)}px)`;
};

let route = root.dataset.first!;
const isLarge = () => root.classList.contains('large');
const shown = () => plates.get(isLarge() ? 'large' : route)!;
/** One picture of the map is read out, and only the walker on the screen can be reached with the keyboard. (inert would restyle a whole plate at each press) */
const reach = () => {
  for (const p of plates.values()) {
    get('img', p.el).setAttribute('aria-hidden', String(p !== shown()));
    for (const [id, r] of p.routes) {
      const on = p === shown() && id === route;
      r.walks.tabIndex = on ? 0 : -1;
      r.walks.setAttribute('aria-hidden', String(!on));
    }
  }
};
const now = (p = shown()) => p.routes.get(route)!;
const rows = () => all(`[data-way="${route}"] [data-step]`);

/** Sizes are read, and canvases made, when the map changes its size: a press never waits for that */
const measure = () => {
  // everything is read before anything is written, so the page is laid out once
  const ready = [...plates.values()].flatMap((p) => {
    const w = p.sheet.offsetWidth;
    if (!w) return [];
    const css = getComputedStyle(p.sheet), v = (name: string) => parseFloat(css.getPropertyValue(name));
    p.at = { s: w / +get('img', p.el).getAttribute('width')!, x: p.sheet.offsetLeft, y: p.sheet.offsetTop };
    [p.k, p.stop] = [v('--k'), v('--stop')];
    return [[p, 32 * p.k * v('--one') * p.at.s] as const];
  });
  for (const [p, wide] of ready) {
    p.el.style.setProperty('--w', `${wide}`);
    for (const r of p.routes.values()) {
      r.walks.style.transform = moved(p, r, r.length * p.stop);
      turn(() => {
        const dpr = Math.min(devicePixelRatio, 3) * p.at.s, c = r.canvas.getContext('2d')!, width = Math.ceil(r.box[2] * dpr);
        if (r.canvas.width === width) return;
        r.canvas.width = width;
        r.canvas.height = Math.ceil(r.box[3] * dpr);
        c.scale(dpr, dpr);
        c.translate(-r.box[0], -r.box[1]);
        c.lineCap = c.lineJoin = 'round';
        // One dot, hidden under the metro sign: the graphics card gets the canvas now and not at the first press
        dots(r, p.k, 0, 1, '#fb8a1c');
      });
    }
  }
};
const wipe = (r: Route) => r.canvas.getContext('2d')!.clearRect(...(r.box as [number, number, number, number]));

/** Draws the route from a to b in metres */
const stroke = (r: Route, k: number, a: number, b: number, colour: string, width: number) => {
  const c = r.canvas.getContext('2d')!;
  c.beginPath();
  c.moveTo(...spot(r, a));
  r.far.forEach((f, i) => { if (f > a && f < b) c.lineTo(r.line[i][0], r.line[i][1]); });
  c.lineTo(...spot(r, b));
  c.strokeStyle = colour; c.lineWidth = width * k; c.stroke();
};
const dots = (r: Route, k: number, from: number, to: number, colour: string) => {
  const c = r.canvas.getContext('2d')!;
  let i = from;
  for (c.fillStyle = colour; i * 10 * k < to; i++) { c.beginPath(); c.arc(...spot(r, i * 10 * k), 2.3 * k, 0, 7); c.fill(); }
  return i;
};

// --- Where the walker is: d metres along the route. The step list and the label follow it ---
let d = 0, aim = 0, next = -1, chase = 0, last = 0, marked = -1, here = -1;
const mark = (i: number) => {
  if (i === here) return;
  here = i;
  rows().forEach((b, n) => b.classList.toggle('here', n === i));
};
const stepAt = (r: Route, l: number) => r.ends.findIndex((e) => l <= e + 0.5);
/** Colours one step of the route, or none (-1) */
const light = (i: number) => {
  if (i === marked) return;
  marked = i;
  const p = shown(), r = now(p);
  wipe(r);
  if (i < 0) return;
  const a = r.ends[i - 1] ?? 0, b = Math.min(r.ends[i], r.length * p.stop);
  stroke(r, p.k, a, b, '#131416', 15);
  stroke(r, p.k, a, b, '#fb8a1c', 10);
  dots(r, p.k, Math.ceil(a / (10 * p.k)), b, '#131416');
  if (!still.matches) r.canvas.animate({ opacity: [0, 1] }, 180);
};
const put = (p: Plate, r: Route) => {
  r.walks.style.transform = moved(p, r, d);
  const left = Math.round((r.length - d) * r.metres / r.length / 10) * 10, text = `${left} ${r.tip.dataset.left}`;
  if (r.tip.textContent !== text) {
    r.tip.textContent = text;
    // Keeps the label inside the map
    const x = p.at.x + spot(r, d)[0] * p.at.s;
    r.tip.style.transform = isLarge() ? '' : `translate(${Math.max(62 - x, 0) + Math.min(view.clientWidth - 62 - x, 0)}px)`;
  }
  mark(stepAt(r, d));
};
const lead = (to: number, shows = true, then = -1) => {
  finish();
  next = then;
  const p = shown(), r = now(p), end = r.length * p.stop;
  aim = Math.max(0, Math.min(end, to));
  r.walks.classList.toggle('led', shows);
  r.walks.setAttribute('aria-valuenow', String(Math.round(aim / r.length * r.metres)));
  r.walks.setAttribute('aria-valuetext', `${Math.round((r.length - aim) * r.metres / r.length / 10) * 10} ${r.tip.dataset.left}. ${rows()[Math.max(0, stepAt(r, aim))].firstElementChild!.textContent}`);
  if (still.matches) d = aim;
  if (!chase) { last = performance.now(); chase = requestAnimationFrame(follow); }
};
/** The walker hurries after the finger, along the street and never across a block */
const follow = (t: number) => {
  const p = shown(), r = now(p), gap = aim - d;
  // Quick over long ways, and not faster than the eye can follow
  d += Math.max(-1, Math.min(1, gap / 160)) * Math.min(t - last, 50) * 1.5;
  last = t;
  if (next >= 0 && Math.abs(gap) < 8) { aim = next; next = -1; }
  const done = next < 0 && Math.abs(aim - d) < 0.6;
  if (done) d = aim;
  put(p, r);
  chase = done ? 0 : requestAnimationFrame(follow);
  if (done && !r.walks.classList.contains('led')) mark(-1);
};
const press = (i: number) => rows().forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
const rest = () => { press(-1); light(-1); lead(Infinity, false); };

// --- The route draws itself ---
let finish = () => {}, soon = 0;
/** Ends whatever moves, and leaves the finished map */
const settle = () => {
  finish();
  cancelAnimationFrame(soon);
  cancelAnimationFrame(chase);
  chase = 0;
  press(-1); light(-1); mark(-1);
  const p = shown(), r = now(p);
  r.walks.classList.remove('led');
  d = aim = r.length * p.stop;
  r.walks.style.transform = moved(p, r, d);
};
const play = () => {
  root.classList.remove('wait');
  const p = shown(), r = now(p);
  if (still.matches || !p.at.s) return;
  const end = r.length * p.stop, c = r.canvas.getContext('2d')!;
  let drawn = 0, dot = 0, frame = 0;
  const walk = r.walks.animate([...r.far.filter((f) => f < end), end].map((f) => ({ offset: f / end, transform: moved(p, r, f) })),
    { duration: DRAW, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
  const arrive = p.unlit.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: DRAW - 100, fill: 'both' });
  p.el.classList.add('play');
  const step = () => {
    const to = end * (walk.effect!.getComputedTiming().progress ?? 0);
    if (to > drawn) {
      // The white edge goes under what is already there
      c.globalCompositeOperation = 'destination-over';
      stroke(r, p.k, drawn, to, '#fff', 15);
      c.globalCompositeOperation = 'source-over';
      stroke(r, p.k, drawn, to, '#131416', 10);
      // The round end of the next piece would cover a dot that is too close, so the dots follow a little later
      dot = dots(r, p.k, dot, to - 8 * p.k, '#fb8a1c');
      drawn = to;
      mark(stepAt(r, to));
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  finish = () => {
    finish = () => {};
    cancelAnimationFrame(frame);
    p.el.classList.remove('play');
    walk.cancel(); arrive.cancel();
    wipe(r);
    mark(-1);
  };
  arrive.onfinish = () => finish();
};

// --- The camera ---
const upper = plates.get('narimanov')!;
let move: { from: Camera; to: Camera; go: Animation; all: Animation[] } | undefined;
const halt = () => { move?.all.forEach((a) => a.cancel()); move = undefined; root.classList.remove('moving'); };
const travel = (from: Plate, to: Plate) => {
  // A press in the middle of a move goes on from what is on the screen
  const t = move?.go.effect!.getComputedTiming().progress ?? 1, m = move;
  const here = m ? { s: m.from.s + (m.to.s - m.from.s) * t, x: m.from.x + (m.to.x - m.from.x) * t, y: m.from.y + (m.to.y - m.from.y) * t } : from.at;
  const clear = m ? +getComputedStyle(upper.el).opacity : +(from === upper);
  halt();
  if (still.matches || !from.at.s || !to.at.s) return;
  const seen = (p: Plate, c: Camera) => `translate(${c.x - (p.at.x * c.s) / p.at.s}px,${c.y - (p.at.y * c.s) / p.at.s}px) scale(${c.s / p.at.s})`;
  const go = [from, to].map((p) => p.el.animate({ transform: [seen(p, here), seen(p, to.at)] }, { duration: MOVE, easing: 'cubic-bezier(.3,0,.1,1)' }));
  // When the lower plate takes over, it first has to be large enough to fill the view
  const fade = upper.el.animate({ opacity: [clear, +(to === upper)] }, { duration: FADE, delay: to === upper ? 0 : 140, fill: 'backwards' });
  // At its edges the lower plate would look out from behind the upper one, with half a label
  if (to === upper) go.push(from.el.animate({ opacity: [1, 0] }, { duration: 200, delay: 180, fill: 'forwards' }));
  move = { from: here, to: to.at, go: go[1], all: [...go, fade] };
  root.classList.add('moving');
  go[1].onfinish = halt;
};

// --- When to play: the first time the map is seen. Without JavaScript the route is simply there ---
root.classList.add('live');
let seen = false;
const first = new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  if (!seen) play();
  seen = true;
}, { threshold: 0.45 });
if (!still.matches) root.classList.add('wait');
// The layers are made shortly before the map comes into view, and given up when it is far away
new IntersectionObserver(([e]) => root.classList.toggle('near', e.isIntersecting), { rootMargin: '600px 0px' }).observe(get('.map'));
let was = '', measured = () => {};
/** A press from before this moment waits for it, see `answer` in scripts/home.ts */
export const ready = new Promise<void>((done) => { measured = done; });
new ResizeObserver(() => turn(() => {
  const is = `${view.clientWidth} ${view.clientHeight} ${devicePixelRatio}`;
  if (is === was) return;
  was = is;
  halt();
  settle();
  measure();
  settle();
  measured();
  // after the canvases, which are made in the pauses before
  if (!seen && !still.matches) turn(() => first.observe(get('.map')));
})).observe(view);

/** In the larger map people scroll. It opens at the university, where the detail helps most */
const centre = (behavior: ScrollBehavior) => {
  const { at } = plates.get('large')!, [x, y] = root.dataset.door!.split(' ').map(Number);
  view.scrollTo({ left: at.x + x * at.s - view.clientWidth / 2, top: at.y + y * at.s - view.clientHeight / 2, behavior });
};

const stations = all('[data-to]'), ways = all('[data-way]');
for (const b of stations) {
  b.addEventListener('click', () => {
    const from = plates.get(route)!, to = plates.get(b.dataset.to!)!;
    settle();
    seen = true;
    route = b.dataset.to!;
    for (const o of stations) o.setAttribute('aria-pressed', String(o === b));
    for (const w of ways) w.hidden = w.dataset.way !== route;
    for (const [id, r] of plates.get('large')!.routes) r.el.classList.toggle('on', id === route);
    if (isLarge()) centre(still.matches ? 'auto' : 'smooth');
    else if (from !== to) travel(from, to);
    for (const p of [from, to]) { p.el.classList.toggle('on', p === to); }
    reach();
    settle();
    // One frame later when the plate is still out of sight, so that the press itself stays short
    if (from === to || isLarge()) play(); else soon = requestAnimationFrame(play);
  });
}

// --- Steps, pointer, finger and arrow keys all lead the same walker ---
for (const w of ways) w.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-step]');
  if (!b) return;
  if (b.getAttribute('aria-pressed') === 'true') return rest();
  const i = +b.dataset.step!;
  finish();
  press(i);
  light(i);
  const r = now(), end = Math.min(r.ends[i], r.length * shown().stop);
  if (still.matches) lead(end); else lead(r.ends[i - 1] ?? 0, true, end);
});
/** The point of the route nearest to the pointer, and how many px away it is */
const nearest = (e: PointerEvent) => {
  const { at } = shown(), r = now(), b = view.getBoundingClientRect();
  const x = (e.clientX - b.x + view.scrollLeft - at.x) / at.s, y = (e.clientY - b.y + view.scrollTop - at.y) / at.s;
  let l = 0, away = Infinity;
  r.line.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = r.line[i], long = r.far[i + 1] - r.far[i];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long ** 2));
    const gap = Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y);
    if (gap < away) [l, away] = [r.far[i] + long * t, gap];
  });
  return { l, away: away * at.s };
};
let held = false, hovers = false;
const show = (l: number) => { press(-1); lead(l); light(stepAt(now(), aim)); };
view.addEventListener('pointerdown', (e) => {
  if (!(e.target as Element).closest('.walks')) return;
  held = true;
  view.setPointerCapture(e.pointerId);
});
view.addEventListener('pointermove', (e) => {
  if (move || !(held || e.pointerType === 'mouse') || root.classList.contains('play')) return;
  const { l, away } = nearest(e);
  if (held || away < 24) { hovers = !held; show(l); } else if (hovers) { hovers = false; rest(); }
});
for (const end of ['pointerup', 'pointercancel'] as const) view.addEventListener(end, () => { held = false; });
view.addEventListener('pointerleave', () => { if (hovers) { hovers = false; rest(); } });
// A tap on the route calls the walker
view.addEventListener('click', (e) => { const { l, away } = nearest(e as PointerEvent); if (away < 24 && !move) show(l); });
view.addEventListener('keydown', (e) => {
  if (!(e.target as Element).closest('.walks')) return;
  const r = now(), by: Record<string, number> = { ArrowRight: aim + r.length / 20, ArrowUp: aim + r.length / 20, ArrowLeft: aim - r.length / 20, ArrowDown: aim - r.length / 20, Home: 0, End: Infinity };
  if (e.key === 'Escape') rest();
  if (!(e.key in by)) return;
  e.preventDefault();
  show(by[e.key]);
});

size.addEventListener('click', () => {
  settle();
  halt();
  root.classList.remove('wait');
  seen = true;
  const large = root.classList.toggle('large');
  [size.textContent, size.dataset.other] = [size.dataset.other!, size.textContent!];
  // A box that scrolls has to be reachable with the keyboard
  if (large) { view.tabIndex = 0; view.setAttribute('role', 'region'); view.setAttribute('aria-label', size.dataset.other!); measure(); centre('auto'); }
  else { view.removeAttribute('tabindex'); view.removeAttribute('role'); view.removeAttribute('aria-label'); view.scrollTo(0, 0); }
  reach();
  settle();
});
// The button goes away on a wide screen, and the larger map with it
matchMedia('(min-width:821px)').addEventListener('change', (e) => { if (e.matches && isLarge()) size.click(); });

const copy = get<HTMLButtonElement>('.copy'), label = copy.textContent!;
let timer = 0;
copy.addEventListener('click', async () => {
  const lines = [...root.querySelectorAll('address span')].map((s) => s.textContent);
  let done = true;
  try { await navigator.clipboard.writeText(lines.join(', ')); } catch {
    done = false;
    getSelection()?.selectAllChildren(get('address'));
  }
  copy.textContent = get('[data-say]').textContent = done ? copy.dataset.done! : copy.dataset.failed!;
  clearTimeout(timer);
  timer = window.setTimeout(() => { copy.textContent = label; get('[data-say]').textContent = ''; }, 3500);
});
