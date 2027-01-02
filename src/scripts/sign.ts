// "Your logo here" in dots, see components/Sponsors.astro
import { word, type Paint } from '@/lib/raster';
import { dotField } from './dots';

/** From margin to margin: one line on a wide field. On a phone the first word goes above the others, as wide as they are */
const sign = (text: string): Paint => (c, cols, rows) => {
  const [first, ...rest] = text.split(' ');
  if (!rest.length || cols > rows * 4) return word(text, 1)(c, cols, rows);
  const top = rows * 0.6;
  word(first, 1)(c, cols, top); c.translate(0, top); word(rest.join(' '), 1)(c, cols, rows - top);
};
const cv = document.querySelector<HTMLCanvasElement>('[data-sign]')!;
dotField(cv, { gap: (w, h) => (w < 640 ? w / 58 : h / 17), ink: '#767774', dim: '#cfd0cb', hot: '#f04e00' }, sign(cv.dataset.sign!));
