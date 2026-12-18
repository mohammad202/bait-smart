/* =====================================================================
   الرئيسية السينمائية (مثل Apple TV): صورة تغطي الشاشة، عنوان كبير،
   شريط مقترحات تحت، وشريط أيقونات رفيع على الجنب
   ===================================================================== */
'use strict';
// مرة وحدة: نخلي السينمائية هي الرئيسية حتى لو كان مختار شكل قديم
try { if (!store.get('cineV2', false)) { store.set('homeStyle', 'cine'); store.set('cineV2', true); } } catch (e) {}
const cineOn = () => store.get('homeStyle', 'cine') === 'cine';
let CINE = { items: [], i: 0, shown: 0, tok: 0 };   // shown = الصورة المعروضة فعلاً، tok = رقم آخر طلب صورة

function cineItems() {
  const cats = CFG.categories || [];
  const railCats = (CFG.homeRails || []).map((id) => cats.find((c) => c.id === id)).filter(Boolean);
  const list = [];
  // أول بطاقة: القرآن الصباح/الجمعة
  list.push({ kind: 'morning', title: isFriday() ? 'سورة الكهف' : 'القرآن ودعاء الصباح', badge: isFriday() ? 'يوم الجمعة' : 'كل يوم بعد الفجر',
    meta: ['القرآن الكريم', 'للجميع', 'بعد الأذان بـ ' + morningOffset() + ' د'], desc: 'يشتغل تلقائياً كل صباح، ونوّروا بيتكم فيه بأي وقت.',
    img: 'https://picsum.photos/id/1036/1920/1080', thumb: 'https://picsum.photos/id/1036/500/280' });
  const seen = new Set();
  railCats.forEach((c) => videosFor(c.channels, 3).slice(0, 2).forEach((v) => {
    if (seen.has(v.v)) return; seen.add(v.v);
    list.push({ kind: 'video', v: v.v, title: v.title, badge: c.title + (isNew(v) ? ' · جديد' : ''), meta: [v.ch || '', ago(v.published)].filter(Boolean),
      img: `https://i.ytimg.com/vi/${v.v}/maxresdefault.jpg`, fb: v.thumb, thumb: `https://i.ytimg.com/vi/${v.v}/mqdefault.jpg` });
  }));
  return list.slice(0, 10);
}

function cineRail() {
  const ic = (cls, label, act, on) => `<button class="ri ${on ? 'on' : ''}" data-nav aria-label="${label}" onclick="${act}"><i class="bi bi-${cls}"></i><span>${label}</span></button>`;
  return `<nav class="crail">
    ${ic('house-door-fill', 'الرئيسية', "go('home')", true)}
    ${ic('collection-play', 'الأقسام', "go('orbit')")}
    ${ic('book', 'القرآن', "go('cat','quran')")}
    ${ic('controller', 'الألعاب', "go('game')")}
    ${ic('search', 'البحث', "go('browse')")}
    ${ic('phone', 'الريموت', "go('remote')")}
    ${ic('sliders', 'مود البيت', "go('modes')")}
    ${ic('mic-fill', 'كاريوكي', "go('karaoke')")}
    ${ic('people-fill', 'جلسة العائلة', "go('party')")}
    <button class="ri ai" data-nav aria-label="سمارت" onclick="go('smart')"><i class="bi bi-stars gstar"></i><span>سمارت</span></button>
    ${ic('gear', 'الإعدادات', "go('settings')")}
  </nav>`;
}

/* التحديد يتحرك فوراً (النص والإطار)، والصورة الكبيرة تتبدل بعد ما تستقر الأسهم (110ms)
   وتتحمّل بالخلفية ثم تظهر بتلاشي ناعم فوق القديمة — بدون وميض أسود وبدون تحميل صور وسيطة */
let cineTimer = 0;
function cineSet(i) {
  const n = CINE.items.length; if (!n) return;
  const ni = ((i % n) + n) % n, prev = CINE.i, info = document.getElementById('cInfo');
  CINE.i = ni;
  if (!info) return;
  if (ni !== prev || info.dataset.i !== String(ni)) {
    info.dataset.i = ni;
    info.innerHTML = cineInfo(CINE.items[ni]);
    const ths = document.querySelectorAll('.cth');
    if (ths[prev]) ths[prev].classList.remove('on');
    if (ths[ni]) { ths[ni].classList.add('on'); try { ths[ni].scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) {} }
  }
  clearTimeout(cineTimer);
  if (CINE.shown === ni) { CINE.tok++; return; }
  cineTimer = setTimeout(() => cineArt(ni), 110);
}
function cineLoad(urls, ok) {
  const u = urls.filter(Boolean); if (!u.length) return;
  const im = new Image(); im.decoding = 'async';
  im.onload = () => ok(im.src);
  im.onerror = () => cineLoad(u.slice(1), ok);
  im.src = u[0];
}
function cineArt(ni) {
  const it = CINE.items[ni], a = document.getElementById('cArt'), b = document.getElementById('cArt2');
  if (!it || !a || !b) return;
  const tok = ++CINE.tok;
  cineLoad([it.img, it.fb], (src) => {
    if (tok !== CINE.tok || !b.isConnected) return;
    b.src = src; b.style.opacity = 1; CINE.shown = ni;
    setTimeout(() => {          // بعد التلاشي: ننقل الصورة للطبقة الأولى ونخفي الثانية بدون حركة
      if (tok !== CINE.tok || !a.isConnected) return;
      a.src = src;
      const hide = () => { if (tok !== CINE.tok) return; b.style.transition = 'none'; b.style.opacity = 0; void b.offsetWidth; b.style.transition = ''; };
      if (a.decode) a.decode().then(hide, hide); else hide();
    }, 300);
  });
}
function cineInfo(it) {
  return `<h1>${esc(it.title)}</h1><div class="cbadge">✦ ${esc(it.badge)}</div>
    <div class="cmeta">${it.meta.map((m) => `<span>${esc(m)}</span>`).join('<s></s>')}</div>
    ${it.desc ? `<p>${esc(it.desc)}</p>` : ''}`;
}
function cinePlay(i) {
  const it = CINE.items[i == null ? CINE.i : i]; if (!it) return;
  if (it.kind === 'morning') return startMorning();
  const vids = CINE.items.filter((x) => x.kind === 'video');
  playQueue(vids.map((x) => ({ title: x.title, url: 'https://www.youtube.com/watch?v=' + x.v })), Math.max(0, vids.indexOf(it)));
}

function viewCine() {
  CINE.items = cineItems(); if (CINE.i >= CINE.items.length) CINE.i = 0;
  CINE.shown = CINE.i; CINE.tok++; clearTimeout(cineTimer);
  const it = CINE.items[CINE.i];
  const now = new Date();
  const np = nextPrayer();
  const [vt, vr] = verseToday();
  const time = now.toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
  return `<div class="cine">
    <img id="cArt" class="cart" src="${esc(it.img)}" ${it.fb ? `onerror="this.onerror=null;this.src='${esc(it.fb)}'"` : ''} alt="" decoding="async" fetchpriority="high">
    <img id="cArt2" class="cart" alt="" decoding="async" style="opacity:0">
    <div class="cshade"></div>
    ${cineRail()}
    <header class="ctop">
      <div class="cbrand">${esc(CFG.homeName || 'البيت سمارت')}</div><div class="sp"></div>
      <div class="ctl">${esc(now.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }))} · <b>${esc(time)}</b></div>
      ${weather ? `<div class="ctl"><i class="bi bi-cloud-sun"></i> <b>${weather.t}°</b></div>` : ''}
    </header>
    <section class="cinfo"><div id="cInfo" data-i="${CINE.i}">${cineInfo(it)}</div>
      <div class="cact"><button class="cwatch" data-nav onclick="cinePlay()"><i class="bi bi-play-fill"></i> شغّل الحين</button>
        <button class="cplus" data-nav aria-label="القرآن ودعاء الصباح" onclick="startMorning()"><i class="bi bi-moon-stars"></i></button></div>
    </section>
    <aside class="cside">
      ${np ? `<div class="k">الصلاة الجاية</div><div class="v">${np.mins != null ? (np.mins >= 60 ? Math.floor(np.mins / 60) + ':' + String(np.mins % 60).padStart(2, '0') : np.mins + ' د') : fmt12(np.time)}</div><div class="n">${esc(np.ar)} · ${fmt12(np.time)}</div><hr>` : ''}
      <div class="k">آية اليوم</div><div class="n vrs">﴿${esc(vt)}﴾</div>
    </aside>
    <div class="clbl">مقترح لكم</div>
    <div class="cstrip">${CINE.items.map((x, i) => `<button class="cth ${i === CINE.i ? 'on' : ''}" data-nav onfocus="cineSet(${i})" onclick="cinePlay(${i})"><img src="${esc(x.thumb)}" alt="" loading="lazy" decoding="async"><span>${esc(x.title)}</span></button>`).join('')}</div>
  </div>`;
}
