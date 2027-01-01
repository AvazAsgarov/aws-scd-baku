// The windows of the game on the skyline of lib/skyline.js, in its units. Each one is a centre and a path.
export type Spot = { x: number; y: number; d: string; /** Line width, 0 for a filled shape */ w: number };

/** Three curved floors of a Flame Tower */
const floors = (x: number, y: number, w: number): Spot => ({ x, y, w: 3.4, d: [-6, 0, 6].map((dy) => `M${x - w / 2} ${y + dy}q${w / 2} ${-w / 14} ${w} -.2`).join('') });
/** Windows of a house, the same ones as in the drawing */
const house = (a: number, top: number, b: number, n: number): Spot => {
  const s = (b - a - 7.2) / n;
  let d = '';
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) d += `M${a + 3.6 + s * (i + 0.15)} ${top + 4.8 + j * 8}h${s * 0.7}v4.8h${-s * 0.7}z`;
  return { x: (a + b) / 2, y: top + 15, w: 0, d };
};
/** Pointed or round windows side by side: [middle, top, bottom] */
const arches = (w: number, list: number[][]): Spot => ({
  x: list.reduce((s, [x]) => s + x, 0) / list.length, y: (list[0][1] + list.at(-1)![2]) / 2, w: 0,
  d: list.map(([x, t, b]) => `M${x - w / 2} ${b}V${t + w * 0.6}Q${x - w / 2} ${t + w * 0.2} ${x} ${t}Q${x + w / 2} ${t + w * 0.2} ${x + w / 2} ${t + w * 0.6}V${b}z`).join(''),
});
const maiden = (x: number, y: number) => arches(8, [[x - 7, y - 9, y + 8], [x + 7, y - 9, y + 8]]);
/** Glass between the lines of the Heydar Aliyev Center */
const glass = (x: number, a: number, b: number): Spot => ({ x, y: (a + b) / 2, w: 6, d: `M${x - 5.6} ${a}V${b}M${x + 5.6} ${a}V${b}` });

// The most important windows come first: a small screen has room for fewer
/** The whole skyline, for wide screens */
export const CITY = [
  floors(479.5, 432, 22), floors(482, 472, 34), floors(482, 512, 44), floors(604, 460, 20), floors(601, 499, 32), floors(600, 538, 42), floors(547, 496, 18),
  floors(545.5, 535, 24), arches(8, [[47.2, 559, 582], [66, 554, 578]]), arches(8, [[126.5, 557, 580], [146, 562, 584]]),
  arches(7, [[171.5, 568, 590], [187, 571, 594], [201.5, 575, 597]]), arches(8, [[47.2, 592, 614], [66, 590, 612]]), arches(8, [[126.5, 597, 617], [146, 599, 619]]),
  maiden(280.7, 518), maiden(320, 514), maiden(283, 560), maiden(334.7, 562), maiden(366, 560), maiden(321, 597), maiden(364, 597),
  glass(790.2, 596, 630), glass(812.8, 556, 586), house(667, 540.5, 695.5, 4), house(449, 549, 484, 5), glass(654.6, 604, 630), house(497, 566, 527, 4),
];
/** The Flame Towers from close up, for phones */
export const FLAMES = [
  floors(477.5, 424, 15), floors(480, 448.5, 26), floors(468.5, 473, 17), floors(493, 473, 17), floors(466.5, 497.5, 20), floors(493.5, 497.5, 20),
  floors(466.5, 522, 22), floors(495, 522, 22), floors(609, 450, 15), floors(602.5, 474.5, 25), floors(588.5, 499, 18), floors(613, 499, 17), floors(587, 523.5, 19), floors(613.5, 523.5, 19),
  floors(585, 548, 20), floors(612, 548, 20), floors(547.5, 479, 15), floors(547, 503.5, 20), floors(545.5, 528, 23),
  house(449, 549, 484, 5), house(497, 566, 527, 4), house(527, 569, 570.5, 6), house(604.5, 561.5, 631, 4), house(570.5, 578.5, 598, 4),
];

/** Distance between two windows as their square touch areas see it */
export const apart = (a: Spot, b: Spot) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
/** As many windows as fit when every one needs `need` units for itself */
export const pick = (list: Spot[], need: number, most: number) => list.reduce<Spot[]>((kept, s) => {
  if (kept.length < most && kept.every((k) => apart(k, s) >= need)) kept.push(s);
  return kept;
}, []);
