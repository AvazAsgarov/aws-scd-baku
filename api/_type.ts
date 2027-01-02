// Sets words as SVG paths in the site's typeface. Used by the countdown and by the buttons of the README.
import { FACES } from './_glyphs.ts';

type Weight = 600 | 800;
/** Space between letters, as a share of the size: large words stand closer, like the headings of the site */
const TIGHT = -0.03;

/** Every letter with the place where it starts, and the width of the whole text. 1 is the size of the text */
function set(text: string, weight: Weight, tight: number) {
  const { glyphs, kern } = FACES[weight], letters: [letter: string, x: number][] = [];
  let pen = 0;
  for (let i = 0; i < text.length; i++) {
    if (!glyphs[text[i]]) throw new Error(`No shape for "${text[i]}". Add it to LETTERS in docs/images/glyphs.py`);
    letters.push([text[i], pen]);
    pen += glyphs[text[i]][0] / 1000;
    if (i < text.length - 1) pen += (kern[text[i] + text[i + 1]] ?? 0) / 1000 + tight;
  }
  return { letters, width: pen };
}

export const width = (text: string, weight: Weight = 600, tight = TIGHT) => set(text, weight, tight).width;

const round = (v: number) => Math.round(v * 100) / 100;
/** A text whose left end stands on the line at x, y */
export const write = (text: string, x: number, y: number, size: number, weight: Weight = 600, tight = TIGHT) =>
  `<g transform="translate(${round(x)} ${round(y)})scale(${round(size) / 1000})">${set(text, weight, tight).letters
    .filter(([letter]) => letter !== ' ')
    .map(([letter, at]) => `<path transform="translate(${Math.round(at * 1000)})" d="${FACES[weight].glyphs[letter][1]}"/>`).join('')}</g>`;
