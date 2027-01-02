// A grid of dots that shows a drawing and morphs into the next one. Dots move away from the pointer, a click
// sends a wave. Frames are drawn only while something moves and the field is on the screen.
import { FONT, raster, type Paint } from '@/lib/raster';
import { turn } from './quiet';

type Look = {
  /** Distance between dots in px, for the given size of the field */
  gap: (width: number, height: number) => number;
  ink: string;
  dim: string;
  hot: string;
};

const WAVE = 1500;

/** Starts the field and returns a function that shows another drawing */
export function dotField(cv: HTMLCanvasElement, look: Look, paint: Paint) {
  const c = cv.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, gap = 10, cols = 0, rows = 0, raf = 0, seen = false;
  let now = new Float32Array(0), goal = now;
  let waves: { x: number; y: number; t: number }[] = [];
  const ptr = { x: 0, y: 0, f: 0, on: false };

  const draw = (time: number) => {
    c.clearRect(0, 0, W, H);
    ptr.f += ((ptr.on ? 1 : 0) - ptr.f) * 0.14;
    waves = waves.filter((w) => time - w.t < WAVE);
    let busy = waves.length > 0 || Math.abs((ptr.on ? 1 : 0) - ptr.f) > 0.01;
    const paths = { ink: new Path2D(), dim: new Path2D(), hot: new Path2D() }, rest = new Path2D();
    const ox = (W - (cols - 1) * gap) / 2, oy = (H - (rows - 1) * gap) / 2, reach = Math.min(170, W * 0.24);
    for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
      const diff = goal[i] - now[i];
      if (Math.abs(diff) > 0.01) { now[i] += diff * (calm ? 1 : 0.15); busy = true; } else now[i] = goal[i];
      let px = ox + x * gap, py = oy + y * gap, r = 0.1 + 0.36 * now[i], heat = 0;
      if (ptr.f > 0.01) {
        const dx = px - ptr.x, dy = py - ptr.y, d = Math.hypot(dx, dy) || 1;
        if (d < reach) { heat = (1 - d / reach) ** 2 * ptr.f; px += (dx / d) * heat * gap * 2.2; py += (dy / d) * heat * gap * 2.2; r += heat * 0.2; }
      }
      for (const w of waves) {
        const dx = px - w.x, dy = py - w.y, d = Math.hypot(dx, dy) || 1, age = (time - w.t) / WAVE;
        const f = Math.exp(-(((d - age * W * 0.75) / 46) ** 2)) * (1 - age);
        if (f > 0.02) { px += (dx / d) * f * gap * 1.6; py += (dy / d) * f * gap * 1.6; r += f * 0.22; heat = Math.max(heat, f); }
      }
      // most dots are the small ones of the ground. A short line with round ends is the same dot and a third of the work
      if (r === 0.1) { rest.moveTo(px, py); rest.lineTo(px + 0.01, py); continue; }
      const rad = Math.min(r, 0.56) * gap, p = heat > 0.22 ? paths.hot : now[i] > 0.12 ? paths.ink : paths.dim;
      p.moveTo(px + rad, py); p.arc(px, py, rad, 0, 6.2832);
    }
    c.strokeStyle = look.dim; c.lineCap = 'round'; c.lineWidth = 0.2 * gap; c.stroke(rest);
    c.fillStyle = look.dim; c.fill(paths.dim);
    c.fillStyle = look.ink; c.fill(paths.ink);
    c.fillStyle = look.hot; c.fill(paths.hot);
    return busy;
  };
  const loop = (t: number) => { raf = seen && draw(t) ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (seen && !raf) raf = requestAnimationFrame(loop); };

  const size = () => {
    const b = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2);
    if (!b.width || (b.width === W && b.height === H)) return;
    W = b.width; H = b.height; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
    gap = look.gap(W, H); cols = Math.floor(W / gap) + 1; rows = Math.floor(H / gap) + 1;
    goal = raster(cols, rows, paint); now = new Float32Array(goal.length);
    wake();
  };
  const show = (next: Paint) => {
    paint = next;
    if (cols) { goal = raster(cols, rows, paint); wake(); }
  };

  const pos = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; };
  const out = () => { ptr.on = false; wake(); };
  if (!calm) {
    cv.addEventListener('pointermove', (e) => { pos(e); ptr.on = true; wake(); });
    cv.addEventListener('pointerdown', (e) => { pos(e); waves.push({ x: ptr.x, y: ptr.y, t: performance.now() }); wake(); });
    cv.addEventListener('pointerleave', out); cv.addEventListener('pointercancel', out);
  }

  new ResizeObserver(() => turn(size)).observe(cv);
  new IntersectionObserver((list) => { seen = list.at(-1)!.isIntersecting; wake(); }, { threshold: 0.15 }).observe(cv);
  // letters and numbers are drawn again when the font is there
  document.fonts.load(`800 40px ${FONT}`, 'A0').then(() => show(paint));
  return show;
}
