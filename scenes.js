// The big moments: a repeated idea, numbered points, a question, a countdown, a number, a comparison, a quote, a title, a summary, confetti.
// Which words cause them is decided in talk.js (moments). This file only shows them.
(function () {
'use strict';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const HOLD = {point: 10, title: 10, question: 40, quote: 16, compare: 30, number: 8, count: 4, list: 60, summary: 600, party: 5, prepared: 900};   // seconds after the last change
const calm = matchMedia('(prefers-reduced-motion:reduce)');

class Scenes {
  constructor(el, words, changed) {         // words(): labels in the current language
    this.el = el; this.words = words; this.changed = changed || (() => {}); this.reset(); el.hidden = true;
    new ResizeObserver(() => this.fit()).observe(el);
  }
  reset() { this.stopClock(); clearTimeout(this.timer); this.now = null; this.list = {items: [], t: 0}; this.points = []; this.el.replaceChildren(); this.el.hidden = true; }
  get on() { return !!this.now; }
  // Same id again = the same moment with more words. Returns true if shown.
  show(m) {
    const fresh = !this.now || this.now.id !== m.id || this.now.type !== m.type;
    if (m.type === 'count' && this.now && this.now.type === 'question') { if (this.now.counted !== m.id) { this.now.counted = m.id; this.clock(m.seconds, this.el.firstChild); this.hold(m.seconds + 5); } return true; }
    if (!fresh && JSON.stringify(m) === this.now.body) return true;
    if (fresh) { this.stopClock(); this.el.replaceChildren(make('div', 'sc ' + m.type)); }
    this.now = {...(fresh ? {} : this.now), id: m.id, type: m.type, body: JSON.stringify(m)}; this.el.hidden = false;
    const box = this.el.firstChild; this['draw_' + m.type](box, m, fresh); this.fit(); this.hold(m.type === 'count' ? m.seconds + HOLD.count : HOLD[m.type]); this.changed(); return true;
  }
  hold(s) { clearTimeout(this.timer); this.timer = setTimeout(() => this.next(), s * 1000); }
  next() {                                  // after a short moment, go back to the list he was building
    const was = this.now && this.now.type;
    if (was && was !== 'list' && was !== 'summary' && was !== 'prepared' && this.list.items.length && performance.now() - this.list.t < 90000) { this.now = null; this.show({type: 'list', id: 'list', n: this.list.items.length}); } else this.hide();
  }
  hide() { if (!this.now) return false; this.stopClock(); clearTimeout(this.timer); this.now = null; this.el.hidden = true; this.el.replaceChildren(); this.changed(); return true; }
  clear() { this.list = {items: [], t: 0}; return this.hide(); }
  drop(id) { if (this.now && this.now.id === id) this.hide(); }

  item(n, text, key) {                      // n = 0 means "finally"
    const L = this.list, i = n ? n - 1 : (L.last === key ? L.lastAt : L.items.length); if (n === 0) { L.last = key; L.lastAt = i; }
    if (n === 1 && L.first !== key) { if (L.items.length) L.items = []; L.first = key; }
    L.items[i] = text; for (let k = 0; k < i; k++) L.items[k] = L.items[k] || ''; L.t = performance.now(); this.show({type: 'list', id: 'list', n: i, v: L.items.join('|')});
  }
  note(id, text) { const p = this.points.find(x => x.id === id); if (p) p.text = text; else if (text) this.points.push({id, text}); }
  forget(id) { this.points = this.points.filter(p => p.id !== id); }

  // Only new words move, so a growing sentence does not flicker.
  spell(el, text) {
    const w = text.split(' ').filter(Boolean); el.dir = 'auto';
    while (el.children.length > w.length) { el.lastChild.remove(); }
    w.forEach((x, i) => { const old = el.children[i]; if (old) { if (old.textContent !== x + ' ') old.textContent = x + ' '; return; } const s = make('span', 'w', x + ' '); s.style.animationDelay = Math.min(i, 6) * 60 + 'ms'; el.append(s); });
  }
  line(box, cls, tag) { let e = box.querySelector('.' + cls); if (!e) { e = make(tag || 'p', cls); box.append(e); } return e; }
  draw_point(b, m) { this.spell(this.line(b, 'big'), m.text); }
  draw_prepared(b, m) { b.replaceChildren(); if (m.url) { const i = new Image(); i.src = m.url; i.alt = m.name; b.append(i); } else { const e = make('p', 'exact', m.text); e.dir = 'auto'; b.append(e); } }   // exactly as he entered it
  draw_title(b, m) { this.spell(this.line(b, 'big'), m.text); this.line(b, 'rule', 'i'); }
  draw_quote(b, m, f) { if (f) b.append(make('div', 'mark', '”')); this.spell(this.line(b, 'big'), m.text); }
  draw_question(b, m, f) { if (f) b.append(make('div', 'mark', this.words().q)); this.spell(this.line(b, 'big'), m.text + (/[؟?]$/.test(m.text) ? '' : this.words().q)); }
  draw_compare(b, m) { for (const [i, x] of m.sides.entries()) { let d = b.children[i]; if (!d) { d = make('div', 'half'); d.append(make('p', 'big')); b.append(d); } this.spell(d.firstChild, x); } }
  draw_list(b, m) { const L = this.list.items; while (b.children.length > L.length) b.lastChild.remove(); L.forEach((x, i) => { let r = b.children[i]; if (!r) { r = make('div', 'li'); r.append(make('b', '', (i + 1).toLocaleString(this.words().num)), make('p')); b.append(r); } r.classList.toggle('now', i === m.n); this.spell(r.children[1], x || ''); }); }
  draw_summary(b, m, f) { if (!f) return; b.append(make('h2', '', this.words().sum)); m.points.forEach((x, i) => { const r = make('div', 'li now'); r.style.animationDelay = i * 350 + 'ms'; const p = make('p', '', x); p.dir = 'auto'; r.append(make('b', '', (i + 1).toLocaleString(this.words().num)), p); b.append(r); }); }
  draw_party(b, m, f) { if (f) { this.spell(this.line(b, 'big'), m.text); this.confetti(); } }
  draw_count(b, m, f) { if (f) this.clock(m.seconds, b); }
  draw_number(b, m) {
    const e = this.line(b, 'num'), tag = this.now.tick = {}, part = m.percent ? '%' : '', to = m.value, digits = String(to).split('.')[1]?.length || 0, put = v => { e.textContent = v.toLocaleString(this.words().num, {minimumFractionDigits: digits, maximumFractionDigits: digits}) + part; };
    if (m.percent) { const bar = this.line(b, 'track', 'div'); if (!bar.firstChild) bar.append(make('i')); requestAnimationFrame(() => requestAnimationFrame(() => { bar.firstChild.style.width = Math.min(100, to) + '%'; })); }
    put(to); if (calm.matches) return; const t0 = performance.now(), go = t => { if (!this.now || this.now.tick !== tag) return; const k = Math.min(1, (t - t0) / 1300); put(k === 1 ? to : to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
  }
  clock(sec, box) {
    this.stopClock(); box.querySelector('.clock')?.remove(); const c = make('div', 'clock'), n = make('b'), end = performance.now() + sec * 1000; c.append(n); box.append(c);
    const tick = () => { const left = Math.max(0, (end - performance.now()) / 1000), whole = Math.ceil(left); c.style.setProperty('--p', left / sec * 100 + '%'); n.textContent = left ? (whole >= 60 ? Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0') : whole.toLocaleString(this.words().num)) : this.words().time; c.classList.toggle('done', !left); if (!left) this.stopClock(); };
    tick(); this.ticker = setInterval(tick, 100); this.fit();
  }
  stopClock() { clearInterval(this.ticker); }
  confetti() {
    if (calm.matches) return; const c = make('canvas', 'confetti'), w = c.width = this.el.clientWidth, h = c.height = this.el.clientHeight, x = c.getContext('2d'); this.el.append(c); if (!w || !h) return;
    const col = ['#c8102e', '#ff9aa8', '#ffd23f', '#1f1416', '#ffffff', '#9d0c24'], bits = Array.from({length: 180}, (_, i) => ({x: Math.random() * w, y: -Math.random() * h * .8, s: 6 + Math.random() * 9, v: 120 + Math.random() * 220, d: Math.random() * 6, c: col[i % 6]})); let last = performance.now(), t0 = last;
    const go = t => { if (!c.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t; x.clearRect(0, 0, w, h); for (const b of bits) { b.y += b.v * dt; b.d += dt * 5; x.save(); x.translate(b.x + Math.sin(b.d) * 18, b.y); x.rotate(b.d); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore(); } t - t0 < 6000 ? requestAnimationFrame(go) : c.remove(); }; requestAnimationFrame(go);
  }
  fit() {                                   // largest text that still fits
    const b = this.el.firstChild; if (!b || this.el.hidden || !this.el.clientHeight) return; const h = this.el.clientHeight, w = this.el.clientWidth; let lo = 14, hi = Math.min(h * .42, w * .2);
    // offset sizes ignore the entrance animations, scroll sizes would not
    const ok = s => {
      b.style.fontSize = s + 'px'; const halves = [...b.children].filter(c => c.classList.contains('half')), pad = s * .45, flow = [...b.children].filter(c => c.tagName !== 'CANVAS');
      if (halves.length) return halves.every(x => x.firstChild.offsetHeight + 2 * pad <= h && [...x.firstChild.children].every(c => c.offsetWidth <= w / halves.length - 2 * pad));
      const last = flow[flow.length - 1]; if (!last) return true;
      return flow.reduce((a, c) => a + c.offsetHeight, 0) + (flow.length - 1) * s * .35 + 2 * pad <= h && [...b.querySelectorAll('.w,.num')].every(c => c.offsetWidth <= w - 2.4 * s);
    };
    for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; ok(mid) ? lo = mid : hi = mid; } b.style.fontSize = Math.floor(lo) + 'px';
  }
}
window.Scenes = Scenes;
})();
