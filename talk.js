// Turns speech into stage commands (parse) and decides which slide he is talking about (Follower).
// No page code in here, so it can be tested on its own.
(function (root) {
'use strict';

const words = s => s.split(' ').filter(Boolean);
const clean = s => s.toLowerCase().replace(/\u0627\u064b|[\u064b-\u0652\u0640]/g, '').replace(/[’']/g, '').replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();

const COLORS = {red:'#e5383b', orange:'#ff8a1f', yellow:'#ffd23f', green:'#2fa84f', blue:'#2f7bf0', purple:'#8e4ec6', violet:'#8e4ec6', pink:'#ff7ab8',
  white:'#ffffff', black:'#111111', grey:'#8d8d8d', gray:'#8d8d8d', brown:'#8a5a34', gold:'#d9a520', golden:'#d9a520', silver:'#c4c8cc',
  turquoise:'#2ec4b6', teal:'#138a8a', cyan:'#27c7e8', navy:'#1c2f66', maroon:'#7a1f2b', beige:'#e8d9b8', lime:'#a4dd2a', magenta:'#d6249f'};
const SHAPES = {rectangle:'rect', box:'rect', square:'square', circle:'circle', oval:'oval', ellipse:'oval', triangle:'triangle', diamond:'diamond', star:'star',
  heart:'heart', hexagon:'hexagon', pentagon:'pentagon', line:'line', arrow:'arrow', 'right arrow':'arrow', 'left arrow':'arrow-left', 'up arrow':'arrow-up', 'down arrow':'arrow-down'};
const SIZES = {tiny:.4, little:.6, small:.6, big:1.5, large:1.5, huge:2.1, giant:2.1, enormous:2.1, massive:2.1};
const NUMS = {a:1, an:1, one:1, two:2, to:0, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12};
const DET = new Set(['a','an','the','my','our','your','some','another','this','that','these','those','his','her','their']);
const ORD = {first:1, second:2, third:3, fourth:4, fifth:5, sixth:6, seventh:7, eighth:8, ninth:9, tenth:10};
const num = w => /^\d+$/.test(w || '') ? +w : NUMS[w] || 0;

// Phrases that announce something to see. "strict" ones need "a", "the" or a number after them, because they are common in normal talk.
const SHOW = [['here is',1],['heres',1],['here are',1],['here comes',1],['show me',1],['show us',1],['show them',1],['show you',1],['show',1],['draw me',1],['draw',1],['display',1],
  ['give me',1],['give us',1],['bring up',1],['bring in',1],['put up',1],['insert',1],['make me',1],['make',1],['create',1],['add',1],['put',0],['place',0],['look at',0],
  ['picture',0],['imagine',0],['this is',0],['these are',0],['there is',0],['theres',0],['there are',0],['i have',0],['we have',0]]
  .map(([p, loose]) => ({p: p.split(' '), loose: !!loose})).sort((a, b) => b.p.length - a.p.length);

const at = (t, i, p) => p.every((w, k) => t[i + k] === w);
const singular = w => [w, w.replace(/ies$/, 'y'), w.replace(/ves$/, 'f'), w.replace(/(s|x|ch|sh|o)es$/, '$1'), w.replace(/s$/, '')];
const IRREG = {mice:'mouse', geese:'goose', men:'man', women:'woman', children:'child', teeth:'tooth', feet:'foot', leaves:'leaf', wolves:'wolf', knives:'knife', people:'people', babies:'baby'};

function lookup(dict, toks) {               // exact, then with a singular last word
  const s = toks.join(' ');
  if (dict.has(s)) return s;
  const head = toks.slice(0, -1), last = toks[toks.length - 1];
  for (const v of [IRREG[last], ...singular(last)]) { const k = v && [...head, v].join(' '); if (k && dict.has(k)) return k; }
  return null;
}

function place(t, i) {                      // "on the left", "in the top right corner", "to the middle"
  let j = i;
  while (['on','in','at','to','over','near','up','down','into'].includes(t[j]) && j - i < 2) j++;
  const hadPrep = j > i;
  if (t[j] === 'the') j++;
  let v = null, h = null, n = 0;
  for (; n < 3; n++, j++) {
    const w = t[j];
    if (w === 'top' || w === 'upper') v = 'top'; else if (w === 'bottom' || w === 'lower') v = 'bottom';
    else if (w === 'left') h = 'left'; else if (w === 'right') h = 'right';
    else if (w === 'middle' || w === 'center' || w === 'centre') { if (!h) h = 'center'; else v = v || 'middle'; }
    else break;
  }
  if (!n || (!hadPrep && n < 1)) return null;
  if (['corner','side','hand'].includes(t[j])) j++;
  if (t[j] === 'side') j++;
  if (t[j] === 'of' && t[j + 1] === 'the' && ['screen','stage','slide','page'].includes(t[j + 2])) j += 3;
  return {pos: {x: h === 'left' ? 20 : h === 'right' ? 80 : 50, y: v === 'top' ? 24 : v === 'bottom' ? 76 : 50}, end: j};
}

function thing(t, i, dict, loose) {         // [number|a] [size|colour|other]* noun [place]
  let j = i, count = 1, ok = loose, color = null, size = 1, other = 0;
  if (DET.has(t[j]) && t[j] !== 'a' && t[j] !== 'an') { ok = true; j++; }
  if (num(t[j]) && !lookup(dict, [t[j]])) { count = Math.min(12, num(t[j])); ok = true; j++; }
  if (!ok) return null;
  if (['picture','image','photo','drawing'].includes(t[j]) && t[j + 1] === 'of') { j += 2; if (DET.has(t[j])) j++; }
  for (let steps = 0; steps < 5 && j < t.length; steps++) {
    for (let len = Math.min(5, t.length - j); len > 0; len--) {
      const part = t.slice(j, j + len), shape = lookup(SHAPE_KEYS, part);
      // "orange circle": the colour describes the next word. "an orange": it is the thing itself.
      if (len === 1 && COLORS[part[0]] && t[j + 1] && (lookup(SHAPE_KEYS, [t[j + 1]]) || lookup(dict, [t[j + 1]]))) break;
      const pic = dict.size && lookup(dict, part);
      if (!shape && !pic) continue;
      let end = j + len, p = place(t, end);
      const cmd = {op: 'add', count, size, noun: shape && (color || !pic || shape !== 'star') ? shape : pic};
      if (shape && cmd.noun === shape) { cmd.shape = SHAPES[shape]; cmd.color = color; } else cmd.picture = pic;
      if (p) { cmd.pos = p.pos; end = p.end; }
      return {cmd, end};
    }
    const w = t[j];
    if (COLORS[w]) color = w; else if (SIZES[w]) size = SIZES[w];
    else if (w === 'very' || w === 'really' || w === 'light' || w === 'dark' || w === 'bright') { /* skip */ }
    else if (++other > 1 || STOP.has(w)) return null;
    j++;
  }
  return null;
}
const SHAPE_KEYS = new Set(Object.keys(SHAPES));

const REMOVE = [['remove'],['delete'],['take','away'],['get','rid','of'],['hide'],['erase']];

// Returns the commands in one stretch of speech, in order. open=true means the last one ended at the last word, so more may follow.
function parseEn(text, dict) {
  const t = words(clean(text)), out = [];
  let i = 0;
  const push = (cmd, end) => { cmd.open = end >= t.length; out.push(cmd); i = end; };
  while (i < t.length) {
    const w = t[i], w2 = t[i + 1], w3 = t[i + 2];
    if (w === 'undo') { push({op: 'undo'}, w2 === 'that' ? i + 2 : i + 1); continue; }
    if ((w === 'clear' || w === 'empty' || w === 'wipe') && (['everything','screen','stage','all','slide'].includes(w2) || (w2 === 'the' && ['screen','stage','slide'].includes(w3)))) { push({op: 'clear'}, w2 === 'the' ? i + 3 : i + 2); continue; }
    if ((w === 'hide' || w === 'show') && (w2 === 'words' || (w2 === 'the' && w3 === 'words'))) { push({op: 'words', on: w === 'show'}, w2 === 'the' ? i + 3 : i + 2); continue; }
    // slides
    const asked = ['go','back','to','show','open'].includes(t[i - 1] === 'the' ? t[i - 2] : t[i - 1]);
    if ((w === 'next' || w === 'previous' || (asked && (w === 'last' || w === 'first'))) && w2 === 'slide') { push({op: 'slide', to: w}, i + 2); continue; }
    if (w === 'go' && w2 === 'back' && (at(t, i + 2, ['one','slide']) || at(t, i + 2, ['a','slide']))) { push({op: 'slide', to: 'previous'}, i + 4); continue; }
    if (w === 'slide' && (w2 === 'number' ? num(w3) : num(w2)) && w2 !== 'a' && w2 !== 'an') { const n = w2 === 'number'; push({op: 'slide', to: num(n ? w3 : w2)}, i + (n ? 3 : 2)); continue; }
    if (ORD[w] && w2 === 'slide' && (t[i - 1] === 'the') && ['to','show','see'].includes(t[i - 2])) { push({op: 'slide', to: ORD[w]}, i + 2); continue; }
    if (((w === 'slide') && (w2 === 'about' || w2 === 'on')) && ['show','to','open','see'].includes(t[i - 2])) {
      const rest = t.slice(i + 2, i + 7); if (rest.length) { push({op: 'find', words: rest}, i + 2 + rest.length); continue; }
    }
    // change what is there
    const it = {it:1, that:1, them:1, this:1};
    if ((w === 'make' || w === 'turn') && w2) {
      let j = i + 1, target = null;
      if (it[t[j]]) { j++; target = 'last'; }
      else if (t[j] === 'the') { if (['background','stage','screen'].includes(t[j + 1])) { target = 'bg'; j += 2; } else for (let len = 3; len > 0 && !target; len--) { const p = t.slice(j + 1, j + 1 + len), k = p.length === len && (lookup(SHAPE_KEYS, p) || lookup(dict, p)); if (k) { target = k; j += 1 + len; } } }
      if (target) {
        if (t[j] === 'to' || t[j] === 'much' || t[j] === 'a') j++;
        const c = t[j], s = c === 'bit' ? t[++j] : c;
        if (COLORS[s]) { push({op: target === 'bg' ? 'bg' : 'style', target, color: s}, j + 1); continue; }
        if (target !== 'bg' && (s === 'bigger' || s === 'larger' || s === 'smaller')) { push({op: 'style', target, scale: s === 'smaller' ? .7 : 1.4}, j + 1); continue; }
        if (target !== 'bg' && SIZES[s]) { push({op: 'style', target, size: SIZES[s]}, j + 1); continue; }
      }
    }
    if (w === 'move' || (w === 'put' && it[w2])) {
      let j = i + 1, target = 'last';
      if (it[t[j]]) j++;
      else if (t[j] === 'the') for (let len = 3, found = 0; len > 0 && !found; len--) { const p = t.slice(j + 1, j + 1 + len), k = p.length === len && (lookup(SHAPE_KEYS, p) || lookup(dict, p)); if (k) { target = k; j += 1 + len; found = 1; } }
      const p = j > i + 1 && place(t, j);
      if (p) { push({op: 'move', target, pos: p.pos}, p.end); continue; }
    }
    const rm = REMOVE.find(r => at(t, i, r));
    if (rm) {
      let j = i + rm.length;
      if (it[t[j]]) { push({op: 'remove', target: 'last'}, j + 1); continue; }
      if (DET.has(t[j])) j++;
      let hit = null;
      for (let len = 4; len > 0 && !hit; len--) { const p = t.slice(j, j + len), k = p.length === len && (lookup(SHAPE_KEYS, p) || lookup(dict, p)); if (k) hit = {k, end: j + len}; }
      if (hit) { push({op: 'remove', target: hit.k}, hit.end); continue; }
    }
    // show something
    const s = SHOW.find(x => at(t, i, x.p));
    if (s) {
      const r = thing(t, i + s.p.length, dict, s.loose);
      if (r) {
        push(r.cmd, r.end);
        // "an apple and a banana"
        while (t[i] === 'and' || t[i] === 'with') { const more = thing(t, i + 1, dict, false); if (!more) break; out[out.length - 1].open = false; push(more.cmd, more.end); }
        continue;
      }
    }
    i++;
  }
  return out;
}

// ---------- Arabic ----------
// Spelling differences are folded away, so أبيض and ابيض, or تفاحة and تفاحه, are the same word.
const fold = s => s.replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const foldName = s => fold(clean(s));
const set = s => new Set(s.split(' ').map(fold));
const table = o => { const m = new Map(); for (const k in o) for (const w of o[k].split(' ')) m.set(fold(w), k); return m; };
const bare = w => w.length > 3 ? w.replace(/^ال/, '') : w;
const lose = (m, w) => m.has(w) ? w : w.length > 3 && w.endsWith('ا') && m.has(w.slice(0, -1)) ? w.slice(0, -1) : w;   // مستطيلا
const AR_COLOR = table({red:'أحمر حمراء حمرا', orange:'برتقالي برتقالية', yellow:'أصفر صفراء صفرا', green:'أخضر خضراء خضرا', blue:'أزرق زرقاء زرقا', purple:'بنفسجي بنفسجية', pink:'وردي وردية زهري زهرية', white:'أبيض بيضاء بيضا', black:'أسود سوداء سودا', gray:'رمادي رمادية رصاصي رصاصية', brown:'بني بنية', gold:'ذهبي ذهبية', silver:'فضي فضية', turquoise:'تركواز فيروزي', navy:'كحلي كحلية', maroon:'عنابي عنابية', beige:'بيج'});
const AR_SHAPE = table({rect:'مستطيل مستطيلات', square:'مربع مربعات', circle:'دائرة دوائر دايرة', oval:'بيضاوي', triangle:'مثلث مثلثات', diamond:'معين', star:'نجمة نجوم نجمات', heart:'قلب قلوب', hexagon:'سداسي', pentagon:'خماسي', line:'خط خطوط', arrow:'سهم أسهم'});
const AR_SIZE = table({'1.5':'كبير كبيرة كبار', '2.1':'ضخم ضخمة عملاق عملاقة', '0.6':'صغير صغيرة صغار', '0.4':'صغنون'});
const AR_NUM = table({1:'واحد واحدة', 2:'اثنين اثنان ثنتين اثنتان اثنتين', 3:'ثلاث ثلاثة', 4:'أربع أربعة', 5:'خمس خمسة', 6:'ست ستة', 7:'سبع سبعة', 8:'ثمان ثماني ثمانية', 9:'تسع تسعة', 10:'عشر عشرة'});
const AR_ORD = table({first:'أولى أول', 2:'ثانية ثاني', 3:'ثالثة ثالث', 4:'رابعة رابع', 5:'خامسة خامس', 6:'سادسة سادس', 7:'سابعة سابع', 8:'ثامنة ثامن', 9:'تاسعة تاسع', 10:'عاشرة عاشر', next:'تالية تالي قادمة جاية', previous:'سابقة سابق قبلها', last:'أخيرة أخير'});
const AR_DRAW = set('ارسم ارسمي ارسموا ارسملي اعرض اعرضي أظهر أظهري ضع ضعي حط حطي سو سوي اعمل اعملي اصنع أضف أضيفي ضيف ضيفي عطني أعطني عطنا أعطنا طلع طلعي هات جيب شوف شوفوا انظروا انظر إليكم أريكم أوريكم وريني ورنا صورة حطوا طلعوا ضعوا أضيفوا اعرضوا وروني وروهم ورهم راوهم بوريكم أوريكم براويكم طالع طالعوا طالعي');
const AR_LETS = set('خل خلنا خلونا خلني تعالوا');      // خلونا نشوف الأسد
const AR_THIS = set('هذا هذه هذي هاذي هاذا هاي هنا هناك عندي عندنا لدي لدينا معي');   // needs a noun without "ال": هذه تفاحة, not هذا الكتاب
const AR_FILL = set('لي لنا لكم الآن على شكل كلمة لون لونه لونها باللون بلون اللون جدا شوي صورة رسمة');
const AR_SLIDE = set('شريحة الشريحة سلايد السلايد صفحة الصفحة للشريحة');
const AR_GO = set('اذهب اذهبي روح روحي ارجع ارجعي انتقل انتقلي افتح افتحي اعرض اعرضي إلى على وريني');
const AR_ALL = set('الشاشة شاشة الكل كل الجميع اللوحة السبورة');
const AR_ERASE = /^(?:امسح|امسحي|مسح|احذف|احذفي|شيل|شيلي|ازل|ازيلي|نظف|نظفي|اخف|اخفي)(ها|ه|هم)?$/;
const AR_MOVE = /^(?:حرك|حركي|انقل|انقلي|ود|ودي)(ها|ه|هم)?$/, AR_SET = /^(?:اجعل|اجعلي|خل|خلي|سو|سوي|حول|حولي|غير|غيري|حط|حطي|لون|لوني)(ها|ه|هم)?$/, AR_SCALE = /^(كبر|كبري|صغر|صغري)(ها|ه|هم)?$/;
const AR_BG = set('الخلفية خلفية الشاشة');

function parseAr(text, dict) {
  const t = words(fold(clean(text))), out = [];
  const push = (cmd, end) => { cmd.open = end >= t.length; out.push(cmd); i = end; };
  // A name of up to four words; a leading "ال" on any word may be dropped. dual: تفاحتين
  const named = (j, definite) => {
    for (let len = Math.min(4, t.length - j); len > 0; len--) {
      const p = t.slice(j, j + len), b = p.map(bare).map(w => lose(AR_SHAPE, lose(dict, w)));
      if (definite === false && p[0] !== b[0] && !dict.has(p.join(' '))) return null;
      for (const c of [p, b]) {
        const s = c.join(' '), shape = len === 1 && AR_SHAPE.get(s);
        if (shape) return {shape, end: j + len};
        if (dict.has(s)) return {picture: dict.get(s), end: j + len};
      }
      if (len === 1 && /..ين$|..ات$/.test(b[0])) for (const v of [b[0].replace(/تين$/, 'ه'), b[0].replace(/ين$/, ''), b[0].replace(/ات$/, 'ه'), b[0].replace(/ات$/, '')]) {
        if (v === b[0]) continue; const two = /ين$/.test(b[0]) ? 2 : 1;
        if (AR_SHAPE.has(v)) return {shape: AR_SHAPE.get(v), end: j + 1, two}; if (dict.has(v)) return {picture: dict.get(v), end: j + 1, two};
      }
    }
    return null;
  };
  const spot = j => {                       // على اليمين، في الوسط، فوق يسار
    let x = null, y = null, n = 0, k = j;
    if (['علي','في','الي','عند','ب','من','ع'].includes(t[k])) k++;
    if (['جهه','الجهه','ناحيه','زاويه','الزاويه'].includes(t[k])) k++;
    for (; n < 3 && k < t.length; k++, n++) {
      const w = t[k].replace(/^(عال|بال|وال)/, 'ال').replace(/^لل/, 'ال').replace(/^ال/, '').replace(/^ل(?=(يمين|يسار|وسط|فوق|تحت)$)/, '');
      if (/^(يمين|يمني)$/.test(w)) x = 80; else if (/^(يسار|يسري|شمال)$/.test(w)) x = 20; else if (/^(وسط|منتصف|نص|نصف)$/.test(w)) { if (x == null) x = 50; }
      else if (/^(فوق|اعلي|علويه)$/.test(w)) y = 24; else if (/^(تحت|اسفل|سفليه)$/.test(w)) y = 76; else break;
    }
    if (!n) return null;
    if (['الشاشه','الشريحه','اللوحه','الصفحه'].includes(t[k])) k++;
    return {pos: {x: x == null ? 50 : x, y: y == null ? 50 : y}, end: k};
  };
  const num = w => /^\d+$/.test(w || '') ? +w : +AR_NUM.get(bare(w || '')) || 0;
  const thing = (j, definite) => {
    const mine = k => { const n = AR_FILL.has(t[k]) && named(k); return n && /^my:/.test(n.picture) && n; };   // his own picture may be called "صورة الفريق"
    let count = 0; while (AR_FILL.has(t[j]) && !mine(j)) j++;
    if (num(t[j])) count = Math.min(12, num(t[j++]));
    const n = named(j, definite); if (!n) return null;
    let color = null, size = 1, pos, end = n.end;
    for (let k = end, skipped = 0; k < t.length && skipped < 2;) {
      const p = spot(k), w = lose(AR_SIZE, lose(AR_COLOR, bare(t[k])));
      if (p) { pos = p.pos; k = end = p.end; continue; }
      if (AR_COLOR.has(w)) color = AR_COLOR.get(w); else if (AR_SIZE.has(w)) size = +AR_SIZE.get(w);
      else if (!count && num(w)) count = num(w); else if (AR_FILL.has(t[k])) { k++; skipped++; continue; } else break;
      end = ++k;
    }
    const cmd = {op: 'add', count: count || n.two || 1, size};
    // A yellow star is a picture; a star in a given colour is a shape.
    if (n.shape === 'star' && !color && dict.has('star')) cmd.picture = dict.get('star'); else if (n.shape) { cmd.shape = n.shape; cmd.color = color; } else { cmd.picture = n.picture; if (color) cmd.color = color; }
    if (pos) cmd.pos = pos;
    return {cmd, end};
  };
  const target = j => { const n = named(j); return n && {target: n.shape || n.picture, end: n.end}; };
  const look = j => { while (['الي','باللون','بلون','اللون','لون','لونها','لونه'].includes(t[j])) j++; const w = bare(t[j] || ''); return AR_COLOR.has(w) ? {color: AR_COLOR.get(w), end: j + 1} : w === 'اكبر' ? {scale: 1.4, end: j + 1} : w === 'اصغر' ? {scale: .7, end: j + 1} : AR_SIZE.has(w) ? {size: +AR_SIZE.get(w), end: j + 1} : null; };
  let i = 0;
  while (i < t.length) {
    let w = t[i], m; const next = t[i + 1];
    if (['تراجع','تراجعي','الغ','الغي'].includes(w)) { push({op: 'undo'}, i + 1); continue; }
    if (AR_SLIDE.has(w)) {
      if (['اللي', 'الي', 'التي'].includes(next) && /^(بعد|قبل)(ها|ه)?$/.test(t[i + 2] || '')) { push({op: 'slide', to: t[i + 2][0] === 'ب' ? 'next' : 'previous'}, i + 3); continue; }
      const j = ['رقم','ال'].includes(next) ? i + 2 : i + 1, o = AR_ORD.get(bare(t[j] || '')), n = num(t[j]), asked = AR_GO.has(t[i - 1]) || w.startsWith('لل');
      if (o === 'next' || o === 'previous') { push({op: 'slide', to: o}, j + 1); continue; }
      if (o && asked) { push({op: 'slide', to: o === 'first' || o === 'last' ? o : +o}, j + 1); continue; }
      if (n && (asked || next === 'رقم')) { push({op: 'slide', to: n}, j + 1); continue; }
      if (asked && ['عن','حول'].includes(next) && t[i + 2]) { const r = t.slice(i + 2, i + 7); push({op: 'find', words: r}, i + 2 + r.length); continue; }
    }
    if (['اخف','اخفي','وقف','سكر','طف','طفي','شيل','اظهر','اظهري','رجع','رجعوا','شغل','طلع'].includes(w) && ['الكلمات','الكلام','النص','الكتابه'].includes(next)) { push({op: 'words', on: /^(اظ|رج|شغ|طلع)/.test(w)}, i + 2); continue; }
    if ((m = AR_ERASE.exec(w))) {
      if (m[1]) { push({op: 'remove', target: 'last'}, i + 1); continue; }
      if (AR_ALL.has(next)) { push({op: 'clear'}, next === 'كل' && t[i + 2] ? i + 3 : i + 2); continue; }
      if (['الصوره', 'هالصوره', 'الرسمه', 'الشكل'].includes(next)) { push({op: 'remove', target: 'last'}, i + 2); continue; }
      if (next === 'الصور') { push({op: 'clear'}, i + 2); continue; }
      const g = target(i + 1); if (g) { push({op: 'remove', target: g.target}, g.end); continue; }
    }
    if ((m = AR_SCALE.exec(w))) {
      const scale = w[0] === 'ك' ? 1.4 : .7, g = m[2] ? {target: 'last', end: i + 1} : target(i + 1);
      if (g) { push({op: 'style', target: g.target, scale}, g.end); continue; }
    }
    if ((m = AR_MOVE.exec(w))) {
      const g = m[1] ? {target: 'last', end: i + 1} : target(i + 1), p = g && spot(g.end);
      if (p) { push({op: 'move', target: g.target, pos: p.pos}, p.end); continue; }
    }
    if ((m = AR_SET.exec(w))) {
      if (!m[1] && AR_BG.has(next)) { const l = look(i + 2); if (l && l.color) { push({op: 'bg', target: 'bg', color: l.color}, l.end); continue; } }
      const g = m[1] ? {target: 'last', end: i + 1} : /^ال/.test(next || '') ? target(i + 1) : null;
      if (g) {
        const l = look(g.end); if (l) { const {end, ...c} = l; push({op: 'style', target: g.target, ...c}, end); continue; }
        const p = spot(g.end); if (p) { push({op: 'move', target: g.target, pos: p.pos}, p.end); continue; }
      }
    }
    if (/^هال../.test(next || '') && AR_DRAW.has(w)) { const keep = t[i + 1]; t[i + 1] = keep.slice(1); if (!named(i + 1)) t[i + 1] = keep; }   // شوفوا هالأسد
    const r = AR_DRAW.has(w) || (w === 'نشوف' && AR_LETS.has(t[i - 1])) ? thing(i + 1) : AR_THIS.has(w) ? thing(['هو','هي'].includes(next) ? i + 2 : i + 1, false) : null;
    if (r) {
      push(r.cmd, r.end);
      // تفاحة وموزة
      while (t[i] && t[i][0] === 'و' && t[i].length > 2 && !dict.has(t[i])) { const keep = t[i]; t[i] = keep.slice(1); const more = thing(i, false); if (!more) { t[i] = keep; break; } out[out.length - 1].open = false; push(more.cmd, more.end); }
      continue;
    }
    i++;
  }
  return out;
}

// ---------- words that signal importance ----------
const IMPORTANT = {
  ar: 'الأساس، أساسي، مهم، الأهم، أهمية، ضروري، ضرورة، جوهر، جوهري، رئيسي، محوري، حاسم، القاعدة، الخلاصة، الزبدة، الهدف، أهداف، انتبه، انتبهوا، ركز، ركزوا، تذكر، تذكروا، لا تنسوا، لا تنسى',
  en: 'important, importance, essential, crucial, critical, vital, key, main, fundamental, foundation, basis, core, necessary, priority, significant, remember, focus, pay attention, the goal'
};
// Every shape a spoken word may hide: والأساسية > اساس
function shapes(w) {
  w = fold(w); if (!/[\u0600-\u06ff]/.test(w)) return new Set([w, stem(w)]);
  const out = new Set([w]);
  for (const p of [/^[وف]/, /^(ال|لل|بال|كال|[بلك])/]) for (const x of [...out]) { const y = x.replace(p, ''); if (y.length >= 3) out.add(y); }
  for (let k = 0; k < 2; k++) for (const x of [...out]) for (const e of [/(ات|ين|ون|ها|هم|نا|وا|ته|يه)$/, /[هيا]$/]) { const y = x.replace(e, ''); if (y.length >= 3) out.add(y); }
  return out;
}
// lists: strings with commas between words or phrases. Returns a function: [spoken words] > [true where bold]
function marker(...lists) {
  const items = lists.join(',').split(/[,;\n،؛]/).map(x => words(foldName(x)).map(w => /[\u0600-\u06ff]/.test(w) ? bare(w) : stem(w))).filter(x => x.length);
  return spoken => {
    const s = spoken.map(w => shapes(clean(w))), hit = spoken.map(() => false);
    for (const it of items) for (let i = 0; i + it.length <= s.length; i++) if (it.every((w, k) => s[i + k].has(w))) it.forEach((_, k) => { hit[i + k] = true; });
    return hit;
  };
}

// dict: Map from every spoken name to the picture's own name. Both languages give the same commands.
function parse(text, dict) {
  dict = dict || new Map();
  if (/[\u0600-\u06ff]/.test(text)) return parseAr(text, dict);
  const out = parseEn(text, dict), own = n => SHAPES[n] || dict.get(n) || n;
  for (const c of out) { if (c.picture) c.picture = dict.get(c.picture); if (c.target) c.target = own(c.target); delete c.noun; }
  return out;
}
function dictionary(pictures) {             // [[english|names, svg, arabic|names]]
  const d = new Map();
  for (const [en, , ar] of pictures) { const id = en.split('|')[0]; for (const n of en.split('|')) if (!d.has(n)) d.set(n, id); for (const n of (ar || '').split('|')) { const f = foldName(n); if (f && !d.has(f)) d.set(f, id); } }
  return d;
}

// ---------- following a prepared talk ----------
const STOP = new Set(('a an the and or but if then so of to in on at by for from with without about into over under is are was were be been being am do does did have has had having i me my we us our you your he him his she her it its they them their this that these those there here what which who whom how why when where will would can could should may might must not no yes all any some more most much many very just also than too as up down out off again now okay ok well like really lets let going go get got want need say said see look know think thing things one two three first next last slide slides make show because these each other same such only own ' +
  'في من على الى إلى عن مع هذا هذه ذلك التي الذي ان أن إن كان كانت هو هي هم نحن انا أنا ما لا لم لن قد و او أو ثم كل بعض لماذا ماذا كيف متى اين هل الان اليوم نبدأ سوف سنتحدث الى جدا ايضا لكن اذا حيث عند كما بين لان شو ليش وش شنو هاي هذي يعني طيب مع لقد فقط').split(' ').map(fold));

function stem(w) {
  if (/[\u0600-\u06ff]/.test(w)) {
    const b = fold(w).replace(/^(وال|بال|كال|فال|ولل|ال|لل)(?=.{3})/, '');
    return b.length > 4 ? b.replace(/(ات|ون|ين|ها|هم|يه|ه|ي)$/, '') : b.replace(/ه$/, '');
  }
  if (w.length < 4) return w;
  return w.replace(/(ies)$/, 'y').replace(/(sses)$/, 'ss').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, m => w.length > 5 ? '' : m).replace(/(.)\1$/, '$1').replace(/e$/, '');
}
const keys = s => words(clean(s)).filter(w => !STOP.has(fold(w)) && (w.length > 1 || /\d/.test(w))).map(stem);

// slides: [{title, points:[text], notes, cues}]
class Follower {
  constructor(slides) {
    this.slides = slides.map(s => {
      const m = new Map(), add = (txt, w) => { for (const k of new Set(keys(txt || ''))) m.set(k, Math.max(m.get(k) || 0, w)); };
      add(s.notes, 1); (s.points || []).forEach(p => add(p, 1.5)); add(s.title, 2.5); add(s.cues, 3.5);
      return {m, title: [...new Set(keys(s.title || ''))], points: (s.points || []).map(p => new Set(keys(p))), phrases: String(s.cues || '').split(/[,;\n،]/).map(p => keys(p).join(' ')).filter(p => p.includes(' '))};
    });
    const df = new Map();
    for (const s of this.slides) for (const k of s.m.keys()) df.set(k, (df.get(k) || 0) + 1);
    const n = this.slides.length;
    this.idf = k => Math.log(1 + n / (df.get(k) || n * 9)) / Math.log(1 + n);
    this.reset();
  }
  reset() { this.heard = []; this.moved = 0; }
  // Returns {slide} to move, or null. committed = finished words, live = words still being recognised.
  hear(live, current, mode, now) {
    const recent = [...this.heard.filter(h => now - h.t < 25000).map(h => h.k), ...keys(live)].slice(-26);
    if (mode === 'off' || now - this.moved < 2500) return null;
    const uniq = new Set(recent), fresh = new Set(recent.slice(-9)), text = ' ' + recent.join(' ') + ' ';
    const score = this.slides.map((s, i) => {
      let v = 0, hits = 0;
      for (const k of uniq) { const w = s.m.get(k); if (w) { v += w * this.idf(k) * (fresh.has(k) ? 1 : .5); hits++; } }
      const named = s.title.filter(k => fresh.has(k)).length;      // he has just said the title
      const said = named >= 2 && named >= s.title.length * .6; if (said) { v += 4; hits++; }
      const phrase = s.phrases.some(p => text.includes(' ' + p + ' '));
      if (phrase) { v += 5; hits += 2; }
      return {i, v: v * (i === current ? 1.1 : i === current + 1 ? 1.25 : .85), hits, said: said || phrase};
    });
    const cur = score[current] || {v: 0};
    const pool = score.filter(s => s.i !== current && (mode !== 'next' || s.i === current + 1)).sort((a, b) => b.v - a.v);
    const best = pool[0]; if (!best) return null;
    const near = best.i === current + 1;
    const rival = pool[1] && !near ? pool[1].v : 0;
    if (best.hits >= (near ? 2 : 3) && best.v >= (near ? 3 : 5) && ((best.said && !cur.said) || best.v > cur.v * 1.35 + .4) && best.v > rival * 1.25) { this.jumped(now); return {slide: best.i}; }
    return null;
  }
  commit(text, now) { for (const k of keys(text)) this.heard.push({k, t: now}); if (this.heard.length > 60) this.heard.splice(0, this.heard.length - 60); }
  jumped(now) { this.moved = now; this.heard = []; }
  // Which point on this slide is he on? -1 if unclear.
  point(slide, text) {
    const said = new Set(keys(text).slice(-9)), s = this.slides[slide]; if (!s) return -1;
    let best = -1, top = 0;
    s.points.forEach((p, i) => { let n = 0; for (const k of p) if (said.has(k)) n++; const v = n ? n + n / p.size : 0; if (n >= Math.min(2, p.size) && v >= top) { top = v; best = i; } });
    return best;
  }
  find(ws) {
    const k = keys(ws.join(' ')); let best = -1, top = 0;
    this.slides.forEach((s, i) => { const v = k.reduce((a, x) => a + (s.m.get(x) || 0) * this.idf(x), 0); if (v > top) { top = v; best = i; } });
    return best;
  }
}

function distinctive(slides) {              // readable cue words per slide
  const df = new Map(), per = slides.map(s => {
    const m = new Map();
    const eat = (txt, w) => words(clean(txt || '')).forEach(x => { if (STOP.has(fold(x)) || x.length < 3 || /^\d+$/.test(x)) return; const k = stem(x), e = m.get(k) || {word: x, v: 0}; e.v += w; m.set(k, e); });
    eat(s.title, 3); (s.points || []).forEach(p => eat(p, 1.2)); eat(s.notes, .8);
    for (const k of m.keys()) df.set(k, (df.get(k) || 0) + 1);
    return m;
  });
  return per.map(m => [...m].map(([k, e]) => [e.word, e.v / df.get(k)]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]).join(', '));
}

// ---------- moments: phrases that turn what he says next into something big ----------
// moments(text) > [{type, from, to, body, ...}] in order. from/to count words, so the caller knows which words were used.
// Patterns are written plainly and folded like the speech is, so spelling differences and Gulf forms match.
const re = p => new RegExp('(?:^| )(?:[وف] ?)?(?:' + fold(p) + ')(?= |$)', 'g');
const SAID = '(?:قلته|قلت|قلتها|قلناه|قلنا|أقوله|أقول|بقوله|بقول|راح أقوله|سأقوله|ذكرته)', THISONE = '(?:هالشي|هالشيء|هذا الشي|هذا الشيء|هالكلام|هذا الكلام|هالنقطة|هذي النقطة|هذه النقطة|هالجملة|هذي الجملة|هذه الجملة|هذي|هذه)';
const CUES = [
  ['point', re(`(?:ركز|ركزي|ركزوا|ركزو|انتبه|انتبهي|انتبهوا|انتبهو|خلوا بالكم|خلو بالكم|ديروا بالكم|ديرو بالكم|اسمعوا|اسمعو|تركزون|تنتبهون)(?: معي| معاي| زين)*(?: على| ل| من| في)? (?:(?:اللي|الي|لي|ما|الذي) ${SAID}|للي ${SAID}|${THISONE})`)],
  ['point', re('(?:(?:خلني|خليني|خلوني|دعوني|دعني|راح|سوف) )?(?:أعيد|أعيدها|أكرر|أكررها|نعيد|نكرر|بعيد|بعيدها|بكرر|بكررها)(?: وأكرر| وأكررها| وبكرر| ونكرر| لكم| عليكم| مرة ثانية| مرة أخرى| مرة ثالثة| وأقول| الكلام| كلامي)*')],
  ['point', re('أقولها(?: لكم)?(?: مرة ثانية| مرة أخرى| وأكررها)+|أقول(?: لكم)?(?: مرة ثانية| مرة أخرى)')],
  ['point', re('(?:مثل ما|زي ما|كما|مثلما|شلون ما|على ما) (?:قلت|قلنا|ذكرت|ذكرنا)(?: لكم| قبل| قبل شوي| سابقا| من قبل)*')],
  ['point', re(`(?:حطوها|خلوها|حطوا|حطو|خلوا|خلو)(?: ${THISONE})? (?:في |ب)?(?:بالكم|راسكم|رأسكم)|(?:احفظوا|احفظو|اكتبوا|اكتبو|سجلوا|سجلو|لا تنسوا|لا تنسون)(?: عندكم)? ${THISONE}`)],
  ['point', re('(?:focus on|listen to|remember) what (?:i|im)(?: just)? (?:said|saying|am saying)|(?:let me|i will|ill|i) (?:repeat|say it again|say that again)(?: that| this| it)?|as i said(?: before| earlier)?|(?:remember|note|listen to) this|write this down')],
  ['point', re('الزبدة(?: هي| إن| أن)?|(?:الخلاصة|خلاصة الكلام|المختصر)(?: هي| هو| إن| أن)|(?:يعني )?بالمختصر')],
  ['title', re('عنوان (?:درسنا|محاضرتنا|حديثنا|الدرس|المحاضرة|اليوم)(?: اليوم)?(?: هو)?|(?:موضوعنا|موضوع|درسنا|حديثنا)(?: اليوم)(?: هو| عن)?|(?:todays|our) (?:topic|title)(?: today)? is|the title is')],
  ['question', re('(?:عندي|عندنا)(?: لكم)? سؤال(?: لكم)?|السؤال هو|سؤالي(?: لكم)?(?: هو)?|سؤال اليوم(?: هو)?|(?:أسألكم|بسألكم|أسألكم أنا)(?: سؤال)?|سؤال لكم|(?:my|the) question is|i have a question(?: for you)?|heres a question|here is a question')],
  ['quote', re('اقتباس|أقتبس|(?:قال|يقول) (?:الشاعر|المثل|الحكيم)|المثل يقول|الحكمة تقول|as the saying goes|quote')],
  ['compare', re('(?:قارن|قارنوا|قارنو|نقارن|مقارنة|الفرق|فرق) (?:ما )?بين|(?:compare|comparing)|the difference between')],
  ['summary', re('(?:اعرض|اعرضوا|أظهر|عطنا|أعطنا|عطني|شوفوا) (?:لنا )?(?:ال)?(?:ملخص|خلاصة)|(?:خلنا|خلونا|دعونا|تعالوا) نلخص|نلخص(?: الكلام| الدرس| ما سبق)|(?:show|heres|here is)(?: us| me)? (?:the|a) summary|lets recap|lets sum up|to sum up')],
  ['party', re('(?:ألف )?مبروك|عفية عليكم|كفو عليكم|صفقوا|صفقو|تصفيق حار|congratulations|(?:big )?round of applause')],
  ['picturesOff', re('(?:وقف|أوقف|وقفوا|سكر|طفي|طفئ|بطل|وقفي|بدون|بلا|لا تطلع|لا تعرض) (?:ال)?صور|(?:pictures|images|photos) off|(?:stop|no|turn off)(?: the)? (?:pictures|images|photos)')],
  ['picturesOn', re('(?:شغل|شغلوا|رجع|رجعوا|افتح|فعل) (?:ال)?صور|(?:pictures|images|photos) on|(?:start|turn on)(?: the)? (?:pictures|images|photos)')]
];
const ORDERS = [
  ['أولا|أول شي|أول شيء|النقطة الأولى', 'firstly|first of all|first point|point one|number one'], ['ثانيا|ثاني شي|ثاني شيء|النقطة الثانية', 'secondly|second point|point two|number two'],
  ['ثالثا|ثالث شي|ثالث شيء|النقطة الثالثة', 'thirdly|third point|point three|number three'], ['رابعا|رابع شي|رابع شيء|النقطة الرابعة', 'fourthly|fourth point|point four|number four'],
  ['خامسا|خامس شي|خامس شيء|النقطة الخامسة', 'fifthly|fifth point|point five|number five'], ['سادسا|سادس شي|سادس شيء|النقطة السادسة', 'sixth point|point six|number six'], ['سابعا|سابع شي|سابع شيء|النقطة السابعة', 'seventh point|point seven|number seven']
].map(x => re(x.join('|')));
const LAST = re('أخيرا|وأخيرا|وآخر شي|وآخر شيء|finally|lastly');
const TENS = {عشر:10, عشره:10, عشرين:20, عشرون:20, ثلاثين:30, ثلاثون:30, اربعين:40, اربعون:40, خمسين:50, خمسون:50, ستين:60, ستون:60, سبعين:70, سبعون:70, ثمانين:80, ثمانون:80, تسعين:90, تسعون:90, ميه:100, مايه:100, خمس:5, خمسه:5, ثلاث:3, ثلاثه:3, ten:10, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90, five:5, three:3};
const amount = w => { const m = /^(\d+)$/.exec(w || ''); return m ? +m[1] : TENS[w] || 0; };
const LEAD = new Set(['ان', 'انه', 'هو', 'هي', 'وهو', 'وهي', 'that', 'is', 'و', 'اقول', 'يا', 'and']);

function moments(text) {
  const raw = text.split(/\s+/).filter(Boolean), t = raw.map(w => fold(clean(w.replace(/\u064b/g, ''))).replace(/ /g, '') || '-'), line = t.join(' '), hits = [];
  const index = pos => line.slice(0, pos).split(' ').length - 1;
  const seek = (r, type, more) => { r.lastIndex = 0; let m; while ((m = r.exec(line))) { const s = m.index + (m[0][0] === ' ' ? 1 : 0), from = index(s), to = from + m[0].trim().split(' ').length; hits.push({type, from, to, ...more}); if (!m[0]) r.lastIndex++; } };
  for (const [type, r] of CUES) seek(r, type);
  ORDERS.forEach((r, i) => seek(r, 'item', {n: i + 1})); seek(LAST, 'item', {n: 0});
  t.forEach((w, i) => {                     // numbers: 80%, ثمانين بالمية, الرقم 500, عشر ثواني
    const bigNum = /^[\d٠-٩][\d٠-٩.,٬٫]*[%٪]?$/.test(raw[i]) ? fold(raw[i]).replace(/[,٬]/g, '').replace('٫', '.') : '', v = parseFloat(bigNum) || amount(w); if (!v) return;
    if (/[%٪]/.test(raw[i]) || ['بالميه', 'بالمايه', 'percent'].includes(t[i + 1]) || (t[i + 1] === 'في' && ['الميه', 'المايه'].includes(t[i + 2]))) hits.push({type: 'number', from: i, to: i + (/[%٪]/.test(raw[i]) ? 1 : t[i + 1] === 'في' ? 3 : 2), value: v, percent: true});
    else if (['الرقم', 'والرقم', 'رقم', 'number'].includes(t[i - 1]) && t[i - 2] !== 'الشريحه' && t[i - 2] !== 'شريحه' && t[i - 2] !== 'slide' && v > 7) hits.push({type: 'number', from: i - 1, to: i + 1, value: v});
    const unit = /^(ثانيه|ثواني|ثوان|seconds?)$/.test(t[i + 1]) ? 1 : /^(دقيقه|دقايق|minutes?)$/.test(t[i + 1]) ? 60 : 0, before = t.slice(Math.max(0, i - 3), i).join(' ');
    if (unit && /(معكم|معاكم|لكم|عندكم|فكروا|فكرو|have|for|in)/.test(before)) hits.push({type: 'count', from: i, to: i + 2, seconds: Math.min(600, v * unit)});
    else if (/(تنازلي|تنازليا|count ?down)( من| from)?$/.test(before)) hits.push({type: 'count', from: i, to: i + 1, seconds: Math.min(600, v)});
  });
  t.forEach((w, i) => { if (['دقيقه', 'minute'].includes(w) && ['معكم', 'معاكم', 'لكم', 'عندكم', 'one', 'a'].includes(t[i - 1]) && (t[i - 1] !== 'a' || t[i - 2] === 'have')) hits.push({type: 'count', from: i, to: i + 1, seconds: 60}); });
  t.forEach((w, i) => { if (['نص', 'نصف'].includes(w) && t[i + 1] === 'دقيقه' && ['معكم', 'معاكم', 'لكم', 'عندكم'].includes(t[i - 1])) hits.push({type: 'count', from: i, to: i + 2, seconds: 30}); });
  hits.sort((a, b) => a.from - b.from || b.to - a.to);
  const out = []; for (const h of hits) { const p = out[out.length - 1]; if (p && h.from < p.to) continue; if (p && p.type === 'question' && h.type === 'number') continue; out.push(h); }
  const CAP = {point: 12, title: 8, question: 16, quote: 24, item: 9, compare: 9};
  out.forEach((h, i) => {
    if (!CAP[h.type]) return; let a = h.to; const end = out[i + 1] ? out[i + 1].from : raw.length; while (a < end && LEAD.has(t[a])) a++;
    h.end = Math.min(end, a + CAP[h.type]); h.body = tidy(raw.slice(a, h.end));
    if (h.type === 'compare') { const r = raw.slice(a, h.end), f = t.slice(a, h.end), k = f.findIndex((w, j) => j > 0 && (w === 'and' || w === 'و' || (/^و./.test(w) && w.length > 3))); h.sides = k < 0 ? [] : [tidy(r.slice(0, k)), tidy([f[k] === 'and' || f[k] === 'و' ? '' : r[k].slice(1), ...r.slice(k + 1, k + 4)])]; }
  });
  return out;
}
const tidy = a => a.filter(Boolean).join(' ').replace(/^[،,.:؛\s]+|[،,.:؛\s]+$/g, '');
// Is this a sentence he has already said? Same main words, in any order.
function same(a, b) { const x = new Set(keys(a)), y = new Set(keys(b)); if (x.size < 2 || y.size < 2) return false; let n = 0; for (const k of x) if (y.has(k)) n++; return n / Math.max(x.size, y.size) >= .8; }

const api = {parse, moments, same, marker, IMPORTANT, dictionary, foldName, Follower, distinctive, clean, COLORS, SHAPES, SIZES};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Talk = api;
})(typeof window !== 'undefined' ? window : globalThis);
