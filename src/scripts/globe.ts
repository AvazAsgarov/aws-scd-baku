// The globe of the hero: land dots with WebGL, lines and cities on a 2D canvas above it.
// It turns slowly, can be dragged and paused, and stops while it is off the screen.
// Other scripts can hold it with the events `globe:pause` and `globe:resume` on document. After a resume it does
// what the visitor chose before: a globe the visitor paused stays paused.
import { CITIES, HOME, drawGlobe, landDots } from '@/lib/globe.js';

const RAD = Math.PI / 180;
const INK = '#ffffff', HOT = '#fb8a1c', BALL = ['#34373d', '#191b1e'];
/** Radius of the ball as a share of the canvas side. Lines rise above the ball, so the canvas is larger. */
const BALL_SHARE = 0.39;

const VERTEX = `
attribute vec3 p; uniform vec4 turn; uniform vec3 ptr; uniform float side;
void main() {
  float R = side * ${BALL_SHARE}, u = R / 455.0, z1 = p.x * turn.y + p.z * turn.x;
  vec3 q = vec3(p.x * turn.x - p.z * turn.y, p.y * turn.z - z1 * turn.w, p.y * turn.w + z1 * turn.z);
  vec2 at = vec2(side * 0.5 + q.x * R, side * 0.5 - q.y * R), away = at - ptr.xy;
  float d = max(length(away), 0.001), k = pow(max(0.0, 1.0 - d / (130.0 * u)), 2.0) * ptr.z * 20.0 * u;
  at += away / d * k;
  gl_Position = q.z < 0.03 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(at.x / side * 2.0 - 1.0, 1.0 - at.y / side * 2.0, 0.0, 1.0);
  gl_PointSize = 2.0 * (1.4 + 2.7 * q.z) * u + 1.0;
}`;
const FRAGMENT = `
precision mediump float;
void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0) * smoothstep(0.5, 0.36, d); }`;

/** Draws the land dots on the graphics card. Returns null where WebGL is missing. */
function landLayer(cv: HTMLCanvasElement) {
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!; gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const points = new Float32Array((landDots() as number[][]).flat());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const [turn, ptr, side] = ['turn', 'ptr', 'side'].map((n) => gl.getUniformLocation(program, n));
  return (lon: number, lat: number, S: number, q: number, at: { x: number; y: number; f: number }) => {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(turn, Math.cos(lon * RAD), Math.sin(lon * RAD), Math.cos(lat * RAD), Math.sin(lat * RAD));
    gl.uniform3f(ptr, at.x * q, at.y * q, at.f); gl.uniform1f(side, S * q);
    gl.drawArrays(gl.POINTS, 0, points.length / 3);
  };
}

const root = document.querySelector<HTMLElement>('[data-globe]')!;
const [ground, cv] = root.querySelectorAll('canvas');
const c = cv.getContext('2d')!, tag = root.querySelector<HTMLElement>('.tip')!, pause = root.nextElementSibling as HTMLButtonElement;
/** The visitor's own choice. A press before the globe starts wins over the start */
let choice: boolean | null = null;
let layer = landLayer(ground);
// without WebGL the land is drawn on the canvas above it
const lost = () => { layer = null; ground.style.display = 'none'; draw(); };
ground.addEventListener('webglcontextlost', lost);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// On wide screens the hero cuts the ball on the right, so it turns a little east to keep the lines to Asia in the picture.
// On phones Baku stands in the middle, above the small tower.
const REST = HOME.lon + (innerWidth > 820 ? 12 : 0);
let S = 0, q = 1, raf = 0, seen = true, on = false, held = false, active = -2, clock = 0.8, last = 0;
let lon = REST, lat = HOME.lat, speed = 0, idle = 0, drag: { x: number; y: number } | null = null;
const ptr = { x: 0, y: 0, f: 0, on: false };

const draw = () => {
  c.clearRect(0, 0, S, S);
  layer?.(lon, lat, S, q, ptr);
  const spots = drawGlobe(c, { linesOnly: !!layer, cx: S / 2, cy: S / 2, R: S * BALL_SHARE, lon, lat, t: clock, ink: INK, hot: HOT, core: INK, ball: BALL, ptr, active }) as [number, number, number][];
  let best = -2, near = 26;
  if (ptr.on && !drag) for (const [i, x, y] of spots) { const d = Math.hypot(x - ptr.x, y - ptr.y) - (i < 0 ? 6 : 0); if (d < near) { near = d; best = i; } }
  active = best;
  const hit = spots.find((p) => p[0] === best);
  tag.style.opacity = hit ? '1' : '0';
  if (hit) {
    tag.textContent = best < 0 ? root.dataset.here! : `${CITIES[best][0]}, ${CITIES[best][1]}`;
    tag.style.transform = `translate(${cv.offsetLeft + hit[1]}px, ${cv.offsetTop + hit[2]}px) translate(-50%, -165%)`;
  }
};
const loop = (now: number) => {
  raf = 0;
  if (!seen || !on || held) return;
  raf = requestAnimationFrame(loop);
  const step = Math.min(3, (now - last) / 16.7); last = now;
  clock += step / 60;
  ptr.f += ((ptr.on && !drag ? 1 : 0) - ptr.f) * 0.1 * step;
  if (!drag) {
    lon += speed * step; speed *= 0.96 ** step;
    // left alone for a while, it turns back to Baku
    if (now - idle > 5000) {
      const d = ((((REST + Math.sin(clock / 5.5) * 9 - lon + 180) % 360) + 360) % 360) - 180;
      lon += d * 0.013 * step; lat += (HOME.lat - lat) * 0.013 * step;
    }
  }
  draw();
};
const go = () => { if (on && seen && !held && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
const size = () => {
  const side = cv.getBoundingClientRect().width;
  if (!side || side === S) return;
  S = side; q = Math.min(devicePixelRatio || 1, innerWidth < 820 ? 1.5 : 2);
  for (const el of [cv, ground]) el.width = el.height = Math.round(S * q);
  c.setTransform(q, 0, 0, q, 0, 0); draw();
};
/** The button names what a press does: pause while the globe turns, spin while it stands */
const names = [pause.getAttribute('aria-label')!, pause.dataset.other!];
const turn = (v: boolean) => { on = v; pause.toggleAttribute('data-still', !v); pause.setAttribute('aria-label', names[v ? 0 : 1]); go(); };
pause.addEventListener('click', () => turn(choice = !(choice ?? (on || !calm))));
if (calm) turn(false);

const still = () => { if (!raf && !held) draw(); };
const pos = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; ptr.on = true; };
const down = (e: PointerEvent) => { pos(e); drag = { x: e.clientX, y: e.clientY }; speed = 0; idle = performance.now(); cv.setPointerCapture(e.pointerId); };
const move = (e: PointerEvent) => {
  pos(e); idle = performance.now();
  if (drag) {
    const k = 150 / S, dx = e.clientX - drag.x;
    lon -= dx * k; speed = -dx * k * 0.6; lat = Math.max(-50, Math.min(60, lat + (e.clientY - drag.y) * k));
    drag = { x: e.clientX, y: e.clientY };
  }
  still();
};
const up = () => { drag = null; idle = performance.now(); };
const out = () => { ptr.on = false; drag = null; still(); };

size();
// the first picture is enough for loading, motion starts when the browser is free
// a press on the pause button before this moment wins
const start = () => turn(choice ?? !calm);
if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 });
else setTimeout(start, 800); // older Safari
new ResizeObserver(size).observe(cv);
new IntersectionObserver((list) => { seen = list.at(-1)!.isIntersecting; go(); }).observe(cv);
document.addEventListener('globe:pause', () => { held = true; });
document.addEventListener('globe:resume', () => { held = false; go(); });
const events = { pointerdown: down, pointermove: move, pointerup: up, pointerleave: out, pointercancel: out };
for (const [n, f] of Object.entries(events)) cv.addEventListener(n, f as EventListener);
