// The result as an image, 1080 × 1350, drawn in the browser
import { VIEWS, flames } from '@/lib/flames';
import { FONT, raster, word, write as text } from '@/lib/raster';
import { CITY } from './spots';

const INK = '#131416', HOT = '#fb8a1c', SOFT = '#c9cace';

/** The image is made in steps, so that the page can move between them */
const rest = () => new Promise((go) => { setTimeout(go); });
/** words: the line above the number, the one below it, the question */
export async function poster(n: string, win: boolean, words: string[], event: string, address: string) {
  // drawn without the graphics card: getting a picture back from there stops the page for 80 ms on a laptop
  const W = 1080, H = 1350, PAD = 72, cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true })!;
  cv.width = W; cv.height = H;
  await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`, 'AZaz09')));
  const write = (line: string, y: number, size: number, weight: number, color: string) => {
    c.fillStyle = color;
    text(c, line, PAD, y, size, weight, size > 50 ? -0.045 : 0);
  };
  c.fillStyle = INK; c.fillRect(0, 0, W, H);
  write(event, 104, 32, 600, SOFT);
  await rest();
  write(words[0], 222, 92, 700, '#ffffff');

  await rest();
  // the number in dots, like the other numbers of the site
  const gap = 10.4, cols = Math.floor((W - PAD * 2) / gap) + 1, rows = 30, dots = raster(cols, rows, word(`${n}%`, 1));
  const lit = new Path2D(), unlit = new Path2D();
  dots.forEach((on, i) => {
    const x = PAD + (i % cols) * gap + 4, y = 278 + Math.floor(i / cols) * gap, r = (0.1 + 0.36 * on) * gap, p = on > 0.12 ? lit : unlit;
    p.moveTo(x + r, y); p.arc(x, y, r, 0, 7);
  });
  c.fillStyle = win ? HOT : '#ffffff'; c.fill(lit);
  c.fillStyle = '#4a4d53'; c.fill(unlit);
  await rest();
  write(words[1], 644, 44, 600, '#ffffff');
  await rest();
  write(words[2], 768, 92, 700, HOT);
  write(address, 832, 36, 600, '#ffffff');

  // the city from the Maiden Tower to the Heydar Aliyev Center
  const s = 1.72, x = W / 2 - 548 * s, y = H - 686 * s, img = document.querySelector<HTMLImageElement>('img[src="/baki.svg"]')!;
  await img.decode().catch(() => {});
  await rest();
  c.drawImage(img, x + 29 * s, y + 396 * s, 901 * s, 290 * s);
  c.setTransform(s, 0, 0, s, x, y); c.lineCap = 'round'; c.fillStyle = c.strokeStyle = '#ffc56b';
  for (const spot of CITY) { const p = new Path2D(spot.d); if (spot.w) { c.lineWidth = spot.w; c.stroke(p); } else c.fill(p); }
  if (win) {
    await rest();
    const v = VIEWS.city, fire = document.createElement('canvas');
    fire.width = Math.round(v.w * s); fire.height = Math.round(v.h * s);
    flames(fire.getContext('2d')!, true)(v, { t: 1700, level: 1, flagIn: 0, flagOut: 0, fade: 1, sparks: true });
    c.drawImage(fire, v.x, v.y, v.w, v.h);
  }
  await rest();
  const blob = await new Promise<Blob | null>((done) => cv.toBlob(done, 'image/png'));
  if (!blob) throw new Error('no image');
  return new File([blob], 'keep-baku-online.png', { type: 'image/png' });
}
