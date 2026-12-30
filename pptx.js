// Reads a .pptx in the browser: the words, notes and pictures, plus a drawing of each slide.
// It draws text, pictures, tables, common shapes, colours and backgrounds. Charts, SmartArt and animations are left out and reported in slide.missing.
(function () {
'use strict';
const A = 'http://schemas.openxmlformats.org/drawingml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const EMU = 9525, MAX = 300e6;
const kids = (n, name) => n ? [...n.children].filter(c => !name || c.localName === name) : [];
const kid = (n, ...path) => { for (const p of path) { n = n && [...n.children].find(c => c.localName === p); } return n || null; };
const att = (n, a, d) => n && n.hasAttribute(a) ? n.getAttribute(a) : d;
const el = (cls, css) => { const d = document.createElement('div'); if (cls) d.className = cls; if (css) Object.assign(d.style, css); return d; };
const px = v => v + 'px';

async function readPptx(blob) {
  const zip = await JSZip.loadAsync(blob);
  let total = 0; zip.forEach((p, f) => { total += (f._data && f._data.uncompressedSize) || 0; });
  if (total > MAX) throw new Error('This file is too large to open here.');
  const cache = {}, urls = {};
  const xml = async p => { if (!(p in cache)) { const f = zip.file(p); cache[p] = f ? new DOMParser().parseFromString(await f.async('string'), 'application/xml') : null; } return cache[p]; };
  const rels = async p => {
    const i = p.lastIndexOf('/'), dir = p.slice(0, i), d = await xml(`${dir}/_rels/${p.slice(i + 1)}.rels`), out = {};
    if (d) for (const r of d.documentElement.children) {
      if (att(r, 'TargetMode') === 'External') continue;
      const t = att(r, 'Target', ''), parts = t.startsWith('/') ? [] : dir.split('/');
      for (const s of t.split('/')) if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s);
      out[att(r, 'Id')] = {path: parts.join('/'), type: att(r, 'Type', '').split('/').pop()};
    }
    return out;
  };
  const MIME = {png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', gif:'image/gif', webp:'image/webp', bmp:'image/bmp', svg:'image/svg+xml'};
  const image = async p => {
    if (!p) return null;
    if (!(p in urls)) { const m = MIME[p.split('.').pop().toLowerCase()], f = zip.file(p); urls[p] = m && f ? URL.createObjectURL(new Blob([await f.async('arraybuffer')], {type: m})) : null; }
    return urls[p];
  };

  const pres = await xml('ppt/presentation.xml');
  if (!pres) throw new Error('This does not look like a PowerPoint file. Save it as .pptx and try again.');
  const sz = kid(pres.documentElement, 'sldSz'), W = +att(sz, 'cx', 12192000) / EMU, H = +att(sz, 'cy', 6858000) / EMU;
  const pr = await rels('ppt/presentation.xml'), slides = [];
  const defaults = kid(pres.documentElement, 'defaultTextStyle');

  for (const id of kids(kid(pres.documentElement, 'sldIdLst'), 'sldId')) {
    const rel = pr[id.getAttributeNS(R, 'id')]; if (!rel) continue;
    const doc = await xml(rel.path); if (!doc || att(doc.documentElement, 'show') === '0') continue;
    const s = await part(rel.path);
    const lay = await part(Object.values(s.rels).find(r => r.type === 'slideLayout')?.path);
    const mas = await part(lay && Object.values(lay.rels).find(r => r.type === 'slideMaster')?.path);
    const theme = mas && await xml(Object.values(mas.rels).find(r => r.type === 'theme')?.path);
    slides.push(await draw(s, lay, mas, theme));
  }
  if (!slides.length) throw new Error('No slides were found in this file.');
  return {w: W, h: H, slides};

  async function part(p) { if (!p) return null; const d = await xml(p); return d && {root: d.documentElement, rels: await rels(p), tree: kid(d.documentElement, 'cSld', 'spTree')}; }

  async function draw(s, lay, mas, theme) {
    const missing = new Set(), points = []; let title = '';
    const scheme = {}; for (const c of kids(kid(theme?.documentElement, 'themeElements', 'clrScheme'))) { const v = c.firstElementChild; scheme[c.localName] = att(v, 'lastClr') || att(v, 'val', '000000'); }
    const fonts = kid(theme?.documentElement, 'themeElements', 'fontScheme'), face = k => att(kid(fonts, k, 'latin'), 'typeface', '');
    const map = {}; const cm = kid(kid(s.root, 'clrMapOvr'), 'overrideClrMapping') || kid(mas?.root, 'clrMap'); if (cm) for (const a of cm.attributes) map[a.name] = a.value;

    const color = (n, ph) => {                // any element that holds a colour choice
      const c = n && [...n.children].find(x => /Clr$/.test(x.localName)); if (!c) return null;
      let v = att(c, 'val', '');
      let hex = c.localName === 'srgbClr' ? v : c.localName === 'sysClr' ? att(c, 'lastClr', '000000') : c.localName === 'schemeClr' ? (v === 'phClr' ? ph : scheme[map[v] || v]) : c.localName === 'prstClr' ? ({white:'FFFFFF', black:'000000', red:'FF0000', blue:'0000FF', green:'008000', yellow:'FFFF00'}[v] || '808080') : '808080';
      if (!hex) return null;
      if (/^rgba\([\d., ]+\)$/.test(hex)) return hex;
      if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
      let rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), a = 1;
      for (const m of c.children) {
        const k = +att(m, 'val', 100000) / 100000;
        if (m.localName === 'alpha') a = k;
        else if (m.localName === 'tint') rgb = rgb.map(x => srgb(1 - (1 - lin(x)) * k));
        else if (m.localName === 'shade') rgb = rgb.map(x => srgb(lin(x) * k));
        else if (/^(lum|sat)(Mod|Off)$/.test(m.localName)) { const h = hsl(rgb), i = m.localName[0] === 'l' ? 2 : 1; h[i] = Math.min(1, Math.max(0, m.localName.endsWith('Mod') ? h[i] * k : h[i] + k)); rgb = unhsl(h); }
      }
      return `rgba(${rgb.map(x => Math.round(x * 255)).join(',')},${a})`;
    };
    const fill = async (n, rl, ph) => {       // css background for a properties element, null = says nothing, 'none' = no fill
      for (const f of kids(n)) {
        if (f.localName === 'noFill') return 'none';
        if (f.localName === 'solidFill') return color(f, ph);
        if (f.localName === 'gradFill') {
          const st = kids(kid(f, 'gsLst'), 'gs').map(g => [+att(g, 'pos', 0) / 1000, color(g, ph)]).filter(g => g[1]).sort((a, b) => a[0] - b[0]).map(g => `${g[1]} ${g[0]}%`);
          const lin = kid(f, 'lin'); return st.length > 1 ? (kid(f, 'path') ? `radial-gradient(${st})` : `linear-gradient(${+att(lin, 'ang', 5400000) / 60000 + 90}deg,${st})`) : null;
        }
        if (f.localName === 'blipFill') { const u = await image(rl[kid(f, 'blip')?.getAttributeNS(R, 'embed')]?.path); return u ? `center/100% 100% no-repeat url("${u}")` : null; }
        if (f.localName === 'pattFill') return color(kid(f, 'bgClr'), ph);
      }
      return null;
    };

    const node = el('sl', {width: px(W), height: px(H), background: '#fff'});
    for (const p of [s, lay, mas]) {
      const bg = kid(p?.root, 'cSld', 'bg'); if (!bg) continue;
      const v = kid(bg, 'bgPr') ? await fill(kid(bg, 'bgPr'), p.rels) : color(kid(bg, 'bgRef'));
      if (v && v !== 'none') { node.style.background = v; break; }
    }
    const phOf = n => kid(n, 'nvSpPr', 'nvPr', 'ph') || kid(n, 'nvPicPr', 'nvPr', 'ph') || kid(n, 'nvGraphicFramePr', 'nvPr', 'ph');
    const twin = (p, ph) => {                 // the same placeholder on the layout or master
      if (!p || !ph) return null;
      const ty = att(ph, 'type', 'body'), ix = att(ph, 'idx'), all = kids(p.tree, 'sp').map(n => [n, phOf(n)]).filter(x => x[1]);
      const same = t => t === ty || (ty === 'ctrTitle' && t === 'title') || (ty === 'subTitle' && t === 'body') || (ty === 'obj' && t === 'body');
      return (all.find(x => ix && att(x[1], 'idx') === ix) || all.find(x => same(att(x[1], 'type', 'body'))) || [])[0] || null;
    };
    const root = {sx: 1, sy: 1, x: 0, y: 0};
    if (mas && att(s.root, 'showMasterSp') !== '0' && att(lay?.root, 'showMasterSp') !== '0') await tree(mas, mas.tree, root, false);
    if (lay && att(s.root, 'showMasterSp') !== '0') await tree(lay, lay.tree, root, false);
    await tree(s, s.tree, root, true);

    let notes = '';
    const np = Object.values(s.rels).find(r => r.type === 'notesSlide');
    if (np) { const n = await part(np.path); for (const sp of kids(n?.tree, 'sp')) if (att(phOf(sp), 'type') === 'body') notes = kids(kid(sp, 'txBody'), 'p').map(plain).join('\n').trim(); }
    if (!title) title = points.length ? points[0].slice(0, 70) : '';
    return {node, title, points, notes, missing: [...missing]};

    async function tree(p, t, g, own) {
      for (let n of kids(t)) {
        if (n.localName === 'AlternateContent') { const f = kid(n, 'Fallback') || kid(n, 'Choice'); if (f) await tree(p, f, g, own); continue; }
        if (n.localName === 'grpSp') {
          const x = kid(n, 'grpSpPr', 'xfrm'), o = kid(x, 'off'), e = kid(x, 'ext'), co = kid(x, 'chOff'), ce = kid(x, 'chExt');
          let gg = g; if (o && e && co && ce) { const sx = g.sx * (+att(e, 'cx') / (+att(ce, 'cx') || 1)), sy = g.sy * (+att(e, 'cy') / (+att(ce, 'cy') || 1)); gg = {sx, sy, x: g.x + +att(o, 'x') * g.sx - +att(co, 'x') * sx, y: g.y + +att(o, 'y') * g.sy - +att(co, 'y') * sy}; }
          await tree(p, n, gg, own); continue;
        }
        if (!['sp', 'pic', 'graphicFrame', 'cxnSp'].includes(n.localName)) continue;
        const ph = phOf(n); if (ph && !own) continue;
        const L = own ? twin(lay, ph) : null, M = own ? twin(mas, ph) : null;
        const x = kid(n, 'spPr', 'xfrm') || kid(n, 'xfrm') || kid(L, 'spPr', 'xfrm') || kid(M, 'spPr', 'xfrm'); if (!x) continue;
        const o = kid(x, 'off'), e = kid(x, 'ext'); if (!o || !e) continue;
        const w = +att(e, 'cx') * g.sx / EMU, h = +att(e, 'cy') * g.sy / EMU, rot = +att(x, 'rot', 0) / 60000;
        const box = el('bx', {left: px((+att(o, 'x') * g.sx + g.x) / EMU), top: px((+att(o, 'y') * g.sy + g.y) / EMU), width: px(w), height: px(h)});
        const flip = (att(x, 'flipH') === '1' ? ' scaleX(-1)' : '') + (att(x, 'flipV') === '1' ? ' scaleY(-1)' : '');
        if (rot) box.style.transform = `rotate(${rot}deg)`;
        node.append(box);
        if (n.localName === 'pic') await picture(p, n, box, flip);
        else if (n.localName === 'graphicFrame') await frame(p, n, box);
        else await shape(p, n, box, w, h, flip, ph, L, M, own);
      }
    }

    async function picture(p, n, box, flip) {
      const bf = kid(n, 'blipFill'), blip = kid(bf, 'blip'), svg = blip && blip.getElementsByTagNameNS('*', 'svgBlip')[0];
      const u = (svg && await image(p.rels[svg.getAttributeNS(R, 'embed')]?.path)) || await image(p.rels[blip?.getAttributeNS(R, 'embed')]?.path);
      if (!u) { missing.add('a picture in an old format'); return; }
      if (kid(n, 'nvPicPr', 'nvPr', 'videoFile')) missing.add('video');
      const c = kid(bf, 'srcRect'), [l, t, r, b] = ['l', 't', 'r', 'b'].map(k => +att(c, k, 0) / 100000), im = new Image();
      im.src = u; im.alt = att(kid(n, 'nvPicPr', 'cNvPr'), 'descr', '');
      Object.assign(im.style, {position: 'absolute', width: 100 / (1 - l - r) + '%', height: 100 / (1 - t - b) + '%', left: -l / (1 - l - r) * 100 + '%', top: -t / (1 - t - b) * 100 + '%'});
      const clip = el('', {position: 'absolute', inset: 0, overflow: 'hidden', transform: flip}); clip.append(im);
      const g = att(kid(n, 'spPr', 'prstGeom'), 'prst'); if (g === 'ellipse') clip.style.borderRadius = '50%'; else if (/^round/.test(g || '')) clip.style.borderRadius = '6%';
      box.append(clip);
    }

    async function frame(p, n, box) {
      const tbl = kid(n, 'graphic', 'graphicData', 'tbl');
      if (!tbl) { const uri = att(kid(n, 'graphic', 'graphicData'), 'uri', ''); missing.add(/chart/.test(uri) ? 'a chart' : /diagram/.test(uri) ? 'SmartArt' : 'an embedded object'); const d = el('gap'); d.textContent = /chart/.test(uri) ? 'Chart' : 'Graphic'; box.append(d); return; }
      const t = document.createElement('table'), cols = kids(kid(tbl, 'tblGrid'), 'gridCol').map(c => +att(c, 'w', 0)), sum = cols.reduce((a, b) => a + b, 0) || 1;
      const cg = document.createElement('colgroup'); cols.forEach(c => { const k = document.createElement('col'); k.style.width = c / sum * 100 + '%'; cg.append(k); }); t.append(cg);
      const styled = kid(tbl, 'tblPr', 'tableStyleId'), head = att(kid(tbl, 'tblPr'), 'firstRow') === '1', ac = color(wrap('accent1'));
      let ri = 0;
      for (const r of kids(tbl, 'tr')) {
        const tr = t.insertRow(); tr.style.height = px(+att(r, 'h', 0) / EMU); const line = [];
        for (const c of kids(r, 'tc')) {
          if (att(c, 'hMerge') === '1' || att(c, 'vMerge') === '1') continue;
          const td = tr.insertCell(); td.colSpan = +att(c, 'gridSpan', 1); td.rowSpan = +att(c, 'rowSpan', 1);
          const f = await fill(kid(c, 'tcPr'), p.rels), top = head && ri === 0;
          if (f && f !== 'none') td.style.background = f; else if (styled && f !== 'none') td.style.background = top ? ac : ri % 2 ? `color-mix(in srgb, ${ac} 18%, #fff)` : `color-mix(in srgb, ${ac} 8%, #fff)`;
          text(kid(c, 'txBody'), td, [], {size: 18, color: styled && top ? '#fff' : color(wrap('tx1')) || '#000', bold: styled && top}, false);
          line.push(kids(kid(c, 'txBody'), 'p').map(plain).join(' '));
        }
        const said = line.join(' ').trim(); if (said) { tr.dataset.p = points.length; points.push(said); }
        ri++;
      }
      box.append(t);
    }
    function wrap(name) { const d = document.implementation.createDocument(A, 'a:x'), c = d.createElementNS(A, 'a:schemeClr'); c.setAttribute('val', name); d.documentElement.append(c); return d.documentElement; }

    async function shape(p, n, box, w, h, flip, ph, L, M, own) {
      const sp = kid(n, 'spPr'), st = kid(n, 'style'), g = att(kid(sp, 'prstGeom'), 'prst', kid(sp, 'custGeom') ? 'custom' : 'rect');
      let bg = await fill(sp, p.rels);
      if (bg == null && L) bg = await fill(kid(L, 'spPr'), lay.rels);
      if (bg == null && M) bg = await fill(kid(M, 'spPr'), mas.rels);
      if (bg == null && st && att(kid(st, 'fillRef'), 'idx', '0') !== '0') bg = color(kid(st, 'fillRef'));
      const ln = kid(sp, 'ln'); let lc = kid(ln, 'noFill') ? null : color(kid(ln, 'solidFill')) || (st && att(kid(st, 'lnRef'), 'idx', '0') !== '0' ? color(kid(st, 'lnRef')) : null);
      const lw = Math.max(1, +att(ln, 'w', 9525) / EMU);
      if (n.localName === 'cxnSp' || g === 'line' || /Connector/.test(g)) {
        const f = att(kid(n, 'spPr', 'xfrm'), 'flipH') === '1' !== (att(kid(n, 'spPr', 'xfrm'), 'flipV') === '1');
        box.append(svgOf(w, h, `<line x1="0" y1="${f ? h : 0}" x2="${w}" y2="${f ? 0 : h}" stroke="${lc || '#000'}" stroke-width="${lw}"/>`)); return;
      }
      if ((bg && bg !== 'none') || lc) {
        const d = el('', {position: 'absolute', inset: 0, transform: flip, background: bg && bg !== 'none' ? bg : 'transparent', boxSizing: 'border-box'});
        const poly = {triangle: '50% 0,100% 100%,0 100%', rtTriangle: '0 0,100% 100%,0 100%', diamond: '50% 0,100% 50%,50% 100%,0 50%', hexagon: '25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%', pentagon: '50% 0,100% 38%,81% 100%,19% 100%,0 38%', parallelogram: '20% 0,100% 0,80% 100%,0 100%', trapezoid: '20% 0,80% 0,100% 100%,0 100%', homePlate: '0 0,80% 0,100% 50%,80% 100%,0 100%', chevron: '0 0,75% 0,100% 50%,75% 100%,0 100%,25% 50%', rightArrow: '0 25%,65% 25%,65% 0,100% 50%,65% 100%,65% 75%,0 75%', leftArrow: '100% 25%,35% 25%,35% 0,0 50%,35% 100%,35% 75%,100% 75%', upArrow: '25% 100%,25% 35%,0 35%,50% 0,100% 35%,75% 35%,75% 100%', downArrow: '25% 0,25% 65%,0 65%,50% 100%,100% 65%,75% 65%,75% 0', star5: '50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%'}[g];
        if (g === 'custom') d.style.background = 'none'; else if (poly) d.style.clipPath = `polygon(${poly})`; else if (lc) d.style.border = `${lw}px solid ${lc}`;
        if (g === 'ellipse') d.style.borderRadius = '50%'; else if (/^(round|flowChartAlternate)/.test(g)) d.style.borderRadius = px(Math.min(w, h) * (parseInt((att(kid(sp, 'prstGeom', 'avLst', 'gd'), 'fmla', 'val 16667')).slice(4)) || 0) / 100000);
        if (g === 'custom') { const c = custom(kid(sp, 'custGeom'), w, h, bg && bg !== 'none' && !/gradient|url/.test(bg) ? bg : 'none', lc, lw); if (c) d.append(c); }
        box.append(d);
      }
      const tx = kid(n, 'txBody'); if (!tx) return;
      const ty = att(ph, 'type', ph ? 'body' : ''), isT = /itle$/.test(ty) && ty !== 'subTitle', small = ['dt', 'ftr', 'sldNum'].includes(ty);
      const ms = kid(mas?.root, 'txStyles', isT ? 'titleStyle' : ph && !small ? 'bodyStyle' : 'otherStyle');
      const chain = [kid(tx, 'lstStyle'), kid(L, 'txBody', 'lstStyle'), kid(M, 'txBody', 'lstStyle'), ms, defaults];
      const bp = [kid(tx, 'bodyPr'), kid(L, 'txBody', 'bodyPr'), kid(M, 'txBody', 'bodyPr')], ba = (k, d) => { for (const b of bp) if (b && b.hasAttribute(k)) return b.getAttribute(k); return d; };
      const af = kid(bp[0], 'normAutofit'), anchor = ba('anchor', 't');
      const t = el('tx', {padding: ['tIns', 'rIns', 'bIns', 'lIns'].map((k, i) => px(+ba(k, i % 2 ? 91440 : 45720) / EMU)).join(' '), justifyContent: anchor === 'ctr' ? 'center' : anchor === 'b' ? 'flex-end' : 'flex-start'});
      if (g === 'triangle') t.style.inset = '50% 25% 0';
      if (ba('wrap') === 'none') t.style.whiteSpace = 'pre';
      const paras = text(tx, t, chain, {size: 18, color: color(wrap('tx1')) || '#000', own: !ph && color(kid(st, 'fontRef')), scale: +att(af, 'fontScale', 100000) / 100000, font: face(isT ? 'majorFont' : 'minorFont')}, own && !isT && !small);
      if (own && isT) title = title || paras.join(' ');
      box.append(t);
    }

    function text(tx, into, chain, base, collect) {
      const said = []; let auto = 0;
      for (const p of kids(tx, 'p')) {
        const pp = kid(p, 'pPr'), lvl = +att(pp, 'lvl', 0), ls = chain.map(c => kid(c, `lvl${lvl + 1}pPr`)).filter(Boolean);
        const pa = (k, d) => { for (const x of [pp, ...ls]) if (x && x.hasAttribute(k)) return x.getAttribute(k); return d; };
        const pk = (...names) => { for (const x of [pp, ...ls]) for (const c of kids(x)) if (names.includes(c.localName)) return c; return null; };
        const ra = (r, k, d) => { for (const x of [r, ...ls.map(l => kid(l, 'defRPr'))]) if (x && x.hasAttribute(k)) return x.getAttribute(k); return d; };
        const rc = r => { for (const x of [r, ...(base.own ? [kid(chain[0], `lvl${lvl + 1}pPr`, 'defRPr')] : ls.map(l => kid(l, 'defRPr')))]) { const c = color(kid(x, 'solidFill')); if (c) return c; } return base.own || base.color; };
        const rf = r => { for (const x of [r, ...ls.map(l => kid(l, 'defRPr'))]) { const f = att(kid(x, 'latin'), 'typeface'); if (f) return f === '+mj-lt' ? face('majorFont') : f === '+mn-lt' ? face('minorFont') : f; } return base.font; };
        const size = r => +ra(r, 'sz', base.size * 100) / 100 * (base.scale || 1) * 96 / 72;
        const d = el('pp'), rtl = pa('rtl') === '1', al = pa('algn', rtl ? 'r' : 'l'); if (rtl) d.dir = 'rtl';
        d.style.textAlign = {ctr: 'center', r: rtl ? 'left' : 'right', just: 'justify'}[al] || (rtl ? 'right' : 'left'); if (rtl && al === 'r') d.style.textAlign = 'right';
        const first = kid(p, 'r', 'rPr') || kid(p, 'endParaRPr'), fs = size(first), sp = pk('spcBef'), pct = +att(kid(sp, 'spcPct'), 'val', 0) / 100000, pts = +att(kid(sp, 'spcPts'), 'val', 0) / 100, lsp = +att(kid(pk('lnSpc'), 'spcPct'), 'val', 100000) / 100000;
        Object.assign(d.style, {fontSize: px(fs), lineHeight: 1.2 * lsp, marginTop: into.childElementCount ? px(pct * fs + pts * 96 / 72) : 0, minHeight: '1.2em'});
        const mar = +pa('marL', 0) / EMU, ind = +pa('indent', 0) / EMU, words = plain(p); d.style.paddingInlineStart = px(mar);
        const bu = pk('buNone', 'buChar', 'buAutoNum');
        if (words && bu && bu.localName !== 'buNone') { const b = document.createElement('span'); b.textContent = bu.localName === 'buChar' ? (/[\uf000-\uf0ff]|§|ü/.test(att(bu, 'char', '•')) ? '•' : att(bu, 'char', '•')) : ++auto + '.'; Object.assign(b.style, {display: 'inline-block', minWidth: px(Math.max(-ind, fs * .6)), marginInlineStart: px(Math.max(ind, -mar)), color: color(pk('buClr')) || rc(first)}); d.append(b); }
        else if (ind && words) d.style.textIndent = px(ind);
        for (const r of kids(p)) {
          if (r.localName === 'br') { d.append(document.createElement('br')); continue; }
          if (r.localName !== 'r' && r.localName !== 'fld') continue;
          const rp = kid(r, 'rPr'), s = document.createElement('span'); s.textContent = kid(r, 't')?.textContent || '';
          Object.assign(s.style, {color: rc(rp), fontSize: px(size(rp)), fontWeight: ra(rp, 'b', base.bold ? '1' : '0') === '1' ? 700 : 400, fontStyle: ra(rp, 'i') === '1' ? 'italic' : '', textDecoration: ra(rp, 'u', 'none') !== 'none' ? 'underline' : ''});
          const f = rf(rp); if (f) s.style.fontFamily = `"${f.replace(/["\\]/g, '')}", Calibri, Carlito, Arial, sans-serif`;
          if (ra(rp, 'cap') === 'all') s.style.textTransform = 'uppercase';
          d.append(s);
        }
        if (words) { said.push(words); if (collect) { d.dataset.p = points.length; points.push(words); } }
        into.append(d);
      }
      return said;
    }
  }
  function plain(p) { return kids(p).map(r => r.localName === 'br' ? ' ' : (r.localName === 'r' || r.localName === 'fld') ? kid(r, 't')?.textContent || '' : '').join('').trim(); }
  function svgOf(w, h, inner) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', `0 0 ${w || 1} ${h || 1}`); Object.assign(s.style, {position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}); s.innerHTML = inner; return s; }
  function custom(cg, w, h, bg, lc, lw) {
    const s = svgOf(w, h, '');
    for (const p of kids(kid(cg, 'pathLst'), 'path')) {
      const pw = +att(p, 'w', 0) || w * EMU, phh = +att(p, 'h', 0) || h * EMU, X = v => (+v / pw * w || 0).toFixed(2), Y = v => (+v / phh * h || 0).toFixed(2); let d = '';
      for (const c of kids(p)) { const pt = kids(c, 'pt').map(q => `${X(att(q, 'x'))} ${Y(att(q, 'y'))}`).join(' '); d += {moveTo: 'M', lnTo: 'L', cubicBezTo: 'C', quadBezTo: 'Q', close: 'Z'}[c.localName] ? {moveTo: 'M', lnTo: 'L', cubicBezTo: 'C', quadBezTo: 'Q', close: 'Z'}[c.localName] + pt : ''; }
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); e.setAttribute('fill', bg); if (lc) { e.setAttribute('stroke', lc); e.setAttribute('stroke-width', lw); } s.append(e);
    }
    return s;
  }
}
const lin = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, srgb = x => x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055;
function hsl([r, g, b]) { const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; return [(M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6, l > .5 ? d / (2 - M - m) : d / (M + m), l]; }
function unhsl([h, s, l]) { const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return s ? [f(h + 1 / 3), f(h), f(h - 1 / 3)] : [l, l, l]; }

async function readPdf(blob) {                // exact look of every page, plus its text
  const lib = window.pdfjsLib;
  if (!lib.GlobalWorkerOptions.workerSrc) { const src = new URL('pdf.worker.min.js', location.href).href; lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(src)})`], {type: 'text/javascript'})); }
  const pdf = await lib.getDocument({data: await blob.arrayBuffer(), isEvalSupported: false}).promise, slides = []; let W = 960, H = 540;
  if (pdf.numPages > 150) throw new Error('This PDF has more than 150 pages.');
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i), v1 = page.getViewport({scale: 1}), v = page.getViewport({scale: Math.min(3, 1600 / v1.width)}), c = document.createElement('canvas');
    if (i === 1) { W = 960; H = 960 * v1.height / v1.width; }
    c.width = v.width; c.height = v.height; await page.render({canvasContext: c.getContext('2d'), viewport: v}).promise;
    const lines = []; let y = null; for (const t of (await page.getTextContent()).items) { if (!t.str) continue; if (y === null || Math.abs(t.transform[5] - y) > 3) { lines.push({t: '', s: Math.abs(t.transform[3])}); y = t.transform[5]; } lines[lines.length - 1].t += t.str; }
    const big = lines.filter(l => l.t.trim()).sort((a, b) => b.s - a.s)[0], im = new Image();
    im.src = URL.createObjectURL(await new Promise(r => c.toBlob(r, 'image/jpeg', .9))); im.alt = ''; c.width = 0;
    const node = el('sl', {width: px(W), height: px(H), background: '#fff'}); Object.assign(im.style, {width: '100%', height: '100%', objectFit: 'contain'}); node.append(im);
    slides.push({node, title: big ? big.t.trim().slice(0, 90) : '', points: lines.map(l => l.t.trim()).filter(t => t && t !== big?.t.trim()), notes: '', missing: [], flat: true});
  }
  return {w: W, h: H, slides};
}
window.Deck = {readPptx, readPdf};
})();
