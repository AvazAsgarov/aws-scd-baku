// Baku skyline: Ismailiyya Palace, Maiden Tower, Flame Towers, Heydar Aliyev Center. Everything is a vector line.
// Units: 31 to 920 wide, ground at y=640. Each shape: { d, c: 'ink' | 'hot', w, a, f: covers what is behind it }
const r1 = (v) => Math.round(v * 10) / 10;
const lerp = (a, b, t) => a + (b - a) * t;

// Outlines of the three Flame Towers, open at the bottom
export const TOWERS = [
  'M449 566C447 522 452 487 459 455C463 438 466 421 464 401.5C481 405 493 421 498 440C507 474 514 515 524 566',
  'M563 572C567 532 577 493 587.5 463C593 446 604 433 620 429C617 450 622 468 625 486C629 510 632 535 630 572',
  'M522.5 566C526 532 531 507 537 483C540 471 545 459 558.6 456C557 474 561 496 563.5 512C566 528 567 545 567 566',
];

export function skyline() {
  const out = [], G = 640;
  const add = (d, o = {}) => out.push({ d, c: 'ink', w: 1.7, a: 1, ...o });
  const line = (pts, o, z = '') => add(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join('') + z, o);
  const hot = { c: 'hot', w: 1.7 };

  // trees and bushes: the shared outline of circles
  const cloud = (B, o = {}) => {
    add(B.map(([x, y, r]) => `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0zM${r1(x - r * 0.97)} ${r1(y)}H${r1(x + r * 0.97)}V${G + 1}H${r1(x - r * 0.97)}z`).join(''), { f: 1, w: 0 });
    let d = '';
    B.forEach(([x, y, r], i) => {
      let s = null; const N = 180, p = (k) => { const t = (k / N) * 2 * Math.PI + Math.PI / 2; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; };
      const end = (u) => (u < x ? B.every(([a, , q]) => x - r <= a - q) : B.every(([a, , q]) => x + r >= a + q)); const free = (k) => { const [u, v] = p(k); return v < G && (v <= y || (end(u) && Math.abs(u - x) > r * 0.72)) && !B.some(([a, b, q], j) => j !== i && (Math.hypot(u - a, v - b) < q - 0.05 || (v > y && Math.abs(u - a) < q && v > b))); };
      for (let k = 0; k <= N; k++) { const on = k < N && free(k); if (on && s === null) s = k; if (!on && s !== null) { if (k - s > 8) { const [a, b] = p(s), [e, f] = p(k - 1); d += `M${r1(a)} ${r1(b)}A${r} ${r} 0 ${(k - 1 - s) / N > 0.5 ? 1 : 0} 1 ${r1(e)} ${r1(f)}`; } s = null; } }
    });
    add(d, { w: 1.6, ...o });
  };
  const trunk = (x, y, h) => add(`M${x} ${G}V${y}M${x} ${y + h * 0.45}L${x - h * 0.36} ${y + h * 0.08}M${x} ${y + h * 0.5}L${x + h * 0.4} ${y + h * 0.12}`, { w: 1.3, a: 0.8 });

  // ---- Flame Towers ----
  add('M522.5 566C526 532 531 507 537 483C540 471 545 459 558.6 456C557 474 561 496 563.5 512C566 528 567 545 567 566z', { f: 1, w: 0 });
  add('M522.5 566C526 532 531 507 537 483C540 471 545 459 558.6 456C557 474 561 496 563.5 512C566 528 567 545 567 566');
  [[539, 556, 488], [537, 557, 494.5], [532, 562, 522], [530.5, 563, 529], [529, 563.5, 536.5]].forEach(([a, b, y]) => add(`M${a} ${y}Q${(a + b) / 2} ${y - 1.2} ${b} ${y - 0.2}`, { ...hot, k: 1 }));
  const [tall, twin] = TOWERS;
  add(tall + 'z', { f: 1, w: 0 }); add(tall);
  [[466, 495, 441.5], [464, 497.5, 450], [457, 502.5, 480.5], [455, 505, 490], [453.5, 507.5, 499.5], [452.5, 509.5, 509], [451.8, 511.5, 518.5]].forEach(([a, b, y]) => add(`M${a} ${y}Q${(a + b) / 2} ${y - 2.6} ${b} ${y - 0.2}`, { ...hot, k: 1 }));
  add(twin + 'z', { f: 1, w: 0 }); add(twin);
  [[589.5, 616.5, 465], [586.5, 617.5, 473.5], [580.5, 622, 496], [578, 623.5, 505], [576, 625, 514], [574, 626, 523]].forEach(([a, b, y]) => add(`M${a} ${y}Q${(a + b) / 2} ${y - 2.2} ${b} ${y - 0.2}`, { ...hot, k: 1 }));

  // ---- city houses ----
  line([[386, 561], [399, 561], [401, 558], [416, 558]], { w: 1.4, a: 0.85 });
  line([[498, 558.5], [515.5, 558.5], [515.5, 554], [543.5, 554], [543.5, 558], [560, 558], [560, 600], [498, 600]], { w: 1.4, a: 0.85, f: 1 });
  line([[695, 558], [704, 558], [706.5, 554.5], [722, 554.5], [724.5, 558.5], [733, 559.5], [737, 565], [748, 565.5], [756, 570], [756, 600], [695, 600]], { w: 1.4, a: 0.85, f: 1 });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  [[661, 543.5, 668, 0], [449, 549, 484, 5], [483.5, 554.5, 498.5, 2], [415.5, 546.5, 445, 4], [497, 566, 527, 4], [527, 569, 570.5, 6], [570.5, 578.5, 598, 4], [597.5, 568.5, 605, 0], [604.5, 561.5, 631, 4], [631, 554, 663, 4], [667, 540.5, 695.5, 4]].forEach(([a, y, b, n]) => {
    line([[a, 604], [a, y], [b, y], [b, 604]], { w: 1.4, a: 0.95, f: 1 });
    if (!n) return; const m = 3.6, s = (b - a - 2 * m) / n;
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const on = rnd() > 0.91; add(`M${r1(a + m + s * i + s * 0.2)} ${r1(y + 5 + j * 8)}h${r1(s * 0.6)}v4.4h${r1(-s * 0.6)}z`, on ? { c: 'hot', w: 0.9, a: 0.95 } : { w: 0.8, a: 0.5 }); }
  });
  cloud([[402, 593, 15], [417, 601, 14], [430, 617, 17], [444, 604, 12], [461, 597, 16], [477, 604, 13], [490, 616, 13], [505, 608, 11], [519, 612, 12], [533, 604, 13], [547, 611, 11], [560, 618, 12], [574, 610, 11], [588, 617, 12], [600, 626, 13]]);
  trunk(452, 612, 28); trunk(533, 616, 24);
  cloud([[470, 634, 13], [486, 629, 13], [501, 635, 10]]); cloud([[557, 636, 9], [570, 631, 11], [583, 635, 9]]);

  // ---- Heydar Aliyev Center ----
  const outer = [[617.3, 596.3], [628, 586], [641, 584.2], [652.3, 584.2], [673, 584.2], [690, 591], [710.7, 589.8], [738, 588], [757, 566], [785.3, 547.3], [797, 539], [808, 532.2], [819.2, 532.2]];
  const inner = [[622, 603.3], [629, 596.3], [638.3, 594.5], [646.5, 594.5], [673.3, 594.5], [696.7, 624.3], [731.7, 624.3], [762, 624.3], [778.3, 582.3], [790, 563.7], [799.3, 548.5], [807.5, 541.5], [819.2, 541.5]];
  const cub = (P) => `${r1(P[0][0])} ${r1(P[0][1])}` + [0, 1, 2, 3].map((i) => 'C' + P.slice(i * 3 + 1, i * 3 + 4).map((q) => q.map(r1).join(' ')).join(' ')).join('');
  const shell = `M590 ${G}C600 621 607 606 ${cub(outer)}C832 532.2 839 547 842.5 566C846 588 847 616 840.5 ${G}`, glass = `M624 ${G}C612 628 611 612 ${cub(inner)}C832 541.5 837.8 556.7 839 580C840 603 840 620 834 628C831 633 826 ${G - 3} 816 ${G}`;
  add(shell + 'z', { f: 1, w: 0 });
  [0.18, 0.36, 0.54, 0.72, 0.88].forEach((t, i) => add('M' + cub(outer.map((p, k) => [lerp(p[0], inner[k][0], t), lerp(p[1], inner[k][1], t)])), { w: 0.9, a: 0.62 - i * 0.07 }));
  add(`M598 ${G}C606 622 612 609 619.5 600M607 ${G}C609 624 613 612 621 602`, { w: 0.9, a: 0.55 });
  // glass wall: vertical lines rise to the inner curve
  const bez = []; const all = [...inner, [832, 541.5], [837.8, 556.7], [839, 580]];
  for (let i = 0; i + 3 < all.length; i += 3) for (let k = 0; k <= 60; k++) { const t = k / 60, m = 1 - t, [a, b, c, d] = all.slice(i, i + 4), f = (j) => m ** 3 * a[j] + 3 * m * m * t * b[j] + 3 * m * t * t * c[j] + t ** 3 * d[j]; bez.push([f(0), f(1)]); }
  const top = (x) => bez.reduce((p, q) => (Math.abs(q[0] - x) < Math.abs(p[0] - x) ? q : p))[1];
  for (let x = 632, i = 0; x < 836; x += 11.3, i++) { const y = top(x) + 2.6; if (G - y < 5) continue; add(`M${r1(x)} ${G}V${r1(y)}`, i % 4 === 3 ? { w: 1.1, a: 0.6 } : { ...hot, w: 1.5 }); }
  [574, 603].forEach((y) => { const L = bez.filter((q) => q[0] > 735 && q[0] < 820 && Math.abs(q[1] - y) < 1.5)[0]; add(`M${r1(L[0] + 2)} ${y}H838`, { w: 1, a: 0.6 }); });
  add(glass, { w: 5.2 }); add(glass, { w: 2.4, c: 'bg' }); add(shell, { w: 1.9 });
  add(`M846 603C862 606 878 609 896 611`, { w: 1.3, a: 0.75 }); add('M852 616H884M862 624H902', { w: 1, a: 0.35 });

  // ---- Maiden Tower ----
  add(`M259 488.5Q301.5 470 343.7 487L345.6 534L364.8 532L372.8 527.2L388.8 528.8L395.5 ${G}H255.6z`, { f: 1, w: 0 });
  for (let i = 0; i < 27; i++) {
    const y = 510.5 + i * 5, k = i / 27, sag = lerp(9, 2, k), xl = lerp(258.6, 255.8, k), xr = y < 534 ? 344.6 : 336;
    add(`M${r1(xl)} ${r1(y)}Q${r1((xl + xr) / 2)} ${r1(y - sag * 1.7)} ${r1(xr)} ${r1(y - (y < 534 ? 1 : 2.4))}`, { w: 0.95, a: 0.6 });
    const z = 538 + i * 5; if (z < 638) { const x2 = lerp(389.4, 395.4, (z - 538) / 100); add(`M336 ${r1(z - 0.6)}Q352 ${r1(z)} 368.5 ${r1(z - 3)}L373 ${r1(z - 6)}Q382 ${r1(z - 7)} ${r1(x2)} ${r1(z - 5)}`, { w: 0.95, a: 0.6 }); }
  }
  [[0, 1.9], [7.5, 1.4], [16.5, 1.4]].forEach(([dy, w]) => add(`M${r1(259 - dy * 0.02)} ${488.5 + dy}Q301.5 ${470 + dy} ${r1(343.7 + dy * 0.04)} ${487 + dy}`, { w }));
  for (let i = 1; i < 17; i++) { const t = i / 17, x = lerp(259, 343.7, t), y = (1 - t) ** 2 * 488.5 + 2 * t * (1 - t) * 470 + t * t * 487; add(`M${r1(x)} ${r1(y + 10)}v4`, { w: 1.6, a: 0.75 }); }
  add(`M259 488.5L255.6 ${G}M343.7 487L345.6 533.6M336 535L364.8 532L372.8 527.2Q381 526 388.8 528.8L395.5 ${G}`, { w: 1.9 });
  add('M284.3 526.5V516.6a3.4 3.4 0 0 1 6.8 0V526.5zM338.4 569.6V559.6a3.3 3.3 0 0 1 6.6 0V569.6z', { ...hot, f: 1 }); add('M372.5 584.5V597.5', { w: 1.6 });

  // ---- Ismailiyya Palace, seen from the corner ----
  // left and right side: y is the height at the corner, it shrinks towards the ground as x moves away
  const FL = (x, y) => y + (98 - x) * 0.25 * ((G - y) / 119.7), FR = (x, y) => y + (x - 115) * 0.354 * ((G - y) / 112.5);
  add(`M31 ${G}V${r1(FL(31, 522))}L98 522V${G}zM115 ${G}V527.5L216.5 ${r1(FR(216.5, 527.5))}V${G}z`, { f: 1, w: 0 });
  const row = (F, a, b, y, o) => line([[a, F(a, y)], [b, F(b, y)]], o);
  const ogee = (F, x, w, t, b, o) => { const h = w / 2, y0 = F(x, t), s = y0 + w * 0.62; add(`M${r1(x - h)} ${r1(F(x - h, b))}V${r1(s)}C${r1(x - h)} ${r1(y0 + w * 0.2)} ${r1(x - h * 0.45)} ${r1(y0 + w * 0.1)} ${r1(x)} ${r1(y0)}C${r1(x + h * 0.45)} ${r1(y0 + w * 0.1)} ${r1(x + h)} ${r1(y0 + w * 0.2)} ${r1(x + h)} ${r1(s)}V${r1(F(x + h, b))}`, o); };
  [[FL, 98, 31, 522], [FR, 115, 216.5, 527.5]].forEach(([F, a, b, y]) => {
    row(F, a, b, y, { w: 1.8 }); row(F, a, b, y + 8, { w: 1.3 }); row(F, a, b, y + 14, { w: 1.3, a: 0.8 });
    row(F, a, b, y + 55, { w: 1.7 }); row(F, a, b, y + 59, { w: 0.9, a: 0.6 });
    const n = 26; for (let i = 1; i < n; i++) { const x = lerp(a, b, i / n); add(`M${r1(x)} ${r1(F(x, y + 9.8))}V${r1(F(x, y + 12.4))}`, { w: 1.1, a: 0.6 }); }
  });
  [[47.2, 11.4], [66, 12]].forEach(([x, w], i) => { ogee(FL, x, w, 543, 571, hot); ogee(FL, x, w, 586, G, i ? hot : { w: 1.5 }); }); ogee(FL, 91, 6.4, 544, 571, { w: 1.2, a: 0.7 });
  [[126.5, 11.6], [146, 11.2]].forEach(([x, w]) => { ogee(FR, x, w, 550, 578, hot); ogee(FR, x, w, 592, G, hot); });
  [[171.5, 9.8], [187, 9], [201.5, 8.2]].forEach(([x, w]) => { ogee(FR, x, w, 551, 578, hot); ogee(FR, x, w, 593, G, { w: 1.3, a: 0.75 }); });
  const pil = (F, x, y, o = { w: 1.1, a: 0.6 }) => add(`M${x} ${r1(F(x, y + 17))}V${r1(F(x, y + 53))}M${x} ${r1(F(x, y + 62))}V${G}`, o);
  [56.7, 38.5].forEach((x) => pil(FL, x, 522)); [136.3, 163.8, 179.4, 194.4, 208].forEach((x) => pil(FR, x, 527.5));
  // corner columns and spires
  const pier = (F, x, w, y, h) => {
    const t = F(x, y), l = x - w / 2, r = x + w / 2; add(`M${l} ${G}V${r1(t - 5)}H${r}V${G}`, { f: 1, w: 1.7 }); add(`M${l - 1.4} ${r1(t + 8)}H${r + 1.4}M${l - 1.4} ${r1(F(x, y + 55))}H${r + 1.4}`, { w: 1.4 });
    add(`M${l + 0.6} ${r1(t - 5)}C${l + 0.6} ${r1(t - 9)} ${r1(x - 1)} ${r1(t - 9)} ${x} ${r1(t - 5 - h)}C${r1(x + 1)} ${r1(t - 9)} ${r - 0.6} ${r1(t - 9)} ${r - 0.6} ${r1(t - 5)}`, { f: 1, w: 1.5 });
  };
  pier(FL, 34, 6, 522, 15); pier(FL, 80.5, 6, 522, 17); pier(FR, 158, 7, 527.5, 16); pier(FR, 213.5, 6, 527.5, 13);
  add(`M99.2 ${G}V511H115V${G}`, { f: 1, w: 1.9 }); add(`M103.5 516V576M110.8 516V576M103.5 584V${G}M110.8 584V${G}M99.2 579H115`, { w: 1, a: 0.6 });
  add('M97.4 511V507.5H116.8V511zM100.5 507.5C104 503 102.5 499 102.3 496H112C111.8 499 110.4 503 113.8 507.5', { f: 1, w: 1.6 });
  add('M100.4 495.8C97.6 490 102.5 486.5 107.1 485.6C111.8 486.5 116.6 490 113.9 495.8zM105.4 485.4C105.6 483 106.4 481.6 107.1 474.6C107.9 481.6 108.6 483 108.9 485.4', { f: 1, w: 1.6 });

  // ---- trees in front ----
  cloud([[226, 592, 14], [239, 601, 13], [248, 614, 14]]);
  cloud([[180, 624, 14], [202, 619, 18], [225, 628, 16], [243, 616, 14], [260, 606, 18], [281, 618, 17], [287, 630, 12]]); trunk(260, 612, 28); trunk(204, 622, 18);
  cloud([[41, 634, 9], [52, 628, 12], [69, 622, 16], [90, 629, 13], [106, 635, 10]]); cloud([[129, 636, 10], [145, 632, 12], [160, 636, 9]]);
  cloud([[281, 635, 9], [299, 629, 12], [315, 632, 9], [335, 626, 14], [354, 630, 11], [366, 636, 8]]);
  cloud([[414, 636, 9], [427, 632, 10], [440, 636, 8]]);

  // ---- shore and water ----
  add(`M20 ${G}H930V686H20z`, { f: 1, w: 0 }); add(`M31 ${G}H930`, { w: 1.7 }); add('M31 648.5H960', { w: 1.9, a: 0.9 });
  [[98, 131, 167, 661.5], [202, 202, 238, 661.5], [286, 334, 377, 661], [424, 424, 477, 662], [545, 587, 621, 661.8], [685, 685, 743, 661.6], [790, 790, 832, 660.8], [848, 848, 884, 660.8], [142, 142, 176, 668.6], [348, 348, 432, 668.4], [500, 500, 540, 668.6], [730, 779, 813, 668.6], [48, 48, 84, 668.6], [150, 150, 186, 675.4], [302, 302, 366, 675], [405, 405, 482, 676.6], [556, 556, 606, 677], [612, 612, 640, 677], [837, 837, 890, 676.6]].forEach(([a, m, b, y], i) => {
    const warm = m > a || [6, 8, 16].includes(i); if (m > a) line([[a, y], [m - 2, y]], { w: 1.3, a: 0.6 }); line([[m, y], [b, y]], warm ? { c: 'hot', w: 1.7, k: 2 } : { w: 1.2, a: 0.5 });
  });
  return out;
}
export function paintSkyline(c, ink, hot, bg) {
  c.lineJoin = c.lineCap = 'round';
  for (const s of skyline()) { const p = new Path2D(s.d); if (s.f) { c.globalAlpha = 1; c.fillStyle = bg; c.fill(p); } if (s.w) { c.globalAlpha = s.a; c.strokeStyle = s.c === 'hot' ? hot : s.c === 'bg' ? bg : ink; c.lineWidth = s.w; c.stroke(p); } }
  c.globalAlpha = 1;
}

// The same drawing as an SVG file
export const BOX = { x: 29, y: 396, w: 901, h: 290 };
export function skylineSvg(ink, hot, bg) {
  const col = { ink, hot, bg };
  const body = skyline().map((s) => `<path d="${s.d}"${s.f ? ` fill="${bg}"` : ''}${s.w ? ` stroke="${col[s.c]}" stroke-width="${s.w}"${s.a < 1 ? ` stroke-opacity="${r1(s.a * 10) / 10}"` : ''}` : ''}/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}" width="${BOX.w}" height="${BOX.h}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}
