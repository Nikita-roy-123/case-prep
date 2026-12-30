// The pixel screen. Everything with points on this site is shown on it: a cream console with a screen and a dial, after an old handheld one.
// It has three rules of its own. Every point is a brick. Whatever is solid is you today, and a checkerboard is the you of before. And the
// screen is only a picture: all that it shows also stands in the page as text.
// A page puts <ck-machine data-scene="lift" data-of="{…}"> around a canvas, and a dial if there is one. The rest happens here.
window.CK_MACHINE = (() => {
'use strict';
const { INK, LETTERS, PICS, SIGN, FOLK, THINGS, LIVES, ROOMS, POINTER, HASTE, frames } = window.CK_PIXELS, [PLUM, BRICK, CLAY, CREAM] = [0, 1, 2, 3];
// Nothing moves if your device asks for less motion, or if you’ve paused it at the foot of the page.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), less = matchMedia('(prefers-reduced-motion:reduce)'), still = () => less.matches || document.documentElement.hasAttribute('data-still');
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ------------------------------------------------------------------ the pen: it knows four shades, the sky, and whole dots */
function penOf(canvas, w, h) {
  canvas.width = w; canvas.height = h; const c = canvas.getContext('2d');
  const box = (ink, x, y, bw, bh) => { c.fillStyle = INK[ink]; c.fillRect(Math.round(x), Math.round(y), bw, bh); };
  // The sky is lighter by day and darker by night: its colour is the text colour of the canvas (machine.css).
  const sky = (x, y, bw, bh) => { c.fillStyle = getComputedStyle(canvas).color; c.fillRect(x, y, bw, bh); };
  // The fifth shade: every second dot.
  const dots = (ink, x, y, bw, bh) => { c.fillStyle = INK[ink]; for (let j = 0; j < bh; j++) for (let i = (x + y + j) & 1; i < bw; i += 2) c.fillRect(x + i, y + j, 1, 1); };
  // how: one (a single shade for all of it), ghost (a checkerboard in that shade), flip (the other way round).
  const art = (rows, x, y, how = {}) => {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const d = r[how.flip ? r.length - 1 - i : i]; if (d === '.' || (how.ghost != null && (x + i + y + j) & 1)) continue; c.fillStyle = INK[how.ghost ?? how.one ?? d]; c.fillRect(x + i, y + j, 1, 1); } });
  };
  const long = (text, size = 1) => String(text).length * 4 * size - size;
  // at: where x is on the text, 0 for its left end, .5 for the middle, 1 for the right end.
  const write = (text, x, y, ink, size = 1, at = 0) => {
    c.fillStyle = INK[ink]; x = Math.round(x - long(text, size) * at);
    [...String(text).toUpperCase()].forEach((l, n) => { const g = LETTERS[l]; if (g) [...g].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row & (4 >> i)) c.fillRect(x + (n * 4 + i) * size, y + j * size, size, size); }); });
  };
  const inside = (x, y, bw, bh, draw) => { c.save(); c.beginPath(); c.rect(x, y, bw, bh); c.clip(); draw(); c.restore(); }, down = (dy, draw) => { c.save(); c.translate(0, dy); draw(); c.restore(); };
  return { w, h, t: 0, box, sky, dots, art, write, long, inside, down };   // t: the time in seconds, for the small motions. When nothing is to move, it stays at 0
}

/* ------------------------------------------------------------------ a picture on its own, as an <img> */
// at: how much of it is yours, from 0 to 1. What’s still missing is only an outline, and it fills up from below.
// A picture that’s all yours holds its eight frames side by side. machine.css shows the first one, and says when they run.
const kept = {}, PART = [BRICK, PLUM, CLAY];
function pic(name, at = 1, cls = '') {
  const rows = PICS[name]; if (!rows) return ''; const w = rows[0].length, h = rows.length, all = at >= 1, key = name + (all ? '' : Math.round(at * h));
  if (!kept[key]) {
    const cv = document.createElement('canvas'), pen = penOf(cv, all ? w * 8 : w, h), from = h - Math.round(at * h);
    const gap = (x, y) => (rows[y]?.[x] ?? '.') === '.', edge = (x, y) => gap(x - 1, y) || gap(x + 1, y) || gap(x, y - 1) || gap(x, y + 1);
    if (all) frames(name).forEach((f, i) => pen.art(f, i * w, 0));
    else rows.forEach((r, y) => y >= from ? pen.art([r], 0, y) : pen.art([r.replace(/[123]/g, (d, x) => edge(x, y) ? d : '.')], 0, y, { one: BRICK }));
    kept[key] = cv.toDataURL();
  }
  return `<img class="ed-pic${all ? ' moves' : ''}${cls ? ' ' + cls : ''}" src="${kept[key]}" style="--w:${w}${all && HASTE[name] ? `;--t:${HASTE[name]}s` : ''}" width="${w}" height="${h}" alt="">`;
}

/* ------------------------------------------------------------------ the pointer, two pixels for each dot */
// style.css says where each of them is used. Whoever has asked for strong contrast keeps the pointer of their device.
if (!matchMedia('(forced-colors:active),(prefers-contrast:more)').matches) for (const [name, [[x, y], ...rows]] of Object.entries(POINTER)) {
  const w = rows[0].length, h = rows.length, d = INK.map(() => ''); rows.forEach((r, j) => { for (const m of r.matchAll(/0+|1+|2+|3+/g)) d[m[0][0]] += `M${m.index} ${j}h${m[0].length}v1H${m.index}z`; });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${d.map((p, i) => p && `<path fill="${INK[i]}" d="${p}"/>`).join('')}</svg>`;
  document.documentElement.style.setProperty('--cur-' + name, `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x * 2 + 1} ${y * 2 + 1},${{ hand: 'pointer', press: 'pointer', open: 'grab', fist: 'grabbing', beam: 'text', no: 'not-allowed' }[name] || 'default'}`);
}

// The picture that stands for a lesson, a kind of case or a page, and the top of a page: its title and such, with that picture beside it.
const sign = k => pic(SIGN[k] || k), head = (k, html) => `<header class="ph city" style="--at:${[...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 480, 7)}"><div>${html}</div>${sign(k)}</header>`;   // each title stands in another part of the street

// A small tower for a chart: a dot for every point, five in a row. parts: [answers, difficulty, speed]. Its three colours come from machine.css.
function bar(parts, ghost) {
  const all = parts.reduce((a, b) => a + b, 0), rows = Math.max(1, Math.ceil(all / 5)), key = 'bar' + parts + (ghost ? 'g' : '');
  if (!kept[key]) {
    const d = ['', '', ''];
    for (let i = 0, k = 0, left = parts[0]; i < all; i++, left--) { while (left <= 0) left = parts[++k]; const x = i % 5, y = rows - 1 - Math.floor(i / 5); if (!ghost || !((x + y) & 1)) d[k] += `M${x} ${y}h1v1h-1z`; }
    kept[key] = `<svg class="ed-pic bar" viewBox="0 0 5 ${rows}" style="--w:5" shape-rendering="crispEdges" aria-hidden="true">${['a', 'h', 'f'].map((c, k) => d[k] ? `<path class="${c}" d="${d[k]}"/>` : '').join('')}</svg>`;
  }
  return kept[key];
}

/* ------------------------------------------------------------------ the scenes */
const BEAT = 125;   // thousandths of a second
const GROUND = 156, was = {};   // was: how each scene looked before the page was drawn again, so that it goes on from there
const near = (a, b, by) => a < b ? Math.min(b, a + by) : Math.max(b, a - by);
// A flag in the wind: each column of the cloth goes up and down a little later than the one before it. dir: 1 to the right of its pole, -1 to the left.
const flag = (p, x, y, w, dir, column) => { for (let i = 1; i <= w; i++) { const s = Math.sin(i * .55 - p.t * 5); column(x + dir * i, y + Math.round(s * Math.min(1, i / 4)), s); } };
// Everyone blinks now and then.
const blink = (p, x, y) => { if (p.t % 4.3 > 4.15) { p.box(CLAY, x + 3, y + 3, 1, 1); p.box(CLAY, x + 5, y + 3, 1, 1); } };
// An office building with seven floors, one for each position, and their names beside it (they are text in the page, over the sky at the right). You
// stand on your floor, the floors that you’ve reached are lit, and so is a part of the next one. On every floor below stands the you of before.
// The dial sends the empty lift around. After a step up you walk to the lift yourself, and ride up to your new floor.
// The rest is only there to be alive: a flag on the roof, clouds, plants, clocks and screens, a hello from you now and then, and a rickshaw on the road.
// d: { at: your floor, from: the one that you were last seen on, part: how much of the next one is lit, notes: the top line for each floor, joy: you keep your arms up }
const FLOORS = 7, WIDE = 78, JOY = 2.2, BITS = [[2, 0, 1], [9, .5, 2], [15, .2, 1], [22, .75, 2], [28, .1, 2], [35, .45, 1], [41, .85, 2], [48, .3, 1], [54, .65, 2], [61, .05, 1], [67, .55, 2], [74, .35, 1]];
const SKY = 8, CLOUDS = [[122, 22, 18, .6], [30, 16, 12, .35]], DRIVE = frames('rickshaw'), road = t => 150 - (t + 24) % 32 * 26;   // eight rows of sky above the roof. The rickshaw comes every 32 seconds, and takes six to drive by
function lift(d) {
  const ROOM = 25, SPOT = ROOM + 4, CAR = 11, top = i => 142 - i * 20, old = was.lift, me = Math.min(d.from ?? d.at, d.at);
  // How: you stand, wait, walk in, go up, walk out, or cheer. glow: how much of each floor is lit. A ride goes on when the page is drawn again.
  const s = was.lift = old?.at === d.at ? old : { at: d.at, me, car: me, x: SPOT, how: 'stand', t: 0, glow: old?.me === me ? old.glow : Array.from({ length: FLOORS }, (_, i) => i <= me ? 1 : me === d.at && i === me + 1 ? d.part : 0) };
  const want = i => i <= (s.how === 'up' ? Math.floor(s.car + .001) : s.me) ? 1 : s.me < d.at ? s.glow[i] : i === d.at + 1 ? d.part : 0;
  let to = d.at, pace = 0; if (s.how === 'cheer' && s.t >= JOY && !d.joy) s.how = 'stand';
  return {
    w: 150, h: 168 + SKY, turn(k) { to = k; }, get here() { return s.how === 'up' ? null : s.me; },
    end() { Object.assign(s, { me: d.at, car: to, x: SPOT, how: d.joy ? 'cheer' : 'stand', t: JOY }); s.glow = s.glow.map((_, i) => want(i)); },
    step(dt, t) {
      let more = false; s.glow = s.glow.map((v, i) => { const w = want(i); if (v !== w) more = true; return near(v, w, 3 * dt); }); pace += 9 * dt;
      if (s.me < d.at) {
        if (s.how === 'wait') { if ((s.t -= dt) <= 0) s.how = 'in'; }
        else if (s.how === 'in') { if (s.car !== s.me) s.car = near(s.car, s.me, 4 * dt); else if ((s.x = near(s.x, CAR, 30 * dt)) === CAR) s.how = 'up'; }
        else if (s.how === 'up') { s.car = near(s.car, d.at, clamp((d.at - s.car) * 2, .8, 3) * dt); if (s.car === d.at) { s.me = d.at; s.how = 'out'; } }
        else { s.how = 'wait'; s.t = .8; }
        return true;
      }
      if (s.how === 'out') { if ((s.x = near(s.x, SPOT, 30 * dt)) === SPOT) { s.how = 'cheer'; s.t = 0; } return true; }
      if (s.how === 'cheer' && s.t < JOY) { more = true; s.t += dt; if (s.t >= JOY && !d.joy) s.how = 'stand'; }
      if (s.car !== to) { more = true; s.car = near(s.car, to, clamp(Math.abs(to - s.car) * 5, 1.4, 6) * dt); }
      return more || road(t) > -16 && 38;   // the rickshaw drives a dot further every 38 thousandths of a second
    },
    draw(p) {
      const t = p.t; p.sky(0, 12, p.w, p.h - 12);
      for (const [x, y, w, pace] of CLOUDS) { const at = ((x + 20 - t * pace) % 170 + 170) % 170 - 20; p.box(CREAM, at, y, w, 2); p.box(CREAM, at + 4, y - 2, w / 2, 2); }
      p.down(SKY, () => this.house(p, t));
      p.box(PLUM, 0, 0, p.w, 12); p.write(`Floor ${to + 1} of ${FLOORS}`, 4, 4, CREAM); p.write(d.notes[to], p.w - 4, 4, CLAY, 1, 1);
    },
    house(p, t) {
      // the roof, with a tank, an aerial whose light goes on and off, and a flag. For a Partner there are two
      p.box(PLUM, 2, 19, 107, 3); p.box(BRICK, 82, 14, 14, 5); p.box(PLUM, 82, 13, 14, 1); p.box(PLUM, 20, 8, 1, 11); p.box(PLUM, 17, 11, 7, 1); p.box(PLUM, 18, 14, 5, 1); if (t % 3 < 1.2) p.box(BRICK, 20, 7, 1, 1);
      for (const x of s.me === FLOORS - 1 ? [36, 60] : [50]) { p.box(PLUM, x, 5, 1, 14); flag(p, x, 6, 12, 1, (cx, cy, bend) => p.box(bend > .85 ? CLAY : BRICK, cx, cy, 1, 7)); }
      p.box(PLUM, 4, 22, 103, 140); p.box(BRICK, 5, 22, 3, 140); p.box(BRICK, 103, 22, 3, 140);
      for (let i = 0; i < FLOORS; i++) {
        const y = top(i), lit = Math.round(WIDE * s.glow[i]);
        const things = how => ROOMS[i].forEach(([k, tx, up, flip], n) => { const rows = t && how.one == null && LIVES[k] ? LIVES[k](THINGS[k], t + n * 1.7 + i) : THINGS[k]; p.art(rows, ROOM + tx, up ? y + up : y + 18 - rows.length, { ...how, flip }); });
        if (lit < WIDE) things({ one: BRICK });
        if (lit) p.inside(ROOM, y, lit, 18, () => { p.box(CREAM, ROOM, y, WIDE, 18); things({}); if (i < s.me || (s.how === 'up' && i < s.car)) p.art(FOLK.you, SPOT, y + 5, { ghost: PLUM }); });
        p.box(BRICK, 5, y + 18, 101, 1); p.box(PLUM, 8, y + 19, 95, 1);
      }
      if (s.how === 'cheer' && s.t < JOY) for (const [x, wait, ink] of BITS) { const f = (s.t - wait) * 14; if (f > 0 && f < 17) p.box(ink, ROOM + x + Math.round(Math.sin(f / 2 + x)), top(s.me) + f, 2, 1); }
      // the shaft, the lift and you
      const y = Math.round(top(s.car)), walks = s.x !== SPOT && s.x !== CAR; p.box(PLUM, 8, 22, 16, 140); p.box(BRICK, 15, 22, 1, y - 22);
      p.box(CLAY, 9, y, 14, 18); p.box(CREAM, 10, y + 2, 12, 14); p.box(BRICK, 9, y + 16, 14, 2);
      const joy = s.how === 'cheer', hop = !joy ? 0 : s.t < JOY ? Math.round(Math.abs(Math.sin(s.t * 7)) * 2) : t % 3 > 2.6 ? 1 : 0, fy = s.x === CAR ? y + 3 : top(s.me) + 5 - hop;
      p.art(FOLK[walks ? (Math.floor(pace) % 2 ? 'step' : 'pass') : joy ? 'cheer' : s.how === 'stand' && t % 11 > 9.2 ? (Math.floor(t * 3) % 2 ? 'hi' : 'hey') : 'you'], s.x, fy, { flip: walks && s.how === 'in' }); if (!walks) blink(p, s.x, fy);
      p.box(PLUM, 0, 162, p.w, 6); for (let i = 0; i < p.w; i += 12) p.box(BRICK, i, 165, 6, 1); p.dots(BRICK, 0, 160, 4, 2); p.dots(BRICK, 107, 160, 43, 2);
      if (road(t) > -16) p.art(DRIVE[Math.floor(t * 7) % 2], road(t), 152);
    }
  };
}

// Two towers of bricks, a brick for every point: yours on the left, and the one to beat on the right, as a checkerboard. Red is for your answers,
// black for a harder case, orange for speed. d: { a: [answers, difficulty, speed], b: the same or null, plan: you haven’t built it yet, la, lb, mid, key }
// 100 is the most there can be, and that tower is as high as the screen: 20 rows of five.
const ROW = 5, BW = 7, BH = 5;
function tower(p, x, parts, how, part = 1) {
  const all = parts.reduce((a, b) => a + b, 0), n = Math.round(all * part);
  for (let i = 0, k = 0, left = parts[0]; i < n; i++, left--) {
    while (left <= 0) left = parts[++k];
    const bx = x + (i % ROW) * (BW + 1), by = GROUND - (BH + 1) * (Math.floor(i / ROW) + 1);
    if (how === 'ghost') p.dots(PART[k], bx, by, BW, BH);
    else { p.box(PART[k], bx, by, BW, BH); if (how === 'plan') p.box(CREAM, bx + 1, by + 1, BW - 2, BH - 2); else if (k === 2) p.box(BRICK, bx, by + BH - 1, BW, 1); }
  }
  return GROUND - (BH + 1) * Math.ceil(n / ROW);
}
const sumOf = a => (a || []).reduce((x, y) => x + y, 0);
function towers(d) {
  const plans = d.plan && d.stops ? d.stops.map(s => s.parts || null) : null; let to = plans ? plans[d.k] : d.a, from = d.plan && was.plan || to, mix = String(from) === String(to) ? 1 : 0, t = d.plan || d.done ? 1 : 0; if (d.plan) was.plan = to;
  const ease = v => 1 - (1 - v) ** 3, now = () => mix === 1 || !from || !to ? to : to.map((v, i) => Math.round(from[i] + (v - from[i]) * ease(mix)));
  return {
    w: 144, h: 168, end() { t = mix = 1; },
    turn(k) { if (!plans) return; from = now(); to = plans[k]; was.plan = to; mix = 0; },
    step(dt) { if (mix < 1) mix = Math.min(1, mix + dt / .35); else if (t < 1) t = Math.min(1, t + dt / 1.1); return t < 1 || mix < 1; },
    draw(p) {
      p.box(CREAM, 0, 12, 144, 156); for (let y = 100; y < 148; y += 4) for (let x = y % 8 ? 2 : 6; x < 144; x += 8) p.box(CLAY, x, y, 1, 1);
      const A = 21, B = 84, MID = 20, mine = now(), e = ease(t); p.dots(CLAY, 0, GROUND - 3, 144, 3);
      const lot = x => { p.dots(CLAY, x, GROUND - 60, 39, 60); p.write('?', x + 15, GROUND - 38, PLUM, 3); };   // nothing stands here yet
      const ya = mine ? tower(p, A, mine, d.plan ? 'plan' : 'solid', e) : lot(A);
      if (d.b) {
        const yb = tower(p, B, d.b, 'ghost'), line = GROUND - Math.ceil((BH + 1) * sumOf(d.b) / ROW);
        for (let x = A - 8; x < B - 2; x += 4) p.box(PLUM, x, line, 2, 1);
        p.art(FOLK.you, B + 15, yb - 13, { ghost: PLUM });
      } else lot(B);
      const up = !d.plan && t === 1 && d.b && sumOf(to) > sumOf(d.b), hop = up && p.t % 3 > 2.2 ? Math.round(Math.abs(Math.sin(p.t * 8)) * 2) : 0, [fx, fy] = d.plan ? [6, GROUND - 13] : [A + 15, ya - 13 - hop];
      p.art(FOLK[up ? 'cheer' : 'you'], fx, fy); blink(p, fx, fy);
      p.box(PLUM, 0, GROUND, 144, 12); p.write(d.la, A + MID, GROUND + 4, CREAM, 1, .5); p.write(d.lb, B + MID, GROUND + 4, CLAY, 1, .5);
      p.box(PLUM, 0, 0, 144, 12); if (mine) p.write(Math.round(sumOf(mine) * e), A + MID, 4, CREAM, 1, .5); if (d.b) p.write(sumOf(d.b), B + MID, 4, CLAY, 1, .5); if (d.mid && t === 1) p.write(d.mid, 72, 4, CREAM, 1, .5);
    }
  };
}

// The maths sprint as a race up ten steps. A right answer is a step up. The checkerboard is your last sprint, at its own speed.
// d: { ghost: { ok: [1, 0, …], sec: how long it took } or null }, and later: ok (your answers so far) and sec (how long you’ve been running)
function stairs(d) {
  const W = 144, H = 64, FLOOR = 56, x0 = 8, step = 11, high = 4, foot = n => FLOOR - n * high, px = n => x0 + n * step;
  let me = 0, him = 0, sec = 0, over = false, n = 0; const steps = a => a.reduce((x, y) => x + (y ? 1 : 0), 0);
  // Where the you of last time was after so many seconds: a step for each right answer, in their turn.
  const then = s => { if (!d.ghost) return 0; const each = d.ghost.sec / 10, done = clamp(Math.floor(s / each), 0, 10); return steps(d.ghost.ok.slice(0, done)); };
  return {
    w: W, h: H, live: true,
    set(o) { n = steps(o.ok); if (o.sec != null) sec = o.sec; over = !!o.over; if (o.jump) { me = n; him = then(sec); } },
    end() { me = n; him = then(sec); },
    step(dt) {
      const go = (a, b) => a < b ? Math.min(b, a + dt * 2.6) : Math.max(b, a - dt * 6), h = then(sec); if (!over) sec += dt; me = go(me, n); him = go(him, h);
      return me !== n || him !== h || (!over && !!d.ghost && him < steps(d.ghost.ok));
    },
    draw(p) {
      SKYLINE(p, W, H, FLOOR);
      for (let i = 1; i <= 10; i++) { p.box(PLUM, px(i) - 3, foot(i), W, FLOOR - foot(i)); p.box(BRICK, px(i) - 2, foot(i) + 1, W, FLOOR - foot(i) - 1); }
      for (let i = 1; i <= 10; i++) { p.box(PLUM, px(i) - 3, foot(i), 1, FLOOR - foot(i)); p.box(CLAY, px(i) - 2, foot(i) + 1, step - 2, 1); }
      p.box(PLUM, W - 8, foot(10) - 14, 1, 14); flag(p, W - 8, foot(10) - 13, 9, -1, (x, y) => { p.box(CREAM, x, y, 1, 6); p.dots(PLUM, x, y, 1, 6); });
      p.box(PLUM, 0, FLOOR, W, 8); for (let i = 4; i < W; i += 14) p.box(BRICK, i, FLOOR + 3, 7, 1);
      const at = v => { const a = Math.floor(v), f = v - a; return [px(v) - 1, foot(a) - 13 - (f ? Math.sin(f * Math.PI) * 6 + f * high : 0)]; };
      if (d.ghost) p.art(FOLK.you, ...at(him).map((v, i) => i ? v : v - 3), { ghost: PLUM });
      p.art(FOLK[n === 10 && me === 10 ? 'cheer' : me === n ? 'you' : 'step'], ...at(me));
    }
  };
}
const SKYLINE = (p, W, H, floor) => {
  p.box(CREAM, 0, 0, W, H); [[4, 22, 12], [19, 32, 9], [31, 16, 14], [49, 28, 11], [63, 20, 8], [74, 34, 15], [92, 25, 11], [106, 38, 17], [126, 30, 14]].forEach(([x, h, w]) => p.dots(CLAY, x, floor - h, w, h));
};
const SCENES = { lift, towers, stairs };

/* ------------------------------------------------------------------ the machine in the page */
const turnOf = (k, n) => -135 + 270 * k / (n - 1) + 'deg';
class Machine extends HTMLElement {
  connectedCallback() {
    if (this.scene) return;
    const d = JSON.parse(this.dataset.of || '{}'), cv = this.querySelector('canvas'); this.dial = this.querySelector('.ed-dial');
    this.scene = SCENES[this.dataset.scene](d); this.pen = penOf(cv, this.scene.w, this.scene.h); this.stops = d.stops || [];
    if (this.dial) this.turning(d);
    if (still()) this.scene.end(); this.show(); this.eye = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.go(); }, { threshold: .3 }); this.eye.observe(cv);
  }
  disconnectedCallback() { this.eye?.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.nap); this.raf = 0; }
  show(now = performance.now()) { this.pen.t = still() ? 0 : now / 1000; this.scene.draw(this.pen); this.mark(); }
  // It runs only while someone can see it. A step says how it goes on: true, at once; a number, after so many thousandths of a second; or false, when
  // nothing is left but the small motions. For those, eight times a second is enough.
  go() {
    clearTimeout(this.nap); if (still()) { this.scene.end(); this.show(); return; }
    if (this.raf || !this.seen) return; let then = performance.now(), slow = false;
    const tick = now => {
      this.raf = 0; if (still()) { this.go(); return; }
      const more = this.scene.step(clamp((now - then) / 1000, 0, slow ? .2 : .05), now / 1000); then = now; this.show(now); if (!this.seen || !this.isConnected) return;
      const next = () => { this.raf = requestAnimationFrame(tick); }; slow = more !== true; if (slow) this.nap = setTimeout(next, more || BEAT); else next();
    };
    this.raf = requestAnimationFrame(tick);
  }
  set(o) { this.scene.set?.(o); this.go(); }
  // “You’re here” stands at one of the names beside the building, and moves with you. Once you’ve arrived, the page hears about it.
  mark() {
    const at = this.scene.here; if (at === undefined || at === this.at) return; const first = this.at === undefined; this.at = at;
    this.querySelectorAll('.ed-names [data-at]').forEach(e => { const on = Number(e.dataset.at) === at; e.classList.toggle('here', on); e.classList.toggle('new', on && !first); });
    if (at != null) this.dispatchEvent(new CustomEvent('ck-arrived', { bubbles: true, detail: at }));
  }
  // The dial turns by dragging, by a click next to it and with the arrow keys.
  turning(d) {
    const el = this.dial, n = this.stops.length, spot = e => { const r = el.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI; return clamp(Math.round((a + 135) / 270 * (n - 1)), 0, n - 1); };
    this.k = d.k; const before = was['dial' + n]; this.face();
    if (before != null && before !== d.k && !still()) { el.style.setProperty('--turn', turnOf(before, n)); el.offsetWidth; el.style.setProperty('--turn', turnOf(d.k, n)); }
    let held = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; held = true; el.setPointerCapture(e.pointerId); el.focus({ preventScroll: true }); this.turn(spot(e)); e.preventDefault(); });
    el.addEventListener('pointermove', e => { if (held) this.turn(spot(e)); });
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { if (held) { held = false; this.done(); } });
    el.addEventListener('keydown', e => { const to = { ArrowRight: this.k + 1, ArrowUp: this.k + 1, ArrowLeft: this.k - 1, ArrowDown: this.k - 1, Home: 0, End: n - 1 }[e.key]; if (to == null || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); this.turn(clamp(to, 0, n - 1)); this.done(); });
    this.addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b) { this.turn(Number(b.dataset.stop)); this.done(); } });
  }
  turn(k) { if (k === this.k) return; this.k = k; this.face(); this.scene.turn?.(k); this.go(); }
  done() { this.dispatchEvent(new CustomEvent('ck-turned', { bubbles: true, detail: { k: this.k, value: this.stops[this.k]?.value } })); }
  face() {
    const s = this.stops[this.k] || {}, n = this.stops.length; this.dial.style.setProperty('--turn', turnOf(this.k, n)); was['dial' + n] = this.k;
    this.dial.setAttribute('aria-valuenow', this.k); this.dial.setAttribute('aria-valuetext', [s.name, s.head, s.text].filter(Boolean).join('. ').replace(/<[^>]+>/g, ''));
    for (const say of this.querySelectorAll('[data-say]')) { const html = s[say.dataset.say] || ''; if (say.dataset.now === html) continue; const first = say.dataset.now == null && say.innerHTML; say.dataset.now = html; if (!first) say.innerHTML = html; }
    this.querySelectorAll('[data-stop]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.stop) === this.k));
  }
}
if (window.customElements && !customElements.get('ck-machine')) customElements.define('ck-machine', Machine);

/* ------------------------------------------------------------------ the small motions of the page: one beat for all of them, eight times a second */
// The headline floats, eight pixels up and down in four seconds, and its second line comes half a second later. It goes in whole pixels, so the letters stay sharp.
// The pictures in these places take turns of two seconds, so that never more than one of them moves. Where people read or think, nothing moves by itself.
const TURNS = '.view:not(.hide) :is(.asks,.set,.tiles,.chatpic,.road .now) .moves', TURN = 16, put = (e, k, v) => { if (e.style[k] !== v) e.style[k] = v; }; let beats = 0;
setInterval(() => {
  const off = still(); if (document.hidden || (off && !beats)) return; beats = off ? 0 : beats + 1;   // paused: everything goes back to its place, once
  document.querySelectorAll('.view:not(.hide) h1>.bob').forEach((e, i) => { if (off || !(e.since <= beats + 9)) e.since = off ? NaN : beats + i * 4; put(e, 'top', off ? '' : Math.round(4 * Math.cos(Math.max(0, beats - e.since) * Math.PI / TURN) - 4) + 'px'); });
  // The city on the home page and on the Progress page: every four seconds a few windows go on or off. Below the headline a rickshaw drives along the road, a dot at a time, and then the road is empty for a while.
  if (off || beats % 32 === 1) document.querySelectorAll('.view:not(.hide) :is(.hero,.stage) .city').forEach(e => e.style.setProperty('--f', off ? 0 : (beats - 1) / 32 % 4));
  const cab = document.querySelector('.view:not(.hide) .ride'); if (cab) { const x = cab.x = off || cab.x * 2 > innerWidth + 600 ? 0 : (cab.x ?? 40) + 1; put(cab, 'transform', off ? '' : `translate(calc(${x - 14}*var(--px)),calc(${x % 8 ? 0 : -1}*var(--px)))`); }
  const all = document.querySelectorAll(TURNS), at = beats % (TURN * Math.max(4, all.length));
  all.forEach((e, i) => { const t = parseFloat(e.style.getPropertyValue('--t')) || 1.4, k = !off && i === Math.floor(at / TURN) ? Math.floor(at % TURN / t) : 0; put(e, 'objectPosition', k % 8 && k < 8 * Math.floor(2 / t) ? k % 8 / 7 * 100 + '% 0px' : ''); });
}, BEAT);

/* ------------------------------------------------------------------ the parts, as HTML */
const open = (scene, d, cls = '') => `<ck-machine data-scene="${scene}" data-of="${esc(JSON.stringify(d))}"${cls ? ` class="${cls}"` : ''}>`;
const screen = (cls = '', over = '') => `<div class="ed-screen${cls ? ' ' + cls : ''}"><canvas aria-hidden="true"></canvas>${over}</div>`;
const dial = (label, n, k) => `<div class="ed-dial" role="slider" tabindex="0" aria-label="${esc(label)}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="${n - 1}" aria-valuenow="${k}" style="--turn:${turnOf(k, n)};--step1:${270 / (n - 1)}deg"><i></i></div>`;
return { pic, sign, head, bar, open, close: '</ck-machine>', screen, dial, still, penOf, INK };
})();
