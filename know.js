// CaseKraft: the tutor behind “Ask a doubt”. It works for everybody, on this site, without an AI.
// The know-….js files hold what it knows, in short texts written for CaseKraft. This file understands the question, finds what fits,
// does sums, builds guesstimates and case structures, asks questions back, and says so when it doesn’t know.
// A topic in those files looks like this:
//   # Name | other names for it, with commas between them
//   the answer in one to three sentences
//   f: formula   h: a point of a list   e: example   u: how to use it in a case   x: what to watch out for   n: “a hotel”, for an industry
//   >: related topics   @: the lesson it belongs to
(() => {
'use strict';
const stamp = (document.currentScript?.src || '').split('?')[1], FILES = ['finance', 'strategy', 'market', 'ops', 'cases', 'guess', 'industry'];
let T = [], BY = new Map(), START = new Map(), PAIR = new Map(), DF = new Map(), VOC = new Map(), DOCS = [], loading = null;
window.CK_KNOW = [];
const load = () => loading ||= Promise.all(FILES.map(f => new Promise((ok, no) => {
  const s = document.createElement('script'); s.async = false; s.src = 'know-' + f + '.js' + (stamp ? '?' + stamp : '');
  s.onload = ok; s.onerror = () => { s.remove(); no(new Error('This part did not load: ' + f)); }; document.head.append(s);
}))).then(build).catch(e => { loading = null; window.CK_KNOW = []; throw e; });

/* ------------------------------ words ------------------------------ */
const set = s => new Set(s.split(' '));
const SHORT = { "can't": 'can not', "won't": 'will not', "let's": 'let us', cant: 'can not', dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', whats: 'what is', hows: 'how is', im: 'i am', ive: 'i have', pls: 'please', plz: 'please', u: 'you', ur: 'your', r: 'are', diff: 'difference', btw: 'between', b_w: 'between', eg: 'example', kya: 'what', matlab: 'meaning', kaise: 'how', kyu: 'why', kyon: 'why', samjhao: 'explain', udaharan: 'example', wrt: 'about' };
// The 4 P’s, 4Ps, four Ps and 4 A’s of the frameworks, all written the same way. A plain “5 as” isn’t one: “take 5 as the price”.
const NUM = { three: 3, four: 4, five: 5, seven: 7 }, LETTER = /(?<![\d.])\b(3|4|5|7|three|four|five|seven) ?(?:([pcas])'s|(?:([pc])s?|(s))|(a)s(?= *(?:$|[?!.,]|framework|model|of (?:marketing|rural))))(?![a-z'])/g;
function words(s) {
  return String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/\bb\/w\b/g, 'between').replace(/\be\.g\.?/g, 'example').replace(/[a-z']+/g, w => Object.hasOwn(SHORT, w) ? SHORT[w] : w)
    .replace(/n't\b/g, ' not').replace(/'(?:re)\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'m\b/g, ' am').replace(/\b(what|how|where|who|when|why|that|it|there|here)'s\b/g, '$1 is').replace(LETTER, (m, n, a, b, c, d) => (NUM[n] || n) + (a || b || c || d) + 's').replace(/'[sd]?\b/g, '')
    .replace(/(\d),(?=\d)/g, '$1').replace(/%/g, ' percent ').match(/[a-z0-9]+(?:&[a-z0-9]+)*/g) || [];
}
// Only what keeps the meaning: plurals, and British or American spelling.
const stems = new Map();
function stem(w) {
  let s = stems.get(w); if (s) return s; s = w.replace(/^practis/, 'practic');
  if (s.length > 3 && !/[&\d]/.test(s)) {
    if (/[^aeiou]ies$/.test(s) && s.length > 4) s = s.slice(0, -3) + 'y'; else if (/(?:ch|sh|ss|x|zz)es$/.test(s)) s = s.slice(0, -2); else if (/[^sui]s$/.test(s)) s = s.slice(0, -1);
    s = s.replace(/is(e|ed|ing|ation|er)$/, 'iz$1').replace(/our$/, 'or').replace(/oured$/, 'ored').replace(/tre$/, 'ter').replace(/ll(ing|ed|er)$/, 'l$1').replace(/ence$/, 'ense').replace(/mme$/, 'm').replace(/ey$/, 'y');
  }
  stems.set(w, s); return s;
}
const ARTICLE = set('a an the my our your their his her its this these those that');
const cut = s => words(s).map(stem).filter(w => !ARTICLE.has(w));
const STOP = set('i me we us you they them he she it is am are was were be been being do doe did does done have ha had has can could will would shall should may might must to of in on at for from with by about as into over under and or but if then than so not no yes what which who whom whose when where why how please tell explain give show help want need know understand mean meaning define definition term word concept thing something anything everything really very much many more most some any each every all both also just only even still too there here now get got make made use used using let good best right wrong example instance case interview question answer simple simply term way kind type sort like example hello hi hey thank ok okay between difference different compare versus vs exactly actually basically quickly short long say said ask asked one two first last next new do does kindly bit little work works mean means out up down off own same other another again because while during per percent important importance matter matters relevant useful purpose meant instead rather'.replace(/\s+/g, ' '));
// Common words that are only a topic when nearly the whole question consists of them.
// Everyday words that must not be mistaken for a typing error of something else.
const PLAIN = set('weather whether father mother brother sister friend friends people person woman women child children parents family morning evening night today tomorrow yesterday month months year years week weeks hour hours minute minutes water house home room door road street city village country world earth paper book story movie music song game party dinner lunch breakfast coffee where there these those their which while white black green blue write wrote written read reading speak speaking spoke talk talking listen learn learning study studying teach teacher student students think thinking thought believe remember forget forgot start started starting stop stopped begin began finish finished open close closed happen happened happens change changed changes problem problems solve solved solving answer answered answers question questions correct wrong right left better best worse worst great small large little early late later never always often sometimes usually maybe perhaps probably really actually honestly likely certain sure clear unclear easy easier hard harder difficult simple simpler funny happy angry nervous scared tired bored ready quick slow fast faster money rich poor cheap expensive free true false real fake important interesting useful useless possible impossible different same similar equal other another every nothing something anything everything someone anyone everyone nobody girlfriend boyfriend president minister prime delhi laugh dream sleep walk drive travel visit unicorn recipe poem joke horoscope lottery quiz quizzes'.split(' ').join(' '));
const LOOSE = set('help index range scope tree star exit power space lab store shop rail water milk paper land data table voice progress result score structure tests game train bus truck port ship food book books school college movie toy glass chance stock budget forecast average total growth fit fits service quality capacity throughput retention churn motivation training safety stress confidence speed ratio summary pause silence insight insights hint hints summary rating account login recording network conflict failure setback strength strengths population tax trade agent welfare spread yield coupon option options crisis partner partnership innovation launch driver drivers reach sale sales market brand cost costs price prices customer customers money cash profit volume firm company business product products strategy plan goal objective stuck lost blank start starting begin beginning open opening close closing end finish next improve increase reduce');
const idf = w => Math.log(1 + T.length / (1 + (DF.get(w) || 0)));

/* ------------------------------ building the index ------------------------------ */
const FIELD = { f: 'f', h: 'h', e: 'e', u: 'u', x: 'x' };
const LETTERS = { MECE: ['mutually exclusive, collectively exhaustive'], MBB: ['McKinsey, BCG and Bain'], EBITDA: ['earnings before interest, tax, depreciation and amortisation'], CASA: ['current account and savings account'], PPP: ['public-private partnership'], SAAS: ['software as a service', 'SaaS'] };
function build() {
  T = []; BY = new Map(); START = new Map(); PAIR = new Map(); DF = new Map(); VOC = new Map(); DOCS = [];
  for (const [group, text] of window.CK_KNOW) for (const block of text.trim().split(/\n(?=# )/)) {
    const L = block.split('\n'), [name, also = ''] = L[0].slice(2).split('|').map(s => s.trim());
    const t = { i: T.length, name, group, def: [], f: [], h: [], e: [], u: [], x: [], see: [], les: '', n: '', names: [name, ...also.split(',').map(s => s.trim()).filter(Boolean)] };
    for (const l of L.slice(1)) {
      if (!l.trim()) continue; const m = l.match(/^([a-z>@]): (.*)$/);
      if (!m) t.def.push(l); else if (m[1] === '>') t.see = m[2].split(',').map(s => s.trim()); else if (m[1] === '@') t.les = m[2].trim(); else if (m[1] === 'n') t.n = m[2]; else t[FIELD[m[1]]].push(m[2]);
    }
    T.push(t); BY.set(name.toLowerCase(), t);
  }
  for (const t of T) {
    const all = cut([t.names.join(' . '), t.def.join(' '), t.f.join(' '), t.h.join(' '), t.e.join(' '), t.u.join(' '), t.x.join(' ')].join(' '));
    for (const w of new Set(all)) DF.set(w, (DF.get(w) || 0) + 1);
    for (const w of all) VOC.set(w, (VOC.get(w) || 0) + 1);
  }
  for (const l of window.LEARN || []) for (const x of l.lessons) for (const w of cut(x.title + ' ' + x.html.replace(/<[^>]+>/g, ' '))) VOC.set(w, (VOC.get(w) || 0) + 1);
  for (const t of T) for (const s of t.names) if (/^[a-z]{2,6}$/i.test(s) && !t.abbr) {
    const long = t.names.find(l => { const w = l.toLowerCase().split(/[\s-]+/); return w.length > 1 && [w, w.filter(x => !/^(?:of|and|to|the|for|on|in|per)$/.test(x))].some(a => a.map(x => x[0]).join('') === s.toLowerCase()); }); if (long) { const S = s.toUpperCase(); t.abbr = [LETTERS[S]?.[1] || S, LETTERS[S]?.[0] || (/^(?:SWOT|STP|AIDA|AARRR|DMAIC|STAR|ADKAR|PVM)$/.test(S) ? low(long).split(' ').join(', ').replace(/, ([^,]*)$/, ' and $1') : low(long))]; }
  }
  roots.clear();
  for (const t of T) for (const n of t.names) {
    const a = cut(n); if (!a.length) continue;
    const loose = a.every(w => STOP.has(w) || LOOSE.has(w)), h = { a, t, loose, name: n === t.name };
    (START.get(a[0]) || START.set(a[0], []).get(a[0])).push(h);
    for (const w of a) VOC.set(w, (VOC.get(w) || 0) + 6);   // names count more than other words when a typo is put right
  }
  for (const t of T) if (/ vs /.test(t.name)) { const p = t.name.split(' vs ').map(s => exact(s) || exact(s + ' costs') || exact(s + ' cost')); if (p[0] && p[1] && p[0] !== p[1]) PAIR.set([p[0].i, p[1].i].sort((a, b) => a - b).join(), t); }
  for (const t of T) DOCS.push({ t, w: count([[cut(t.names.join(' ')), 3], [cut(t.def.join(' ')), 2], [cut([...t.f, ...t.h, ...t.e, ...t.u, ...t.x].join(' ')), 1]]) });
  for (const l of window.LEARN || []) for (const x of l.lessons) DOCS.push({ l: x, w: count([[cut(x.title), 4], [cut(x.html.replace(/<svg.*?<\/svg>/gs, ' ').replace(/<[^>]+>/g, ' ')), .6]]) });
  makeItems();
}
const count = parts => { const m = new Map(); for (const [ws, k] of parts) for (const w of ws) if (!STOP.has(w)) m.set(w, (m.get(w) || 0) + k); return m; };
const topic = n => BY.get(String(n).toLowerCase());
const exact = s => { const a = cut(s), h = (START.get(a[0]) || []).filter(x => x.a.length === a.length && x.a.every((w, i) => w === a[i])); return (h.find(x => x.name) || h[0])?.t; };

/* ------------------------------ typing mistakes ------------------------------ */
function apart(a, b, max) {   // letters to change, two swapped letters count once
  if (Math.abs(a.length - b.length) > max) return 9;
  let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      low = Math.min(low, c[j]);
    }
    if (low > max) return 9; p2 = p; p = c;
  }
  return p[b.length];
}
const fixed = new Map();
function repair(w) {
  if (w.length < 4 || /\d|&/.test(w) || VOC.has(w) || STOP.has(w) || ARTICLE.has(w) || PLAIN.has(w) || VOC.has(stem(w)) || Object.hasOwn(PLACE, w) || Object.hasOwn(ALSO, w)) return [w];
  if (fixed.has(w)) return fixed.get(w);
  let best = null, score = 0; const max = w.length < 8 ? 1 : 2;
  for (const [v, n] of VOC) { if (v.length < 4 || n < 3 || (v[0] !== w[0] && w.length < 7)) continue; const d = apart(w, v, max); if (d > max) continue; const s = Math.log(1 + n) + (v[0] === w[0] ? 3 : 0) - d * 5; if (!best || s > score) { best = v; score = s; } }
  let out = best ? [best] : [w];
  if (!best) for (let k = 3; k <= w.length - 3; k++) if (VOC.has(w.slice(0, k)) && VOC.has(w.slice(k))) { out = [w.slice(0, k), w.slice(k)]; break; }
  fixed.set(w, out); return out;
}

/* ------------------------------ finding topics ------------------------------ */
// Verbs and everyday words for things that have a name here.
const ALSO = { merge: 'merger', merging: 'merger', acquire: 'acquisition', acquiring: 'acquisition', acquired: 'acquisition', calculator: 'calculate', substitute: 'substitutes', pricey: 'expensive', cannibalize: 'cannibalization', cannibalizing: 'cannibalization', diversifying: 'diversify', outsourced: 'outsource', outsourcing: 'outsource', automate: 'automation', automating: 'automation', franchising: 'franchise', negotiating: 'negotiation', negotiate: 'negotiation', recommend: 'recommendation', recommending: 'recommendation', clarifying: 'clarifying', hypothesize: 'hypothesis', hypothese: 'hypothesis', synthesizing: 'synthesis', brainstorming: 'brainstorm', benchmarking: 'benchmark', depreciating: 'depreciation', segmenting: 'segmentation' };
const read = s => cut(s).flatMap(repair);
const root = w => w.length < 5 || /[&\d]/.test(w) ? w : w.replace(/(?:ying|ied|ies)$/, 'y').replace(/(..[^aeiou])\1?(?:ing|ed|er|est|ly|e)$/, '$1').replace(/([bdgmnprt])\1$/, '$1');
const roots = new Map();   // the same names by their roots
function find(ws) {
  const a = lookUp(ws, START); if (a.some(h => !h.loose)) return a;
  if (!roots.size) for (const list of START.values()) for (const h of list) { const b = h.a.map(root); (roots.get(b[0]) || roots.set(b[0], []).get(b[0])).push({ ...h, a: b, o: h.a }); }
  const b = lookUp(ws.map(root), roots).filter(h => !h.loose); return b.length ? [...b, ...a] : a;
}
function lookUp(ws, index) {
  const seen = [], hits = [], solid = ws.filter(w => !STOP.has(w)).length || 1;
  const look = (arr, back) => arr.forEach((w, i) => {
    for (const h of index.get(w) || []) {
      const n = h.a.length; if (i + n > arr.length || !h.a.every((x, k) => x === arr[i + k])) continue;
      const own = h.a.filter(x => !STOP.has(x)).length;
      if (h.loose && !(n === arr.length || (own && own / solid >= .75) || (n > 3 && n / arr.length >= .6 && arr.every((x, k) => (k >= i && k < i + n) || STOP.has(x) || LOOSE.has(x))))) continue;
      hits.push({ t: h.t, i, n, w: h.a.reduce((s, x) => s + (STOP.has(x) ? .5 : idf(x)), 0) + (n - 1) * .8 + (h.name ? .4 : 0) - (back ? .6 : 0) - (h.loose ? 1.5 : 0), a: h.a });
    }
  });
  look(ws); const alt = ws.map(w => Object.hasOwn(ALSO, w) ? stem(ALSO[w]) : w); if (alt.some((w, i) => w !== ws[i])) look(alt, true);
  hits.sort((a, b) => b.n - a.n || b.w - a.w);
  const taken = new Set(), out = [];
  for (const h of hits) {
    const at = Array.from({ length: h.n }, (_, k) => h.i + k);
    if (at.some(k => taken.has(k))) { const same = out.find(o => o.i === h.i && o.n === h.n && o.t !== h.t); if (same && !seen.includes(h.t)) (same.or ||= []).push(h.t); continue; }
    at.forEach(k => taken.add(k)); if (seen.includes(h.t)) continue; seen.push(h.t); out.push(h);
  }
  return out;   // longest first
}
// How much of the question the found names and the text of the topic explain, from 0 to 1.
function cover(ws, t, hits) {
  const c = ws.filter(w => !STOP.has(w)), all = c.reduce((s, w) => s + idf(w), 0); if (!all) return 1;
  const d = DOCS[t.i].w, named = new Set((hits || []).flatMap(h => h.a));
  return c.reduce((s, w) => s + (named.has(w) || d.has(w) ? idf(w) : 0), 0) / all;
}
// Full-text search, for questions that don’t use a name.
function search(ws, n = 4) {
  const q = [...new Set(ws.filter(w => !STOP.has(w)))]; if (!q.length) return [];
  const all = q.reduce((s, w) => s + idf(w), 0);
  return DOCS.map(d => {
    let s = 0, c = 0, k = 0; const len = d.len ||= [...d.w.values()].reduce((a, b) => a + b, 0);
    for (const w of q) { const f = d.w.get(w); if (!f) continue; k++; c += idf(w); s += idf(w) * f * 2.2 / (f + 1.2 * (.4 + .6 * len / (d.l ? 260 : 95))); }
    return { ...d, s: s * (d.l ? .75 : 1), c: c / all, k };
  }).filter(d => d.s > 0).sort((a, b) => b.s - a.s).slice(0, n);
}

/* ------------------------------ numbers ------------------------------ */
// “percent” becomes a % sign and spaces, so that every number keeps its place in the text.
const nums = s => window.CK_SIM.numbers(String(s).replace(/per\s?cent(?:age)?(?:\s+points?)?|\bpct\b/gi, m => '%' + ' '.repeat(m.length - 1))).filter(x => !x.of && !x.weak);
const trimmed = (v, d) => String(+v.toFixed(d));
let west = false;   // million and billion instead of lakh and crore
const grp = (v, d = 0) => Number(v.toFixed(d)).toLocaleString(west ? 'en-US' : 'en-IN', { maximumFractionDigits: d });
function big(v) {
  const a = Math.abs(v), s = v < 0 ? '−' : '', f = (x, u) => s + grp(x, x < 10 ? 2 : x < 100 ? 1 : 0) + ' ' + u;
  if (west) return a >= 1e9 ? f(a / 1e9, 'billion') : a >= 1e6 ? f(a / 1e6, 'million') : s + grp(a, a < 100 ? 2 : 0);
  return a >= 1e7 ? f(a / 1e7, 'crore') : a >= 1e5 ? f(a / 1e5, 'lakh') : s + grp(a, a < 100 ? 2 : 0);
}
const cash = v => (v < 0 ? '−' : '') + (west ? '$' : '₹') + big(Math.abs(v));
const pct = (v, d = 1) => (v < 0 ? '−' : '') + trimmed(Math.abs(v), Math.abs(v) < 1 ? 2 : d) + '%';
const both = v => { const a = Math.abs(v); if (a < 1e5) return ''; const w = west; west = false; const x = big(v); west = true; const y = big(v); west = w; return x === y ? '' : `${x}, or ${y}`; };
const westish = s => /\b(?:million|billion|trillion|mn|bn|usd|dollars?|euros?|pounds?)\b|[$€£]/i.test(s) && !/\b(?:lakhs?|lacs?|crores?|cr)\b|₹/i.test(s);

/* ---- plain sums: 48 × 21, 18% of 450, 12 lakh ÷ (250 − 150) ---- */
const SC = { hundred: 1e2, thousand: 1e3, k: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, l: 1e5, crore: 1e7, crores: 1e7, cr: 1e7, million: 1e6, millions: 1e6, mn: 1e6, m: 1e6, billion: 1e9, billions: 1e9, bn: 1e9, b: 1e9, trillion: 1e12 };
const OP = { '+': '+', plus: '+', and: '', '-': '−', '−': '−', '–': '−', minus: '−', less: '−', x: '×', '×': '×', '*': '×', times: '×', into: '×', multiplied: '×', by: '', '/': '÷', '÷': '÷', divided: '÷', over: '÷', '^': '^', of: 'of' };
const NOISE = /^(?:₹|\$|€|£|rs|inr|usd|rupees?|dollars?|units?|pieces?|people|customers?|shops?|stores?|cups?|a|an|the|each|equals?|=|\?)$/;
function toks(s) {
  const out = []; for (const m of String(s).toLowerCase().replace(/(\d),(?=\d)/g, '$1').replace(/per\s?cent\b|\bpercent\b/g, '%').matchAll(/\d+(?:\.\d+)?|\.\d+|[a-z]+|\*\*|[^\s\w]/g)) out.push(m[0] === '**' ? '^' : m[0]);
  const t = [];
  for (let i = 0; i < out.length; i++) {
    const w = out[i];
    if (/^[.\d]/.test(w)) { let v = parseFloat(w), p = false; while (Object.hasOwn(SC, out[i + 1] ?? '')) v *= SC[out[++i]]; if (out[i + 1] === '%') { p = true; i++; } t.push({ n: v, p }); }
    else if (w === '(' || w === ')') t.push({ b: w }); else if (Object.hasOwn(OP, w)) { if (OP[w]) t.push({ o: OP[w] }); else t.push({ z: 1 }); } else t.push(NOISE.test(w) ? { z: 1 } : { w });
  }
  return t;
}
function sum(s) {
  // the longest stretch that is a sum
  const t = toks(s), runs = []; let cur = [];
  const end = () => { while (cur.length && (cur[0].o && cur[0].o !== '−')) cur.shift(); while (cur.length && (cur.at(-1).o || cur.at(-1).b === '(')) cur.pop(); if (cur.filter(x => x.n != null).length > 1 && cur.some(x => x.o)) runs.push(cur); cur = []; };
  for (const x of t) { if (x.z) continue; if (x.w) { end(); continue; } if (x.n != null && cur.at(-1)?.n != null) end(); cur.push(x); } end();
  const r = runs.sort((a, b) => b.length - a.length)[0]; if (!r) return null;
  let i = 0, bad = false, steps = 0;
  const atom = () => { const x = r[i++]; if (!x) { bad = true; return { v: 0 }; } if (x.b === '(') { const v = add(); if (r[i]?.b === ')') i++; return { ...v, s: `(${v.s})` }; } if (x.o === '−') { const v = pow(); return { v: -v.v, s: '−' + v.s }; } if (x.n == null) { bad = true; return { v: 0 }; } return { v: x.p ? x.n / 100 : x.n, p: x.p, s: x.p ? trimmed(x.n, 4) + '%' : show(x.n) }; };
  const pow = () => { let a = atom(); while (r[i]?.o === '^') { i++; const b = atom(); steps++; a = { v: a.v ** b.v, s: `${a.s}^${b.s}` }; } return a; };
  const mul = () => { let a = pow(); while (['×', '÷', 'of'].includes(r[i]?.o) || r[i]?.b === '(') { const o = r[i].b ? '×' : r[i++].o, b = pow(); steps++; if (o === '÷' && !b.v) bad = true; a = { v: o === '÷' ? a.v / b.v : a.v * b.v, s: `${a.s} ${o} ${b.s}`, l: a, q: b, o }; } return a; };
  const add = () => { let a = mul(); while (['+', '−'].includes(r[i]?.o)) { const o = r[i++].o, b = mul(), k = o === '+' ? 1 : -1; steps++; a = { v: b.p && !a.p ? a.v * (1 + k * b.v) : a.v + k * b.v, s: `${a.s} ${o} ${b.s}`, l: a, q: b, o: b.p && !a.p ? o + '%' : o, p: a.p && b.p }; } return a; };
  const v = add(); return bad || i < r.length || !isFinite(v.v) ? null : { ...v, steps };
}
const show = v => Math.abs(v) >= 1e5 ? big(v) : grp(v, v % 1 ? (Math.abs(v) < 10 ? 3 : 2) : 0);
const result = v => `${Math.abs(v) >= 1e5 ? grp(v) : Math.abs(v) < 1 ? trimmed(v, 4) : grp(v, v % 1 ? 2 : 0)}`;
// A way to do it in the head, if there is a nice one.
const EASY = { 5: [2, 10], 25: [4, 100], 50: [2, 100], 125: [8, 1000], 250: [4, 1000], 500: [2, 1000], 2500: [4, 10000] };
function route(x) {
  const a = x.l?.v, b = x.q?.v; if (x.steps !== 1 || a == null || b == null || x.l.l || x.q.l) return ''; const n = v => result(v);
  if ((x.o === 'of' || x.o === '×') && x.l.p && !x.q.p) {
    const p = a * 100; if (p > 100 || p <= 0 || p === 10 || p === 1) return ''; if (p === 50) return 'half of it.'; if (p === 25) return `half of it is ${n(b / 2)}, and half of that is ${n(b / 4)}.`; if (p === 75) return `half is ${n(b / 2)}, a quarter is ${n(b / 4)}. Together ${n(x.v)}.`; if (p === 5) return `10% is ${n(b / 10)}, half of that is ${n(b / 20)}.`;
    if (p >= 90 && p < 100) return `${trimmed(100 - p, 2)}% is ${n(b * (100 - p) / 100)}. Take that off: ${n(x.v)}.`;
    const tens = Math.floor(p / 10), rest = +(p - tens * 10).toFixed(2), one = b / 10; if (!tens) return `1% is ${n(b / 100)}, times ${rest} is ${n(x.v)}.`; const big10 = tens > 1 ? `10% is ${n(one)}, so ${tens * 10}% is ${n(one * tens)}` : `10% is ${n(one)}`;
    return !rest ? big10 + '.' : rest === 5 ? `${big10}. 5% is half of 10%: ${n(one / 2)}. Together ${n(x.v)}.` : `${big10}. ${rest}% is ${n(b / 100 * rest)}. Together ${n(x.v)}.`;
  }
  if (x.o === '×' && !x.l.p && !x.q.p && a % 1 === 0 && b % 1 === 0 && a > 0 && b > 0) {
    for (const [m, e] of [[a, b], [b, a]]) if (EASY[e] && m > 9) return `× ${grp(e)} is × ${grp(EASY[e][1])} ÷ ${EASY[e][0]}: ${show(m * EASY[e][1])} ÷ ${EASY[e][0]} = ${n(x.v)}.`;
    if (a <= 10 || b <= 10 || a >= 1e4 || b >= 1e4) return ''; const z = v => String(v).replace(/0+$/, '').length; if (z(a) === 1 || z(b) === 1) return '';
    const [m, k] = z(b) <= z(a) ? [a, b] : [b, a], mag = 10 ** (String(k).length - 1), up = Math.round(k / mag) * mag, d = k - up; return d ? `${grp(m)} × ${grp(up)} = ${grp(m * up)}, then ${d > 0 ? 'add' : 'take off'} ${grp(m)} × ${grp(Math.abs(d))} = ${grp(m * Math.abs(d))}.` : '';
  }
  if (x.o === '÷' && !x.l.p && !x.q.p && a % 1 === 0 && b % 1 === 0 && b > 0) {
    if (EASY[b]) return `÷ ${grp(b)} is × ${EASY[b][0]} ÷ ${grp(EASY[b][1])}: ${show(a * EASY[b][0])} ÷ ${grp(EASY[b][1])} = ${n(x.v)}.`;
    const g = (m, k) => k ? g(k, m % k) : m, c = g(a, b); if (b >= 12 && c > 1 && b / c > 1) return `make both smaller first: ${show(a)} ÷ ${show(b)} = ${show(a / c)} ÷ ${show(b / c)}.`; return '';
  }
  if (/%$/.test(x.o)) return `${x.o[0] === '+' ? 'adding' : 'taking off'} ${pct(b * 100)} is the same as × ${trimmed(1 + (x.o[0] === '+' ? 1 : -1) * b, 4)}.`;
  return '';
}

/* ---- sums with a name: break-even, CAGR, payback … ---- */
// Every number of the question with the words around it.
function told(raw) {
  const s = String(raw), ns = nums(s).sort((a, b) => a.i - b.i);
  for (let k = ns.length - 2; k >= 0; k--) { const [x, y] = [ns[k], ns[k + 1]]; if (!x.s && y.s && !/[%xt]/.test(x.k + y.k) && x.v < 1e5 && /^\s*(?:to|and|or|vs\.?|till|until|[-–−])\s*(?:₹|rs\.?|\$|€|£)?\s*$/i.test(s.slice(x.e, y.i))) { x.v *= y.s; x.s = y.s; } }
  return ns.map((x, k) => ({ ...x, before: s.slice(k ? ns[k - 1].e : 0, x.i).toLowerCase(), after: s.slice(x.e, ns[k + 1]?.i ?? s.length).toLowerCase() }));
}
// The number whose words fit best: right before it counts most, then right after it.
function pick(ns, re, ok = () => true, not) {
  let best = null, sc = -1; const far = g => g.length + (/[,;.]|\b(?:and|with|but|then|while|to|so)\b/i.test(g) ? 25 : 0);
  for (const x of ns) {
    if (x.used || !ok(x)) continue; if (not && not.test(x.before.slice(-26).split(/[,;.]/).at(-1) + ' # ' + x.after.slice(0, 16).split(/[,;.]/)[0])) continue;
    const b = [...x.before.matchAll(new RegExp('(?:' + re.source + ')', 'gi'))].at(-1), a = x.after.match(new RegExp('(?:' + re.source + ')', 'i'));
    const s = Math.max(b ? 100 - Math.min(90, far(x.before.slice(b.index + b[0].length))) : -1, a && a.index < 24 ? 98 - Math.min(90, far(x.after.slice(0, a.index)) * 1.5) : -1);
    if (s > sc) { sc = s; best = x; }
  }
  if (best) best.used = true; return best;
}
const money = x => x.k === 'm' || x.k === '' , perc = x => x.k === '%', time = x => x.k === 't', plain = x => x.k === '';
const inYears = x => x.w === 'months' ? x.v / 12 : x.w === 'weeks' ? x.v / 52 : x.w === 'days' ? x.v / 365 : x.v;
const line = (...a) => a.filter(Boolean).join('\n');
const every = raw => (raw.match(/\b(?:per|a|each|every)\s+(day|week|month|year)\b|\b(daily|monthly|yearly|annual)/i) || []).slice(1).map(s => s && ({ daily: 'day', monthly: 'month', yearly: 'year', annual: 'year' }[s.toLowerCase()] || s.toLowerCase())).find(Boolean);
const CALC = [
  ['Break-even after a price change', /\b(?:price|discount)/i, raw => {
    const ns = told(raw); if (ns.length !== 2 || !ns.every(perc)) return null; const cutBy = pick(ns, /(?:price )?(?:cut|discount|drop|lower|reduc\w*|decreas\w*|fall\w*|rais\w*|increas\w*)(?: (?:the |its |of |by |price|prices)*)*/, perc), mar = pick(ns, /margin|contribution/, perc);
    if (cutBy && mar) { const up = /rais|increas/i.test(raw), k = up ? 1 : -1, m = mar.v / 100, c = cutBy.v / 100, m2 = m + k * c; if (m2 <= 0) return line(`A cut of ${pct(cutBy.v)} takes away the whole margin of ${pct(mar.v)}, so no volume in the world brings the profit back.`); const need = m / m2 - 1; return line(`On a price of 100, you earned ${trimmed(mar.v, 1)} per unit. After the change it’s ${trimmed(m2 * 100, 1)}, because the cost stays the same.`, `**Volume needed:** ${trimmed(mar.v, 1)} ÷ ${trimmed(m2 * 100, 1)} − 1 = **${pct(need * 100)}**`, need > 0 ? `So you must sell ${pct(need * 100)} more units just to earn what you earned before.` : `So you can lose up to ${pct(-need * 100)} of the units before you’re worse off.`); } return null;
  }],
  ['Break-even point', /\b(?:break|brake)[- ]?even|\bbep\b|\bcover\b.{0,30}\b(?:costs?|rent|salar\w+|expenses|overheads?)/i, raw => {
    const ns = told(raw); let aim = pick(ns, /(?:want\w*|target\w*|goal|aim\w*|need\w*|reach|make) (?:to )?(?:\w+ ){0,3}(?:profit|earn|make)\w*(?: of)?|profit (?:target )?of|target profit(?: of)?/, money), f = pick(ns, /fixed(?: costs?)?|overheads?|rent|salar\w+|cover/, money), v = pick(ns, /variable(?: costs?)?(?: per \w+)?|unit costs?|costs?(?: per \w+| to make| of making| each)|make (?:it|one) for|\bvc\b/, money, /fixed/), c = pick(ns, /contribution(?: margin)?(?: per \w+| of| is)*|margin(?: per \w+)?|earn\w*|profit per \w+/, x => money(x) || perc(x)), p = pick(ns, /(?:selling |sale )?prices?(?: per \w+)?|sells?(?: \w+)?(?: for| at)?|\bsp\b|revenue per \w+|charges?|fare|ticket|bill/, money); if (!v && !c) v = pick(ns, /costs?(?: of| is)?/, money, /fixed/);
    if (!f || !(c || (p && v))) return null;
    const unit = c && !perc(c) ? c.v : c ? (p ? p.v * c.v / 100 : null) : p.v - v.v, t = every(raw), per = t ? ` a ${t}` : '';
    if (unit == null) return line(`**Break-even revenue** = fixed costs ÷ contribution margin`, `= ${cash(f.v)} ÷ ${pct(c.v)} = **${cash(f.v / (c.v / 100))}${per}**`);
    if (unit <= 0) return `Each unit costs ${cash(v.v)} and brings only ${cash(p.v)}, so every sale loses money. There’s no break-even until the price is above the variable cost.`;
    const n = (f.v + (aim?.v || 0)) / unit; return line(p && v ? `**Contribution per unit:** ${cash(p.v)} − ${cash(v.v)} = ${cash(unit)}` : `**Contribution per unit:** ${cash(unit)}`, aim ? `**For that profit:** (${cash(f.v)} + ${cash(aim.v)}) ÷ ${cash(unit)} = **${big(Math.ceil(n - 1e-9))} units${per}**` : `**Break-even:** ${cash(f.v)} ÷ ${cash(unit)} = **${big(Math.ceil(n - 1e-9))} units${per}**`, p ? `That’s ${cash(Math.ceil(n - 1e-9) * p.v)} of revenue${per}.` : '', 'Now compare it with the size of the market and with the capacity.');
  }],
  ['Payback period', /\bpay(?:s|ing)?[- ]?back\b|recover (?:the |my |our )?invest|earn (?:the |its |my )?(?:money|investment) back/i, raw => {
    const ns = told(raw), i = pick(ns, /invest\w*(?: of| is)?|costs?(?: of)?|outlay|capex|spend\w*|set[- ]?up/, money), c = pick(ns, /cash ?flows?(?: of)?|profits?(?: of)?|inflows?|sav\w+(?: of)?|earns?|returns?|brings?(?: in)?|makes?/, money) || pick(ns, /a year|per year|yearly|annual\w*|a month|per month|monthly/, money);
    if (!i || !c || !c.v) return null; const mon = /\b(?:a|per|each|every) month|monthly/i.test(raw), n = i.v / c.v;
    return line(`**Payback** = investment ÷ ${mon ? 'monthly' : 'yearly'} cash flow`, `= ${cash(i.v)} ÷ ${cash(c.v)} = **${trimmed(n, 1)} ${mon ? 'months' : 'years'}**${mon && n >= 18 ? ` (${trimmed(n / 12, 1)} years)` : ''}`, 'Compare that with how long the asset lasts and with what the client expects.');
  }],
  ['Internal rate of return', /\birr\b|internal rate of return/i, raw => {
    const ns = told(raw), n = pick(ns, /for|over|years?/, time), i = pick(ns, /invest\w*(?: of| is)?|costs?|outlay|capex|initial(?: \w+)?|spend|puts? in|pays?/, money), cf = ns.filter(x => !x.used && money(x) && !time(x)); if (!i || !cf.length) return null; const yrs = n ? Math.round(inYears(n)) : cf.length; if (yrs < 1 || yrs > 40) return null;
    const once = cf.length === 1 && yrs > 1 && !/(?:a|per|each|every) year|yearly|annual/i.test(raw), flows = once ? [...Array(yrs - 1).fill(0), cf[0].v] : cf.length === 1 ? Array(yrs).fill(cf[0].v) : cf.map(x => x.v), all = flows.reduce((a, b) => a + b, 0), npv = r => flows.reduce((a, c, t) => a + c / (1 + r) ** (t + 1), -i.v);
    if (all <= i.v) return line(`All that comes back is ${cash(all)}, not more than the ${cash(i.v)} put in. So the project earns no return: its IRR isn’t above zero.`);
    let lo = 0, hi = 1; while (npv(hi) > 0 && hi < 64) hi *= 2; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (npv(m) > 0) lo = m; else hi = m; } const r = lo * 100, a = Math.floor(r / 5) * 5;
    return line('The IRR is the rate at which the NPV is zero. Try two rates and look in between:', `- At ${a}%: NPV ${cash(npv(a / 100))}`, `- At ${a + 5}%: NPV ${cash(npv((a + 5) / 100))}`, `**IRR ≈ ${pct(r)} a year**`, 'Compare it with what the money costs, or with the return the client asks for.');
  }],
  ['Net present value', /\bnpv\b|net present value|present value of|discount(?:ed)? (?:rate|at)/i, raw => {
    const ns = told(raw), r = pick(ns, /rate|discount(?:ed)?(?: rate)?(?: of| at)?|interest|wacc|at/, perc) || pick(ns, /./, perc), n = pick(ns, /for|over|years?/, time), i = pick(ns, /invest\w*(?: of| is)?|costs?|outlay|capex|initial(?: \w+)?|spend/, money), cf = ns.filter(x => !x.used && money(x)).sort((a, b) => a.i - b.i);
    if (!r || !cf.length || (!i && cf.length < 1)) return null; const k = 1 + r.v / 100, yrs = n ? Math.round(inYears(n)) : cf.length; if (yrs > 40 || yrs < 1) return null;
    const flows = cf.length === 1 && n ? Array(yrs).fill(cf[0].v) : cf.map(x => x.v), pv = flows.map((c, t) => c / k ** (t + 1)), tot = pv.reduce((a, b) => a + b, 0);
    return line(`Each year’s cash is worth less today: divide by ${trimmed(k, 4)} once for each year.`, flows.length <= 6 ? pv.map((v, t) => `- Year ${t + 1}: ${cash(flows[t])} ÷ ${trimmed(k ** (t + 1), 3)} = ${cash(v)}`).join('\n') : `- ${flows.length} years of ${cash(flows[0])} at ${pct(r.v)} are worth ${cash(tot)} today`, flows.length <= 6 && flows.length > 1 ? `Together: ${cash(tot)}` : '', i ? `**NPV** = ${cash(tot)} − ${cash(i.v)} = **${cash(tot - i.v)}**` : `**Worth today: ${cash(tot)}**`, i ? (tot > i.v ? 'Positive, so it earns more than the money costs. In numbers alone, do it.' : 'Negative, so it earns less than the money costs. In numbers alone, don’t.') : '', i && cf.length === 1 && n ? `The payback is ${cash(i.v)} ÷ ${cash(cf[0].v)} = ${trimmed(i.v / cf[0].v, 1)} years.` : '');
  }],
  ['Perpetuity', /perpetuit|forever|every year for ever|never ends/i, raw => {
    const ns = told(raw), g = pick(ns, /grow\w*(?: at| by| of| rate)*/, perc), r = pick(ns, /rate|discount\w*|at|interest|wacc/, perc), c = pick(ns, /./, money); if (!r || !c) return null; const d = r.v - (g?.v || 0); if (d <= 0) return 'The growth is as high as the rate, or higher. Then the formula gives no sensible value: nothing grows faster than the rate for ever.';
    return line(`**Value** = yearly cash ÷ ${g ? '(rate − growth)' : 'rate'}`, `= ${cash(c.v)} ÷ ${g ? `(${pct(r.v)} − ${pct(g.v)})` : pct(r.v)} = **${cash(c.v / d * 100)}**`);
  }],
  ['CAGR', /\bcagr\b|annual growth|growth (?:per|a) year|yearly growth|compound(?:ed)? (?:annual )?growth/i, raw => {
    const ns = told(raw), y = pick(ns, /in|over|years?|after/, time), v = ns.filter(x => !x.used && !perc(x) && !time(x) && !(x.v >= 1990 && x.v <= 2060 && x.k === '' && !x.s)), yr = ns.filter(x => x.v >= 1990 && x.v <= 2060 && x.k === '' && !x.s); if (v.length < 2) return null;
    const n = y ? inYears(y) : yr.length === 2 ? Math.abs(yr[1].v - yr[0].v) : null; if (!n) return null; const m = v[1].v / v[0].v, g = (m ** (1 / n) - 1) * 100;
    return line(`It grew ${trimmed(m, 2)} times in ${trimmed(n, 1)} years.`, `**CAGR** = ${trimmed(m, 3)}^(1 ÷ ${trimmed(n, 1)}) − 1 = **${pct(g)} a year**`, m > 1.88 && m < 2.13 ? `Quick check: it about doubled, and 72 ÷ ${trimmed(n, 1)} = ${pct(72 / n)}.` : m > 1 && m < 1.9 ? `Quick check: ${pct((m - 1) * 100)} in all ÷ ${trimmed(n, 1)} years = ${pct((m - 1) * 100 / n)}. The real figure is a little lower, because each year grows on the year before.` : '');
  }],
  ['Rule of 72', /doubl|rule of 7\d/i, raw => {
    const ns = told(raw), g = pick(ns, /grow\w*|at|rate/, perc), y = pick(ns, /in|years?/, time);
    if (g) return line(`**Years to double** ≈ 72 ÷ ${trimmed(g.v, 2)} = **${trimmed(72 / g.v, 1)} years**`, `The exact figure is ${trimmed(Math.log(2) / Math.log(1 + g.v / 100), 1)} years, so the shortcut is close.`);
    if (y) return line(`**Growth needed** ≈ 72 ÷ ${trimmed(inYears(y), 1)} = **${pct(72 / inYears(y))} a year**`, `Exactly: ${pct((2 ** (1 / inYears(y)) - 1) * 100)}.`); return null;
  }],
  ['LTV to CAC ratio', /\bltv\b.*\bcac\b|\bcac\b.*\bltv\b/i, raw => { const ns = told(raw), l = pick(ns, /\bc?ltv\b(?: is| of|=)?|lifetime value/, money), c = pick(ns, /\bcac\b(?: is| of|=)?|acquisition cost/, money); if (!l || !c) return null; const r = l.v / c.v; return line(`**LTV ÷ CAC** = ${cash(l.v)} ÷ ${cash(c.v)} = **${trimmed(r, 1)} to 1**`, r >= 3 ? 'Above the usual rule of thumb of 3 to 1, so there may be room to grow faster.' : r >= 1 ? 'You earn the money back, but it’s below the usual rule of thumb of 3 to 1.' : 'Below 1, so every new customer loses money.'); }],
  ['Customer lifetime value', /\bc?ltv\b|\bclv\b|lifetime value/i, raw => {
    const ns = told(raw), ch = pick(ns, /churn\w*(?: rate)?(?: of| is)?|leave|lose/, perc), y = pick(ns, /stay\w*|for|over/, time), m = pick(ns, /margin(?: of| is)?|contribution(?: margin)?(?: of| is)?/, perc), c = pick(ns, /contribution|profit|arpu|revenue|pays?|spends?|fee|earn/, money) || pick(ns, /./, money); if (!c || !(ch || y)) return null;
    const v = m ? c.v * m.v / 100 : c.v, mon = /month/i.test(raw), n = ch ? 100 / ch.v : (mon && y.w === 'years' ? y.v * 12 : y.v), u = ch ? (mon ? 'months' : 'periods') : mon ? 'months' : y.w;
    return line(m ? `Contribution: ${cash(c.v)} × ${pct(m.v)} = ${cash(v)}` : '', ch ? `They stay 1 ÷ ${pct(ch.v)} = ${trimmed(n, 1)} ${u} on average.` : `They stay ${trimmed(n, 1)} ${u}.`, `**Lifetime value** = ${cash(v)} × ${trimmed(n, 1)} = **${cash(v * n)}**`, m ? '' : 'I took your figure as profit per customer. If it’s revenue, multiply by the margin first.');
  }],
  ['Price elasticity of demand', /elastic/i, raw => {
    const ns = told(raw), p = pick(ns, /prices?(?: \w+){0,3}/, perc), q = pick(ns, /(?:volume|demand|quantity|sales|units)(?: \w+){0,3}/, perc), e = pick(ns, /elasticity(?: of| is)*/, plain); if (!p) return null;
    const dn = x => /fall|fell|drop|cut|lower|decreas|reduc|down|less|declin|-\s*$|−\s*$/.test(x.before.slice(-34)) || /^\s*(?:lower|less|cut|drop|decrease|reduction)/.test(x.after) ? -1 : 1, dp = p.v * dn(p) / 100;
    if (e) { const el = -Math.abs(e.v), dq = el * dp, r = (1 + dp) * (1 + dq) - 1; return line(`**Volume:** ${trimmed(el, 2).replace('-', '−')} × ${pct(dp * 100)} = ${pct(dq * 100)}`, `**Revenue:** ${trimmed(1 + dp, 3)} × ${trimmed(1 + dq, 3)} = ${trimmed((1 + dp) * (1 + dq), 3)}, so **${r >= 0 ? '+' : ''}${pct(r * 100)}**`, 'Then check the profit too, because the volume also changes the costs.'); }
    if (q) { const dq = q.v * (dn(q) === dn(p) && dp < 0 ? 1 : dn(q)) / 100, el = dq / dp, r = (1 + dp) * (1 + dq) - 1; return line(`**Elasticity** = ${pct(dq * 100)} ÷ ${pct(dp * 100)} = **${trimmed(el, 2).replace('-', '−')}**`, Math.abs(el) > 1 ? 'More than 1, without the sign: customers react strongly (elastic).' : 'Less than 1, without the sign: customers hardly react (inelastic).', `Revenue: ${trimmed(1 + dp, 3)} × ${trimmed(1 + dq, 3)} = ${trimmed((1 + dp) * (1 + dq), 3)}, so ${r >= 0 ? '+' : ''}${pct(r * 100)}.`); } return null;
  }],
  ['EMI', /\bemi\b|instal+ment/i, raw => { const ns = told(raw), r = pick(ns, /./, perc), n = pick(ns, /./, time), p = pick(ns, /./, money); if (!r || !n || !p) return null; const m = r.v / 1200, k = Math.round(inYears(n) * 12), e = p.v * m * (1 + m) ** k / ((1 + m) ** k - 1); return line(`Rate per month: ${pct(r.v)} ÷ 12 = ${pct(r.v / 12, 2)}. Months: ${k}.`, `**EMI ≈ ${cash(Math.round(e))} a month**`, `Paid back in all: ${cash(e * k)}, so ${cash(e * k - p.v)} of it is interest.`); }],
  ['Return on capital employed', /\broce\b|\broic\b|capital employed/i, raw => { const ns = told(raw), c = pick(ns, /capital(?: employed)?(?: of| is)?/, money), e = pick(ns, /ebit|operating profit|profit/, money); return c && e ? line(`**ROCE** = operating profit ÷ capital employed`, `= ${cash(e.v)} ÷ ${cash(c.v)} = **${pct(e.v / c.v * 100)}**`, 'Compare it with what the capital costs.') : null; }],
  ['Return on investment', /\broi\b|return on (?:my |the |our )?invest/i, raw => { const ns = told(raw), i = pick(ns, /invest\w*(?: of)?|costs?|spend\w*|spent|campaign/, money), g = pick(ns, /returns?|gains?|profits?|earns?|brings?(?: in| back)?|get|sold|worth|back/, money); if (!i || !g) return null; const net = /\bprofit|\bgain/i.test(g.before.slice(-26) + g.after.slice(0, 14)), n = net ? g.v : g.v - i.v; return line(net ? '' : `Gain: ${cash(g.v)} − ${cash(i.v)} = ${cash(n)}`, `**ROI** = ${cash(n)} ÷ ${cash(i.v)} = **${pct(n / i.v * 100)}**`, 'Say over how many years. The same figure in one year or in five is a very different story.'); }],
  ['Markup vs margin', /mark[- ]?up/i, raw => { const ns = told(raw), ps = ns.filter(perc), c = pick(ns, /costs?(?: of| is)?|buy\w*(?: at| for)?/, money), p = pick(ns, /prices?(?: of| is)?|sell\w*(?: at| for)?/, money); if (c && p) return line(`Profit per unit: ${cash(p.v)} − ${cash(c.v)} = ${cash(p.v - c.v)}`, `**Markup** = ${cash(p.v - c.v)} ÷ ${cash(c.v)} = **${pct((p.v / c.v - 1) * 100)}** of the cost`, `**Margin** = ${cash(p.v - c.v)} ÷ ${cash(p.v)} = **${pct((1 - c.v / p.v) * 100)}** of the price`); if (ps.length !== 1) return null; const k = ps[0].v / 100, by = re => Math.min(...[...raw.matchAll(re)].map(m => m.index >= ps[0].e ? m.index - ps[0].e : (ps[0].i - m.index - m[0].length) * 1.4)), toUp = /margin/i.test(raw) && by(/margin/gi) < by(/mark[- ]?up/gi); if (c) return line(`${cash(c.v)} × ${trimmed(1 + k, 3)} = **${cash(c.v * (1 + k))}**`, `As a margin on the price that’s ${pct(k / (1 + k) * 100)}.`); return toUp ? line(`**Markup** = margin ÷ (1 − margin) = ${trimmed(k, 3)} ÷ ${trimmed(1 - k, 3)} = **${pct(k / (1 - k) * 100)}**`, `Example: price 100, profit ${trimmed(k * 100, 1)}, cost ${trimmed(100 - k * 100, 1)}. The profit is ${pct(k / (1 - k) * 100)} of the cost.`) : line(`**Margin** = markup ÷ (1 + markup) = ${trimmed(k, 3)} ÷ ${trimmed(1 + k, 3)} = **${pct(k / (1 + k) * 100)}**`, `Example: cost 100, price ${trimmed(100 + k * 100, 1)}, profit ${trimmed(k * 100, 1)}. As a share of the price that’s ${pct(k / (1 + k) * 100)}.`); }],
  ['Weighted average', /blended|weighted|average|overall margin|mix/i, raw => { const all = told(raw), ns = all.filter(perc), ms = all.filter(x => !perc(x) && !time(x)); if (ns.length > 1 && ns.length === ms.length && Math.abs(ns.reduce((a, x) => a + x.v, 0) - 100) <= .5) return line(...ns.map((x, i) => `- ${pct(x.v)} × ${show(ms[i].v)} = ${show(x.v * ms[i].v / 100)}`), `**Weighted average: ${show(ns.reduce((a, x, i) => a + x.v * ms[i].v / 100, 0))}**`); if (ns.length < 4 || ns.length % 2) return null; let a = ns.filter((_, i) => i % 2 === 0), b = ns.filter((_, i) => i % 2); if (Math.abs(a.reduce((s, x) => s + x.v, 0) - 100) > .5) { if (Math.abs(b.reduce((s, x) => s + x.v, 0) - 100) > .5) return null; [a, b] = [b, a]; } const v = a.reduce((s, x, i) => s + x.v * b[i].v / 100, 0); return line(...a.map((x, i) => `- ${pct(x.v)} × ${pct(b[i].v)} = ${trimmed(x.v * b[i].v / 100, 2)}`), `**Weighted average: ${pct(v)}**`); }],
  ['Contribution margin', /contribution|\bmargins?\b/i, raw => { const ns = told(raw), v = pick(ns, /variable(?: costs?)?(?: per \w+)?|costs?(?: of| is)?|\bvc\b|makes? (?:it )?for|cogs/, money), p = pick(ns, /prices?(?: of| is)?|sells?(?: \w+)?(?: at| for)?|revenues?(?: of| is)?|sales(?: of)?|\bsp\b/, money), g = pick(ns, /profit(?: of| is)?/, money); if (p && v && p.v > 0) return line(`**Margin** = (${cash(p.v)} − ${cash(v.v)}) ÷ ${cash(p.v)} = **${pct((p.v - v.v) / p.v * 100)}**`, `In money: ${cash(p.v - v.v)}.`); if (p && g) return line(`**Margin** = ${cash(g.v)} ÷ ${cash(p.v)} = **${pct(g.v / p.v * 100)}**`); return null; }],
  ['Compounding', /compound|interest for|after \d+ years at|at \d+(?:\.\d+)? ?% for/i, raw => { const ns = told(raw), r = pick(ns, /./, perc), n = pick(ns, /./, time), p = pick(ns, /./, money); if (!r || !n || !p) return null; const y = inYears(n), v = p.v * (1 + r.v / 100) ** y; return line(`${cash(p.v)} × ${trimmed(1 + r.v / 100, 4)}^${trimmed(y, 1)} = **${cash(v)}**`, `That’s ${pct((v / p.v - 1) * 100)} more. Without compounding it would be ${pct(r.v * y)}.`); }],
  ['Profit', /\bprofits?\b/i, raw => { const ns = told(raw), f = pick(ns, /fixed(?: costs?)?|overheads?|rent/, money), v = pick(ns, /variable(?: costs?)?(?: per \w+)?|unit costs?|costs?(?: per \w+)/, money, /fixed/), p = pick(ns, /(?:selling )?prices?(?: per \w+)?|sells?(?: \w+)?(?: for| at)?/, money), q = pick(ns, /volume|units?|pieces?|quantity|customers?|sold|sells?/, plain); if (p && v && q) { const c = (p.v - v.v) * q.v; return line(`Contribution: (${cash(p.v)} − ${cash(v.v)}) × ${big(q.v)} = ${cash(c)}`, f ? `**Profit** = ${cash(c)} − ${cash(f.v)} = **${cash(c - f.v)}**` : `**Profit before fixed costs: ${cash(c)}**`); } ns.forEach(x => { x.used = false; }); const r = pick(ns, /revenues?(?: of| is)?|sales(?: of| are)?/, money), c = pick(ns, /costs?(?: of| are| is)?|expenses?/, money); return r && c && ns.length === 2 ? line(`**Profit** = ${cash(r.v)} − ${cash(c.v)} = **${cash(r.v - c.v)}**`, `The margin is ${pct((r.v - c.v) / r.v * 100)}.`) : null; }],
  ['Percentage change', /\bfrom\b.*\bto\b|(?:percent\w*|%) (?:change|increase|decrease|growth|rise|fall)|what (?:percent|%)|increas|decreas|grew|growth/i, raw => { const ns = told(raw), v = ns.filter(x => !perc(x) && !time(x)), y = ns.find(time); if (v.length !== 2 || ns.length !== (y ? 3 : 2)) return null; if (/what (?:percent\w*|%|share)(?: \w+)? is/i.test(raw) || /as (?:a )?(?:percent|%)|\bout of\b/i.test(raw)) { const [a, b] = /\bis\b.*\bof\b|out of/i.test(raw) ? [v[0], v[1]] : [v[0], v[1]]; return line(`${show(a.v)} ÷ ${show(b.v)} = **${pct(a.v / b.v * 100)}**`); } if (!/from|change|increas|decreas|grew|growth|rise|fell|drop/i.test(raw)) return null; const g = v[1].v / v[0].v - 1; return line(`**Change** = (${show(v[1].v)} − ${show(v[0].v)}) ÷ ${show(v[0].v)} = **${g >= 0 ? '+' : ''}${pct(g * 100)}**`, 'You divide by the old value.', y && inYears(y) >= 2 ? `Per year that’s ${pct(((1 + g) ** (1 / inYears(y)) - 1) * 100)}, because each year builds on the year before.` : g > 0 ? `Going back from ${show(v[1].v)} to ${show(v[0].v)} would be ${pct((v[0].v / v[1].v - 1) * 100)}.` : ''); }]
];
const UNITS = { lakh: 1e5, lac: 1e5, crore: 1e7, cr: 1e7, million: 1e6, mn: 1e6, billion: 1e9, bn: 1e9, trillion: 1e12, thousand: 1e3 };
function convert(raw) {
  const part = nums(raw).filter(x => !perc(x) && !time(x)), pq = part.length === 2 && raw.match(/(?:what|which)\s*(?:%|percent\w*)\s*(?:is\s|of\s)|as an?\s+(?:%|percent\w*)\s+of/i);
  if (pq) { const swapIt = /(?:%|percent\w*)\s*of\s*(?:₹|rs\.?|\$)?\s*[\d.,]+[^\d]*\bis\b/i.test(raw) && raw.search(/%|percent/i) < part[0].i, [a, b] = swapIt ? [part[1], part[0]] : part, T1 = x => raw.slice(x.i, x.e).trim(); if (b.v) return line(`${T1(a)} ÷ ${T1(b)} = **${pct(a.v / b.v * 100, 2)}**`, 'Part ÷ whole. The number after “of” is the whole.'); }
  const dec = raw.match(/^\s*(?:and |what is |convert )?(\d*\.\d+|\d+)\s*(?:in|as|to|into)\s*(?:an?\s*)?(?:percent\w*|%)/i); if (dec) return line(`${dec[1]} = **${pct(dec[1] * 100, 2)}**`, 'Move the point two places to the right.');
  const s = raw.toLowerCase(), u = '(lakhs?|lacs?|crores?|cr|millions?|mn|billions?|bn|trillions?|thousands?)', one = w => UNITS[w.replace(/s$/, '')] ?? UNITS[w];
  let m = s.match(new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?|\\ban?\\b|\\bone\\b)?\\s*${u}\\s*(usd|dollars?|\\$)?[^\\d]{0,24}?\\b(?:in|to|into|equals?|=|how many)\\b[^\\d]{0,14}?${u}`)), a, b, n, usd;
  if (m) { n = m[1] && /\d/.test(m[1]) ? parseFloat(m[1].replace(/,/g, '')) : 1; a = m[2]; b = m[4]; usd = !!m[3] || /\$|usd|dollar/.test(s); }
  else { m = s.match(new RegExp(`how many\\s+${u}\\s+(?:are |is |make |make up )?(?:there )?(?:in|per|=)?\\s*(\\d[\\d,]*(?:\\.\\d+)?|an?|one)?\\s*${u}`)); if (!m) return null; n = m[2] && /\d/.test(m[2]) ? parseFloat(m[2].replace(/,/g, '')) : 1; a = m[3]; b = m[1]; }
  if (one(a) === one(b) && !usd) return null; const inr = usd && /lakh|lac|crore|\bcr\b/.test(b), v = n * one(a) * (inr ? 85 : 1) / one(b), nm = w => w.replace(/s$/, '').replace(/^lac$/, 'lakh').replace(/^cr$/, 'crore').replace(/^mn$/, 'million').replace(/^bn$/, 'billion');
  return line(`${inr ? '$' : ''}${trimmed(n, 3)} ${nm(a)} = **${inr ? '₹' : ''}${grp(v, v < 10 ? 3 : 1)} ${nm(b)}**`, inr ? `At ₹85 to the dollar. Rates move, so use the one you’re given.` : one(a) > one(b) ? `Because 1 ${nm(a)} = ${grp(one(a) / one(b))} ${nm(b)}.` : `Because 1 ${nm(b)} = ${grp(one(b) / one(a))} ${nm(a)}.`);
}
function calc(raw) {
  if (/\b80\s*[/:-]\s*20\b|\b24\s*\/\s*7\b/.test(raw) && nums(raw).length < 3) return null; west = westish(raw); const c = convert(raw); if (c) return { t: c, k: 'Useful conversions' };
  const ns = nums(raw); if (ns.length < 1) return null;
  for (const [k, re, f] of CALC) if (re.test(raw)) { const t = f(raw); if (t) return { t, k }; }
  const by = told(raw); if (by.length === 2 && by.filter(perc).length === 1) {
    const p = by.find(perc), v = by.find(z => z !== p), up = /increas|rais|add|grow|grew|rise|rose|\bup\b|more than|plus|hike/i.test(raw), dn = /decreas|reduc|cut|lower|less than|drop|fall|fell|\boff\b|discount|minus|\bdown\b/i.test(raw);
    if (up !== dn && !time(v) && (/\bby\b|\boff\b|more than|less than|discount/i.test(raw)) && !/margin|elastic|churn/i.test(raw)) { const f = 1 + (up ? 1 : -1) * p.v / 100, m = v.k === 'm' ? cash : result; return { t: line(`${m(v.v)} × ${trimmed(f, 4)} = **${m(v.v * f)}**`, `${up ? 'Adding' : 'Taking off'} ${pct(p.v)} is the same as × ${trimmed(f, 4)}. The ${up ? 'plus' : 'minus'} alone is ${m(v.v * p.v / 100)}.`), k: 'Percentages' }; }
  }
  const x = sum(raw.replace(/=\s*\?*\s*$/, '')); if (!x || !x.steps) return null;
  const eq = nums(raw).find(n => !n.k && Math.abs(n.v - x.v) <= Math.abs(x.v) * .001), way = route(x), alt = both(x.v), sure = eq && /\b(?:is|equal|right|correct|=)/i.test(raw) && nums(raw).length > x.steps + 1;
  return { t: line(sure ? 'Yes, that’s right.' : '', `${x.s} = **${x.o === 'of' || x.v % 1 === 0 || Math.abs(x.v) >= 1 ? result(x.v) : result(x.v)}**`, alt ? `That’s ${alt}.` : '', x.o === '÷' && x.v > 0 && x.v < 1.5 && x.v !== 1 ? `As a percentage: **${pct(x.v * 100, 2)}**.` : '', way ? `In your head: ${way}` : ''), k: '', v: x.v };
}

/* ------------------------------ guesstimates ------------------------------ */
// People in crore; i India or a state, c a big city, r a rich country or city, m in between. The last two are answered in millions.
const PLACE = {};
for (const l of ['india 140 i', 'mumbai|bombay 2 c', 'delhi|new delhi|ncr 2.5 c', 'bengaluru|bangalore 1.2 c', 'kolkata|calcutta 1.4 c', 'chennai|madras 1 c', 'hyderabad 1 c', 'pune .7 c', 'ahmedabad .8 c', 'jaipur .4 c', 'lucknow .4 c', 'surat .7 c', 'kanpur .3 c', 'nagpur .3 c', 'indore .3 c', 'bhopal .25 c', 'patna .25 c', 'chandigarh .12 c', 'kochi|cochin .2 c', 'goa .15 c', 'gurgaon|gurugram .2 c', 'noida .1 c', 'maharashtra 12.5 i', 'uttar pradesh 24 i', 'bihar 13 i', 'west bengal 10 i', 'madhya pradesh 8.7 i', 'tamil nadu 7.7 i', 'rajasthan 8 i', 'karnataka 6.8 i', 'gujarat 7.2 i', 'andhra pradesh 5.3 i', 'telangana 3.8 i', 'kerala 3.5 i', 'punjab 3.1 i', 'haryana 3 i', 'odisha 4.6 i', 'assam 3.5 i', 'usa|us|america|united states|states 34 r', 'uk|united kingdom|britain|england 6.9 r', 'germany 8.4 r', 'france 6.8 r', 'japan 12.4 r', 'canada 4.1 r', 'australia 2.7 r', 'uae|emirates 1.1 r', 'singapore .6 r', 'dubai .38 r', 'london .9 r', 'new york|nyc .85 r', 'chicago .27 r', 'san francisco .08 r', 'los angeles .38 r', 'toronto .3 r', 'paris .21 r', 'tokyo 1.4 r', 'europe 45 r', 'china 141 m', 'brazil 21 m', 'world|globe|globally|worldwide 820 m']) { const m = l.match(/^(.*) (\S+) ([icrm])$/); for (const n of m[1].split('|')) PLACE[n] = { n: m[1].split('|')[0], p: +m[2] * 1e7, k: m[3] }; }
const title = s => ({ usa: 'the USA', uk: 'the UK', uae: 'the UAE', world: 'the world', europe: 'the European Union' })[s] || s.replace(/\b[a-z]/g, c => c.toUpperCase());
let ITEMS = [], ITEM = new Map();
// 6/25/65 is a figure for India, for a big city and for a rich country; 6/65 for India and for a rich country; in between it’s halfway.
const at = (s, k) => { const v = s.split('/').map(Number), a = v[0], z = v.at(-1); return k === 'r' ? z : k === 'c' && v.length === 3 ? v[1] : k === 'm' ? +((a + z) / 2).toPrecision(2) : a; };
function makeItems() {
  ITEMS = []; ITEM = new Map();
  for (const l of (window.CK_ITEMS || '').trim().split('\n')) {
    const [names, k, share, n, y, price, who, why] = l.split(';'); if (!why) continue;
    const it = { name: names.split('|')[0], k, share, n, y, price, who, why }; ITEMS.push(it);
    for (const x of names.split('|')) ITEM.set(cut(x).join(' '), it);
  }
}
const GUESSY = /\bguess ?t?imat|\bestimat|\bhow (?:many|much)\b|\bmarket siz|\bnumber of\b|\bannual (?:sales|demand|consumption)|\bmarket for\b/i;
function place(ws) { const all = ' ' + ws.join(' ') + ' '; for (let i = 0; i < ws.length; i++) for (const n of [2, 1]) { const s = ws.slice(i, i + n).join(' '); if (ws.length >= i + n && Object.hasOwn(PLACE, s) && !(/^(?:us|states)$/.test(s) && !/ (?:in|the|across) (?:the )?(?:us|states) /.test(all))) return PLACE[s]; } return null; }
// The thing in the question. What is asked for comes first: “cups of tea in Delhi offices”.
function item(ws) { for (let n = Math.min(4, ws.length); n; n--) for (let i = 0; i + n <= ws.length; i++) { const it = ITEM.get(ws.slice(i, i + n).join(' ')); if (it) return it; } return null; }
const five = v => v >= 97 ? v : v >= 20 ? Math.round(v / 5) * 5 : v >= 3 ? Math.round(v) : +v.toFixed(1);
const priceAt = (it, pl) => { const p = it.price.split('/').map(Number); return pl.k === 'r' || pl.k === 'm' ? (p[1] ?? p[0] / 25) : p[0]; };
const guessState = (it, pl, o = {}) => { const up = it.k === 'u' || it.k === 'k'; return { it, pl, share: at(it.share, pl.k), n: up ? 1 : at(it.n, pl.k), y: at(up ? it.n : it.y, pl.k), price: priceAt(it, pl), per: '', val: false, ...o }; };
const rnd = v => { const p = 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - 1); return Math.round(v / p) * p; };
const often = (y, u) => u === 'k' ? (y >= 1 ? `${trimmed(y, 1)} a month` : `${trimmed(y * 12, 0)} a year`) : y >= 1 ? `${trimmed(y, 1)} a week` : y >= .24 ? `${trimmed(y * 4.33, 0)} a month` : `${trimmed(y * 52, 0)} a year`;
// per: '' a year, day, month, or use: how many there are, who: how many people have or use it
function guess(g) {
  const { it, pl, share, n, y } = g, old = west; west = pl.k === 'r' || pl.k === 'm';
  const P = pl.p, size = pl.k === 'r' ? 2.5 : pl.k === 'm' ? 3.5 : pl.k === 'c' ? 4 : 4.5, H = rnd(P / size), home = it.k === 'h' || it.k === 'k', L = [], where = title(pl.n), who = home ? 'households' : 'people', base = (home ? H : P) * share / 100, name = it.name;
  L.push(home ? `Households in ${where}: ${big(P)} people ÷ ${size} = ${big(H)}` : `People in ${where}: ${big(P)}`);
  let way, v, res, check, moves;
  if (it.k === 'o') {
    const visits = base * y, cap = n * 300; v = visits / cap; way = 'Work that has to be done ÷ work one can do.';
    L.push(`Share who ${it.who}: ${pct(share)}, about ${trimmed(y, 1)} times a year. That’s ${big(visits)} visits`, `One ${it.why} handles about ${grp(n)} a day, so ${big(cap)} in 300 days`, `${big(visits)} ÷ ${big(cap)} = ${big(rnd(v))}`);
    res = `**About ${big(rnd(v))} ${name}.**`; check = `that’s one for every ${big(rnd(P / v))} people.`; moves = `how many one of them can handle. At half of it, you need twice as many`;
  } else if (g.per === 'who') {
    v = base; way = `Only the share matters here: ${who} × share who ${it.who}.`; L.push(`Share who ${it.who}: ${pct(share)}`); res = `**About ${big(rnd(v))} ${who}.**`; check = `that’s ${share >= 50 ? `${Math.round(share / 10)} in 10` : `one in ${Math.round(100 / share)}`}. Think of ten you know: does it fit?`; moves = 'the share. Split it into city and village, or by income, if they want more detail';
  } else if (it.k === 'p' || it.k === 'h') {
    const use = base * n, fresh = it.k === 'h' && share < 50 && g.per !== 'use' ? use * .05 : 0; v = use / y + fresh;
    L.push(`Share who ${it.who}: ${pct(share)}${n !== 1 ? `, about ${trimmed(n, 1)} each` : ''}. That’s ${big(use)} in use`);
    if (g.per === 'use') { way = `Count what’s in use: ${who} × share who have one${n !== 1 ? ' × how many each' : ''}.`; v = use; res = `**About ${big(rnd(v))} ${name} in use.**`; moves = 'the share. Split it into city and village, or by income, if they want more detail'; }
    else {
      way = `They last for a while, so most buyers replace an old one: ${who} × share × how many each ÷ years one lasts${fresh ? ' + first-time buyers' : ''}.`;
      L.push(`One lasts about ${y < 1 ? `${trimmed(y * 12, 0)} months` : `${trimmed(y, 1)} year${y === 1 ? '' : 's'}`} (${it.why}): ${big(use / y)} a year`); if (fresh) L.push(`First-time buyers, about 5% of those in use: ${big(fresh)}`);
      moves = `how long one lasts. At ${y < 1 ? `${trimmed(y * 18, 0)} months` : `${trimmed(y * 1.5, 1)} years`}, it’s only ${big(use / y / 1.5 + fresh)} a year`;
    }
  } else { const yr = it.k === 'k' ? 12 : 52; v = base * y * yr; way = `They’re used up, so: ${who} × share who use them × how often.`; L.push(`Share who ${it.who}: ${pct(share)}, so ${big(base)}`, `Each about ${often(y, it.k)} (${it.why}): ${big(v)} a year`); moves = 'how often. Half as often means half the answer'; }
  if (!res) {
    const t = g.per === 'day' ? 365 : g.per === 'month' ? 12 : 1, out = v / t, u = t === 1 ? 'a year' : 'a ' + g.per, val = g.price ? out * g.price : 0; if (t > 1) L.push(`÷ ${t} = ${big(out)} ${u}`);
    res = g.val && val ? `**About ${cash(rnd(val))} ${u}**, at ${cash(g.price)} each.` : `**About ${big(rnd(out))} ${name} ${u}.**${val ? ` At ${cash(g.price)} each, that’s ${cash(rnd(val))}.` : ''}`;
  }
  check ||= home ? `that’s ${trimmed(v / H, v / H < 1 ? 2 : 1)} per household${g.per === 'use' ? '' : ' and year'}.` : v / P >= .67 ? `that’s ${trimmed(v / P, v / P < 10 ? 1 : 0)} per person${g.per === 'use' ? '' : ' and year'}.` : `that’s one${g.per === 'use' ? '' : ' a year'} for every ${trimmed(P / v, 0)} people.`;
  const s2 = share >= 60 ? five(share - 20) : share >= 3 ? five(share * 1.5) : +(share * 2).toPrecision(2);
  const t = line(way, ...L.map((x, i) => `${i + 1}. ${x}`), res, `**Check:** ${check}`, `**What moves it most:** ${moves}.`, `The assumptions are mine. Give me yours, for example “take ${s2}%”${(it.k === 'p' || it.k === 'h') && !g.per.match(/use|who/) && y >= 1 ? ` or “it lasts ${Math.max(2, Math.round(y * 1.5))} years”` : ''}, and I’ll redo it.`);
  west = old; return t;
}
const guessCode = g => ['G', g.it.name, g.pl.n, g.share, g.n, g.y, g.price, g.per, g.val ? 1 : ''].join('~');
const guessBack = s => { const [, m, p, share, n, y, price, per, val] = s.split('~'), it = ITEMS.find(x => x.name === m); return it && Object.hasOwn(PLACE, p) ? { it, pl: PLACE[p], share: +share, n: +n, y: +y, price: +price, per, val: !!val } : null; };
const guessSay = (g, start) => say(line(start, guess(g)), { k: 'Guesstimate', z: guessCode(g), les: 'g-method', c: [...(g.it.k === 'o' || /use|who/.test(g.per) ? [] : [g.per === 'day' ? 'Per year' : 'Per day', g.price && !g.val ? 'In money' : 'In units']), 'How do I say this out loud?', g.pl.n === 'delhi' ? 'And in Mumbai?' : 'And in Delhi?'] });
// What the numbers are for: sold in a year, in a day, in use, or people.
function wanted(q, k) {
  const sold = / (?:sold|sell\w*|sale\w*|buy|bought|purchase\w*|market|demand\w*|produced|manufactured|consum\w*|eaten|drunk|spen[dt]\w*|ordered|taken|per (?:day|month|year)|(?:a|every|each|one) (?:day|year|month|saturday|sunday)|annual\w*|daily|yearly|monthly) /.test(q);
  if (/ how many (?:people|indians|persons|men|women|users|households|families|homes|students|adults) /.test(q) && !sold) return { per: 'who' }; if (/ (?:users|owners|smokers|drinkers|wearers) /.test(q)) return { per: 'who' };
  if ((k === 'p' || k === 'h') && !sold && / (?:are there|there are|exist|in use|own|owned|have|has|running|on (?:the )?roads?|total number|number of) /.test(q)) return { per: 'use' };
  return { per: / (?:(?:a|per|each|in one|every|on a) (?:day|saturday|sunday)|daily) /.test(q) ? 'day' : / (?:(?:a|per|each|every) month|monthly) /.test(q) ? 'month' : '', val: / (?:value|revenue|worth|rupees|money|spen[dt]\w*|market (?:size|for)|size of|how much (?!milk|rice|oil|bread|water|sugar|salt|flour|petrol|chicken|tea|coffee|fuel|data|gold|juice|beer|wine)) /.test(q) };
}
// “take 50% instead”, “it lasts 3 years”, “and in Delhi?”, “per day”, “in money”
function change(g, raw, q) {
  const ns = nums(raw), pl = place(words(raw)), o = { ...g }; let hit = false; const { it } = g, uses = it.k === 'u' || it.k === 'k';
  if (pl && pl !== g.pl) { Object.assign(o, guessState(it, pl, { per: g.per, val: g.val })); hit = true; }
  const p = ns.find(perc), y = ns.find(time), r = ns.find(x => x.k === 'm'), f = ns.find(x => !x.k && !x.s);
  if (p && p.v > 0 && p.v <= 100) { o.share = p.v; hit = true; }
  const part = !p && / (?:people|households|families|of them|have|has|own|use|share|everyone|everybody|nobody|only|take|say|indians|adults) /.test(q) && !/ (?:why|half as|twice) /.test(q) ? [[/ (?:two thirds|2 3rds) /, 67], [/ (?:three quarters|three fourths) /, 75], [/ (?:a|one) third /, 33], [/ (?:a|one) (?:quarter|fourth) /, 25], [/ half /, 50], [/ (?:everyone|everybody) /, 100], [/ one in (?:ten|10) /, 10], [/ one in (?:five|5) /, 20], [/ one in (?:four|4) /, 25], [/ one in (?:three|3) /, 33], [/ one in (?:two|2) /, 50]].find(([re]) => re.test(q)) : null; if (part) return { ...o, share: part[1] };
  if (y && !uses && it.k !== 'o' && y.v > 0) { o.y = +inYears(y).toFixed(3); hit = true; }
  const each = !r && g.price && f && / (?:rupees|rs|price|cost|costs|each|dollars) /.test(q) && !/ (?:have|own|use|times) /.test(q) ? f : r; if (each && g.price) { o.price = each.v; o.val = true; return o; }
  if (f && f.v > 0 && !y && !p) { if (uses) { const mon = / month/.test(q), wk = / week/.test(q), day = / day/.test(q), v = f.v * (day ? 7 : mon ? 12 / 52 : 1); if (day || mon || wk || / times /.test(q)) { o.y = +(it.k === 'k' ? (mon ? f.v : v * 52 / 12) : v).toFixed(3); hit = true; } } else if (/ (?:each|per (?:person|household|head|day)|a day) /.test(q)) { o.n = f.v; hit = true; } }
  if (hit && (p || y || r || f)) return o;
  if (it.k !== 'o') { if (/ (?:(?:per|a|each|in one) day|daily) /.test(q)) { o.per = 'day'; hit = true; } else if (/ (?:(?:per|a) month|monthly) /.test(q)) { o.per = 'month'; hit = true; } else if (/ (?:(?:per|a) year|yearly|annual\w*) /.test(q)) { o.per = ''; hit = true; } }
  if (/ in (?:rupees|money|value|rs|dollars) | market value | revenue /.test(q) && g.price) { o.val = true; if (/use|who/.test(o.per)) o.per = ''; hit = true; } else if (/ in (?:units|pieces|numbers) /.test(q)) { o.val = false; hit = true; }
  return hit ? o : null;
}
// “why 3 years?”, “is that realistic?”, “how did you get that?”
const SPEND = { barbers: 150, dentists: 1200, doctors: 500, pharmacies: 250, restaurants: 350, 'petrol pumps': 450, 'kirana stores': 120, taxis: 250, 'auto rickshaws': 90, 'city buses': 15, plumbers: 500, veterinarians: 800, cinemas: 300, 'yoga teachers': 150 };
function guessTalk(g, q) {
  const { it, pl } = g, up = it.k === 'u' || it.k === 'k', where = title(pl.n), again = { k: 'Guesstimate', z: guessCode(g), les: 'g-method', c: ['Assumptions', 'Sanity check', pl.n === 'delhi' ? 'And in Mumbai?' : 'And in Delhi?'] };
  if (it.k === 'o' && / hour | an hour | hourly /.test(q)) return say(line(`One ${it.why} handles about ${grp(g.n)} a day in my estimate.`, `Open 14 hours: ${grp(g.n)} ÷ 14 ≈ ${trimmed(g.n / 14, 0)} an hour on average.`, 'At the busiest times it can be two or three times that, and in between much less. Say which of the two you mean.'), again);
  if (/ (?:realistic|plausible|possible|true|right|correct|sense|sure|accurate|reasonable|believe|check|too (?:high|low|much|many|big|small)) /.test(q)) {
    const home = it.k === 'h' || it.k === 'k';
    return say(line(`Test it from the other side. That works for every estimate:`, it.k === 'o' ? `- Think of your own neighbourhood: how many of them do you know, and for how many people?` : `- Per ${home ? 'household' : 'person'}: does the figure fit you, your family and your neighbours?`, it.k === 'o' ? '- Is one of them really that busy on a normal day?' : `- From the shops: ${g.per === 'day' ? 'how' : 'divide the figure by 365. How'} many shops in ${where} would have to sell how many a day?`, '- The assumption that moves it most: what if it’s half, or double? If the answer stays in the same region, you can trust it', 'If something feels off, give me your number and I’ll redo it.'), again);
  }
  if (/ (?:why|where|how come|how did|how do|explain|reason|because|assum\w+) /.test(q)) {
    const why = / so (?:many|much|few|little|high|low) /.test(q) ? [] : [/ (?:years?|months?|long|last|lasts|life|replace\w*) /.test(q) && !up && it.k !== 'o' && `**${trimmed(g.y, 1)} years:** that’s how long one lasts on average (${it.why}). Take the age of the one you have, and double it: that’s about its whole life.`, / (?:share|percent|people|half|who) /.test(q) && `**${pct(g.share)}:** think of ten people you know here, and how many of them ${it.who}. Then correct it, because your friends aren’t the whole country.`, / (?:often|week|times|visits?|much|many) /.test(q) && (up || it.k === 'o') && `**How often:** ${up ? often(g.y, it.k) + (it.k === 'k' ? ' per household' : ' per person') : `about ${trimmed(g.y, 1)} times a year`}. Start from your own week and make it smaller, because many people do it less than you.`, / (?:price|rupees|cost|money) /.test(q) && g.price && `**${cash(g.price)}:** a normal one, not the cheapest and not the best.`].filter(Boolean);
    return say(line(...(why.length ? why : [`I went ${it.k === 'o' ? 'from the work that has to be done to the number who can do it' : it.k === 'h' || it.k === 'k' ? 'from the households down, because a household shares it' : 'from the people down, because everyone has their own'}:`, `- **${pct(g.share)}** ${it.who}: from ten people I’d ask, this many`, it.k === 'o' ? `- **${grp(g.n)} a day:** what one ${it.why} can handle` : up ? `- **How often:** ${often(g.y, it.k)}, ${it.why}` : `- **${trimmed(g.y, 1)} years:** how long one lasts (${it.why})`]), 'These are assumptions, not facts. In an interview, say each one with its reason, and ask: “Does that sound fair?” They’ll tell you if they have a better figure.'), again);
  }
  return null;
}
// The takings of one shop, pump or salon: what its places and hours allow.
function oneShop(name, it, pl, n = it && at(it.n, pl.k), m = it && SPEND[it.name]) {
  const west1 = pl.k === 'r' || pl.k === 'm';
  return say(line(`**For one ${name}, come from the supply side.** Its places and its hours set the limit:`, '1. Places where customers are served at the same time: tables, chairs, counters', '2. × customers per place and hour', '3. × hours open', '4. × how full it is: nearly full at the busy times, a quarter in between', '5. × what one customer spends', n && m && !west1 ? `**With my numbers:** about ${grp(n)} customers a day × ${cash(m)} = **about ${cash(rnd(n * m))} a day**, or ${cash(rnd(n * m * 30))} a month.` : '', '**Check:** would that pay the rent and the staff, with a normal profit left?', 'Give me your own numbers, for example “10 tables × 8 guests × 300 rupees”, and I’ll do the sum.'), { k: 'Capacity approach', s: 'dh', z: it && n && m && !west1 ? `S~${it.name}~${pl.n}~${n}~${m}` : '', les: 'g-approach', c: ['Capacity approach', 'Sanity check', ...(it ? [`How many ${it.name} are there in Mumbai?`] : [])] });
}
function shopAgain(st, q, raw) {
  const [, name, where, n, m] = st.z.split('~'), it = ITEMS.find(x => x.name === name), pl = PLACE[where]; if (!it || !pl) return null; const o = { k: 'Capacity approach', z: st.z, les: 'g-approach', c: ['Capacity approach', 'Sanity check'] };
  if (/ (?:hour|hourly) /.test(q)) return say(line(`About ${grp(+n)} customers a day. Open 14 hours: ${grp(+n)} ÷ 14 ≈ **${trimmed(n / 14, 0)} an hour** on average.`, 'At the busiest times it can be two or three times that. Does the place have room for so many at once? That’s your check.'), o);
  if (/ (?:month|monthly|year|yearly|annual\w*) /.test(q)) { const y = / (?:year|yearly|annual\w*) /.test(q), v = n * m * (y ? 360 : 30); return say(line(`${cash(n * m)} a day × ${y ? 360 : 30} days = **about ${cash(rnd(v))} a ${y ? 'year' : 'month'}**.`, 'Take off the days it’s closed.'), o); }
  const x = nums(raw).filter(y => !perc(y) && !time(y)); if (x.length === 1 && x[0].v > 0) { const cashy = x[0].k === 'm' || / (?:rupees|rs|spend\w*|spent|bill|each|price|pays?) /.test(q); return oneShop(it.why === 'shop' ? it.name.replace(/s$/, '') : it.why, it, pl, cashy ? +n : x[0].v, cashy ? x[0].v : +m); }
  return null;
}
// How many of these fit in there? Width in cm and the space one takes with the gaps; length, width and height in metres, and the free part.
const BALLS = { 'golf balls': [4.3, 65], 'tennis balls': [6.7, 250], 'table tennis balls': [4, 52], 'cricket balls': [7.2, 305], footballs: [22, 8700], basketballs: [24, 11300], marbles: [1.6, 3.4], oranges: [7.5, 345] };
const ROOMS = { 'a bus': [12, 2.5, 2.2, .75, 'a quarter for seats'], 'a car': [2.5, 1.4, 1.2, .65, 'a third for seats and the dashboard'], 'a plane': [28, 3.7, 2.2, .65, 'a third for the round shape and the seats'], 'a room': [4, 4, 3, .9, 'a tenth for furniture'], 'a classroom': [9, 7, 3, .9, 'a tenth for desks'], 'a lift': [1.6, 1.4, 2.2, 1, ''], 'a truck': [6, 2.4, 2.4, 1, ''], 'a container': [12, 2.35, 2.4, 1, ''], 'a train coach': [22, 3, 2.2, .75, 'a quarter for seats'], 'a swimming pool': [25, 12, 1.5, 1, ''], 'an auto-rickshaw': [1.6, 1.2, 1.4, .65, 'a third for seats and the driver'] };
const BALL = [[/ golf ?balls? /, 'golf balls'], [/ (?:ping ?pong|table tennis|tt) balls? /, 'table tennis balls'], [/ tennis ?balls? /, 'tennis balls'], [/ cricket balls? /, 'cricket balls'], [/ (?:foot ?balls?|soccer balls?) /, 'footballs'], [/ basket ?balls? /, 'basketballs'], [/ marbles? /, 'marbles'], [/ oranges? /, 'oranges']], ROOM = [[/ (?:school |city )?bus(?:es)? /, 'a bus'], [/ (?:aero|air)?planes? | aircraft | jet | boeing | airbus /, 'a plane'], [/ (?:auto|rickshaw|auto rickshaw|tuk tuk) /, 'an auto-rickshaw'], [/ classroom /, 'a classroom'], [/ (?:room|bedroom|office) /, 'a room'], [/ (?:lift|elevator) /, 'a lift'], [/ (?:truck|lorry) /, 'a truck'], [/ container /, 'a container'], [/ (?:train|metro|coach|compartment) /, 'a train coach'], [/ (?:swimming )?pool /, 'a swimming pool'], [/ (?:car|taxi|suv) /, 'a car']];
function fitIn(q, st) {
  const [, b0, r0] = st.z.startsWith('F~') ? st.z.split('~') : [], b1 = BALL.find(([re]) => re.test(q))?.[1], r1 = ROOM.find(([re]) => re.test(q))?.[1], b = b1 || b0 || (r1 && / balls? /.test(q) ? 'tennis balls' : ''), r = r1 || r0; if (!b || !r || !BALLS[b] || !ROOMS[r] || (!b1 && !r1)) return null;
  const [w, sp] = BALLS[b], [x, y, z, free, why] = ROOMS[r], v = x * y * z, f = v * free, n = f * 1e6 / sp, one = b.replace(/s$/, ''), Up = t => t[0].toUpperCase() + t.slice(1), cm = u => u >= 10 ? grp(Math.round(u)) : trimmed(u, 1);
  return say(line(`Free space ÷ space per ${one}.`, `1. ${Up(r)} inside: ${x} × ${y} × ${z} metres = ${cm(v)} cubic metres`, why ? `2. Minus ${why}: ${cm(f)} cubic metres` : '2. Nothing in the way, so all of it is free', `3. ${/^[aeiou]/.test(one) ? 'An' : 'A'} ${one} is ${w} cm wide. With the gaps it takes about ${grp(sp, sp < 10 ? 1 : 0)} cubic centimetres`, `4. ${cm(f)} × 10 lakh ÷ ${grp(sp, sp < 10 ? 1 : 0)} = ${big(rnd(n))}`, `**About ${big(rnd(n))} ${b}.**`, `**Check:** one cubic metre holds about ${grp(rnd(1e6 / sp))} of them.`, '**What moves it most:** how much of the space is really free. Say it as an assumption.'), { k: 'Guesstimate: balls in a bus', z: `F~${b}~${r}`, les: 'g-patterns', c: [r === 'a plane' ? 'And in a car?' : 'And in a plane?', b === 'golf balls' ? 'And tennis balls?' : 'And golf balls?', 'Rounding', 'Sanity check'] });
}
// The guesstimate drills on this site have their own worked solutions. The student who is still on one gets only the way.
function drill(ws) {
  const c = [...new Set(ws.filter(w => !STOP.has(w)))]; if (c.length < 2) return null;
  return (window.GUESS || []).find(d => { const a = new Set(cut(d.q).filter(w => !STOP.has(w))), same = c.filter(w => a.has(w)).length; return same >= 2 && same / a.size >= .6 && same / c.length >= .75 && place(words(d.q)) === place(ws); });
}
function drillText(d) {
  let v = 1; for (const [, op, n, u] of d.f) { const x = n * (u === '%' ? .01 : 1); v = op === '÷' ? v / x : v * x; }
  return line(`${d.way}. ${d.ask}`, ...d.f.map(([l, op, n, u, why], i) => `${i + 1}. ${l}: ${i || op === '÷' ? op + ' ' : ''}${/^₹/.test(u) ? '₹' + grp(n) + u.slice(1) : `${grp(n, 2)}${u === '%' ? '%' : ' ' + u}`}. ${why}`), `**About ${/^₹/.test(d.u) ? '₹' + grp(rnd(v * d.k), 1) + d.u.slice(1) : grp(rnd(v * d.k), 1) + ' ' + d.u}.**`, `**Check:** ${d.check}`, `**What moves it most:** ${d.moves}`);
}

/* ---- going on with a sum: “and 12% of that”, “what if the price is 90?”, “payback?” ---- */
const keep = t => { const s = String(t).replace(/[|~\n]+/g, ' ').trim(); return s.length <= 200 ? 'Q~' + s : ''; };
const boldNumber = t => { const b = [...t.matchAll(/\*\*([^*]*\d[^*]*)\*\*/g)].at(-1), x = b && nums(b[1])[0]; return x ? (/−\s*₹?\s*$/.test(b[1].slice(0, x.i)) ? -1 : 1) * x.v : null; };
const KEYS = [/(?:target |want\w* )(?:\w+ ){0,2}profit/, /fixed(?: costs?)?|rent|salar\w+|overheads?/, /variable(?: costs?)?|unit costs?/, /discount rate|interest|wacc|rate|discount/, /churn\w*|leave|lose/, /invest\w*|capex|outlay/, /cash ?flows?|brings?|earns?|inflows?|sav\w+|profits?/, /margins?|contribution/, /(?:selling )?prices?|sells?|fare|ticket|charg\w+/, /costs?/, /grow\w*/, /volumes?|units?|customers|pieces|quantity/, /revenues?|sales/, /years?|months?|stay\w*/];
// The number of the old question that a new one replaces.
function swap(old, y, raw) {
  const kind = perc(y) ? perc : time(y) ? time : x => !perc(x) && !time(x), b = y.before, a = y.after.slice(0, 24); let key = null, at = -1;
  for (const k of KEYS) { const m = [...b.matchAll(new RegExp(`\\b(?:${k.source})\\b`, 'g'))].at(-1); if (m && m.index + m[0].length > at) { at = m.index + m[0].length; key = k; } }
  if (!key) key = KEYS.find(k => new RegExp(`\\b(?:${k.source})\\b`).test(a));
  const olds = told(old), by = perc(y) && key && /\b(?:by|up|down|\+|higher|lower|more|less)\b/.test(b + a) && !olds.some(x => perc(x) && pick([{ ...x }], key, perc)) ? pick(olds, key, money) : null;
  if (by) { const dn = /\b(?:down|fall|fell|falls|drops?|cut|lower|less|decreas\w*|reduc\w*|cheaper)\b/.test(b + a); return old.slice(0, by.i) + String(+(by.v * (1 + (dn ? -1 : 1) * y.v / 100)).toFixed(4)) + old.slice(by.e); }
  const same = olds.filter(kind), hit = (key && pick(olds, key, kind)) || (same.length === 1 && !key ? same[0] : null); if (!hit) return null;
  const scale = !y.s && hit.s > 1 && y.v < 1e5 && !perc(y) && !time(y) ? y.v * hit.s : null;   // “and if it costs 6?” after 5 crore
  return old.slice(0, hit.i) + (hit.i && /\w$/.test(old.slice(0, hit.i)) ? ' ' : '') + (scale ? String(scale) : raw.slice(y.i, y.e)) + old.slice(hit.e);
}
const NAMED = n => CALC.find(c => c[0] === n);
const WHATIF = { 'Break-even point': 'What if the price falls by 10%?', Profit: 'What if the price falls by 10%?', 'Contribution margin': 'What if the price falls by 10%?', 'Net present value': 'What if the rate is 14%?', 'Payback period': 'What if it costs 20% more?', 'Internal rate of return': 'What if it costs 20% more?', CAGR: 'How much will it be in 5 years?' }, whatIf = k => WHATIF[k] ? [WHATIF[k]] : [];
function onSum(st, raw, q, n) {
  const off = st.z.startsWith('Q~^'), old = st.z.slice(2).replace(/^\^+/, ''), was = calc(old) || (/^−?-?\d+(?:\.\d+)?$/.test(old) ? { t: `**${show(+old)}**`, k: '', v: +old } : null); if (!was) return null; const v = was.v ?? boldNumber(was.t), ns = told(raw), done = (t, z, k) => say(t, { k: k ?? was.k, s: 'e', z: keep(z), c: [...whatIf(k ?? was.k), ...(topic(k ?? was.k) ? [k ?? was.k] : ['Case maths']), 'Test me on this'] });
  // the same figures, another measure
  if (!ns.length) {
    if (/ (?:worth it|good (?:idea|deal|investment)|attractive|should (?:i|we|they)|do it|make sense) /.test(q)) for (const k of ['Net present value', 'Payback period', 'Return on investment']) { const t = NAMED(k)[2](old); if (t) return done(line(t, k === 'Payback period' ? 'It’s worth it if it lasts clearly longer than that.' : ''), old, k); }
    if (!/ (?:what (?:is|are|does)|mean\w*|define|definition|formula|example|test|quiz) /.test(q)) for (const [k, re, f] of CALC) if (re.test(raw) && (k === was.k || k !== 'Percentage change')) { const t = k === was.k ? was.t : f(old); if (t) return done(t, old, k); }
    if (/ (?:how|why|steps?|explain|simpl\w+|slowly|understand|where|show) /.test(q) && !/ (?:how (?:much|many)) /.test(q) && n < 4 && !off) { const t = topic(was.k), x = sum(old); return done(line(t ? PART.f(t) || t.def[0] : x?.steps ? `Step by step, from left to right, with × and ÷ before + and −:` : '', t ? `**With your numbers:**` : '', was.t, t?.u.length ? PART.u(t) : ''), old); }
  }
  if (v == null || !isFinite(v)) return null;
  const val = String(+v.toFixed(6)), money = /₹|\$/.test([...was.t.matchAll(/\*\*([^*]*\d[^*]*)\*\*/g)].at(-1)?.[1] || ''), f = money ? cash : show, next = (t, x, z) => say(t, { k: z ? was.k : '', s: 'e', z: keep(z || String(+x.toFixed(6))), c: z ? ['And in 10 years?', was.k, 'Test me on this'] : ['Case maths', 'Test me'] });
  // how it goes on from here
  const y = ns.find(time); if (y && ns.length === 1 && / (?:in|after|for|next) /.test(q) && /^(?:CAGR|Percentage change|Compounding)$/.test(was.k)) {
    const o = told(old), ab = o.filter(x => !perc(x) && !time(x)), t0 = o.find(time), r = was.k === 'Compounding' ? o.find(perc)?.v / 100 : ab.length > 1 && t0 ? (ab[1].v / ab[0].v) ** (1 / inYears(t0)) - 1 : null, from = was.k === 'Compounding' ? ab[0]?.v : ab[1]?.v;
    if (r != null && from) { const to = from * (1 + r) ** inYears(y); return next(line(`If it goes on like this, at ${pct(r * 100)} a year:`, `${show(from)} × ${trimmed(1 + r, 4)}^${trimmed(inYears(y), 1)} = **${show(to)}**`, 'Few things grow like that for long, so say it’s a simple projection.'), to, old); }
  }
  const unit = q.match(/ in (?:terms of )?(lakhs?|lacs?|crores?|millions?|billions?|thousands?) /); if (unit && !ns.length) { const u = unit[1].replace(/s$/, ''), x = v / UNITS[u]; return done(`${f(v)} = **${money ? (west ? '$' : '₹') : ''}${grp(x, Math.abs(x) < 10 ? 3 : 1)} ${u}**`, old); }
  const per = q.match(/ (?:per|a|each|every) (month|day|week|hour|quarter) | (monthly|daily|weekly) /); if (per && !ns.length && n < 4 && !/\b(?:per|a|each) (?:month|day|week)\b/i.test(old)) { const u = per[1] || { monthly: 'month', daily: 'day', weekly: 'week' }[per[2]], d = { month: 12, day: 365, week: 52, hour: 8760, quarter: 4 }[u]; return next(line(`If that’s for a year: ${f(v)} ÷ ${grp(d)} = **${f(v / d)} a ${u}**`), v / d); }
  const w = q.match(/ (double|twice|triple|half|a third|a quarter|halve|a tenth) (?:of |it |that )?/), bare = !ns.length || (ns.length === 1 && /^\W*(?:an?|one)?\s*(?:half|third|quarter|tenth)\W*$/i.test(raw.slice(ns[0].i, ns[0].e))); if (w && bare && n < 4) { const k = { double: 2, twice: 2, triple: 3, half: .5, halve: .5, 'a third': 1 / 3, 'a quarter': .25, 'a tenth': .1 }[w[1]]; return next(`${f(v)} ${k < 1 ? '÷ ' + trimmed(1 / k, 2) : '× ' + k} = **${f(v * k)}**`, v * k); }
  // “and 12% of that”, “add 5 lakh”, “divided by 12”
  if (ns.length === 1 && !/ (?:if|when|were|instead) /.test(q)) {
    const x = ns[0], T1 = raw.slice(x.i, x.e), ref = / (?:that|it|this|result|answer) /.test(q), low = ' ' + raw.toLowerCase() + ' '; let e = '';
    if (perc(x) && new RegExp('(?:%|percent)\\s*(?:of|off)\\b', 'i').test(low) && ref) e = `${T1} of ${val}`;
    else if (/ (?:what|which|as an?) (?:percent|percentage|share|part) /.test(q) && !perc(x)) e = / (?:percent|percentage|share|part) of (?:that|it|this) /.test(q) ? `${T1} / ${val}` : `${val} / ${T1}`;
    else { const m = low.match(/\b(add|adding|plus|and add|subtract|minus|less|take away|take off|deduct|multipl\w+|times|divid\w+|over)\b|([+×*x÷/−-])\s*[₹$]?\s*[\d.]/); if (m) { const o = m[1] ? (/^(?:add|plus|and)/.test(m[1]) ? '+' : /^(?:multipl|times)/.test(m[1]) ? '*' : /^(?:divid|over)/.test(m[1]) ? '/' : '-') : { '×': '*', x: '*', '÷': '/', '−': '-' }[m[2]] || m[2]; if (ref || / ?(?:and|then|now)? ?/.test(q) && n < 6) e = `${val} ${o} ${T1}`; } }
    if (e) { const x2 = sum(e); if (x2?.steps) { const t = calc(e) || { t: `${x2.s} = **${result(x2.v)}**` }; return next(money && !/\//.test(e) ? t.t.replace(/\*\*([\d.,−]+)\*\*/, (m, a) => `**${west ? '$' : '₹'}${a}**`) : t.t, x2.v); } }
  }
  // another figure in the same question
  if (ns.length && / (?:if|and|what|with|instead|say|suppose|when|goes|rises|falls|were|becomes?|want|need|target) /.test(q)) {
    let z = old, hit = false; const said = told(raw); for (const x of said) { const t = swap(z, x, raw); if (t && t !== z) { z = t; hit = true; } else if (!t) { z = `${z}, ${raw.replace(/^\s*(?:and|what)?\s*(?:if|about)?\s*/i, '')}`; hit = true; break; } }
    const c = hit && z !== old ? (was.k && NAMED(was.k)?.[2](z)) || (was.k ? null : calc(z)?.t) : null; if (c && c !== was.t) return done(line('With that:', c), z);
  }
  return null;
}

/* ------------------------------ sums to practise ------------------------------ */
const dice = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const of = (r, a) => a[Math.floor(r() * a.length)];
// Each gives the question, the answer, its unit (n a number, m money, % percent, y years), how far off still counts, and the working.
const SUMS = {
  be: ['Break-even point', r => { const p = of(r, [150, 200, 250, 400, 500]), v = p * of(r, [.4, .5, .6]), q = of(r, [5, 8, 10, 12, 15, 20]) * 1e3, f = q * (p - v); return [`Price ${cash(p)}, variable cost ${cash(v)}, fixed costs ${cash(f)} a month. How many units a month does it take to break even?`, q, 'n', .03, `Contribution: ${cash(p)} − ${cash(v)} = ${cash(p - v)}\n${cash(f)} ÷ ${cash(p - v)} = ${grp(q)} units`]; }],
  cm: ['Contribution margin', r => { const p = of(r, [80, 120, 200, 250, 500]), k = of(r, [.2, .25, .3, .4, .6]), v = p * (1 - k); return [`A product sells for ${cash(p)} and has variable costs of ${cash(v)}. What is the contribution margin in percent?`, k * 100, '%', .02, `Contribution: ${cash(p)} − ${cash(v)} = ${cash(p - v)}\n${cash(p - v)} ÷ ${cash(p)} = ${pct(k * 100)}`]; }],
  mk: ['Markup vs margin', r => { const m = of(r, [20, 25, 50, 60, 100]); return [`A shop adds ${m}% to its cost. What margin on the selling price is that?`, m / (100 + m) * 100, '%', .03, `Cost 100, price ${100 + m}, profit ${m}\n${m} ÷ ${100 + m} = ${pct(m / (100 + m) * 100)}`]; }],
  ca: ['CAGR', r => { const n = of(r, [4, 5, 6, 8, 9, 10, 12]); return [`Sales doubled from ₹100 crore to ₹200 crore in ${n} years. About how much did they grow per year?`, (2 ** (1 / n) - 1) * 100, '%', .1, `Rule of 72: 72 ÷ ${n} ≈ ${pct(72 / n)}\nExactly it’s ${pct((2 ** (1 / n) - 1) * 100)}`]; }],
  dt: ['Rule of 72', r => { const g = of(r, [4, 6, 8, 9, 12]); return [`A market grows ${g}% a year. In about how many years does it double?`, 72 / g, 'y', .06, `72 ÷ ${g} = ${trimmed(72 / g, 1)} years`]; }],
  pb: ['Payback period', r => { const c = of(r, [2, 3, 4, 5]), n = of(r, [2.5, 3, 4, 5, 6]); return [`A plant costs ₹${trimmed(c * n, 1)} crore and brings ₹${c} crore of cash a year. How long is the payback?`, n, 'y', .02, `₹${trimmed(c * n, 1)} crore ÷ ₹${c} crore = ${n} years`]; }],
  ro: ['Return on investment', r => { const i = of(r, [20, 40, 50, 80]), k = of(r, [1.15, 1.25, 1.3, 1.4, 1.5]); return [`A campaign costs ₹${i} lakh and brings ₹${trimmed(i * k, 1)} lakh of extra contribution. What is the ROI?`, (k - 1) * 100, '%', .02, `Gain: ${trimmed(i * k, 1)} − ${i} = ₹${trimmed(i * (k - 1), 1)} lakh\n${trimmed(i * (k - 1), 1)} ÷ ${i} = ${pct((k - 1) * 100)}`]; }],
  np: ['Net present value', r => { const c = of(r, [66, 77, 88, 99]), a = c / 1.1, b = c / 1.21; return [`Invest ₹100 lakh today and get ₹${c} lakh at the end of each of the next two years. At a rate of 10%, what is the NPV?`, (a + b - 100) * 1e5, 'm', .04, `Year 1: ${c} ÷ 1.1 = ${trimmed(a, 1)}\nYear 2: ${c} ÷ 1.21 = ${trimmed(b, 1)}\n${trimmed(a + b, 1)} − 100 = ₹${trimmed(a + b - 100, 1)} lakh`]; }],
  pp: ['Perpetuity', r => { const c = of(r, [6, 10, 12, 18, 24]), k = of(r, [8, 10, 12]); return [`A business earns ₹${c} crore of cash a year, for ever. What is it worth at a rate of ${k}%?`, c / k * 1e9, 'm', .03, `₹${c} crore ÷ ${k}% = ₹${trimmed(c / k * 100, 1)} crore`]; }],
  el: ['Price elasticity of demand', r => { const p = of(r, [5, 10, 20]), e = of(r, [.5, 1.5, 2]), x = ((1 - p / 100) * (1 + e * p / 100) - 1) * 100; return [`A shop cuts its price by ${p}%, and the elasticity is −${e}. By how many percent does the revenue change?`, x, '%', .12, `Volume: ${e} × ${p}% = +${trimmed(e * p, 1)}%\n${trimmed(1 - p / 100, 2)} × ${trimmed(1 + e * p / 100, 3)} = ${trimmed((1 - p / 100) * (1 + e * p / 100), 4)}, so ${x >= 0 ? '+' : ''}${pct(x)}`]; }],
  cl: ['Customer lifetime value', r => { const c = of(r, [100, 150, 200, 300]), h = of(r, [2, 4, 5, 10]); return [`Each customer brings ${cash(c)} of contribution a month, and ${h}% leave each month. What is a customer worth?`, c * 100 / h, 'm', .02, `They stay 1 ÷ ${h}% = ${100 / h} months\n${cash(c)} × ${100 / h} = ${cash(c * 100 / h)}`]; }],
  ac: ['Customer acquisition cost', r => { const n = of(r, [4, 5, 8, 10]) * 1e3, c = of(r, [250, 400, 500, 600]); return [`A company spends ${cash(n * c)} on marketing and wins ${grp(n)} new customers. What does one cost?`, c, 'm', .02, `${cash(n * c)} ÷ ${grp(n)} = ${cash(c)}`]; }],
  wa: ['Weighted average', r => { const a = of(r, [60, 70, 80]), x = of(r, [20, 30, 40]), y = of(r, [5, 10, 15]); return [`${a}% of the sales have a margin of ${x}%, the rest ${y}%. What is the margin of the whole company?`, (a * x + (100 - a) * y) / 100, '%', .02, `${a}% × ${x}% = ${trimmed(a * x / 100, 2)}\n${100 - a}% × ${y}% = ${trimmed((100 - a) * y / 100, 2)}\nTogether ${pct((a * x + (100 - a) * y) / 100)}`]; }],
  ch: ['Percentage change', r => { const [a, b] = of(r, [[80, 100], [120, 90], [250, 300], [400, 340], [60, 75]]); return [`Sales went from ₹${a} crore to ₹${b} crore. What is the change in percent?`, (b / a - 1) * 100, '%', .02, `(${b} − ${a}) ÷ ${a} = ${b > a ? '+' : ''}${pct((b / a - 1) * 100)}`]; }],
  ev: ['EV/EBITDA multiple', r => { const e = of(r, [25, 40, 50, 80]), m = of(r, [6, 8, 9, 12]), d = of(r, [20, 50, 60]); return [`A company has an EBITDA of ₹${e} crore and net debt of ₹${d} crore. Similar companies sell for ${m} times EBITDA. What are its shares worth?`, (e * m - d) * 1e7, 'm', .02, `Whole business: ₹${e} crore × ${m} = ₹${e * m} crore\nMinus the debt: ${e * m} − ${d} = ₹${e * m - d} crore`]; }],
  pc: ['Break-even after a price change', r => { const m = of(r, [30, 40, 50]), c = of(r, [5, 10]); return [`The contribution margin is ${m}%. You cut the price by ${c}%. How many percent more units must you sell to earn the same?`, (m / (m - c) - 1) * 100, '%', .03, `Price 100: you earned ${m} per unit, now ${m - c}\n${m} ÷ ${m - c} − 1 = ${pct((m / (m - c) - 1) * 100)}`]; }],
  ut: ['Capacity utilisation', r => { const c = of(r, [500, 800, 1000, 2000]), u = of(r, [60, 70, 75, 85, 90]); return [`A plant can make ${grp(c)} tonnes a day and makes ${grp(c * u / 100)}. How well is it used?`, u, '%', .02, `${grp(c * u / 100)} ÷ ${grp(c)} = ${u}%`]; }],
  it: ['Inventory turnover', r => { const s = of(r, [10, 15, 20, 30]), n = of(r, [5, 6, 10, 12]); return [`Cost of goods sold is ₹${s * n} crore a year, the average stock is ₹${s} crore. How many days does the stock last?`, 365 / n, 'n', .04, `${s * n} ÷ ${s} = ${n} turns a year\n365 ÷ ${n} = ${trimmed(365 / n, 0)} days`]; }],
  ft: ['Footfall', r => { const v = of(r, [400, 500, 800]), c = of(r, [20, 25, 30, 40]), b = of(r, [250, 400, 500]); return [`${v} people enter a shop each day, ${c}% buy something, and the average bill is ₹${b}. What are the sales a day?`, v * c / 100 * b, 'm', .02, `${v} × ${c}% = ${v * c / 100} buyers\n${v * c / 100} × ₹${b} = ${cash(v * c / 100 * b)}`]; }],
  rp: ['RevPAR', r => { const o = of(r, [60, 65, 75, 80]), a = of(r, [4000, 5000, 6000]); return [`A hotel fills ${o}% of its rooms at ${cash(a)} a night. What is its RevPAR?`, o * a / 100, 'm', .02, `${o}% × ${cash(a)} = ${cash(o * a / 100)}`]; }],
  lf: ['Load factor', r => { const s = of(r, [150, 180, 200]), f = of(r, [4000, 5000, 6000]), k = of(r, [.6, .7, .8]); return [`A flight costs ${cash(s * k * f)}. The plane has ${s} seats and the average fare is ${cash(f)}. What load factor does it need to break even?`, k * 100, '%', .02, `${cash(s * k * f)} ÷ ${cash(f)} = ${Math.round(s * k)} passengers\n${Math.round(s * k)} ÷ ${s} = ${pct(k * 100)}`]; }],
  ms: ['Market size', r => { const h = of(r, [2, 3, 5]), s = of(r, [20, 30, 40, 50]), y = of(r, [5, 8, 10]), p = of(r, [2000, 5000, 8000]), v = h * 1e7 * s / 100 / y * p; return [`There are ${h} crore households. ${s}% own the product, replace it every ${y} years and pay ${cash(p)}. How big is the market a year, in money?`, v, 'm', .03, `Owners: ${h} crore × ${s}% = ${big(h * 1e7 * s / 100)}\nBought a year: ÷ ${y} = ${big(h * 1e7 * s / 100 / y)}\n× ${cash(p)} = ${cash(v)}`]; }],
  ol: ['Operating leverage', r => { const c = of(r, [50, 80, 100]), k = of(r, [.6, .75, .8]), d = of(r, [5, 10]), f = c * k; return [`Contribution is ₹${c} crore, fixed costs are ₹${f} crore. Sales fall by ${d}%. By how many percent does the profit fall?`, c * d / 100 / (c - f) * 100, '%', .03, `Profit before: ${c} − ${f} = ₹${trimmed(c - f, 1)} crore\nContribution falls by ${d}%: ₹${trimmed(c * d / 100, 1)} crore less\n${trimmed(c * d / 100, 1)} ÷ ${trimmed(c - f, 1)} = ${pct(c * d / 100 / (c - f) * 100)}`]; }],
  ns: ['Net promoter score', r => { const p = of(r, [40, 50, 60]), d = of(r, [10, 15, 25]); return [`${p}% of the customers give 9 or 10 points, ${d}% give 0 to 6. What is the NPS?`, p - d, 'n', .01, `${p} − ${d} = +${p - d}`]; }],
  ll: ['Little’s law', r => { const a = of(r, [40, 60, 80, 120]), m = of(r, [15, 30, 45]); return [`${a} guests arrive each hour and stay ${m} minutes. How many are inside on average?`, a * m / 60, 'n', .02, `${m} minutes = ${trimmed(m / 60, 2)} hours\n${a} × ${trimmed(m / 60, 2)} = ${trimmed(a * m / 60, 1)}`]; }],
  xv: ['Expected value', r => { const p = of(r, [20, 25, 30, 40]), g = of(r, [100, 200, 300]), c = of(r, [10, 20, 30]); return [`A project costs ₹${c} crore. With a chance of ${p}% it brings ₹${g} crore, otherwise nothing. What is its expected profit?`, (p * g / 100 - c) * 1e7, 'm', .02, `${p}% × ${g} = ₹${trimmed(p * g / 100, 1)} crore\n${trimmed(p * g / 100, 1)} − ${c} = ₹${trimmed(p * g / 100 - c, 1)} crore`]; }]
};
const SUM_OF = new Map(); for (const [id, [t]] of Object.entries(SUMS)) SUM_OF.set(t, id);
const LIKE = { 'Break-even point': ['Margin of safety', 'Fixed costs', 'Fixed vs variable costs', 'Variable costs', 'Profit'], 'Contribution margin': ['Unit economics', 'Profit margin', 'Gross margin', 'Direct and indirect costs'], 'Markup vs margin': ['Markup', 'Cost-plus pricing'], CAGR: ['Compounding', 'Year-on-year growth'], 'Net present value': ['Time value of money', 'Discount rate', 'Discounted cash flow', 'NPV vs IRR'], Perpetuity: ['Terminal value'], 'Price elasticity of demand': ['Price increase'], 'Customer lifetime value': ['Churn rate', 'LTV to CAC ratio', 'Retention rate'], 'Weighted average': ['Product mix', 'Price volume mix'], 'Percentage change': ['Percentages', 'Percentage points'], 'EV/EBITDA multiple': ['Enterprise value', 'Valuation', 'Comparable companies'], 'Break-even after a price change': ['Price war', 'Discounts and promotions'], 'Capacity utilisation': ['Capacity', 'Excess capacity'], Footfall: ['Conversion rate', 'Average order value', 'Retail industry'], RevPAR: ['Hotel industry'], 'Load factor': ['Airline industry'], 'Market size': ['Replacement demand', 'Market penetration', 'TAM SAM SOM', 'Guesstimate'], 'Expected value': ['Decision tree', 'Probability'], 'Return on investment': ['Marketing return'], 'Payback period': ['Automation'] };
for (const [k, a] of Object.entries(LIKE)) for (const n of a) if (!SUM_OF.has(n)) SUM_OF.set(n, SUM_OF.get(k));
const sumOf = (id, seed) => { west = false; const [t, make] = SUMS[id], [q, v, u, tol, how] = make(dice(seed)); return { t, q, v, u, tol, how }; };
// Was it right? Every way of saying the number counts. If it doesn’t fit, the working is shown, never “wrong”.
function judge(z, raw) {
  return window.CK_SIM.numbers(raw).some(x => {
    const y = x.k === 't' ? inYears(x) : x.v, near = a => Math.abs(a - Math.abs(z.v)) <= Math.max(Math.abs(z.v) * z.tol, z.u === '%' ? .55 : 0);
    if (z.u === 'm') return [1, 1e3, 1e5, 1e6, 1e7].some(k => (k === 1 || !x.s) && near(x.v * k));
    if (z.u === '%') return near(x.v) || near(x.v * 100); if (z.u === 'y') return near(y) || (x.k !== 't' && near(x.v));
    return near(x.v) || (!x.s && Math.abs(z.v) >= 1e3 && (near(x.v * 1e3) || near(x.v * 1e5)));
  });
}
// Which idea is this? The text of a topic without its name, and four names to choose from.
function riddle(t, seed) {
  const r = dice(seed), hide = new RegExp('\\b(?:' + t.names.concat(t.name.split(/[ /-]+/).filter(w => w.length > 4)).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')s?\\b', 'gi');
  const text = t.def[0].replace(hide, '…').replace(/(?:… ?){2,}/g, '… ').replace(/^(?:(?:the|a|an) )?… (?:is|are|means|mean) /i, '').replace(/^that /, '').trim(), near = [...t.see.map(topic).filter(Boolean), ...T.filter(x => x.group === t.group && x.les === t.les && x !== t)], pool = [...new Set(near)].filter(x => x !== t && !x.names.some(n => t.names.includes(n)) && !/ vs /.test(x.name)), o = [t.name];
  while (o.length < 4 && pool.length) o.push(pool.splice(Math.floor(r() * pool.length), 1)[0].name);
  for (let i = o.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return { text: text[0].toUpperCase() + text.slice(1), o };
}

/* ------------------------------ writing an answer ------------------------------ */
const PART = {
  d: t => t.def.join('\n'), h: t => t.h.map(x => '- ' + x).join('\n'), f: t => t.f.map((x, i) => (i ? '' : '**Formula:** ') + x).join('\n'),
  e: t => t.e.length ? '**Example:** ' + t.e.join(' ') : '', u: t => t.u.length ? '**In a case:** ' + t.u.join(' ') : '', x: t => t.x.length ? '**Watch out:** ' + t.x.join(' ') : ''
};
const FULL = { d: 'def', h: 'h', f: 'f', e: 'e', u: 'u', x: 'x' };
const put = (t, parts, start) => { const has = [...parts].filter(p => t[FULL[p]].length); return { t: line(start, ...has.map(p => PART[p](t))), k: t.name, s: has.join('') }; };
const low = s => /^[A-Z][a-z]/.test(s) && !/^(?:India|Porter|McKinsey|Little|DuPont|Ansoff|Pareto|SWOT|Marimekko|Veblen|Indian|CaseKraft)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const quoteName = t => `**${t.name}**`;
function chips(t, s = '') {
  const c = []; if (!t) return c;
  if (t.e.length && !s.includes('e')) c.push('Give me an example'); else if (SUM_OF.has(t.name) && s.includes('e')) c.push('Another example');
  if (t.u.length && !s.includes('u')) c.push('How do I use it in a case?');
  c.push('Test me on this'); const see = t.see.map(topic).filter(Boolean); for (const x of see) if (c.length < 5) c.push(x.name);
  return c.slice(0, 5);
}
// What the page is about, in topics.
const LIKE_LESSON = { 'm-drills': 'm-mental', 'g-ex1': 'g-approach', 'mock-library': 'flow' };   // lessons without topics of their own
const ofLesson = id => { const a = T.filter(t => t.les === id); return a.length ? a : T.filter(t => t.les === LIKE_LESSON[id]); };

/* ---- a case to structure ---- */
const FALL = '(?:fall\\w*|fell|declin\\w*|drop\\w*|decreas\\w*|down|shrink\\w*|shrunk|lower|los(?:es|t|ing)|worse\\w*|slump\\w*|slip\\w*|erod\\w*|squeez\\w*|low|halved)', RISE = '(?:rising|risen|rose|rises|increas\\w*|higher|too high|high|up|grow\\w*|grew|soar\\w*|jump\\w*|too much)';
const near = (a, b, n = 40) => new RegExp(`\\b${a}\\b.{0,${n}}\\b${b}\\b|\\b${b}\\b.{0,${n}}\\b${a}\\b`, 'i');
const TYPES = [
  ['ma', 'Mergers and acquisitions', /\b(?:acquir\w*|acquisition|merg(?:e|er|ing)|takeover|take over|buy(?:ing)? (?:a|an|the|another|its|their|out|one)\b(?! (?:new )?(?:machine|bus|car|truck|ticket))[^.]{0,40}\b(?:compan|firm|chain|competitor|rival|start-?up|business|brand|hospital|bank|airline|maker|manufacturer|plant)|private equity|pe fund|due diligence)/i],
  ['react', 'Competitive response', /\b(?:competitor|rival|new entrant|new player|competition)s?\b.{0,50}\b(?:enter\w*|launch\w*|cut\w*|lower\w*|undercut\w*|open\w*|start\w*|price)/i],
  ['profit', 'Profitability framework', new RegExp(`${near('(?:profits?|profitability|margins?|earnings|ebitda|bottom ?line)', FALL).source}|\\b(?:los(?:ing|es?|t) money|loss[- ]making|making (?:a )?loss(?:es)?|unprofitable|burning cash|not profitable|in the red)\\b`, 'i')],
  ['cost', 'Cost reduction', new RegExp(`${near('(?:costs?|expenses?|spending)', RISE).source}|\\b(?:reduc\\w*|cut\\w*|lower\\w*|sav\\w*|optimi[sz]\\w*|control)\\b.{0,24}\\b(?:costs?|expenses?|spend\\w*)`, 'i')],
  ['profit', 'Profitability framework', /\b(?:improv\w*|increas\w*|rais\w*|boost\w*|grow\w*|turn\w* around)\b.{0,24}\b(?:profits?|profitability|margins?)/i],
  ['sales', 'Falling sales', near('(?:sales|revenues?|turnover|customers?|visitors?|footfall|traffic|volumes?|orders?|bookings?|occupancy|subscribers?|members?|enrol\\w*|market share|users?)', FALL)],
  ['price', 'Pricing framework', /\b(?:how (?:to|should|would|do|can|could|will)\b.{0,30}\bpric(?:e|ing)|pric(?:e|ing) (?:strategy|of (?:a|the|our|its|this) new|for (?:a|the|our|its|this|new)|(?:a|an|the|our|its|this|new)\b)|(?:set|find|decide|choose|recommend) (?:a|the|its|our) (?:right |best |new )?price|(?:what|which|right|best|optimal) price|how much (?:should|to|can|do|could) (?:\w+ ){0,3}charge|charge for)\b/i],
  ['invest', 'Investment decision', /\b(?:invest(?:s|ing|ed)? in|(?:build|building|construct|set up) (?:a|an|the|its|another|its own|their)\b|(?:replace|upgrade|buy|buying|purchase) (?:a|an|the|its|new|old|\d+)\b.{0,24}\b(?:machines?|equipment|plants?|software|system|trucks?|bus(?:es)?|planes?|aircraft|ships?|robots?|computers?)|automat(?:e|ing) )/i],
  ['make', 'Make or buy', /\b(?:make|produce|manufacture|build|develop|run) (?:its|their|our|the|his|her) own\b|\bin[- ]?house\b|\boutsourc\w*|\bmake or buy\b/i],
  ['npl', 'New product framework', /\b(?:launch\w*|introduc\w*|develop\w*|bring\w* out)\b.{0,40}\b(?:product|brand|app|service|line|drug|model|version|range|snack|drink|toothpaste|phone|car|watch)\b|\b(?:launch|launching|introduce|introducing|roll(?:ing)? out|bring(?:ing)? out)\b (?!(?:in|into|a (?:campaign|case))\b)\w+/i],
  ['entry', 'Market entry framework', /\b(?:ent(?:er|ers|ering|ry)|expand\w* (?:in|into|to|abroad|overseas)|expansion (?:in|into|to)|go(?:ing)? (?:abroad|international|global)|open\w* (?:in|a|an|new|its|\d+)(?! (?:case|interview|question))|set(?:ting)? up (?:in|a|an)|launch\w* in|move into|diversif\w+ into|start\w* (?:a|an)(?! (?:case|interview|guesstimate|structure|conversation|question))\b)/i],
  ['growth', 'Growth strategy', /\b(?:grow\w*|growth|doubl\w+|tripl\w+|increas\w* (?:its |the |their |our )?(?:sales|revenues?|customers?|users?|market share|occupancy|footfall|orders)|get more (?:customers|users|visitors)|scale up)\b/i],
  ['ops', 'Operations framework', /\b(?:delay\w*|late|slow\w*|queues?|waiting|bottleneck|too long|defects?|quality|breakdowns?|capacity|on time|errors?|complaints?|productivity|efficien\w*|turnaround time)\b/i]
];
const ASKS = {
  profit: ['By how much has the profit fallen, and since when?', 'Do rivals have the same problem?', 'What exactly is the goal, and by when?'], sales: ['By how much, since when, and suddenly or slowly?', 'Is the whole market shrinking, or only us?', 'Is it the same in every region, channel and customer group?'],
  cost: ['Which costs, and how do they compare with rivals and with last year?', 'Did the volume change as well?', 'How much should be saved, and by when? Is anything off limits?'], entry: ['Why do they want to do it, and what would count as a success?', 'How much money and time do they have?', 'Do they already have customers, partners or a brand there?'],
  npl: ['What does the product do better than what people use today?', 'What’s the goal: profit, share, or defending the core business?', 'Is it ready, and does it need approval?'], price: ['What’s the goal: profit, share, or a quick start?', 'What do customers use and pay today?', 'Is the product new, or is it a change of price?'],
  growth: ['How much growth, in what, and by when?', 'Is buying a company an option?', 'What has been tried already?'], ma: ['Why does the buyer want this deal?', 'What price is on the table, and how would it be paid?', 'Who else is interested?'],
  make: ['What do they pay for it today, and how many do they need?', 'Why now: price, quality, supply or secrecy?', 'Do they have the money, the skills and the space?'],
  invest: ['What should it achieve, and what happens if they do nothing?', 'What does it cost, and how much money is there?', 'By when does it have to pay off?'],
  react: ['What exactly did the rival do, where, and since when?', 'Which of our customers are leaving?', 'What are we trying to protect: share or profit?'], ops: ['Which measure is bad, since when, and compared with what?', 'Is it everywhere, or at one place or time of day?', 'What does it cost us: money, customers, safety?'],
  any: ['What exactly is the goal, in numbers, and by when?', 'Who decides, and what can they change?', 'How big is the problem today?']
};
const cost = i => i?.h.find(x => /^Big costs?/i.test(x))?.replace(/^Big costs?: ?/i, ''), watch = i => i?.h.find(x => /^Watch/i.test(x))?.replace(/^Watch: ?/i, ''), sales = i => i?.f.find(x => /=/.test(x))?.replace(/^[^=]*= ?/, ''), sals = i => i?.f.find(x => /=/.test(x))?.split('=')[0].trim();
const profitF = i => /profit|income|margin/i.test(sals(i) || '');
function tree(type, i) {
  const S = sales(i), C = cost(i), W = watch(i), rev = S ? (profitF(i) ? `go through ${sals(i).toLowerCase()} part by part: ${S}` : S) : '';
  return {
    profit: [`**Revenue:** ${rev || 'price × volume, by product, customer and region'}. Which part moved?`, `**Costs:** ${C || 'fixed and variable, and always per unit too'}. Compare with last year and with rivals`, '**Where:** is it one product, region or customer group, or everywhere?', '**Why:** something we did, something rivals did, or something customers want', '**Fix:** one quick step, one lasting step, each with a number'],
    sales: ['**Market:** did the whole market fall, or only our share?', `**Our sales:** ${rev || 'number of customers × purchases per customer × price'}. Which part moved?`, '**Where:** region, channel, product, old or new customers', '**Why:** price, quality, availability, a rival, or a change in what people want', '**Fix:** win back, keep, or go where the customers went'],
    cost: [`**Biggest blocks:** ${C || 'material, people, energy, transport, overheads'}`, '**Why so high:** do we use more, or pay more per unit?', '**Compare:** with rivals, between our own sites, with last year', '**Levers:** stop it, use less, buy cheaper, automate, give it to someone else', '**Side effects:** what would customers and staff notice?'],
    entry: ['**Market:** size, growth, who’s in it already, which customers are badly served', '**Us:** product, brand, skills and money, and what we can carry over', `**Money:** ${rev ? rev + '. Then costs, investment and break-even' : 'investment, share we can reach, margin, break-even'}`, '**Way in:** alone, with a partner, or by buying someone, and where to start', '**Risks:** reaction of rivals, rules, harm to today’s business'],
    npl: ['**Customers:** who needs it, how many are there, what do they use today?', '**Product:** what’s better, can it be copied, does it take sales from our own products?', '**Money:** price, volume, cost, investment, break-even', '**Launch:** price, channels, message, where to start', '**Risks:** rivals, supply, quality'],
    price: ['**Cost:** the floor, the variable cost plus a share of the rest', '**Competitors:** what does the next best alternative cost, and how do we compare?', '**Value:** what does it save or bring the customer? That’s the ceiling', '**Choice:** a price or a range, for which group, and how to test it', '**Reaction:** of customers, rivals and our own other products'],
    growth: [`**Today’s business:** ${rev || 'more customers, more purchases, higher price, better mix'}. Which part has room?`, '**New products** for today’s customers', '**New customers:** segments, regions, channels', '**How:** on our own, with a partner, or by buying', '**Choice:** rank by size, speed and risk, and check what we can really do'],
    ma: ['**Why:** what does the buyer want from the deal?', '**Market** of the target: size, growth, competition', `**Target:** ${rev ? rev + '. Is it growing and healthy?' : 'growth, margins, customers, people'}`, '**Synergies:** lower costs, extra sales, and what it takes to get them', '**Price and risks:** value against the asking price, culture, approval, key people'],
    make: ['**Cost:** the price outside against the full cost of making it, for the number they need', '**Weight:** does it make them special, and would a supplier learn too much?', '**Ability:** skills, machines, material, and how long until it runs', '**Supply:** how safe is the source today, and what would a second supplier cost?', '**Choice:** make it, buy it, or a part of each'],
    invest: ['**Need:** which problem does it solve, and how big is it?', '**Money:** cost today, extra cash per year, how many years. Then payback and NPV', '**Other ways:** rent, repair, a smaller version, a partner, or nothing', '**Doing it:** time, skills, permits, and what it disturbs meanwhile', '**Risks:** less demand than hoped, higher costs, technology that gets old'],
    react: ['**Threat:** what do they offer, to whom, and can they keep it up?', '**Damage:** which customers leave, and how much profit goes with them?', '**Options:** ignore it, protect the customers in danger, improve the offer, match the price', '**Their next move:** what would they do in answer?', '**Choice:** the option that protects most profit, tried in one place first'],
    ops: ['**Measure:** what’s bad, how bad, since when?', '**Process:** draw the steps, find where things wait or go wrong', '**Cause:** people, process, machines, material or information', '**Fix:** quick changes first, then better use, then investment', `**Effect:** ${W ? 'watch ' + W : 'time, cost and quality, before and after'}`],
    any: ['**Formula or chain:** what adds up to the result? Traffic jams, for example, are trips × share by car × length ÷ road space', '**Biggest part:** where is most of the problem, and for whom?', '**Causes** of that part', '**Options:** at least two for each cause, also unusual ones', '**Choice:** by effect, cost, time and side effects. Then who does what first']
  }[type];
}
const LABEL = { profit: 'Falling profit', sales: 'Falling sales', cost: 'Costs', entry: 'Entering a market', npl: 'A new product', price: 'Setting a price', growth: 'Growth', ma: 'Buying a company', react: 'Answering a rival', make: 'Make or buy', invest: 'An investment', ops: 'A process that doesn’t work well', any: 'No standard case' };
const STARTS = { profit: 'I’d start with the comparison: if rivals are fine, look inside the company. If they suffer too, look at the market.', sales: 'I’d start by comparing us with the market. That one number cuts the problem in half.', cost: 'I’d start with the biggest block, not with the easiest one.', entry: 'I’d start with the market. If it isn’t attractive, the rest doesn’t matter.', npl: 'I’d start with the customer. No need, no product.', price: 'I’d start with the value for the customer, and use cost and rivals as limits.', growth: 'I’d start with today’s customers, because that’s usually the cheapest growth.', ma: 'I’d start with the reason for the deal, because it tells you what to check.', make: 'I’d start with the number they need. Below a certain volume, making it yourself never pays.', invest: 'I’d start with the extra cash per year. Everything else follows from that number.', react: 'I’d start with who is really leaving. Often it’s fewer than people fear.', ops: 'I’d start at the slowest step.', any: 'I’d start with the goal. Many of these questions get easy once you know what counts as success.' };
const whom = i => i ? `, for ${i.n || low(i.name)}` : '';
function structure(type, i) {
  return line(`**${LABEL[type]}${whom(i)}.** First ask:`, ...ASKS[type].map(x => '- ' + x), 'Then structure it like this:', ...tree(type, i).map((x, k) => `${k + 1}. ${x}`), STARTS[type], i?.u.length ? `**Good to know here:** ${i.u.join(' ')}` : '');
}
// Going deeper into one branch of it.
const LEVER = { profit: ['Quick: stop what loses money, correct the price, cut waste', 'Lasting: a better mix, a better process, new customers'], sales: ['Win back: ask the ones who left, repair what drove them away', 'Keep: better service, loyalty, easier buying', 'New: other groups, channels and regions'], cost: ['Stop: does anybody need it?', 'Use less: less waste, better planning, better use of machines', 'Pay less: fewer suppliers, bigger orders, other materials', 'Do it differently: automate, or hand it to a specialist'], entry: ['Alone: full control, but slow and expensive', 'With a partner: faster and cheaper, but you share profit and control', 'By buying: fastest, but dear, and two companies have to fit'], growth: ['Sell more to the same customers', 'Win customers from rivals', 'New products, new regions, new channels', 'Buy or team up'], ops: ['Take load off the slowest step', 'Cut set-up times and breaks', 'Do steps side by side', 'Only then buy more capacity'], price: ['One price, or a small, medium and large version', 'Start high and go lower, or start low for a quick share', 'Test in two regions before the launch'], npl: ['Start small, in one region or with one group', 'Use the brand and the channels you have', 'Launch with a partner who has the customers'], ma: ['Buy all of it, a part, or work together without buying', 'Pay in cash, in shares, or partly later, if targets are met'], make: ['Make all of it', 'Make a part and buy the rest', 'Build it together with a supplier', 'Keep buying, but with a long contract or a second supplier'], invest: ['Do it all now', 'Start with a small part and grow if it works', 'Rent it or use a partner first', 'Repair what’s there and wait'], react: ['Ignore it, if few customers care', 'Protect the customers at risk with a better offer', 'Add a cheap second brand', 'Match the price only where it hurts them more than us'], any: ['Prevent it, make it smaller, or make it easier to live with', 'Prices, rules, technology, information', 'Something unusual: what would another industry do?'] };
const flat = w => new RegExp(` (?:${w})(?: \\w+){0,4}? (?:same|unchanged|constant|stable|flat|steady)(?: \\w+){0,2} (?:$|but |yet |while |although |however )| no change in (?:\\w+ )?(?:${w}) | (?:${w})(?: \\w+)? not (?:\\w+ )?(?:chang\\w*|mov\\w*|f[ae]ll\\w*|drop\\w*|ris\\w*|rose|increas\\w*) `);
const OUTSIDE = '(?:rivals?|competitors?|competition|other (?:companies|players|firms|brands)|others|peers|everyone|everybody)', FIELDS = '(?:market|industry|sector|demand)';
// What an answer of the interviewer means for the next step: “the price hasn’t changed”, “rivals have the same problem”.
const FOUND = [
  [new RegExp(` ${OUTSIDE}(?: \\w+){0,5} (?:same|also|too|falling|fell|fall|down|shrinking|declin\\w+|suffer\\w*|dropped|struggling|losing) | ${FIELDS}(?: \\w+){0,3} (?:falling|fell|down|shrinking|shrunk|shrank|declin\\w+|collapsed|suffer\\w*) `), (k, i) => line('Then it’s the market, not only us.', '- What changed for everyone: demand, prices of materials, rules, a substitute?', '- Who suffers least, and what do they do differently?', '- Will it pass, or is it here to stay?', 'If it passes, save cash and wait well prepared. If it stays, find another customer group, product or market.')],
  [new RegExp(` ${OUTSIDE}(?: \\w+){0,4} (?:fine|stable|growing|grew|grow|grows|up|well|not|gaining|better) | ${FIELDS}(?: \\w+){0,4} (?:same|fine|stable|flat|growing|grew|grows|up|well|unchanged|steady) | only (?:us|we|our client|the client|our company) `), (k, i) => line('Then it’s something about us, so look inside.', '- What did we change: price, product, service, shops, advertising?', '- What did a rival start that customers like better?', '- Which customers left first? Their reason is usually the reason', 'Compare us with the best rival line by line. The first big gap is your lead.')],
  [flat('prices?'), (k, i) => line(k === 'profit' ? 'Then it’s the volume, the mix (what people buy) or the costs.' : 'Then the volume moved, or the mix: what people buy.', '- Fewer customers, or fewer purchases per customer?', '- Is it the same in every region, channel and product?', '- If the cheaper products sell more, the average falls although no price changed', 'Say it like this: “Price is flat, so I’d like to look at volume. Can we split it by customer group?”')],
  [flat('volumes?|units|quantity|quantities|customers|(?:number|amount) of \\w+|footfall|visitors'), (k, i) => line('Then it’s the price, the mix or the costs.', '- Average price per unit, this year and last: discounts, cheaper versions, other channels?', '- If the average price is the same too, revenue hasn’t moved. Then go to the costs, and check whether people now buy what costs more to make', 'One number narrows it down, so ask for it: “What was the average price per unit in both years?”')],
  [flat('revenues?|sales|turnover|top ?line|income'), (k, i) => k === 'profit' || k === 'cost' ? line(`Then total costs went up${whom(i)}. That’s where the profit went, but not yet why.`, '- **Price:** a discount can bring in more buyers for the same revenue, and every extra unit costs money', '- **Mix:** people may buy more of what earns less', `- **Costs:** ${cost(i) || 'material, people, rent, energy, transport, overheads'}. Which block grew, and do we use more of it or pay more for it?`, 'Ask for units sold, the average price and the cost of a unit, then and now. If all three are the same, price and mix are out, and you go through the other costs.')
    : line('Then look for things that cancel out underneath.', '- Price against volume: a higher price with fewer units looks the same as a lower price with more', '- One product, region or customer group that grows while another shrinks', '- The market: if it grew and we didn’t, we’ve lost share', 'Split sales until one part moves, then ask why that one.')],
  [flat('costs?|expenses?|spending'), (k, i) => line('Then it’s the revenue.', `- ${sales(i) || 'Customers × purchases per customer × price'}: which part moved?`, '- Where: product, region, channel, old or new customers?', '- Why: our own price or quality, a rival, or a change in what people want?', 'Watch one trap: if volume fell and costs didn’t, the cost per unit went up.')]
];
const HOWBIG = [
  [/^make$/, () => line('Compare the cost per unit, for the number they need:', '- **Outside:** price + transport + checking the quality', '- **Own:** material, people and energy + machines ÷ years ÷ units a year', '- Example: outside ₹100. Own ₹70, and machines for ₹6 crore that last 5 years. With 2 lakh units a year that’s ₹70 + ₹60 = ₹130, so buy. With 6 lakh it’s ₹70 + ₹20 = ₹90, so make', 'So the volume decides. Ask for it first.')],
  [/^cost$|^ops$/, () => line('Size it in three steps: biggest block × the part you can touch × the saving.', '- Example: staff ₹40 crore × half of it × 20% less = ₹4 crore a year', '- The gap to the best site or the best rival shows how much is possible', '- Take off what it costs to get there, and say from when it counts')],
  [/^ma$/, () => line('The price sits between two values:', '- **The least the seller takes:** what the company is worth as it is, for example EBITDA × the multiple of similar companies', '- **The most the buyer should pay:** that value plus the synergies you really expect', '- Example: ₹50 crore × 8 = ₹400 crore, synergies worth ₹100 crore. So between ₹400 and ₹500 crore, and closer to 400', 'If the asking price is above the upper value, walk away.')],
  [/^price$/, () => line('Put three numbers side by side:', '- **The floor:** the variable cost, and in the long run the full cost', '- **The middle:** what the next best alternative costs today', '- **The ceiling:** what the product saves or brings the customer', 'If you’re clearly better, go towards the ceiling. If you’re new and need customers, stay near the middle.')],
  [/./, () => line('Put the money in one line:', '- Customers you can reach × share you’d win × price = revenue', '- Minus the running costs = cash per year', '- Investment ÷ cash per year = payback', 'Then two checks: is the payback short enough for the client, and is the share you need smaller than what the leaders have?')]
];
const PROCON = {
  entry: [['New customers, and less dependence on one market', 'Skills and brand can be used a second time'], ['It costs money, and the time of the bosses', 'You start unknown, and the locals know more']],
  npl: [['You sell more to people who know you', 'It keeps rivals away'], ['It may take sales from your own products', 'You pay long before the first sale']],
  make: [['Control over quality, supply and secrets', 'Cheaper per unit if the volume is high'], ['A big investment that stands idle when demand falls', 'Specialists are often better and cheaper at a small volume']],
  ma: [['The fastest way to customers, skills and capacity', 'Synergies'], ['It’s dear, and many deals fail when the two are put together', 'It takes attention away from today’s business']],
  invest: [['Lower costs or more capacity for years', 'Better quality, fewer breakdowns'], ['The money is tied up, and demand isn’t certain', 'The technology can get old']],
  price: [['A higher price goes straight into the profit', 'It can say “good quality”'], ['Some customers leave, and rivals may stay cheap', 'A cut is hard to take back']],
  cut: [['New customers come, and old ones buy more', 'It fills capacity that stands empty'], ['The old customers pay less too, so you need a lot more volume. At a margin of 40%, a cut of 10% needs a third more', 'Rivals follow, and in the end everybody earns less']],
  react: [['It keeps the customers who are about to go', 'It shows that you defend yourself'], ['A price war hurts everybody', 'You may answer a rival who’d have failed anyway']],
  any: [['It brings you closer to the goal, and you can measure it', 'You can start soon'], ['It costs money and attention', 'Somebody loses something: customers, staff or another department']]
};
const DEEP = [
  [/ (?:recommend\w*|conclu\w*|close|closing|end|synthesi\w*|final answer|summari\w*) /, (k, i) => line(`Close it${whom(i)} in four sentences:`, '1. “I recommend that …”: the answer first', '2. “Two reasons: first …, second …”: each with a number from the case', `3. “The main risk is …, and we’d handle it by …”`, '4. “Next I’d …”: what you’d check or start this week')],
  [/ (?:costs?|expenses?|spending) /, (k, i) => line(`**Costs${whom(i)}:** ${cost(i) || 'material, people, rent, energy, transport, overheads'}`, '- Each block is amount used × price per unit. Which of the two went up?', '- Look at it per unit too: when volume falls, fixed costs per unit rise by themselves', '- Compare with last year, with rivals and between our own sites', '- Levers: stop it, use less, buy cheaper, automate, hand it to someone else')],
  [/ (?:revenues?|sales|income|topline|price|prices|volumes?|turnover) /, (k, i) => line(`**${profitF(i) ? sals(i) : 'Revenue'}${whom(i)}:** ${sales(i) || 'customers × purchases per customer × price'}`, '- Which part moved: price, number of customers, how often they buy, or what they buy?', '- Split it by product, region, channel and customer group until one part stands out', '- Then ask why: our own price or quality, a rival, or a change in what people want', watch(i) ? `- Good measures here: ${watch(i)}` : '')],
  [/ (?:market|competitors?|competition|rivals?|industry|outside|external) /, (k, i) => line(`**Market${whom(i)}:**`, '- Is the whole market moving the same way, or only we?', '- Who wins share, and with what: price, product, place or brand?', '- What do customers want now that they didn’t want before?', '- Newcomers, substitutes, suppliers with power, new rules', i?.u[0] ? `**Good to know here:** ${i.u[0]}` : '')],
  [/ (?:customers?|consumers?|segments?|clients|users|demand) /, (k, i) => line(`**Customers${whom(i)}:**`, '- Which groups are there, and which one changed?', '- What do they look at when they choose?', '- Why do they leave, and where do they go?', '- What would bring them back, and is it worth the money?')],
  [/ (?:risks?|wrong|downsides?|dangers?|worry) /, (k, i) => line(`**Risks${whom(i)}:**`, '- Rivals react: they copy it or cut their prices', '- It takes longer or costs more than planned', '- It hurts today’s business: customers, staff, brand', '- Rules, approvals, people we depend on', 'For each: how likely, how bad, and what would you do about it?')],
  [/ (?:solutions?|solve|fix|ideas?|improve|levers?|options?|increase|reduce|ways?|raise|do about) /, (k, i) => line(`**Ideas${whom(i)}:**`, ...LEVER[k].map(x => '- ' + x), 'Give each one a number and a date, then say which you’d do first and why.')],
  [/ (?:numbers?|data|figures?|information|ask|asking|questions?|clarify\w*) /, (k, i) => line('Ask for one thing per branch, and say what you’ll do with it:', ...ASKS[k].map(x => '- ' + x), '- The main numbers for this year and last year', '- The same numbers for a rival', watch(i) ? `- For this business: ${watch(i)}` : '')],
  [/ (?:why|reason|reasons|logic) /, (k, i) => line({ profit: 'Because profit is revenue minus costs. Nothing can hide outside these two, so you’ll find the leak for sure. “Where” makes it small, “why” explains it, and only then come ideas.', cost: 'Because a cost is always an amount × a price per unit. Once you know which block and which of the two, the levers are nearly given.' }[k] || 'Because each branch answers a question the client has to settle before deciding. If one of them ends with a clear no, you can stop there.', STARTS[k])],
  [/ (?:next|then|first|start|begin|starting|go on|continue|more|further|deeper) /, (k, i) => line(STARTS[k], 'Then go branch by branch: say why you look there, ask for one number, say what it means, move on. After each branch, say in one sentence what you know now.')]
];
function deeper(st, q, names) {
  const whole = st.z.replace(/\++$/, ''), [, k, name] = whole.split('~'), i = topic(name), ty = TYPES.find(t => t[0] === k)?.[1], go = (t, c) => say(t, { k: i?.name || ty || 'Case structure', s: 'hu', z: whole, les: topic(ty)?.les, c });
  if (/ back to (?:the|my|our) case /.test(q) && Object.hasOwn(LABEL, k)) return go(structure(k, i), ['And the costs?', 'What are the risks?', 'Ideas to solve it?', 'How do I close it?']);
  if (Object.hasOwn(LABEL, k)) {
    if (/^(?:profit|sales|cost|growth|ops)$/.test(k)) { const f = FOUND.find(([re]) => re.test(q)); if (f) return go(f[1](k, i), ['What should I ask next?', 'Ideas to solve it?', 'How do I close it?']); }
    if (/ (?:pros|cons|advantages?|disadvantages?|benefits?|upsides?|for and against) /.test(q)) { const what = [[/ (?:cut\w*|lower\w*|reduc\w*|drop\w*|discounts?|cheaper) .*prices? | prices? (?:cuts?|down|discounts?) /, 'cut'], [/ (?:prices?|pricing) /, 'price'], [/ (?:acqui\w*|merg\w*|takeover|buying) /, 'ma'], [/ (?:outsourc\w*|in house|own) /, 'make'], [/ (?:new products?|launch\w*) /, 'npl'], [/ (?:new (?:markets?|country|city|region)|enter\w*|expan\w*) /, 'entry'], [/ (?:invest\w*|machines?|automat\w*) /, 'invest']].find(([re]) => re.test(q))?.[1], [a, b] = PROCON[what || k] || PROCON.any; return go(line('**For it:**', ...a.map(x => '- ' + x), '**Against it:**', ...b.map(x => '- ' + x), 'Then say which side weighs more for this client, and what would change your mind.'), ['What are the risks?', 'How do I close it?', ty]); }
    if (/ (?:how much|worth it|worth|valuation|how big (?:is|would|will|can) (?:the )?(?:saving|savings|effect|impact|gain)|what price|size (?:of )?the (?:prize|impact|effect)) /.test(q)) return go(HOWBIG.find(([re]) => re.test(k))[1](), ['What are the risks?', 'How do I close it?', ...(k === 'ma' ? ['Synergies', 'EV/EBITDA multiple'] : k === 'price' ? ['Value-based pricing'] : ['Break-even point'])]);
  }
  const hit = Object.hasOwn(LABEL, k) && DEEP.find(([re]) => re.test(q)); if (!hit || / (?:what (?:is|are|does)|define|definition|formula|meaning|difference|vs|test|quiz) /.test(q) && !/ what (?:is|are) (?:the )?(?:risks?|costs?|options?|next|ideas?|solutions?) $/.test(q)) return null;
  return say(hit[1](k, i), { k: i?.name || TYPES.find(t => t[0] === k)?.[1] || 'Case structure', s: 'hu', z: whole, les: topic(TYPES.find(t => t[0] === k)?.[1])?.les, c: ['And the costs?', 'And the revenue?', 'What are the risks?', 'Ideas to solve it?', 'How do I close it?'].filter(c => !hit[0].test(' ' + words(c).join(' ') + ' ')).slice(0, 4) });
}

/* ---- the page you are on ---- */
// Sales in money that stand still while profit falls: total costs are up, but the reason can be a discount or the mix. However it’s put, that answer has to come.
const STILL = '(?:flat|steady|constant|stable|unchanged|same|stagnant|(?:(?:has|have|had|did|do|does|is|are) ?n ?t|hasnt|havent|didnt|not|never|hardly|barely) (?:\\w+ )?(?:chang\\w+|mov\\w+|grow\\w*|grew|fall\\w*|fell|drop\\w*|declin\\w*|down))', TAKE = '(?:sales|revenues?|turnover|top ?line)', LESS = '(?:fall\\w*|fell|declin\\w*|drop\\w*|decreas\\w*|down|shrink\\w*|shrunk|shrank|lower\\w*|less|los\\w+|worse\\w*|slip\\w*|erod\\w*|squeez\\w*|low|halved|reduc\\w*|hurt\\w*|cut\\w*)';
const flatRe = [`${TAKE} (?:\\w+ ){0,4}?${STILL}`, `(?:same|flat|steady|constant|stable|unchanged|stagnant) (?:\\w+ )?${TAKE}`, 'sold (?:for )?(?:exactly )?(?:the )?same'].join('|'), lessRe = `(?:profits?|profitability|margins?|earnings|bottom ?line) (?:\\w+ ){0,4}?${LESS}|${LESS} (?:\\w+ ){0,2}?(?:profits?|profitability|margins?|earnings|bottom ?line)`;
const flatSales = q => new RegExp(` (?:${flatRe}) `).test(q) && (new RegExp(` (?:${lessRe}) `).test(q) || / (?:problem|issue|cause|reason) (?:\w+ ){0,6}(?:sales|revenues?|selling) side /.test(q) || / (?:costs?|expenses?) /.test(q) && / (?:problem|issue|driver|drivers|reason|cause|side|must|only|always|because|mean|means|so|therefore|fault|blame|culprit) /.test(q));
const FLATLY = 'Sales are flat in money, so total costs have gone up. That’s where the loss shows, but the cause can still be a discount that brought in more buyers, or a shift to products that earn less. So ask for units sold, the average price and the cost of a unit before you call it a cost problem.';
const oddCase = () => say(structure('any', null), { k: 'Unconventional cases', s: 'h', z: 'C~any~', les: 'unconventional', c: ['Ideas to solve it?', 'What are the risks?', 'How do I close it?', 'Unconventional cases'], unsure: true });
const NUDGE = {
  clarify: ['a short summary in your own words, and two to four questions that make the problem smaller', 'Say the problem in one sentence. Then ask what the goal is in numbers, and whether rivals have the same problem. Which third question would change your plan here?'],
  structure: ['three or four branches that don’t overlap, in the words of this case, and where you’d start', 'Write down the decision the client has to make. Which three questions must be answered before anyone can decide? Those are your branches.'],
  analysis: ['what the number means for the client’s question, not only the number itself', 'Compare each figure with something: last year, a rival, another region. Which one stands out most, and what follows from it?'],
  maths: ['the formula in words first, clean steps with units, a check, and what the result means', 'Write the formula in words before you touch a number. Which figures on the screen fill it? Watch days, months and years.'],
  insight: ['ideas in two or three groups, made for this client, and your favourite at the end', 'Make two boxes first, for example “quick” and “lasting”. Then put yourself in the place of a customer, and of someone who works there.'],
  synthesis: ['the answer first, two or three reasons with numbers, a risk, and the next step', 'Start with “I recommend…”. Then ask yourself which two numbers from this case would convince a busy boss.'],
  communication: ['a clear line: first the answer, then the reasons, one after another', 'Say how many points you have, then name them one by one.']
};
const TRAIN = { clarify: 'Take three case prompts from Practice and do only the opening: one sentence of summary and three questions. Two minutes each.', structure: 'Do five structure drills, and say aloud why the best tree is better.', analysis: 'Do three chart drills. For each, say the message in one sentence before you look at the answers.', maths: 'Do one maths sprint a day for a week, and say the formula aloud before each sum.', insight: 'Take one shop you know. Two minutes: ideas for more customers, then two minutes for a bigger bill per customer.', synthesis: 'Close five old cases in 60 seconds each, out loud: answer, two reasons with numbers, risk, next step.', communication: 'Record one answer with your phone, listen, and say it again in half the words.' };
const SKILL = { clarify: 'clarifying', structure: 'structuring', analysis: 'analysis', maths: 'maths', insight: 'insight', synthesis: 'synthesis', communication: 'communication' };
const PAGE_TYPE = { profitability: 'Profitability framework', cost: 'Cost reduction', 'market-entry': 'Market entry framework', npl: 'New product framework', pricing: 'Pricing framework', growth: 'Growth strategy', ma: 'Mergers and acquisitions', unconventional: 'Unconventional cases', guesstimate: 'Guesstimate' };
const SITE = { clarifying: 'clarify', structuring: 'structure', math: 'maths' }, skillOf = id => SITE[id] || id || '';   // the names the site uses
const CASE_KIND = { profitability: 'profit', cost: 'cost', 'market-entry': 'entry', npl: 'npl', pricing: 'price', growth: 'growth', ma: 'ma' };
const LESSON_DRILL = { clarify: 'clarify', structure: 'mece', analysis: 'analysis', maths: 'm-mental', insight: 'synthesis', synthesis: 'synthesis', communication: 'dos' };
const say = (t, o = {}) => ({ t, k: '', s: '', c: [], ...o });
const bits = t => String(t).split(/\n+|(?<=[.!?]) (?=[A-Z₹“])/).map(x => x.trim()).filter(Boolean);
const leads = (t, n = 4) => String(t).split(/\n+/).map(x => bits(x)[0]).filter(Boolean).slice(0, n);   // the first sentence of every paragraph
const working = t => bits(t).filter(x => nums(x).length > 1 && /[=×÷%]|\b(?:is|are|so|of|times|makes|leaves|less|more|instead|costs?|brings?|earns?)\b/i.test(x));
const listed = a => a.map(x => '- ' + x);
// The case that is open, as far as the student has come: each step with its skill, the question, the strong answer and the coach’s note.
function onCase(q, page, thisOne) {
  const has = re => re.test(q), ss = page.steps || [], by = id => ss.filter(x => skillOf(x.s) === id), end = ss[ss.length - 1]; if (!end) return null;
  const biz = page.industry ? industry(find(read(page.industry)))?.t || null : null, note = x => x.n ? `**The coach’s note:** ${x.n}` : '', ty = PAGE_TYPE[page.topic], c = [...(page.over ? ['What can I learn from this case?'] : []), 'Show me the maths of this case', ...(ty ? [ty] : []), 'Test me'];
  const about = thisOne || has(/ (?:candidate|strong|they|he|she|answer|case|step|so far) /) || q.trim().split(' ').length < 5;
  if (page.over && has(/ (?:lose|lost|worst|weak\w*|ground|improve|go wrong|went wrong|badly) /)) {
    const own = ss.filter(x => x.r != null || x.off), low1 = own.sort((a, b) => (a.r ?? 3) - (a.off ? 1 : 0) - ((b.r ?? 3) - (b.off ? 1 : 0)))[0]; if (!low1) return null; const id = skillOf(low1.s);
    return say(line(`${low1.off ? 'Your number was off' : 'You gave yourself the lowest mark'} at this step: “${low1.i}”. That’s ${SKILL[id] || 'this skill'}.`, 'The strong answer in short:', ...listed(leads(low1.a, 3)), note(low1), TRAIN[id] ? `**Exercise:** ${TRAIN[id]}` : ''), { les: LESSON_DRILL[id], c });
  }
  if (has(/ (?:learn\w*|takeaways?|remember|notes?|main points?|key points?|lessons?) /) && about) {
    const pts = page.over && page.take?.length ? page.take : ss.filter(x => x.n).map(x => x.n); if (pts.length) return say(line(page.over ? 'This is what the case teaches:' : 'The coach’s notes so far:', ...listed(pts.slice(0, 5))), { c: c.slice(page.over ? 1 : 0) });
  }
  if (has(/ (?:maths?|mathematics|sums?|calculations?|calculate\w*|working) /) && about) {
    const all = by('maths').length ? by('maths') : ss, out = all.map(x => working(x.a).slice(0, 5)).filter(a => a.length); if (!out.length) return page.over ? null : say(line('There’s no sum in this case so far.', page.hold && page.skill === 'maths' ? `For the one you’re on: ${NUDGE.maths[1]}` : 'When one comes, say the formula in words first, then put the numbers in.'), { k: 'Case maths', les: 'm-mental', c: ['Case maths', ...(ty ? [ty] : []), 'Give me a nudge for this step'] });
    return say(line(page.over ? 'The sums of this case, one after another:' : 'The sums so far:', ...out.slice(-3).flatMap((a, i) => [`**${out.length > 1 ? `Sum ${Math.max(0, out.length - 3) + i + 1}` : 'The sum'}**`, ...listed(a)]), 'If one line isn’t clear, select it on the page and press “Ask about this”. Or type the sum here.'), { k: 'Case maths', les: 'm-mental', c: ['Case maths', ...(ty ? [ty] : []), 'Test me'] });
  }
  if (has(/ (?:else|another|other|different\w*) /) && has(/ (?:structur\w*|framework|tree|way|approach\w*) /) && page.over && CASE_KIND[page.topic]) return say(line('Another way into the same case:', structure(CASE_KIND[page.topic], biz)), { k: ty, z: `C~${CASE_KIND[page.topic]}~${biz?.name || ''}`, les: topic(ty)?.les, c: ['And the costs?', 'What are the risks?', 'How do I close it?'] });
  if (has(/ (?:structur\w*|framework|tree|opening|opened) /) && about && by('structure')[0]) { const x = by('structure')[0]; return say(line('The strong answer built it like this:', ...listed(leads(x.a)), note(x), `**What makes a structure good:** ${NUDGE.structure[0]}.`), { k: ty || '', les: 'mece', c }); }
  if (has(/ (?:recommend\w*|close|closing|closed|conclusion|ending|synthesis|final) /) && about && by('synthesis').length) { const x = by('synthesis').at(-1); return say(line('The strong answer closed like this:', ...listed(leads(x.a)), note(x), `**What makes a closing good:** ${NUDGE.synthesis[0]}.`), { k: 'Recommendation', les: 'synthesis', c }); }
  if (has(/ (?:answer|candidate|last|previous|strong|good|simpler|simple|explain) /) && about && (!page.hold || has(/ (?:last|previous|strong|candidate) /))) { const id = skillOf(end.s); return say(line(page.over ? 'The last strong answer in short:' : 'The last strong answer in short:', ...listed(leads(end.a)), note(end), NUDGE[id] ? `**What the step asks for:** ${NUDGE[id][0]}.` : ''), { les: LESSON_DRILL[id], c }); }
  return null;
}
// Looks the question up in the text of the page itself, as far as the student can see it.
function fromPage(ws, page, least = 2, over = .6) {
  const want = [...new Set(ws.filter(w => !STOP.has(w) && (least < 2 || !LOOSE.has(w))))]; if (want.length < least || !page.see?.length) return null;
  const weight = w => Math.log(1 + 600 / (1 + (DF.get(w) || 0))), all = want.reduce((a, w) => a + weight(w), 0);
  const best = page.see.flatMap(t => bits(t)).filter(t => t.length > 25 && t.length < 420).map(t => { const have = new Set(read(t)); const hit = want.filter(w => have.has(w)); return { t, n: hit.length, v: hit.reduce((a, w) => a + weight(w), 0) / all }; }).filter(x => x.n >= least && x.v >= over).sort((a, b) => b.v - a.v || a.t.length - b.t.length).slice(0, 3);
  return best.length ? say(line('This page says:', ...listed(best.map(x => x.t))), { c: ['Explain this in simple words', 'Test me'] }) : null;
}
function onPage(raw, ws, page) {
  const q = ' ' + words(raw).join(' ') + ' ', has = re => re.test(q), k = page.kind;
  const thisOne = has(/ (?:this|here|it|page|lesson|step|above|line|chart|case|these) /) || ws.filter(w => !STOP.has(w)).length < 2;
  if (k === 'lesson') {
    const tt = ofLesson(page.id), les = page.id;
    if (has(/ (?:summar\w+|main (?:point|idea|thing)\w*|key (?:point\w*|takeaway\w*)|(?:most )?important (?:point|thing|part|idea)\w*|in short|tl ?dr|what is this (?:lesson|page)) /) || (thisOne && has(/ (?:explain|simple\w*|mean\w*|understand|clear|about) /) && !find(ws).length)) {
      if (tt.length) { const show = tt.slice(0, 4); return say(line(`“${page.title}” in short:`, ...show.map(t => `- **${t.name}:** ${t.def[0].split(/(?<=[.!?]) (?=[A-Z])/).slice(0, 2).join(' ')}`), tt.length > 4 ? `There’s also ${tt.slice(4, 8).map(t => low(t.name)).join(', ')}. Ask me about any of them.` : 'Which one shall I explain with an example?'), { k: show[0].name, s: 'd', les, c: [...show.slice(0, 3).map(t => t.name), 'Test me on this'] }); }
      const pts = (page.points || []).slice(0, 5); if (pts.length) return say(line(`“${page.title}” in short:`, ...pts.map(p => '- ' + p)), { les, c: ['Test me on this'] });
    }
    if (thisOne && has(/ (?:example|numbers) /) && !find(ws).length && tt.length) { const t = of(Math.random, tt.filter(x => x.e.length).length ? tt.filter(x => x.e.length) : tt); return { ...put(t, 'e', `Take ${low(t.name)}. ${t.def[0]}`), les, c: chips(t, 'de') }; }
    if (has(/ (?:interviewer|test|come up|used in|use) /) && thisOne && !find(ws).length && tt.length) { const u = tt.filter(x => x.u.length).slice(0, 3); return say(line('This is how it comes up:', ...u.map(t => `- **${t.name}:** ${t.u[0].split(/(?<=[.!?]) (?=[A-Z])/).slice(0, 2).join(' ')}`)), { k: u[0]?.name || '', s: 'u', les, c: ['Test me on this', ...u.slice(0, 2).map(t => t.name)] }); }
  }
  if (k === 'play') {
    const n = NUDGE[page.skill], ty = topic(PAGE_TYPE[page.topic]);
    if (n && !has(/ (?:last|previous|strong|candidate|so far) /) && (has(/ (?:nudge|hint|help|stuck|start|idea|begin|what (?:should|do|can) i|how (?:should|do|can) i) /) || has(/ (?:answer|solution|result) /)) && (thisOne || ws.filter(w => !STOP.has(w)).length < 3)) {
      const hold = has(/ (?:answer|solution|solve) /) ? 'I won’t give the answer away before you’ve tried, but here’s a nudge.\n' : '';
      return say(line(hold + n[1], page.skill === 'structure' && ty?.h.length > 2 ? `One branch to begin with: ${ty.h[page.topic === 'profitability' ? 1 : 0][0].toLowerCase() + ty.h[page.topic === 'profitability' ? 1 : 0].slice(1)}. What are the others?` : ''), { k: ty?.name || '', s: '', c: ['What is the interviewer looking for here?', ...(ty ? [ty.name] : [])] });
    }
    if (n && has(/ (?:looking for|expect\w*|want\w*|good answer|score\w*) /) && !has(/ (?:last|previous) /)) return say(`At this step they want ${n[0]}.`, { k: ty?.name || '', c: ['Give me a nudge for this step', ...(ty ? [ty.name] : [])] });
  }
  if (k === 'play' || k === 'mock' || (k === 'score' && !has(/ (?:opening|begin|fix|exercise) /))) { const a = onCase(q, page, thisOne); if (a) return a; }
  if (k === 'score' && !find(ws).some(h => !h.loose && h.n > 1)) {
    const show = (re, a, head) => has(re) && a?.length ? say(line(head, ...a.length > 1 ? listed(a.slice(0, 5)) : a), { c: ['What should I fix first?', 'How do I give a recommendation?'] }) : null;
    const a = show(/ (?:miss|missed|missing|forgot|forget) /, page.missed, 'This is what was missing:') || show(/ (?:strengths?|went well|did well|good at|liked) /, page.good, 'This went well:') || show(/ (?:model|ideal|best|sample|right|correct|better) (?:\w+ )?(?:solution|approach|answer|structure) | (?:solution|solve) /, page.model, 'The model approach for this case:'); if (a) return a;
  }
  if (k === 'score' && has(/ (?:opening|open|start|begin) /) && page.prompt) return say(line('A good opening has three parts:', '1. The problem in one sentence, in your own words', '2. The goal in numbers: “So we want to … by …, is that right?”', '3. Two or three questions that make the problem smaller, then “May I take a minute for my structure?”', `**For this case:** “${page.prompt.split(/(?<=[.!?]) /).slice(0, 2).join(' ')}” Say that in fifteen of your own words. Then ask how success is measured, and whether rivals see the same.`), { k: 'How to start a case', les: 'flow', c: ['Clarifying questions', 'Test me'] });
  if ((k === 'score' || k === 'progress') && page.weak) {
    const w = page.weak, name = SKILL[w.id];
    if (has(/ (?:fix|work on|improve|first|focus|better|practi[cs]e|exercise|weak\w*|train|beat) /) && !has(/ how (?:many|much|long|often) /)) return say(line(`Start with **${name}**. ${k === 'score' ? `It was your lowest skill here, at ${w.v} out of 5.` : `It’s your lowest skill lately, at ${w.v} out of 5.`}`, page.fix ? `From the scorecard: ${page.fix}` : '', `**Exercise:** ${TRAIN[w.id]}`, `What good looks like: ${NUDGE[w.id][0]}.`), { les: LESSON_DRILL[w.id], c: ['How many cases should I practise?', 'Test me'] });
    if (has(/ (?:ready|real interview) /)) return say(line(page.avg >= 3.8 ? `Your average is ${page.avg} out of 5, which is solid. Do two or three interviews out loud with someone you don’t know, and you’ll feel ready.` : `You’re getting there: ${page.avg} out of 5 on average. Most people feel ready when every skill is at 3.5 or more, several times in a row.`, `The skill that holds you back most is ${name}. ${TRAIN[w.id]}`), { les: LESSON_DRILL[w.id], c: ['How many cases should I practise?'] });
  }
  if (k === 'progress' && !page.weak && has(/ (?:fix|work on|improve|first|focus|better|practi[cs]e|weak\w*|start|ready|real interview) /) && !has(/ how (?:many|much|long|often) /)) return say(line('Play one case first, so there’s something to look at. Take a written case at the easy level: at the end you see your score in each skill.', 'Then this page tells you which one to work on next.'), { k: 'How to practise', c: ['How do the written cases work?', 'How do points work?', 'How many cases should I practise?'] });
  if (k === 'books' && has(/ (?:which|start|first|best|recommend\w*) /)) return say(line('Two or three are enough. Take recent ones you can open for free:', ...(page.free || []).slice(0, 3).map(x => '- ' + x), 'Read their first chapter on method, then do the cases in order of difficulty. Always try a case before you read its solution.'), { k: 'Casebooks', s: 'd', les: 'casebook-use', c: ['Practising with a partner', 'How many cases should I practise?'] });
  if (k === 'finder' && has(/ (?:which|first|start|recommend\w*) /) && !has(/ types? /)) return say('Take the type you find hardest, at the easy level, and do two of them. Then one level up. After that, mix types, because in a real interview nobody tells you which one it is.', { k: 'How to practise', c: ['Case types', 'How many cases should I practise?'] });
  if (k === 'drill') {
    const d = page.page, named = find(ws).some(h => !h.loose && h.a.filter(w => !STOP.has(w)).length > 1), way = !named && page.why?.length;
    if (d === 'list' && has(/ (?:which|first|start|recommend\w*|should) /)) return say(line(page.weak ? `Your lowest skill lately is **${SKILL[page.weak.id]}**, so start there. ${TRAIN[page.weak.id]}` : 'Start with **structures**, because everything else in a case hangs on them. Then charts, then a guesstimate.', 'A maths sprint takes two minutes. Do one every day, whatever else you train.'), { c: ['Case structure', 'Exhibits', 'Guesstimate', 'Test me'] });
    if (way && has(/ (?:why|better|best|weaker|wrong|right|correct) /)) return say(line(`**The best one:** ${page.why[0]}`, page.why.length > 1 ? '**The weaker ones:**' : '', ...listed(page.why.slice(1))), { k: d === 'structure' ? 'Case structure' : 'Exhibits', les: d === 'structure' ? 'mece' : 'm-charts', c: d === 'structure' ? ['How would I say this out loud?', 'MECE', 'Test me'] : ['So what', 'Chart types', 'Test me'] });
    if (has(/ (?:out loud|aloud|say (?:this|it)) /)) return d === 'structure' ? say(line(page.best?.length ? `“I’d like to look at ${page.best.length === 2 ? 'two' : page.best.length === 3 ? 'three' : 'a few'} things: ${page.best.map(low).join(', ').replace(/, ([^,]*)$/, ' and $1')}. I’d start with ${low(page.best[0])}, because …”` : '“I’d like to look at three things: …, … and …. I’d start with the first, because …”', 'Name all the branches first, then go into the first one. Look at the interviewer while you say it, and stop: they may want to add something.'), { k: 'Case structure', les: 'mece', c: ['MECE', 'Communication', 'Test me'] }) : say(line('“I’ll go in four steps: how many people, what share of them, how often, and then a check.” Then one number at a time, with a reason, and round it.', 'Pause after the steps, so the interviewer can agree. At the end say whether the result feels right: per person, or per shop and day.'), { k: 'Guesstimate', les: 'g-method', c: ['Assumptions', 'Sanity check'] });
    if (d === 'structure' && !named && has(/ (?:good|structure|start|tree|branches) /) && page.hold) return say(line(NUDGE.structure[1], 'Then check each tree on the screen: do two branches overlap, is something big missing, and does it use the words of this question?'), { k: 'Case structure', s: '', les: 'mece', c: ['MECE', 'Issue tree'] });
    if (d === 'exhibit' && page.how && has(/ (?:sum|calculat\w*|maths?|step by step|solve) /)) return say(line('Step by step:', page.how), { k: 'Case maths', les: 'm-mental', c: ['Percentages', 'Dividing fast'] });
    if (d === 'exhibit' && !named && has(/ (?:ask|next) /)) return say(line('After any chart, one sentence with the message, then the question it raises:', '- Something changed? Ask why, and whether rivals see the same', '- One part is different? Ask what’s special about it', '- It looks good? Ask what it costs, or whether it lasts'), { k: 'So what', les: 'm-charts', c: ['So what', 'Test me'] });
    if (d === 'exhibit' && !named && has(/ (?:chart|look|read|start|graph) /)) return say(line('Go from the frame to the message:', '- Title, axes and units', '- The biggest value and the biggest change', '- The one that doesn’t fit the pattern', page.hold ? 'Now say in one sentence what it means for the question above. Then look at the options.' : 'Then say in one sentence what it means for the client.'), { k: 'Exhibits', s: 'dh', les: 'm-charts', c: ['Chart types', 'So what'] });
    if (d === 'guess' && !page.hold && has(/ (?:another|other|different|else) /)) return say(line(/demand|people|household/i.test(page.way || '') ? 'Come from the other side: how many places sell it, how many one of them sells on a normal day, and times the days it’s open.' : 'Come from the other side: how many people there are, which share uses it, and how often.', 'If both ways end up within a factor of two, you can trust the number. If not, say which one you believe more, and why.'), { k: 'Top-down and bottom-up', les: 'g-approach', c: ['Sanity check', 'Assumptions'] });
    if (d === 'guess' && page.hold && has(/ (?:start|approach|demand|supply|capacity|way|how) /) && thisOne) return say(line(`**${page.way || 'Pick one way'}** fits here.`, /demand/i.test(page.way || '') ? 'Start with the people, take the share who do it, then how often and how much.' : /stock|life|replac/i.test(page.way || '') ? 'Start with how many are in use, then divide by the years one lasts.' : 'Start with what the place can handle in an hour, then ask how full it is during the day.', 'Write the chain in words first. Then the numbers are the easy part.'), { k: 'Guesstimate', s: '', les: 'g-method', c: ['Top-down and bottom-up', 'Assumptions'] });
    if (d === 'maths' && !page.hold && has(/ (?:more|another|similar) /)) { const z = askSum(SUM_OF.get(pickOne(['Percentages', 'Multiplying fast', 'Dividing fast', 'Fractions'].filter(x => SUM_OF.has(x))))); return { ...z, t: line('One at a time. Here’s the first:', z.t) }; }
    if (d === 'maths' && thisOne && has(/ (?:method|how|solve|fits?|explain|slow\w*|step\w*) /)) return page.how ? say(line('Step by step:', page.how), { k: 'Case maths', les: 'm-mental', c: ['Percentages', 'Multiplying fast'] }) : say('Look for the simplest pair first: can you take out zeros, use 10% or 25%, or round one number up and correct afterwards? Say the steps aloud, then type the result.', { k: 'Case maths', les: 'm-mental', c: ['Percentages', 'Multiplying fast', 'Dividing fast'] });
  }
  return null;
}

/* ------------------------------ the conversation ------------------------------ */
// What the last answer was about, from the code that was saved with it: topic | parts shown | what is open | lesson.
const code = o => [o.k || '', o.s || '', o.z || '', o.les || ''].join('|').slice(0, 300);
const decode = s => { const [k = '', p = '', z = '', les = ''] = String(s || '').split('|'); return { k, s: p, z, les }; };
const R = { cmp: / (?:vs|versus|difference|differences|differ|differs|different|compare|comparison|compared|distinguish|or|instead|same|equal|similar|rather) /, formula: / (?:formula|calculate|calculated|calculating|calculation|compute|equation|work out|derive|find out) /, ex: / (?:example|examples|instance|illustrate|illustration|numbers) /, use: / (?:why|when|use|used|using|apply|applied|important|importance|matter|matters|useful|purpose|relevant|interviewer|in a case|in cases) /, warn: / (?:mistake|mistakes|pitfall|pitfalls|trap|careful|avoid|caution|limitation|limitations|disadvantage|disadvantages|drawback|drawbacks|problem with|go wrong|outdated|old|dated|criticism|criticised|criticized|weakness|weaknesses|limits|still (?:valid|relevant|used)) /, how: / (?:steps|step by step|approach|how (?:do|does|to|can|should|would|could) (?:i|we|you|one|to)?|ways|improve|increase|reduce|lower|raise|structure|framework|types|kinds|parts|list) /, simple: / (?:simple|simpler|simply|easier|easy words|eli5|like i am (?:five|5|a child)|layman\w*|slowly|in other words|not (?:clear|get|understand|got)|confus\w+|(?:do|did|could|can) not (?:get|understand|follow)|unclear|lost me) /, more: / (?:more|detail|details|detailed|elaborate|deeper|go on|continue|expand|further|what else) /, test: / (?:test|quiz|question|sum|exercise|problem|check) (?:me|to|for me|on)|(?:ask|give|set) me (?:a|an|some|one|another|three|two|more) (?:\w+ )?(?:question|questions|sum|sums|exercise|exercises|problem|problems|quiz|test)|test me|quiz me|practice question|another question|next question|one more question /, yes: /^ (?:yes|yeah|yep|sure|ok|okay|please|yes please|go ahead|do it|haan|ha|why not) $/, no: /^ (?:no|nope|no thanks|not now|later|nahi) $/, give: / (?:do not know|no idea|give up|i give up|tell me|show me|skip|pass|solution|the answer|what is the answer) / };
const NEWS = /\b(?:today|current|currently|latest|right now|this (?:week|month|year)|20(?:2[4-9]|3\d)|ceo|founder|founded|salary|salaries|stipend|package|stock price|share price|news|cut-?off|deadline|visa)\b/i;
const OFFSITE = /\b(?:weather|temperature|joke|poem|song|recipe|cook|football score|cricket score|who won|movie recommend|girlfriend|boyfriend|horoscope|translate|write (?:me )?(?:an? )?(?:email|essay|code|program)|python|javascript|lottery|bitcoin price|which stock|stock tip|invest my|should i (?:buy|sell|invest))\b/i;
const pickOne = a => a[Math.floor(Math.random() * a.length)];

const FIELD_OF = [[/ (?:financ\w*|accounting|investment) /, 'Finance'], [/ (?:strateg\w*) /, 'Strategy'], [/ (?:marketing|pricing|customers?) /, 'Customers and pricing'], [/ (?:operations?|supply chain) /, 'Operations and costs'], [/ (?:industr\w+|economics?) /, 'Economics']];
const askSum = (id, seed = 1 + Math.floor(Math.random() * 99998)) => { const z = sumOf(id, seed); return say(line(z.q, '', 'Take your time, then type the number.'), { k: z.t, z: `s.${id}.${seed}`, c: ['Show me the solution'] }); };
function quizFor(t, page, q = '') {
  const seed = 1 + Math.floor(Math.random() * 99998), field = FIELD_OF.find(([re]) => re.test(q))?.[1], sums = / (?:maths?|mathematics|sums?|calculations?|numbers?|numerical|quantitative) /.test(q), id = sums ? pickOne(Object.keys(SUMS)) : t && !field && SUM_OF.get(t.name);
  if (field) t = null; if (id && (sums || Math.random() < .75)) return askSum(id, seed);
  const pool = t ? [t, ...t.see.map(topic).filter(Boolean)] : field ? T.filter(x => x.group === field) : page?.kind === 'lesson' && ofLesson(page.id).length ? ofLesson(page.id) : T.filter(x => x.group !== 'Case interviews' && x.les), ok = pool.filter(x => x.def.length && x.def[0].length > 40 && !/ vs /.test(x.name) && !/^Guesstimate:/.test(x.name)), x = ok.length ? (t && ok.includes(t) && Math.random() < .5 ? t : pickOne(ok)) : pickOne(T.filter(y => y.les === 'pnl')), r = riddle(x, seed);
  return say(line('Which idea is this?', '', `“${r.text}”`), { k: x.name, z: `r.0.${seed}`, c: r.o });
}
function quizCheck(st, raw, ws) {
  const [kind, id, seed] = st.z.split('.'), q = ' ' + words(raw).join(' ') + ' ';
  if (kind === 'x') { if (!Object.hasOwn(SUMS, id) || nums(raw).length || !/ (?:solution|solve|how|why|explain|steps?|again|simpl\w+|understand|working) /.test(q) || / (?:in a case|use it) /.test(q)) return null; const z = sumOf(id, +seed), t = topic(z.t); return say(line(t?.f.length ? PART.f(t) : '', '**With the numbers of the question:**', z.how, t?.x.length ? PART.x(t) : ''), { k: z.t, s: 'q', z: st.z, les: t?.les, c: ['Another one', 'How do I use it in a case?'] }); }
  if (kind === 's' && Object.hasOwn(SUMS, id)) {
    const z = sumOf(id, +seed), t = topic(z.t), next = { k: z.t, s: 'q', z: `x.${id}.${seed}`, les: t?.les, c: ['Another one', 'How do I use it in a case?', ...(t?.see.slice(0, 1) || [])] };
    if (nums(raw).length || window.CK_SIM.numbers(raw).length) return judge(z, raw) ? say(line(pickOne(['Right!', 'Exactly.', 'Yes, that’s it.']), z.how), next) : say(line('I get something else. This is my way:', z.how, 'Compare it with yours line by line. Which step differs?'), { ...next, c: ['Another one', 'Explain it more simply'] });
    if (R.give.test(q) || R.simple.test(q)) return say(line('This is how it goes:', z.how), next);
  }
  if (kind === 'r' && topic(st.k)) {
    const t = topic(st.k), r = riddle(t, +seed), hit = R.give.test(q) || R.no.test(q) ? null : find(ws)[0], said = r.o.find(n => n.toLowerCase() === raw.trim().toLowerCase()) ? topic(raw.trim()) : hit?.t, next = { k: t.name, s: 'd', les: t.les, c: ['Another one', ...(t.e.length ? ['Give me an example'] : []), 'How do I use it in a case?'] };
    if (said === t || hit?.or?.includes(t)) return say(line(pickOne(['Right!', 'Exactly.', 'Yes, that’s the one.']), t.e.length ? PART.e(t) : t.u.length ? PART.u(t) : ''), { ...next, s: 'de' });
    if (said && (r.o.includes(said.name) || !/ (?:what|how|why|explain|difference|example) /.test(q))) return say(line(`I was thinking of **${t.name}**. ${said.name === t.name ? '' : `**${said.name}** is close, but it’s something else: ${said.def[0]}`}`), next);
    if (R.give.test(q)) return say(line(`It’s **${t.name}**.`, PART.e(t) || PART.u(t)), next);
  }
  return null;
}
function another(t) {   // a fresh example with new numbers
  const id = SUM_OF.get(t.name); if (!id) return null; const z = sumOf(id, 1 + Math.floor(Math.random() * 99998));
  return say(line(z.q.replace(/\s*(?:How many|What|About how|By how|How long|How well|How big|In about)[^.?]*\?$/, '').trim(), z.how.split('\n').map(x => '- ' + x).join('\n')), { k: t.name, s: 'e', les: t.les, c: ['Another example', 'Test me on this', ...t.see.slice(0, 1)] });
}
const industry = h => h.find(x => x.t.n);
function business(ws) { let best = null; ws.forEach((w, i) => { for (const h of START.get(w) || []) if (h.t.n && h.a.every((x, k) => x === ws[i + k]) && (!best || h.a.length > best.a.length)) best = h; }); return best; }

// What has to be settled before anything else: no answers to an open drill, what the page says about something, and training for the weakest skill.
const HINT = { structure: 'how do i start this tree', exhibit: 'how do i read this chart', guess: 'how do i start this', maths: 'which method fits this' };
function first(raw, q, ws, page, n) {
  if (page.kind === 'drill' && page.hold && HINT[page.page] && n < 4 && !/\d{2}/.test(raw) && / (?:right|correct|best|answer|solution|solve|result|number|tell me|which (?:one|tree|option)) /.test(q) && !/ (?:mece|assumption\w*|good|out loud|percentages?) /.test(q)) { const o = onPage(HINT[page.page], [], page); if (o) return { ...o, t: 'I won’t give it away before you’ve tried, but this helps:\n' + o.t }; }
  const says = / (?:says?|said|saying|mention\w*|wrote|written|told|tell) (?:\w+ ){0,2}(?:about|on|regarding) (.+)$/.exec(q); if (says && page.see?.length) { const o = fromPage(cut(says[1]), page, 1); if (o) return o; }
  if ((page.kind === 'score' || page.kind === 'progress') && page.weak && / (?:weak\w*|exercise|lowest) /.test(q)) return onPage(raw, ws, page);
  // your own numbers for the next match and the next position (versus.js)
  const mine = page.goal && ws.length < 13 && !/ (?:market|share|client|customers?|pitch|consulting|offer) /.test(q) && [['The next match', / (?:beat|win)(?: $| (?:my|it|myself|again|this|next|last|best|a match|the (?:next|last|best|match)) )/, 'win'], ['Your position', / (?:level up|move up|promoted|next (?:level|position)|my (?:level|position|rank)|(?:level|position|rank) am i) /, 'up']].find(x => page.goal[x[2]] && x[1].test(q));
  if (mine) return { ...say(page.goal[mine[2]], { k: mine[0], s: 'd' }), c: ['How do points work?', ...(topic(mine[0])?.see.slice(0, 2) || [])] };
  return null;
}
// “What does that mean?” about a line that was selected on the page: first a sum in it, then the terms in it, then what the lesson is about.
function line1(quote, q, page) {
  const ws = read(quote), hits = find(ws).filter(h => !h.loose), mine = page.kind === 'lesson' ? ofLesson(page.id) : [], w = h => h.w + (mine.includes(h.t) ? 2 : 0), [a, b] = [...new Set(hits.sort((x, y) => w(y) - w(x)).map(h => h.t))], near = !a && mine.map(t => [t, cover(ws, t, [])]).sort((x, y) => y[1] - x[1])[0], t = a || (near && near[1] >= .34 ? near[0] : null);
  if (!t) return null; const p = R.ex.test(q) ? 'de' : t.h.length ? 'dh' : 'dfe';
  return { ...put(t, p, `That line is about ${quoteName(t)}.`), ...(b ? { t: line(put(t, p, `That line is about ${quoteName(t)}.`).t, `It also touches ${quoteName(b)}: ${b.def[0]}`) } : {}), c: [...chips(t, p).slice(0, 3), ...(b ? [b.name] : [])] };
}
// The topic about each part of the site.
const THIS = { talk: 'Discussion', inbox: 'Feedback', privacy: 'Privacy', interview: 'Live interview', account: 'Your account', hub: 'Written cases', home: 'CaseKraft', overview: 'CaseKraft', learn: 'CaseKraft', books: 'Casebooks', finder: 'Casebooks', drill: 'Drills', progress: 'Your progress', play: 'Written cases', score: 'Scorecard', recap: 'Scorecard' };
function ask({ text, quote = '', state = '', page = {} }) {
  page = { ...page, skill: skillOf(page.skill), ...(page.weak ? { weak: { ...page.weak, id: skillOf(page.weak.id) } } : {}) };
  let lost = false; const raw = String(text || '').trim(), ws = read(raw), q = ' ' + words(raw).map(w => repair(w).join(' ')).join(' ') + ' ', st = decode(state), last = topic(st.k), n = ws.filter(w => !STOP.has(w)).length;
  const kept = /^(?:Q~\^|C~.*\+$)/.test(st.z), held = st.z.startsWith('C~') && !/\+{3}$/.test(st.z) ? st.z + '+' : st.z.startsWith('Q~') && !st.z.startsWith('Q~^^^') ? 'Q~^' + st.z.slice(2) : '', done = o => ({ t: (lost && o.k && !o.unsure ? 'I can’t find that on this page. In general:\n' : '') + o.t.trim(), b: code(!o.z && held && topic(o.k) && !o.unsure ? { ...o, z: held } : o), c: (o.c || []).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 5), les: o.les || topic(o.k)?.les || '', unsure: !!o.unsure });
  if (!raw) return done(say('Ask me anything about cases.'));
  // small talk
  if (/^ (?:hi|hello|hey|hii+|namaste|good (?:morning|evening|afternoon))(?: there| casekraft)? $/.test(q)) return done(say('Hello! Ask me about finance, strategy, case structures, guesstimates or this page. You can also give me a sum, or say “Test me”.', { c: ['What does MECE mean?', 'How many umbrellas are sold in Mumbai?', 'Test me'] }));
  if (/^ (?:thank\w*|thx|ty|great|nice|cool|awesome|perfect|got it|understood|i (?:get|got) it|makes sense|ok|okay|wow|super|good)(?: \w+){0,3} $/.test(q) && !/^[sr]\./.test(st.z) && !/ (?:test|example|explain|what|how|why) /.test(q)) return done(say(pickOne(['You’re welcome. Want to check that it stuck?', 'Good. Shall I test you on it?', 'Glad that helped. Ready for a question?']), { k: st.k, s: st.s, c: ['Test me on this', ...(last?.see.slice(0, 2) || [])] }));
  if (/ (?:who are you|are you (?:an? )?(?:ai|bot|robot|human|claude|chatgpt|real)|what can you (?:do|answer)|how do you work|what do you know) /.test(q)) return done(say(line('I’m CaseKraft’s own tutor, not an AI. I know about 600 topics from case interviews: finance, strategy, pricing, operations, industries, guesstimates and running a case.', 'I can explain, compare, calculate, build a guesstimate or a structure, and test you. If something is beyond me, I say so, and you can open the question in your own Claude.'), { c: ['How do I approach a profitability case?', '18% of 450', 'Test me'] }));
  // an answer to a question of mine
  if (/^[srx]\./.test(st.z)) { const a = quizCheck(st, raw, ws); if (a) return done(a); }
  const now = page.kind ? first(raw, q, ws, page, n) : null; if (now) return done(now); lost = !!page.see?.length && / (?:says?|said|mention\w*) (?:\w+ ){0,2}(?:about|on|regarding) /.test(q);
  // going on with a sum
  if (st.z.startsWith('Q~') && !quote && n <= 8 && !(/^(?:play|mock|score|drill)$/.test(page.kind) && / (?:strong|candidate|interviewer|(?:this|next|last) (?:step|case|answer)|best (?:tree|answer)|weaker|scorecard) /.test(q))) { const fresh = nums(raw).length > 1 && !/ (?:that|it|this|if|and|instead) /.test(q) && calc(raw); const o = fresh ? null : onSum(st, raw, q, n); if (o) return done(o); }
  if (/^ (?:another|one more|next|again)(?: one| question| sum| please)* $/.test(q) && !(/^ next $/.test(q) && st.z.startsWith('C~'))) return done((st.s === 'e' && (!st.z || kept) && last && another(last)) || quizFor(last, page));
  if (last && (/^ (?:another|one more|different|second|new) example/.test(q.replace(/ (?:give|show|tell) me| can you give me| an| please/g, '')) || (/ example/.test(q) && n < 2 && st.s.includes('e') && !quote))) { const a = another(last); if (a) return done(a); const see = last.see.map(topic).find(x => x?.e.length); if (see) return done({ ...put(see, 'e', `I’ve only one for ${low(last.name)}. This one is about ${low(see.name)}, which goes with it.`), c: chips(see, 'de') }); }
  if (R.test.test(q) || / test me | quiz me /.test(q)) { const h = find(ws.filter(w => !/^(?:test|quiz|question|sum|exercise|problem|check)$/.test(w)))[0]; return done(quizFor(h?.t || (/ (?:this|it|that) /.test(q) || !n ? (page.kind === 'lesson' && !last ? null : last) : null), page, q)); }
  if (R.yes.test(q) && last) return done(quizFor(last, page));
  if (R.no.test(q)) return done(say('Alright. What else is on your mind?', { k: st.k, s: st.s, c: last?.see.slice(0, 3) || [] }));
  // sums and guesstimates
  const g0 = st.z.startsWith('G~') ? guessBack(st.z) : null;
  if (g0 && n <= 7) {
    if (/ (?:out loud|aloud|say this|say it) /.test(q)) return done(say(line('Like this: “I’ll go from the people down, because it’s something they use themselves. I need four things: how many people, what share of them, how often, and the price if you want money. Let me put a number on each.”', 'Then one number at a time with a reason, the result, and a check. Pause after the formula, so the interviewer can agree with it.'), { k: 'Guesstimate', z: st.z, les: 'g-method', c: ['Assumptions', 'Sanity check', 'And in Delhi?'] }));
    const o = item(ws), asked = / (?:why|how did|how do|how come|realistic|plausible|sense|sure|correct|right|accurate|reasonable|hour|too (?:high|low|much|many|big|small)) /.test(q) ? guessTalk(g0, q) : null; if (asked) return done(asked); const g = o && o !== g0.it && !GUESSY.test(raw) && n < 5 ? guessState(o, g0.pl, { per: /use|who/.test(g0.per) ? '' : g0.per, val: g0.val }) : change(g0, raw, q); if (g) return done(guessSay(g)); const talk = guessTalk(g0, q); if (talk && n < 5) return done(talk);
  }
  if (st.z.startsWith('S~') && n <= 6) { const a = shopAgain(st, q, raw); if (a) return done(a); }
  if ((st.z.startsWith('F~') || (last?.name === 'Guesstimate: balls in a bus' && !st.z)) && n <= 4) { const a = fitIn(q, st.z ? st : { z: 'F~golf balls~a bus' }); if (a) return done(a); }
  if (last && !st.z && /^(?:Guesstimate:|Weddings)/.test(last.name) && n <= 3 && !/ (?:how many|how much|test|quiz) /.test(q)) { const o = item(ws), pl = place(words(raw)), old = item(cut(last.name.replace(/^Guesstimate: /, ''))); if ((o && o !== old) || (pl && (o || old))) return done(guessSay(guessState(o || old, pl || PLACE.india, wanted(q, (o || old).k)))); }
  if (st.z.startsWith('P~') && Object.hasOwn(PLACE, st.z.slice(2)) && / (?:households?|families|homes) /.test(q) && n < 4) { const pl = PLACE[st.z.slice(2)], size = pl.k === 'r' ? 2.5 : pl.k === 'm' ? 3.5 : pl.k === 'c' ? 4 : 4.5; west = pl.k === 'r' || pl.k === 'm'; const t = line(`**About ${big(rnd(pl.p / size))} households in ${title(pl.n)}.**`, `${big(pl.p)} people ÷ ${size} per household.`, 'Take households for things a home shares, like a fridge, and people for things everyone has alone, like shoes.'); west = false; return done(say(t, { k: 'Household or individual', z: st.z, les: 'g-method', c: ['Household or individual', 'Population of India', 'Guesstimate'] })); }
  const plainQ = raw.replace(/^\s*(?:what(?:’|')?s|what is|calculate|compute|solve|how much is|please)\s+/i, ''), hitsAll = find(ws);
  if (page.sum && nums(raw).length > 1 && nums(raw).filter(x => page.sum.includes(x.v)).length > 1) return done(say(line('That’s part of the sum you’re working on, so I’ll give you only the way.', NUDGE.maths[1]), { k: 'Case maths', les: 'm-mental', c: ['Percentages', 'Multiplying fast'] }));
  const names = hitsAll.filter(h => !(h.loose && hitsAll.some(o => !o.loose)));
  // going on with a case we began, or a new one that wants a structure
  const aside = held && last && st.z.startsWith('C~') && ![...st.z.replace(/\++$/, '').split('~').slice(2), TYPES.find(t => t[0] === st.z.split('~')[1])?.[1], 'Case structure', 'Unconventional cases'].includes(last.name);
  const mine1 = / (?:and the (?:costs?|revenue)|what are the (?:\w+ )?risks|ideas to solve it|how do i close it|what should i ask next) $/.test(q) || /^ (?:(?:any |some |the )?(?:ideas|risks?)|next)(?: please)? $/.test(q);
  if (st.z.startsWith('C~') && n <= 5 && (mine1 || !names.some(h => h.n > 1 && !h.loose)) && !(aside && !mine1 && / (?:why|more|further|deeper|example|formula|simple\w*|simpler) /.test(q))) { const d = deeper(st, q, names); if (d) return done(d); }
  const kind = TYPES.find(([, , re]) => re.test(raw));
  const told1 = / (?:client|our company|my company|my case|case (?:about|on|where)|should (?:they|we|the|a|an|it|our|he|she|i)|(?:want|wants|wanted) to|(?:is|are) (?:considering|planning|thinking|looking|losing)|(?:has|have) (?:seen|been|asked|hired)|(?:hired|asks|asked) (?:you|us)|approach|structure|framework|issue tree) /.test(q) || (n > 2 && /^\s*(?:please )?(?:reduce|cut|lower|improve|increase|grow|launch|enter|fix|double|raise|save|turn around|open|expand)\b(?!\s*\d)/i.test(raw) && !/=|×|\bof \d/.test(raw)), wonder = told1 || / (?:how (?:would|should|could|can|do|does|to)|what (?:would|should|could|can)|why (?:is|are|has|have|did|does|do)) /.test(q);
  const ind = industry(names) || (kind && told1 ? business(ws) : null), about1 = names.find(h => h !== ind && h.t !== ind?.t && !h.loose && h.a.filter(w => !STOP.has(w)).length > 1);
  const asksSum = /\d/.test(raw) && / (?:calculate|compute|what is the|how much|how many|percentage|percent|break even|payback|npv|irr|cagr|roi) /.test(q) && !told1, usual = / why (?:is|are|do|does) .* (?:so|such|usually|typically|always|generally) /.test(q);
  const flat = !quote && flatSales(q) && !(page.see?.length && / (?:strong answer|exhibit|this (?:page|case|step)) /.test(q));
  if (flat && !(ind && told1) && !(told1 && n > 7)) { const t = topic('Flat sales, falling profit'); if (t) return done({ ...put(t, 'dheu'), c: chips(t, 'dheu') }); }
  if (kind?.[0] === 'growth' && new RegExp(` (?:${flatRe}) `).test(q) && names.every(h => h.loose || /^(?:Flat sales|Revenue$|Growth)/.test(h.t.name))) return done(say(structure('growth', null), { k: kind[1], s: 'hu', z: 'C~growth~', les: topic(kind[1])?.les, c: ['Ideas to solve it?', 'What are the risks?', 'How do I close it?', kind[1]] }));
  // a finding and the problem in one sentence: “the price is the same, but profit fell”
  if (kind?.[0] === 'profit' && !(ind && told1) && !quote && new RegExp(` (?:${lessRe}) `).test(q)) { const f = FOUND.slice(2).find(([re]) => re.test(q)); if (f) return done(say(f[1]('profit', ind?.t), { k: kind[1], s: 'hu', z: `C~profit~${ind?.t.name || ''}`, les: topic(kind[1])?.les, c: ['What should I ask next?', 'Ideas to solve it?', 'How do I close it?', kind[1]] })); }
  if (kind && !asksSum && !usual && !(kind[0] === 'make' && !/\b(?:should|wants?|whether|consider\w*|client|company|plan\w*|thinking)\b/i.test(raw)) && ((ind && (wonder || n > 2)) || (told1 && n > 1)) && !(about1 && !told1 && !ind) && !(about1 && !ind && about1.t.name === kind[1] && !/ (?:clients?|company|our|my|we) /.test(q)))
    return done(say(line(flat && kind[0] === 'profit' ? FLATLY : '', structure(kind[0], ind?.t)), { k: ind?.t.name || kind[1], s: 'hu', z: `C~${kind[0]}~${ind?.t.name || ''}`, les: topic(kind[1])?.les, c: ['And the costs?', 'What are the risks?', 'Ideas to solve it?', 'How do I close it?', kind[1]] }));
  const sumIt = /\d/.test(raw) || / (?:lakhs?|crores?|millions?|billions?) .*(?:lakhs?|crores?|millions?|billions?) /.test(q) ? calc(plainQ) : null;
  if (sumIt && page.ans != null && nums(sumIt.t).some(x => [1, 100, .01, 1e5, 1e7, 1e-5, 1e-7].some(f => Math.abs(x.v * f - page.ans) <= Math.abs(page.ans) * .006))) return done(say(line('That’s the sum you’re working on, so I’ll give you only the way.', NUDGE.maths[1]), { k: 'Case maths', les: 'm-mental', c: ['Percentages', 'Multiplying fast'] }));
  if (sumIt) { const t = topic(sumIt.k); return done(say(sumIt.t, { k: sumIt.k, s: 'e', z: keep(plainQ), c: t ? [...whatIf(t.name), t.name, ...(SUM_OF.has(t.name) ? ['Test me on this'] : []), ...t.see.slice(0, 2)] : ['Case maths', 'Test me'] })); }
  if (GUESSY.test(raw) || / market (?:size|for) | size of the /.test(q)) {
    const it = item(ws), pl = place(words(raw)), d = drill(ws), ready = hitsAll.find(h => /^(?:Guesstimate:|Weddings)/.test(h.t.name)), mine = page.hold && page.page === 'guess';
    if (d && mine && page.guess === d.id) return done(say(line('That’s the one you’re working on, so I’ll give you only the way.', onPage(' how do i start this ', ['start'], page)?.t || ''), { k: 'Guesstimate', les: 'g-method', c: ['Assumptions', 'Top-down and bottom-up'] }));
    if (d) return done(say(drillText(d), { k: 'Guesstimate', les: 'g-method', c: ['Assumptions', 'Sanity check', 'How many umbrellas are sold in Mumbai?'] }));
    if (it && page.hold && page.q && item(read(page.q)) === it) return done(say(line('That’s the one you’re working on, so I’ll give you only the way.', 'People × the share who do it × how often, or how many are in use ÷ how long one lasts. Write the chain first, then put a number with a reason on each part.'), { k: 'Guesstimate', les: 'g-method', c: ['Assumptions', 'Top-down and bottom-up'] }));
    const one = / (?:revenue|sales|income|turnover|earnings|earns?|makes?|takings|profit|customers|visitors|footfall|business) /.test(q) && q.match(/ (?:of|for|at|in|by|does|do|can|would|will) (?:a|an|one|the|your|this|my|each|single|local|typical|average|nearby)((?: \w+){1,4}?) (?:earns?|makes?|sells?|per|a|in|on|have|has|get|gets|do|does|every|each|near|daily|monthly|yearly|$)/); if (one && !/^ (?:year|month|day|week|market|country|city|company|industry)\b/.test(one[1]) && !(ready && !it)) { const o0 = item(cut(one[1])), o = o0?.k !== 'o' && /(?:shops?|stores?|parlou?r|stall|salon|showroom|mall|outlet|stand|cart|kiosk|hall|branch|cent(?:er|re)|counter)$/.test(one[1].trim()) ? null : o0; if (!o || o.k === 'o') { const shop = o && o.why !== 'shop' ? o.why : one[1].trim(); return done(oneShop(shop, o, pl || PLACE.mumbai)); } }
    const fit = / fits? (?:in|into|inside|on) | fill /.test(q) ? fitIn(q, { z: '' }) : null; if (fit) return done(fit);
    const known = ready && (!pl || (pl.n === 'india' && !/\b(?:Delhi|Mumbai|Bangalore|Bengaluru|City)\b/.test(ready.t.h.join())) || new RegExp(title(pl.n), 'i').test([...ready.t.h, ...ready.t.f, ready.t.def[0]].join())), w = it && wanted(q, it.k);
    if (ready && (!it || (known && !w.per && !w.val) || (known && w.per === 'day' && / a day/.test(ready.t.f.join())))) { const a = put(ready.t, 'dhfu'); return done({ ...a, ...(!it && pl && /[ci]/.test(pl.k) && pl.n !== 'india' && /^Weddings/.test(ready.t.name) ? { t: line(a.t, `**For ${title(pl.n)}:** it has ${big(pl.p)} of India’s 140 crore people, so about ${big(rnd(1e7 * pl.p / 1.4e9))}.`) } : {}), les: 'g-patterns', c: ['Guesstimate', 'Sanity check', 'How many umbrellas are sold in Mumbai?'] }); }
    if (it) return done(guessSay(guessState(it, pl || PLACE.india, w), !pl && it.k === 'o' ? 'You didn’t name a place, so I take all of India.' : ''));
    if (/ fits? (?:in|into|inside|on) /.test(q)) return done({ ...put(topic('Guesstimate: balls in a bus'), 'dhfu', ready ? '' : 'Every “how many fit” question works like this one:'), les: 'g-patterns', c: ['Guesstimate', 'Sanity check', 'Rounding'] });
    if (pl && !it && / (?:people|population|persons|inhabitants|residents|live|lives) /.test(q) && n < 4) { west = pl.k === 'r' || pl.k === 'm'; const t = line(`**About ${big(pl.p)} people live in ${title(pl.n)}.**`, pl.k === 'i' && pl.n !== 'india' ? `That’s one in ${Math.round(PLACE.india.p / pl.p)} Indians.` : pl.k === 'c' ? 'With the towns around it, it’s more. In a case, say which of the two you mean.' : '', 'Round figures like this one are fine in an interview. Say that it’s your assumption, and go on.'); west = false; return done(say(t, { k: pl.k === 'i' ? 'Population of India' : pl.k === 'c' ? 'Big Indian cities' : 'World population', z: `P~${pl.n}`, les: 'g-data', c: ['How many households?', 'Big Indian cities', 'Population of India'] })); }
    const other = hitsAll.some(h => ['Finance', 'Case interviews', 'Economics'].includes(h.t.group) || /^(?:Population|World|Households|Urban|Births|Big|Phones|Vehicles|Useful|Time|Income|Age|Guesstimate$|Types of g|Market size|TAM)/.test(h.t.name));
    if (!other && n && !(last && n < 3 && /^(?:Guesstimate:|Weddings)/.test(last.name)) && / (?:how many|how much|estimate|number of|market (?:size|for)|size of the|guesstimate) /.test(q))
      return done(say(line('I have no figures of my own for that one, so here’s the way, and you bring the numbers.', '- **If it lasts for years:** people or households × share who have it ÷ years one lasts + first-time buyers', '- **If it’s used up:** people × share who use it × how often', '- **If people come to it:** people × visits a year ÷ how many one can serve', `Start with the people: ${pl ? `${title(pl.n)} has about ${big(pl.p)}` : 'India has 140 crore, a big city 1 to 2 crore'}. Split them only where they behave differently.`, 'Check the result per person: does it feel right for you and your neighbours?'), { k: 'Guesstimate', s: 'h', les: 'g-method', c: ['Types of guesstimates', 'Assumptions', 'How many umbrellas are sold in Mumbai?'] }));
  }
  // the page that is open, and what we just talked about
  if (quote && !names.length) { const a = line1(quote, q, page); if (a) return done(a); }
  const stay = page.kind === 'lesson' && last && !page.moved && !/ (?:lesson|page|here|chapter) /.test(q), here = page.kind && !stay ? onPage(raw, ws, page) : null; if (here) return done(here);
  const about = names.length ? null : last;
  if (about && n < 4 && / (?:pros|cons|advantages?|disadvantages?|benefits?|upsides?|downsides?) /.test(q)) { const p = [...'ux'].filter(x => about[FULL[x]].length).join('') || (about.h.length ? 'h' : ''); if (p) return done({ ...put(about, p, `What speaks for ${low(about.name)}, and what to watch:`), s: st.s + p, c: chips(about, st.s + p) }); }
  if (about && n < 4 && / (?:money|rupees|spend|spent|worth|value|revenue) /.test(q) && /^(?:Guesstimate:|Weddings)/.test(about.name) && about.u.length) return done({ ...put(about, 'u'), s: st.s + 'u', c: chips(about, st.s + 'u') });
  if (about && n < 4) {
    const s = st.s, left = p => [...p].filter(x => about[FULL[x]].length && !s.includes(x)).join('');
    if (R.simple.test(q)) { const f1 = about.def[0].split(/(?<=[.!?]) (?=[A-Z])/)[0]; return done({ ...put(about, 'e', `In one sentence: ${f1}`), s: s + 'de', c: ['Another example', 'Test me on this', ...about.see.slice(0, 2)] }); }
    if (R.formula.test(q) && about.f.length) return done({ ...put(about, 'fe'), s: s + 'fe', c: chips(about, s + 'fe') });
    if (R.ex.test(q)) return done(about.e.length ? { ...put(about, 'e'), s: s + 'e', c: chips(about, s + 'e') } : another(about) || { ...put(about, 'u', 'I have no example with numbers for this one. This is how you’d meet it:'), c: chips(about, s + 'eu') });
    if (R.warn.test(q) && about.x.length) return done({ ...put(about, 'x'), s: s + 'x', c: chips(about, s + 'x') });
    if (R.use.test(q)) return done(about.u.length ? { ...put(about, 'u'), s: s + 'u', c: chips(about, s + 'u') } : { ...put(about, left('hex') || 'd'), c: chips(about, s + 'u') });
    if (R.how.test(q) && (about.h.length || about.f.length)) return done({ ...put(about, about.h.length ? 'h' : 'fe'), s: s + 'hf', c: chips(about, s + 'hf') });
    if (R.more.test(q) || /^ (?:and|so|then|what next|go on|explain|why|how|what)(?: \w+)? $/.test(q)) { const p = left('hfeux'); return done(p ? { ...put(about, p.slice(0, 3)), s: s + p.slice(0, 3), c: chips(about, s + p.slice(0, 3)) } : say(line(`That’s all I have on ${low(about.name)}. It’s closely tied to these:`, ...about.see.map(topic).filter(Boolean).map(x => `- **${x.name}:** ${x.def[0].split(/(?<=[.!?]) (?=[A-Z])/)[0]}`)), { k: about.name, s, c: about.see })); }
  }
  if (OFFSITE.test(raw) && !names.some(h => h.n > 1)) return done(say('That’s outside what I can help with. I’m good at case interviews: finance, strategy, guesstimates, structures and maths. What would you like to look at?', { c: ['How do I start a case?', 'Test me'], unsure: true }));
  if (NEWS.test(raw) && (names.length < 2 || / (?:ceo|founder|salary|stipend|package) /.test(q)) && !/ (?:framework|approach|calculate|formula) /.test(q)) { const t = names[0]?.t; if (!t || / (?:current|latest|today|now|ceo|founder|salary|salaries|package|stock price|share price) /.test(q)) return done({ ...say(line('I don’t look things up on the internet, so I can’t give you a figure or a name from today.', t && t.group !== 'Case interviews' ? `What I can tell you about ${low(t.name)}: ${t.def[0]}` : 'Your own Claude, or the firm’s website, can help with that.'), { k: t?.name || '', s: 'd', c: t ? chips(t, 'd') : ['How do I start a case?'] }), unsure: true }); }
  // two things side by side
  if (names.length >= 1 && R.cmp.test(q)) {
    const whole = names.find(h => / vs /.test(h.t.name)), parts = whole ? whole.t.name.toLowerCase().split(' vs ') : []; if (whole && !names.some(h => h !== whole && !h.loose && h.t.group !== 'Case interviews' && !parts.some(p => h.t.names.some(x => x.toLowerCase() === p || x.toLowerCase() === p + 's' || x.toLowerCase() + 's' === p)))) return done({ ...put(whole.t, 'dfeu'), c: chips(whole.t, 'dfeu') });
    const two = names.slice(0, 6).sort((a, b) => a.i - b.i).filter(h => h.t.group !== 'Industries' || names.length < 3).slice(0, 2).map(h => h.t);
    const [a, b] = two.length === 2 ? two : / (?:it|this|that|them) /.test(q) && last && last !== two[0] ? [last, two[0]] : [];
    if (a && b && (/ (?:vs|versus|difference|differences|differ|differs|different|compare|comparison|compared|distinguish|instead|same|similar|rather) /.test(q) || (/ or /.test(q) && n < 7))) {
      const pair = PAIR.get([a.i, b.i].sort((x, y) => x - y).join()); if (pair) return done({ ...put(pair, 'dfeu'), c: chips(pair, 'dfeu') });
      const part = t => line(`**${t.name}:** ${t.def.join(' ')}`, t.f.length ? `Formula: ${t.f[0]}` : t.e.length ? `Example: ${t.e[0]}` : '');
      return done(say(line(part(a), part(b), a.u.length || b.u.length ? `**In a case:** ${(a.u[0] || b.u[0])}` : ''), { k: a.name, s: 'd', c: ['Give me an example', 'Test me on this', a.name, b.name] }));
    }
  }
  // somebody wants something, and I know no usual case for it
  if (told1 && !kind && n > 3 && / (?:wants?|wanted|would like|planning|trying|considering|asks|asked|hired|should) /.test(q) && !names.some(h => !h.loose && (h.n > 1 || cover(ws, h.t, names) >= .5))) return done(oddCase());
  // “what does this do?”, asked about a part of the site
  if (THIS[page.kind] && (page.kind !== 'drill' || page.page === 'list') && !names.some(h => !h.loose) && n < 3 && / (?:how (?:does|do|can|to)|what (?:is|can|does|do)|explain|help|work|works|use) /.test(q)) { const t = topic(THIS[page.kind]); if (t) return done({ ...put(t, 'dhu'), c: chips(t, 'dhu') }); }
  // one topic
  if (names.length) {
    const wide = /^(?:Business model|Revenue|Profit|Costs?|Profit margin|Unit economics|Market share|Customers?|Value chain)$/, main = (ind && names.every(h => h === ind || h.t === ind.t || wide.test(h.t.name)) && ind) || names.find(h => h.t !== ind?.t && !(h.t.group === 'Case interviews' && names.length > 1 && h.n < 2)) || names[0], t = main.t, c = cover(ws, t, names), also = names.find(h => h !== main && (h.t === ind?.t || c < .7));
    if (main.or?.length && n < 3) return done(say(line(`That can mean ${main.or.length > 1 ? 'several things' : 'two things'}:`, ...[t, ...main.or].map(x => `- **${x.name}:** ${x.def[0]}`), 'Which one do you mean?'), { k: t.name, s: 'd', c: [t, ...main.or].map(x => x.name) }));
    if (n > 2 && c < .75) { const said = fromPage(ws, page, 2, Math.max(.6, c + .15)); if (said) return done({ ...said, k: t.name, s: 'd', c: [t.name, ...chips(t, 'd').slice(0, 2), 'Test me on this'] }); }
    let p = 'dfeu', start = ''; const long = [...t.def, ...t.h].join(' ').length;
    if (R.formula.test(q) && t.f.length) p = 'dfe'; else if (R.warn.test(q) && t.x.length) p = 'xd'; else if (R.ex.test(q) && t.e.length) p = 'de'; else if (/ (?:why|when) /.test(q) && t.u.length) p = 'du'; else if (t.h.length) p = long > 420 ? 'dhf' : 'dhfu'; else if (R.how.test(q)) p = 'dfeu';
    if (p === 'dfeu' && !t.f.length && !t.e.length) p = 'dux';
    if (c < .34 && n > 3) start = `I can’t answer exactly that, but this is what I know about ${low(t.name)}.`;
    if (!start && t.abbr && p[0] !== 'x' && q.includes(` ${t.abbr[0].toLowerCase()} `) && !t.def.join(' ').toLowerCase().includes(t.abbr[1].toLowerCase()) && !(t.h.length && /^(?:SWOT|STP|AIDA|AARRR|DMAIC|STAR|ADKAR|PVM)$/.test(t.abbr[0]))) start = `**${t.abbr[0]}** stands for ${t.abbr[1]}.`;
    const o = put(t, p, start); if (also && also.t !== t) o.t = line(o.t, also.t.group === 'Industries' ? `**${also.t.name}:** ${sales(also.t) ? `${sals(also.t)} = ${sales(also.t)}.` : also.t.def[0]} ${also.t.u[0] || ''}` : `**${also.t.name}:** ${also.t.def[0]}`);
    return done({ ...o, unsure: c < .34 && n > 3, c: chips(t, o.s) });
  }
  // the words themselves, first in the page that’s open
  const said = fromPage(ws, page); if (said) return done(said);
  const found = search(ws), best = found[0];
  if (best && best.k >= 2 && best.c >= .55) {
    if (best.t) { const o = put(best.t, best.t.h.length ? 'dhu' : 'dfeu', best.c < .8 ? `I think this is about ${quoteName(best.t)}.` : ''); return done({ ...o, unsure: best.c < .8, c: [...chips(best.t, o.s).slice(0, 3), ...found.slice(1, 3).filter(f => f.t).map(f => f.t.name)] }); }
    const near = found.find(f => f.t); return done(say(line(`The lesson “${best.l.title}” covers this.`, near ? `Closest topic: **${near.t.name}**. ${near.t.def[0]}` : ''), { k: near?.t.name || '', s: 'd', les: best.l.id, c: near ? chips(near.t, 'd') : [], unsure: true }));
  }
  if (kind && n > 1) return done(say(line('I’d treat that like this.', structure(kind[0], null)), { k: kind[1], s: 'hu', z: `C~${kind[0]}~`, les: topic(kind[1])?.les, c: ['And the costs?', 'What are the risks?', 'Ideas to solve it?', kind[1]] }));
  if ((/ (?:how (?:would|should|could|can) (?:you|i|we|the|a|an|they)|what would you|should (?:the|a|an|we|they)|approach|structure) /.test(q) || (/ (?:wants to|is planning to|would like to|has asked|has hired|is considering|our client|your client|the client) /.test(q) && n > 2)) && n > 1) return done(oddCase());
  const maybe = [...new Set(found.filter(f => f.t && f.c > .25).map(f => f.t.name))].slice(0, 3);
  return done(say(line(pickOne(['I’m not sure I can answer that one well.', 'That one is beyond me.']), maybe.length ? 'Did you mean one of these?' : 'I know finance, strategy, pricing, operations, industries, guesstimates and how to run a case. Try a term, a sum, or “How would I approach …?”'), { k: st.k, s: st.s, c: maybe.length ? maybe : ['How do I start a case?', 'What does MECE mean?', 'Test me'], unsure: true }));
}
// Good first questions for the page.
function asks(page = {}) {
  const tt = page.kind === 'lesson' ? ofLesson(page.id) : [];
  if (page.kind === 'lesson') return ['Explain this in simple words', ...(tt.some(t => t.e.length) ? ['Give me an example with numbers'] : []), ...(tt.length ? [tt[Math.min(1, tt.length - 1)].name] : []), 'Test me on this'].filter((x, i, a) => a.indexOf(x) === i);
  if (page.kind === 'mock' || (page.kind === 'play' && page.over)) return [...(page.kind === 'play' ? ['Where did I lose the most ground?'] : ['What makes the structure good?']), 'Show me the maths of this case', 'What can I learn from this case?', ...(CASE_KIND[page.topic] ? ['How else could this case be structured?'] : [])];
  if (page.kind === 'play') return page.skill ? ['Give me a nudge for this step', 'What is the interviewer looking for here?', ...(page.steps?.length ? ['Explain the last strong answer'] : PAGE_TYPE[page.topic] ? [PAGE_TYPE[page.topic]] : [])] : [...(PAGE_TYPE[page.topic] ? [PAGE_TYPE[page.topic]] : []), 'How do I give a recommendation?', 'Test me'];
  if (page.kind === 'score') return ['What should I fix first?', ...(page.missed?.length ? ['What did I miss?'] : []), ...(page.prompt ? ['Show me a better opening for this case'] : []), 'How do I give a recommendation?'];
  if (page.kind === 'progress') return ['What should I work on this week?', 'Am I ready for a real interview?', 'How many cases should I practise?'];
  if (page.kind === 'interview') return ['How does the live interview work?', 'How do I start a case?', 'Which questions should I ask first?', 'How do I give a recommendation?'];
  if (page.kind === 'account') return ['What do I get with an account?', 'Who can see my progress?', 'How do I delete my account?'];
  if (page.kind === 'hub') return ['How do the written cases work?', 'How do points work?', 'What is “Quit and score”?', 'Which case types are there?'];
  if (page.kind === 'books') return ['Which casebooks should I start with?', 'How do I practise with a partner?'];
  if (page.kind === 'finder') return ['Which of these should I do first?', 'Which case types are there?'];
  if (page.kind === 'drill') return (page.hold || page.page === 'list' ? { structure: ['What makes a good structure here?', 'What does MECE mean?'], exhibit: ['What should I look for first?', 'Chart types'], guess: ['How do I start a guesstimate like this?', 'What is a good assumption?'], maths: ['Which method fits this question?', 'How do I calculate percentages quickly?'], list: ['Which drill should I do first?', 'How do I get faster at mental maths?', 'Test me'] }
    : { structure: ['Why is the best tree better?', 'How would I say this out loud?'], exhibit: ['Why is the best answer better?', ...(page.how ? ['Show me the sum step by step'] : []), 'What would I ask next?'], guess: ['How would I say this out loud?', 'Is there another way to estimate this?', 'Sanity check'], maths: ['Explain this method slowly', 'Give me another one like this'] })[page.page] || ['Test me'];
  return ['An airline’s profits are falling. How do I approach it?', 'What does MECE mean?', 'How many umbrellas are sold in Mumbai?', 'Break-even with fixed costs 12 lakh, price 250, variable cost 150'];
}
window.CK_BRAIN = { load, ask, asks, get size() { return T.length; }, topics: () => T, topic, find: s => find(read(s)), read, search: s => search(read(s)), guess: (name, pl, o) => guess(guessState(ITEMS.find(x => x.name === name), PLACE[pl || 'india'], o)), items: () => ITEMS, calc, sumOf, sums: () => Object.keys(SUMS), judge, riddle: (n, s) => riddle(topic(n), s) };
})();
