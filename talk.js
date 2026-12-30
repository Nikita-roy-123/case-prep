// CaseKraft: the discussion under the lessons and cases, and the feedback form.
// Comments and feedback are in the same Firebase database as the accounts, and firestore.rules says who may do what:
//   comments   everyone reads them. People who are signed in write them, one every ten seconds, under a name they choose.
//              They can delete their own, and the person who runs the site can delete any
//   feedback   everyone can send some, also without an account. Only the person who runs the site can read it, on #inbox
//   admins     says who runs the site. You add that entry by hand in the Firebase console (README.md)
// Without Firebase, in the Claude version, the links lead to the discussion on the public site, so that there is only one.
window.CK_TALK = api => {
'use strict';
const { $, $$, esc, LS, S, IN_CLAUDE, LESSON, MOCK, TOPIC, newId, plural, dayKey, dayLabel, pad, openDlg, closeDlg, confirmDlg } = api, Account = api.Account;
const SITE = window.CK_CONFIG?.site || document.querySelector('meta[property="og:url"]')?.content || '', on = Account.on;
const MOST = 2000, NAME = 40, NOTE = 3000, PAUSE = 11e3, zz = ms => new Promise(r => setTimeout(r, ms));
const T = { list: new Map(), at: new Map(), last: 0, admin: null, re: '', names: 0 };   // list: page → comments. at: when they were fetched
const out = (hash, text, cls = '') => `<a class="${cls}" href="${esc(SITE + hash)}" target="_blank" rel="noopener">${text}</a>`;
const denied = e => /permission-denied/.test(e?.code || '');

/* ------------------------------------------------------------------ the database */
// Ids get smaller with time, so that the newest comments come first when a page has more of them than one visit loads.
const idNow = () => (9999999999999 - Date.now()).toString(36).padStart(9, '0') + newId().slice(-6);
const comments = f => f.c.collection(f.db, 'comments');
const tidy = d => { const x = d.data(), t = v => typeof v === 'string' ? v : ''; return { id: d.id, uid: t(x.uid), name: t(x.name).slice(0, NAME) || 'Somebody', text: t(x.text).slice(0, MOST), page: t(x.page), re: t(x.re), own: x.own === true, ms: x.at?.seconds ? x.at.seconds * 1e3 : Date.now() }; };
async function fetchPage(page, fresh) {
  if (!fresh && T.list.has(page) && Date.now() - T.at.get(page) < 6e4) return T.list.get(page);
  const f = await Account.cloud(), c = f.c, s = await Account.soon(c.getDocs(page === '*' ? c.query(comments(f), c.orderBy('at', 'desc'), c.limit(40)) : c.query(comments(f), c.where('page', '==', page), c.limit(200))));
  const list = s.docs.map(tidy).sort((a, b) => b.ms - a.ms || (a.id < b.id ? -1 : 1));
  T.list.set(page, list); T.at.set(page, Date.now()); return list;
}
// Does the person who is signed in run this site? Asked once per visit, and only when the answer changes what they see.
async function isAdmin() {
  if (!Account.me) return false;
  return T.admin ??= await (async () => { try { const f = await Account.inside(), d = await Account.soon(f.c.getDoc(f.c.doc(f.c.collection(f.db, 'admins'), Account.me.id))); return d.exists(); } catch { return false; } })();
}

/* ------------------------------------------------------------------ one comment, and a page of them */
const pageOf = p => p === 'all' ? ['#talk', 'General'] : p.startsWith('lesson-') && LESSON[p.slice(7)] ? ['#' + p, LESSON[p.slice(7)].title] : p.startsWith('case-') && MOCK[p.slice(5)] ? ['#mock-' + p.slice(5), MOCK[p.slice(5)].title] : null;
const when = ms => { const d = new Date(ms), k = dayKey(ms), day = dayLabel(k); return k === dayKey() ? `Today, ${pad(d.getHours())}:${pad(d.getMinutes())}` : day; };
const hidden = () => new Set(LS.get('ck.hid', []));
function one(x, o = {}) {
  const mine = Account.me?.id === x.uid, del = mine || T.admin === true, where = o.where && pageOf(x.page);
  return `<li id="c-${esc(x.id)}"><div class="cm" tabindex="-1"><p class="by"><b>${esc(x.name)}</b>${x.own ? '<span class="runs">Runs CaseKraft</span>' : ''}<time datetime="${new Date(x.ms).toISOString()}">${esc(when(x.ms))}</time></p><p class="tx1">${esc(x.text)}</p>
  <p class="do">${where ? `<a href="${esc(where[0])}">${x.re ? 'An answer under' : 'Under'} “${esc(where[1])}”</a>` : `<button class="link" type="button" data-act="talk-re" data-id="${esc(x.re || x.id)}" data-who="${esc(x.name)}" aria-label="Answer ${esc(x.name)}">Answer</button>`}${del ? `<button class="link" type="button" data-act="talk-del" data-id="${esc(x.id)}" aria-label="Delete the comment of ${esc(x.name)}">Delete</button>` : ''}${del ? '' : `<button class="link quiet" type="button" data-act="talk-no" data-id="${esc(x.id)}" aria-label="Report the comment of ${esc(x.name)}">Report</button>`}</p></div>${o.under || ''}</li>`;
}
// The newest comment first, and the answers under each one in the order they were written.
function thread(list) {
  const no = hidden(), seen = list.filter(x => !no.has(x.id)), top = seen.filter(x => !x.re), has = new Set(top.map(x => x.id)), kids = new Map();
  for (const x of seen) if (x.re) { if (!has.has(x.re)) { has.add(x.re); top.push({ id: x.re, gone: 1, ms: x.ms }); } kids.set(x.re, [x, ...(kids.get(x.re) || [])]); }
  return top.sort((a, b) => b.ms - a.ms).map(x => {
    const under = `${kids.has(x.id) ? `<ol>${kids.get(x.id).map(k => one(k)).join('')}</ol>` : ''}<div class="hole" data-re="${esc(x.id)}"></div>`;
    return x.gone ? `<li><div class="cm gone"><p class="tx1">This comment isn’t here any more.</p></div>${under}</li>` : one(x, { under });
  }).join('');
}
const nick = () => LS.get('ck.nick', '');
const signIn = what => `<p class="tellme"><a href="#account" data-act="talk-in">Sign in</a> to ${what}. Reading works without an account.</p>`;
function formHtml(page, re = '', who = '') {
  const n = nick(), id = re ? 're-' + re : 'new';
  return `<form class="say" data-talk="${esc(page)}" data-re="${esc(re)}" novalidate><label class="fld" for="t-${id}">${re ? `Your answer to ${esc(who)}` : page === 'all' ? 'Write a comment' : 'Ask something, or share how you see it'}<textarea id="t-${id}" rows="${re ? 2 : 3}" maxlength="${MOST}"></textarea></label>
  ${n && !T.names ? `<p class="as">You write as <b>${esc(n)}</b>. <button class="link" type="button" data-act="talk-name">Change the name</button></p>` : `<label class="fld nm" for="n-${id}">Your name here<input id="n-${id}" type="text" maxlength="${NAME}" autocomplete="off" value="${esc(n)}"></label><p class="cap">Everyone sees this name, so a first name or a nickname is enough.</p>`}
  <p class="acmsg no" role="alert"></p><div class="row"><button class="btn ${re ? 'small ' : ''}primary" type="submit">${re ? 'Post the answer' : 'Post it'}</button>${re ? '<button class="btn small ghost" type="button" data-act="talk-close">Cancel</button>' : ''}</div></form>`;
}

/* ------------------------------------------------------------------ the section on a page */
const eye = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { eye.unobserve(e.target); fill(e.target); } }, { rootMargin: '500px' }) : null;
// Draws the discussion of a lesson or a case into el. The comments load once it comes into view.
function box(el, page) {
  if (!el) return; el.className = 'talk'; el.dataset.page = page; el.setAttribute('aria-label', 'Discussion');
  if (!on) { el.innerHTML = SITE && IN_CLAUDE ? `<h2>Discussion</h2><p>Everyone who uses CaseKraft talks in one place, on the public site. ${out(pageOf(page)?.[0] || '#talk', 'See what others say about this')}</p>` : ''; return; }
  el.innerHTML = `<div class="headrow"><h2>${page === 'all' ? 'General' : 'Discussion'}</h2><span class="cnt" role="status"></span></div><div class="wr"></div><div class="ls"><p class="muted">Getting the comments…</p></div>`;
  if (eye) eye.observe(el); else fill(el);
}
async function fill(el, fresh) {
  const page = el.dataset.page, ls = $('.ls', el), wr = $('.wr', el); if (!ls) return;
  try {
    const [list] = await Promise.all([fetchPage(page, fresh), isAdmin()]); if (!el.isConnected || el.dataset.page !== page) return;
    if (!wr.firstChild) wr.innerHTML = Account.me ? formHtml(page) : signIn('write a comment');
    show(el, list);
  } catch (e) {
    if (!el.isConnected) return;
    ls.innerHTML = denied(e) ? '<p class="muted">The discussion opens soon.</p>' : '<p class="muted">The comments didn’t load. <button class="link" type="button" data-act="talk-again">Try again</button></p>';
  }
}
function show(el, list) {
  const no = hidden(), n = list.filter(x => !no.has(x.id)).length;
  $('.cnt', el).textContent = n ? plural(n, 'comment') : '';
  $('.ls', el).innerHTML = n ? `<ol class="cms">${thread(list)}</ol>` : `<p class="muted">${el.dataset.page === 'all' ? 'Nobody has written here yet. Say hello, or ask what others do before an interview.' : `No comments yet. ${Account.me ? 'Be the first: what was hard here, and what would you do differently?' : ''}`}</p>`;
}
const again = page => { for (const el of $$('.talk')) if (el.dataset.page === page && T.list.has(page)) show(el, T.list.get(page)); };

/* ------------------------------------------------------------------ the page of its own */
const FEED = '<button class="btn ghost" type="button" data-act="feedback">Give feedback</button>';
function page() {
  const p = $('#talkp');
  if (!on) { p.innerHTML = `${window.CK_MACHINE.head('talk', `<h1>Discussion</h1><p class="lead">${IN_CLAUDE && SITE ? 'Everyone who uses CaseKraft talks in one place, on the public site. Everybody can read it there, and you can write once you’ve signed in.' : 'There’s no discussion on this copy of the site yet.'}</p>`)}${IN_CLAUDE && SITE ? `<div class="row">${out('#talk', 'Open the discussion', 'btn primary')}${out('#feedback', 'Give feedback', 'btn ghost')}</div>` : ''}`; return; }
  p.innerHTML = `${window.CK_MACHINE.head('talk', `<h1>Discussion</h1><p class="lead">Ask what you’re stuck on, share how you solved a case, and answer others. Every lesson and every written case also has its own discussion at the end of its page.</p>`)}
  <div class="row" style="margin-bottom:26px">${FEED}</div><div class="two2"><section id="talk-all"></section><section class="talk new" aria-label="New on other pages"><div class="headrow"><h2>New on other pages</h2></div><div class="ls" id="talk-new"><p class="muted">Getting the comments…</p></div></section></div>`;
  box($('#talk-all'), 'all'); newest();
}
async function newest() {
  const b = $('#talk-new'); if (!b) return;
  try {
    const no = hidden(), [all] = await Promise.all([fetchPage('*'), isAdmin()]), list = all.filter(x => x.page !== 'all' && !no.has(x.id) && pageOf(x.page)).slice(0, 12); if (!b.isConnected) return;
    b.innerHTML = list.length ? `<ol class="cms">${list.map(x => one(x, { where: 1 })).join('')}</ol>` : '<p class="muted">Nothing yet. When somebody writes under a lesson or a case, it shows up here.</p>';
  } catch (e) { if (b.isConnected) b.innerHTML = denied(e) ? '<p class="muted">The discussion opens soon.</p>' : '<p class="muted">These didn’t load. <button class="link" type="button" data-act="talk-again">Try again</button></p>'; }
}

/* ------------------------------------------------------------------ writing */
const says = e => e?.code === 'ck/signed-out' ? 'You’ve been signed out. Sign in again on your account page, then post it. Your text stays here.' : denied(e) ? 'That didn’t go through. Wait a few seconds and try again. Your text is still here.' : /resource-exhausted/.test(e?.code || '') ? 'The site has reached its limit for today. Try again tomorrow, and keep a copy of your text.' : 'There’s no connection to the discussion right now. Your text is still here, so try again in a moment.';
async function post(form) {
  const msg = $('.acmsg', form), b = $('[type=submit]', form), area = $('textarea', form), field = $('input', form), text = area.value.trim(), name = (field ? field.value : nick()).trim().replace(/\s+/g, ' ').slice(0, NAME), page = form.dataset.talk, re = form.dataset.re;
  const stop = (m, at) => { msg.textContent = m; at?.focus(); };
  if (!text) return stop('Write something first.', area);
  if (!name) return stop('Choose the name that others see.', field);
  if (/\S+@\S+\.\S+/.test(name)) return stop('That looks like an email address, and everyone could see it. A first name or a nickname is enough.', field);
  msg.textContent = ''; const was = b.textContent; b.disabled = true; b.textContent = 'Posting…';
  try {
    await zz(Math.max(0, T.last + PAUSE - Date.now()));   // the database takes one comment every ten seconds
    const own = await isAdmin(), f = await Account.inside(), c = f.c, id = idNow(), w = c.writeBatch(f.db), x = { uid: Account.me.id, name, text, page, re, ...(own ? { own: true } : {}) };
    w.set(c.doc(c.collection(f.db, 'turns'), x.uid), { at: c.serverTimestamp() }); w.set(c.doc(comments(f), id), { ...x, at: c.serverTimestamp() });
    await Account.soon(w.commit());
    T.last = Date.now(); T.names = 0; LS.set('ck.nick', name); T.at.delete('*');
    T.list.set(page, [{ id, own: false, ...x, ms: Date.now() }, ...(T.list.get(page) || [])]);
    const el = form.closest('.talk'); if (el) $('.wr', el).innerHTML = formHtml(page);
    again(page); api.count?.('comment'); $(`#c-${id} .cm`)?.focus({ preventScroll: !!re }); $(`#c-${id}`)?.classList.add('fresh');
  } catch (e) { if (denied(e)) try { await Account.inside(); } catch (x) { e = x; } msg.textContent = says(e); b.disabled = false; b.textContent = was; }   // refused: perhaps you were signed out on another device
}
const find = id => { for (const l of T.list.values()) { const x = l.find(x => x.id === id); if (x) return x; } return null; };
function forget(id) { for (const [k, l] of T.list) T.list.set(k, l.filter(x => x.id !== id)); }
function redraw(el) { if (el?.dataset.page) again(el.dataset.page); if ($('#talk-new')) newest(); }

/* ------------------------------------------------------------------ feedback */
const STARS = ['', 'Not for me', 'Needs work', 'It’s okay', 'Good', 'Great'];
function feedback(e) {
  e?.preventDefault(); if (!on) { location.hash = '#talk'; return; }   // there, two links lead to the public site
  openDlg(`<h2 tabindex="-1">Give feedback</h2><p>Only the person who runs CaseKraft reads this. You don’t need an account.</p><form id="fb-form" novalidate>
  <fieldset class="stars"><legend>How do you like it so far?</legend>${STARS.slice(1).map((t, i) => `<label><input type="radio" name="stars" value="${i + 1}"><span>${t}</span></label>`).join('')}</fieldset>
  <label class="fld" for="fb-text">What works, what doesn’t, and what’s missing?<textarea id="fb-text" rows="5" maxlength="${NOTE}">${esc(LS.get('ck.fb', ''))}</textarea></label>
  <label class="fld" for="fb-mail">Your email, if you’d like an answer<input id="fb-mail" type="email" autocomplete="email" maxlength="120" inputmode="email" autocapitalize="off" spellcheck="false"></label>
  <p class="acmsg no" role="alert" id="fb-msg"></p><div class="row"><button class="btn primary" type="submit">Send it</button><button class="btn ghost" type="button" data-act="close-dlg">Not now</button></div></form>`);
  $('#dlg-box h2').focus();   // not on the first mark: that would look as if it were chosen
}
async function send(x) {
  const f = await Account.cloud(), c = f.c, w = c.writeBatch(f.db);
  w.set(c.doc(c.collection(f.db, 'feedback'), idNow()), { kind: 'feedback', text: '', stars: 0, page: location.hash.slice(1, 80) || 'home', mail: '', about: '', ...x, at: c.serverTimestamp() });
  await Account.soon(w.commit());
}
async function sendForm(form) {
  const msg = $('#fb-msg'), b = $('[type=submit]', form), text = $('#fb-text').value.trim(), mail = $('#fb-mail').value.trim(), stars = +(form.elements.stars.value || 0);
  if (!text && !stars) { msg.textContent = 'Choose a mark or write a line first.'; $('#fb-text').focus(); return; }
  if (mail && !/^\S+@\S+\.\S+$/.test(mail)) { msg.textContent = 'That doesn’t look like an email address. You can also leave it empty.'; $('#fb-mail').focus(); return; }
  msg.textContent = ''; b.disabled = true; b.textContent = 'Sending…'; LS.set('ck.fb', text);
  try {
    await send({ text, mail, stars }); LS.del('ck.fb'); api.count?.('feedback');
    if (form.isConnected) { $('#dlg-box').innerHTML = `<h2 tabindex="-1">Thank you</h2><p>Your feedback has been sent.${mail ? ' If it needs an answer, you’ll get it by email.' : ''}</p><div class="row"><button class="btn primary" type="button" data-act="close-dlg">Close</button></div>`; $('#dlg-box h2').focus(); }
  } catch (e) { if (form.isConnected) { msg.textContent = denied(e) ? 'Feedback can’t be sent yet. Your text stays here in this browser, so try again another day.' : says(e); b.disabled = false; b.textContent = 'Send it'; } }
}

/* ------------------------------------------------------------------ the inbox, for the person who runs the site */
async function inbox() {
  const p = $('#inbox'), top = t => window.CK_MACHINE.head('inbox', `<h1>Inbox</h1><p class="lead">${t}</p>`), no = t => { p.innerHTML = top(t); };
  if (!on || !Account.me) return no(on ? 'This page is for the person who runs CaseKraft. <a href="#account" data-act="talk-in">Sign in</a>' : 'There’s no inbox on this copy of the site.');
  no('One moment…'); if (!(await isAdmin())) { if (S.view === 'inbox') no('This page is for the person who runs CaseKraft.'); return; }
  try {
    const f = await Account.inside(), c = f.c, s = await Account.soon(c.getDocs(c.query(c.collection(f.db, 'feedback'), c.orderBy('at', 'desc'), c.limit(200)))); if (S.view !== 'inbox') return;
    const all = s.docs.map(d => ({ id: d.id, ...d.data() })), marks = all.filter(x => x.stars > 0), mean = marks.length ? (marks.reduce((a, x) => a + x.stars, 0) / marks.length).toFixed(1) : '';
    p.innerHTML = `${top(`${all.length ? `${plural(all.filter(x => x.kind !== 'report').length, 'message')}${mean ? `, ${mean} out of 5 on average` : ''}, and ${plural(all.filter(x => x.kind === 'report').length, 'reported comment')}.` : 'Nothing yet. Feedback and reported comments show up here.'}`)}
    <ol class="cms">${all.map(x => { const at = x.at?.seconds ? x.at.seconds * 1e3 : Date.now(), rep = x.kind === 'report'; return `<li id="f-${esc(x.id)}"><div class="cm${rep ? ' rep' : ''}"><p class="by"><b>${rep ? 'Reported comment' : x.stars ? `${x.stars} of 5: ${STARS[x.stars] || ''}` : 'Feedback'}</b><time>${esc(when(at))}</time></p>${x.text ? `<p class="tx1">${esc(x.text)}</p>` : ''}
    <p class="do">${x.mail ? `<a href="mailto:${esc(encodeURIComponent(x.mail).replace(/%40/g, '@'))}">${esc(x.mail)}</a>` : ''}<span class="muted">Sent from #${esc(x.page)}</span>${rep && x.about ? `<button class="link" type="button" data-act="talk-rid" data-id="${esc(x.about)}" data-f="${esc(x.id)}">Delete the comment</button>` : ''}<button class="link quiet" type="button" data-act="fb-del" data-id="${esc(x.id)}">${rep ? 'Leave it, and clear this' : 'Delete'}</button></p></div></li>`; }).join('')}</ol>`;
  } catch { if (S.view === 'inbox') no('The inbox didn’t load. Check your connection and open it again.'); }
}
async function wipe(col, id) { const f = await Account.inside(), w = f.c.writeBatch(f.db); w.delete(f.c.doc(f.c.collection(f.db, col), id)); await Account.soon(w.commit()); }
const oops = () => openDlg('<h2>That didn’t work</h2><p>Check your connection, then try again.</p><div class="row"><button class="btn primary" type="button" data-act="close-dlg">Close</button></div>');

/* ------------------------------------------------------------------ deleting an account takes its comments with it */
async function erase(f, uid) {
  const c = f.c;
  for (;;) { const s = await c.getDocs(c.query(comments(f), c.where('uid', '==', uid), c.limit(200))); if (!s.docs.length) break; const w = c.writeBatch(f.db); s.docs.forEach(d => w.delete(d.ref)); await w.commit(); }
  const ref = c.doc(c.collection(f.db, 'turns'), uid), d = await c.getDoc(ref); if (!d.exists()) return;
  await zz(Math.max(0, d.data().at.seconds * 1e3 + PAUSE + 1e3 - Date.now())); const w = c.writeBatch(f.db); w.delete(ref); await w.commit();
}

document.addEventListener('submit', e => {
  if (e.target.matches('.say')) { e.preventDefault(); if (!$('[type=submit]', e.target).disabled) post(e.target); }
  else if (e.target.id === 'fb-form') { e.preventDefault(); if (!$('[type=submit]', e.target).disabled) sendForm(e.target); }
});
const acts = {
  feedback(t, e) { feedback(e); },
  'talk-in'() { Account.from(location.hash); },   // after signing in, back to this page
  'talk-again'(t) { const el = t.closest('.talk[data-page]'); if (el) { $('.ls', el).innerHTML = '<p class="muted">Getting the comments…</p>'; fill(el, true); } else newest(); },
  'talk-name'(t) { T.names = 1; const f = t.closest('form'), text = $('textarea', f).value, d = document.createElement('div'); d.innerHTML = formHtml(f.dataset.talk, f.dataset.re, f.dataset.who || ''); const g = d.firstElementChild; f.replaceWith(g); $('textarea', g).value = text; T.names = 0; $('input', g).select(); },
  'talk-re'(t) {
    const el = t.closest('.talk'), hole = $(`.hole[data-re="${CSS.escape(t.dataset.id)}"]`, el); if (!hole) return;
    if (!Account.me) { hole.innerHTML = signIn('answer'); $('a', hole).focus(); return; }
    for (const h of $$('.hole', el)) if (h !== hole) h.innerHTML = '';
    if (!hole.firstChild) hole.innerHTML = formHtml(el.dataset.page, t.dataset.id, t.dataset.who); $('textarea', hole).focus();
  },
  'talk-close'(t) { const h = t.closest('.hole'), b = h.closest('li').querySelector('[data-act=talk-re]'); h.innerHTML = ''; b?.focus(); },
  async 'talk-del'(t) {
    const id = t.dataset.id, el = t.closest('.talk'), mine = find(id)?.uid === Account.me?.id; if (!(await confirmDlg(mine ? 'Delete your comment?' : 'Delete this comment?', 'Delete it', 'Keep it', 'Nobody can bring it back. The answers to it stay.'))) return;
    try { await wipe('comments', id); forget(id); redraw(el); } catch { oops(); }
  },
  async 'talk-no'(t) {
    const x = find(t.dataset.id), el = t.closest('.talk'); if (!x || !(await confirmDlg('Report this comment?', 'Report it', 'Cancel', 'The person who runs this site gets it and can delete it. You won’t see it here any more.'))) return;
    try { await send({ kind: 'report', about: x.id, page: x.page, text: `${x.name}: ${x.text}`.slice(0, NOTE) }); LS.set('ck.hid', [...hidden(), x.id].slice(-200)); redraw(el); } catch { oops(); }
  },
  async 'talk-rid'(t) { try { await wipe('comments', t.dataset.id); await wipe('feedback', t.dataset.f); forget(t.dataset.id); inbox(); } catch { oops(); } },
  async 'fb-del'(t) { if (!(await confirmDlg('Delete this message?', 'Delete it', 'Keep it'))) return; try { await wipe('feedback', t.dataset.id); inbox(); } catch { oops(); } }
};
return { on, box, page, inbox, feedback, isAdmin, erase, acts };
};
