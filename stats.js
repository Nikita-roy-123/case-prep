// CaseKraft: counts visits, so that whoever runs the site can see how many people come, which parts they use and how many come back.
// It uses the Google Analytics of the Firebase project in config.js. Until that is switched on in Firebase (README.md), nothing is loaded.
// Analytics gets the page someone is on, and that they started or finished something. It never gets a name, an answer, a score or a comment.
// In Europe, and where the browser asks not to be tracked, nothing is counted before the visitor says yes. Elsewhere they can say no at any
// time. The page about privacy (#privacy) is here too, because the switch is on it.
window.CK_STATS = api => {
'use strict';
const { $, esc, LS, S, IN_CLAUDE } = api;
const C = window.CK_CONFIG || {}, F = C.firebase || {}, T = C.stats || {}, HOST = location.hostname;   // T: other addresses, for tests
const on = !IN_CLAUDE && !!(F.appId && F.apiKey) && (!!T.tag || (location.protocol === 'https:' && !/(?:^|\.)(?:localhost|test)$|^[\d.]+$|^\[/.test(HOST)));

/* ------------------------------------------------------------------ may this visit be counted? */
const zone = T.zone ?? (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
// Where people are asked first: the European time zones, the places overseas that follow the same rules, and a clock that says nothing.
const EUROPE = /^(?:Europe|Arctic|Etc)\/|^Atlantic\/(?:Azores|Canary|Faeroe|Faroe|Madeira|Reykjavik)$|^Asia\/(?:Famagusta|Nicosia)$|^Africa\/Ceuta$|^Indian\/(?:Mayotte|Reunion)$|^America\/(?:Cayenne|Guadeloupe|Marigot|Martinique|St_Barthelemy)$|^[^/]*$/;
const asks = EUROPE.test(zone) || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
const chose = () => LS.get('ck.count', null), may = () => chose() ?? !asks;

/* ------------------------------------------------------------------ Google Analytics */
let id = '', going = false, loaded = false, now = { p: null, t: '' }, before = '';
// The number of the site's Analytics. Firebase's own library asks for it at the same address. There is none while Analytics is switched off.
async function find() {
  if (F.measurementId) return F.measurementId;
  const kept = LS.get('ck.gid', null); if (kept?.app === F.appId && Date.now() - kept.at < 6048e5) return kept.id;
  const r = await fetch(`${T.conf || 'https://firebase.googleapis.com/v1alpha/projects/-/apps/'}${F.appId}/webConfig`, { headers: { Accept: 'application/json', 'x-goog-api-key': F.apiKey } });
  const got = r.ok ? (await r.json()).measurementId : ''; if (!/^G-[A-Z\d]+$/.test(got || '')) return '';
  LS.set('ck.gid', { app: F.appId, id: got, at: Date.now() }); return got;
}
const tag = function () { window.dataLayer.push(arguments); };   // Google's script wants the arguments themselves, not a list
// Where someone came from, if the link said so (?utm_source=linkedin). Nothing else of the address goes along.
const from = (() => { const q = [...new URLSearchParams(location.search)].filter(([k]) => /^utm_[a-z]+$/.test(k)); return q.length ? '?' + new URLSearchParams(q) : ''; })();
const address = p => location.origin + location.pathname.replace(/index\.html$/, '') + p + from;
function seen() {
  const at = { page_location: address(now.p), page_title: now.t, ...(before ? { page_referrer: before } : {}) };
  tag('set', at); tag('event', 'page_view', at); before = at.page_location;
}
function begin() {
  if (going || !id || now.p === null || !may()) return;
  going = true; window.dataLayer = window.dataLayer || []; window['ga-disable-' + id] = false;
  if (loaded) { tag('consent', 'update', { analytics_storage: 'granted' }); seen(); return; }
  loaded = true;
  tag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  // Google's script first runs with the settings it finds in Analytics, and then takes no notice of a config command on the page. What is set
  // before it starts does count: no page view of its own next to the one from seen(), no ads, and a cookie for 390 days.
  tag('set', { page_location: address(now.p), page_title: now.t, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 33696e3 });
  tag('js', new Date()); tag('config', id, { send_page_view: false });
  const s = document.createElement('script'); s.async = true; s.src = `${T.tag || 'https://www.googletagmanager.com/gtag/js'}?id=${id}`; document.head.append(s); seen();
}
function stop() {
  if (!going) return; going = false; window['ga-disable-' + id] = true; tag('consent', 'update', { analytics_storage: 'denied' });
  const parts = HOST.split('.'), where = ['', ...parts.map((_, i) => '; domain=.' + parts.slice(i).join('.'))];
  for (const c of document.cookie.split(/;\s*/)) { const n = c.split('=')[0]; if (/^_ga(?:_|$)/.test(n)) for (const d of where) document.cookie = `${n}=; Max-Age=0; path=/${d}`; }
}
// The site is one page, and tells Google itself which part someone opens. Google's script would also count each change of the address, so it
// doesn't get to hear of those. For the same reason app.js changes the address with the browser's own function (swapHash).
if (on) addEventListener('popstate', e => e.stopImmediatePropagation(), true);

const PART = { home: '', overview: 'plan', practice: 'live-interview', finder: 'find-a-case', books: 'casebooks', talk: 'discussion' };
// Called for every page that opens. The numbers of scorecards and recaps stay here.
function view(v, x) {
  const p = v === 'learn' ? 'lesson/' + x : v === 'play' ? 'written-case/' + x : v === 'mock' ? 'case-to-read/' + x : v === 'drill' ? 'drill/' + x : v === 'hub' ? 'practice' + (x ? '/' + x : '') : PART[v] ?? v;
  if (p === now.p) return; now = { p, t: document.title.replace(/ · CaseKraft$/, '') }; if (going) seen();
}
const count = (name, more = {}) => { if (going) tag('event', name, more); };
async function start() {
  if (!on) return; try { id = await find(); } catch { /* offline, or a blocker: not this time */ }
  if (!id) return; begin(); bar(); if (S.view === 'privacy') page();
}
// Changed on another tab of this browser.
if (on) addEventListener('storage', e => { if (e.key === 'ck.count') { if (may()) begin(); else stop(); bar(); } });

/* ------------------------------------------------------------------ the notice, and the page about privacy */
function bar() {
  const b = $('#counts'), show = !!id && chose() === null; b.classList.toggle('hide', !show); if (!show) { b.innerHTML = ''; return; }
  b.innerHTML = `<div><p>${asks ? '<b>May your visits be counted?</b> It shows which parts of CaseKraft help people. Google Analytics does the counting.' : 'CaseKraft counts visits with Google Analytics, to see which parts help people.'} It never gets your name, your answers or your scores. <a href="#privacy">What’s kept</a></p><span class="row"><button class="btn small" type="button" data-act="count-yes">${asks ? 'Yes' : 'That’s fine'}</button><button class="btn small" type="button" data-act="count-no">${asks ? 'No' : 'Don’t count mine'}</button></span></div>`;
}
function choose(yes) { LS.set('ck.count', yes); if (yes) begin(); else stop(); bar(); if (S.view === 'privacy') page(true); }
const FEEDBACK = '<button class="link" type="button" data-act="feedback">Give feedback</button>';
function page(again) {
  const p = $('#priv'), signs = !!(F.apiKey && F.projectId) && !IN_CLAUDE, part = (h, ...t) => `<h2>${h}</h2>${t.filter(Boolean).map(x => `<p>${x}</p>`).join('')}`;
  const counted = !on || !id ? '<p>At the moment, visits aren’t counted.</p>' : `<p>Google Analytics counts which pages are opened, how long people stay and how many come back. It also sees roughly where they are, and what kind of device and browser they use. For that it keeps a cookie in your browser until 13 months after your last visit. It never gets your name, your email address, your answers, your scores or anything you write. Google explains <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how it uses this information</a>.</p>
  <label class="tick2 cnts"><input type="checkbox" id="count-me"${may() ? ' checked' : ''}>Count my visits</label><p class="muted" role="status">${again ? may() ? 'Thank you. Your visits are counted again.' : 'Your visits aren’t counted any more, and the cookie is gone.' : ''}</p>`;
  p.innerHTML = `${window.CK_MACHINE.head('privacy', `<h1>What CaseKraft keeps</h1><p class="lead">${IN_CLAUDE ? 'Here’s what is kept, where, and how to delete it.' : 'You can use almost everything here without an account. Here’s what is kept, where, and how to delete it.'}</p>`)}
  ${part('In this browser', 'Your answers as text, your scorecards, your doubts, what you’ve ticked off and your settings. That’s how you can carry on next time. If you clear this site’s data in your browser, they’re gone.')}
  ${IN_CLAUDE ? part('In your Claude account', 'The same things, so that you have them on your other devices. Nobody else who uses this page can see them. What you say in an interview, a quiz or a doubt goes to Claude, which answers it.') : ''}
  ${signs ? part('In your account', 'If you sign in, the same things are kept there too, with your email address, and your name if you give one. Google Firebase stores them. Other visitors can’t see them. The person who runs this site could, but nobody can see your password.', '“Delete my account” on <a href="#account">your account page</a> deletes all of it, your comments included.')
    + part('Comments and feedback', 'Everyone can read the comments, under the name that the writer chose. You can delete yours at any time. Feedback goes only to the person who runs this site, with your email address if you give it.') : ''}
  ${part('Your voice', 'Sound is never recorded here. Your browser turns what you say into text, and most browsers use an online service of their maker for that, such as Google or Microsoft. Only the text is kept.')}
  ${IN_CLAUDE ? '' : part('Your own Claude', 'When you open something in your own Claude, the text goes there once you press send, and it stays in your Claude account. The link that brings a result back has the marks after the # sign. Browsers don’t send that part to a server.')}
  ${IN_CLAUDE ? '' : `<h2>Counting visits</h2>${counted}`}
  ${part('Fonts', 'The fonts on this page come from Google, so its server sees your internet address when they load.')}
  ${signs ? part('A question about this?', `${FEEDBACK}, and leave your email address if you’d like an answer.`) : ''}`;
  if (again) $('#count-me')?.focus({ preventScroll: true });
}
document.addEventListener('change', e => { if (e.target.id === 'count-me') choose(e.target.checked); });
const acts = { 'count-yes'() { choose(true); }, 'count-no'() { choose(false); } };
return { on, start, view, count, page, acts };
};
