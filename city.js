// The city at dusk behind the pages, dot by dot. It is drawn once, when the site opens, and handed to the styles as pictures: --c-near is the row of
// towers behind the headline and at the foot of the page, --c-low the street of small houses behind every title, --c-far the skyline behind both,
// with its bridge, and --c-glow, --c-dawn, --c-stars and --c-moon are the sky. Above the foot of a page the last light of the day fades into the page:
// --c-noon on the light one, --c-dim on the dark one. style.css puts them together and says how big a dot is.
// Towers and street come in four pictures, one above the other. A few windows differ, so changing the picture now and then switches lights on and off.
window.CK_CITY = (() => {
'use strict';
const INK = { sky: '#33242c', a: '#3f2c36', b: '#533a43', c: '#704c50', d: '#96655a', far: '#3b2933', faint: '#81584f', near: '#22171d', dim: '#3b2a33', lit: '#dd9c7c', hot: '#f6dcbd', brick: '#9b454c', road: '#1b1217', pale: '#ecd3b8', shade: '#d9b79c', star: '#6d5059', glint: '#b98f86', sun: '#f5dfcc', warm: '#efcab0', rose: '#e2ab8e' };
const WIDE = 480, HIGH = 66, LOW = 28, FRAMES = 4, ROAD = 6;
// Some browsers hand out noise instead of a drawing, to protect the people who use them. There the sky stays plain.
const clean = () => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = INK.sky; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].every((v, i) => Math.abs(v - [51, 36, 44, 255][i]) < 6); };
// The same number gives the same throw every time, so the city never changes between two visits.
const dice = n => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// A sheet of dots. What sticks out on one side comes in again on the other, because the pictures repeat.
function sheet(w, h, draw) {
  const e = document.createElement('canvas'), c = e.getContext('2d'); e.width = w; e.height = h;
  const at = f => (x, y, a = 1, b = 1) => { for (const o of [0, w, -w]) f(x + o, y, a, b); };
  draw((k, ...r) => { c.fillStyle = INK[k]; at((x, y, a, b) => c.fillRect(x, y, a, b))(...r); }, at((x, y, a, b) => c.clearRect(x, y, a, b)));
  return `url("${e.toDataURL()}")`;
}

/* ------------------------------------------------------------------ what stands in the street, as rows of dots */
const KEY = { '#': 'near', o: 'lit', O: 'hot', b: 'brick', '-': 'dim', p: 'pale' };
const ART = {
  tank: ['.####.', '######', '######', '######', '.#..#.'], two: ['.####...####.', '######.######', '######.######', '.#..#...#..#.'], mast: ['...o...', '...#...', '...#...', '.#####.', '...#...', '..###..', '...#...', '...#...', '...#...'],
  dish: ['##...', '###..', '.###.', '..#.#', '..#..'], vent: ['####.###', '####.###'], hut: ['.######.', '.######.', '.##--##.', '.##--##.'], rail: ['#.#.#.#.#.#', '###########'], pole: ['#bbb.', '#bbbb', '#bbb.', '#....', '#....', '#....', '#....'],
  tree: ['...###...', '.#######.', '.#######.', '#########', '#########', '.#######.', '...###...', '....#....', '....#....', '....#....'], small: ['.###.', '#####', '#####', '.###.', '..#..', '..#..'],
  palm: ['.##...##.', '#..#.#..#', '.#####.#.', '#..###..#', '...#.#...', '...#.....', '...#.....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....'],
  bush: ['..###..', '.#####.', '#######'], lamp: ['.OO#.', '...#.', '...#.', '...#.', '...#.', '...#.', '...#.', '...#.', '..###'], bench: ['#######', '.#...#.'],
  stall: ['.obobobobobo.', 'obobobobobobo', '.#....O....#.', '.#.........#.', '.#..##..#..#.', '.###########.', '.#bbbbbbbbb#.', '.#bbbbbbbbb#.', '.###########.'],
  stop: ['###############', '.#..........bb#', '.#..........pp#', '.#..........pp#', '.#..........pp#', '.#..#######..#.', '.#...#...#...#.', '.#...#...#...#.'],
  folk: ['.o.', '###', '###', '#.#', '#.#'], pair: ['.o...o.', '###.###', '###.###', '#.#.#.#', '#.#.#.#']
};
const PANE = { a: [2, 2, 4, 5], b: [1, 2, 3, 4], c: [4, 1, 6, 3], d: [2, 3, 5, 6], e: [3, 2, 5, 5] };   // a window: wide, high, and the steps to the next one
const TALL = [   // what, and for a house: wide, high, its windows, what is on the roof, and where
  ['tree'], ['house', 22, 27, 'e', 'tank', 3], ['house', 14, 41, 'b', 'mast', 4], ['bush'], ['house', 25, 20, 'd', 'two', 6], ['house', 17, 46, 'c', 'vent', 5], ['house', 12, 33, 'b', 'hut', 2], ['lamp'], ['gate'], ['lamp'], ['palm'],
  ['house', 20, 31, 'a', 'dish', 12], ['step', 19, 40, 'b'], ['house', 27, 18, 'e', 'board', 4], ['tree'], ['house', 15, 37, 'a', 'tank', 7], ['slant', 16, 44, 'c'], ['house', 23, 24, 'd', 'rail', 6], ['clock'], ['bush'],
  ['house', 18, 29, 'e', 'pole', 11], ['crane'], ['tree'], ['house', 21, 22, 'a', 'two', 4], ['house', 13, 43, 'b', 'vent', 2], ['palm'], ['house', 20, 25, 'd', 'dish', 13], ['small'], ['lamp']
];
const STREET = [
  ['palm'], ['house', 20, 16, 'e', 'tank', 3], ['cottage', 15, 8], ['lamp'], ['shop', 19, 11], ['tree'], ['house', 17, 16, 'a', 'dish', 10], ['small'], ['stall'], ['folk'], ['lamp'], ['house', 24, 13, 'e', 'rail', 6], ['cottage', 13, 7], ['tree'],
  ['stop'], ['bush'], ['shop', 17, 12], ['house', 14, 19, 'b', 'vent', 3], ['palm'], ['bench'], ['lamp'], ['cottage', 17, 8], ['house', 21, 15, 'd', 'two', 4], ['small'], ['small'], ['shop', 20, 10], ['house', 13, 17, 'b', 'hut', 2], ['lamp'], ['pair'],
  ['stall'], ['tree'], ['house', 23, 11, 'e', 'board', 2], ['cottage', 14, 8], ['bush'], ['bench'], ['small']
];
// A house of the row. n is its number, which decides the windows that are lit, and f the picture, in which one window in twenty is another way.
function build(box, cut, f, n, x, base, [what, w, h, kind, roof, at = 0]) {
  const y = base - h, lit = (id, share) => { const r = dice(id), was = r < share ? 'lit' : r < share + .06 ? 'hot' : 'dim'; return f && dice(id + f * 7919) < .05 ? (was === 'dim' ? 'lit' : 'dim') : was; };
  const panes = (k, id, x, y, w, h, share = .34) => {
    const [a, b, px, py] = PANE[k], many = Math.floor((w - 4 + px - a) / px), left = x + Math.floor((w - (many * px - px + a)) / 2);
    for (let j = 0; y + 3 + j * py + b <= y + h - 3; j++) for (let i = 0; i < many; i++) box(lit(id * 977 + j * 31 + i, share), left + i * px, y + 3 + j * py, a, b);
  };
  const shop = x => { for (let i = 0; i < 9; i++) box(i % 2 ? 'brick' : 'lit', x + i, base - 7, 1, 2); box('near', x, base - 5, 9, 5); box('hot', x + 2, base - 4, 2, 4); box('lit', x + 5, base - 4, 3, 2); };
  if (ART[what]) { const a = ART[what]; stamp(box, a, x, base - a.length); return a[0].length + 1; }
  if (what === 'gate') {   // an old city gate
    box('near', x + 1, base - 24, 28, 24); box('near', x, base - 22, 30, 2); box('near', x, base - 2, 30, 2);
    for (const t of [2, 9, 18, 25]) { box('near', x + t, base - 28, 3, 4); box('near', x + t + 1, base - 29); }
    cut(x + 11, base - 12, 8, 12); cut(x + 12, base - 14, 6, 2); cut(x + 13, base - 15, 4, 1); for (const t of [4, 23]) { cut(x + t, base - 9, 3, 9); cut(x + t + 1, base - 10); }
    for (let i = 0; i < 8; i++) box(i % 2 ? 'dim' : 'lit', x + 3 + i * 3 + (i > 3 ? 1 : 0), base - 19, 2, 1); return 32;
  }
  if (what === 'clock') {
    box('near', x, base - 40, 11, 40); box('near', x - 1, base - 41, 13); box('near', x - 1, base - 27, 13); [9, 7, 5, 3, 1, 1, 1].forEach((d, i) => box('near', x + (11 - d) / 2, base - 42 - i, d));
    box('hot', x + 3, base - 37, 5, 7); box('hot', x + 2, base - 36, 7, 5); box('near', x + 5, base - 36, 1, 3); box('near', x + 5, base - 34, 3); panes('b', n, x, base - 26, 11, 25); return 13;
  }
  if (what === 'crane') {   // and the house that it builds
    for (let s = 0; s < 5; s++) { box('near', x, base - 1 - s * 6, 20, 2); if (s) for (const p of [0, 6, 12, 18]) box('near', x + p, base - s * 6, 2, 6); }
    box('near', x + 23, base - 50, 2, 50); box('near', x + 6, base - 48, 34); box('near', x + 6, base - 46, 34); for (let i = 0; i < 33; i += 3) box('near', x + 7 + i, base - 47);
    box('near', x + 24, base - 53, 1, 5); box('near', x + 36, base - 46, 5, 4); box('near', x + 10, base - 45, 1, 11); box('brick', x + 8, base - 34, 5, 3); box(f % 2 ? 'dim' : 'lit', x + 24, base - 54); return 30;
  }
  if (what === 'cottage') {
    for (let i = 0; i < (w >> 1) - 1; i++) box('near', x + i, y - 1 - (i >> 1), w - 2 * i); box('near', x + 1, y, w - 2, h); box('near', x + w - 5, y - 5, 2, 4);
    box(lit(n * 977, .7), x + 3, y + 2, 3, 3); box('dim', x + w - 6, y + 3, 2, h - 3); return w + 1;
  }
  if (what === 'shop') { box('near', x, y, w, h); box('brick', x + 1, y + 1, w - 2, 2); for (let i = 3; i < w - 4; i += 2) if (dice(n * 53 + i) < .7) box('hot', x + i, y + 1 + (i >> 1) % 2); for (let i = 0; i < w; i++) box(i % 4 < 2 ? 'lit' : 'brick', x + i, y + 4, 1, 1); box('hot', x + 2, y + 6, w - 9, h - 8); box('lit', x + w - 5, y + 6, 3, h - 6); return w + 1; }
  if (what === 'step') { box('near', x, y + 12, w, h - 12); box('near', x + 3, y + 5, w - 6, 7); box('near', x + 6, y, w - 12, 5); box('near', x + (w >> 1), y - 8, 1, 8); box(f % 2 ? 'lit' : 'dim', x + (w >> 1), y - 9); panes(kind, n, x, y + 12, w, h - 12); panes(kind, n + 50, x + 3, y + 3, w - 6, 13, .5); return w + 1; }
  if (what === 'slant') { for (let i = 0; i < w; i++) box('near', x + i, y + (i >> 1), 1, h - (i >> 1)); panes(kind, n, x, y + 8, w, h - 8); return w + 1; }
  box('near', x, y, w, h); box('near', x - 1, y, w + 2); panes(kind, n, x, y, w, h); if (w > 18) shop(x + 3 + Math.floor(dice(n * 5) * (w - 14)));
  if (roof === 'board') { const foot = y - (h > 16 ? 2 : 0); box('near', x + at, foot - 11, 19, 11); for (const p of [3, 15]) box('near', x + at + p, foot, 1, 2); box('dim', x + at + 1, foot - 10, 17, 9); [2, 3, 5, 6, 7].forEach((d, i) => box(i === 4 ? 'hot' : i % 2 ? 'lit' : 'brick', x + at + 2 + i * 3, foot - 1 - d, 2, d)); }
  else if (roof) stamp(box, ART[roof], x + at, y - ART[roof].length);
  return w + (n % 3 ? 1 : 3);
}
const stamp = (box, rows, x, y) => rows.forEach((r, j) => [...r].forEach((s, i) => { if (KEY[s]) box(KEY[s], x + i, y + j); }));
// A row of the city, in its four pictures, with the road in front.
const row = (list, high) => sheet(WIDE, high * FRAMES, (box, cut) => {
  for (let f = 0; f < FRAMES; f++) { const base = (f + 1) * high - ROAD; let x = 2; list.forEach((it, i) => { x += build(box, cut, f, i + 2 + list.length, x, base, it); }); box('road', 0, base, WIDE, ROAD); for (let i = 0; i < WIDE; i += 12) box('brick', i, base + 3, 5); }
});
// Behind it: offices far away, and a bridge that hangs from two pylons.
const far = () => sheet(WIDE, HIGH, box => {
  for (const [x, w, h, mast] of [[0, 20, 32], [18, 14, 44, 1], [34, 24, 27], [56, 12, 49, 1], [70, 22, 36], [94, 16, 25], [300, 18, 34], [316, 12, 50, 1], [330, 26, 30], [354, 15, 43], [371, 20, 32], [390, 11, 53, 1], [403, 24, 38], [428, 16, 28], [442, 20, 41], [460, 20, 29]]) {
    box('far', x, HIGH - h, w, h); if (mast) { box('far', x + (w >> 1), HIGH - h - 7, 1, 7); box('far', x + 2, HIGH - h - 2, w - 4, 2); }
    for (let j = 0; j < h / 4 - 2; j++) for (let i = 2; i < w - 2; i += 3) if (dice(x * 71 + j * 13 + i) < .2) box('faint', x + i, HIGH - h + 4 + j * 4);
  }
  const deck = HIGH - 14, top = HIGH - 58; box('far', 106, deck, 198, 3); for (let i = 110; i < 304; i += 16) box('far', i, deck + 3, 2, 11);
  for (const p of [160, 246]) {
    for (let k = 0; k < 44; k++) for (const x of [p - Math.floor(k / 11), p + 1 + Math.floor(k / 11)]) box('far', x, top + k, 2); for (const x of [p - 4, p + 4]) box('far', x, deck, 3, 14);
    for (let c = 1; c <= 5; c++) for (let i = 0, y0 = top + 2 + (5 - c) * 4; i <= c * 8; i++) for (const x of [p - i, p + 2 + i]) box('far', x, Math.round(y0 + (deck - y0) * i / (c * 8)));
  }
});
// The sky: from one shade to the next through a pattern of dots, as old screens did it.
const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const glow = (high, list) => sheet(4, high, box => { for (let y = 0; y < high; y++) for (let x = 0; x < 4; x++) { const v = (y + .5) / high * (list.length - 1), i = Math.floor(v); const k = list[v - i > (DOTS[y % 4 * 4 + x] + .5) / 16 ? i + 1 : i]; if (k) box(k, x, y); } });
// Stars are faint dots, and the three bright ones stay at the very top, where no text is.
const stars = () => sheet(220, 120, box => { for (let i = 0; i < 24; i++) { const x = Math.floor(dice(i * 7 + 1) * 220), y = Math.floor(dice(i * 13 + 5) ** 1.5 * 112) + 2; if (i > 2) box('star', x, y); else { const [a, b] = [[31, 5], [118, 10], [186, 4]][i]; box('star', a - 1, b, 3); box('star', a, b - 1, 1, 3); box('glint', a, b); } } });
const moon = () => sheet(27, 27, box => { for (let y = 0; y < 27; y++) for (let x = 0; x < 27; x++) { const d = Math.hypot(x - 13, y - 13); if (d <= 12.2) box(d > 9.6 && x + y > 28 ? 'shade' : 'pale', x, y); } for (const r of [[8, 7, 4, 3], [16, 10, 3, 3], [10, 16, 5, 3], [18, 17, 2, 2], [6, 13, 2, 2]]) box('shade', ...r); });
// What drives along the road: a rickshaw.
const ride = () => sheet(13, 10, box => stamp(box, ['...ooooooo...', '..ooooooooo..', '..o---o--#o..', '..o---o--#...', '..o-#-o---bb.', '.bbb##bbb-bb.', '.bbbbbbbbbbbO', '.bbbbbbbbbbb.', '.#pp#####pp#.', '..pp.....pp..'], 0, 0));

if (!clean()) return { FRAMES, put: {} };
const put = { near: row(TALL, HIGH), low: row(STREET, LOW), far: far(), glow: glow(104, ['sky', 'a', 'b', 'c', 'd']), dawn: glow(52, ['sky', 'a', 'b', 'c']), noon: glow(48, ['', 'sun', 'warm', 'rose']), dim: glow(48, ['', 'sky', 'a', 'b']), stars: stars(), moon: moon(), ride: ride() };
for (const [k, v] of Object.entries(put)) document.documentElement.style.setProperty('--c-' + k, v);
return { FRAMES, put };
})();
