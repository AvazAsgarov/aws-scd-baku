export const FONT = 'Geologica, sans-serif';

export type Paint = (c: CanvasRenderingContext2D, cols: number, rows: number) => void;

/** Turns a drawing into a cols × rows grid of dots: 0..1 coverage for each dot */
export function raster(cols: number, rows: number, paint: Paint) {
  const cv = document.createElement('canvas');
  cv.width = cols; cv.height = rows;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineCap = c.lineJoin = 'round';
  paint(c, cols, rows);
  const px = c.getImageData(0, 0, cols, rows).data;
  return Float32Array.from({ length: cols * rows }, (_, i) => px[i * 4 + 3] / 255);
}

let drop: CanvasRenderingContext2D | undefined;
/** A canvas collects what is drawn on it and does the work when somebody looks. This makes it do the work now */
export const send = (cv: HTMLCanvasElement) => { drop ??= document.createElement('canvas').getContext('2d')!; drop.drawImage(cv, 0, 0, 1, 1); };

/** Every text on a canvas is written with a font of 100px and scaled. A browser builds the font anew for each size it
    meets, which takes 4 ms on a laptop and 15 on a phone */
export const setFont = (c: CanvasRenderingContext2D, weight: number) => { c.font = `${weight} 100px ${FONT}`; };
/** tight: space between letters as a share of the size, where the browser has it (Safari from 26) */
export function write(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight = 800, tight = 0) {
  c.save();
  c.translate(x, y); c.scale(size / 100, size / 100);
  setFont(c, weight);
  if (tight) c.letterSpacing = `${tight * 100}px`;
  c.fillText(text, 0, 0);
  c.restore();
}

/** The largest text that fits the grid, centred */
export const word = (text: string, share = 0.94): Paint => (c, cols, rows) => {
  setFont(c, 800);
  const size = Math.min((cols * share * 100) / c.measureText(text).width, (rows * share) / 0.72);
  write(c, text, cols / 2, rows / 2 + size * 0.355, size);
};
