// You versus you. Every scored session earns points and plays against your last one of the same kind, so a live interview is never
// measured against a maths sprint. Before an interview you see what it takes to win, at its end and on the scorecard who won, and on the
// Progress page all of it. Cases also take you up a building with seven floors, one for each position, and there are badges to earn. Nothing here is stored: it all
// follows from the sessions. The pictures and the console come from machine.js.
window.CK_VERSUS = api => {
const M = window.CK_MACHINE;
const { $, esc, LS, SKILLS, MOCKS, S, Store, avg, clamp, fmt1, plural, mmss, durLabel, dayKey, dayLabel, completed } = api;

const KIND = { live: ['Live interviews', 'live interview'], play: ['Written cases', 'written case'], sprint: ['Maths sprints', 'maths sprint'], quiz: ['Spoken quizzes', 'spoken quiz'] };
const kindOf = s => s.mode === 'drill' ? (s.caseId === 'maths' ? 'sprint' : 'quiz') : s.mode === 'play' ? 'play' : 'live', many = k => KIND[k][0].toLowerCase();
const r1 = v => Math.round(v * 10) / 10, isDrill = m => m.kind === 'sprint' || m.kind === 'quiz';
// A score out of 10. A sprint counts right answers, so it gets a whole number.
const ten = (v, m) => v == null ? '–' : v === 10 || (m && isDrill(m) && Number.isInteger(v)) ? String(v) : fmt1(v);
const andList = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '', minutes = n => plural(n, 'minute');
const Up = t => t.charAt(0).toUpperCase() + t.slice(1), midDay = k => dayLabel(k).replace(/^(Today|Yesterday)$/, x => x.toLowerCase());
const WORDS = ['no', 'one', 'two', 'three'], hours = min => [min >= 60 && `${Math.floor(min / 60)} h`, (min % 60 || !min) && `${min % 60} min`].filter(Boolean).join(' ');
const aCase = d => (d === 'Easy' ? 'an ' : 'a ') + d.toLowerCase(), clock = s => mmss(s).replace(/^0(?=\d:)/, '');
const RES = { won: 'Won', lost: 'Lost', draw: 'Draw', first: 'First' };

/* ------------------------------------------------------------------ points */
// No session earns more than 100. In a case, 60 of them are for your answers: your score out of 10, times 6. Up to 30 are for a harder case, as a
// share of what your answers earned. The last 10 are for time to spare, but only from a score of 6 on, so rushing through a case never pays.
// A maths sprint has 70 for right answers and 30 for speed, a point for every 8 seconds under 5 minutes. A spoken quiz is all answers.
const FULL = 100, EACH = 6, HARD = { Easy: 0, Moderate: .25, Challenging: .5 }, GOOD = 6, MOST = 10, SPRINT = { sec: 300, each: 7, step: 8, most: 30 };
// What a score, times 10, is worth at a level, before the time.
const worth = (x, diff) => { const ans = Math.round(x * EACH / 10); return ans + Math.round(ans * (HARD[diff] || 0)); };
// What a part of the score costs in points, such as the one that leaving the topic takes off.
const cost = (v, run) => Math.round(v * (run.mode === 'drill' ? 10 : EACH * (1 + (HARD[run.difficulty] || 0))));
// The minutes a case should take. A written one has them next to its title.
const minutesOf = s => (s.mode === 'play' && MOCKS.find(x => x.id === s.caseId)?.minutes) || (s.topic === 'guesstimate' ? 15 : { Easy: 20, Challenging: 30 }[s.difficulty] || 25);
const used = s => Math.ceil((s.durationSec || 0) / 60);
// A written case that was stopped earns points for the share of it that was played.
const partOf = s => s.part?.[1] ? s.part[0] / s.part[1] : 1, share = s => s.part?.[1] ? `${s.part[0]} of ${s.part[1]} answers` : '';
function pointsOf(s, kind = kindOf(s)) {
  const ans = Math.round(Math.min(10, s.overall) * (kind === 'quiz' ? 10 : kind === 'sprint' ? SPRINT.each : EACH) * partOf(s)), sec = s.durationSec || 0, good = r1(s.overall) >= GOOD && sec > 0;
  if (kind === 'quiz') return { ans, hard: 0, fast: 0, all: ans };
  if (kind === 'sprint') { const fast = good ? clamp(Math.floor((SPRINT.sec - sec) / SPRINT.step), 0, SPRINT.most) : 0; return { ans, hard: 0, fast, all: ans + fast }; }
  const mins = minutesOf(s), spare = sec ? mins - used(s) : 0, hard = Math.round(ans * (HARD[s.difficulty] || 0)), fast = good && !s.early ? clamp(spare, 0, MOST) : 0;
  return { ans, hard, fast, all: ans + hard + fast, mins, spare };
}
// Where each part of the points comes from.
function factsOf(m) {
  const { s, p } = m;
  if (m.kind === 'quiz') return { ans: s.drill ? `${s.drill.correct} of ${s.drill.total}` : `${ten(m.score, m)} out of 10` };
  if (m.kind === 'sprint') return { ans: `${s.drill?.correct ?? m.score} of ${s.drill?.total || 10}`, fast: s.durationSec ? clock(s.durationSec) : 'No time saved' };
  const none = p.spare > 0 && !p.fast ? (s.early ? ', but you stopped early' : `, but it counts from a ${GOOD}`) : '';
  return { ans: `${ten(m.score)} out of 10${s.part ? `, ${share(s)}` : ''}`, hard: s.difficulty || 'No level set', fast: s.durationSec ? `${used(s)} of ${p.mins} min${none}` : 'No time saved' };
}
// In words, for the end of an interview: 74 for your answers, 19 for a moderate case, and so on.
function receipt(m) {
  const { p, s } = m, out = [m.kind === 'sprint' ? `${p.ans} for ${plural(s.drill?.correct ?? m.score, 'right answer')}` : `${p.ans} for ${s.part ? share(s) : 'your answers'}`];
  if (p.hard) out.push(`${p.hard} for ${aCase(s.difficulty)} case`);
  if (p.fast) out.push(m.kind === 'sprint' ? `${p.fast} for finishing in ${clock(s.durationSec)}` : `${p.fast} for ${p.spare > MOST ? 'finishing with plenty of time to spare' : `${minutes(p.spare)} to spare`}`);
  return andList(out);
}
// Whole numbers that add up to the total that is shown.
function whole(parts, total) {
  const out = parts.map(Math.floor), by = parts.map((p, i) => [p - out[i], i]).sort((a, b) => b[0] - a[0]); let left = total - out.reduce((a, b) => a + b, 0);
  for (let i = 0; left > 0; i++, left--) out[by[i % by.length][1]]++;
  for (let i = by.length - 1; left < 0; i--, left++) out[by[(i + by.length) % by.length][1]]--;
  return out;
}
const PARTS = ['ans', 'hard', 'fast'], meanOf = (list, f) => avg(list.map(f));

// Every scored session in order, each with the one it plays against.
function matches() {
  const by = {}, out = [];
  for (const s of [...Store.sessions].sort((a, b) => a.startedAt - b.startedAt)) {
    if (s.unscored || s.overall == null) continue;
    const kind = kindOf(s), line = by[kind] ||= [], prev = line[line.length - 1] || null, p = pointsOf(s, kind);
    const m = { id: s.id, s, kind, line, i: line.length, score: r1(s.overall), p, all: p.all, prev, top: line.length > 0 && line.every(x => x.all < p.all) };
    Object.assign(m, prev ? judge(m, prev.all) : { res: 'first', by: '' });
    line.push(m); out.push(m); m.no = out.length;
  }
  return out;
}
function judge(m, all) {
  const gap = m.all - all; return gap ? { res: gap > 0 ? 'won' : 'lost', by: `by ${Math.abs(gap)}`, gap } : { res: 'draw', by: '', gap };
}
// Who you play against: your last session, your best one so far, or your average so far.
function rivalOf(m, who) {
  const past = m.line.slice(0, m.i); if (!past.length) return null;
  if (who === 'avg') {
    const all = Math.round(meanOf(past, x => x.all)), [ans, hard, fast] = whole(PARTS.map(k => meanOf(past, x => x.p[k])), all), sec = meanOf(past, x => x.s.durationSec || null), n = r1(meanOf(past, x => x.s.drill?.correct ?? x.score));
    return { name: 'Your average so far', short: 'Average', all, p: { ans, hard, fast, all }, facts: { ans: isDrill(m) ? `${fmt1(n)} right` : `${ten(r1(meanOf(past, x => x.score)))} out of 10`, hard: '', fast: sec == null ? '' : m.kind === 'sprint' ? clock(sec) : `${Math.ceil(sec / 60)} min` },
      skills: Object.fromEntries(SKILLS.map(k => [k.id, avg(past.map(x => x.s.scores?.[k.id]))])), title: `Over ${past.length} ${KIND[m.kind][past.length > 1 ? 0 : 1].toLowerCase()}`, when: '' };
  }
  const x = who === 'best' ? past.reduce((a, b) => b.all >= a.all ? b : a) : m.prev;
  return { name: who === 'best' ? 'Your best so far' : 'You, last time', short: who === 'best' ? 'Your best' : 'Last time', all: x.all, p: x.p, facts: factsOf(x), skills: x.s.scores || {}, title: x.s.caseTitle, when: whenOf(x.s) };
}
const whenOf = s => [dayLabel(s.date), s.difficulty].filter(Boolean).map(x => `<i>${esc(x)}</i>`).join(' ');
const row = (x, a, b) => { const d = a != null && b != null ? r1(a - b) : null; return { ...x, a, b, d, res: d == null ? '' : !d ? 'draw' : d > 0 ? 'won' : 'lost' }; };
// How the points add up, part by part.
function pointRows(m, r) {
  const f = factsOf(m), name = { ans: isDrill(m) ? 'Right answers' : 'Answers', hard: 'Difficulty', fast: 'Speed' };
  return (m.kind === 'quiz' ? ['ans'] : m.kind === 'sprint' ? ['ans', 'fast'] : PARTS).map(k => row({ k, name: name[k], show: String, fa: f[k], fb: r?.facts[k] || '' }, m.p[k], r ? r.p[k] : null));
}
// Skill by skill: what you had this time, what you had then, and who takes the point.
function rounds(m, r) {
  const one = v => typeof v === 'number' ? r1(v) : null;
  return isDrill(m) ? [] : SKILLS.map(k => row({ id: k.id, name: k.name, lesson: k.lesson, show: fmt1 }, one(m.s.scores?.[k.id]), one(r?.skills[k.id])));
}

/* ------------------------------------------------------------------ where you stand: better, steady or slipping, and why */
const STEADY = 3;   // points: anything smaller is noise
const byId = id => SKILLS.find(k => k.id === id), skillsOf = list => Object.fromEntries(SKILLS.map(k => [k.id, avg(list.map(m => m.s.scores?.[k.id]))]));
const toEnd = l => l.filter(m => !m.s.early);
// Your last few sessions of a kind against the few before them.
function trend(line) {
  const n = line.length, kind = line[0].kind; if (n < 3) return { v: 'early', n, kind, line };
  const k = n < 6 ? 2 : 3, now = line.slice(-k), then = line.slice(Math.max(0, n - 2 * k), n - k), a = Math.round(meanOf(now, m => m.all)), b = Math.round(meanOf(then, m => m.all)), d = a - b;
  // Difficulty is a share of the answers, so a better answer also earns more there. Only harder or easier cases count as such: the rest goes to the answers.
  // Stopping early costs the points of the answers that were never given, and the minutes to spare. That isn't a weaker answer or a slower finish.
  const dif = x => meanOf(now, x) - meanOf(then, x), level = m => HARD[m.s.difficulty] || 0, given = m => m.s.part ? m.s.overall * EACH : m.p.ans, lost = m => m.s.part ? given(m) * (1 + level(m)) - m.p.ans - m.p.hard : 0;
  const ends = [now, then].map(toEnd), early = ends[0].length + ends[1].length < 2 * k, pace = dif(m => m.p.fast), quick = !early ? pace : ends[0].length && ends[1].length ? meanOf(ends[0], m => m.p.fast) - meanOf(ends[1], m => m.p.fast) : 0;
  const tough = dif(level) * meanOf([...now, ...then], given), stop = early ? pace - quick - dif(lost) : 0, [ans, hard, fast, cut = 0] = whole([dif(m => m.all) - quick - tough - stop, tough, quick, ...(early ? [stop] : [])], d);
  const same = d <= -STEADY && d - hard - cut > -STEADY && ans > -STEADY;   // the points only fell because the cases were easier or weren't finished: your answers held up
  return { v: d >= STEADY ? 'up' : d <= -STEADY && !same ? 'down' : 'flat', n, kind, line, k, now, then, a, b, d, ans, hard, fast, cut, easier: same && hard <= cut, halted: same && cut < hard };
}
const HEAD = { up: 'You’re getting better at', flat: 'You’re holding steady in', down: 'You’re slipping in' };
function trendHead(t) { return t.v !== 'early' ? `${HEAD[t.v]} ${many(t.kind)}` : t.n === 1 ? `Your first ${KIND[t.kind][1]} is in` : 'Too early to tell'; }
function trendText(t) {
  const what = KIND[t.kind][1], [first, second] = t.line;
  if (t.n === 1) return `It earned ${plural(first.all, 'point')}. That’s the number to beat next time. After three, you’ll see here whether you’re getting better.`;
  if (t.v === 'early') return `Your second ${what} earned ${second.gap ? `${plural(Math.abs(second.gap), 'point')} ${second.gap > 0 ? 'more' : 'fewer'} than` : 'as many points as'} your first. After one more, you’ll see here whether you’re getting better, holding steady or slipping.`;
  const before = t.then.length === 1 ? 'the time before' : `the ${WORDS[t.then.length]} before`;
  return `Your last ${WORDS[t.k]} earned ${t.a} points each on average, ${t.d > 0 ? `up from ${t.b} in` : t.d < 0 ? `down from ${t.b} in` : 'the same as in'} ${before}.`.replace('in the time before', 'the time before');
}
const WHY = { ans: ['Better answers', 'Weaker answers'], hard: ['Harder cases', 'Easier cases'], fast: ['Quicker finishes', 'Slower finishes'], cut: ['Played to the end', 'Stopped early'] }, WHY2 = { ans: ['More right answers', 'Fewer right answers'], fast: WHY.fast };
const whyList = t => t.v === 'early' ? [] : [...PARTS, 'cut'].filter(k => t[k]).sort((a, b) => Math.abs(t[b]) - Math.abs(t[a])).map(k => ({ k, d: t[k], word: (t.kind === 'sprint' || t.kind === 'quiz' ? WHY2 : WHY)[k][t[k] > 0 ? 0 : 1] }));
// The one thing to do about it.
function advice(t) {
  if (t.v === 'early') return '';
  const drill = t.kind === 'sprint' || t.kind === 'quiz', go = k => `<a href="#lesson-${esc(k.lesson)}">Go over ${esc(k.name.toLowerCase())}</a>`;
  if (t.kind === 'sprint') return t.v === 'up' ? '' : t.ans < 0 ? `Take a little longer over each sum. A right answer is worth ${SPRINT.each} points, and ${SPRINT.step} seconds only one.` : `Your answers are fine, so go for speed. Every ${SPRINT.step} seconds under 5 minutes add a point.`;
  if (drill) return '';
  if (t.easier) return 'Your answers are about as good as before, but the cases were easier, and those earn less. Go back to a harder one.';
  if (t.halted) return 'Your answers are about as good as before. You stopped early, and a case you finish earns more, so play the next one to the end.';
  const now = skillsOf(t.now), then = skillsOf(t.then), have = SKILLS.filter(k => now[k.id] != null), low = have.sort((a, b) => now[a.id] - now[b.id])[0];
  if (t.v === 'down') {
    if (t.cut < 0 && t.cut <= t.ans && t.cut <= t.fast) return 'Most of it comes from stopping early. A case you finish earns more, so play the next one to the end.';
    if (t.fast < 0 && t.fast <= t.ans) { const m = l => Math.round(meanOf(toEnd(l), x => used(x.s))); return `Most of it is time: ${minutes(m(t.now))} on average, and ${m(t.then)} before. Put a clock next to you and stop each answer after two minutes.`; }
    const drop = have.filter(k => then[k.id] != null).sort((a, b) => (now[a.id] - then[a.id]) - (now[b.id] - then[b.id]))[0], by = drop ? r1(then[drop.id] - now[drop.id]) : 0;
    if (by >= .3) return `${esc(drop.name)} fell the most, by ${fmt1(by)} out of 5. ${go(drop)}`;
  }
  if (t.v === 'flat' && t.ans <= -STEADY && t.hard >= STEADY) return 'You scored lower, but on harder cases, and that evens out. Stay on them: your answers will catch up.';
  if (t.v === 'up' && !t.now.some(m => m.s.difficulty === 'Challenging')) return 'Ready for more? A challenging case earns half as much again for the same answers.';
  return low && now[low.id] < 4.5 ? `Your weakest skill lately is ${esc(low.name.toLowerCase())}, at ${fmt1(now[low.id])} out of 5. ${go(low)}` : '';
}
// Your position on the road comes from your last three cases, live or written. Once their average reaches the next position, you move up: one
// step for a case at most, and never down.
const RANKS = [['Applicant', 0], ['Intern', 25], ['Analyst', 40], ['Associate', 50], ['Manager', 60], ['Principal', 70], ['Partner', 80]];
const TOP = RANKS.length - 1, aRank = i => (/^[AI]/.test(RANKS[i][0]) ? 'an ' : 'a ') + RANKS[i][0];
function level(all) {
  const cs = all.filter(m => !isDrill(m)), n = cs.length, at = k => Math.round(meanOf(cs.slice(Math.max(0, k - 3), k), m => m.all)), ups = []; let i = 0, need = null;
  for (let k = 1; k <= n; k++) if (i < TOP && at(k) >= RANKS[i + 1][1]) ups.push({ i: ++i, m: cs[k - 1], v: at(k), n: k });
  const two = cs.slice(-2).map(m => m.all), next = i < TOP ? { i: i + 1, name: RANKS[i + 1][0], from: RANKS[i + 1][1] } : null;
  for (let x = 1; next && x <= FULL && !need; x++) if (Math.round(avg([...two, x])) >= next.from) need = x;   // what the next case has to earn for a step up, if one case can do it
  return { v: n ? at(n) : 0, i, name: RANKS[i][0], n: Math.min(n, 3), last: cs[n - 1] || null, ups, next, need };
}

/* ------------------------------------------------------------------ the way from Applicant to Partner: a building with seven floors */
const LOOK = ['cv', 'mug', 'laptop', 'tree', 'team', 'suitcase', 'crown'];   // the picture of each position
const partsOf = p => [p.ans, p.hard, p.fast];
// The part of the way to the next position that your last three cases have covered.
const covered = l => l.next ? clamp((l.v - RANKS[l.i][1]) / (l.next.from - RANKS[l.i][1]), 0, .95) : 1;
const onDay = k => { const d = midDay(k); return /^(today|yesterday)$/.test(d) ? d : 'on ' + d; };
const formText = l => !l.n ? '' : l.n > 1 ? `Your ${l.n < 3 ? 'first' : 'last'} ${WORDS[l.n]} cases earned ${l.v} points each on average.` : `Your first case earned ${plural(l.v, 'point')}.`;
// What it takes to move up. win: the points that win the next match, if there is one to win.
function stepText(l, win) {
  if (!l.next) return 'There’s nothing above it. From here you only play against yourself.';
  if (!l.n) return `${l.next.from} points in your first case make you <b>${aRank(l.next.i)}</b>.`;
  if (l.need && l.need <= win && win <= FULL) return `Win your next match, and you’re <b>${aRank(l.next.i)}</b>.`;
  if (l.need) return `Earn <b>${plural(l.need, 'point')}</b> or more in your next case, and you’re <b>${aRank(l.next.i)}</b>.`;
  return `<b>${l.next.name}</b> starts at an average of ${l.next.from}, so you need a few strong cases in a row.`;
}
// The scores that earn so many points at each level, before any for speed: “8.4 in easy cases, 6.7 in moderate ones or 5.5 in challenging ones”.
function takes(points) {
  const at = LEVELS.map(d => [d.toLowerCase(), needed(points - 1, d)]).filter(([, n]) => n && !n.more), list = at.map(([d, n], i) => `${ten(n.score)} in ${d} ${i ? 'ones' : 'cases'}`);
  return `${list.length > 1 ? `${list.slice(0, -1).join(', ')} or ${list[list.length - 1]}` : list[0]}${at.length < LEVELS.length ? '. Easier ones don’t earn enough' : ''}`;
}
// What the console says about a floor when the dial points at it.
function stopText(l, i, win) {
  if (i < l.i) { const m = i ? l.ups[i - 1].m : null; return m ? `You got here ${esc(onDay(m.s.date))}, with “${esc(m.s.caseTitle)}”.` : 'The lobby. Everybody starts here.'; }
  if (i === l.i) return formText(l) || 'Every case earns points, and points take you up.';
  const next = i === l.i + 1, points = next && l.need ? l.need <= win && win <= FULL ? win : l.need : RANKS[i][1];   // what the sentence before is about
  return `${next ? stepText(l, win) : 'Your last three cases have to earn that much on average.'} That’s a score of about ${takes(points)}.`;
}
const stopHead = (l, i) => i === l.i ? plural(l.v, 'point') : i < l.i ? 'Done' : `From ${RANKS[i][1]} points`;
// The building: its data, and the names of the floors beside it, from the top down. To press one is to send the lift there.
const building = l => ({ at: l.i, from: seenOn(l), part: covered(l), k: l.i, notes: RANKS.map(([, from], i) => i === l.i ? l.v + ' pts' : i < l.i ? 'Done' : 'From ' + from) });
const namesHtml = (l, keys) => `<ol class="ed-names"${keys ? ' aria-label="The seven floors, from the top"' : ' aria-hidden="true"'}>${RANKS.map(([name], i) => { const sign = `<span><b>${name}</b><small>You’re here</small></span>`, cls = `class="${i === l.i ? 'here' : i > l.i ? 'open' : ''}" data-at="${i}"`; return `<li>${keys ? `<button type="button" tabindex="-1" ${cls} data-stop="${i}" aria-pressed="${i === l.i}">${sign}</button>` : `<div ${cls}>${sign}</div>`}</li>`; }).reverse().join('')}</ol>`;
// The floor that you were last seen on. If it’s below yours, you ride up to your new one, once. After that, or if yours is lower now, it’s kept.
function seenOn(l) { const i = clamp(Number(LS.get('ck.floor', 0)) || 0, 0, TOP); if (i > l.i && ready()) LS.set('ck.floor', l.i); return Math.min(i, l.i); }
const ready = () => Store.loaded && !api.Account.first();
document.addEventListener('ck-arrived', e => { if (ready() && LS.get('ck.floor', 0) !== e.detail) LS.set('ck.floor', e.detail); });
// The text that goes with a dial. All its texts lie in the same place and one of them shows, so nothing moves while the dial turns.
const sayHtml = (stops, k, what, tag, more = '') => `<${tag} data-say="${what}"${more}>${stops[k][what]}</${tag}>${stops.map(s => `<${tag} aria-hidden="true">${s[what]}</${tag}>`).join('')}`;
// The stage of the Progress page and of the home page: words, the console with the building, and something on the floor below it.
function stage(all, o) {
  const l = level(all), r = rival(all), stops = RANKS.map(([name], i) => ({ name: i === l.i ? name + ', you’re here' : name, head: stopHead(l, i), text: stopText(l, i, r && r.all + 1) }));
  return `${M.open('lift', { ...building(l), stops })}<div class="${o.night ? 'stage night' : 'wrap stage'}"><div class="city">${o.head(l)}<p class="lede">${o.text(l, r)}</p><div class="row"><a class="btn primary" href="#interview">${r ? 'Play the next match' : 'Do a live interview'}</a>${o.more || ''}</div>${o.foot || ''}</div>
  <div class="ed-console">${M.screen('', namesHtml(l, 1))}<div class="ed-side"><p class="ed-name" data-say="head">${stops[l.i].head}</p><div class="ed-text">${sayHtml(stops, l.i, 'text', 'p')}</div><div class="ed-vents"></div>${M.dial('Floor', RANKS.length, l.i)}</div></div></div>
  <div class="ed-floor"><div class="wrap">${o.floor(l)}</div></div>${M.close}`;
}
// The seven positions as a list. Choosing one sends the lift there.
function roadHtml(l) {
  const note = i => i === l.i ? 'You’re here' : i < l.i ? (i ? Up(midDay(l.ups[i - 1].m.s.date)) : 'Done') : `From ${RANKS[i][1]} points`;
  return `<h2 class="sr">The seven positions</h2><ol class="ed-show road">${RANKS.map(([name], i) => `<li${i === l.i ? ' aria-current="step"' : ''}><button type="button" class="ed-exhibit${i === l.i ? ' now' : i > l.i ? ' open' : ''}" data-stop="${i}" aria-pressed="${i === l.i}">${M.pic(LOOK[i], i <= l.i ? 1 : i === l.i + 1 ? covered(l) : 0)}<span class="nm">${name}</span><span>${esc(note(i))}</span></button></li>`).join('')}</ol>`;
}
// On the home page the day’s set stands on the floor.
function climb(floor) {
  const all = matches();
  return stage(all, {
    head: l => `<h2>${!all.length ? 'From Applicant to Partner' : l.next ? `Next floor: ${l.next.name}` : 'The top floor is yours'}</h2>`,
    text: (l, r) => !all.length ? `Every case earns points, and points take you up, floor by floor. ${stepText(l)}` : `${short('home')} ${r ? `Your last live interview earned <b>${plural(r.all, 'point')}</b>. That’s the number to beat. ` : ''}${stepText(l, r && r.all + 1)}`,
    more: all.length ? '<a class="btn" href="#progress">Your progress</a>' : '', foot: '<p class="small">Wherever you are today, keep coming back and you’ll meet a better version of yourself.</p>', floor: () => floor
  });
}

/* ------------------------------------------------------------------ before the match */
const LEVELS = Object.keys(HARD), lineOf = (all, kind) => all.filter(m => m.kind === kind);
// Who you play against in your next live interview: your last one, or your best one.
function rival(all = matches(), who = 'last') { const line = lineOf(all, 'live'); return !line.length ? null : who === 'best' ? line.reduce((a, b) => b.all >= a.all ? b : a) : line[line.length - 1]; }
// The level to go for: the same again, and the next one up after a 7, or when this one can't earn enough points any more. Before your first live
// interview, your last written case decides.
function suggest(m) {
  m ||= level(matches()).last; if (!m) return 'Easy';
  let i = Math.max(0, LEVELS.indexOf(m.s.difficulty)); if (m.score >= 7) i++;
  while (i < LEVELS.length - 1 && !needed(m.all, LEVELS[i])) i++;
  return LEVELS[Math.min(i, LEVELS.length - 1)];
}
// What it takes to earn a number of points at a level: a score, and the minutes it may take. Every minute to spare is worth a point, from a score of
// 6 on. So this starts from the pace of m, the match to beat, asks for up to three minutes less, and only then for better answers.
function goalOf(points, diff, topic, m) {
  const mins = minutesOf({ mode: 'case', topic, difficulty: diff }), most = Math.min(MOST, mins - 5), timed = !!m?.p.mins && m.s.durationSec > 0, was = m ? Math.round(m.s.overall * 10) : 0;
  const least = spare => { for (let x = 10; x <= 100; x++) if (worth(x, diff) + (x >= GOOD * 10 ? spare : 0) >= points) return x; return 101; };
  const pace = timed ? clamp(Math.round(m.p.spare * mins / m.p.mins), 0, most) : 0, brisk = timed && m.p.spare >= 0 ? Math.min(pace + 3, most) : pace; let spare = pace;
  while (spare < brisk && least(spare) > was) spare++;
  while (spare < most && least(spare) > 100) spare++;
  const x = least(spare); if (x > 100) return { points, mins, diff, top: worth(100, diff) + most };
  if (x < GOOD * 10) spare = 0;
  while (spare && least(spare - 1) === x) spare--;
  return { points, mins, diff, score: x / 10, by: mins - spare, spare };
}
// The three things to do, each with what you did last time.
function aimsHtml(g, m, who) {
  const then = who === 'best' ? 'In your best match' : 'Last time', h = m?.s.hints || 0, was = m ? r1(m.s.overall) : 0, aim = (k, b, t) => `<li>${M.pic(k)}<span><b>${b}</b><small>${t}</small></span></li>`;
  const clock = g.spare ? aim('timer', `${minutes(g.by)} or less`, m?.s.durationSec ? `${then} you took ${used(m.s)} of ${m.p.mins}.` : 'Every minute you save is worth a point.')
    : aim('timer', `Within ${minutes(g.mins)}`, g.score < GOOD ? `Speed only counts from a score of ${GOOD}, so take your time.` : 'That’s the time for this level.');
  const hints = aim('bulb', h > 1 ? `Fewer than ${h} hints` : 'No hints', `${!m ? '' : h ? `${then} you used ${h === 1 ? 'one' : h}. ` : `${then} you needed none. `}Each one costs about a point.`);
  const score = aim('target', `${g.score === 10 ? 'A 10' : `${fmt1(g.score)} or more`} out of 10`, !m ? `That’s ${g.points} points at this level.` : m.s.part ? `${then} you stopped after ${share(m.s)}.` : g.score === was ? `The same as ${who === 'best' ? 'in your best match' : 'last time'}.` : g.score < was && HARD[g.diff] > (HARD[m.s.difficulty] || 0) ? `${then} you had ${ten(was)}, but a harder case counts more.` : `${then} you had ${ten(was)}.`);
  return `<ul class="aims">${score}${clock}${hints}</ul>`;
}
// The bricks of such a match: what a goal is made of. If even a 10 can’t win at a level, these are all that it has.
function planOf(g) { const ans = Math.round((g.score || 10) * EACH); return [ans, Math.round(ans * HARD[g.diff]), g.score ? g.spare : Math.min(MOST, g.mins - 5)]; }
const segHtml = (label, act, now, opts) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([k, t]) => `<button type="button" data-act="${act}" data-k="${k}" aria-pressed="${k === now}">${t}</button>`).join('')}</div>`;
// The console before a match: the tower to beat, and next to it the one you’d have to build. The dial is the level: a harder case brings its own
// bricks, so it takes fewer good answers. o: { topic, what (such as "a pricing case"), diff ('' is any level), who }.
function poster(o) {
  const all = matches(), l = level(all), last = rival(all), m = rival(all, o.who), who = m && m === last ? 'last' : o.who, target = m ? m.all + 1 : l.need || 0, low = m ? lowOf(m) : null, kind = o.topic === 'guesstimate' ? 'guesstimate' : 'case';
  const stops = ['', ...LEVELS].map(d => {
    const g = d && target ? goalOf(target, d, o.topic, m) : null, tip = low && g?.score ? `<p class="gtip">Your easiest points are in ${low.k.name.toLowerCase()}, at ${fmt1(low.v)} out of 5 ${who === 'best' ? 'then' : 'last time'}. <a href="#lesson-${esc(low.k.lesson)}">Go over it first</a></p>` : '';
    const how = !d ? `<p>What it takes depends on the level. ${m ? 'You’ll see it when the case starts.' : 'Turn the dial to see it.'}</p>` : !g ? '<p>You’ve reached the top. Show that you belong there.</p>' : g.score ? aimsHtml(g, m, who) + tip
      : `<p>${Up(aCase(d))} ${kind} earns ${g.top} points at most, so it can’t ${m ? `beat ${m.all}` : `make you ${aRank(l.next.i)}`}. ${d !== LEVELS[LEVELS.length - 1] ? 'Choose a harder one.' : o.topic === 'guesstimate' ? 'Choose another kind of case.' : 'That’s as good as it gets, so try to match it.'}</p>`;
    return { name: d || 'Any level', value: d, text: `${esc(Up(o.what))}${d ? `, ${minutes(minutesOf({ mode: 'case', topic: o.topic, difficulty: d }))}` : ''}.`, how, parts: g && planOf(g) };
  });
  const k = Math.max(0, stops.findIndex(s => s.value === (o.diff || ''))), facts = m && [midDay(m.s.date), m.s.difficulty.toLowerCase(), `${ten(m.score)} out of 10`, m.s.durationSec && `${used(m.s)} of ${m.p.mins} min`, m.s.hints && plural(m.s.hints, 'hint')].filter(Boolean).join(', ');
  return `${M.open('towers', { plan: 1, k, stops, b: m && partsOf(m.p), la: 'TODAY', lb: !m ? 'NEXT TIME' : who === 'best' ? 'YOUR BEST' : 'LAST TIME', mid: m ? 'VS' : '' })}<div class="ed-console poster" id="match-box"><div class="ed-left">${M.screen()}<p class="up"><a href="#progress">You’re ${aRank(l.i)}.</a> ${stepText(l, m ? target : 0)}</p></div>
  <div class="ed-mid"><p class="towin"><b>${target || '?'}</b> ${m ? 'points to win' : target ? `points make you ${aRank(l.next.i)}` : 'points'}</p>
  <p>${m ? `${who === 'best' ? 'Your best match' : 'Your last match'} earned <b>${m.all}</b>: “${esc(m.s.caseTitle)}”, ${esc(facts)}.` : 'This is your first live interview. What you earn today is the number to beat next time.'}</p>
  ${last && rival(all, 'best') !== last ? segHtml('Play against', 'match-who', who, [['last', 'Beat my last'], ['best', 'Beat my best']]) : ''}
  <h2>${m ? 'How you win it' : 'How you get there'}</h2><div class="howto">${sayHtml(stops, k, 'how', 'div', ' aria-live="polite"')}</div>
  <div class="row go"><button class="btn primary" type="button" data-act="match-go">${m ? 'Start the match' : 'Start the interview'}</button><button class="btn ghost" type="button" data-act="match-case">Choose another case</button></div></div>
  <div class="ed-side"><p class="ed-name" data-say="name">${stops[k].name}</p><div class="ed-text">${sayHtml(stops, k, 'text', 'p')}</div><div class="ed-vents"></div>${M.dial('Level', stops.length, k)}<div class="seg col" role="group" aria-label="Level">${stops.map((s, i) => `<button type="button" data-stop="${i}" aria-pressed="${i === k}">${s.value || 'Any'}</button>`).join('')}</div></div></div>${M.close}`;
}
// The same goal for the clock of an interview that is running.
function goalFor(run) { const m = rival(matches().filter(x => x.id !== run.id), run.vs); return m && run.difficulty && HARD[run.difficulty] != null ? goalOf(m.all + 1, run.difficulty, run.topic, m) : null; }
const mainKind = all => ([...all].reverse().find(m => !isDrill(m)) || all[all.length - 1]).kind;
function standHtml(all, kind) {
  const have = Object.keys(KIND).filter(k => all.some(m => m.kind === k)), main = kind === 'all' ? mainKind(all) : kind, t = trend(all.filter(m => m.kind === main)), rest = kind === 'all' ? have.filter(k => k !== main).map(k => trend(all.filter(m => m.kind === k))) : [];
  const tip = advice(t), away = Math.round((new Date(dayKey() + 'T12:00:00') - new Date(all[all.length - 1].s.date + 'T12:00:00')) / 864e5);
  const small = x => x.v === 'early' ? `<b>Too early to tell</b> for ${many(x.kind)}: ${x.n} so far.` : `<b>${{ up: 'Getting better', flat: 'Holding steady', down: 'Slipping' }[x.v]}</b> ${x.v === 'up' ? 'at' : 'in'} ${many(x.kind)}: ${x.a} points each on average, ${x.b} before.`;
  return `<div class="stand">${M.pic(t.v === 'early' ? 'clock' : t.v)}<div><h2 id="st-h">${trendHead(t)}</h2><p>${trendText(t)}</p>
  ${whyList(t).length ? `<ul class="whys" aria-label="Why">${whyList(t).map(w => `<li><b>${w.d > 0 ? '+' : '−'}${Math.abs(w.d)}</b> ${w.word}</li>`).join('')}</ul>` : ''}
  ${tip || away > 3 ? `<p class="adv">${[away > 3 ? `Your last session was ${away} days ago.` : '', tip].filter(Boolean).join(' ')}</p>` : ''}
  ${rest.length ? `<ul class="rest">${rest.map(x => `<li>${small(x)}</li>`).join('')}</ul>` : ''}</div></div>`;
}
const rulesHtml = kinds => `<details class="howpts"><summary>How the points work</summary><ul>
<li><b>${FULL} points is the most you can earn,</b> with perfect answers in a challenging case and time to spare. An easy case has ${worth(100, 'Easy') + MOST} at most, and a moderate one ${worth(100, 'Moderate') + MOST}.</li>
<li><b>Answers, up to ${10 * EACH}:</b> your score out of 10, times ${EACH}. A 7.5 earns ${Math.round(7.5 * EACH)} points.</li>
<li><b>Difficulty, up to ${worth(100, 'Challenging') - 10 * EACH}:</b> a moderate case adds a quarter to what your answers earned. A challenging one adds half.</li>
<li><b>Speed, up to ${MOST}:</b> every minute to spare adds a point. It counts once you score ${GOOD} or more, so rushing doesn’t pay.</li>
${kinds.includes('sprint') ? `<li><b>Maths sprints:</b> ${SPRINT.each} points for each right answer. From ${GOOD} right answers on, every ${SPRINT.step} seconds under 5 minutes add a point, up to ${SPRINT.most}.</li>` : ''}
${kinds.includes('quiz') ? '<li><b>Spoken quizzes:</b> your score out of 10, times 10.</li>' : ''}
<li><b>The time you have:</b> a written case shows its minutes next to the title. A live interview has 20 if it’s easy, 25 if it’s moderate and 30 if it’s challenging, and a live guesstimate has 15. The clock stands still while you compare your answer with a strong one, so take your time over those.</li>
<li><b>Your position</b> comes from your average over your last three cases: ${andList(RANKS.slice(1).map(([n, v]) => `${n} from ${v}`))}. A case can take you one step up, and you never step down.</li></ul></details>`;

/* ------------------------------------------------------------------ the match */
let shown = '';   // the match on the screen, so that the towers only go up when it is a new one
const signed = x => !x.d ? 'level' : (x.d > 0 ? '+' : '−') + x.show(Math.abs(x.d));
// How the points add up, as a bill: every part with its colour in the tower.
function sumsHtml(m, r) {
  const cell = (v, f) => v == null ? '<td>–</td>' : `<td><b>${v}</b>${f ? `<small>${esc(f)}</small>` : ''}</td>`;
  return `<table class="sums"><caption class="sr">How the points add up</caption><thead><tr><th scope="col"><span class="sr">Part</span></th><th scope="col">This time</th>${r ? `<th scope="col">${r.short}</th><th scope="col"><span class="sr">Difference</span></th>` : ''}</tr></thead>
  <tbody>${pointRows(m, r).map(x => `<tr><th scope="row"><i class="k-${x.k}"></i>${x.name}</th>${cell(x.a, x.fa)}${r ? cell(x.b, x.fb) + `<td class="df">${x.res ? signed(x) : ''}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}
// Skill by skill: this time solid, and the time before under it as a checkerboard.
function skillsHtml(rows, r) {
  const say = v => v == null ? 'not scored' : fmt1(v), bar = (v, cls) => `<i class="${cls}" style="--v:${v == null ? 0 : v / 5}"></i>`;
  return `<ul class="skills">${rows.map(x => `<li><span class="sr">${esc(`${x.name}: ${say(x.a)} this time${r ? `, ${say(x.b)} for ${r.name.toLowerCase()}` : ''}.${x.res ? ` ${x.res === 'draw' ? 'Level' : 'You ' + x.res + ' this one'}.` : ''}`)}</span><span class="nm" aria-hidden="true">${esc(x.name)}</span><span class="bs" aria-hidden="true">${bar(x.a, 'a')}${r ? bar(x.b, 'b') : ''}</span><b aria-hidden="true">${x.a == null ? '–' : fmt1(x.a)}</b><small aria-hidden="true">${x.res ? signed(x) : ''}</small></li>`).join('')}</ul>`;
}
function duelHtml(m, who) {
  const r = rivalOf(m, who), v = r && judge(m, r.all), rows = rounds(m, r).filter(x => x.a != null || x.b != null), key = m.id + who, fresh = shown !== key; shown = key;
  const cnt = k => rows.filter(x => x.res === k).length, tally = [cnt('won') && `won ${cnt('won')}`, cnt('lost') && `lost ${cnt('lost')}`, cnt('draw') && `drew ${cnt('draw')}`].filter(Boolean);
  const byGap = rows.filter(x => Math.abs(x.d) >= .3 && x.lesson).sort((a, b) => b.d - a.d), up = byGap[0]?.d > 0 ? byGap[0] : null, down = byGap[byGap.length - 1]?.d < 0 ? byGap[byGap.length - 1] : null;
  const who1 = (cls, n, name, title, when, more = '') => `<div class="${cls}"><span class="pt">${n}</span><span><b>${name}</b><span class="wh">${title}</span><small>${when}</small>${more}</span></div>`;
  return `<section class="duel ed-panel" id="duel" aria-label="Session ${m.no} against ${r ? r.name.toLowerCase() : 'nobody yet'}" tabindex="-1"><div class="dtop">
  ${M.open('towers', { a: partsOf(m.p), b: r && partsOf(r.p), la: 'THIS TIME', lb: r ? r.short.toUpperCase() : 'NEXT TIME', mid: v ? RES[v.res].toUpperCase() : '', done: fresh ? 0 : 1 })}${M.screen()}${M.close}
  <div class="dtext"><p class="vd">${v ? `${RES[v.res]}${v.by ? ` ${v.by}` : ' with yourself'}` : 'First match'}</p>
  <div class="pair">${who1('me', `<ck-count data-key="${esc(key)}">${m.all}</ck-count>`, 'You, this time', esc(m.s.caseTitle), whenOf(m.s), m.top ? '<span class="tag">New record</span>' : '')}${r ? who1('past', r.all, r.name, esc(r.title), r.when) : who1('past', '?', 'Next time', `This is your first ${KIND[m.kind][1]}.`, 'You’ll play against these points.')}</div>
  ${sumsHtml(m, r)}</div></div>
  ${rows.length ? `<h3>Skill by skill, out of 5</h3>${skillsHtml(rows, r)}` : ''}
  <div class="bfoot">${[tally.length ? `Skill by skill, you ${andList(tally)}.` : '', up ? `Biggest gain: ${up.name.toLowerCase()}, up ${fmt1(up.d)}.` : '', down ? `Biggest drop: ${down.name.toLowerCase()}, down ${fmt1(-down.d)}. <a href="#lesson-${esc(down.lesson)}">Go over ${down.name.toLowerCase()}</a>` : ''].filter(Boolean).join(' ').replace(/^.+$/, '<p>$&</p>')}
  <span class="row"><a class="btn small" href="#score-${esc(m.id)}">Scorecard</a>${m.s.transcript?.length ? `<a class="btn small ghost" href="#recap-${esc(m.id)}">Recap</a>` : ''}</span></div></section>`;
}

// And in words, for the first lines of an interview.
function goalLine(run) {
  const m = rival(matches().filter(x => x.id !== run.id), run.vs), g = goalFor(run), h = m?.s.hints || 0, my = `Your ${run.vs === 'best' ? 'best' : 'last'} match earned ${m && plural(m.all, 'point')}.`; if (!g) return '';
  return g.score ? `${my} To beat it: ${g.score === 10 ? 'a 10' : `${fmt1(g.score)} or more`} out of 10, ${g.spare ? `in ${minutes(g.by)} or less` : `within ${minutes(g.mins)}`}, and ${h > 1 ? `fewer than ${h} hints` : 'no hints'}.` : `${my} ${Up(aCase(run.difficulty))} ${run.topic === 'guesstimate' ? 'guesstimate' : 'case'} earns ${g.top} at most, so this one is for practice.`;
}

/* ------------------------------------------------------------------ the next match */
// The lowest score that beats these points at a level. If even a 10 isn't enough, the minutes to spare that make up for it.
function needed(points, diff) {
  for (let x = 10; x <= 100; x++) if (worth(x, diff) > points) return { score: x / 10 };
  const more = points + 1 - worth(100, diff); return more <= MOST ? { score: 10, more } : null;
}
// The two easiest ways to beat a sprint: as many right answers but faster, or more of them. All the points for speed take a minute, and nobody is quicker.
function sprintWays(points, right) {
  const out = []; for (let n = right; n <= 10 && out.length < 2; n++) { const need = points + 1 - n * SPRINT.each; if (need <= 0) { out.push(`${n} right`); break; } if (n >= GOOD && need <= SPRINT.most) out.push(`${n} right in ${clock(SPRINT.sec - need * SPRINT.step)} or less`); }
  return out;
}
const lowOf = m => SKILLS.map(k => ({ k, v: m.s.scores?.[k.id] })).filter(x => typeof x.v === 'number' && x.v < 4.5).sort((a, b) => a.v - b.v)[0] || null;
function nextHtml(m, told) {
  const what = KIND[m.kind][1], low = isDrill(m) ? null : lowOf(m);
  if (m.kind === 'quiz') return `<div class="reco nextm"><span><b>To beat yourself:</b> ${m.score >= 10 ? 'You can’t beat a 10, but you can match it.' : `Score ${ten(Number.isInteger(m.score) ? m.score + 1 : r1(m.score + .1), m)} or more in your next ${what}.`}</span><button class="btn primary" type="button" data-act="drill-again" data-topic="${esc(m.s.topic)}">Take the next quiz</button></div>`;
  if (m.kind === 'sprint') { const ways = sprintWays(m.all, m.s.drill?.correct ?? m.score); return `<div class="reco nextm"><span><b>${m.all} points to beat:</b> ${ways.length ? `Get ${ways.join(', or ')}.` : 'That’s hard to beat. Match it.'}</span><a class="btn primary" href="#maths">Start the next sprint</a></div>`; }
  const list = LEVELS.map(d => ({ d, n: needed(m.all, d) })), best = list.find(x => x.d === suggest(m) && x.n);
  const caseFor = d => { const fit = MOCKS.filter(x => x.difficulty === d), open = fit.filter(x => !completed(x.id)); return open.find(x => x.topic === m.s.topic) || open[0] || fit.find(x => x.id !== m.s.caseId) || fit[0]; };
  if (!best) return `<div class="reco nextm"><span><b>${m.all} points to beat:</b> that’s as good as it gets. To match it, score 10 in a challenging case with ${MOST} minutes to spare.</span>${m.kind === 'live' ? '<button class="btn primary" type="button" data-act="practise-topic" data-topic="mixed" data-diff="Challenging">Set one up</button>' : '<a class="btn primary" href="#practice">Pick a case</a>'}</div>`;
  const opt = ({ d, n }) => {
    const c = m.kind === 'play' ? caseFor(d) : null, cls = `btn${best?.d === d ? ' primary' : ''}`;
    return `<li${best?.d === d ? ' class="best"' : ''}><b>${d}</b><span class="nd">${n ? `Score ${n.more ? `10 with ${minutes(n.more)} to spare` : `${ten(n.score)}${n.score < 10 ? ' or more' : ''}`}` : `Not enough points in ${aCase(d)} one`}</span>${n ? (m.kind === 'live' ? `<small>${minutesOf({ difficulty: d })} minutes, a new case</small><button class="${cls}" type="button" data-act="practise-topic" data-topic="mixed" data-diff="${d}" aria-label="Set up ${aCase(d)} live interview">Set it up</button>` : c ? `<small>${esc(c.title)}, ${c.minutes} minutes</small><a class="${cls}" href="#play-${esc(c.id)}" aria-label="Play ${esc(c.title)}">Play it</a>` : '') : ''}</li>`;
  };
  return `<section class="pickm"><h2>Pick your next match</h2><p>Your next ${what} has <b>${m.all} points</b> to beat. The harder the case, the lower the score that wins it, and minutes to spare count on top.${low && !told ? ` Your easiest points are in ${low.k.name.toLowerCase()}, at ${fmt1(low.v)} out of 5. <a href="#lesson-${esc(low.k.lesson)}">Go over it first</a>` : ''}</p><ul>${list.map(opt).join('')}</ul></section>`;
}

/* ------------------------------------------------------------------ the record */
const dayNo = key => Math.round(new Date(key + 'T12:00:00').getTime() / 864e5);
function daysInRow() {
  const set = new Set(Store.sessions.map(s => dayNo(s.date))), today = dayNo(dayKey()); let now = 0, best = 0;
  for (let d = set.has(today) ? today : today - 1; set.has(d); d--) now++;
  for (const d of set) if (!set.has(d - 1)) { let n = 1; while (set.has(d + n)) n++; best = Math.max(best, n); }
  return { now, best };
}
function winRuns(list) {
  let now = 0, best = 0; for (const m of list) { if (m.res === 'first') continue; now = m.res === 'won' ? now + 1 : 0; best = Math.max(best, now); }
  return { now, best };
}
function recordHtml(list, kind) {
  const n = k => list.filter(m => m.res === k).length, run = winRuns(list), days = daysInRow(), cases = list.filter(m => !isDrill(m)), best = (cases.length ? cases : list).reduce((a, b) => b.all > a.all ? b : a);
  const mine = Store.sessions.filter(s => kind === 'all' || kindOf(s) === kind), min = Math.round(mine.reduce((a, s) => a + (s.durationSec || 0) + (s.extraSec || 0), 0) / 60), card = (h, k, p) => `<div class="card"><h3>${h}</h3><div class="k">${k}</div><p>${p}</p></div>`;
  const played = n('won') + n('lost') + n('draw');
  return `<div class="cards duo">${card('Matches', played ? `${n('won')} won, ${n('lost')} lost` : 'No matches yet', played ? (n('draw') ? `And ${plural(n('draw'), 'draw')}. ` : '') + `${plural(played, 'match').replace(/matchs$/, 'matches')} against yourself.` : 'It starts with your second session of a kind.')}
  ${card('Winning run', run.now > 1 ? `${run.now} in a row` : run.now ? '1 win' : 'None right now', run.best > run.now ? `Your longest is ${plural(run.best, 'win')}.` : run.now > 1 ? 'This is your longest so far.' : run.now ? 'Win the next one to make it two.' : 'Win one to start it.')}
  ${card('Your best', plural(best.all, 'point'), `<a href="#score-${esc(best.id)}">${esc(best.s.caseTitle)}</a>, ${esc(midDay(best.s.date))}`)}
  ${card('Time spent', hours(min), `${plural(mine.length, 'session')}. ${days.now > 1 ? `You’ve practised ${days.now} days in a row.` : days.best > 1 ? `Your longest run is ${days.best} days in a row.` : 'Come back tomorrow for two days in a row.'}`)}</div>`;
}

/* ------------------------------------------------------------------ match by match, and every number */
const CHART = 24, rowsNow = () => matchMedia('(max-width:640px)').matches ? 5 : 12;
function chartHtml(list, cur) {
  const some = list.slice(-CHART), last = list[list.length - 1], steps = FULL / 50;
  const col = m => {
    const beat = m.prev?.all, who = `${Up(KIND[m.kind][1])}, ${midDay(m.s.date)}`;
    const sum = PARTS.filter(k => m.p[k]).map(k => `${m.p[k]} for ${{ ans: isDrill(m) ? 'right answers' : 'answers', hard: 'difficulty', fast: 'speed' }[k]}`).join(', ');
    return `<li><button type="button" data-act="vs-match" data-id="${esc(m.id)}" aria-pressed="${m.id === cur.id}" aria-label="Session ${m.no}. ${esc(who)}: ${plural(m.all, 'point')}, ${sum}${beat == null ? '. Your first one' : `. ${beat} to beat. ${RES[m.res]}`}" data-tip="${esc(who)}|${sum}${beat == null ? '' : `. ${beat} to beat`}"><span class="t">${M.bar(partsOf(m.p))}${beat == null ? '' : `<u style="--at:${beat}"></u>`}<b style="--at:${Math.max(m.all, beat ?? 0)}">${m.all}</b></span><span class="res">${RES[m.res]}</span><span class="no">${m.no}</span></button></li>`;
  };
  const key = [['ans', 'Answers'], list.some(m => m.p.hard) && ['hard', 'Difficulty'], list.some(m => m.p.fast) && ['fast', 'Speed'], list.some(m => m.prev) && ['beat', 'Points to beat']].filter(Boolean);
  return `<div class="mchart"><div class="headrow"><h3>Match by match</h3><ul class="mkey">${key.map(([k, w]) => `<li><i class="k-${k}"></i>${w}</li>`).join('')}</ul></div>
  <div class="scroll" id="mcols" tabindex="0" role="region" aria-label="Your sessions as towers"><ol class="mcols" style="--n:${steps}"><li class="ax" aria-hidden="true"><span class="t">${Array.from({ length: steps }, (_, i) => `<s style="--at:${(i + 1) * 50}">${(i + 1) * 50}</s>`).join('')}</span></li>${some.map(col).join('')}<li class="slot"><span class="sr">Your next ${KIND[last.kind][1]} has ${plural(last.all, 'point')} to beat.</span><span class="t" aria-hidden="true">${M.bar(partsOf(last.p), 1)}<u style="--at:${last.all}"></u><b style="--at:${last.all}">${last.all}</b></span><span class="res" aria-hidden="true">Next</span></li></ol></div>
  <p class="cap">Every tower is built from the points of a session, five to a row. The line across it is what you had to beat: your last one of the same kind. Choose a tower to see that match${list.length > some.length ? `. These are your last ${CHART} of ${list.length} sessions, and all of them are in the table below` : ''}.</p></div>`;
}
const shade = v => v >= 4.5 ? 's4' : v >= 3.5 ? 's3' : v >= 2.5 ? 's2' : 's1';   // the better, the darker
function cellHtml(m, k) {
  const a = m.s.scores?.[k.id], b = m.prev?.s.scores?.[k.id]; if (typeof a !== 'number') return `<td class="num hc" data-l="${esc(k.name)}"><span aria-hidden="true">–</span><span class="sr">not scored</span></td>`;
  const d = typeof b === 'number' ? r1(r1(a) - r1(b)) : 0;
  return `<td class="num hc ${shade(r1(a))}" data-l="${esc(k.name)}">${fmt1(a)}${d ? `<small><span class="sr">${d > 0 ? 'up' : 'down'} </span><span aria-hidden="true">${d > 0 ? '+' : '−'}</span>${fmt1(Math.abs(d))}</small>` : ''}</td>`;
}
// A table keeps its meaning for screen readers when the phone layout turns its rows into cards.
const roles = h => h.replace(/<(table|thead|tbody|tr|td|th scope="row"|th)(?=[ >])/g, t => `${t} role="${{ table: 'table', thead: 'rowgroup', tbody: 'rowgroup', tr: 'row', td: 'cell', th: 'columnheader', 'th scope="row"': 'rowheader' }[t.slice(1)]}"`);
function tableHtml(all, kind, cur) {
  const at = new Map(all.map(m => [m.id, m])), list = [...Store.sessions].filter(s => kind === 'all' || kindOf(s) === kind).sort((a, b) => b.startedAt - a.startedAt), some = S.vs.all ? list : list.slice(0, rowsNow());
  const row = s => {
    const m = at.get(s.id), k = kindOf(s), took = !s.durationSec ? '' : k === 'live' || k === 'play' ? `${used(s)} of ${minutesOf(s)} min` : durLabel(s.durationSec);
    const meta = [s.caseTitle.toLowerCase().startsWith(KIND[k][1]) ? '' : KIND[k][1], s.difficulty, dayLabel(s.date), took, s.hints ? plural(s.hints, 'hint') : ''].filter(Boolean).map(x => x.replace(/ /g, '\u00a0')).join('\u00a0· ');
    const name = `<th scope="row"><a href="#score-${esc(s.id)}">${esc(s.caseTitle)}</a><small>${esc(Up(meta))}</small></th>`, recap = `<td class="rc">${s.transcript?.length ? `<a href="#recap-${esc(s.id)}" aria-label="Recap: ${esc(s.caseTitle)}">Recap</a>` : ''}</td>`;
    if (!m) return `<tr><td class="num no"></td>${name}<td colspan="${SKILLS.length + 3}" class="muted wd">Not scored yet. Open it to get your scorecard.</td>${recap}</tr>`;
    return `<tr${m.id === cur?.id ? ' class="on"' : ''}><td class="num no">${m.no}</td>${name}<td class="num sc">${m.all}</td><td class="rs">${m.prev ? `<button class="res ${m.res}" type="button" data-act="vs-match" data-id="${esc(m.id)}" aria-label="${RES[m.res]} ${m.by}. See this match">${RES[m.res]}${m.by ? `<small>${m.by}</small>` : ''}</button>` : '<span class="res first">First</span>'}</td>${isDrill(m) ? `<td colspan="${SKILLS.length + 1}" class="muted wd">${s.drill ? `${s.drill.correct} of ${s.drill.total} right` : ''}${m.kind === 'sprint' ? ` in ${clock(s.durationSec || 0)}` : ''}</td>` : `<td class="num s10" data-l="Score">${ten(m.score)}</td>${SKILLS.map(k => cellHtml(m, k)).join('')}`}${recap}</tr>`;
  };
  return `<h2>Session by session</h2><p class="cap">The score is out of 10 and the skills are out of 5. The small numbers compare them with your last session of the same kind.</p>
  <div class="ed-panel tight"><div class="scroll" tabindex="0" role="region" aria-label="Every session with its points and scores">${roles(`<table class="log vst"><thead><tr><th class="no"><span class="sr">Number</span></th><th>Session</th><th>Points</th><th>Result</th><th>Score</th>${SKILLS.map(k => `<th>${esc(k.name)}</th>`).join('')}<th><span class="sr">Recap</span></th></tr></thead><tbody>${some.map(row).join('')}</tbody></table>`)}</div></div>
  ${list.length > some.length ? `<button class="btn ghost" type="button" data-act="vs-all">Show all ${list.length} sessions</button>` : ''}`;
}

/* ------------------------------------------------------------------ badges */
// Each one with its sign, what it takes (a case you stopped early doesn’t count for the ones about a score), the session that earned it (m), and for the open ones how far you are (at, from 0 to 1).
function badges(all) {
  const cases = all.filter(m => !isDrill(m)), whole = cases.filter(m => !m.s.part), vals = m => SKILLS.map(k => m.s.scores?.[k.id]).filter(v => typeof v === 'number'), rank = m => LEVELS.indexOf(m.s.difficulty), top = (list, f) => list.length ? Math.max(...list.map(f)) : 0; let run = 0, three = null;
  for (const m of all) { if (m.res === 'first') continue; run = m.res === 'won' ? run + 1 : 0; if (run === 3) three ||= m; }
  const pairs = m => m.prev ? rounds(m, rivalOf(m, 'last')).filter(x => x.d != null) : [], sweep = m => { const r = pairs(m); return r.length >= 5 && r.every(x => x.d > 0); };
  const days = [...new Set(Store.sessions.map(s => s.date))].sort(); let n = 0, five = ''; days.forEach((d, i) => { n = i && dayNo(d) - dayNo(days[i - 1]) === 1 ? n + 1 : 1; if (n >= 5) five ||= d; });
  const now = winRuns(all).now, inRow = daysInRow().now, last = all[all.length - 1], deep = top(whole.filter(m => m.s.difficulty === 'Challenging'), m => m.score), spare = top(cases, m => m.p.fast), points = top(cases, m => m.all), score = top(whole, m => m.score);
  const threes = top(cases, m => vals(m).filter(v => v >= 3).length), swept = top(cases, m => pairs(m).filter(x => x.d > 0).length), beat = (k, of) => k ? `${k} of ${of} so far` : '';
  const one = (icon, name, how, m, at = 0, soon = '', date = m?.s.date || '') => ({ icon, name, how, m: m || null, date, at: date ? 1 : clamp(at, 0, .95), soon: date ? '' : soon });
  return [
    one('flag', 'First match', 'Finish a session with a score.', all[0]),
    one('cup', 'First win', 'Beat your last points.', all.find(m => m.res === 'won'), last?.prev ? last.all / (last.prev.all + 1) : 0, last?.res === 'lost' ? `${plural(-last.gap, 'point')} short last time` : ''),
    one('back', 'Comeback', 'Win the match after a lost one.', all.find(m => m.res === 'won' && m.prev?.res === 'lost'), last?.res === 'lost' ? .5 : 0, last?.res === 'lost' ? `Win your next ${KIND[last.kind][1]}` : ''),
    one('hat', 'Hat-trick', 'Win three matches in a row.', three, now / 3, beat(Math.min(now, 3), 3)),
    one('stairs', 'Step up', 'Win on a harder case than the last one.', cases.find(m => m.res === 'won' && m.prev.s.difficulty && rank(m) > rank(m.prev))),
    one('deep', 'Deep end', 'Score 6 or more in a challenging case.', whole.find(m => m.s.difficulty === 'Challenging' && m.score >= 6), deep / 6, deep ? `Your best so far: ${ten(deep)}` : ''),
    one('clock', 'Ahead of time', 'Score 6 or more with 5 minutes to spare.', cases.find(m => m.p.fast >= 5), spare / 5, spare ? `${minutes(spare)} so far` : ''),
    one('sixty', 'Sixty club', 'Earn 60 points in one case.', cases.find(m => m.all >= 60), points / 60, points ? `Your best so far: ${points}` : ''),
    one('broom', 'Clean sweep', 'Win every skill in one match.', cases.find(sweep), swept / 7, swept ? `${plural(swept, 'skill')} so far` : ''),
    one('wheel', 'All-rounder', 'Score 3 or more in every skill, in one case.', cases.find(m => vals(m).length >= 6 && vals(m).every(v => v >= 3)), threes / 7, threes ? `${plural(threes, 'skill')} so far` : ''),
    one('star', 'Top marks', 'Score 8 or more in a case.', whole.find(m => m.score >= 8), score / 8, score ? `Your best so far: ${ten(score)}` : ''),
    one('days', 'Five days', 'Practise five days in a row.', all.find(m => m.s.date === five), inRow / 5, inRow > 1 ? beat(Math.min(inRow, 5), 5) : '', five)
  ];
}
// A badge is a picture. One that’s still open is an outline, and it fills up from below as you get closer.
function badgesHtml(all) {
  const list = badges(all), got = list.filter(x => x.date).length;
  return `<div class="headrow"><h2>Your badges</h2><p class="cap">${got === list.length ? 'You have all of them.' : `You have ${got} of ${list.length}. An open one fills up as you get closer.`}</p></div>
  <ul class="ed-show badges">${list.map(x => `<li><div class="ed-exhibit${x.date ? '' : ' open'}">${M.pic(x.icon, x.date ? 1 : x.at)}<span class="nm">${x.name}</span><span>${x.how}</span><b>${x.date ? `Yours since ${esc(midDay(x.date)).replace(/ /g, '\u00a0')}` : x.soon || ''}</b></div></li>`).join('')}</ul>`;
}
// What a session has won for good: a step up in the building, and badges.
function gainHtml(all, m) {
  const up = isDrill(m) ? null : level(all).ups.find(u => u.m === m), got = badges(all).filter(x => x.m === m), next = up && RANKS[up.i + 1]; if (!up && !got.length) return '';
  const one = (pic, name, what, tip = '') => `<li${tip ? ` title="${esc(tip)}"` : ''}>${M.pic(pic)}<span><b>${name}</b><small>${what}</small></span></li>`;
  return `<ul class="gain" aria-label="What you’ve won for good">${up ? one(LOOK[up.i], `Promoted to ${RANKS[up.i][0]}`, next ? `Congratulations! ${next[0]} is next, from ${next[1]} points.` : 'Congratulations! That’s the top floor.') : ''}${got.map(x => one(x.icon, x.name, 'New badge', x.how)).join('')}</ul>`;
}

/* ------------------------------------------------------------------ the page */
// The top of the Progress page: everything up to your strong and weak spots.
function page() {
  const all = matches(), kinds = Object.keys(KIND).filter(k => Store.sessions.some(s => kindOf(s) === k)); if (S.vs.kind !== 'all' && !kinds.includes(S.vs.kind)) S.vs.kind = 'all';
  const kind = S.vs.kind, list = kind === 'all' ? all : all.filter(m => m.kind === kind), cur = list.find(m => m.id === S.vs.id) || list[list.length - 1], last = list[list.length - 1];
  const top = stage(all, {
    head: () => '<h1>You versus you</h1>', foot: api.Account.nudge(), floor: roadHtml, night: 1,
    text: (l, r) => !all.length ? `Every session earns points and plays against your last one of the same kind. ${stepText(l)}` : `You’re ${aRank(l.i)}. ${formText(l)} ${l.n && l.v < RANKS[l.i][1] ? 'That’s below your best form, but nobody takes your floor away. ' : ''}${stepText(l, r && r.all + 1)}`
  });
  const pick = `<div class="wrap pick">${kinds.length > 1 ? segHtml('Which sessions', 'vs-kind', kind, [['all', 'All'], ...kinds.map(k => [k, KIND[k][0]])]) : ''}${rulesHtml(kinds)}</div>`;
  if (!cur) return `${top}${pick}<section class="wrap pgs"><h2>${Store.sessions.length ? 'No points yet' : 'No matches yet'}</h2><p>${Store.sessions.length ? 'None of these has a score yet. Open one to get its scorecard, and the first match can start.' : 'Play a case, do a live interview or finish a maths sprint. From the second one on, you play against your last.'}</p>${Store.sessions.length ? tableHtml(all, kind) : '<div class="row"><a class="btn" href="#practice">Choose a case</a><a class="btn" href="#maths">Do a maths sprint</a></div>'}</section><section class="ed-floor"><div class="wrap">${badgesHtml(all)}</div></section>`;
  if (cur.i < 2) S.vs.who = 'last';   // with one earlier session, last time, best and average are the same
  return `${top}${pick}
  <section class="wrap pgs"><div class="headrow"><h2>${cur === last ? 'Your latest match' : `Match ${cur.no}`}</h2>${cur.i > 1 ? segHtml('Play against', 'vs-who', S.vs.who, [['last', 'Last time'], ['best', 'My best'], ['avg', 'My average']]) : ''}</div>
  ${duelHtml(cur, S.vs.who)}${nextHtml(last, /#lesson-/.test(advice(trend(all.filter(m => m.kind === last.kind)))))}</section>
  <section class="wrap pgs" aria-labelledby="st-h">${standHtml(all, kind)}${chartHtml(list, cur)}</section>
  <section class="ed-floor"><div class="wrap">${badgesHtml(all)}</div></section>
  <section class="wrap pgs"><h2>Your record</h2>${recordHtml(list, kind)}${tableHtml(all, kind, cur)}</section>`;
}
function drawn() {
  const c = $('#mcols'), now = $('#prog .road [aria-current]'); if (c) c.scrollLeft = c.scrollWidth;
  if (now) now.parentNode.scrollLeft = now.offsetLeft - now.parentNode.offsetLeft - 16;
}
// For the scorecard and the end of an interview: what you earned, whether you beat yourself, a step up and new badges.
function line(id) {
  const all = matches(), m = all.find(x => x.id === id); if (!m) return '';
  const what = KIND[m.kind][1], head = m.prev ? { won: 'You beat yourself', lost: 'Your last one was better', draw: 'A draw with yourself' }[m.res] + (m.by ? ' ' + m.by : '') : `Your first ${what}`;
  const text = !m.prev ? 'That’s the number to beat next time.' : `Your last ${what} earned ${m.prev.all}.${m.top ? ' That’s a new record.' : m.res === 'won' ? ` Your best is still ${Math.max(...m.line.slice(0, m.i).map(x => x.all))}.` : ''}`;
  return `<div class="vs1"><span class="tw">${M.bar(partsOf(m.p))}${m.prev ? M.bar(partsOf(m.prev.p), 1) : ''}</span><p class="pt"><ck-count data-key="line${esc(m.id)}">${m.all}</ck-count><small>${m.all === 1 ? 'point' : 'points'}</small></p>
  <div><p class="vd">${head}</p><p>${m.p.hard || m.p.fast ? `${receipt(m)}. ` : ''}${text} <button class="link" type="button" data-act="vs-match" data-id="${esc(m.id)}">See the match</button></p></div>${gainHtml(all, m)}</div>`;
}
// The last thing on the scorecard of a case that took you a floor up: you ride up to it, and hear what you’ve been promoted to.
function promo(id) {
  const all = matches(), l = level(all), up = l.ups.find(u => u.m.id === id); if (!up) return '';
  const [name, from] = RANKS[up.i], now = up.i === l.i, why = up.n === 1 ? `This was your first case. It earned ${plural(up.v, 'point')}, and ${name} starts at ${from}.` : `With this case, your ${up.n === 2 ? 'first two' : 'last three'} earned ${up.v} points each on average, and ${name} starts at ${from}.`;
  return `<section class="ed-panel promo" aria-labelledby="up-h">${M.open('lift', { ...building(l), joy: now ? 1 : 0 })}${M.screen('', namesHtml(l))}${M.close}
  <div>${now ? '<p class="hurra">Congratulations!</p>' : ''}<h2 id="up-h">${now ? 'You’ve been promoted' : 'This case got you promoted'} to ${name}</h2><p>${why}</p><p>${now ? stepText(l) : `That was ${esc(onDay(up.m.s.date))}. You’re ${aRank(l.i)} now.`}</p><a class="btn" href="#progress">See your progress</a></div></section>`;
}
const plain = h => h.replace(/<[^>]+>/g, '');
// One sentence for the home page and the account page, and the whole picture as text for the doubt chat.
function short(where) {
  const all = matches(); if (!all.length) return '';
  const t = trend(all.filter(m => m.kind === mainKind(all))), l = level(all); return `${t.v === 'early' ? `${plural(all.length, 'session')} done` : trendHead(t)}.${l.n && where !== 'home' ? ` You’re ${aRank(l.i)}.` : ''}`;
}
// On the Practice page: who you are and what there is to beat.
function tobeat() {
  const all = matches(), l = level(all), r = rival(all); if (!r) return '';
  return `<p class="tobeat">${M.pic(LOOK[l.i])}<span><b>${plural(r.all, 'point')} to beat.</b> You’re ${aRank(l.i)}${l.next ? `, and ${l.next.name} comes next` : ''}.</span></p>`;
}
// The same for the chat: what wins the next match, and what takes you a step up.
function told(p) {
  const all = matches(), l = level(all), m = rival(all, p.vs), win = m ? plain(goalLine({ topic: p.topic, difficulty: p.difficulty || suggest(m), vs: p.vs })) + (p.difficulty ? '' : ` That’s for ${aCase(suggest(m))} case.`) : '';
  return { win, up: l.n ? plain(`You’re ${aRank(l.i)}. ${formText(l)} ${stepText(l, m && m.all + 1)}`) : '' };
}
function summary() {
  const all = matches(); if (!all.length) return '';
  const l = level(all), ts = Object.keys(KIND).filter(k => all.some(m => m.kind === k)).map(k => trend(all.filter(m => m.kind === k)));
  return `POINTS: ${FULL} at most for a session. In a case: the score out of 10 times ${EACH}, plus a quarter of that for a moderate case or half for a challenging one, plus a point for every minute to spare (${MOST} at most, and only from a score of ${GOOD}).\n${ts.map(t => `${KIND[t.kind][0]}: ${trendHead(t)}. ${trendText(t)}${whyList(t).length ? ` Why: ${whyList(t).map(w => `${w.word.toLowerCase()} ${w.d > 0 ? '+' : '−'}${Math.abs(w.d)}`).join(', ')}.` : ''} ${plain(advice(t))}`).join('\n')}${l.n ? `\nPosition: ${l.name}, ${l.v} points a case over the last ${l.n}. ${plain(stepText(l))} The positions: ${RANKS.map(([n, v]) => `${n} from ${v}`).join(', ')}. Nobody steps down.` : ''}\nBadges: ${badges(all).filter(x => x.date).map(x => x.name).join(', ') || 'none yet'}. Open: ${badges(all).filter(x => !x.date).map(x => `${x.name} (${x.how}${x.soon ? ' ' + x.soon : ''})`).join('; ') || 'none'}`;
}
return { page, drawn, line, promo, cost, matches, rivalOf, rounds, badges, pointsOf, minutesOf, trend, level, needed, short, summary, RANKS, rival, suggest, goalOf, goalFor, goalLine, poster, told, climb, tobeat };
};
