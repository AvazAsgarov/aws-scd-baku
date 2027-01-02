// The game of the 404 page: a little cloud over Baku. Hold to rise, let go to sink.
// Loaded on the first press of the button in components/Lost.astro. All lengths are units, the picture is 300 high.
import { WIND as G } from '@/data/games';
import { TOWERS } from '@/lib/skyline.js';

const INK = '#131416', GLOW = '#ffc56b', LINE = '#c9cace', HOT = '#fb8a1c', KEY = 'baku-wind';
const H = 300, GROUND = 280;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
type Ctx = CanvasRenderingContext2D;
/** A building stands on y = 0 and goes up. hit: the boxes that stop the cloud, [x, width, height] */
type House = { w: number; h: number; hit: number[][]; /** lit: the cloud has passed, its windows are on */ draw: (c: Ctx, lit: boolean) => void };

const shape = (c: Ctx, d: string | Path2D, width = 1.7, color = LINE, fill: boolean | string = true) => {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill === true ? INK : fill; c.fill(p); }
  c.lineWidth = width; c.strokeStyle = color; c.stroke(p);
};
const thin = (c: Ctx, d: string, color = LINE, a = 0.6) => { c.globalAlpha = a; shape(c, d, 1, color, false); c.globalAlpha = 1; };

/** A block of flats, some windows are lit */
const flats = (w: number, h: number): House => ({ w, h, hit: [[0, w, h]], draw(c, lit) {
  shape(c, `M0 0V${-h}H${w}V0M${w * 0.2} ${-h}v-7h${w * 0.3}v7`);
  const n = Math.round(w / 11), s = (w - 10) / n;
  for (let y = -h + 9, k = 3; y < -12; y += 12) for (let i = 0; i < n; i++, k = (k * 7 + 5) % 31) shape(c, `M${5 + s * (i + 0.2)} ${y}h${s * 0.6}v6.5h${-s * 0.6}z`, 1, lit ? GLOW : k % 6 ? '#7d8086' : HOT, lit && GLOW);
} });
const palace: House = { w: 96, h: 80, hit: [[0, 96, 78], [42, 12, 104]], draw(c, lit) {
  shape(c, 'M4 0V-74H92V0M4 -68H92M4 -38H92');
  for (const x of [14, 27, 62, 75]) for (const y of [-58, -28]) shape(c, `M${x} ${y + 20}v-13q0 -5 4 -8q4 3 4 8v13`, 1.6, HOT, lit && GLOW);
  for (const x of [1, 89]) shape(c, `M${x} 0V-78q3 -2 3 -11q0 9 3 11V0`);
  shape(c, 'M40 0V-86H56V0M43 -86q3 -4 1 -9q-2 -6 4 -9q6 3 4 9q-2 5 1 9M48 -104v-9');
  thin(c, 'M44.5 -80V-44M51.5 -80V-44M44.5 -34V0M51.5 -34V0');
} };
const maiden: House = { w: 106, h: 126, hit: [[2, 66, 120], [68, 36, 84]], draw(c, lit) {
  c.scale(0.75, 0.75);
  shape(c, 'M4 -151Q46 -170 88.7 -153L90.6 -106L110 -108L118 -113L134 -111L140 0H0z', 2.3);
  for (let i = 1; i < 26; i++) { const y = -151 + i * 5.8, right = y < -106 ? 89.5 : 137; thin(c, `M2 ${y + 6}Q${right / 2} ${y - 9 + i * 0.5} ${right} ${y + 4}`, LINE, 0.5); }
  shape(c, 'M29 -113v-10a3.5 3.5 0 0 1 7 0v10zM83 -70v-10a3.5 3.5 0 0 1 7 0v10z', 2.3, HOT, lit ? GLOW : true);
} };
const flame = (i: number, x: number, w: number, h: number): House => ({ w, h, hit: i ? [[6, w - 12, h * 0.6], [w * 0.4, w * 0.45, h - 8]] : [[6, w - 12, h * 0.6], [w * 0.22, w * 0.42, h - 8]], draw(c, lit) {
  c.save(); c.translate(-x, 567);
  shape(c, TOWERS[i] + 'z'); c.clip(new Path2D(TOWERS[i] + 'z'));
  for (let y = 440 + i * 24; y < 560; y += y % 3 ? 9 : 17) shape(c, `M${x} ${y}q${w / 2} -3 ${w} 0`, lit ? 4.5 : 1.7, lit ? GLOW : HOT, false);
  c.restore(); shape(c, `M-2 0H${w + 2}`);
} });
const center: House = { w: 152, h: 65, hit: [[10, 90, 30], [98, 50, 60]], draw(c, lit) {
  c.scale(0.6, 0.6); c.translate(-590, -640);
  const inner = new Path2D('M624 640C612 628 611 612 622 603C629 596 638 594.5 646 594.5C673 594.5 697 624 732 624C762 624 778 582 790 564C799 548 807 541.5 819 541.500C832 541.5 838 557 839 580C840 603 840 620 834 628C831 633 826 637 816 640z');
  shape(c, 'M590 640C600 621 607 606 617 596C628 586 641 584 652 584C673 584 690 591 711 590C738 588 757 566 785 547C797 539 808 532 819 532C832 532 839 547 842 566C846 588 847 616 840 640z', 3);
  for (const k of [3, 6]) thin(c, `M${614 + k} ${600 + k}C${626 + k} ${586 + k} 640 ${584 + k} 652 ${584 + k}C673 ${584 + k} 690 ${594 + k} 711 ${593 + k * 1.5}C738 ${590 + k * 1.5} 757 ${568 + k} 785 ${549 + k}L819 ${532 + k}`, LINE, 0.5);
  c.save(); c.clip(inner); for (let x = 632; x < 836; x += 11.3) shape(c, `M${x} 640V540`, lit ? 7 : 2.4, lit ? GLOW : HOT, false); c.restore();
  shape(c, inner, 2.6, LINE, false);
} };
const mast: House = { w: 30, h: 168, hit: [[9, 12, 160], [4, 22, 96]], draw(c, lit) {
  shape(c, 'M6 0L12 -84H18L24 0M12 -98L14 -142H16L18 -98M15 -142V-166'); shape(c, 'M5 -84Q5 -98 15 -98Q25 -98 25 -84z');
  thin(c, 'M9 -42H21M10.5 -63H19.500M7.5 -21H22.5'); shape(c, 'M9 -89H21', lit ? 4 : 1.7, lit ? GLOW : HOT, false); if (lit) shape(c, 'M13 -167a2 2 0 0 1 4 0a2 2 0 0 1 -4 0', 1, GLOW, GLOW);
} };
/** The first three buildings are low */
const LOW = [flats(54, 46), center, flats(66, 62)], ALL = [...LOW, palace, flats(46, 92), maiden, flats(64, 108), flame(0, 448, 76, 165), flame(1, 562, 70, 138), mast];

/** A grey cloud that hangs from above. Its lowest point is y = 0 */
const storm: House = { w: 96, h: 290, hit: [], draw(c) {
  c.fillStyle = '#26282d'; c.lineWidth = 1.7; c.strokeStyle = '#8b8e94';
  c.beginPath(); c.moveTo(6, -290); c.lineTo(6, -24); c.arc(20, -20, 15, 3.3, 1, true); c.arc(48, -19, 18, 2.5, 0.5, true); c.arc(77, -21, 15, 2, -0.2, true); c.lineTo(91, -290); c.fill(); c.stroke();
  c.strokeStyle = '#fff'; c.lineCap = 'round'; c.beginPath(); c.moveTo(39, -28); c.lineTo(44, -25); c.moveTo(58, -28); c.lineTo(53, -25); c.moveTo(45, -14); c.quadraticCurveTo(48.5, -18, 52, -14); c.stroke();
} };
const bush: House = { w: 60, h: 22, hit: [], draw(c) { shape(c, 'M2 0a11 11 0 0 1 12 -11a14 14 0 0 1 25 -3a11 11 0 0 1 16 14'); } };

const POP = [{ transform: 'scale(1.35)' }, { transform: 'none' }];
type Item = { x: number; kind: House; done: boolean; /** Lowest point of a grey cloud, 0 without one */ roof: number };

function play(button: HTMLButtonElement) {
  const template = button.nextElementSibling as HTMLTemplateElement, t = template.dataset as Record<string, string>;
  const host = document.querySelector<HTMLElement>('[data-lost]')!;
  const stage = (template.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
  const $ = <E extends HTMLElement>(n: string) => stage.querySelector<E>(`[data-g=${n}]`)!;
  const cv = stage.querySelector('canvas')!, c = cv.getContext('2d')!, score = $('score'), note = $('note'), over = $('over');
  host.append(stage); host.dataset.play = '';

  let W = 0, k = 1, art = new Map<House, HTMLCanvasElement[]>();
  let raf = 0, last = 0, time = 0, x = 0, y = 130, vy = 0, hold = false, free = true, n = 0, passed = 0, next = 0, gust = 0, way = 1, crash = 0, state: 'on' | 'paused' | 'over' = 'on';
  let items: Item[] = [], before: House | null = null;

  const size = () => {
    const q = Math.min(devicePixelRatio || 1, 2), b = host.getBoundingClientRect();
    cv.width = Math.round(b.width * q); cv.height = Math.round(b.height * q); k = cv.height / H; W = cv.width / k;
    art = new Map();
    for (const house of [...ALL, storm, bush]) {
      art.set(house, (house.hit.length ? [false, true] : [false]).map((lit) => {
        const a = document.createElement('canvas'), d = a.getContext('2d')!;
        a.width = Math.ceil((house.w + 8) * k); a.height = Math.ceil((house.h + 40) * k);
        d.setTransform(k, 0, 0, k, 4 * k, (house.h + 36) * k); d.lineJoin = d.lineCap = 'round'; house.draw(d, lit); return a;
      }));
    }
  };
  const put = (kind: House, at: number, foot: number, lit = 0) => { const a = art.get(kind)![lit]; c.drawImage(a, at - 4, foot - kind.h - 36, a.width / k, a.height / k); };

  const add = () => {
    let kind = n < 3 ? LOW[n] : before!;
    while (kind === before) kind = ALL[Math.floor(Math.random() * ALL.length)];
    const room = Math.max(G.tightest, G.room - (n - G.ceiling) * 3), roof = GROUND - Math.max(...kind.hit.map((h) => h[2])) - room;
    items.push({ x: next, kind, done: false, roof: n >= G.ceiling && roof > 34 && Math.random() < 0.55 ? roof : 0 });
    before = kind; n++; next += kind.w + Math.max(G.least, G.space - n * G.closer);
  };
  const hits = (i: Item) => {
    // a little smaller than the cloud looks
    const left = me() - 14 - i.x, right = left + 28;
    for (const h of i.kind.hit) if (right > h[0] && left < h[0] + h[1] && y + 7 > GROUND - h[2]) return true;
    return i.roof > 0 && right > i.kind.w / 2 - 38 && left < i.kind.w / 2 + 38 && y - 9 < i.roof - 4;
  };
  /** Where the cloud flies in the world */
  const me = () => x + Math.min(W * 0.24, 130);

  const draw = () => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 0, 0);
    c.lineCap = c.lineJoin = 'round';
    // far dots, like the land on the globe
    c.fillStyle = '#4a4d53'; const drift = calm ? 0 : x * 0.15;
    for (let i = 0; i < 26; i++) { const sx = ((i * 97 - drift) % (W + 20) + W + 20) % (W + 20) - 10; c.fillRect(sx, 18 + (i * 61) % 170, 1.8, 1.8); }
    for (let i = Math.floor(x / 190); i * 190 < x + W; i++) put(bush, i * 190 - x + ((i * 53) % 90), GROUND);
    for (const i of items) { if (i.roof) put(storm, i.x + i.kind.w / 2 - 48 - x, i.roof); put(i.kind, i.x - x, GROUND, i.done ? 1 : 0); }
    // the shore and the water
    c.fillStyle = INK; c.fillRect(0, GROUND, W, 20);
    c.strokeStyle = LINE; c.lineWidth = 1.7; c.beginPath(); c.moveTo(0, GROUND); c.lineTo(W, GROUND); c.moveTo(0, GROUND + 6); c.lineTo(W, GROUND + 6); c.stroke();
    c.strokeStyle = HOT; c.beginPath(); for (let i = Math.floor(x / 130); i * 130 < x + W; i++) { const at = i * 130 - x + ((i * 37) % 60); c.moveTo(at, GROUND + 13); c.lineTo(at + 30, GROUND + 13); } c.stroke();
    // wind: lines show it before it pushes
    const blow = time - gust;
    if (blow > -0.7 && blow < G.blow && state !== 'over') {
      c.strokeStyle = '#fff'; c.globalAlpha = Math.min(1, (blow + 0.7) * 3, (G.blow - blow) * 3) * 0.8; c.beginPath();
      const mx = me() - x; for (let i = 0; i < 5; i++) {
        const go = calm ? 0.5 : ((time * 1.5 + i * 0.37) % 1), wx = mx - 62 + i * 27, wy = y - way * (go - 0.5) * -70 + (i % 2) * 8;
        c.moveTo(wx, wy - way * 13); c.lineTo(wx, wy + way * 5); c.moveTo(wx - 4, wy + way); c.lineTo(wx, wy + way * 5); c.lineTo(wx + 4, wy + way);
      }
      c.stroke(); c.globalAlpha = 1;
    }
    // drops of air under a push, and the burst of a crash
    c.fillStyle = crash ? HOT : '#fff';
    for (let i = 0; i < puffs.length; i += 5) {
      const age = (time - puffs[i]) / 0.45; if (age >= 1) continue;
      const far = 1 - (1 - age) ** 3; c.globalAlpha = 1 - age; c.beginPath();
      c.arc(puffs[i + 1] - x + puffs[i + 3] * far, puffs[i + 2] + puffs[i + 4] * far, 2.2 - age, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    // the cloud: it stretches with a push, tilts with its way and comes in from the left
    const push = calm || crash ? 0 : Math.max(0, 1 - (time - pushed) * 5) * 0.14, enter = calm ? 0 : Math.max(0, 1 - time / 0.7) ** 3 * -(me() - x + 40);
    const lean = Math.max(-0.16, Math.min(0.16, vy / 1100)), flat = crash ? Math.min(1, (time - crash) * 4) : 0;
    c.save(); c.translate(me() - x + enter, y + (free && !calm ? Math.sin(time * 4) * 3 : 0)); c.rotate(lean); c.scale((1 + flat * 0.18 - push) * 0.52, (1 - flat * 0.25 + push) * 0.52); c.translate(-50, -34);
    c.fillStyle = INK; c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.fill(body); c.stroke(body);
    c.beginPath();
    if (crash) { for (const e of [40, 58]) { c.moveTo(e - 3, 32); c.lineTo(e + 3, 38); c.moveTo(e + 3, 32); c.lineTo(e - 3, 38); } c.moveTo(45, 46); c.quadraticCurveTo(49, 42, 53, 46); }
    else { c.moveTo(40, 34); c.lineTo(40, 37); c.moveTo(58, 34); c.lineTo(58, 37); c.moveTo(45, 42); c.quadraticCurveTo(49, hold ? 48 : 46, 53, 42); }
    c.stroke(); c.restore();
  };
  /** Small dots that fly apart: start, place and way, five numbers for each. The oldest are used again */
  const puffs = new Float64Array(12 * 5).fill(-9); let puff = 0, pushed = -9;
  const blowOut = (count: number, dx: number, dy: number, turn: number) => { if (!calm) for (let i = 0; i < count; i++) { const a = turn + (i / count) * Math.PI * 2; puffs.set([time, me() + dx, y + dy, Math.cos(a) * (count > 4 ? 34 : 10), count > 4 ? Math.sin(a) * 34 : 14 + i * 3], puff); puff = (puff + 5) % puffs.length; } };
  const body = new Path2D('M24 56a17 17 0 0 1-2-33.8A25 25 0 0 1 68 17a20 20 0 0 1 9 39z');

  const hit = () => { crash = time; vy = calm ? 0 : -110; blowOut(10, 14, 0, 0.3); };
  const frame = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000); last = now; time += dt;
    // a short stop, a hop, and down it goes
    if (crash) { if (time - crash > 0.09) { vy += 620 * dt; y = Math.min(GROUND - 9, y + vy * dt); } draw(); if (time - crash > 0.85) return finish(); raf = requestAnimationFrame(frame); return; }
    raf = requestAnimationFrame(frame);
    const blow = time - gust;
    if (blow > G.blow) { gust = time + G.every * (0.8 + Math.random() * 0.5); way = Math.random() < 0.5 ? -1 : 1; if (note.textContent !== t.hint) note.textContent = ''; }
    else if (blow > -0.7 && !note.textContent) note.textContent = way > 0 ? t.down : t.up;
    // it hovers until the first press
    if (!free) { vy += ((hold ? -G.lift : G.sink) + (blow > 0 && blow < G.blow ? way * G.push : 0)) * dt; vy = Math.max(-G.limit, Math.min(G.limit, vy)); }
    else if (time > 1.6) free = false;
    y += vy * dt; if (y < 16) { y = 16; vy = Math.max(0, vy); }
    x += Math.min(G.fastest, G.speed + passed * G.faster) * dt;
    while (next < x + W + 60) add();
    if (items[0] && items[0].x + items[0].kind.w < x - 40) items.shift();
    for (const i of items) {
      if (!crash && hits(i)) hit();
      if (!i.done && i.x + i.kind.w < me() - 17) { i.done = true; score.textContent = String(++passed); if (!calm) score.animate(POP, 320); if (note.textContent === t.hint) note.textContent = ''; }
    }
    if (!crash && y > GROUND - 8) hit();
    draw();
  };
  const run = () => { last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  /** Nobody is looking: wait for the next press */
  const pause = () => { if (state !== 'on' || !raf) return; stop(); state = 'paused'; hold = false; note.textContent = t.paused; };

  const press = () => {
    if (state === 'over') return;
    if (state === 'paused') { state = 'on'; note.textContent = ''; run(); }
    hold = true; free = false; vy -= G.tap; pushed = time; blowOut(3, -8, 10, 0);
  };
  const begin = () => {
    stop(); state = 'on'; time = x = vy = passed = n = crash = 0; y = 130; puffs.fill(-9); pushed = -9; hold = false; free = true; items = []; before = null; next = Math.max(W * 0.9, 360); gust = G.gust; way = -1;
    score.textContent = '0'; note.textContent = t.hint; over.hidden = true; cv.focus({ preventScroll: true }); run();
  };
  const finish = () => {
    stop(); state = 'over';
    let old = 0;
    try { old = Number(localStorage.getItem(KEY)) || 0; if (passed > old) localStorage.setItem(KEY, String(passed)); } catch { /* plays without a memory */ }
    note.textContent = ''; over.hidden = false; over.classList.add('wait');
    $('said').textContent = `${(passed === 1 ? t.one : t.many).replace('#', String(passed))} ${passed > old ? (old ? t.record : '') : old ? t.best.replace('#', String(old)) : ''}`;
    // the last quick tap must not start the next flight
    setTimeout(() => { over.classList.remove('wait'); if (!over.hidden) $('again').focus({ preventScroll: true }); }, 600);
  };
  const ears = new AbortController(), { signal } = ears;
  const close = () => { stop(); state = 'over'; ears.abort(); watch.disconnect(); grow.disconnect(); stage.remove(); delete host.dataset.play; button.focus(); };

  cv.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); cv.focus({ preventScroll: true }); press(); }, { signal });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { hold = false; }, { signal });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return close();
    if ((e.key !== ' ' && e.key !== 'ArrowUp') || document.activeElement !== cv) return;
    e.preventDefault(); if (!e.repeat) press();
  }, { signal });
  document.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') hold = false; }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal });
  $('again').onclick = begin; $('close').onclick = close;
  const watch = new IntersectionObserver((list) => { if (!list.at(-1)!.isIntersecting) pause(); });
  const grow = new ResizeObserver(() => { size(); draw(); });
  scrollTo({ top: 0, behavior: 'instant' });
  size(); begin(); watch.observe(cv); grow.observe(host);
}

const button = document.querySelector<HTMLButtonElement>('[data-wind]')!;
button.onclick = () => play(button);
play(button);
