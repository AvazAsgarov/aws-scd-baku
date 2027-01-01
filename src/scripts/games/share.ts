// The result as an image, 1080 × 1350, drawn in the browser
import { VIEWS, flames } from '@/lib/flames';
import { FONT, raster, word } from '@/lib/raster';
import { CITY } from './spots';

const INK = '#131416', HOT = '#fb8a1c', SOFT = '#c9cace';

/** words: the line above the number, the one below it, the question */
export async function poster(n: string, win: boolean, words: string[], event: string, address: string) {
  const W = 1080, H = 1350, PAD = 72, cv = document.createElement('canvas'), c = cv.getContext('2d')!;
  cv.width = W; cv.height = H;
  await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`, 'AZaz09')));
  const write = (text: string, y: number, size: number, weight: number, color: string) => {
    c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color;
    if ('letterSpacing' in c) c.letterSpacing = `${size > 50 ? -size * 0.045 : 0}px`;
    c.fillText(text, PAD, y);
  };
  c.fillStyle = INK; c.fillRect(0, 0, W, H);
  write(event, 104, 32, 600, SOFT);
  write(words[0], 222, 92, 700, '#ffffff');

  // the number in dots, like the other numbers of the site
  const gap = 10.4, cols = Math.floor((W - PAD * 2) / gap) + 1, rows = 30, dots = raster(cols, rows, word(`${n}%`, 1));
  for (let i = 0; i < dots.length; i++) {
    const on = dots[i];
    c.fillStyle = on > 0.12 ? (win ? HOT : '#ffffff') : '#4a4d53';
    c.beginPath(); c.arc(PAD + (i % cols) * gap + 4, 278 + Math.floor(i / cols) * gap, (0.1 + 0.36 * on) * gap, 0, 7); c.fill();
  }
  write(words[1], 644, 44, 600, '#ffffff');
  write(words[2], 768, 92, 700, HOT);
  write(address, 832, 36, 600, '#ffffff');

  // the city from the Maiden Tower to the Heydar Aliyev Center
  const s = 1.72, x = W / 2 - 548 * s, y = H - 686 * s, img = document.querySelector<HTMLImageElement>('img[src="/baki.svg"]')!;
  await img.decode().catch(() => {});
  c.drawImage(img, x + 29 * s, y + 396 * s, 901 * s, 290 * s);
  c.setTransform(s, 0, 0, s, x, y); c.lineCap = 'round'; c.fillStyle = c.strokeStyle = '#ffc56b';
  for (const spot of CITY) { const p = new Path2D(spot.d); if (spot.w) { c.lineWidth = spot.w; c.stroke(p); } else c.fill(p); }
  if (win) {
    const v = VIEWS.city, fire = document.createElement('canvas');
    fire.width = Math.round(v.w * s); fire.height = Math.round(v.h * s);
    flames(fire.getContext('2d')!, true)(v, { t: 1700, level: 1, flagIn: 0, flagOut: 0, fade: 1, sparks: true });
    c.drawImage(fire, v.x, v.y, v.w, v.h);
  }
  const blob = await new Promise<Blob | null>((done) => cv.toBlob(done, 'image/png'));
  if (!blob) throw new Error('no image');
  return new File([blob], 'keep-baku-online.png', { type: 'image/png' });
}
