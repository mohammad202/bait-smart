/* =====================================================================
   شاشة سمارت (محادثة) + مود البيت — بنفس تصميم النماذج
   ===================================================================== */
'use strict';
let CHAT = [];   // {who:'me'|'ai', text, steps?}

/* كل رد من المساعد ينحفظ في المحادثة */
(function hookReply() {
  const orig = window.reply;
  if (typeof orig !== 'function') return;
  window.reply = function (heard, text) {
    if (heard) CHAT.push({ who: 'me', text: String(heard) });
    CHAT.push({ who: 'ai', text: String(text) });
    CHAT = CHAT.slice(-12);
    if (route === 'smart' && !playerOn()) render(true);
    return orig(heard, text);
  };
})();

function smartAsk(t) { if (window.__voice) __voice(t); }

function viewSmart() {
  const np = nextPrayer();
  const kids = (family && family.kids || []).slice(0, 3);
  const weekStars = (k) => (k.stars || []).filter((s) => Date.now() - s.at < 7 * 86400000).length;
  const chips = [['film', 'وش نشوف الليلة؟'], ['journal-text', 'ساعدني في الواجب'], ['translate', 'ترجم لي'], ['moon-stars', 'قصة قبل النوم'], ['egg-fried', 'وش نطبخ اليوم؟'], ['book', 'أذكار المساء']];
  const msgs = CHAT.length ? CHAT.map((m) => `<div class="sbub ${m.who}">${esc(m.text)}</div>`).join('')
    : `<div class="shello"><div class="a">هلا! أنا سمارت</div><div class="b">وش أقدر أسوي لكم اليوم؟</div></div>`;
  setTimeout(() => { const c = document.getElementById('schat'); if (c) c.scrollTop = c.scrollHeight; }, 0);
  return `<div class="smart">
    <div class="sbg"></div>
    ${typeof cineRail === 'function' ? cineRail().replace('ri on', 'ri') : ''}
    <header class="ctop"><div class="cbrand">سمارت <span style="opacity:.55;font-weight:400">· مساعد البيت</span></div><div class="sp"></div><div class="ctl">${weather ? `<i class="bi bi-cloud-sun"></i> <b>${weather.t}°</b>` : ''}</div></header>
    <aside class="sside">
      <div class="sstar"><i class="bi bi-stars gstar"></i></div>
      <div class="sstat"><i></i>سمارت جاهز · ${aiKey && aiKey() ? 'ذكاء كامل' : 'أوامر سريعة'}</div>
      <div class="spanel"><div class="k">اليوم</div>
        ${np ? `<div class="srow"><span class="bi-ico"><i class="bi bi-moon-stars"></i></span>${esc(np.ar)} ${fmt12(np.time)}<em>${np.mins != null ? 'بعد ' + np.mins + ' د' : ''}</em></div>` : ''}
        ${weather ? `<div class="srow"><span class="bi-ico"><i class="bi bi-cloud-sun"></i></span>${weather.t}° ${esc(WCODE(weather.code))}${typeof dustAlert === 'function' && dustAlert() ? '<em style="color:#fbbf24">غبار</em>' : ''}</div>` : ''}
        ${kids.map((k) => `<div class="srow"><span class="bi-ico"><i class="bi bi-star-fill" style="color:#fbbf24"></i></span>${esc(k.name)}<em>${weekStars(k)} نجوم</em></div>`).join('')}
      </div>
    </aside>
    <section class="schatw"><div class="schat" id="schat">${msgs}</div>
      <div class="schips">${chips.map(([i, t]) => `<button class="schip" data-nav onclick="smartAsk(${jsq(t)})"><i class="bi bi-${i}"></i> ${esc(t)}</button>`).join('')}</div>
      <div class="sask"><button class="smic" data-nav onclick="voiceSearch()"><i class="bi bi-mic-fill"></i></button><span>اضغط المايك وتكلّم… أو اكتب من ريموت الجوال</span></div>
    </section>
  </div>`;
}

/* ================= مود البيت ================= */
const MODES = [
  { id: 'family', t: 'مساء العائلة', i: 'moon-stars-fill', d: 'صوت هادي ومحتوى عائلي', c: '#fb923c' },
  { id: 'study', t: 'وقت المذاكرة', i: 'book-half', d: 'يقفل الألعاب والتطبيقات ساعة', c: '#a78bfa' },
  { id: 'guests', t: 'جاكم ضيوف', i: 'cup-hot-fill', d: 'شاشة هادية فيها الأدعية والصور', c: '#fbbf24' },
  { id: 'sleep', t: 'وقت النوم', i: 'moon-fill', d: 'يقفل الشاشة لين الصبح', c: '#818cf8' },
  { id: 'friday', t: 'يوم الجمعة', i: 'brightness-alt-high-fill', d: 'يشغّل سورة الكهف', c: '#34d399' },
];
function setMode(id) {
  const m = MODES.find((x) => x.id === id); if (!m) return;
  store.set('mode', id);
  if (id === 'study') startStudy(60);
  else if (id === 'sleep') { store.set('bedUnlock', ''); if (typeof showBedtime === 'function') showBedtime(); }
  else if (id === 'guests') { if (typeof showSaver === 'function') showSaver(); }
  else if (id === 'friday') startMorning();
  if (typeof say === 'function') say('تم تشغيل ' + m.t);
  toast('✓ تم تشغيل «' + m.t + '»');
  if (route === 'modes') render(true);
}
function viewModes() {
  const cur = MODES.find((m) => m.id === store.get('mode', 'family')) || MODES[0];
  const used = todayMinutes();
  // أول دخول: التحديد على المود الحالي بدل أول أيقونة في الشريط (لو فيه فوكس في بطاقة ما نلمسه)
  setTimeout(() => {
    const a = document.activeElement;
    if (route !== 'modes' || (a && a !== document.body && !a.closest('.crail'))) return;
    const c = document.querySelector('.mcard.on'); if (c && typeof focusEl === 'function') focusEl(c);
  }, 0);
  return `<div class="modes">
    ${typeof cineRail === 'function' ? cineRail().replace('ri on', 'ri') : ''}
    <header class="ctop"><div class="cbrand">مود <span style="opacity:.55;font-weight:400">البيت</span></div></header>
    <section class="mhero" style="--mc:${cur.c}"><i class="bi bi-${cur.i} mbig"></i>
      <div class="mpill"><s></s>شغّال الحين</div>
      <div class="k">المود الحالي</div><h2>${esc(cur.t)}</h2><p>${esc(cur.d)}</p></section>
    <div class="mgrid2">${MODES.map((m) => `<button class="mcard ${m.id === cur.id ? 'on' : ''}" data-nav aria-pressed="${m.id === cur.id}" style="--mc:${m.c}" onclick="setMode('${m.id}')"><span class="mic"><i class="bi bi-${m.i}"></i></span><b>${esc(m.t)}</b><span class="md">${esc(m.d)}</span>${m.id === cur.id ? '<em class="mchk"><i class="bi bi-check-lg"></i></em>' : ''}</button>`).join('')}</div>
    <aside class="mside"><div class="k">وقت الشاشة اليوم</div><div class="mdot">${String(Math.floor(used / 60)).padStart(2, '0')}:${String(used % 60).padStart(2, '0')}</div>
      <div class="k" style="margin-top:20px">الحالة</div>
      <div class="srow"><span class="bi-ico"><i class="bi bi-book-half"></i></span>المذاكرة<em>${studyOn && studyOn() ? 'شغّالة' : 'مطفية'}</em></div>
      <div class="srow"><span class="bi-ico"><i class="bi bi-moon-fill"></i></span>وقت النوم<em>${bedtimeActive && bedtimeActive() ? 'الحين' : (settings().bedtime ? fmt12(settings().bedtimeAt || '21:30') : 'مطفي')}</em></div>
    </aside>
  </div>`;
}
try { if (!sessionStorage.getItem('bs_sess')) { sessionStorage.setItem('bs_sess', '1'); store.set('sessionStart', Date.now()); } } catch (e) {}

/* وقت الشاشة اليومي: يجمع كل دقيقة يكون فيها التلفزيون شغال */
function todayMinutes() { const k = 'st_' + new Date().toDateString(); return store.get(k, 0); }
setInterval(() => { if (document.hidden) return; const k = 'st_' + new Date().toDateString(); store.set(k, store.get(k, 0) + 1); }, 60000);
