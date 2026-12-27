// CaseKraft: voice. The interviewer reads its lines out loud, and you answer by talking.
// In Claude it uses Claude's voice and dictation. Everywhere else it uses the voice and the speech recognition built into your browser.
// CaseKraft keeps no recording, only the text. In Chrome, Edge and Safari, the browser's own speech service turns your voice into that text.
window.CK_VOICE = (() => {
'use strict';
const wait = ms => new Promise(r => setTimeout(r, ms));
const fail = code => Object.assign(new Error(code), { code });

/* ------------------------------ how a line sounds ------------------------------ */
const MONEY = { '₹': ['rupee', 'rupees'], $: ['dollar', 'dollars'], US$: ['dollar', 'dollars'], C$: ['Canadian dollar', 'Canadian dollars'], S$: ['Singapore dollar', 'Singapore dollars'], HK$: ['Hong Kong dollar', 'Hong Kong dollars'], A$: ['Australian dollar', 'Australian dollars'], '£': ['pound', 'pounds'], '€': ['euro', 'euros'] };
const LONG = { cr: 'crore', bn: 'billion', mn: 'million', m: 'million', k: 'thousand', b: 'billion' };
const isRow = l => /\|/.test(l) || /\t/.test(l) || /^\s*[-=+_]{4,}\s*$/.test(l) || (/\S\s{3,}\S/.test(l) && /\d/.test(l));
// Money, signs and symbols in words. Tables are not read out: they are on the screen.
function spoken(text) {
  const out = []; let told = false;
  for (const l of String(text).split('\n')) if (isRow(l)) { if (!told) out.push('The numbers are on your screen.'); told = true; } else out.push(l);
  return out.join('\n')
    .replace(/[*#`_]/g, '').replace(/(\d),(?=\d)/g, '$1')
    .replace(/([−-]\s?)?(US\$|C\$|S\$|HK\$|A\$|[₹$£€])\s?(\d+(?:\.\d+)?)(?:\s?(crore|lakh|million|billion|trillion|thousand|cr|bn|mn|k|m|b)\b)?/gi, (all, neg, c, n, big) => {
      const [one, many] = MONEY[c.toUpperCase()] || MONEY[c] || ['', ''], w = big ? LONG[big.toLowerCase()] || big.toLowerCase() : '';
      const sum = !w && /^\d+\.\d\d$/.test(n) ? `${n.split('.')[0]} ${n.startsWith('1.') ? one : many} ${+n.split('.')[1] || ''}` : `${n}${w ? ' ' + w : ''} ${n === '1' && !w ? one : many}`;
      return (neg ? 'minus ' : '') + sum.trim();
    })
    .replace(/(\d)\s?%/g, '$1 percent').replace(/(\d)\s?x\b(?!\s?\d)/g, '$1 times')
    .replace(/(^|[\s(])[−-](?=\d)/g, '$1minus ').replace(/(\d)\s?[–-]\s?(?=\d)/g, '$1 to ')
    .replace(/\s?×\s?/g, ' times ').replace(/\s?÷\s?/g, ' divided by ').replace(/\s−\s/g, ' minus ').replace(/\s?≈\s?/g, ' about ').replace(/\s=\s/g, ' equals ').replace(/\s\+\s/g, ' plus ').replace(/\s?→\s?/g, ' to ')
    .replace(/\bM&A\b/g, 'M and A').replace(/\bP&L\b/g, 'P and L').replace(/\s&\s/g, ' and ').replace(/\be\.g\./gi, 'for example').replace(/\bi\.e\./gi, 'that is').replace(/\bvs\.?(?=\s)/gi, 'versus').replace(/\bn\/a\b/gi, 'not available')
    .replace(/[“”"]/g, '').replace(/\s?[–—]\s/g, ', ').replace(/[()[\]]/g, ', ').replace(/ ,/g, ',').replace(/,{2,}/g, ',').replace(/,([.?!])/g, '$1').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}
// Whole sentences where possible, in pieces a voice can take.
function pieces(text, max) {
  const out = [];
  for (let s of text.split(/(?<=[.!?:])\s+|\n+/).map(x => x.trim()).filter(Boolean)) {
    while (s.length > max) { let i = s.lastIndexOf(', ', max); if (i < max * .4) i = s.lastIndexOf(' ', max); if (i < 1) i = max; out.push(s.slice(0, i + 1).trim()); s = s.slice(i + 1).trim(); }
    if (out.length && max > 400 && out[out.length - 1].length + s.length < max) out[out.length - 1] += ' ' + s; else if (s) out.push(s);
  }
  return out;
}

/* ------------------------------ the browser's own voice ------------------------------ */
const REGION = { IN: 'India', GB: 'Britain', US: 'America', AU: 'Australia', CA: 'Canada', IE: 'Ireland', NZ: 'New Zealand', ZA: 'South Africa', SG: 'Singapore', HK: 'Hong Kong', KE: 'Kenya', NG: 'Nigeria', PH: 'the Philippines', TZ: 'Tanzania' };
const ODD = /desktop|espeak|compact|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|\bfred\b|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|grandma|grandpa|\bflo\b|eddy|\breed\b|rocko|sandy|shelley/i;
const home = () => { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* unknown */ } return /Kolkata|Calcutta/.test(z) ? 'en-IN' : /^en-/i.test(navigator.language || '') ? navigator.language : 'en-IN'; };
function browserMouth() {
  const syn = window.speechSynthesis, U = window.SpeechSynthesisUtterance; if (!syn || !U) return null;
  let all = [], turn = 0; const alive = new Set(), bad = new Map();   // alive: a voice can fall silent halfway if nothing holds on to its line. bad: voices that couldn't be reached, and since when.
  const natural = v => /natural|neural|premium|enhanced|siri/i.test(v?.name || ''), down = v => Date.now() - (bad.get(v.voiceURI) || 0) < 18e4;
  const load = () => { try { all = syn.getVoices() || []; } catch { all = []; } };
  const region = v => (v.lang || '').replace('_', '-').split('-')[1]?.toUpperCase() || '';
  const rank = v => { const r = region(v); return ({ IN: 40, GB: 30, US: 26, AU: 22, IE: 20 }[r] || 10) + (natural(v) ? 50 : 0) - (down(v) ? 200 : 0) + (/google/i.test(v.name) ? 25 : 0) - (ODD.test(v.name) ? 60 : 0) + (r && home().endsWith(r) ? 6 : 0); };
  const english = () => all.filter(v => /^en\b/i.test(v.lang || '')).sort((a, b) => rank(b) - rank(a));
  const M = {
    kind: 'browser', onVoices: null, natural: () => !all.length || natural(english()[0]),
    list: () => english().slice(0, 14).map(v => ({ id: v.voiceURI, name: v.name.replace(/^(?:Microsoft|Google) /, '').replace(/ Online| \(Natural\)| - English.*$| \(English.*\)$/g, '').trim() + (REGION[region(v)] ? ', ' + REGION[region(v)] : '') })),
    // A second voice for the strong answers, so that you can hear who is talking. With only one voice here, it gets a lower pitch.
    other(id) {
      const l = english(), me = l.find(v => v.voiceURI === id) || l[0], rest = l.filter(v => v !== me && !ODD.test(v.name)), o = rest.find(v => region(v) === region(me)) || rest[0];
      return o ? { voice: o.voiceURI } : { pitch: .75 };
    },
    // Phones let a page speak only once it has made a sound during a tap. This is that sound, and it is silent.
    unlock() { try { const u = new U(' '); u.volume = 0; syn.speak(u); } catch { /* it will say so when it speaks */ } },
    async speak(text, { voice, rate = 1, pitch = 1 } = {}) {
      const my = ++turn; if (syn.speaking || syn.pending) { syn.cancel(); await wait(90); }
      for (let i = 0; !all.length && i < 12; i++) { load(); if (!all.length) await wait(120); }
      const list = english(); let v = all.find(x => x.voiceURI === voice && !down(x)) || list[0] || null;
      // A natural voice sounds best when it gets a few sentences at a time. Others stop in the middle of long lines.
      for (const p of pieces(spoken(text), natural(v) ? 420 : 180)) {
        if (my !== turn) return 'stopped'; let how;
        try { how = await line(p, v, rate, pitch); }
        catch (e) {   // most good voices are online: if one can't be reached, a voice on this device takes over
          const o = e?.code === 'unavailable' && my === turn && v && !v.localService ? list.find(x => x.localService && x !== v) : null; if (!o) throw e;
          bad.set(v.voiceURI, Date.now()); v = o; how = await line(p, v, rate, pitch);
        }
        if (how === 'stopped') return 'stopped';
      }
      return my === turn ? 'done' : 'stopped';
    },
    stop() { turn++; try { syn.cancel(); } catch { /* nothing to stop */ } }
  };
  function line(t, v, rate, pitch) {
    return new Promise((res, rej) => {
      const u = new U(t); alive.add(u); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = home(); u.rate = rate; u.pitch = pitch;
      let w = 0; const end = (f, x) => { clearTimeout(w); alive.delete(u); u.onstart = u.onend = u.onerror = null; f(x); };
      // Some voices never start, or never say that they have finished. Don't wait for those.
      w = setTimeout(() => { syn.cancel(); end(rej, fail('unavailable')); }, 6000);
      u.onstart = () => { clearTimeout(w); w = setTimeout(() => { syn.cancel(); end(res, 'done'); }, 5000 + t.length * 170 / rate); };
      u.onend = () => end(res, 'done');
      u.onerror = e => /interrupted|cancell?ed/.test(e.error) ? end(res, 'stopped') : end(rej, fail(e.error === 'not-allowed' ? 'no_gesture' : 'unavailable'));
      try { syn.resume(); syn.speak(u); } catch { end(rej, fail('unavailable')); }
    });
  }
  load(); try { syn.addEventListener('voiceschanged', () => { load(); M.onVoices?.(); }); } catch { /* old browser: the list loads on the first line */ }
  addEventListener('pagehide', () => M.stop());
  return M;
}

/* ------------------------------ Claude's voice ------------------------------ */
async function claudeMouth(claude) {
  let t = null; try { t = await claude.use('tts'); } catch { t = null; }
  if (!t) return null;
  return {
    kind: 'claude', onVoices: null, unlock() {},
    list: () => [['buttery', 'Warm'], ['airy', 'Light'], ['glassy', 'Clear'], ['rounded', 'Full']].map(([id, name]) => ({ id, name })),
    other: id => ({ voice: id === 'glassy' ? 'buttery' : 'glassy' }),
    async speak(text, { voice, rate = 1 } = {}) {
      const parts = pieces(spoken(text), 1900); if (!parts.length) return 'done';
      try { await t.speak(parts.length > 1 ? parts.map(x => ({ text: x })) : parts[0], { voice: voice || 'buttery', rate, language: 'en' }); return 'done'; }
      catch (e) { if (e?.code === 'stopped') return 'stopped'; throw e; }
    },
    stop() { try { t.stop(); } catch { /* nothing to stop */ } }
  };
}

/* ------------------------------ the microphone on a tape ------------------------------ */
// Keeps the last 40 seconds of sound in this page's memory, so that a new session can hear again what the last one missed. It is never saved.
// It also knows when you are talking and when you pause. While it is behind, it shortens the pauses until it has caught up.
const TAPE = `registerProcessor('ck-tape', class extends AudioWorkletProcessor {
  constructor() {
    super(); this.F = 1024; this.N = Math.ceil(sampleRate * 40 / this.F); this.b = new Float32Array(this.N * this.F); this.on = new Uint8Array(this.N);
    this.w = this.r = this.sum = this.said = this.quiet = this.k = this.no = 0; this.floor = .004;
    this.port.onmessage = ({ data: [to, no] }) => { this.no = no; this.r = Math.min(this.w, Math.max(0, this.w - this.b.length + this.F * 8, Math.floor(to / 128) * 128)); this.quiet = 0; };
  }
  process([i], [o]) {
    const x = i[0], y = o[0], L = y.length, S = this.b.length, F = this.F;
    for (let k = 0; k < L; k++) { const v = x ? x[k] : 0; this.b[(this.w + k) % S] = v; this.sum += v * v; }
    this.w += L;
    if (this.w % F === 0) {
      const l = Math.sqrt(this.sum / F); this.sum = 0; this.floor = l < this.floor ? this.floor * .8 + l * .2 : Math.min(this.floor * 1.003, .02);
      this.on[(this.w / F - 1) % this.N] = l > Math.max(.005, this.floor * 3.5) ? 1 : 0;
    }
    if (this.w - this.r > F * 12) for (let g = 0; g < 6; g++) {
      const f = Math.floor(this.r / F); let still = true; for (let k = 0; k < 10 && still; k++) still = (f + k + 1) * F <= this.w && !this.on[(f + k) % this.N];
      if (!still) break; this.r += F; this.quiet++;
    }
    const n = Math.min(L, this.w - this.r); for (let k = 0; k < n; k++) y[k] = this.b[(this.r + k) % S];
    this.r += n;
    if (this.r % F === 0 && this.r) { if (this.on[(this.r / F - 1) % this.N]) { this.said++; this.quiet = 0; } else this.quiet++; }
    if (++this.k % 24 === 0) this.port.postMessage({ no: this.no, w: this.w, r: this.r, said: this.said * F / sampleRate, quiet: this.quiet * F / sampleRate });
    return true;
  }
});`;
async function openTape() {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }), off = () => { for (const t of st.getTracks()) t.stop(); }; let ctx, no = 0;
  try {
    ctx = new AudioContext({ sampleRate: 16000 }); if (ctx.state !== 'running') await Promise.race([ctx.resume(), wait(900)]); if (ctx.state !== 'running') throw fail('tape');
    const url = URL.createObjectURL(new Blob([TAPE], { type: 'text/javascript' })); try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    const n = new AudioWorkletNode(ctx, 'ck-tape', { outputChannelCount: [1] }), out = ctx.createMediaStreamDestination();
    // w and r: how much has been taped, and how much of it has been played. said and quiet: seconds of talking played so far, and seconds since the last word.
    const T = { track: out.stream.getAudioTracks()[0], w: 0, r: 0, said: 0, quiet: 0, rate: ctx.sampleRate, tick: null, lost: null, to(p) { T.r = p; T.quiet = 0; n.port.postMessage([p, ++no]); }, close() { T.tick = T.lost = n.port.onmessage = null; off(); ctx.close().catch(() => {}); } };
    n.port.onmessage = ({ data: d }) => { T.w = d.w; if (d.no !== no) return; T.r = d.r; T.said = d.said; T.quiet = d.quiet; T.tick?.(); };   // news from before the last jump doesn't count
    st.getAudioTracks()[0].onended = () => T.lost?.();   // the microphone was unplugged
    ctx.createMediaStreamSource(st).connect(n); n.connect(out); return T;
  } catch (e) { off(); ctx?.close().catch(() => {}); throw e; }
}

/* ------------------------------ the browser's speech recognition ------------------------------ */
// It looks just like Claude's dictation from the outside (start, stop, onPartial, onFinal, onState), so every microphone button works with either.
// What it has to cope with, tried out with recordings in Chrome and Edge in December 2026:
//  - Chrome stops writing after 15 to 20 seconds of talking without a longer pause. It doesn't report that: the session just stays silent.
//  - Edge's speech service breaks off with a network error now and then, and works again right away.
//  - Both end the session by themselves when it's quiet, and phones do so after every sentence.
// So it goes on listening until you say you're done. It cuts long answers at a pause, and starts again whenever words stop coming.
// In Chrome on a computer the sound comes from the tape above, so that nothing is lost in between.
function browserEar() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
  const UA = navigator.userAgent, android = /Android/i.test(UA), subs = { partial: [], final: [], state: [] }, emit = (k, x) => { for (const f of subs[k]) f(x); }, now = () => performance.now();
  let taped = 'processLocally' in R.prototype && /Chrome\//.test(UA) && !/Edg|OPR|Android|Mobile/.test(UA) && !!(window.AudioWorkletNode && navigator.mediaDevices?.getUserMedia);
  let rec = null, tape = null, want = false, live = false, lang = '', tail = '', held = '', why = '', hint = '', seam = '', tries = 0, heard = false, ever = false, born = 0, dog = 0, turn = 0, ended = null, opened = null, closing = null;
  let endAt = 0, from = 0, due = 0, asleep = -1, said = 0;   // on the tape: where you pressed Done, where the next session starts, when it may, and how much had been said when it went quiet. said counts the words.
  const FATAL = { 'not-allowed': 'not_granted', 'service-not-allowed': 'not_granted', 'language-not-supported': 'language' }, HICCUP = { network: 'offline', 'audio-capture': 'no_mic', aborted: 'unavailable' };
  const PAUSE = [0, 120, 400, 900, 1600, 2600, 3000, 3000];   // how long to wait before each new try
  const count = t => t.split(/\s+/).filter(Boolean).length, bare = t => t.toLowerCase().split(/\s+/).map(x => x.replace(/[^\p{L}\p{N}]+/gu, '')).filter(Boolean), close = () => { try { rec.stop(); } catch { over(); } }, drop = () => { try { rec.abort(); } catch { over(); } };
  const tell = h => { if (h !== hint && live) { hint = h; emit('state', { state: 'listening', hint }); } };
  const E = {
    kind: 'browser', lang: '',
    onPartial(f) { subs.partial.push(f); }, onFinal(f) { subs.final.push(f); }, onState(f) { subs.state.push(f); },
    async start({ language } = {}) {
      if (live) return;
      const my = ++turn; lang = language || E.lang || home(); want = live = true; heard = false; why = tail = held = seam = hint = ''; tries = from = due = said = 0; asleep = -1; born = now(); opened = null;
      if (taped) try { tape = await openTape(); if (my !== turn || !want) { tape.close(); tape = null; live = false; throw fail('stopped'); } tape.tick = tick; tape.lost = () => { why = 'no_mic'; want = false; endAt = 0; if (rec) close(); else over(); }; }
        catch (e) { const no = { NotAllowedError: 'not_granted', NotFoundError: 'no_mic' }[e?.name] || (e?.code === 'stopped' ? 'stopped' : ''); if (no) { live = want = false; throw fail(no); } taped = false; }
      if (tape) { emit('state', { state: 'listening' }); born = now(); session(); return; }   // the tape is running, so you can talk while the session opens
      return plain();
    },
    stop() {
      if (!live) return Promise.resolve();
      return closing ||= E.end().finally(() => { closing = null; });
    },
    end() {
      want = false; let ms = 3000; if (tape) { endAt = tape.w; const late = (endAt - (rec ? tape.r : from)) / tape.rate; ms = Math.min(16000, 4000 + late * 1000); if (late > 1.5) tell('last'); }
      return new Promise(res => { const t = setTimeout(over, ms); ended = () => { clearTimeout(t); res(); }; if (!tape) { if (rec) close(); else over(); } });
    }
  };
  function plain() {
    clearInterval(dog); dog = setInterval(watch, 500);
    return new Promise((res, rej) => { opened = code => { opened = null; if (code) rej(fail(code)); else { emit('state', { state: 'listening' }); res(); } }; session(); });
  }
  const shown = () => [held, tail].filter(Boolean).join(' '), flush = () => { const t = shown(); held = tail = ''; if (t) give([t]); };   // words it was still working out
  // Sometimes the service throws away what it had already written and goes on with the next sentence. What you have seen stays, unless it comes back by itself.
  const hold = t => { if (held && kept(held, t) >= .5) held = ''; if (kept(tail, t) < .5) held = shown(); };
  function kept(old, t) {   // how many words of the old text are still in the new one, in the same order
    const a = bare(old), b = bare(t); let row = Array(b.length + 1).fill(0);
    for (const x of a) { const nu = [0]; for (let j = 1; j <= b.length; j++) nu[j] = x === b[j - 1] ? row[j - 1] + 1 : Math.max(row[j], nu[j - 1]); row = nu; }
    return a.length < 3 ? 1 : row[b.length] / a.length;
  }
  // After a cut in the middle of a word or two, the new session may repeat them.
  function give(alts) {
    if (seam) { const a = bare(seam); seam = ''; alts = alts.map(t => { const b = t.split(/\s+/); for (let n = Math.min(6, a.length, b.length); n; n--) if (a.slice(-n).join(' ') === bare(b.slice(0, n).join(' ')).join(' ')) return b.slice(n).join(' '); return t; }).filter(Boolean); }
    if (alts[0]) { said += count(alts[0]); emit('final', { text: alts[0], alts }); }
  }
  function over() {
    if (!live) return;
    turn++; flush(); clearInterval(dog); clearTimeout(rec?.late); if (tape?.said > 15 && said < tape.said * .7) taped = false;   // far too few words for so much talking: do without the tape next time
    tape?.close(); tape = rec = null; live = want = false; emit('state', { state: 'idle', ...(why ? { reason: why } : {}) });
    const f = ended; ended = null; f?.();
  }
  // With the tape. It cuts a long answer at a pause, and it notices when words stop coming although you're talking.
  function tick() {
    const me = rec, s = x => x / tape.rate, done = !want && tape.r >= endAt;
    if (want && !heard && now() - born > 7000) tell(tape.said < .3 ? 'quiet' : hint === 'quiet' ? '' : hint);
    if (!me) {   // between two sessions: the next one opens when you talk, or after a few seconds anyway
      const more = asleep < 0 || tape.said > asleep;
      if (!want && !more) over(); else if (now() >= due && (more || now() > due + 4000)) session();
      return;
    }
    if (me.cut != null) return;
    const age = s(tape.r - me.from), dry = tape.said - me.said, deaf = dry > (me.words ? 2.6 : 6.5);
    if (done || deaf || (age > 8 && tape.quiet >= .22) || (age > 11 && tape.quiet >= .1) || age > 15) { me.cut = tape.r; me.deaf = deaf; me.had = count(shown()); close(); me.late = setTimeout(() => { if (me === rec) drop(); }, 2500); }
  }
  // Without the tape there is only the clock: no word for a while means a pause, or a session that has gone deaf. A new one does no harm in either case.
  function watch() {
    const me = rec; if (want && !heard && now() - born > 9000) tell('quiet');
    if (me && want && me.open && now() - me.seen > (shown() ? 3500 : me.words ? 6500 : 12000)) { me.seen = now(); drop(); }
  }
  function session() {
    const me = rec = new R(); let last = -1; Object.assign(me, { cut: null, words: false, got: 0, had: 0, open: false, seen: now(), born: now() });
    if (tape) { if (from) tape.to(from); Object.assign(me, { from: tape.r, last: tape.r, said: tape.said, said0: tape.said }); }
    me.lang = lang; me.interimResults = true; me.continuous = !android; me.maxAlternatives = 5;
    me.onstart = () => { if (me !== rec) return; me.open = true; me.seen = now(); opened?.(); };
    me.onresult = e => {
      if (me !== rec || !live) return; let mid = ''; const had = tail, n0 = me.got; me.seen = now();
      for (let i = last + 1; i < e.results.length; i++) {
        const r = e.results[i], t = (r[0]?.transcript || '').trim(); if (!t) continue;
        // Android reports the same words several times as final, with no confidence, before the real result.
        if (r.isFinal && !(android && r[0].confidence === 0)) {
          let alts = [...r].map(a => a.transcript.trim()).filter(Boolean); const all = shown(), i0 = kept(all, t) < .5 ? alts.findIndex(x => kept(all, x) >= .7) : -1;
          if (i0 > 0) { alts = [alts[i0], ...alts.filter((_, j) => j !== i0)]; held = ''; } else hold(t);
          last = i; tail = ''; me.words = true; me.got += count(t); if (held) flush(); give(alts);
        } else mid += (mid ? ' ' : '') + t;
      }
      if (mid) { hold(mid); tail = mid; me.words = true; emit('partial', { text: shown() }); }
      if (me.words) { heard = ever = true; tries = 0; if (hint !== 'last') tell(''); }
      if (tape && (tail !== had || me.got !== n0)) { me.said = tape.said; me.last = tape.r; }
    };
    me.onerror = e => {
      if (me !== rec) return;
      if (FATAL[e.error] || (e.error === 'audio-capture' && !heard && !tape)) { why = heard && FATAL[e.error] === 'not_granted' ? 'paused' : FATAL[e.error] || 'no_mic'; want = false; endAt = 0; opened?.(why); }
      else if (HICCUP[e.error]) me.bad = HICCUP[e.error];
    };
    me.onend = () => { clearTimeout(me.late); if (me !== rec || !live) return; if (why) { over(); return; } if (tape) next(me); else again(me); };
    try { tape ? me.start(tape.track) : me.start(); } catch { why = 'unavailable'; if (opened) opened(why); over(); }
  }
  const lost = me => { if (tries < PAUSE.length && !(me.bad === 'offline' && navigator.onLine === false)) return false; why = heard ? 'paused' : me.bad || 'unavailable'; want = false; if (opened) opened(why); over(); return true; };
  // A session on the tape has ended: where does the next one start?
  function next(me) {
    const cut = me.cut ?? tape.r, talked = tape.said - me.said0 > .4, whole = me.cut != null && (!me.deaf || me.got > me.had + 1), rest = shown(); from = cut;
    if (me.words) { if (!whole && tape.said - me.said > .3) { from = Math.max(me.from, me.last - .7 * tape.rate); flush(); seam = rest || seam; } }
    // Not a single word although you talked: once more from there. If that doesn't help either, go on with what came after it.
    else if (talked && !(me.cut != null && !want && tape.r >= endAt && tries)) { if (++tries % 2) from = me.from; if (lost(me)) return; if (tries > 1) tell('keep'); }
    flush(); rec = null;
    if (!want && from >= endAt - .2 * tape.rate) { over(); return; }
    // The tape has never worked here: listen without it.
    if (!ever && tries > 2 && want) { tape.close(); tape = null; taped = false; tries = 0; plain().catch(() => {}); return; }
    asleep = talked ? -1 : tape.said + .12; due = now() + (PAUSE[tries] || 0);
  }
  // The same without the tape: open the next session at once.
  function again(me) {
    if (!want) { over(); return; }
    if (me.bad || (!me.words && now() - me.born < 700)) tries++; if (lost(me)) return; if (tries > 1) tell('gap');
    flush(); rec = null; const my = turn, go = () => { if (my !== turn || !live) return; if (want) session(); else over(); };
    if (PAUSE[tries]) setTimeout(go, PAUSE[tries]); else go();
  }
  return E;
}
return { spoken, pieces, browserMouth, claudeMouth, browserEar, home };
})();
