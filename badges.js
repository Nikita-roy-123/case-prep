// The drawings of the game: a badge for every position on the road, and a sign for every stamp and every goal. The signs are plain lines on
// a grid of 24 by 24. The badges get richer on the way up: a paper tag, a disc, a hexagon, a shield, a seal with ribbons.
(() => {
const ICON = {
  // the seven positions
  cv: '<path d="M6 3h8.5L18.5 7v14H6z"/><path d="M14 3v4.5h4.5M9 12h6.5M9 16h4.5"/>',
  pass: '<path d="M8.5 2l3.5 5 3.5-5"/><rect x="5.5" y="7" width="13" height="14" rx="1.5"/><circle cx="12" cy="12.5" r="2"/><path d="M8.8 18c.7-2.1 5.7-2.1 6.4 0"/>',
  bars: '<path d="M4 20.5h16M7 16.5v-4M12 16.5v-8M17 16.5v-12" />',
  tree: '<rect x="8.5" y="3" width="7" height="5" rx="1"/><rect x="2.5" y="16" width="7" height="5" rx="1"/><rect x="14.5" y="16" width="7" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  team: '<circle cx="12" cy="7.5" r="3.2"/><path d="M6 20.5c0-4.3 2.4-6.5 6-6.5s6 2.2 6 6.5"/><path d="M5.2 7.2a2.3 2.3 0 0 0 0 4.5M2.5 18.5c0-2 .6-3.3 1.9-4.1M18.8 7.2a2.3 2.3 0 0 1 0 4.5M21.5 18.5c0-2-.6-3.3-1.9-4.1"/>',
  compass: '<circle cx="12" cy="12" r="9.2"/><path d="M16 8l-2.3 5.7L8 16l2.3-5.7z"/>',
  crown: '<path d="M3 8l4.7 4.3L12 4.5l4.3 7.8L21 8l-2 11.5H5z"/><path d="M5.6 16h12.8"/>',
  // the stamps
  flag: '<path d="M6 21.5V3.5M6 4.5h12l-3 4 3 4H6"/>',
  cup: '<path d="M7.5 3.5h9v6a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5H4c0 3.3 1.3 5 3.8 5.4M16.5 5H20c0 3.3-1.3 5-3.8 5.4M12 14v4M8 21h8M9.5 21c0-2 .8-3 2.5-3s2.5 1 2.5 3"/>',
  back: '<path d="M9 5L4.5 9.5 9 14"/><path d="M4.5 9.5H14a5 5 0 0 1 0 10H8"/>',
  hat: '<path d="M7 17.5V5h10v12.5M7 13h10"/><path d="M2.5 17.5c2 2 17 2 19 0"/>',
  stairs: '<path d="M3 20.5h4.5V16H12v-4.5h4.5V7H21"/><path d="M6 10l6-6M8 4h4v4"/>',
  deep: '<path d="M3 15c1.5-1.7 3-1.7 4.5 0s3 1.7 4.5 0 3-1.7 4.5 0 3 1.7 4.5 0M3 20c1.5-1.7 3-1.7 4.5 0s3 1.7 4.5 0 3-1.7 4.5 0 3 1.7 4.5 0"/><path d="M12 3v7.5M8.5 7l3.5 3.5L15.5 7"/>',
  clock: '<circle cx="12" cy="13.5" r="7.8"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5v3M18.5 5.5L20 7"/>',
  broom: '<path d="M20 3.5l-7.5 8M9 10l5 4.5"/><path d="M9 10c-2.5 2-4 4.5-6 5.5 1.5 3 4.5 5 8 5.5 1-2.5 2-4.5 3-6.5M7 18.5l1.8-2.7"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
  star: '<path d="M12 3l2.7 5.9 6.3.7-4.7 4.4 1.3 6.3L12 17.1l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7z"/>',
  hundred: '<path d="M2.8 9.2L5.5 7v10.5"/><rect x="8.8" y="7" width="5.2" height="10.5" rx="2.6"/><rect x="16.5" y="7" width="5.2" height="10.5" rx="2.6"/>',
  days: '<rect x="4" y="5" width="16" height="15.5" rx="1.5"/><path d="M4 9.5h16M8 2.8v4M16 2.8v4M9 15l2.2 2.2L15.5 13"/>',
  // the goals
  bulb: '<path d="M9 17.5c0-2.5-3-4-3-7.7a6 6 0 0 1 12 0c0 3.7-3 5.2-3 7.7zM9.5 21h5"/>',
  aim: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>'
};
const lines = k => ICON[k] || '';
const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${lines(k)}</svg>`;

/* ------------------------------------------------------------------ the positions */
const HEX = 'M48 5l38 22v44L48 93 10 71V27z', HEX2 = 'M48 14.2l30 17.4v34.8L48 83.8 18 66.4V31.6z';
const SHIELD = 'M48 4c12 7 24 10 38 10v33c0 23-15 38-38 47C25 85 10 70 10 47V14c14 0 26-3 38-10z', SHIELD2 = 'M48 13.5c9.7 5 19.5 7.6 30 8.1V47c0 18.3-11.2 30.3-30 38.2C29.2 77.3 18 65.3 18 47V21.6c10.5-.5 20.3-3.1 30-8.1z';
const burst = (n, r1, r2) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = Math.PI * i / n - Math.PI / 2; return `${(48 + r * Math.cos(a)).toFixed(1)} ${(46 + r * Math.sin(a)).toFixed(1)}`; }).join('L') + 'z';
const RIBBON = '<path class="rb" d="M31 72L19 103l13-4 7 9 10-29z"/><path class="rb" d="M65 72l12 31-13-4-7 9-10-29z"/>';
// One entry for each position: its sign, the shape, and how high the sign sits.
const SHAPE = [
  ['cv', '<path class="sh" d="M22 6h52l12 14v66a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V20z"/><circle class="hole" cx="48" cy="17.5" r="4.5"/>', 57],
  ['pass', '<circle class="sh" cx="48" cy="48" r="43"/><circle class="in" cx="48" cy="48" r="35.5"/>', 48],
  ['bars', '<circle class="sh" cx="48" cy="48" r="43"/><circle class="in" cx="48" cy="48" r="35.5"/>', 48],
  ['tree', `<path class="sh" d="${HEX}"/><path class="in" d="${HEX2}"/>`, 48],
  ['team', `<path class="sh" d="${SHIELD}"/><path class="in" d="${SHIELD2}"/>`, 47],
  ['compass', `<path class="sh" d="${SHIELD}"/><path class="in" d="${SHIELD2}"/>`, 47],
  ['crown', `${RIBBON}<path class="sh" d="${burst(18, 45, 39.5)}"/><circle class="in" cx="48" cy="46" r="33"/>`, 45]
];
// state: has (yours), or open (still to come, drawn as an outline).
function rank(i, state = 'has') {
  const [k, shape, y] = SHAPE[i], s = i ? 1.72 : 1.8;
  return `<svg class="bdg b${i} ${state}" viewBox="0 0 96 ${i === 6 ? 110 : 98}" aria-hidden="true">${shape}<g class="sg" transform="translate(${48 - 12 * s} ${(y - 12 * s).toFixed(1)}) scale(${s})" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${lines(k)}</g></svg>`;
}
window.CK_BADGES = { icon, rank, ICON };
})();
