// Screens, microphone, stage and saving. The language rules are in talk.js and the file readers in pptx.js.
{
const VERSION = 'v8';
const LINK = '';
const $ = id => document.getElementById(id);
const W = {
  ar: {title:'العرض الصوتي', install:'تثبيت البرنامج', prepH:'جهّز قبل العرض (اختياري)', extraH:'المزيد من الخيارات', textH:'آيات وأحاديث ونصوص', textP:'اكتب النص أو الصقه كما تريده أن يظهر تماماً، أو أضف صورته. راجعه جيداً، فالبرنامج يعرضه كما هو ولا يصححه.', textQ:'يظهر النص عندما تقول اسمه، مثل «آية الصبر»، أو عندما تبدأ بقراءته. إذا لم أكن متأكداً فلا يظهر شيء. وأثناء القراءة لا تظهر الكلمات التي أسمعها، حتى لا يظهر خطأ في آية أو حديث.', textB:'إضافة نص', textI:'إضافة صورة نص', textN:'الاسم، مثل: آية الصبر', textW:'النص كما سيظهر', textS:'أول كلمات النص المكتوب في الصورة، لأتعرّف عليه (لا تظهر على الشاشة)', textTwo:'يوجد نص آخر بنفس الاسم، فلن يظهر أي منهما عند ذكر الاسم.', textNone:'اكتب النص أولاً.', textL:'إذا قرأت آية أو حديثاً لم تجهزه، تعود الكلمات بعد أن تسكت:', waits:['10 ثوانٍ','20 ثانية','40 ثانية','فقط عندما أقول «رجّع الكلمات»'], capOff:'الكلمات مخفية', shift:n=>`مفتاح Shift + ${n}`, other:'English', demoH:'جرّب الأوامر', slidesH:'الشرائح والكلمات المفتاحية', lookH:'شكل الكلمات', sizeL:'حجم الخط', inkL:'لون الخط', paperL:'لون الخلفية', sizes:['صغير','متوسط','كبير','كبير جداً'], sample:'الأساس هو الصبر', boldH:'الكلمات المهمة', boldP:'تظهر هذه الكلمات بخط عريض وأكبر عندما تقولها، بكل أشكالها: الأساس، أساسي، والأساسية. أضف كلمة أو احذفها، وافصل بينها بفاصلة.', boldR:'إعادة القائمة الأصلية', colors:{'#ffffff':'أبيض','#111111':'أسود','#c8102e':'أحمر','#ffd23f':'أصفر','#1c3f94':'أزرق','#14532d':'أخضر'},
    freeH:'حديث حر', freeP:'تكلّم بلا تحضير. تظهر كلماتك بخط كبير، وتظهر الصور والأشكال عندما تطلبها.', freeB:'ابدأ الحديث الحر',
    deckH:'عرض مُجهّز', deckP:'اختر ملف بوربوينت أو PDF. يقرأ التطبيق الشرائح والملاحظات، ثم ينتقل بينها وأنت تتكلم.', deckB:'اختر ملفاً', reading:'جارٍ قراءة الملف…',
    present:'ابدأ العرض', remove:'إزالة', cueP:'تظهر الشريحة عندما تتكلم عن موضوعها. غيّر الكلمات المفتاحية إذا أردت، وافصل بينها بفاصلة.', cue:'الكلمات المفتاحية', slide:'شريحة',
    exactB:'إضافة نسخة PDF', exactP:'اختياري: لتظهر الشرائح بشكلها الأصلي تماماً.', exactOn:'تظهر الشرائح الآن من ملف PDF.', exactBad:(a,b)=>`في ملف PDF ${a} صفحة، وفي العرض ${b} شريحة. يجب أن يتساوى العددان.`,
    lost:l=>`لا يمكن رسم بعض المحتوى (الشرائح: ${l}). في بوربوينت احفظ العرض بصيغة PDF ثم أضفه هنا ليظهر كاملاً.`,
    mineH:'صورك الخاصة', mineP:'أضف صورة، ثم سجّل كلمتها بصوتك ثلاث مرات. تظهر الصورة فور قولك الكلمة، حتى لو انقطع الإنترنت. ويمكنك إظهارها أيضاً بمفاتيح الأرقام.', recB:'تسجيل الكلمة', recA:'إعادة التسجيل', recStop:'إلغاء', recN:(n,k)=>`قل «${n}» (${k} من 3)`, recOk:'مسجّلة وتظهر فوراً', recNo:'بدون تسجيل: قل «هذه» ثم الاسم، وتحتاج إلى الإنترنت.', recFar:'التسجيلات الثلاثة مختلفة عن بعضها. أعد التسجيل وقل الكلمة بنفس الطريقة.', recNear:'هذه الكلمة قصيرة أو تشبه كلمة أخرى، وقد تظهر صورتها بالخطأ. اختر كلمة أطول أو كلمتين.', talkB:'تسجيل حديثك (10 ثوانٍ)', talkA:'إعادة تسجيل الحديث', talkN:n=>`الآن تكلّم عن أي شيء، بدون كلمات الصور (${n})`, needTalk:'بقي أن تسجّل حديثك، حتى أميّز الكلمة من بقية كلامك.', tryMine:'جرّب كلماتك', tryStop:'إنهاء التجربة', tryNow:'تكلّم، وستظهر هنا الكلمة التي أسمعها.', key:n=>`مفتاح ${n}`, noDevYet:'الميكروفون غير متصل. سأتابع عندما توصله.', noNetPics:'انقطع الإنترنت، فتوقفت الكلمات. صورك المسجّلة ما زالت تعمل.', mineB:'إضافة صور', name:'اسم الصورة',
    micH:'الميكروفون', micP:'افحصه قبل العرض، خصوصاً إذا كان لاسلكياً، لأن الكمبيوتر قد يستخدم ميكروفونه الداخلي.', check:'فحص الميكروفون', checkOff:'إنهاء الفحص', devL:'الميكروفون المستخدم', micTry:'تكلّم الآن…', micOk:n=>`الصوت يصل من: ${n}`, micQuiet:n=>`لا يصل صوت من: ${n}. تأكد أنه يعمل وغير مكتوم، أو اختر ميكروفوناً آخر.`, micGone:n=>`${n} غير متصل، لذلك أستخدم الميكروفون الافتراضي.`, micOld:'هذا المتصفح يستخدم دائماً الميكروفون الافتراضي في إعدادات الصوت. حدّث المتصفح لتختار غيره من هنا.', micOn:n=>`الميكروفون: ${n}`, micNo:'لا يمكن الوصول إلى الميكروفون. افتح الصفحة في Google Chrome على الكمبيوتر، واسمح باستخدامه.',
    about:'يعمل الميكروفون في متصفح Google Chrome على الكمبيوتر ويحتاج إلى الإنترنت. يحوّل المتصفح الصوت إلى نص عبر خدمته. ملفاتك وصورك تبقى في هذا المتصفح. الرسوم:',
    start:'ابدأ الاستماع', stop:'يستمع', undo:'تراجع', q:'؟', num:'ar-u-nu-latn', sum:'الخلاصة', time:'انتهى الوقت', noPts:'لا توجد نقاط بعد. قل «ركزوا على اللي قلته» ثم الفكرة.', picsOff:'الصور متوقفة', fxL:'إظهار المؤثرات (الأفكار المعادة، النقاط، الأسئلة…)', clear:'مسح', prev:'السابق', next:'التالي', more:'المزيد', full:'ملء الشاشة', close:'إغلاق',
    typeI:'الكتابة بدلاً من الكلام', typeL:'اكتب ما تريد قوله ثم اضغط Enter', hearL:'لغة الكلام', followL:'تتبّع الكلام', fAny:'الانتقال إلى أي شريحة', fNext:'الشريحة التالية فقط', fOff:'بدون (الأزرار والأوامر فقط)', spotL:'إبراز النقطة التي أتكلم عنها', picsL:'إظهار الصور والأشكال (مفتاح P)', capL:'إظهار الكلمات (مفتاح W)', canSay:'يمكنك أن تقول',
    say:['ركزوا على اللي قلته: الصلاة واجب','أولاً الصبر، ثانياً العمل','عندي لكم سؤال: ما أهم شيء؟','معكم عشر ثواني','الفرق بين النجاح والفشل','نجح 80% من الطلاب','قال الشاعر…','خلونا نلخص','ألف مبروك','هذه تفاحة','حط سيارة جنب الشجرة','لا، الأحمر / كبرها شوي','وقف الصور / شغل الصور','وقف الكلمات / رجع الكلمات','تراجع / امسح الشاشة'], sayDeck:['الشريحة التالية','اذهب إلى الشريحة الثالثة'], tryIt:['وركزوا على اللي قلته الصلاة واجب','أولاً الصبر ثانياً العمل ثالثاً الدعاء','عندي لكم سؤال ما أهم شيء في الحياة','معكم عشر ثواني','الفرق بين النجاح والفشل','نجح 80% من الطلاب','خلونا نلخص','ألف مبروك','هذه تفاحة','امسح الشاشة'],
    blocked:'الميكروفون لا يعمل هنا', wAsk:'اضغط «السماح» عندما يطلب المتصفح استخدام الميكروفون. يظهر الطلب أعلى الصفحة بجانب العنوان.', wQuiet:n=>`لا يصل أي صوت من ${n || 'الميكروفون الافتراضي'}. تأكد أنه يعمل وغير مكتوم، ثم أغلق هذه الشاشة واضغط «فحص الميكروفون».`, wWords:l=>`أسمع صوتاً لكن لا تصلني كلمات. أنا أستمع إلى ${l}. إذا كنت تتكلم بلغة أخرى فغيّرها من «المزيد».`, wNet:'هذا المتصفح لا يستطيع تحويل الكلام إلى نص. افتح الصفحة في Google Chrome.', ar:'العربية', en:'الإنجليزية', copy:'نسخ الرابط', copied:'تم النسخ',
    idle:'اضغط «ابدأ الاستماع» ثم تكلّم', idleTalk:'أنا أسمعك', noMic:'لا يمكن استخدام الميكروفون هنا. افتح الصفحة في Google Chrome على الكمبيوتر واسمح بالميكروفون. ويمكنك الكتابة من «المزيد».', noDev:'لم أجد ميكروفوناً. وصّله واختره في إعدادات الصوت، ثم حاول مرة أخرى.', noNet:'انقطع التعرّف على الكلام. تأكد من الإنترنت، سأحاول مرة أخرى.', noLang:'هذا المتصفح لا يدعم هذه اللغة.', bad:'تعذّر فتح هذا الملف.', old:'هذا ملف بوربوينت قديم (.ppt). احفظه بصيغة .pptx ثم اختره.', lib:'تعذّر تحميل قارئ الملفات. تأكد من الإنترنت وحاول مرة أخرى.', savedNo:'لا يستطيع هذا المتصفح حفظ الملف، فأبقِ الصفحة مفتوحة.'},
  en: {title:'Voice presentation', install:'Install', prepH:'Set up before the talk (optional)', extraH:'More options', textH:'Verses, hadith and texts', textP:'Type or paste the text exactly as it should appear, or add a picture of it. Check it carefully: it is shown as it is and never corrected.', textQ:'It appears when you say its name, such as “verse patience”, or when you start reading it. If I’m not sure which one you mean, nothing appears. While you read, the words I hear stay off the screen, so a misheard verse or hadith is never shown.', textB:'Add a text', textI:'Add a picture of a text', textN:'Name, such as: verse patience', textW:'The text as it will appear', textS:'The first words of the text in the picture, so I can recognise it (not shown on screen)', textTwo:'Another text has the same name, so neither will appear when you say it.', textNone:'Type the text first.', textL:'If you recite something you did not prepare, the words come back after you have been silent for:', waits:['10 seconds','20 seconds','40 seconds','Only when I say “show the words”'], capOff:'Words hidden', shift:n=>`Shift + ${n}`, other:'العربية', demoH:'Try the commands', slidesH:'Slides and cue words', lookH:'How the words look', sizeL:'Font size', inkL:'Font color', paperL:'Background color', sizes:['Small','Medium','Large','Very large'], sample:'The most important thing is patience', boldH:'Important words', boldP:'These words turn bold and larger when you say them. Add or remove words, with commas between them.', boldR:'Restore the original list', colors:{'#ffffff':'White','#111111':'Black','#c8102e':'Red','#ffd23f':'Yellow','#1c3f94':'Blue','#14532d':'Green'},
    freeH:'Free verse', freeP:'Talk without preparing. Your words appear large, and pictures and shapes appear when you ask for them.', freeB:'Start free verse',
    deckH:'Prepared talk', deckP:'Choose a PowerPoint or PDF. The app reads the slides and notes, then moves through them as you speak.', deckB:'Choose a file', reading:'Reading the file…',
    present:'Start presenting', remove:'Remove', cueP:'A slide appears when you talk about its subject. Change the cue words if you like, with commas between them.', cue:'Cue words', slide:'Slide',
    exactB:'Add a PDF copy', exactP:'Optional: shows the slides exactly as they were designed.', exactOn:'The slides now come from the PDF.', exactBad:(a,b)=>`The PDF has ${a} pages and the talk has ${b} slides. The numbers must match.`,
    lost:l=>`Some content can't be drawn (slides ${l}). In PowerPoint, save the talk as a PDF and add it here to show everything.`,
    mineH:'Your own pictures', mineP:'Add a picture, then record its word three times in your own voice. The picture appears the moment you say the word, even if the Internet drops. The number keys show the pictures too.', recB:'Record the word', recA:'Record again', recStop:'Cancel', recN:(n,k)=>`Say “${n}” (${k} of 3)`, recOk:'Recorded, appears instantly', recNo:'Not recorded: say “here is” and the name. This needs the Internet.', recFar:'The three recordings differ from each other. Record again and say the word the same way.', recNear:'This word is short or sounds like another one, so its picture may appear by mistake. Choose a longer word, or two words.', talkB:'Record your speech (10 seconds)', talkA:'Record the speech again', talkN:n=>`Now talk about anything, without the picture words (${n})`, needTalk:'One step left: record your speech, so I can tell the word from the rest of your talk.', tryMine:'Try your words', tryStop:'Stop trying', tryNow:'Speak, and the word I hear will show here.', key:n=>`Key ${n}`, noDevYet:'The microphone is not connected. I’ll carry on when you plug it in.', noNetPics:'The Internet dropped, so the words have stopped. Your recorded pictures still work.', mineB:'Add pictures', name:'Picture name',
    micH:'Microphone', micP:'Check it before the talk, especially a wireless one, because the computer may be using its built-in microphone.', check:'Check the microphone', checkOff:'Stop checking', devL:'Microphone in use', micTry:'Say something…', micOk:n=>`Sound is coming from: ${n}`, micQuiet:n=>`No sound from: ${n}. Check that it is switched on and not muted, or choose another one.`, micGone:n=>`${n} is not connected, so I’m using the default microphone.`, micOld:'This browser always uses the default microphone from the sound settings. Update the browser to choose another one here.', micOn:n=>`Microphone: ${n}`, micNo:'The microphone can’t be reached. Open this page in Google Chrome on a computer and allow it.',
    about:'The microphone works in Google Chrome on a computer and needs the Internet. The browser turns speech into text through its own online service. Your files and pictures stay in this browser. Drawings:',
    start:'Start listening', stop:'Listening', undo:'Undo', q:'?', num:'en', sum:'Summary', time:'Time’s up', noPts:'No points yet. Say “focus on what I said”, then the idea.', picsOff:'Pictures off', fxL:'Show effects (repeated ideas, points, questions…)', clear:'Clear', prev:'Back', next:'Next', more:'More', full:'Full screen', close:'Close',
    typeI:'Type instead', typeL:'Type what you would say, then press Enter', hearL:'Spoken language', followL:'Follow my speech', fAny:'Move to any slide', fNext:'Next slide only', fOff:'Off (buttons and commands only)', spotL:'Highlight the point I am on', picsL:'Show pictures and shapes (P key)', capL:'Show my words (W key)', canSay:'You can say',
    say:['Focus on what I said: never give up','First of all patience, secondly work','I have a question: what matters most?','You have ten seconds','The difference between success and failure','80% of students passed','As the saying goes…','Let’s recap','Congratulations',"Here's an apple",'Put a car next to the tree','No, the red one / Make it a bit bigger','Pictures off / Pictures on','Hide the words / Show the words','Undo / Clear the screen'], sayDeck:['Next slide','Go to slide three'], tryIt:['Focus on what I said never give up','First of all patience secondly work thirdly hope','I have a question what matters most in life','You have ten seconds','The difference between success and failure','80% of students passed','Let’s recap','Congratulations',"Here's an apple",'Clear the screen'],
    blocked:'The microphone doesn’t work here', wAsk:'Choose “Allow” when the browser asks to use the microphone. The question appears at the top, near the address.', wQuiet:n=>`No sound is arriving from ${n || 'the default microphone'}. Check that it is on and not muted, then close this screen and press “Check the microphone”.`, wWords:l=>`I can hear sound, but no words are coming back. I’m listening for ${l}. If you’re speaking another language, change it under More.`, wNet:'This browser can’t turn speech into text. Open the page in Google Chrome.', ar:'Arabic', en:'English', copy:'Copy the link', copied:'Copied',
    idle:'Press “Start listening”, then speak', idleTalk:'I can hear you', noMic:'The microphone can’t be used here. Open this page in Google Chrome on a computer and allow the microphone. You can also type, under More.', noDev:'No microphone was found. Plug it in, choose it in the sound settings, and try again.', noNet:'Speech recognition was interrupted. Check the Internet. I’ll keep trying.', noLang:'This browser does not support that language.', bad:'This file could not be opened.', old:'This is an old PowerPoint file (.ppt). Save it as .pptx, then choose it again.', lib:'The file reader could not load. Check the Internet and try again.', savedNo:'This browser can’t save the file, so keep the page open.'}
};
let lang = 'ar', T = W.ar;
const mem = {get(k) { try { return localStorage.getItem('voice-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('voice-' + k, v); } catch {} }};

// ---------- files kept in this browser ----------
const store = {
  open: () => new Promise((ok, no) => { const r = indexedDB.open('voice-stage', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async run(mode, f) { const db = await store.open(); try { return await new Promise((ok, no) => { const t = db.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } },
  get: k => store.run('readonly', s => s.get(k)).catch(() => null),
  set: (k, v) => store.run('readwrite', s => s.put(v, k)).then(() => true, () => false)
};

// ---------- pictures ----------
const art = new Map(PICTURES.map(p => [p[0].split('|')[0], p[1]]));
const base = Talk.dictionary(PICTURES);
let dict = base, mine = [];                 // mine: {id, name, blob, url, takes}; takes are recordings of its word
function learn() {
  dict = new Map(base);
  for (const m of mine) { const n = m.name.trim(); if (!n) continue; dict.set(Talk.clean(n).replace(/^(our|my|the|a|an) (?=.)/, ''), 'my:' + m.id); const f = Talk.foldName(n); dict.set(f, 'my:' + m.id); if (/^ال/.test(f)) dict.set(f.slice(2), 'my:' + m.id); }
}
const SHAPE = {rect:'<rect x="4" y="20" width="92" height="60"/>', square:'<rect x="10" y="10" width="80" height="80"/>', circle:'<circle cx="50" cy="50" r="44"/>', oval:'<ellipse cx="50" cy="50" rx="46" ry="29"/>',
  triangle:'<path d="M50 8 94 88H6z"/>', diamond:'<path d="M50 4 88 50 50 96 12 50z"/>', star:'<path d="M50 5 63 37l34 2-26 22 8 34-29-18-29 18 8-34L3 39l34-2z"/>', heart:'<path d="M50 90C10 60 4 42 4 31 4 6 38 4 50 28 62 4 96 6 96 31c0 11-6 29-46 59z"/>',
  hexagon:'<path d="M27 10h46l23 40-23 40H27L4 50z"/>', pentagon:'<path d="M50 5 96 39 78 93H22L4 39z"/>', line:'<path d="M4 47h92v6H4z"/>', arrow:'<path d="M4 38h54V16l38 34-38 34V62H4z"/>'};
const TURN = {'arrow-left':180, 'arrow-up':270, 'arrow-down':90};

function drawing(o) {
  if (o.picture && o.picture.startsWith('my:')) { const m = mine.find(x => 'my:' + x.id === o.picture), im = new Image(); if (m) { im.src = m.url; im.alt = m.name; } return im; }
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('role', 'img');
  if (o.picture) { s.setAttribute('viewBox', '0 0 36 36'); s.setAttribute('aria-label', o.picture); s.innerHTML = art.get(o.picture) || ''; return s; }
  const c = o.color || 'red', edge = ['white', 'beige', 'silver', 'yellow'].includes(c) ? '#1f1416' : c === 'black' ? '#ffffff' : 'none', t = TURN[o.shape];
  s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('aria-label', c + ' ' + o.shape);
  s.innerHTML = `<g fill="${Talk.COLORS[c] || '#c8102e'}" stroke="${edge}" stroke-width="2" stroke-linejoin="round" ${t ? `transform="rotate(${t} 50 50)"` : ''}>${SHAPE[t != null ? 'arrow' : o.shape] || SHAPE.square}</g>`;
  return s;
}

// A board holds groups of things and can undo. Used by the stage and by the small demo.
class Board {
  constructor(el, changed) { this.el = el; this.changed = changed || (() => {}); this.groups = []; this.bg = null; this.past = []; this.n = 0; this.nodes = new Map(); new ResizeObserver(() => this.draw()).observe(el); }
  keep(extra) { this.past.push({groups: this.groups.map(g => ({...g})), bg: this.bg, ...extra}); if (this.past.length > 60) this.past.shift(); }
  find(t) { if (/^at:/.test(t)) {                     // "اللي على اليمين": the one furthest to that side
      const k = t.slice(3), far = g => { const p = this.spot(g); return k === 'left' ? 50 - p.x : k === 'right' ? p.x - 50 : k === 'above' ? 50 - p.y : k === 'below' ? p.y - 50 : -Math.hypot(p.x - 50, p.y - 50); }, r = this.groups.map(g => ({g, d: far(g)})).sort((a, b) => b.d - a.d);
      return r[0] && (k === 'middle' ? r[0].d > -20 : r[0].d > 8 || (r[1] && r[0].d - r[r.length - 1].d > 8)) ? r[0].g : undefined;
    }
    return t === 'last' ? this.groups[this.groups.length - 1] : [...this.groups].reverse().find(g => g.shape === t || g.picture === t); }
  spot(g) { if (g.pos) return g.pos; const n = this.nodes.get(g.id + ':0'), w = this.el.clientWidth, h = this.el.clientHeight; return n && w && h ? {x: parseFloat(n.style.left) / w * 100, y: parseFloat(n.style.top) / h * 100} : {x: 50, y: 50}; }
  // Beside, above or below another thing. That thing keeps its place, or makes room if there is none.
  by(near, size = 1, self) {
    const g = this.find(near.of) === self ? null : this.find(near.of); if (!g) return null; for (const x of this.groups) if (!x.pos) x.pos = this.spot(x);
    const w = this.el.clientWidth || 16, h = this.el.clientHeight || 9, d = Math.min(w, h) * .48 * (size + g.size) / 2, dx = d / w * 100, dy = d / h * 100, p = g.pos = {...g.pos}, side = near.side === 'beside' ? (p.x > 50 ? 'left' : 'right') : near.side;
    if (this.groups.filter(x => x !== self).length === 1 && Math.hypot(p.x - 50, p.y - 50) < 5) { if (side === 'right') p.x -= dx / 2; if (side === 'left') p.x += dx / 2; if (side === 'below') p.y -= dy / 2; if (side === 'above') p.y += dy / 2; }   // a pair stands in the middle
    if (side === 'right') { p.x = Math.min(p.x, 90 - dx); return {x: p.x + dx, y: p.y}; } if (side === 'left') { p.x = Math.max(p.x, 10 + dx); return {x: p.x - dx, y: p.y}; }
    if (side === 'below') { p.y = Math.min(p.y, 78 - dy); return {x: p.x, y: p.y + dy}; } p.y = Math.max(p.y, 22 + dy); return {x: p.x, y: p.y - dy};
  }
  free() {                                  // an empty place, once things have places of their own
    const used = this.groups.map(g => this.spot(g)); let best = null, far = -1; for (const y of [50, 24, 76]) for (const x of [50, 20, 80]) { const d = Math.min(...used.map(u => Math.hypot(u.x - x, (u.y - y) * .6))); if (d > far + 4) { far = d; best = {x, y}; } } return best;
  }
  add(c) { if (c.near) c = {...c, pos: this.by(c.near, c.size) || c.pos}; else if (!c.pos && this.groups.length && this.groups.every(g => g.pos)) c = {...c, pos: this.free()};
    const g = {id: ++this.n, picture: c.picture, shape: c.shape, color: c.color, size: c.size || 1, count: c.count || 1, pos: c.pos}; this.groups.push(g); while (this.groups.length > 1 && this.groups.reduce((a, x) => a + x.count, 0) > 24) this.groups.shift(); this.draw(); return g.id; }
  update(id, c) { const g = this.groups.find(x => x.id === id); if (g) { Object.assign(g, {picture: c.picture, shape: c.shape, color: c.color, size: c.size || 1, count: c.count || 1, pos: c.near ? this.by(c.near, c.size, g) || g.pos : c.pos || (g.pos && this.groups.length > 1 ? g.pos : undefined)}); this.draw(); } }
  drop(id) { this.groups = this.groups.filter(g => g.id !== id); this.draw(); }
  clear() { this.groups = []; this.bg = null; this.draw(); }
  undo() { const p = this.past.pop(); if (!p) return null; this.groups = p.groups; this.bg = p.bg; this.draw(); return p; }
  apply(c) {                                // true if something changed
    if (c.op === 'clear') { if (!this.groups.length && !this.bg) return false; this.keep(); this.clear(); return true; }
    if (c.op === 'bg') { this.keep(); this.bg = Talk.COLORS[c.color]; this.draw(); return true; }
    const g = this.find(c.target); if (!g) return false;
    this.keep(); const i = this.groups.indexOf(g), n = this.groups[i] = {...g};
    if (c.op === 'remove') this.groups.splice(i, 1);
    if (c.op === 'move') n.pos = c.near ? this.by(c.near, g.size, n) || n.pos : c.pos;
    if (c.op === 'swap') { n.picture = c.picture; n.shape = c.shape; n.color = c.color || (c.shape ? n.color : undefined); }
    if (c.op === 'style') { if (c.color) n.color = c.color; if (c.size) n.size = c.size; if (c.scale) n.size = Math.min(4, Math.max(.2, n.size * c.scale)); }
    this.draw(); return true;
  }
  draw() {
    const w = this.el.clientWidth, h = this.el.clientHeight, seen = new Set(); if (!w || !h) { this.changed(); return; }
    const put = (g, k, x, y, s) => {
      const key = g.id + ':' + k, look = [g.picture, g.shape, g.color].join(); seen.add(key);
      let d = this.nodes.get(key); if (!d) { d = document.createElement('div'); d.className = 'ob'; this.nodes.set(key, d); this.el.append(d); }
      if (d.dataset.look !== look) { d.dataset.look = look; d.replaceChildren(drawing(g)); }
      s = Math.min(s, w * .96, h * .96); x = Math.min(Math.max(x, s / 2), w - s / 2); y = Math.min(Math.max(y, s / 2), h - s / 2);
      Object.assign(d.style, {left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px'});
    };
    const zone = this.side ? w * .36 : w, mid = w - zone / 2, loose = []; for (const g of this.groups) if (!g.pos) for (let k = 0; k < g.count; k++) loose.push([g, k]);
    if (loose.length) {
      let best = [0, 1]; for (let c = 1; c <= loose.length; c++) { const r = Math.ceil(loose.length / c), s = Math.min(zone / c, h / r); if (s > best[0]) best = [s, c]; }
      const [cell, cols] = best, rows = Math.ceil(loose.length / cols), cw = Math.min(zone / cols, cell * 1.25);
      loose.forEach(([g, k], i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? loose.length - r * cols : cols; put(g, k, mid + (i % cols - (inRow - 1) / 2) * cw, h / 2 + (r - (rows - 1) / 2) * Math.min(h / rows, cell * 1.1), cell * (loose.length === 1 && !this.side ? .6 : .72) * g.size); });
    }
    for (const g of this.groups) if (g.pos) {
      const cols = Math.ceil(Math.sqrt(g.count)), rows = Math.ceil(g.count / cols), s = Math.min(w, h) * .46 * g.size / (g.count > 1 ? cols * .8 : 1), step = s * 1.08;
      const cx = Math.min(Math.max(g.pos.x / 100 * w, cols * step / 2), w - cols * step / 2), cy = Math.min(Math.max(g.pos.y / 100 * h, rows * step / 2), h - rows * step / 2);
      for (let k = 0; k < g.count; k++) { const r = Math.floor(k / cols), inRow = r === rows - 1 ? g.count - r * cols : cols; put(g, k, cx + (k % cols - (inRow - 1) / 2) * step, cy + (r - (rows - 1) / 2) * step, s); }
    }
    for (const [k, d] of this.nodes) if (!seen.has(k)) { d.remove(); this.nodes.delete(k); }
    this.changed();
  }
}

// ---------- big moments ----------
const labels = () => ({q: T.q, num: T.num, sum: T.sum, time: T.time});
// Reads one stretch of speech and shows its moments. Used by the stage and by the demo.
class Director {
  constructor(scenes, on) { this.s = scenes; this.on = on; this.fresh(); }
  fresh() { clearTimeout(this.wait); this.past = []; this.before = ''; this.pending = null; this.s.reset(); this.shown = {}; }
  // Returns the words before the first moment: only those may ask for pictures.
  hear(key, text, final) {
    const raw = text.split(/\s+/).filter(Boolean), seen = new Set(), S = this.s; let list = Talk.moments(text), cut = raw.length;
    const p = this.pending && (this.pending.key === key || !this.pending.key && performance.now() - this.pending.t < 9000) ? this.pending : null;
    if (p && raw.length) {                  // he said the cue, paused, and now says the idea
      p.key = key; clearTimeout(this.wait); const end = Math.min(list[0] ? list[0].from : raw.length, 14);
      if (end > 0) { list = [{type: p.type, n: p.n, from: 0, to: 0, body: raw.slice(0, end).join(' '), id: p.id}, ...list]; } if (final) this.pending = null;
    }
    list.forEach((m, i) => {
      const id = m.id || key + ':' + i; seen.add(id);
      if (m.type === 'picturesOff' || m.type === 'picturesOn') { if (!this.shown[id]) { this.shown[id] = key; this.on(m.type); } cut = Math.min(cut, m.from); return; }
      if (!this.on('ready')) return;
      if (m.type !== 'number' && m.type !== 'count') cut = Math.min(cut, m.from);
      const last = i === list.length - 1; this.shown[id] = key;
      if (['point', 'title', 'question', 'quote', 'item'].includes(m.type)) {
        if (!m.body) { if (last && final) this.expect({type: m.type, n: m.n, id}, m.type === 'point' ? raw.slice(Math.max(0, m.from - 12), m.from).join(' ') || this.before : ''); return; }
        if (m.type === 'item') S.item(m.n, m.body, id); else S.show({type: m.type, id, text: m.body});
        if (m.type === 'item' || m.type === 'point') S.note(id, m.body);
      } else if (m.type === 'compare') { if (m.sides.length === 2 && m.sides[1]) S.show({type: 'compare', id, sides: m.sides}); }
      else if (m.type === 'number') S.show({type: 'number', id, value: m.value, percent: m.percent});
      else if (m.type === 'count') S.show({type: 'count', id, seconds: m.seconds});
      else if (m.type === 'party') S.show({type: 'party', id, text: raw.slice(m.from, m.to).join(' ')});
      else if (m.type === 'summary') { const u = []; for (const x of S.points) if (!u.some(y => y === x.text || Talk.same(y, x.text))) u.push(x.text); u.length ? S.show({type: 'summary', id, points: u.slice(-7)}) : this.on('noPoints'); }
    });
    for (const id in this.shown) if (this.shown[id] === key && !seen.has(id)) { S.drop(id); S.forget(id); delete this.shown[id]; }
    if (final) {
      const plain = raw.slice(0, list[0] ? list[0].from : raw.length).join(' ');
      // The same sentence again, without any cue, is a repeated idea too.
      if (!list.length && this.on('ready') && raw.length <= 12 && !Talk.parse(text, dict).length && this.past.some(x => Talk.same(x, text))) { S.show({type: 'point', id: key, text}); S.note('again' + key, text); }
      if (plain) { this.before = plain.split(' ').slice(-12).join(' '); this.past.push(plain); if (this.past.length > 60) this.past.shift(); }
    }
    return raw.slice(0, cut).join(' ');
  }
  expect(p, before) { clearTimeout(this.wait); this.pending = {...p, t: performance.now()}; if (p.type === 'point' && before) this.wait = setTimeout(() => { this.pending = null; if (this.on('ready')) { this.s.show({type: 'point', id: p.id, text: before}); this.s.note(p.id, before); } }, 3500); }   // nothing followed, so he meant what he had just said
}

// ---------- small demo on the first screen ----------
const mini = new Board($('mini'));
const miniShow = new Director(new Scenes($('miniScene'), labels), a => a === 'ready');
let tries = 0;
function perform(board, text) { const free = miniShow.hear('try' + tries++, text, true), cmds = Talk.parse(free, dict); if (cmds.length) miniShow.s.clear(); for (const c of cmds) { if (c.op === 'add') { board.keep(); board.add(c); } else if (c.op === 'undo') board.undo(); else board.apply(c); } }

// ---------- the talk ----------
let deck = null;                            // {name, slides, w, h}
let trouble = '', mode = 'free', at = 0, follower = null, spoken = '', live = '', cut = {};
const stage = new Board($('things'), () => { $('board').style.background = stage.bg || ''; alone(); });
function alone() { $('stage').classList.toggle('alone', mode === 'free' && !stage.groups.length && !stage.bg && !show_.s.on && $('cap').checked); }
const show_ = new Director(new Scenes($('scene'), labels, () => { alone(); words(); }), a => { if (a === 'ready') return $('fx').checked; if (a === 'noPoints') { say(T.noPts); wake(); } else pictures(a === 'picturesOn'); });
function pictures(on) { $('pics').checked = on; $('off').hidden = on; }

function fit() {
  if (mode !== 'deck' || !deck) return;
  const b = $('board'), k = Math.min(b.clientWidth / deck.w, b.clientHeight / deck.h);
  for (const h of $('deck').children) { const n = h.firstElementChild; n.style.transform = `scale(${k})`; Object.assign(h.style, {width: deck.w * k + 'px', height: deck.h * k + 'px', left: (b.clientWidth - deck.w * k) / 2 + 'px', top: (b.clientHeight - deck.h * k) / 2 + 'px'}); }
}
new ResizeObserver(fit).observe($('board'));
new ResizeObserver(() => $('stage').style.setProperty('--barh', $('bar').offsetHeight + 'px')).observe($('bar'));

function show(i, how) {                      // how: 'undo' keeps history untouched
  i = Math.max(0, Math.min(deck.slides.length - 1, i));
  if (i !== at && how !== 'undo') stage.keep({slide: at});
  if (i !== at) { stage.groups = []; stage.draw(); }
  if (i !== at) show_.s.clear();
  at = i; follower.jumped(performance.now()); cutLive();
  [...$('deck').children].forEach((h, k) => { h.classList.toggle('on', k === i); h.setAttribute('aria-hidden', k !== i); });
  spotlight(-1); count(); try { sessionStorage.setItem('voice-at', i); } catch {}
}
const count = () => { $('count').textContent = deck ? `${at + 1} / ${deck.slides.length}` : ''; $('prev').disabled = at === 0; $('next').disabled = !deck || at === deck.slides.length - 1; };
function spotlight(p) {
  const n = $('deck').children[at]?.firstElementChild; if (!n) return;
  n.classList.toggle('spot', p >= 0); n.querySelectorAll('[data-p]').forEach(e => e.classList.toggle('now', +e.dataset.p === p));
}
function wipe() { show_.s.clear(); stage.apply({op: 'clear'}); }
function undo() { if (show_.s.hide()) return true; const p = stage.undo(); if (p && p.slide != null && mode === 'deck') show(p.slide, 'undo'); return !!p; }

let acted = -1e9;
function run(c) {                            // returns the group's id when something was added
  if (c.op === 'undo') { undo(); return; }
  if (c.op === 'clear') { wipe(); return; }
  if (c.op === 'words') { $('cap').checked = c.on; caps(); return; }
  if (c.op === 'slide' || c.op === 'find') {
    if (mode !== 'deck') return;
    const to = c.op === 'find' ? follower.find(c.words) : c.to === 'next' ? at + 1 : c.to === 'previous' ? at - 1 : c.to === 'first' ? 0 : c.to === 'last' ? deck.slides.length - 1 : c.to - 1;
    if (to >= 0 && to < deck.slides.length) show(to); return;
  }
  if (!$('pics').checked) return;
  // "لا، الأحمر" and "بعد وحدة" mean something only right after a picture came or changed
  const now = performance.now(), last = stage.find('last');
  if (c.op === 'fix') { if (!last || now - acted > 12000) return; const {op, ...x} = c; c = {...x, target: 'last', op: c.picture || c.shape ? 'swap' : c.pos ? 'move' : 'style'}; }
  if (c.op === 'again') { if (!last || now - acted > 20000) return; c = {op: 'add', picture: last.picture, shape: last.shape, color: last.color, size: last.size}; }
  if (c.op === 'move' && !stage.find(c.target)) { if (c.target === 'last') return; const shape = Object.values(Talk.SHAPES).includes(c.target); c = {op: 'add', [shape ? 'shape' : 'picture']: c.target, pos: c.pos, near: c.near}; }   // "ضع القلب بجانب النجمة" when there is no heart yet
  acted = now;
  if (c.op === 'add' && instant[c.picture] && performance.now() - instant[c.picture] < 7000) { const g = stage.find(c.picture); if (g && (c.pos || c.size || c.count > 1)) stage.update(g.id, {...c, pos: c.pos || g.pos}); return; }   // his recorded word has already shown it
  if (c.op === 'add') { show_.s.hide(); stage.keep(); return stage.add(c); }
  stage.apply(c);
}

// A recorded word was heard on this computer, or its number key was pressed.
let instant = {};
function pop(m) { const k = 'my:' + m.id; if (!$('pics').checked) return; instant[k] = performance.now(); if (stage.find(k)) { show_.s.hide(); return; } show_.s.hide(); stage.keep(); stage.add({picture: k}); }

// A text he prepared, exactly as he entered it.
let texts = []; const reciter = new Texts.Reciter(); reciter.order = x => { const c = Talk.parse(x, dict); return c.length > 0 && c.every(o => o.op !== 'add'); };      // texts: {id, name, text, blob, url}
function present(x, byKey) { if (!x || !(x.url || x.text.trim()) || !byKey && !$('pics').checked) return; show_.s.show({type: 'prepared', id: 'text' + x.id, name: x.name, text: x.text, url: x.url}); }

// Speech arrives in pieces that keep changing until final. Commands run as soon as they are complete, once each.
let pieces = {}, timer = null;
function heard(key, text, final, settled) {
  const p = pieces[key] ||= {done: new Map(), from: $('cap').checked ? null : 0}, seen = {}, now = new Set(), kept = settled && p.kept || (p.kept = reciter.hear(key, text, final, performance.now()));
  p.visible = [kept.before, kept.after].filter(Boolean).join(' ');       // while he recites, the heard words are kept off the screen
  if (kept.show && p.shown !== kept.show) { p.shown = kept.show; present(texts.find(x => x.id === kept.show)); }
  const free = p.shown ? (kept.before + ' ' + show_.hear(key + '~', kept.after, final)).trim() : show_.hear(key, p.visible, final);
  if (final && p.shown && !kept.show) show_.s.drop('text' + p.shown);      // it turned out to be something else
  for (const c of Talk.parse(free, dict)) {
    const {open, weak, ...cmd} = c, name = cmd.op + ':' + (cmd.picture || cmd.shape || cmd.target || cmd.to || ''), sig = name + '#' + (seen[name] = (seen[name] || 0) + 1), body = JSON.stringify(cmd); now.add(sig);
    if (open && !final && !settled) { clearTimeout(timer); timer = setTimeout(() => { if (pieces[key] === p && !p.final) heard(key, text, false, true); }, weak ? 1200 : 550);     // "عندي سيارة" may still go on
      if (!p.done.has(sig)) continue; }
    const old = p.done.get(sig);
    if (!old) p.done.set(sig, {body, t: performance.now(), id: run(cmd)});
    else if (cmd.op === 'add' && old.body !== body) { old.body = body; if (old.id) stage.update(old.id, cmd); }
  }
  // "a pine" that became "a pineapple": take the wrong one away again
  if (final) for (const [sig, d] of p.done) if (d.id && !now.has(sig) && performance.now() - d.t < 2500) stage.drop(d.id);
  p.final = final;

  if (mode === 'deck') {
    p.text = text; const fresh = text.split(/\s+/).slice(cut[key] || 0).join(' '), t = performance.now();
    const m = settled ? null : follower.hear(fresh, at, $('follow').value, t);
    if (m) { show(m.slide); if (final) return; }
    else if (final) follower.commit(fresh, t);
    if ($('spot').checked && $('follow').value !== 'off') { const k = follower.point(at, text.split(/\s+/).slice(cut[key] || 0).join(' ')); if (k >= 0) spotlight(k); }
  }
}
function cutLive() { for (const k in pieces) if (!pieces[k].final && pieces[k].text) cut[k] = pieces[k].text.split(/\s+/).length; }

function words() {
  const all = (spoken + ' ' + live).trim().split(/\s+/).filter(Boolean), alone = $('stage').classList.contains('alone'), max = Math.max(6, Math.round((mode === 'deck' ? 16 : alone ? 22 : 18) / (mode === 'deck' ? Math.min(look.size, 1.35) : look.size ** 1.4)));
  $('said').classList.toggle('soft', !all.length);
  all.length ? write($('said'), all.slice(-max - 3), max) : $('said').textContent = trouble || (want ? T.micTry : T.idle);
}
// Important words are bold. A few words before the visible ones are read too, so a phrase is not cut in half.
function write(el, list, max) {
  const hit = marked(list), from = Math.max(0, list.length - max); el.replaceChildren();
  for (let i = from; i < list.length; i++) { const same = i > from && hit[i] && hit[i - 1]; if (i > from) (same ? el.lastChild : el).append(' '); if (same) el.lastChild.append(list[i]); else if (hit[i]) { const b = document.createElement('b'); b.textContent = list[i]; el.append(b); } else el.append(list[i]); }
}

// ---------- how the words look ----------
const INKS = ['#ffffff', '#111111', '#c8102e', '#ffd23f', '#1c3f94'], PAPERS = ['#c8102e', '#ffffff', '#111111', '#1c3f94', '#14532d'], SIZES = [.75, 1, 1.35, 1.75];
const light = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((a, x, i) => a + x * [.2126, .7152, .0722][i], 0);
const clear = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05) >= 3.5; };
function setLook(change) {
  Object.assign(look, change); if (!clear(look.ink, look.paper)) look.ink = clear('#ffffff', look.paper) ? '#ffffff' : '#111111';
  mem.set('look', JSON.stringify(look)); const st = document.documentElement.style; st.setProperty('--size', look.size); st.setProperty('--word', look.ink); st.setProperty('--paper', look.paper); looks();
}
function looks() {
  const b = (on, f) => { const x = document.createElement('button'); x.setAttribute('aria-pressed', on); x.onclick = () => { const box = x.parentElement.id, i = [...x.parentElement.children].indexOf(x); f(); $(box).children[i].focus({preventScroll: true}); }; return x; };
  const dot = (c, k) => { const x = b(look[k] === c, () => setLook({[k]: c})); x.className = 'dot'; x.style.setProperty('--c', c); x.title = T.colors[c]; x.setAttribute('aria-label', T.colors[c]); return x; };
  $('sizes').replaceChildren(...SIZES.map((v, i) => { const x = b(look.size === v, () => setLook({size: v})); x.textContent = T.sizes[i]; return x; }));
  $('inks').replaceChildren(...INKS.map(c => { const x = dot(c, 'ink'); x.disabled = !clear(c, look.paper); return x; })); $('papers').replaceChildren(...PAPERS.map(c => dot(c, 'paper')));
  const l = T.sample.split(' '); write($('sampleT'), l, l.length);
}
let look = {size: 1, ink: '#ffffff', paper: '#c8102e'};
try { const l = JSON.parse(mem.get('look')); if (l && SIZES.includes(l.size) && INKS.includes(l.ink) && PAPERS.includes(l.paper)) look = l; } catch {}
let marked = () => [];
const boldList = l => mem.get('bold-' + l) ?? Talk.IMPORTANT[l];
function learnBold() { marked = Talk.marker(boldList('ar'), boldList('en')); looks(); }
$('bold').oninput = () => { mem.set('bold-' + lang, $('bold').value); learnBold(); };
$('boldReset').onclick = () => { $('bold').value = Talk.IMPORTANT[lang]; $('bold').oninput(); };

function caps() {                            // words heard while they are hidden never appear later
  const on = $('cap').checked; $('words').hidden = !on; $('capOff').hidden = on; for (const k in pieces) { const p = pieces[k]; if (p.final) continue; const n = (p.visible || '').split(/\s+/).filter(Boolean).length; if (!on) p.from ??= n; else p.to = n; }
  if (!on && live) { spoken = (spoken + ' ' + live).slice(-600); live = ''; for (const k in pieces) if (!pieces[k].final) pieces[k].said = true; } stage.draw(); words();
}
function caption(p) {                        // the words of one stretch that may be seen
  const w = (p.visible || '').split(/\s+/).filter(Boolean), on = $('cap').checked; if (p.from == null) return on ? w.join(' ') : ''; return [...(p.said ? [] : w.slice(0, p.from)), ...(on && p.to != null ? w.slice(p.to) : [])].join(' ');
}
function type(text) { if (!text.trim()) return; const k = 'typed' + Math.random(); heard(k, text, true); const shown = caption(pieces[k]); delete pieces[k]; spoken = (spoken + ' ' + shown).slice(-600); words(); }

// ---------- microphone ----------
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;

// Which microphone: he picks one and sees it react. Chrome and Edge 135+ can listen to a chosen one; older ones use the system default.
const canPick = +(/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] >= 135;
const chosen = () => { try { return JSON.parse(mem.get('mic')) || null; } catch { return null; } };
let test = null, testNo = 0, source = null;     // source: the stream kept open during a talk
const grab = id => navigator.mediaDevices.getUserMedia({audio: id ? {deviceId: {exact: id}} : true});
const free = s => s && s.getTracks().forEach(t => t.stop());
function endCheck() { bugs.stop(); testNo++; if (test) { free(test.stream); test.ctx.close(); cancelAnimationFrame(test.frame); test = null; } $('meter').hidden = true; $('check').textContent = T.check; }
async function check(id) {
  endCheck(); endWords(); const turn = testNo; $('micSay').textContent = '';
  let stream; try { stream = await grab(id); } catch (e) {
    if (turn !== testNo) return;
    if (id) { mem.set('mic', ''); return check(); }
    $('micSay').textContent = e.name === 'NotFoundError' ? T.noDev : T.micNo; return;
  }
  if (turn !== testNo) { free(stream); return; }
  const track = stream.getAudioTracks()[0], ctx = new AudioContext(), an = ctx.createAnalyser(), data = new Float32Array(an.fftSize = 1024); ctx.createMediaStreamSource(stream).connect(an);
  test = {stream, ctx, frame: 0}; $('check').textContent = T.checkOff; $('meter').hidden = false; $('micSay').textContent = T.micTry;
  const here = track.getSettings().deviceId, list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); if (turn !== testNo) return;
  $('dev').replaceChildren(...list.map(d => new Option(d.label, d.deviceId, false, d.deviceId === here))); $('devL').hidden = false; $('dev').disabled = !canPick;
  if (id && canPick) mem.set('mic', JSON.stringify({id, name: track.label}));
  let level = 0, loud = 0, said = false; const t0 = performance.now();
  const step = () => {
    if (turn !== testNo) return; an.getFloatTimeDomainData(data);
    const rms = Math.sqrt(data.reduce((a, x) => a + x * x, 0) / data.length); level = Math.max(rms, level * .9); $('meter').firstElementChild.style.width = Math.min(100, Math.sqrt(level) * 180) + '%';
    if (rms > .02) loud++;
    if (!said && loud > 6) { said = true; $('micSay').textContent = T.micOk(track.label) + (canPick ? '' : ' ' + T.micOld); } else if (!said && performance.now() - t0 > 6000) $('micSay').textContent = T.micQuiet(track.label);
    test.frame = requestAnimationFrame(step);
  };
  track.onended = () => { if (turn === testNo) { endCheck(); $('micSay').textContent = T.noDev; } };
  step();
}
$('check').onclick = () => test ? (endCheck(), $('micSay').textContent = '') : check(chosen()?.id);
$('dev').onchange = () => check($('dev').value);
if (!navigator.mediaDevices?.getUserMedia) $('micPart').hidden = true;

let rec = null, want = false, session = 0, fails = 0, wait = null;
function say(msg) { $('hint').textContent = msg || ''; }
function micLook(voice) { try { if (!$('stage').hidden) sessionStorage.setItem('voice-want', want ? 1 : ''); } catch {} $('mic').classList.toggle('on', want); $('mic').classList.toggle('voice', !!voice); $('mic').setAttribute('aria-pressed', want); $('copy').textContent = T.copy; $('micT').textContent = want ? T.stop : T.start; if (!spoken && !live) words(); }
function listen() {
  if (!Rec) { denied(); return; }
  $('blocked').hidden = true; want = true; fails = 0; say(''); micLook(); endCheck(); wake(); watch(); openMic();
}
async function openMic() {                    // use the microphone he chose, if it is still there
  const m = canPick && chosen(), turn = ++session; free(source); source = null;
  if (m) {
    let s = null; try { s = await grab(m.id); } catch { if (turn === session) say(T.micGone(m.name)); }
    if (turn !== session || !want) { free(s); return; }
    source = s;
    if (s) { say(T.micOn(m.name)); s.getAudioTracks()[0].onended = () => { if (source === s) { source = null; say(T.micGone(m.name)); wake(); if (want) { reconnect(); openEar(); } } }; }
  }
  connect(); openEar();
}
// The recorded words are recognised here, on this computer, next to the online speech service.
let ear = null, earNo = 0, model = null, chat = null;   // chat: ten seconds of his ordinary speech, so that ordinary words are not taken for picture words
function learnWords() { try { model = chat && Spot.learn(mine.filter(m => m.takes).map(m => ({id: m.id, takes: m.takes})), chat); } catch (e) { console.error(e); model = null; } }
function tap(stream, hear) {                 // hands over the sound of a stream, 16,000 samples a second
  const ctx = new AudioContext({sampleRate: Spot.RATE}), node = ctx.createScriptProcessor(1024, 1, 1), from = ctx.createMediaStreamSource(stream); node.onaudioprocess = e => hear(e.inputBuffer.getChannelData(0)); from.connect(node); node.connect(ctx.destination); ctx.resume();
  const nudge = () => ctx.state === 'suspended' && ctx.resume(); addEventListener('pointerdown', nudge); addEventListener('keydown', nudge);   // after a reload Chrome waits for a click or a key
  return () => { removeEventListener('pointerdown', nudge); removeEventListener('keydown', nudge); node.onaudioprocess = null; from.disconnect(); node.disconnect(); ctx.close(); };
}
function deaf() { earNo++; if (ear) { ear.stop(); free(ear.own); ear = null; } }
async function openEar() {
  deaf(); const turn = earNo; if (!model) return; let own = null;
  if (!source) { try { own = await grab(); } catch { return; } if (turn !== earNo || !want) { free(own); return; } }
  const spot = new Spot.Spotter(model, id => { const m = mine.find(x => x.id === id); if (m && want) pop(m); });
  const mine_ = ear = {own, beat: Date.now()}; ear.stop = tap(own || source, x => { mine_.beat = Date.now(); spot.push(x); }); if (own) own.getAudioTracks()[0].onended = () => { if (want) setTimeout(() => want && openEar(), 1000); };
}
// Never fail silently: work out what is missing (permission, sound or words) and say it in large text.
let since = 0, soundAt = 0, wordAt = 0, startAt = 0, down = false, guard = null, tickAt = 0, lastAt = 0;
const tongue = () => $('hear').value.startsWith('ar') ? T.ar : T.en;
function fault(msg) { if (msg === trouble) return; trouble = msg; say(msg); words(); if (msg) wake(); }
function watch() {
  clearInterval(guard); since = tickAt = lastAt = Date.now(); soundAt = wordAt = startAt = 0; down = false; fault('');
  guard = setInterval(() => {
    if (!want) return; const now = Date.now(), last = Math.max(since, wordAt), slept = now - tickAt > 15000 && document.visibilityState === 'visible'; tickAt = now;
    if (slept) { lastAt = now; reconnect(); openEar(); return; }                  // the laptop was asleep
    if (ear && now - ear.beat > 6000 && document.hasFocus() && navigator.userActivation?.hasBeenActive !== false) { ear.beat = now; openEar(); }
    if (wordAt && !down && now - lastAt > 25000) { lastAt = now; reconnect(); return; }   // the speech service sometimes stops without saying so
    if (down) return;
    if (!startAt) { if (now - since > 4000 && !fails && !ear) fault(T.wAsk); return; }
    if (wordAt) return;                       // it has worked once, so silence is just silence
    if (soundAt && now - soundAt > 7000) { if (source) { free(source); source = null; soundAt = 0; since = now; mem.set('mic', ''); reconnect(); openEar(); } else fault(T.wWords(tongue())); }   // a chosen microphone that gives no words: try the default one
    else if (!soundAt && now - Math.max(last, startAt) > 7000) fault(T.wQuiet(source && source.getAudioTracks()[0].label));
  }, 1000);
}
function reconnect() { session++; clearTimeout(wait); try { rec && rec.abort(); } catch {} wait = setTimeout(() => { if (want) connect(); }, 300); }
function connect() {
  clearTimeout(wait); const id = ++session, r = rec = new Rec(); let began = 0, problem = '';
  r.lang = $('hear').value; r.continuous = true; r.interimResults = true;
  r.onstart = () => { began = lastAt = Date.now(); startAt ||= began; if (trouble === T.wAsk) fault(''); };
  r.onsoundstart = () => { if (id === session) { soundAt ||= Date.now(); if (trouble === T.noDevYet) { fault(''); down = false; } if (trouble && !wordAt && trouble.length && startAt) fault(''); } };
  r.onspeechstart = () => { if (id === session) { soundAt ||= Date.now(); micLook(true); if (!$('hint').textContent) say(T.idleTalk); } };
  r.onspeechend = () => { if (id === session) micLook(false); };
  r.onresult = e => {
    if (id !== session) return; fails = 0; down = false; wordAt = lastAt = Date.now(); if (trouble === T.noDevYet) fault(''); if (trouble) fault(''); if ([T.noNet, T.noNetPics, T.idleTalk].includes($('hint').textContent)) say(''); let now = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const x = e.results[i], text = x[0].transcript, key = id + ':' + i;
      if (pieces[key]?.final) continue;
      heard(key, text, x.isFinal); if (x.isFinal) { spoken = (spoken + ' ' + caption(pieces[key])).slice(-600); }
    }
    for (let i = 0; i < e.results.length; i++) if (!e.results[i].isFinal) now += ' ' + (pieces[id + ':' + i] ? caption(pieces[id + ':' + i]) : '');
    live = now.trim(); words(); wake();
  };
  r.onerror = e => { problem = e.error; };
  r.onend = () => {
    if (id !== session) return;
    if (live) { spoken = (spoken + ' ' + live).slice(-600); live = ''; }   // cut off mid-sentence: keep the words
    pieces = {}; cut = {}; micLook(false); if (!want) return;
    if (problem === 'not-allowed' || problem === 'service-not-allowed') { want = false; micLook(); denied(); return; }
    if (problem === 'audio-capture') { fault(T.noDevYet); down = true; wait = setTimeout(() => { if (want) connect(); }, 3000); return; }   // unplugged: carry on when it is back
    if (problem === 'language-not-supported') { want = false; micLook(); say(T.noLang); return; }
    if (problem === 'network') { fails++; if (!wordAt && fails >= 2 && !ear && navigator.onLine) { hush(); denied(T.wNet); return; } down = true; if (trouble) fault(''); say(ear ? T.noNetPics : T.noNet); wake(); }
    else if (began && Date.now() - began < 1000) fails++;
    wait = setTimeout(() => { if (want) connect(); }, Math.min(8000, 200 * 2 ** Math.min(fails, 6)));   // browsers stop after a silence, so start again
  };
  try { source ? r.start(source.getAudioTracks()[0]) : r.start(); } catch { fails++; wait = setTimeout(() => { if (want) connect(); }, 1000); }
}
function hush() { want = false; clearInterval(guard); trouble = ''; deaf(); free(source); source = null; clearTimeout(wait); clearTimeout(timer); const r = rec; rec = null; session++; try { r && r.abort(); } catch {} pieces = {}; cut = {}; if (live) { spoken += ' ' + live; live = ''; } micLook(); }
function denied(why) { $('why').textContent = why || T.noMic; $('blocked').hidden = false; more(false); wake(); }
addEventListener('online', () => { if (want && down) { fails = 0; reconnect(); } });
navigator.mediaDevices?.addEventListener?.('devicechange', () => { if (want && ((canPick && chosen() && !source) || trouble === T.noDevYet)) { clearTimeout(replug); replug = setTimeout(() => { if (want) { try { rec && rec.abort(); } catch {} openMic(); } }, 700); } });   // his microphone is back
let replug = null, lock = null;
async function awake() { try { if (!$('stage').hidden && document.visibilityState === 'visible' && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch {} }   // the screen stays on during a talk
document.addEventListener('visibilitychange', awake);
$('copy').onclick = async () => { const u = window.claude ? LINK : location.href; try { await navigator.clipboard.writeText(u); $('copy').textContent = T.copied; } catch { $('blockedL').textContent = u; } };
$('typeI').onclick = () => { $('blocked').hidden = true; more(true); };

// ---------- stage controls ----------
let rest = null;
function wake() { $('stage').classList.remove('quiet'); clearTimeout(rest); rest = setTimeout(() => { if (want && $('more').hidden && !$('bar').contains(document.activeElement?.matches(':focus-visible') ? document.activeElement : null) && !trouble && ![T.noNet, T.noNetPics].includes($('hint').textContent)) $('stage').classList.add('quiet'); }, 3500); }
function more(open) { $('more').hidden = !open; $('moreB').setAttribute('aria-expanded', open); wake(); if (open) $('typed').focus({preventScroll: true}); }
function enter(m, start) {
  endCheck(); endWords(); instant = {}; reciter.reset(); $('blocked').hidden = true;
  mode = m; at = 0; spoken = live = ''; pieces = {}; cut = {}; stage.past = []; stage.groups = []; stage.bg = null; stage.side = m === 'deck'; show_.fresh(); pictures(true);   // beside the text, not over it
  $('stage').hidden = false; $('home').hidden = true; $('stage').classList.toggle('deck', m === 'deck'); document.querySelectorAll('.deckOnly').forEach(e => { e.hidden = m !== 'deck'; });
  $('deck').replaceChildren(); more(false); say('');
  if (m === 'deck') {
    follower = new Talk.Follower(deck.slides);
    for (const s of deck.slides) { const h = document.createElement('div'); h.className = 'hold'; h.append(face(s).cloneNode(true)); $('deck').append(h); }
    show(0); fit();
  }
  try { sessionStorage.setItem('voice-on', m); } catch {} awake();
  helpList(); caps(); words(); micLook(); start ? listen() : wake();
}
function leave() { show_.fresh(); if (trouble) $('micPart').open = true; hush(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); clearTimeout(rest); try { lock && lock.release(); } catch {} lock = null; $('stage').hidden = true; $('home').hidden = false; try { for (const k of ['voice-on', 'voice-at', 'voice-want']) sessionStorage.removeItem(k); } catch {} mini.draw(); }
$('goFree').onclick = () => enter('free', true); $('goDeck').onclick = () => enter('deck', true); $('close').onclick = leave;
$('mic').onclick = () => { want ? hush() : listen(); $('mic').blur(); };
$('undo').onclick = () => { undo(); $('undo').blur(); }; $('clear').onclick = () => { wipe(); spoken = ''; words(); $('clear').blur(); };
$('prev').onclick = () => { show(at - 1); $('prev').blur(); }; $('next').onclick = () => { show(at + 1); $('next').blur(); };
$('moreB').onclick = () => more($('more').hidden); $('cap').onchange = caps; $('spot').onchange = () => spotlight(-1); $('pics').onchange = () => pictures($('pics').checked); $('fx').onchange = () => { if (!$('fx').checked) show_.s.clear(); };
$('full').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen?.(); p && p.catch(() => {}); $('full').blur(); };
$('hear').onchange = () => { micLook(); mem.set('hear', $('hear').value); if (want) { hush(); listen(); } };
$('typed').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { type(e.target.value); e.target.value = ''; } };
for (const x of ['pointermove', 'pointerdown', 'focusin']) $('stage').addEventListener(x, wake);
addEventListener('keydown', e => {
  if ($('stage').hidden || e.target.matches('input,select')) { if (e.key === 'Escape' && !$('more').hidden) more(false); return; }
  if (e.target.matches('button') && (e.key === ' ' || e.key === 'Enter')) return;
  // P, or the blank-screen button of a clicker (it sends B or a full stop). By key position, so the keyboard may be in Arabic.
  if (['KeyP', 'KeyB', 'Period'].includes(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { e.preventDefault(); pictures(!$('pics').checked); return; }
  if (e.code === 'KeyW' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { e.preventDefault(); $('cap').checked = !$('cap').checked; caps(); return; }
  const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);   // number keys show his pictures, and hide them again
  if (digit && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { const x = texts[digit[1] - 1]; if (x) show_.s.now && show_.s.now.id === 'text' + x.id ? show_.s.hide() : present(x, true); e.preventDefault(); return; }
  if (digit && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { const m = mine[digit[1] - 1], g = m && stage.find('my:' + m.id); if (g) { stage.keep(); stage.drop(g.id); } else if (m) pop(m); e.preventDefault(); return; }
  const f = {ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1}[e.key];
  if (f && mode === 'deck') { e.preventDefault(); show(at + f); } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); } else if (e.key === 'Escape') { if (!$('more').hidden) more(false); }
});

// ---------- preparing a talk ----------
const loaded = {};
const lib = u => loaded[u] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete loaded[u]; no(Object.assign(new Error('lib'), {say: 'lib'})); }; document.head.append(s); });

const read = async f => /\.pdf$/i.test(f.name) ? (await lib('pdf.min.js'), Deck.readPdf(f)) : (await lib('jszip.min.js'), Deck.readPptx(f));
const face = s => s.exact || s.node;
let busy = 0;
async function openDeck(file, cues, exact) {
  const turn = ++busy, err = $('deckErr'); err.hidden = true;
  if (/\.ppt$/i.test(file.name)) { err.textContent = T.old; err.hidden = false; return; }
  $('pickT').textContent = T.reading;
  try {
    const d = await read(file); if (turn !== busy) return;
    const own = Talk.distinctive(d.slides); d.slides.forEach((s, i) => { s.cues = cues && cues[i] != null ? cues[i] : own[i]; });
    deck = {...d, name: file.name, file}; if (exact) await addExact(exact, true);
    if (turn === busy) { prepared(); if (!cues && !(await save())) { err.textContent = T.savedNo; err.hidden = false; } }
  } catch (e) { if (turn === busy) { console.error(e); err.textContent = e.say ? T[e.say] : T.bad; err.hidden = false; } }
  finally { if (turn === busy) $('pickT').textContent = T.deckB; }
}
async function addExact(file, quiet) {
  const box = $('exactT'); box.textContent = T.reading;
  try {
    await lib('pdf.min.js'); const p = await Deck.readPdf(file);
    if (p.slides.length !== deck.slides.length) { box.textContent = T.exactBad(p.slides.length, deck.slides.length); return; }
    deck.slides.forEach((s, i) => { s.exact = p.slides[i].node; }); deck.w = p.w; deck.h = p.h; deck.exact = file; if (!quiet) { prepared(); save(); }
  } catch (e) { console.error(e); box.textContent = e.say ? T[e.say] : T.bad; }
}
const save = () => store.set('deck', deck && {file: deck.file, name: deck.name, exact: deck.exact || null, cues: deck.slides.map(s => s.cues)});
let later = null;
function prepared() {
  $('ready').hidden = !deck; if (!deck) return;
  $('deckName').textContent = deck.name.replace(/\.(pptx|pdf)$/i, '');
  const bad = deck.exact ? [] : deck.slides.map((s, i) => s.missing.length ? i + 1 : 0).filter(Boolean);
  $('lost').hidden = !bad.length; $('lostT').textContent = bad.length ? T.lost(bad.join(lang === 'ar' ? '، ' : ', ')) : '';
  const pdf = /\.pdf$/i.test(deck.name); $('exact').closest('.row').hidden = pdf; $('exactT').textContent = deck.exact ? T.exactOn : T.exactP;
  $('cues').replaceChildren(...deck.slides.map((s, i) => {
    const r = document.createElement('div'), th = document.createElement('div'), n = face(s).cloneNode(true), k = 200 / deck.w; th.className = 'thumb'; th.style.cssText = `width:200px;height:${deck.h * k}px`; n.style.transform = `scale(${k})`; th.append(n);
    const b = document.createElement('div'), h = document.createElement('h3'), l = document.createElement('label'), c = document.createElement('span'), q = document.createElement('input');
    h.textContent = `${i + 1}. ${s.title || T.slide}`; h.dir = 'auto'; c.className = 'grey'; c.textContent = T.cue; q.type = 'text'; q.id = 'cue' + i; q.dir = 'auto'; q.value = s.cues; q.oninput = () => { s.cues = q.value; clearTimeout(later); later = setTimeout(save, 500); };
    l.append(c, q); b.append(h, l); r.append(th, b); return r;
  }));
}
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) { await openDeck(f); if (deck && deck.file === f) $('ready').scrollIntoView({behavior: 'smooth'}); } };
$('exact').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) addExact(f); };
$('dropDeck').onclick = () => { deck = null; busy++; prepared(); store.set('deck', null); };

// ---------- own pictures ----------
const saveMine = () => store.set('mine', mine.map(({id, name, blob, takes}) => ({id, name, blob, takes})));
let taking = null, takeNo = 0;               // taking: {m, stream, stop} while recording a word, or trying them all (no m)
function endWords(msg) { takeNo++; if (taking) { taking.stop && taking.stop(); free(taking.stream); taking = null; } $('mineSay').textContent = msg || ''; myList(); }
async function hearWords(m, hear) {
  const again = taking && taking.m === m; endWords(); endCheck(); if (again) return; const turn = takeNo; taking = {m}; myList(); let s = null;
  for (const id of [chosen()?.id, null]) { if (s) break; try { s = await grab(id); } catch {} }
  if (turn !== takeNo) { free(s); return; } if (!s) { endWords(T.micNo); return; }
  Object.assign(taking, {stream: s, stop: tap(s, hear)}); $('mineSay').textContent = m === 'chat' ? T.talkN(10) : m ? T.recN(m.name, 1) : T.tryNow;
}
function record(m) {
  const taker = new Spot.Taker(), takes = [];
  hearWords(m, x => { const w = taker.push(x); if (!w || !taking) return; takes.push(w); if (takes.length < 3) { $('mineSay').textContent = T.recN(m.name, takes.length + 1); return; } m.takes = takes; learnWords(); saveMine(); endWords(); if (!chat) recordChat(); });
}
function recordChat() {
  const front = new Spot.Front(), gate = new Spot.Gate(), parts = []; let loud = 0, left = 10;
  hearWords('chat', x => { if (!taking) return; parts.push(Float32Array.from(x)); for (const w of front.push(x)) loud += gate.push(w[Spot.CEP]); const n = Math.max(0, Math.ceil((900 - loud) / 90)); if (n !== left) { left = n; $('mineSay').textContent = T.talkN(n); } if (!n) { const all = new Float32Array(parts.length * parts[0].length); parts.forEach((q, i) => all.set(q, i * q.length)); chat = Spot.both(all.slice(-18 * Spot.RATE)); store.set('chat', chat); learnWords(); endWords(); } });
}
$('chatB').onclick = recordChat;
function tryWords() {
  const spot = new Spot.Spotter(model, id => { const i = mine.findIndex(x => x.id === id); if (i < 0) return; $('mineSay').textContent = mine[i].name; [...$('mine').children].forEach((r, k) => r.classList.toggle('hit', k === i)); });
  hearWords(null, x => spot.push(x));
}
$('tryMine').onclick = tryWords;
function myList() {
  $('chatB').hidden = !mine.some(m => m.takes); $('chatB').textContent = taking && taking.m === 'chat' ? T.recStop : chat ? T.talkA : T.talkB; $('chatB').className = chat ? '' : 'main';
  $('tryMine').hidden = !model; $('tryMine').textContent = taking && !taking.m ? T.tryStop : T.tryMine;
  $('mine').replaceChildren(...mine.map((m, i) => {
    const el = (t, x) => { const e = document.createElement(t); e.textContent = x || ''; return e; }, r = el('div'), im = new Image(), q = el('input'), x = el('button', T.remove), d = el('div'), b = el('button', taking && taking.m === m ? T.recStop : m.takes ? T.recA : T.recB), w = model && model.W.find(k => k.id === m.id); im.src = m.url; im.alt = '';
    q.type = 'text'; q.id = 'pic' + m.id; q.dir = 'auto'; q.value = m.name; q.setAttribute('aria-label', T.name); q.placeholder = T.name; q.oninput = () => { m.name = q.value; learn(); clearTimeout(later); later = setTimeout(saveMine, 500); };
    x.onclick = () => { mine = mine.filter(y => y !== m); URL.revokeObjectURL(m.url); learn(); learnWords(); endWords(); saveMine(); }; if (!m.takes) b.className = 'main'; b.onclick = () => record(m);
    d.className = 'do'; d.append(b, el('span', !m.takes ? T.recNo : !chat ? T.needTalk : w && w.own > w.max * .8 ? T.recFar : w && (w.short || w.clear < 1.8 || w.far < .13) ? T.recNear : T.recOk)); if (i < 9) { const k = el('span', T.key(i + 1)); k.className = 'grey'; d.append(k); } r.append(im, q, x, d); return r;
  }));
}
$('photos').onchange = e => { for (const f of e.target.files) mine.push({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), blob: f, url: URL.createObjectURL(f)}); e.target.value = ''; learn(); endWords(); saveMine(); };

// ---------- prepared texts ----------
const saveTexts = () => store.set('texts', texts.map(({id, name, text, blob}) => ({id, name, text, blob}))), newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let textLater = null;
function textsChanged() { reciter.set(texts); clearTimeout(textLater); textLater = setTimeout(saveTexts, 400); textNotes(); }
function textNotes() { [...$('texts').children].forEach((r, i) => { const x = texts[i], n = Talk.foldName(x.name); r.querySelector('.warn').textContent = !x.blob && !x.text.trim() ? T.textNone : n && texts.some(y => y !== x && Talk.foldName(y.name) === n) ? T.textTwo : ''; }); }
function textList() {
  $('texts').replaceChildren(...texts.map((x, i) => {
    const r = document.createElement('div'), q = document.createElement('input'), a = document.createElement('textarea'), b = document.createElement('button'), n = document.createElement('span'), k = document.createElement('span'), d = document.createElement('div');
    q.type = 'text'; q.dir = 'auto'; q.value = x.name; q.placeholder = T.textN; q.setAttribute('aria-label', T.textN); q.oninput = () => { x.name = q.value; textsChanged(); };
    a.rows = x.blob ? 2 : 4; a.dir = 'auto'; a.value = x.text; a.spellcheck = false; a.placeholder = x.blob ? T.textS : T.textW; a.setAttribute('aria-label', a.placeholder); a.oninput = () => { x.text = a.value; textsChanged(); };
    b.textContent = T.remove; b.onclick = () => { texts = texts.filter(y => y !== x); if (x.url) URL.revokeObjectURL(x.url); textList(); textsChanged(); }; n.className = 'warn err'; k.className = 'grey'; if (i < 9) k.textContent = T.shift(i + 1);
    d.className = 'row'; d.append(b, k, n); if (x.url) { const im = new Image(); im.src = x.url; im.alt = ''; r.append(im); } r.append(q, a, d); return r;
  })); textNotes();
}
const WAITS = [10, 20, 40, 100000];
function waits() { const v = +mem.get('pause') || 20; reciter.pause = v * 1000; $('pause').replaceChildren(...WAITS.map((w, i) => new Option(T.waits[i], w, false, w === v))); }
$('pause').onchange = () => { mem.set('pause', $('pause').value); waits(); };
$('addText').onclick = () => { texts.push({id: newId(), name: '', text: ''}); textList(); $('texts').lastChild.querySelector('input').focus(); };
$('textPics').onchange = e => { for (const f of e.target.files) texts.push({id: newId(), name: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), text: '', blob: f, url: URL.createObjectURL(f)}); e.target.value = ''; textList(); textsChanged(); };

// ---------- bug reports (bugs.js comes from /bug-reports) ----------
const bugs = BugReport.mount($('bugs'), {tool: 'Voice presentation', lang: () => lang, facts: () => VERSION, send: BugReport.toClaude});

// ---------- language ----------
function helpList() { $('help').replaceChildren(...[...T.say, ...(mode === 'deck' ? T.sayDeck : [])].map(s => { const l = document.createElement('li'); l.textContent = s; return l; })); }
function speak(l, first) {
  lang = l; T = W[l]; document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = T.title;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $('lang').textContent = T.other; $('lang').lang = l === 'ar' ? 'en' : 'ar';
  $('hear').value = first && mem.get('hear') || (l === 'ar' ? 'ar-KW' : 'en-US'); if (!$('hear').value) $('hear').value = 'ar-KW';
  $('try').replaceChildren(...T.tryIt.map(s => { const b = document.createElement('button'); b.textContent = s; b.onclick = () => perform(mini, s); return b; }));
  $('bold').value = boldList(l); learnBold(); $('deckErr').hidden = true; endCheck(); endWords(); $('micSay').textContent = ''; helpList(); micLook(); prepared(); myList(); words(); bugs.redraw(); textList(); waits();
}
$('lang').onclick = () => { const l = lang === 'ar' ? 'en' : 'ar'; mem.set('lang', l); mem.set('hear', l === 'ar' ? 'ar-KW' : 'en-US'); speak(l); };

// ---------- installed copy (only where dev/build-install.js added the parts for it) ----------
let offer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; $('install').hidden = false; });
addEventListener('appinstalled', () => { $('install').hidden = true; });
$('install').onclick = async () => { const o = offer; offer = null; $('install').hidden = true; if (o) await o.prompt(); };
if (document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.storage?.persist?.(); }

// ---------- start ----------
setLook({}); speak(mem.get('lang') === 'en' ? 'en' : 'ar', true);
perform(mini, T.tryIt[0]);
(async () => {
  const x = await store.get('texts'); if (Array.isArray(x) && !texts.length) { texts = x.map(y => ({...y, url: y.blob && URL.createObjectURL(y.blob)})); reciter.set(texts); textList(); }
  chat = await store.get('chat'); const m = await store.get('mine'); if (Array.isArray(m)) { mine = m.map(x => ({...x, url: URL.createObjectURL(x.blob)})); learn(); learnWords(); myList(); }
  const d = await store.get('deck'); if (d && d.file && !deck) await openDeck(d.file, d.cues, d.exact);
  // Allowing the microphone reloads the page, so go back to where he was.
  let on = null; try { on = sessionStorage.getItem('voice-on'); } catch {} if (on === 'free' || (on === 'deck' && deck)) {
    let slide = 0, was = false, ok = false; try { slide = +sessionStorage.getItem('voice-at') || 0; was = !!sessionStorage.getItem('voice-want'); } catch {}
    try { ok = (await navigator.permissions.query({name: 'microphone'})).state === 'granted'; } catch {}
    enter(on, was && ok); if (on === 'deck' && slide) show(slide, 'undo');
  }
})();
}
