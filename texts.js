// Verses, hadith and other texts whose wording must be exact. He adds them before the talk and they are shown exactly as he entered them.
// This file only decides WHICH prepared text he means, and which spoken words must stay off the screen while he recites. It never makes up or corrects a text.
(function (root) {
'use strict';
const fold = s => s.toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\p{L}\p{N}]/gu, '');
const list = s => s.split(/\s+/).map(fold).filter(w => w && !/^\p{N}+$/u.test(w));
const plain = w => w.replace(/^[وف](?=...)/, '').replace(/^ال(?=..)/, ''), bones = w => plain(w).replace(/[اويىء]/g, '');
function near(a, b) {                       // one letter different
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j <= 1;
}
const like = (a, b) => a === b || plain(a) === plain(b) || (bones(a).length > 1 && bones(a) === bones(b)) || near(a, b);

const WHO = 'الله(?: سبحانه وتعالي| سبحانه| تعالي| عز وجل| جل جلاله| جل وعلا| تبارك وتعالي)*|تعالي|(?:ال)?رسول(?: الله| الكريم)*|(?:ال)?نبي(?:نا)?(?: محمد| الكريم)*|المصطفي|رب العالمين|ربنا|ربي';
const CUE = new RegExp(`(?:^| )(?:[وف]?(?:قال|يقول|قول|قوله|بقوله|لقوله)(?: لنا| لكم)? (?:${WHO})|اعوذ بالله من الشيطان الرجيم|[وب]?(?:ال)?حديث (?:ال)?(?:شريف|نبوي)(?: الشريف)?|[وب]?الايه الكريمه|(?:allah|god|the prophet|the messenger)(?: almighty| muhammad)? (?:says|said))(?= |$)`);
const POLITE = /^(?:صلي الله عليه وسلم|صلي الله عليه واله وسلم|عليه الصلاه والسلام|عليه السلام|في كتابه (?:العزيز|الكريم)|في محكم تنزيله|في الحديث الشريف|في القران الكريم|بسم الله الرحمن الرحيم|اعوذ بالله من الشيطان الرجيم|peace be upon him)(?= |$)/;
const DONE = /(?:^| )(?:صدق الله العظيم|صدق رسول الله|او كما قال)(?= |$)/;
const KIND = new Set(['ايه', 'الايه', 'بايه', 'حديث', 'الحديث', 'بحديث', 'نص', 'النص', 'verse', 'hadith', 'text']);
const BACK = /(?:^| )(?:رجع|رجعوا|شغل|اظهر|اظهري|طلع) (?:ال)?(?:كلمات|كلام|كتابه|نص)(?= |$)|(?:^| )show (?:the |my )?words(?= |$)/;   // asks for the words again

class Reciter {
  constructor() { this.texts = []; this.pause = 20000; this.order = () => false; this.reset(); }   // order(text): is it a spoken command? pause: after a verse he did not prepare, words stay away until he has been silent this long
  reset() { this.keys = []; this.after = new Map(); }
  set(texts) { this.texts = texts.filter(x => x.name.trim() || x.text.trim()).map(x => ({id: x.id, name: list(x.name), w: list(x.text)})); }

  // Follows a text word by word. > {hits, last: last spoken word that belongs to it, at: how far into the text}
  follow(w, said, at = 0) { let hits = 0, last = -1, first = -1; for (let i = 0; i < said.length && at < w.length; i++) for (let k = at; k < Math.min(w.length, at + 4); k++) if (like(said[i], w[k])) { hits++; last = i; at = k + 1; if (first < 0) first = i; break; } return {hits, last, at, first}; }
  // Which text starts like this? Nothing if two fit about equally well.
  which(said, min) {
    const s = said.slice(0, 12), all = this.texts.filter(x => x.w.length).map(x => ({x, f: this.follow(x.w, s)})).map(({x, f}) => { const span = Math.min(s.length, f.last + 1 + 2); return {x, f, good: f.first <= 1 && f.hits >= Math.min(min, x.w.length) && f.hits / span >= .7 && f.hits / Math.max(1, f.at) >= .7}; }).sort((a, b) => b.f.hits - a.f.hits);
    const [a, b] = all; if (!a || !a.good) return null; const whole = a.f.at >= a.x.w.length && (!b || b.x.w.length > a.x.w.length); if (b && b.f.hits > a.f.hits - 2 && !(whole && b.f.hits < a.f.hits)) return null; return a.x;
  }
  // "آية الصبر", or the whole name if the name itself says it is a verse or a hadith
  named(t, final) {
    for (let i = 0; i < t.length; i++) {
      const fit = this.texts.filter(x => x.name.length).map(x => { const own = x.name.length > 1 && KIND.has(x.name[0]), j = own ? i : KIND.has(t[i]) ? i + 1 : -1; return j >= 0 && x.name.every((w, k) => t[j + k] && (w === t[j + k] || plain(w) === plain(t[j + k]))) ? {x, n: x.name.length, end: j + x.name.length} : null; }).filter(Boolean).sort((a, b) => b.end - a.end);
      if (!fit.length) continue; if (fit[1] && fit[1].end === fit[0].end) return null;      // two texts with one name
      const more = fit[0].end === t.length && !final && this.texts.some(x => x !== fit[0].x && x.name.length > fit[0].n && fit[0].x.name.every((w, k) => x.name[k] === w)); return more ? null : {x: fit[0].x, end: fit[0].end};
    }
    return null;
  }
  // > {before, after, show}: the words that may be used and shown, and the id of the text he means
  hear(key, text, final, now) {
    let n = this.keys.indexOf(key); if (n < 0) { n = this.keys.push(key) - 1; if (n > 40) { this.after.delete(this.keys.shift()); n--; } }
    const raw = text.split(/\s+/).filter(Boolean), t = raw.map(w => fold(w) || '-'), from = n ? this.after.get(this.keys[n - 1]) : null, end = (state, a, b, show) => { this.after.set(key, state); return {before: raw.slice(0, a).join(' '), after: raw.slice(Math.floor(b)).join(' '), show: show || null}; };
    const line = t.join(' '), count = s => s ? s.trim().split(' ').length : 0, stop = DONE.exec(line), back = BACK.exec(line), over = stop ? count(line.slice(0, stop.index)) + count(stop[0]) : back ? count(line.slice(0, back.index)) || .5 : -1;
    let a = 0, x = null, at = 0, held = false;
    if (from && t.length < 6 && this.order(text) && !(from.id != null && this.follow(this.texts.find(y => y.id === from.id)?.w || [], t, from.at).hits)) return final ? end(null, 0, 0) : end(from, 0, raw.length);   // "clear the screen": he has moved on
    if (from && from.id != null) {          // he paused inside a text
      const w = this.texts.find(y => y.id === from.id)?.w || [], f = this.follow(w, t, from.at);
      if (f.hits && (f.hits / Math.min(t.length, f.last + 1) >= .5)) { x = this.texts.find(y => y.id === from.id); at = from.at; held = true; } else if (t.length < 3 && from.at < w.length - 1 && now - from.t < this.pause) return end(from, 0, over > 0 ? over : raw.length);
    } else if (from && now - from.t < this.pause) held = true;
    const cue = CUE.exec(line);
    if (!x && cue) {
      a = count(line.slice(0, cue.index)) + count(cue[0]); let m; held = true; while ((m = POLITE.exec(t.slice(a).join(' ')))) a += count(m[0]);
    }
    const said = t.slice(a, over > 0 ? over : undefined);
    if (!x && held && !cue) a = 0;
    if (!x) x = this.which(said, held ? 3 : 4);
    if (!x && !held) {
      const q = this.named(t, final); if (q) { const f = this.follow(q.x.w, t.slice(q.end)), used = f.hits > 1 || (f.hits && t.length - q.end < 3); return end({id: q.x.id, at: used ? f.at : 0, t: now}, q.end, used ? (f.at >= q.x.w.length ? q.end + f.last + 1 : raw.length) : raw.length - q.end < 3 && !final ? raw.length : q.end, q.x.id); }
      for (let s = 1; s + 4 <= t.length && !x; s++) if ((x = this.which(t.slice(s), 4))) a = s + this.follow(x.w, t.slice(s)).first;       // the text begins in the middle of a sentence
    }
    if (x) {
      const f = this.follow(x.w, t.slice(a), at), done = f.at >= x.w.length || over > 0; return end(done ? null : {id: x.id, at: f.at, t: now}, a, over > 0 ? over : done ? a + f.last + 1 : raw.length, x.id);
    }
    if (held) return over > 0 ? end(null, a, over) : end({t: now}, a, raw.length);
    return end(null, raw.length, raw.length);
  }
}
const api = {Reciter};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Texts = api;
})(typeof window !== 'undefined' ? window : globalThis);
