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

/** The largest text that fits the grid, centred */
export const word = (text: string, share = 0.94): Paint => (c, cols, rows) => {
  c.font = `800 100px ${FONT}`;
  const size = Math.min((cols * share * 100) / c.measureText(text).width, (rows * share) / 0.72);
  c.font = `800 ${size}px ${FONT}`;
  c.fillText(text, cols / 2, rows / 2 + size * 0.355);
};
