// A small "Report a problem" section with voice to text, in Arabic and English. No other files needed.
//   const bugs = BugReport.mount(element, { tool: 'Voice presentation', lang: () => 'ar', send: BugReport.toClaude });
//   bugs.redraw();   after the page changes language
// send(text, element) returns 'claude' (reached Claude now) or 'saved' (waits for the next check), or throws.
// When it throws, the person gets a ready message to copy or send on WhatsApp, and nothing typed is lost.
(() => {
const W = {
  ar: { title: 'الإبلاغ عن مشكلة', how: 'اكتب ما حدث، أو اضغط «تحدث» وقله بصوتك.', what: 'ما المشكلة؟', talk: 'تحدث', stop: 'إيقاف', hearing: 'أسمعك الآن.', send: 'إرسال البلاغ', sending: 'جارٍ الإرسال', with: 'يُرسل مع البلاغ: ', noNames: 'يصل البلاغ إلى فريق البرنامج، فلا تكتب أسماء الطلاب.', empty: 'اكتب المشكلة أو قلها أولاً.',
    claude: 'وصل البلاغ إلى Claude.', saved: 'تم إرسال البلاغ. سيُقرأ في الفحص القادم.', failed: 'تعذر الإرسال من هنا. انسخ البلاغ وأرسله إلى من أعطاك البرنامج.', copy: 'نسخ البلاغ', copied: 'تم النسخ', noCopy: 'تعذر النسخ. حدد النص وانسخه.', wa: 'إرسال عبر واتساب',
    denied: 'الميكروفون غير مسموح به هنا. يمكنك الكتابة.', noMic: 'لا يوجد ميكروفون متصل. يمكنك الكتابة.', net: 'خدمة تحويل الصوت لا تعمل الآن. يمكنك الكتابة.', silent: 'لم أسمع شيئًا. حاول مرة أخرى.', noVoice: 'تحويل الصوت إلى نص يعمل في متصفح Google Chrome.', consent: 'لم يُرسل البلاغ، لأن الإذن لم يُعطَ. اضغط إرسال مرة أخرى للسماح.' },
  en: { title: 'Report a problem', how: 'Write what happened, or press Speak and say it.', what: 'What went wrong?', talk: 'Speak', stop: 'Stop', hearing: 'Listening.', send: 'Send report', sending: 'Sending', with: 'Sent with the report: ', noNames: 'The people who make this read the report, so leave out students’ names.', empty: 'Write or say the problem first.',
    claude: 'Claude has your report.', saved: 'Report sent. It will be read at the next check.', failed: 'It could not be sent from here. Copy the report and send it to the person who gave you this.', copy: 'Copy report', copied: 'Copied', noCopy: 'Could not copy. Select the text and copy it.', wa: 'Send on WhatsApp',
    denied: 'The microphone is not allowed here. You can type instead.', noMic: 'No microphone is connected. You can type instead.', net: 'The speech service is not working now. You can type instead.', silent: 'Nothing was heard. Try again.', noVoice: 'Voice to text works in Google Chrome.', consent: 'Not sent, because permission was not given. Press send again to allow it.' }
};
const CSS = `.bug{border-top:1px solid #eadfe1;border-bottom:1px solid #eadfe1;color:#1f1416;text-align:start}.bug *{box-sizing:border-box}.bug summary{cursor:pointer;font-weight:700;font-size:20px;padding:16px 0;min-height:44px}
.bug .bugIn{display:grid;gap:16px;padding-bottom:24px;max-width:680px}.bug p{margin:0;overflow-wrap:anywhere}.bug .bugSoft{color:#6a5d60;font-size:15px}.bug label{display:block;font-weight:700}
.bug textarea{display:block;font:inherit;font-weight:500;width:100%;min-height:112px;margin-top:4px;padding:12px;border:1px solid #6a5d60;border-radius:6px;background:#fff;color:#1f1416;resize:vertical}
.bug .bugRow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.bug button,.bug .bugWa{font:inherit;font-weight:700;min-height:44px;padding:8px 16px;border:0;border-radius:6px;background:#fcedef;color:#c8102e;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.bug button:hover,.bug .bugWa:hover{background:#f7dade;color:#c8102e}.bug .bugGo,.bug button[aria-pressed=true]{background:#c8102e;color:#fff}.bug .bugGo:hover,.bug button[aria-pressed=true]:hover{background:#9d0c24;color:#fff}.bug button:disabled{opacity:.45;cursor:default}
.bug .bugSay{background:#fcedef;padding:12px 16px;border-radius:6px;font-weight:700}.bug :focus-visible{outline:3px solid #1f1416;outline-offset:2px}.bug [hidden]{display:none!important}`;
const Rec = self.SpeechRecognition || self.webkitSpeechRecognition;
const browser = () => { const u = navigator.userAgent, m = /(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/.exec(u.includes('Edg/') ? u.slice(u.indexOf('Edg/')) : u.includes('OPR/') ? u.slice(u.indexOf('OPR/')) : u) || []; return `${{ Edg: 'Edge', OPR: 'Opera', Version: 'Safari' }[m[1]] || m[1] || 'Browser'} ${m[2] || ''}, ${/Windows|Android|iPhone|iPad|Mac|CrOS|Linux/.exec(u) || ''}`; };
const timed = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(Error('timeout'), { code: 'timeout' })), ms))]);

function mount(host, opt) {
  if (!document.getElementById('bugCss')) { const s = document.createElement('style'); s.id = 'bugCss'; s.textContent = CSS; document.head.append(s); }
  const key = 'bug-draft-' + opt.tool;
  let draft = ''; try { draft = localStorage.getItem(key) || ''; } catch (e) { /* no storage here */ }
  host.innerHTML = `<details class="bug"><summary></summary><div class="bugIn"><p data-w="how"></p><label for="bugText"><span data-w="what"></span><textarea id="bugText" dir="auto" maxlength="1500"></textarea></label>
    <div class="bugRow"><button type="button" class="bugMic" aria-pressed="false"></button><button type="button" class="bugGo" data-w="send"></button></div><p class="bugSay" role="status" hidden></p>
    <div class="bugRow bugElse" hidden><button type="button" class="bugCopy"></button><a class="bugWa" target="_blank" rel="noopener" data-w="wa"></a></div><p class="bugSoft"><span></span><bdi dir="ltr"></bdi></p></div></details>`;
  const $ = s => host.querySelector(s), text = $('textarea'), mic = $('.bugMic'), go = $('.bugGo'), box = $('details');
  let rec = null, base = '', said = '', busy = false, copied = false, refused = false;
  const L = () => opt.lang() === 'en' ? 'en' : 'ar', T = k => W[L()][k];
  const facts = () => [opt.tool, L() === 'ar' ? 'Arabic' : 'English', browser(), new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }), ...(opt.facts ? [].concat(opt.facts()) : [])].filter(Boolean).join(' | ');
  const report = () => `Bug report: ${text.value.trim()}\n[${facts()}]`;
  const keep = () => { try { text.value ? localStorage.setItem(key, text.value) : localStorage.removeItem(key); } catch (e) { /* no storage here */ } };
  const say = k => { said = k; const p = $('.bugSay'); p.textContent = k ? T(k) : ''; p.hidden = !k; };
  const other = on => { $('.bugElse').hidden = !on; if (on) $('.bugWa').href = 'https://wa.me/?text=' + encodeURIComponent(report()); };
  function redraw() {
    $('summary').textContent = T('title'); host.querySelectorAll('[data-w]').forEach(e => { e.textContent = T(e.dataset.w); });
    mic.textContent = T(rec ? 'stop' : 'talk'); mic.setAttribute('aria-pressed', !!rec); mic.hidden = !Rec; $('.bugCopy').textContent = T(copied ? 'copied' : 'copy');
    $('.bugSoft span').textContent = `${T('noNames')} ${Rec ? '' : T('noVoice') + ' '}${T('with')}`; $('.bugSoft bdi').textContent = facts();
    go.disabled = busy; say(said);
  }
  const changed = () => { copied = false; keep(); if (!$('.bugElse').hidden) other(true); $('.bugCopy').textContent = T('copy'); };
  function listen() {
    if (rec) { rec.stop(); return; }
    const r = new Rec(); let done = '', failed = '';
    base = text.value.trim(); r.lang = L() === 'en' ? 'en-US' : 'ar-KW'; r.continuous = true; r.interimResults = true;
    r.onresult = e => {
      let live = ''; done = '';
      for (let i = 0; i < e.results.length; i++) { const w = e.results[i][0].transcript.trim(); if (e.results[i].isFinal) done += ' ' + w; else live += ' ' + w; }
      text.value = (base + done + live).trim().slice(0, 1500); changed();
    };
    r.onerror = e => { failed = { 'not-allowed': 'denied', 'service-not-allowed': 'denied', 'audio-capture': 'noMic', 'no-speech': 'silent', aborted: '' }[e.error] ?? 'net'; };
    r.onend = () => { rec = null; said = failed; redraw(); };
    try { r.start(); rec = r; said = 'hearing'; } catch (e) { said = 'net'; }
    redraw();
  }
  async function send() {
    if (busy) return;
    if (!text.value.trim()) { say('empty'); text.focus(); return; }
    // Words still being recognised must not land in the box after it is sent and emptied.
    if (rec) { const r = rec; rec = null; r.onresult = r.onend = r.onerror = null; r.abort(); }
    busy = true; other(false); said = 'sending'; redraw();
    try { const how = await opt.send(report(), box); text.value = ''; keep(); said = how === 'claude' ? 'claude' : 'saved'; refused = false; }
    catch (e) { if (e && e.code === 'consent_required' && !refused) { refused = true; said = 'consent'; } else { said = 'failed'; other(true); } }
    busy = false; redraw();
  }
  mic.onclick = listen; go.onclick = send; text.oninput = changed; text.value = draft;
  // A page can stop the microphone here before it starts listening for itself.
  box.addEventListener('toggle', () => { if (!box.open && rec) rec.stop(); if (box.open) redraw(); });
  // When the section leaves the screen, as when a talk starts, the microphone is let go.
  new IntersectionObserver(l => { if (!l[l.length - 1].isIntersecting && rec) rec.stop(); }).observe(mic);
  $('.bugCopy').onclick = async () => {
    let ok = false; const all = report();
    try { await navigator.clipboard.writeText(all); ok = true; } catch (e) { const t = document.createElement('textarea'); t.value = all; box.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (x) { /* told below */ } t.remove(); }
    copied = ok; if (!ok) said = 'noCopy'; redraw();
  };
  redraw();
  return { redraw, stop: () => { if (rec) rec.stop(); }, listening: () => !!rec };
}

// For claude.ai pages that declare comments and db. Editors reach Claude at once. For others who may save, the report waits in "reports".
async function toClaude(text, el) {
  if (!self.claude || !claude.use) throw Error('not on claude.ai');
  const get = n => timed(claude.use(n), 8000).catch(() => null), c = await get('comments');
  if (c) {
    let can = 'off'; try { can = await timed(c.canSendToClaude(), 8000); } catch (e) { /* try the other way */ }
    if (can === 'available') {
      try { await c.sendToClaude({ anchor: await c.anchorFor(el), text }); return 'claude'; }
      catch (e) { if (e.code !== 'claude_unavailable' && e.code !== 'forbidden' && e.code !== 'thread_limit') throw e; }
    }
  }
  const db = await get('db'); if (!db) throw Error('no way to send');
  await timed(db.doc('reports/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)).set({ text, at: new Date().toISOString() }), 15000);
  return 'saved';
}
self.BugReport = { mount, toClaude };
})();
