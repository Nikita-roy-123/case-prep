// The pixel screen. Everything with points on this site is shown on it: a cream console with a screen and a dial, after an old handheld one.
// It has three rules of its own. Every point is a brick. Whatever is solid is you today, and a checkerboard is the you of before. And the
// screen is only a picture: all that it shows also stands in the page as text.
// A page puts <ck-machine data-scene="lift" data-of="{…}"> around a canvas, and a dial if there is one. The rest happens here.
window.CK_MACHINE = (() => {
'use strict';
const { INK, LETTERS, PICS, SIGN, FOLK, THINGS, ROOMS } = window.CK_PIXELS, [PLUM, BRICK, CLAY, CREAM] = [0, 1, 2, 3];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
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
  const inside = (x, y, bw, bh, draw) => { c.save(); c.beginPath(); c.rect(x, y, bw, bh); c.clip(); draw(); c.restore(); };
  return { w, h, box, sky, dots, art, write, long, inside };
}

/* ------------------------------------------------------------------ a picture on its own, as an <img> */
// at: how much of it is yours, from 0 to 1. What’s still missing is only an outline, and it fills up from below.
const kept = {}, PART = [BRICK, PLUM, CLAY];
function pic(name, at = 1, cls = '') {
  const rows = PICS[name]; if (!rows) return ''; const key = name + (at < 1 ? Math.round(at * rows.length) : '');
  if (!kept[key]) {
    const cv = document.createElement('canvas'), pen = penOf(cv, rows[0].length, rows.length), from = at < 1 ? rows.length - Math.round(at * rows.length) : 0;
    const gap = (x, y) => (rows[y]?.[x] ?? '.') === '.', edge = (x, y) => gap(x - 1, y) || gap(x + 1, y) || gap(x, y - 1) || gap(x, y + 1);
    rows.forEach((r, y) => y >= from ? pen.art([r], 0, y) : pen.art([r.replace(/[123]/g, (d, x) => edge(x, y) ? d : '.')], 0, y, { one: BRICK }));
    kept[key] = cv.toDataURL();
  }
  return `<img class="ed-pic${cls ? ' ' + cls : ''}" src="${kept[key]}" style="--w:${rows[0].length}" width="${rows[0].length}" height="${rows.length}" alt="">`;
}

// The picture that stands for a lesson, a kind of case or a page, and the top of a page: its title and such, with that picture beside it.
const sign = k => pic(SIGN[k] || k), head = (k, html) => `<header class="ph"><div>${html}</div>${sign(k)}</header>`;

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
const GROUND = 156, was = {};   // was: how each scene looked before the page was drawn again, so that it goes on from there
const SKY = (p, top = 12) => {
  p.sky(0, top, p.w, p.h - top);
  for (const [x, y, w] of [[96, 22, 18], [101, 19, 9], [6, 34, 14], [10, 31, 7], [122, 50, 12]]) p.box(CREAM, x, y, w, 3);
};
// An office building with seven floors, one for each position. The floors you’ve reached are lit, and so is a part of the next one. The lift goes
// to the floor that the dial points at, and on every floor below stands the you of before.
// d: { at: your floor, part: how much of the next one is lit, names, notes }
function lift(d) {
  const SPOT = 38, CAR = 20, top = i => 162 - (i + 1) * 20;
  let to = d.at, car = was.lift?.at === d.at ? d.at : was.lift ? was.lift.at : 0, x = car === d.at ? SPOT : CAR, pace = 0; was.lift = { at: d.at };
  return {
    w: 144, h: 168, turn(k) { to = k; }, end() { car = to; x = to === d.at ? SPOT : CAR; },
    step(dt) {
      const want = to === d.at && car === d.at ? SPOT : CAR;
      if (x !== want) { x = x < want ? Math.min(want, x + 46 * dt) : Math.max(want, x - 70 * dt); pace += dt * 9; return true; }
      if (car !== to) { const go = clamp(Math.abs(to - car) * 5, 1.4, 6) * dt; car = car < to ? Math.min(to, car + go) : Math.max(to, car - go); return true; }
      return false;
    },
    draw(p) {
      SKY(p);
      // the roof, with a tank and an aerial, and a flag for a Partner
      p.box(PLUM, 11, 19, 122, 3); p.box(BRICK, 100, 14, 14, 5); p.box(PLUM, 100, 13, 14, 1); p.box(PLUM, 30, 12, 1, 7); p.box(PLUM, 27, 14, 7, 1);
      if (d.at === 6) { p.box(PLUM, 72, 12, 1, 7); p.box(CREAM, 73, 12, 9, 4); }
      p.box(PLUM, 13, 22, 118, 140); p.box(BRICK, 14, 22, 3, 140); p.box(BRICK, 127, 22, 3, 140);
      for (let i = 0; i < 7; i++) {
        const y = top(i), lit = i <= d.at ? 93 : i === d.at + 1 ? Math.round(93 * d.part) : 0, things = how => { for (const [k, tx, up, flip] of ROOMS[i]) p.art(THINGS[k], 34 + tx, up ? y + up : y + 18 - THINGS[k].length, { ...how, flip }); };
        if (lit < 93) things({ one: BRICK });
        if (lit) p.inside(34, y, lit, 18, () => { p.box(CREAM, 34, y, 93, 18); things({}); if (i < d.at) p.art(FOLK.you, SPOT, y + 5, { ghost: PLUM }); });
        p.box(BRICK, 14, y + 18, 116, 1); p.box(PLUM, 17, y + 19, 110, 1);
      }
      // the shaft, the lift and you
      const y = Math.round(162 - (car + 1) * 20); p.box(PLUM, 17, 22, 16, 140); p.box(BRICK, 24, 22, 1, y - 22);
      p.box(CLAY, 18, y, 14, 18); p.box(CREAM, 19, y + 2, 12, 14); p.box(BRICK, 18, y + 16, 14, 2);
      const walks = x !== SPOT && x !== CAR; p.art(FOLK[walks ? (Math.floor(pace) % 2 ? 'step' : 'pass') : 'you'], x, (walks ? top(d.at) + 5 : x === CAR ? y + 3 : top(d.at) + 5), { flip: walks && !(to === d.at && car === d.at) });
      // the floor that the dial points at
      const a = top(to) + 9; for (let i = 0; i < 4; i++) p.box(PLUM, 133 + i, a - i, 1, 1 + 2 * i);
      p.box(PLUM, 0, 162, 144, 6); for (let i = 0; i < 144; i += 12) p.box(BRICK, i, 165, 6, 1); p.dots(BRICK, 0, 160, 13, 2); p.dots(BRICK, 131, 160, 13, 2);
      p.box(PLUM, 0, 0, 144, 12); p.write(d.names[to], 4, 4, CREAM); p.write(d.notes[to], 140, 4, CLAY, 1, 1);
    }
  };
}

// Two towers of bricks, a brick for every point: yours on the left, and the one to beat on the right, as a checkerboard. Red is for your answers,
// black for a harder case, orange for speed. d: { a: [answers, difficulty, speed], b: the same or null, plan: you haven’t built it yet, la, lb, mid, key }
const ROW = 5;
function tower(p, x, parts, how, part = 1) {
  const all = parts.reduce((a, b) => a + b, 0), n = Math.round(all * part);
  for (let i = 0, k = 0, left = parts[0]; i < n; i++, left--) {
    while (left <= 0) left = parts[++k];
    const bx = x + (i % ROW) * 6, by = GROUND - 4 * (Math.floor(i / ROW) + 1);
    if (how === 'ghost') p.dots(PART[k], bx, by, 5, 3);
    else { p.box(PART[k], bx, by, 5, 3); if (how === 'plan') p.box(CREAM, bx + 1, by + 1, 3, 1); else if (k === 2) p.box(BRICK, bx, by + 2, 5, 1); }
  }
  return GROUND - 4 * Math.ceil(n / ROW);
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
      const A = 26, B = 88, mine = now(), e = ease(t); p.dots(CLAY, 0, GROUND - 3, 144, 3);
      const lot = x => { p.dots(CLAY, x, GROUND - 48, 29, 48); p.write('?', x + 10, GROUND - 32, PLUM, 3); };   // nothing stands here yet
      const ya = mine ? tower(p, A, mine, d.plan ? 'plan' : 'solid', e) : lot(A);
      if (d.b) {
        const yb = tower(p, B, d.b, 'ghost'), line = GROUND - Math.ceil(4 * sumOf(d.b) / ROW);
        for (let x = A - 8; x < B - 2; x += 4) p.box(PLUM, x, line, 2, 1);
        p.art(FOLK.you, B + 10, yb - 13, { ghost: PLUM });
      } else lot(B);
      const up = !d.plan && t === 1 && d.b && sumOf(to) > sumOf(d.b);
      if (d.plan) p.art(FOLK.you, 6, GROUND - 13); else p.art(FOLK[up ? 'cheer' : 'you'], A + 10, ya - 13);
      p.box(PLUM, 0, GROUND, 144, 12); p.write(d.la, A + 15, GROUND + 4, CREAM, 1, .5); p.write(d.lb, B + 15, GROUND + 4, CLAY, 1, .5);
      p.box(PLUM, 0, 0, 144, 12); if (mine) p.write(Math.round(sumOf(mine) * e), A + 15, 4, CREAM, 1, .5); if (d.b) p.write(sumOf(d.b), B + 15, 4, CLAY, 1, .5); if (d.mid && t === 1) p.write(d.mid, 72, 4, CREAM, 1, .5);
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
      p.box(PLUM, W - 8, foot(10) - 14, 1, 14); p.box(CREAM, W - 17, foot(10) - 14, 9, 6); p.dots(PLUM, W - 17, foot(10) - 14, 9, 6);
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
    if (still()) this.scene.end(); this.scene.draw(this.pen);
    this.eye = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.go(); }, { threshold: .3 }); this.eye.observe(cv);
  }
  disconnectedCallback() { this.eye?.disconnect(); cancelAnimationFrame(this.raf); this.raf = 0; }
  // It runs only while something moves and someone can see it.
  go() {
    if (still()) { this.scene.end(); this.scene.draw(this.pen); return; }
    if (this.raf || !this.seen) return; let then = performance.now();
    const tick = now => { const dt = clamp((now - then) / 1000, 0, .05), more = this.scene.step(dt); then = now; this.scene.draw(this.pen); this.raf = more && this.seen && this.isConnected ? requestAnimationFrame(tick) : 0; };
    this.raf = requestAnimationFrame(tick);
  }
  set(o) { this.scene.set?.(o); this.go(); }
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
    this.dial.setAttribute('aria-valuenow', this.k); this.dial.setAttribute('aria-valuetext', [s.name, s.text].filter(Boolean).join('. ').replace(/<[^>]+>/g, ''));
    for (const say of this.querySelectorAll('[data-say]')) { const html = s[say.dataset.say] || ''; if (say.dataset.now === html) continue; const first = say.dataset.now == null && say.innerHTML; say.dataset.now = html; if (!first) say.innerHTML = html; }
    this.querySelectorAll('[data-stop]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.stop) === this.k));
  }
}
if (window.customElements && !customElements.get('ck-machine')) customElements.define('ck-machine', Machine);

/* ------------------------------------------------------------------ the parts, as HTML */
const open = (scene, d, cls = '') => `<ck-machine data-scene="${scene}" data-of="${esc(JSON.stringify(d))}"${cls ? ` class="${cls}"` : ''}>`;
const screen = (cls = '') => `<div class="ed-screen${cls ? ' ' + cls : ''}" aria-hidden="true"><canvas></canvas></div>`;
const dial = (label, n, k) => `<div class="ed-dial" role="slider" tabindex="0" aria-label="${esc(label)}" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="${n - 1}" aria-valuenow="${k}" style="--turn:${turnOf(k, n)};--step1:${270 / (n - 1)}deg"><i></i></div>`;
return { pic, sign, head, bar, open, close: '</ck-machine>', screen, dial, still, penOf, INK };
})();
