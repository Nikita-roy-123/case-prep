// Two effects from React Bits (https://reactbits.dev), written again for a page without React. Split Text brings a headline in letter by letter,
// and Count Up lets a number count up to itself. If you’ve asked your device for less motion, both show the end at once, and a screen reader
// only ever gets the finished text.
//
//   window.CK_FX.split(element)      once, when a headline first appears
//   <ck-count data-key="a">109</ck-count>      counts up when it comes into sight, once for each key
//
// React Bits is licensed under MIT + Commons Clause License Condition v1.0. Copyright (c) 2026 David Haz
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
// "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, and
// distribute the Software as part of an application, website, or product, subject to the following conditions: The above copyright notice and
// this permission notice shall be included in all copies or substantial portions of the Software.
// Commons Clause Restriction: You may use this Software, including for any commercial purpose, so long as you do not sell, sublicense, or
// redistribute the components themselves-whether alone, in a bundle, or as a ported version.
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
// CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
// SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
window.CK_FX = (() => {
'use strict';
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ------------------------------------------------------------------ Split Text */
// Words stay whole, so that the lines break where they always do. When the last letter has landed, the plain headline is back.
// It answers true once the letters are on their way, and false if the headline was drawn again before that.
async function split(el) {
  if (!el || still() || document.hidden) return false;
  const plain = el.innerHTML, put = el.cloneNode(true); let n = 0;
  const walk = node => {
    for (const kid of [...node.childNodes]) {
      if (kid.nodeType === 1) { walk(kid); continue; } if (kid.nodeType !== 3) continue;
      const out = document.createDocumentFragment();
      for (const bit of kid.textContent.split(/(\s+)/)) {
        if (!bit.trim()) { out.append(bit); continue; }
        const word = document.createElement('span'); word.className = 'fxw';
        for (const letter of bit) { const s = document.createElement('span'); s.className = 'fxl'; s.style.setProperty('--i', n++); s.textContent = letter; word.append(s); }
        out.append(word);
      }
      kid.replaceWith(out);
    }
  };
  walk(put); el.classList.add('fx-wait');
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 600))]); } catch { /* an old browser: it starts at once */ }
  el.classList.remove('fx-wait'); if (!el.isConnected) return false;
  const say = document.createElement('span'); say.className = 'sr'; say.textContent = el.textContent.replace(/\s+/g, ' ').trim();
  const show = document.createElement('span'); show.setAttribute('aria-hidden', 'true'); show.append(...put.childNodes);
  el.replaceChildren(say, show);
  setTimeout(() => { if (el.isConnected && show.isConnected) el.innerHTML = plain; }, n * 18 + 900);   // as long as machine.css lets it run
  return true;
}

/* ------------------------------------------------------------------ Count Up */
const told = new Set();
class Count extends HTMLElement {
  connectedCallback() {
    const to = Number(this.textContent); if (this.run || still() || !Number.isInteger(to) || to < 2 || !window.IntersectionObserver || told.has(this.dataset.key)) return;
    this.run = 1; this.style.minWidth = this.offsetWidth + 'px';
    const say = document.createElement('span'), show = document.createElement('span'); say.className = 'sr'; say.textContent = to; show.setAttribute('aria-hidden', 'true'); show.textContent = '0'; this.replaceChildren(say, show);
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; eye.disconnect(); told.add(this.dataset.key); let from = 0;
      const tick = now => { from ||= now; const t = Math.min(1, (now - from) / 1100); show.textContent = Math.round(to * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: .3 });
    eye.observe(this); this.eye = eye;
  }
  disconnectedCallback() { this.eye?.disconnect(); }
}
if (window.customElements && !customElements.get('ck-count')) customElements.define('ck-count', Count);
return { split };
})();
