// Listens for a few prepared words on this computer, without the Internet.
// He says each word three times beforehand; those recordings are compared with what the microphone hears (sound features + time warping).
// It knows no language, so any dialect works, but it only knows the voice that recorded the words.
(function (root) {
'use strict';
const RATE = 16000, HOP = 160, WIN = 400, N = 512, MEL = 26, CEP = 12, DIM = CEP * 2 + 1;

const ham = Float64Array.from({length: WIN}, (_, i) => .54 - .46 * Math.cos(2 * Math.PI * i / (WIN - 1)));
const bank = (() => {                       // triangular mel filters, 120 to 7000 Hz
  const m = f => 2595 * Math.log10(1 + f / 700), inv = x => 700 * (10 ** (x / 2595) - 1), lo = m(120), hi = m(7000), p = Array.from({length: MEL + 2}, (_, i) => inv(lo + (hi - lo) * i / (MEL + 1)) * N / RATE);
  return Array.from({length: MEL}, (_, i) => { const f = []; for (let k = Math.ceil(p[i]); k < p[i + 2]; k++) f.push([k, k < p[i + 1] ? (k - p[i]) / (p[i + 1] - p[i]) : (p[i + 2] - k) / (p[i + 2] - p[i + 1])]); return f; });
})();
const dct = Array.from({length: CEP}, (_, c) => Float64Array.from({length: MEL}, (_, m) => Math.cos(Math.PI * (c + 1) * (m + .5) / MEL) * (1 + 11 * Math.sin(Math.PI * (c + 1) / 22))));
const rev = Uint16Array.from({length: N}, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= ((i >> b) & 1) << (8 - b); return r; });
const cosT = Float64Array.from({length: N / 2}, (_, i) => Math.cos(2 * Math.PI * i / N)), sinT = Float64Array.from({length: N / 2}, (_, i) => Math.sin(2 * Math.PI * i / N));
const R = new Float64Array(N), I = new Float64Array(N), P = new Float64Array(N / 2);
function spectrum(x, at) {
  R.fill(0); I.fill(0); for (let i = 0; i < WIN; i++) R[rev[i]] = (x[at + i] - .97 * (i ? x[at + i - 1] : x[at])) * ham[i];
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const a = i + j, b = a + h, c = cosT[j * st], d = -sinT[j * st], tr = R[b] * c - I[b] * d, ti = R[b] * d + I[b] * c; R[b] = R[a] - tr; I[b] = I[a] - ti; R[a] += tr; I[a] += ti; } }
  for (let i = 0; i < N / 2; i++) P[i] = R[i] * R[i] + I[i] * I[i];
}

// Sound in, one row of features every 10 ms: 12 cepstra and the loudness.
class Front {
  constructor() { this.tail = new Float32Array(0); }
  push(x) {
    const a = new Float32Array(this.tail.length + x.length); a.set(this.tail); a.set(x, this.tail.length); const out = []; let p = 0;
    for (; p + WIN <= a.length; p += HOP) {
      spectrum(a, p); let e = 4e-6; for (let i = 0; i < WIN; i++) e += a[p + i] * a[p + i];
      const lm = bank.map(f => { let s = 3e-5; for (const [k, w] of f) s += P[k] * w; return Math.log(s); }), row = new Float32Array(CEP + 1);
      for (let c = 0; c < CEP; c++) { let s = 0; for (let m = 0; m < MEL; m++) s += dct[c][m] * lm[m]; row[c] = s; } row[CEP] = 10 * Math.log10(e / WIN); out.push(row);
    }
    this.tail = a.slice(p); return out;
  }
}

// Loud enough to be speech, compared with the room.
class Gate {
  constructor() { this.floor = -60; this.peak = -30; this.n = 0; }
  push(db) { this.n++; this.floor = db < this.floor ? this.floor * .7 + db * .3 : Math.min(this.floor + .02, db); if (this.n < 20) this.floor = Math.min(this.floor, db); this.peak = Math.max(db, this.peak - .01, this.floor + 15); return db > this.floor + 10 && db > this.peak - 32; }
}
function rows(raw, mean, dev, peak) {       // normalised features with their changes over time
  return raw.map((r, t) => {
    const v = new Float32Array(DIM), a = raw[Math.max(0, t - 2)], b = raw[Math.min(raw.length - 1, t + 2)];
    for (let c = 0; c < CEP; c++) { v[c] = (r[c] - mean[c]) / dev[c]; v[CEP + c] = (b[c] - a[c]) / dev[c] * .6; }
    v[DIM - 1] = Math.max(-1.5, (r[CEP] - peak) / 14) * 1.2; return v;
  });
}
const gap = (a, b) => { let s = 0; for (let i = 0; i < DIM; i++) { const d = a[i] - b[i]; s += d * d; } return Math.sqrt(s / DIM); };

// Everyday sounds, boiled down to a few dozen. A word must match better than these do, so noise and echo, which spoil both, cancel out.
function sounds(v, size = Math.max(8, Math.min(64, Math.round(v.length / (Spotter.per || 25))))) {
  let c = Array.from({length: Math.min(size, v.length)}, (_, i) => Float32Array.from(v[Math.floor((i + .5) * v.length / Math.min(size, v.length))]));
  for (let r = 0; r < 8; r++) { const sum = c.map(() => new Float64Array(DIM)), n = c.map(() => 0); for (const x of v) { let b = 0, m = 1e9; c.forEach((y, i) => { const d = gap(x, y); if (d < m) { m = d; b = i; } }); n[b]++; for (let k = 0; k < DIM; k++) sum[b][k] += x[k]; } c = c.map((y, i) => n[i] ? Float32Array.from(sum[i], q => q / n[i]) : y); }
  return c;
}
const near = (v, c) => { let m = 1.1;          // a sound unlike any speech is no excuse for a bad match
  for (const y of c) m = Math.min(m, gap(v, y)); return m; };

// Finds a word anywhere in a stream. Keeps the cheapest way to have said the word so far, for every point in the word.
class Track {
  constructor(tpl) { this.t = tpl; const n = tpl.length; this.c = new Float64Array(n).fill(1e9); this.l = new Uint16Array(n); this.s = new Int32Array(n); this.k = 0; }
  push(v, ref) {                            // > cost per step if the word ended now, or Infinity
    const {t, c, l, s} = this, n = t.length; let pc = 0, pl = 0, ps = this.k, qc = 1e9, ql = 0, qs = 0;   // p = previous row's j-1, q = previous row's j-2
    for (let j = 0; j < n; j++) {
      const oc = c[j], ol = l[j], os = s[j], d = Math.max(0, gap(v, t[j]) - ref) + .02; let bc = oc + d * 1.0, bl = ol + 1, bs = os;
      if ((pc + d) / (pl + 1) < bc / bl) { bc = pc + d; bl = pl + 1; bs = ps; }
      if (j > 1 && (qc + d * 1.3) / (ql + 1) < bc / bl) { bc = qc + d * 1.3; bl = ql + 1; bs = qs; }
      c[j] = bc; l[j] = bl; s[j] = bs; qc = pc; ql = pl; qs = ps; pc = oc; pl = ol; ps = os; if (j === 0) { pc = oc; pl = ol; ps = os; qc = 1e9; ql = 1; }
    }
    this.k++; const len = this.k - s[n - 1]; return len > n * .55 && len < n * 1.8 ? c[n - 1] / l[n - 1] : Infinity;
  }
}
const best = (tpl, seq, code) => { const k = new Track(tpl); let m = Infinity; for (const v of seq) m = Math.min(m, k.push(v, (v['ref' + tpl.kind] ??= near(v, code[tpl.kind])))); return m; };

function trim(raw) {                        // cut the quiet ends off a recording
  const db = raw.map(r => r[CEP]), top = Math.max(...db), low = [...db].sort((a, b) => a - b)[Math.floor(db.length * .1)], th = Math.max(low + (top - low) * .3, top - 30); let a = db.findIndex(x => x > th), b = db.length - 1; while (b > a && db[b] <= th) b--;
  return raw.slice(Math.max(0, a - 3), Math.min(raw.length, b + 4));
}
const features = pcm => trim(new Front().push(pcm));

// The same recording as it would sound in an echoing hall, so that a word recorded in a small room is still known there.
function hall(x, seconds = .6, wet = .6) {
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, taps = [], n = Math.round(seconds * .6 * RATE), y = Float32Array.from(x); let e = 0;
  for (let t = 160; t < n; t += Math.ceil(rnd() * 22)) { const g = (rnd() < .5 ? -1 : 1) * Math.exp(-6.9 * t / (seconds * RATE)); taps.push([t, g]); e += g * g; }
  const k = wet / Math.sqrt(e); for (const [t, g] of taps) { const a = g * k; for (let i = t; i < x.length; i++) y[i] += x[i - t] * a; } return y;
}
const both = (pcm, cut) => { const f = x => cut ? features(x) : new Front().push(x); return {dry: f(pcm), wet: f(hall(pcm))}; };

// words: [{id, takes}], talk: ordinary speech. A take, like the talk, is {dry, wet}, or bare rows from an older recording. Works out how close a match must be.
function learn(words, talk) {
  words = words.filter(w => w.takes && w.takes.length > 1); if (!words.length) return null;
  const kinds = ['dry', 'wet'], of = (x, k) => !x ? null : Array.isArray(x) ? k === 'dry' ? x : null : x[k], sets = {}, dev = new Float32Array(CEP);
  for (const k of kinds) {                  // each kind is measured against its own average
    const all = [...words.flatMap(w => w.takes.flatMap(t => of(t, k) || [])), ...(of(talk, k) || [])]; if (!all.length) continue;
    const g = new Gate(), use = all.filter(r => g.push(r[CEP]) || !talk), mean = new Float32Array(CEP); for (const r of use) for (let c = 0; c < CEP; c++) mean[c] += r[c] / use.length;
    if (k === 'dry') { for (const r of use) for (let c = 0; c < CEP; c++) dev[c] += (r[c] - mean[c]) ** 2 / use.length; for (let c = 0; c < CEP; c++) dev[c] = Math.sqrt(dev[c]) || 1; } sets[k] = mean;
  }
  const peakOf = t => { const s = t.map(r => r[CEP]).sort((a, b) => b - a); return s[Math.floor(s.length * .1)]; }, norm = (x, k) => of(x, k) && sets[k] ? rows(of(x, k), sets[k], dev, peakOf(of(x, k))) : null;
  const W = words.map(w => { const t = []; w.takes.forEach((x, n) => { for (const k of kinds) { const v = norm(x, k); if (v) { v.take = n; v.kind = k; t.push(v); } } }); return {id: w.id, t}; }), quiet = Array.from({length: 12}, () => { const v = new Float32Array(DIM); v[DIM - 1] = -1.8; return v; });
  const speech = kinds.map(k => norm(talk, k)).filter(x => x && x.length > 100), code = {}; for (const k of kinds) { const v = [...W.flatMap(w => w.t.filter(t => t.kind === k).flat()), ...(norm(talk, k) || [])]; if (v.length) code[k] = sounds(v); }
  for (const w of W) {
    const score = seq => { const s = w.t.filter(t => t.take !== seq.take || seq.kind === undefined || !w.t.includes(seq)).map(t => best(t, [...quiet, ...seq, ...quiet], code)).sort((a, b) => a - b); return (s[0] + (s[1] ?? s[0])) / 2; }, dry = w.t.filter(t => t.kind === 'dry');
    w.own = dry.map(score).sort((a, b) => a - b)[Math.floor((dry.length - 1) / 2)]; w.far = Math.min(...W.filter(o => o !== w).flatMap(o => o.t.filter(t => t.kind === 'dry').map(score)), ...speech.map(score));
    const far = isFinite(w.far) ? w.far : .14; w.max = Math.max(.06, Math.min(.112, far * .8)); w.clear = far / w.own; w.short = Math.min(...dry.map(t => t.length)) < 28;
  }
  return {W, mean: sets.dry, dev, code};
}

class Spotter {
  constructor(model, heard) { this.m = model; this.heard = heard; this.front = new Front(); this.gate = new Gate(); this.mean = Float32Array.from(model.mean); this.past = []; this.k = 0; this.heardRows = 0; this.rest = 0; this.w = model.W.map(w => ({...w, k: w.t.map(t => new Track(t)), last: w.t.map(() => [Infinity, 0])})); }
  push(pcm) { for (const r of this.front.push(pcm)) this.row(r); }
  row(r) {
    const loud = this.gate.push(r[CEP]); if (loud) for (let c = 0; c < CEP; c++) this.mean[c] += (r[c] - this.mean[c]) / Math.min(1500, 150 + this.heardRows); this.heardRows += loud;   // learns the room in the first seconds
    this.past.push(r); if (this.past.length < 5) return; if (this.past.length > 5) this.past.shift(); this.k++;
    const v = rows(this.past, this.mean, this.m.dev, this.gate.peak - 6)[2], ref = {}; for (const k in this.m.code) ref[k] = near(v, this.m.code[k]); let win = null;
    for (const w of this.w) {
      w.k.forEach((k, i) => { const c = k.push(v, ref[k.t.kind]), l = w.last[i]; if (c < l[0] || this.k - l[1] > 12) { l[0] = c; l[1] = this.k; } });
      const s = w.last.map(l => l[0]).sort((a, b) => a - b), cost = (s[0] + (s[1] ?? s[0])) / 2, rel = cost / w.max;
      w.low = Math.min(w.low ?? 9, rel); if (rel < 1 && (!win || rel < win.rel)) win = {w, rel};
    }
    if (win) { if (!this.cand || win.rel < this.cand.rel) this.cand = {...win, k: this.k}; }
    if (this.cand && this.k - this.cand.k >= 6) { const c = this.cand; this.cand = null; if (this.k > this.rest) { this.rest = this.k + 45; this.heard(c.w.id, c.rel); } }   // 60 ms without a better match: that was the word
  }
}
// Cuts one spoken word out of the microphone: waits for speech, then for half a second of quiet.
class Taker {
  constructor() { this.front = new Front(); this.gate = new Gate(); this.x = new Float32Array(0); this.on = []; this.at = -1; this.off = 0; }
  push(pcm) {                               // > the word, once it has been said
    const x = new Float32Array(this.x.length + pcm.length); x.set(this.x); x.set(pcm, this.x.length); this.x = x;
    for (const r of this.front.push(pcm)) {
      const loud = this.gate.push(r[CEP]) && this.gate.n > 25; this.on.push(loud);
      if (this.at < 0) { if (this.on.slice(-12).filter(Boolean).length >= 9) { this.at = Math.max(0, this.on.length - 30); this.off = 0; } continue; }
      this.off = loud ? 0 : this.off + 1; const long = this.on.length - this.at > 330;
      if (this.off >= 45 || long) { const w = this.x.slice(this.at * HOP, this.on.length * HOP), n = this.on.length - this.at; this.x = this.x.slice(this.on.length * HOP); this.on = []; this.at = -1; if (!long && n > 60) { const t = both(w, true); if (t.dry.length > 22) return t; } }
    }
    if (this.at < 0 && this.on.length > 400) { const cut = this.on.length - 100; this.x = this.x.slice(cut * HOP); this.on = this.on.slice(cut); }
    return null;
  }
}
const api = {RATE, Taker, Front, Gate, Spotter, learn, features, both, hall, trim, CEP};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Spot = api;
})(typeof window !== 'undefined' ? window : globalThis);
