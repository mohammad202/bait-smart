/* =====================================================================
   فحص النظام: رقم التحديث، عدد الواجهات، وفحص كل الأجزاء وتسجيل الأخطاء
   ===================================================================== */
'use strict';
const WEB_VERSION = '3.6';
const WEB_BUILD = '2026-12-05';

/* كل الواجهات المبنية */
const SCREENS = [
  ['الرئيسية السينمائية', 'home'], ['عالم التطبيقات (المدار)', 'orbit'],
  ['صفحة القسم', 'cat'], ['البحث والتصفح', 'browse'], ['سمارت (المحادثة)', 'smart'], ['مود البيت', 'modes'], ['كاريوكي', 'karaoke'], ['جلسة العائلة', 'party'], ['دوري العائلة', 'league'],
  ['مسابقة العائلة', 'game'], ['سباق العائلة', 'race'], ['جوالك ريموت', 'remote'], ['الإعدادات', 'settings'],
  ['رمز العائلة', 'fkey'], ['فحص النظام', 'diag'], ['المشغّل', ''], ['شاشة الراحة', ''], ['شاشة الأذان', ''], ['وقت النوم', ''], ['مقدمة التشغيل', ''],
];
const PHONE_PAGES = ['لاعب جلسة العائلة', 'ريموت الجوال', 'لاعب المسابقة', 'لاعب السباق', 'لوحة العائلة'];

/* سجل الأخطاء (آخر ٢٠) */
const ERRS = (() => { let a = []; try { a = store.get('errlog', []); } catch (e) {}
  try { const early = JSON.parse(sessionStorage.getItem('earlyErr') || '[]'); for (const x of early) if (!a.some((y) => y.m === x.m && y.at === x.at)) a.unshift(x); a.sort((p, q) => q.at - p.at); a.length = Math.min(a.length, 20); } catch (e) {}
  return a; })();
const scrub = (t) => String(t).replace(/AIza[\w-]+/g, '[مفتاح]').replace(/(key|token|pin|code)=[^&\s]+/gi, '$1=[مخفي]').replace(/\d{6,}/g, '[رقم]');
function logErr(msg) {
  ERRS.unshift({ m: String(msg).slice(0, 160), at: Date.now() }); ERRS.length = Math.min(ERRS.length, 20);
  try { store.set('errlog', ERRS); } catch (e) {}
}
window.addEventListener('error', (e) => logErr((e.message || 'خطأ') + (e.filename ? ' · ' + e.filename.split('/').pop().split('?')[0] + ':' + e.lineno : '')));
window.addEventListener('unhandledrejection', (e) => logErr('وعد مرفوض: ' + (e.reason && e.reason.message || e.reason)));

let DIAG = { running: false, res: [] };
async function timed(fn, ms = 6000) {
  const t0 = performance.now();
  try { const v = await Promise.race([fn(), new Promise((_, r) => setTimeout(() => r(new Error('مهلة')), ms))]); return { ok: v !== false, ms: Math.round(performance.now() - t0), v }; }
  catch (e) { return { ok: false, ms: Math.round(performance.now() - t0), err: e.message }; }
}
async function runDiag() {
  if (DIAG.running) return; DIAG.running = true; DIAG.res = []; render(true);
  const SH = window.SmartHome;
  const add = (name, r, okTxt, badTxt) => { DIAG.res.push({ name, ok: r.ok, txt: r.ok ? (okTxt || '') + (r.ms != null ? ` · ${r.ms} ms` : '') : (badTxt || r.err || 'فشل') }); if (route === 'diag') render(true); };
  add('الإنترنت', await timed(async () => (await fetch('config.json?d=' + Date.now(), { cache: 'no-store' })).ok), 'متصل', 'ما فيه اتصال');
  add('تطبيق التلفزيون', { ok: !!SH, ms: null }, SH && SH.version ? 'الإصدار ' + SH.version() : '', 'مفتوح من متصفح، مو من التطبيق');
  add('أوقات الصلاة', { ok: !!(prayer && prayer.times), ms: null }, prayer ? 'الفجر ' + fmt12(prayer.times.Fajr) : '', 'ما وصلت');
  add('الطقس', { ok: !!weather, ms: null }, weather ? weather.t + '°' : '', 'ما وصل');
  const nCh = Object.keys(feeds || {}).length, nV = Object.values(feeds || {}).reduce((a, c) => a + (c.videos || []).length, 0);
  add('فيديوهات القنوات', { ok: nV > 0, ms: null }, `${nCh} قناة · ${nV} فيديو`, 'ما فيه فيديوهات');
  add('ملف البيانات (GitHub)', await timed(async () => { const r = await fetch('data/feeds.json?d=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return false; const j = await r.json(); return j.at ? Math.round((Date.now() - new Date(j.at)) / 60000) : true; }), '', 'ما انولد للحين');
  add('المباريات', { ok: !!(matches && (matches.next || []).length), ms: null }, (matches && matches.next || []).length + ' مباراة جاية', 'ما وصلت');
  add('لوحة العائلة', { ok: !!family, ms: null }, family ? (family.messages || []).length + ' رسالة' : '', store.get('fkey', '') ? 'ما وصلت' : 'ما انربطت (رمز العائلة)');
  add('خادم الألعاب والريموت', await timed(async () => { await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'); return !!window.Peer; }), 'جاهز', 'ما تحمّل');
  add('الريموت متصل', { ok: !!(window.RM && RM.ready), ms: null }, window.RM ? Object.keys(RM.conns || {}).length + ' جوال متصل' : '', 'ما جهز');
  add('سمارت الذكي', { ok: true, ms: null }, aiKey && aiKey() ? (/^AIza/.test(aiKey()) ? 'Gemini مفعّل' : 'Claude مفعّل') : 'أوامر سريعة (بدون مفتاح)');
  add('الصوت (نطق)', { ok: !!(SH && SH.speak) || 'speechSynthesis' in window, ms: null }, SH && SH.speak ? 'صوت التلفزيون' : 'صوت المتصفح', 'غير متاح');
  add('البحث بالصوت', { ok: !!(SH && SH.voice), ms: null }, 'متاح', 'يحتاج التطبيق 2.2+');
  add('قائمة التطبيقات', { ok: !!(SH && SH.listApps), ms: null }, SH && SH.listApps ? deviceApps().length + ' تطبيق إضافي' : '', 'يحتاج التطبيق 2.5+');
  let bytes = 0; try { for (const k of Object.keys(localStorage)) bytes += (localStorage.getItem(k) || '').length; } catch (e) {}
  add('ذاكرة التخزين', { ok: bytes < 4e6, ms: null }, Math.round(bytes / 1024) + ' KB', 'شبه ممتلئة');
  add('سجل الأخطاء', { ok: ERRS.filter((x) => Date.now() - x.at < 86400000).length === 0, ms: null }, 'ما فيه أخطاء اليوم', ERRS.filter((x) => Date.now() - x.at < 86400000).length + ' خطأ اليوم');
  DIAG.running = false; DIAG.at = Date.now(); render(true);
}

function viewDiag() {
  if (!DIAG.res.length && !DIAG.running) setTimeout(runDiag, 50);
  const SH = window.SmartHome;
  const ok = DIAG.res.filter((r) => r.ok).length;
  return header('🩺 فحص النظام', 'الإعدادات', true) + `<main class="scroll diag">
    <section class="dtop">
      <div class="dcard"><div class="k">رقم التحديث</div><b>${WEB_VERSION}</b><span>الشاشة · ${WEB_BUILD}</span></div>
      <div class="dcard"><div class="k">تطبيق التلفزيون</div><b>${SH && SH.version ? esc(SH.version()) : '—'}</b><span>${SH ? 'مثبّت' : 'مفتوح من متصفح'}</span></div>
      <div class="dcard"><div class="k">الواجهات المبنية</div><b>${SCREENS.length + PHONE_PAGES.length}</b><span>${SCREENS.length} للتلفزيون · ${PHONE_PAGES.length} للجوال</span></div>
      <div class="dcard ${DIAG.res.length && ok === DIAG.res.length ? 'good' : ''}"><div class="k">نتيجة الفحص</div><b>${DIAG.running ? '…' : ok + ' من ' + DIAG.res.length}</b><span>${DIAG.running ? 'جاري الفحص' : DIAG.at ? (ok === DIAG.res.length ? 'كل شي سليم' : (DIAG.res.length - ok) + ' يحتاج انتباه') : ''}</span></div>
    </section>
    ${DIAG.qr ? `<section class="row" style="gap:30px;align-items:center"><div style="width:300px;height:300px;background:#fff;border-radius:20px;padding:12px">${DIAG.qr}</div><div style="font-size:24px;line-height:1.7;max-width:900px">صوّر الرمز بكاميرا جوالك، بيطلع لك نص التقرير. انسخه وأرسله في المحادثة.<br><span class="muted" style="font-size:19px">ما يطلع أي شي من البيت لأي سيرفر — الرمز يُقرأ من الشاشة بس.</span></div></section>` : ''}
    <section><div class="rtitle">الفحص</div><div class="dlist">${DIAG.res.map((r) => `<div class="drow ${r.ok ? 'ok' : 'bad'}"><i class="bi bi-${r.ok ? 'check-circle-fill' : 'exclamation-triangle-fill'}"></i><span>${esc(r.name)}</span><em>${esc(r.txt)}</em></div>`).join('') || '<div class="muted">…</div>'}</div></section>
    <section><div class="rtitle">آخر الأخطاء</div><div class="dlist">${ERRS.slice(0, 8).map((x) => `<div class="drow bad"><i class="bi bi-bug"></i><span>${esc(x.m)}</span><em>${esc(new Date(x.at).toLocaleString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' }))}</em></div>`).join('') || '<div class="drow ok"><i class="bi bi-check-circle-fill"></i><span>ما فيه أخطاء مسجّلة</span></div>'}</div></section>
    <section><div class="rtitle">الواجهات (${SCREENS.length + PHONE_PAGES.length})</div><div class="dchips">${SCREENS.map(([n, r]) => r ? `<button class="btn" data-nav onclick="go('${r}')">${esc(n)}</button>` : `<span class="btn" style="opacity:.6">${esc(n)}</span>`).join('')}${PHONE_PAGES.map((n) => `<span class="btn" style="opacity:.6">📱 ${esc(n)}</span>`).join('')}</div></section>
    <section class="row" style="gap:16px"><button class="btn primary" data-nav onclick="DIAG.res=[];runDiag()"><i class="bi bi-arrow-repeat"></i> افحص من جديد</button>
      <button class="btn" data-nav onclick="ERRS.length=0;store.set('errlog',[]);render(true)"><i class="bi bi-trash"></i> مسح سجل الأخطاء</button>
      <button class="btn" data-nav onclick="diagQr()"><i class="bi bi-qr-code"></i> أرسل التقرير لجوالي</button>
      <button class="btn" data-nav onclick="location.replace(location.pathname+'?r='+Date.now())"><i class="bi bi-arrow-clockwise"></i> إعادة تحميل الشاشة</button></section>
  </main>`;
}

/* P3: تقرير الفحص كرمز QR (نص فقط، بدون أي إرسال) */
function diagReport() {
  const SH = window.SmartHome;
  const lines = [`البيت سمارت ${WEB_VERSION} · تطبيق ${SH && SH.version ? SH.version() : '—'} · ${new Date().toLocaleString('en-GB')}`,
    `شاشة ${innerWidth}x${innerHeight} · zoom ${store.get('zoom', 0.94)}`];
  for (const r of DIAG.res) lines.push(r.ok ? `✓ ${r.name}` : `✗ ${r.name}: ${scrub(r.txt)}`);
  const errs = ERRS.slice(0, 5).map((x) => '! ' + scrub(x.m).slice(0, 80));
  let t = lines.join('\n');
  while (errs.length && (t + '\n' + errs.join('\n')).length > 400) errs.pop();   // الأقدم ينقص أول
  t = (errs.length ? t + '\n' + errs.join('\n') : t); return t.slice(0, 400);
}
async function diagQr() {
  if (DIAG.qr) { DIAG.qr = ''; return render(true); }
  if (!DIAG.res.length) await runDiag();
  try { await loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'); } catch (e) {}
  if (!window.qrcode) return toast('ما قدرت أجهز الرمز (الإنترنت؟)');
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  const q = qrcode(0, 'L'); q.addData(diagReport(), 'Byte'); q.make();
  DIAG.qr = q.createSvgTag({ cellSize: 4, margin: 1, scalable: true }); render(true);
}
