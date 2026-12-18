/* =====================================================================
   الكاريوكي: أغاني بكلمات على الشاشة + جوالك مايك (صوتك يطلع من سماعات التلفزيون)
   ===================================================================== */
'use strict';
const KAR = { mics: {}, ctx: null, master: null, wet: null };
const KAR_EN = () => ((typeof CFG !== 'undefined' && CFG.karaoke && CFG.karaoke.channels) || ['UCwTRjvjVge51X-ILJ4i22ew', 'UCYi9TC1HC_U2kaRAK6I4FSQ']);
const KAR_AR = () => ((typeof CFG !== 'undefined' && CFG.karaoke && CFG.karaoke.arabic) || ['UCc5Mdu-BjGAtjHftQj7FWkQ', 'UC1aJ_IGg_BdoSUckKBRwo6g']);
const KAR_Q = [['🇸🇦 خليجي', 'كاريوكي خليجي'], ['عربي', 'كاريوكي عربي'], ['📺 سبيستون', 'شارات سبيستون كاريوكي'], ['أناشيد', 'أناشيد كاريوكي بدون موسيقى'], ['أطفال', 'كاريوكي أطفال عربي'], ['English', 'karaoke with lyrics']];
const KAR_ART = ['أحلام', 'محمد عبده', 'عبدالمجيد عبدالله', 'راشد الماجد', 'ماجد المهندس', 'حسين الجسمي', 'نوال الكويتية', 'أصالة', 'عبدالله الرويشد', 'رابح صقر', 'بلقيس', 'شيرين', 'عمرو دياب', 'ميحد حمد', 'طلال مداح', 'كاظم الساهر'];
const KAR_SPACE = ['هزيم الرعد', 'أبطال الكرة', 'المحقق كونان', 'ون بيس', 'القناص', 'دراغون بول', 'سلام دنك', 'بوكيمون', 'ماروكو الصغيرة', 'عدنان ولينا', 'ريمي', 'جزيرة الكنز', 'الحديقة السرية', 'سابق ولاحق', 'بابار', 'النمر المقنع'];

function karSongs(which) {
  const out = [];
  for (const id of (which === 'ar' ? KAR_AR() : which === 'en' ? KAR_EN() : [...KAR_AR(), ...KAR_EN()])) { const c = feeds && feeds[id]; if (c) for (const v of c.videos || []) out.push({ title: v.title.replace(/\s*\((Karaoke|Lyrics|Karaoke Version)[^)]*\)/gi, ''), url: 'https://www.youtube.com/watch?v=' + v.v, thumb: v.thumb, src: c.title }); }
  return out;
}
/* البحث داخل التطبيق نفسه (بدون فتح يوتيوب) عبر خوادم Invidious المفتوحة — والتشغيل بمشغّلنا عشان المايك يكمل */
const KS_FALLBACK = ['https://inv.nadeko.net', 'https://invidious.nerdvpn.de', 'https://yewtu.be', 'https://invidious.privacyredirect.com'];
let KAR_INST = null;
async function karInstances() {
  if (KAR_INST) return KAR_INST;
  try {
    const r = await fetch('https://api.invidious.io/instances.json?sort_by=health', { signal: AbortSignal.timeout(5000) });
    const j = await r.json();
    KAR_INST = j.filter(([, i]) => i && i.api && i.cors && i.type === 'https').map(([, i]) => i.uri).slice(0, 6);
  } catch (e) {}
  if (!KAR_INST || !KAR_INST.length) KAR_INST = KS_FALLBACK;
  return KAR_INST;
}
async function karSearch(q) {
  q = String(q || '').trim(); if (!q) return;
  if (!/كاريوكي|karaoke|instrumental|بدون موسيقى|موسيقى فقط/i.test(q)) q += ' كاريوكي';
  KAR.q = q; KAR.res = null; KAR.err = ''; if (route !== 'karaoke') go('karaoke'); else render(true);
  for (const base of await karInstances()) {
    try {
      const r = await fetch(`${base}/api/v1/search?q=${encodeURIComponent(q)}&type=video&region=SA`, { signal: AbortSignal.timeout(7000) });
      if (!r.ok) continue;
      const j = await r.json(); if (!Array.isArray(j)) continue;
      KAR.res = j.filter((v) => v.videoId && v.lengthSeconds !== 0).slice(0, 24).map((v) => ({ title: v.title, url: 'https://www.youtube.com/watch?v=' + v.videoId, thumb: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`, src: v.author || '' }));
      if (route === 'karaoke') render(true);
      return;
    } catch (e) {}
  }
  KAR.res = []; KAR.err = 'البحث ما زبط الحين — جرّب بعد شوي أو اختر من القوائم تحت';
  if (route === 'karaoke') render(true);
}
function karAsk() { const el = document.getElementById('karQ'); if (el) { el.focus(); el.click(); } }

/* ---------- المايك: نداء صوتي من الجوال عبر PeerJS ---------- */
function karAudio() {
  if (KAR.ctx) return KAR.ctx;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  let ctx; try { ctx = KAR.ctx = new C({ latencyHint: 0, sampleRate: 48000 }); } catch (e) { ctx = KAR.ctx = new C({ latencyHint: 'interactive' }); }
  KAR.master = ctx.createGain(); KAR.master.gain.value = store.get('karVol2', 1.6);
  // صدى (ريفيرب) مولّد بدون ملفات
  const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  KAR.wet = ctx.createGain(); KAR.wet.gain.value = store.get('karEcho2', 0.12);
  KAR.out = ctx.createGain(); KAR.out.gain.value = store.get('karOut', 1) ? 1 : 0; KAR.out.connect(ctx.destination);
  KAR.master.connect(KAR.out); KAR.master.connect(conv); conv.connect(KAR.wet); KAR.wet.connect(KAR.out);
  return ctx;
}
// جودة صوت أعلى للمايك: Opus بمعدل 128k وتصحيح أخطاء
function karSdp(sdp) { return sdp.replace(/(a=fmtp:\d+ .*useinbandfec=1)/, '$1;maxaveragebitrate=128000;stereo=0;sprop-stereo=0;cbr=0;usedtx=0'); }
function karMicIn(call, conn) {
  call.answer(undefined, { sdpTransform: karSdp });
  call.on('stream', (s) => {
    const ctx = karAudio(); if (!ctx) return toast('المايك ما يشتغل على هالمتصفح');
    if (ctx.state === 'suspended') ctx.resume();
    const el = new Audio(); el.muted = true; el.srcObject = s; el.play().catch(() => {});   // كروم يحتاجه عشان يوصل الصوت لـ WebAudio
    const src = ctx.createMediaStreamSource(s), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 120;
    // صوت قريب وواضح: نشيل الهمهمة، نبرز منطقة الوضوح (3 كيلو)، ونضغط الصوت عشان يطلع ثابت وقريب
    const pres = ctx.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3000; pres.Q.value = 0.9; pres.gain.value = 5;
    const warm = ctx.createBiquadFilter(); warm.type = 'lowshelf'; warm.frequency.value = 220; warm.gain.value = 2;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -26; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18; comp.knee.value = 8;
    src.connect(hp); hp.connect(warm); warm.connect(pres); pres.connect(comp); comp.connect(KAR.master);
    KAR.mics[call.peer] = { call, el, src, name: (conn && conn.__name) || 'جوال', ms: 0 };
    karLowLatency(call);
    toast(`🎤 مايك ${KAR.mics[call.peer].name} شغّال`); if (route === 'karaoke') render(true);
  });
  const end = () => { const m = KAR.mics[call.peer]; if (!m) return; try { m.src.disconnect(); } catch (e) {} delete KAR.mics[call.peer]; toast('🎤 المايك انقفل'); if (route === 'karaoke') render(true); };
  call.on('close', end); call.on('error', end);
}
/* ⏱ أقل تأخير ممكن: نطلب من كروم يفرّغ مخزن الاستقبال (jitter buffer) ونقيس التأخير */
function karLowLatency(call) {
  const pc = call.peerConnection; if (!pc) return;
  const tune = () => pc.getReceivers().forEach((r) => { try { if ('jitterBufferTarget' in r) r.jitterBufferTarget = 0; if ('playoutDelayHint' in r) r.playoutDelayHint = 0; } catch (e) {} });
  tune();
  const t = setInterval(async () => {
    const m = KAR.mics[call.peer]; if (!m || pc.connectionState === 'closed') return clearInterval(t);
    tune();
    try {
      let jb = 0, rtt = 0;
      (await pc.getStats()).forEach((x) => {
        if (x.type === 'inbound-rtp' && x.kind === 'audio' && x.jitterBufferEmittedCount) jb = (x.jitterBufferDelay / x.jitterBufferEmittedCount) * 1000;
        if (x.type === 'candidate-pair' && x.state === 'succeeded' && x.currentRoundTripTime) rtt = x.currentRoundTripTime * 1000;
      });
      const out = ((KAR.ctx && (KAR.ctx.baseLatency || 0) + (KAR.ctx.outputLatency || 0)) || 0) * 1000;
      m.ms = Math.round(jb + rtt / 2 + out + 20);   // +20 تقريبًا للتسجيل والترميز في الجوال
      const el = document.getElementById('karLat'); if (el) el.textContent = `التأخير تقريبًا ${m.ms} ms ${m.ms < 120 ? '✅' : m.ms < 220 ? '🙂' : '⚠️'}`;
    } catch (e) {}
  }, 2000);
}
function karSet(k, v) {
  store.set(k, v);
  if (k === 'karOut' && KAR.out) KAR.out.gain.value = v ? 1 : 0;
  if (k === 'karVol2' && KAR.master) KAR.master.gain.value = v;
  if (k === 'karEcho2' && KAR.wet) KAR.wet.gain.value = v;
  render(true);
}

let karLoading = false;
/* 📚 مكتبة الكاريوكي الجاهزة (تتجهز يوميًا في data/karaoke.json) */
function karLib() {
  if (KAR.lib || KAR.libTry) return KAR.lib;
  KAR.libTry = true;
  fetch('data/karaoke.json?d=' + Math.floor(Date.now() / 3600e3)).then((r) => r.ok ? r.json() : null).then((j) => { if (j && j.groups) { KAR.lib = j; store.set('karLib', j); if (!KAR.g) KAR.g = (j.groups.find((g) => g.songs.length) || {}).id; if (route === 'karaoke') render(true); } })
    .catch(() => { KAR.lib = store.get('karLib', null); });
  return null;
}
function karGroupSongs(id) { const g = KAR.lib && KAR.lib.groups.find((x) => x.id === id); return g ? g.songs.map((x) => ({ title: x.title, url: 'https://www.youtube.com/watch?v=' + x.v, thumb: `https://i.ytimg.com/vi/${x.v}/mqdefault.jpg`, src: (x.by || '') + (x.len ? ' · ' + x.len : '') })) : []; }
function karQR() {
  if (!RM.code || !RM.ready) return '<div class="kqr muted">…</div>';
  if (!window.qrcode) { if (Date.now() - (KAR.qrTry || 0) < 30000) return '<div class="kqr muted">…</div>'; KAR.qrTry = Date.now(); loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js').then(() => { if (route === 'karaoke') render(true); }).catch(() => {}); return '<div class="kqr muted">…</div>'; }
  const q = qrcode(0, 'M'); q.addData(REMOTE_URL + '#' + RM.code + '-mic'); q.make();
  return `<div class="kqr">${q.createSvgTag({ cellSize: 5, margin: 2, scalable: true })}</div>`;
}
function viewKaraoke() {
  if (typeof remoteStart === 'function' && !(RM.peer && !RM.peer.destroyed) && Date.now() - (KAR.rmTry || 0) > 20000) { KAR.rmTry = Date.now(); setTimeout(remoteStart, 30); }
  const songs = karSongs(), ar = karSongs('ar'), en = karSongs('en');
  if (!songs.length && !karLoading && typeof loadFeeds === 'function') { karLoading = true; loadFeeds().then(() => { karLoading = false; if (route === 'karaoke') render(true); }); }
  const grid = (list, off) => list.slice(0, 18).map((s, i) => `<button class="kcard" data-nav onclick="karPlay(${off + i})"><img loading="lazy" decoding="async" src="${esc(s.thumb)}" alt=""><span>${esc(s.title)}</span><em>${esc(s.src)}</em></button>`).join('');
  const mics = Object.values(KAR.mics), vol = store.get('karVol2', 1.6), echo = store.get('karEcho2', 0.12);
  return header('🎤 كاريوكي', 'غنّوا مع الكلمات', true) + `<main class="scroll kar">
    <section class="kmic ${mics.length ? 'on' : ''}">
      <div class="kmicL">${karQR()}<div><b>${mics.length ? 'المايك شغّال: ' + mics.map((m) => esc(m.name)).join('، ') : 'جوالك هو المايك'}</b>
        <span>${mics.length ? `<b id="karLat" style="display:inline;font-size:19px">${mics[0].ms ? 'التأخير تقريبًا ' + mics[0].ms + ' ms' : 'نقيس التأخير…'}</b> · غنّ قريب من الجوال` : 'صوّر الرمز بكاميرا جوالك واضغط «ابدأ الغناء» — صوتك يطلع من التلفزيون، والجوال يقيّمك ويسجّلك مع الأغنية'}</span></div></div>
      <div class="row" style="gap:12px">
        <button class="btn" data-nav onclick="karSet('karVol2',${Math.max(0.2, +(vol - 0.2).toFixed(1))})"><i class="bi bi-volume-down"></i></button>
        <span class="kval">صوت المايك ${Math.round(vol * 100)}%</span>
        <button class="btn" data-nav onclick="karSet('karVol2',${Math.min(3, +(vol + 0.2).toFixed(1))})"><i class="bi bi-volume-up"></i></button>
        <button class="btn ${store.get('karOut', 1) ? 'primary' : ''}" data-nav onclick="karSet('karOut',${store.get('karOut', 1) ? 0 : 1})">${store.get('karOut', 1) ? '🔊 صوتي من التلفزيون' : '🔇 بدون صوتي (بدون تأخير)'}</button>
        <button class="btn ${echo > 0.05 ? 'primary' : ''}" data-nav onclick="karSet('karEcho2',${echo > 0.3 ? 0 : echo > 0.05 ? 0.4 : 0.12})">صدى: ${echo > 0.3 ? 'عالي' : echo > 0.05 ? 'خفيف' : 'بدون'}</button>
      </div>
    </section>
    <section><div class="rtitle">ابحث عن أغنية</div><div class="dchips">
      ${KAR_Q.map(([n, q]) => `<button class="btn" data-nav onclick="karSearch('${q}')">${n}</button>`).join('')}
    </div>
    <div class="rtitle" style="margin-top:18px">🎙️ مطربين</div><div class="dchips">${KAR_ART.map((a) => `<button class="btn" data-nav onclick="karSearch('${a} كاريوكي')">${a}</button>`).join('')}</div>
    <div class="rtitle" style="margin-top:18px">📺 شارات سبيستون</div><div class="dchips">${KAR_SPACE.map((a) => `<button class="btn" data-nav onclick="karSearch('شارة ${a} سبيستون كاريوكي')">${a}</button>`).join('')}</div>
    <div class="dchips" style="margin-top:18px">
      <input id="karQ" data-nav class="kq" placeholder="🔎 اكتب اسم الأغنية أو المطرب واضغط تم" value="${esc(KAR.q ? KAR.q.replace(/ كاريوكي$/, '') : '')}" onkeydown="if(event.key==='Enter'){karSearch(this.value);event.preventDefault();}"></div>
      <div class="muted" style="font-size:17px;margin-top:8px">أو اكتب اسم الأغنية في خانة البحث بريموت الجوال — النتائج تطلع هنا وتشتغل داخل التطبيق</div></section>
    ${karLib() ? `<section><div class="rtitle">📚 مكتبة الكاريوكي</div><div class="dchips">${KAR.lib.groups.filter((g) => g.songs.length).map((g) => `<button class="btn ${KAR.g === g.id ? 'primary' : ''}" data-nav onclick="KAR.g='${g.id}';render(true)">${esc(g.title)} (${g.songs.length})</button>`).join('')}</div>
      <div class="kgrid" style="margin-top:18px">${karGroupSongs(KAR.g).map((s, i) => `<button class="kcard" data-nav onclick="karPlay(${3000 + i})"><img loading="lazy" decoding="async" src="${esc(s.thumb)}" alt=""><span>${esc(s.title)}</span><em>${esc(s.src)}</em></button>`).join('')}</div></section>` : ''}
    ${KAR.q ? `<section><div class="rtitle">🔎 نتائج: ${esc(KAR.q)}</div>${KAR.res === null ? '<div class="muted" style="font-size:22px">جاري البحث…</div>' : KAR.res.length ? `<div class="kgrid">${KAR.res.map((s, i) => `<button class="kcard" data-nav onclick="karPlay(${2000 + i})"><img loading="lazy" decoding="async" src="${esc(s.thumb)}" alt=""><span>${esc(s.title)}</span><em>${esc(s.src)}</em></button>`).join('')}</div>` : `<div class="muted" style="font-size:22px">${esc(KAR.err || 'ما لقيت نتائج')}</div>`}</section>` : ''}
    ${store.get('karBest', []).length ? `<section><div class="rtitle">🏅 أحلى أصوات</div><div class="dchips">${store.get('karBest', []).slice(0, 6).map((b, i) => `<span class="btn">${['🥇', '🥈', '🥉'][i] || '🎤'} ${esc(b.name)} · ${b.s}</span>`).join('')}</div></section>` : ''}
    ${ar.length ? `<section><div class="rtitle">🎶 كاريوكي عربي (${ar.length})</div><div class="kgrid">${grid(ar, 0)}</div></section>` : ''}
    ${en.length ? `<section><div class="rtitle">🎤 English Karaoke (${en.length})</div><div class="kgrid">${grid(en, 1000)}</div></section>` : ''}
    ${songs.length ? '' : `<div class="muted" style="font-size:22px">${karLoading ? 'جاري تحميل الأغاني…' : 'القائمة تتحدث كل نص ساعة… جرّب البحث فوق.'}</div>`}
  </main>`;
}
function karPlay(i) { const list = i >= 3000 ? karGroupSongs(KAR.g) : i >= 2000 ? (KAR.res || []) : (i >= 1000 ? karSongs('en') : karSongs('ar')).slice(0, 18); playQueue(list.map((x) => ({ title: x.title, url: x.url })), i % 1000); }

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
