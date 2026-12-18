/* =====================================================================
   الكاريوكي: أغاني بكلمات على الشاشة + جوالك مايك (صوتك يطلع من سماعات التلفزيون)
   ===================================================================== */
'use strict';
const KAR = { mics: {}, ctx: null, master: null, wet: null };
const KAR_EN = () => ((typeof CFG !== 'undefined' && CFG.karaoke && CFG.karaoke.channels) || ['UCwTRjvjVge51X-ILJ4i22ew', 'UCYi9TC1HC_U2kaRAK6I4FSQ']);
const KAR_AR = () => ((typeof CFG !== 'undefined' && CFG.karaoke && CFG.karaoke.arabic) || ['UCc5Mdu-BjGAtjHftQj7FWkQ', 'UC1aJ_IGg_BdoSUckKBRwo6g']);
const KAR_Q = [['🇸🇦 خليجي', 'كاريوكي خليجي'], ['عربي', 'كاريوكي عربي'], ['أناشيد', 'أناشيد كاريوكي بدون موسيقى'], ['أطفال', 'كاريوكي أطفال عربي'], ['English', 'karaoke with lyrics']];

function karSongs(which) {
  const out = [];
  for (const id of (which === 'ar' ? KAR_AR() : which === 'en' ? KAR_EN() : [...KAR_AR(), ...KAR_EN()])) { const c = feeds && feeds[id]; if (c) for (const v of c.videos || []) out.push({ title: v.title.replace(/\s*\((Karaoke|Lyrics|Karaoke Version)[^)]*\)/gi, ''), url: 'https://www.youtube.com/watch?v=' + v.v, thumb: v.thumb, src: c.title }); }
  return out;
}
function karSearch(q) {
  const SH = window.SmartHome;
  if (Object.keys(KAR.mics).length) toast('تنبيه: المايك يشتغل مع أغاني «أحدث الكاريوكي» هنا — تطبيق يوتيوب ممكن يوقفه');
  if (SH && SH.searchIn && SH.searchIn('com.google.android.youtube.tv', q)) return;
  qBuf = q; searchWhere('youtube');
}

/* ---------- المايك: نداء صوتي من الجوال عبر PeerJS ---------- */
function karAudio() {
  if (KAR.ctx) return KAR.ctx;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  const ctx = KAR.ctx = new C();
  KAR.master = ctx.createGain(); KAR.master.gain.value = store.get('karVol', 1);
  // صدى (ريفيرب) مولّد بدون ملفات
  const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  KAR.wet = ctx.createGain(); KAR.wet.gain.value = store.get('karEcho', 0.35);
  KAR.master.connect(ctx.destination); KAR.master.connect(conv); conv.connect(KAR.wet); KAR.wet.connect(ctx.destination);
  return ctx;
}
function karMicIn(call, conn) {
  call.answer();
  call.on('stream', (s) => {
    const ctx = karAudio(); if (!ctx) return toast('المايك ما يشتغل على هالمتصفح');
    if (ctx.state === 'suspended') ctx.resume();
    const el = new Audio(); el.muted = true; el.srcObject = s; el.play().catch(() => {});   // كروم يحتاجه عشان يوصل الصوت لـ WebAudio
    const src = ctx.createMediaStreamSource(s), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 120;
    const comp = ctx.createDynamicsCompressor(); src.connect(hp); hp.connect(comp); comp.connect(KAR.master);
    KAR.mics[call.peer] = { call, el, src, name: (conn && conn.__name) || 'جوال' };
    toast(`🎤 مايك ${KAR.mics[call.peer].name} شغّال`); if (route === 'karaoke') render(true);
  });
  const end = () => { const m = KAR.mics[call.peer]; if (!m) return; try { m.src.disconnect(); } catch (e) {} delete KAR.mics[call.peer]; toast('🎤 المايك انقفل'); if (route === 'karaoke') render(true); };
  call.on('close', end); call.on('error', end);
}
function karSet(k, v) {
  store.set(k, v);
  if (k === 'karVol' && KAR.master) KAR.master.gain.value = v;
  if (k === 'karEcho' && KAR.wet) KAR.wet.gain.value = v;
  render(true);
}

let karLoading = false;
function viewKaraoke() {
  const songs = karSongs(), ar = karSongs('ar'), en = karSongs('en');
  if (!songs.length && !karLoading && typeof loadFeeds === 'function') { karLoading = true; loadFeeds().then(() => { karLoading = false; if (route === 'karaoke') render(true); }); }
  const grid = (list, off) => list.slice(0, 18).map((s, i) => `<button class="kcard" data-nav onclick="karPlay(${off + i})"><img loading="lazy" decoding="async" src="${esc(s.thumb)}" alt=""><span>${esc(s.title)}</span><em>${esc(s.src)}</em></button>`).join('');
  const mics = Object.values(KAR.mics), vol = store.get('karVol', 1), echo = store.get('karEcho', 0.35);
  return header('🎤 كاريوكي', 'غنّوا مع الكلمات', true) + `<main class="scroll kar">
    <section class="kmic ${mics.length ? 'on' : ''}">
      <div class="kmicL"><i class="bi bi-mic-fill"></i><div><b>${mics.length ? 'المايك شغّال: ' + mics.map((m) => esc(m.name)).join('، ') : 'جوالك هو المايك'}</b>
        <span>${mics.length ? 'غنّ قريب من الجوال، وخلّ صوت التلفزيون متوسط عشان ما يصفّر' : 'افتح ريموت الجوال ← اضغط «🎤 المايك». صوتك يطلع من سماعات التلفزيون مع صدى'}</span></div></div>
      <div class="row" style="gap:12px">
        <button class="btn" data-nav onclick="karSet('karVol',${Math.max(0.2, +(vol - 0.2).toFixed(1))})"><i class="bi bi-volume-down"></i></button>
        <span class="kval">صوت المايك ${Math.round(vol * 100)}%</span>
        <button class="btn" data-nav onclick="karSet('karVol',${Math.min(2.5, +(vol + 0.2).toFixed(1))})"><i class="bi bi-volume-up"></i></button>
        <button class="btn ${echo > 0.05 ? 'primary' : ''}" data-nav onclick="karSet('karEcho',${echo > 0.5 ? 0 : echo > 0.05 ? 0.7 : 0.35})">صدى: ${echo > 0.5 ? 'عالي' : echo > 0.05 ? 'متوسط' : 'بدون'}</button>
      </div>
    </section>
    <section><div class="rtitle">ابحث عن أغنية</div><div class="dchips">
      ${KAR_Q.map(([n, q]) => `<button class="btn" data-nav onclick="karSearch('${q}')">${n}</button>`).join('')}
      <button class="btn primary" data-nav onclick="go('browse')"><i class="bi bi-search"></i> اكتب اسم أغنية</button></div></section>
    ${store.get('karBest', []).length ? `<section><div class="rtitle">🏅 أحلى أصوات</div><div class="dchips">${store.get('karBest', []).slice(0, 6).map((b, i) => `<span class="btn">${['🥇', '🥈', '🥉'][i] || '🎤'} ${esc(b.name)} · ${b.s}</span>`).join('')}</div></section>` : ''}
    ${ar.length ? `<section><div class="rtitle">🎶 كاريوكي عربي (${ar.length})</div><div class="kgrid">${grid(ar, 0)}</div></section>` : ''}
    ${en.length ? `<section><div class="rtitle">🎤 English Karaoke (${en.length})</div><div class="kgrid">${grid(en, 1000)}</div></section>` : ''}
    ${songs.length ? '' : `<div class="muted" style="font-size:22px">${karLoading ? 'جاري تحميل الأغاني…' : 'القائمة تتحدث كل نص ساعة… جرّب البحث فوق.'}</div>`}
  </main>`;
}
function karPlay(i) { const list = (i >= 1000 ? karSongs('en') : karSongs('ar')).slice(0, 18); playQueue(list.map((x) => ({ title: x.title, url: x.url })), i % 1000); }

/* ---------- 🎯 تقييم الصوت (يجي من جوال المغني) ---------- */
const KS = {};   // pid -> {name, s, lvl}
function karBadge() {
  let el = document.getElementById('kbadge');
  const live = Object.values(KS).filter((x) => Date.now() - x.at < 4000);
  if (!live.length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'kbadge'; document.body.appendChild(el); }
  el.innerHTML = live.map((x) => `<div class="kb"><span>🎤 ${esc(x.name)}</span><b>${x.s || '…'}</b><i style="width:${x.lvl}%"></i></div>`).join('');
}
setInterval(karBadge, 1500);
function karScore(conn, m) {
  const id = conn.__pid, name = conn.__name || 'جوال', s = Math.max(0, Math.min(100, Number(m.s) || 0));
  KS[id] = { name, s, lvl: Math.max(0, Math.min(100, Number(m.lvl) || 0)), at: Date.now() };
  karBadge();
  if (m.done && s) {
    delete KS[id]; karBadge();
    const best = store.get('karBest', []); best.push({ name, s, at: Date.now() }); best.sort((a, b) => b.s - a.s); store.set('karBest', best.slice(0, 10));
    const pts = s >= 85 ? 4 : s >= 70 ? 3 : s >= 50 ? 2 : 1;
    if (window.leagueAdd) leagueAdd(name, '🎤', pts);
    toast(`🎤 ${name}: ${s}/100 ${s >= 85 ? '🔥 نجم!' : s >= 70 ? '👏 حلو' : s >= 50 ? '🙂 مو بطال' : '💪 كمّل تدريب'} · +${pts} للدوري`);
    if (route === 'karaoke') render(true);
  }
}
