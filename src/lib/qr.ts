// A QR code for a short address: 29 × 29 modules (version 3), up to 53 bytes. Made from the address, so it is always right.
const SIZE = 29;

/** Multiplication in the field the error correction uses */
const mul = (a: number, b: number) => { let r = 0; for (let i = 7; i >= 0; i--) { r = (r << 1) ^ ((r >> 7) * 0x11d); if ((b >> i) & 1) r ^= a; } return r; };
function correction(data: number[], n: number) {
  // the generator: (x - 1)(x - 2)(x - 4)…
  const g = [...Array(n - 1).fill(0), 1];
  for (let i = 0, root = 1; i < n; i++, root = mul(root, 2)) for (let j = 0; j < n; j++) g[j] = mul(g[j], root) ^ (g[j + 1] ?? 0);
  const rest: number[] = Array(n).fill(0);
  for (const byte of data) { const f = byte ^ rest.shift()!; rest.push(0); g.forEach((v, i) => { rest[i] ^= mul(v, f); }); }
  return rest;
}

/** Rows of modules, true is dark. null when the address is too long */
export function qr(text: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  // level M repairs more damage, level L holds more
  const [level, room, extra] = bytes.length <= 42 ? [0, 44, 26] : [1, 55, 15];
  if (bytes.length > room - 2) return null;
  let bits = `0100${bytes.length.toString(2).padStart(8, '0')}${bytes.map((b) => b.toString(2).padStart(8, '0')).join('')}0000`;
  const data = bits.match(/.{8}/g)!.map((b) => parseInt(b, 2));
  for (let i = 0; data.length < room; i++) data.push(i % 2 ? 0x11 : 0xec);
  bits = [...data, ...correction(data, extra)].map((b) => b.toString(2).padStart(8, '0')).join('');

  const cell: (boolean | undefined)[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(undefined));
  const square = (cx: number, cy: number, r: number, light: number[]) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (cell[cy + y] && cx + x >= 0 && cx + x < SIZE) cell[cy + y][cx + x] = !light.includes(Math.max(Math.abs(x), Math.abs(y)));
  };
  for (let i = 0; i < SIZE; i++) cell[6][i] = cell[i][6] = i % 2 === 0;
  for (const [x, y] of [[3, 3], [SIZE - 4, 3], [3, SIZE - 4]]) square(x, y, 4, [2, 4]);
  square(22, 22, 2, [1]);

  // the description of the code: level and mask 0, twice
  let rest = level << 3;
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
  const info = ((level << 13) | rest) ^ 0x5412, bit = (i: number) => ((info >> i) & 1) === 1;
  for (let i = 0; i < 15; i++) {
    cell[i < 6 ? i : i < 8 ? i + 1 : SIZE - 15 + i][8] = bit(i);
    cell[8][i < 8 ? SIZE - 1 - i : i < 9 ? 7 : 14 - i] = bit(i);
  }
  cell[SIZE - 8][8] = true;

  // the data runs up and down in columns two wide, from the right
  let at = 0;
  for (let right = SIZE - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let i = 0; i < SIZE; i++) for (const x of [right, right - 1]) {
      const y = ((right + 1) & 2) === 0 ? SIZE - 1 - i : i;
      if (cell[y][x] === undefined) cell[y][x] = (bits[at++] === '1') !== ((x + y) % 2 === 0);
    }
  }
  return cell as boolean[][];
}
