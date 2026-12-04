/* =====================================================================
   الواجهة الرئيسية الخيالية (HUD): مفاعل في النص، مدار التطبيقات حوله،
   ولوحات بيانات حية على الجنبين — مثل شاشات جارفس
   ===================================================================== */
'use strict';
const hudOn = () => store.get('homeStyle', 'hud') === 'hud';

function hudLeft() {
  const now = new Date();
  const time = now.toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[صم]$/, '');
  let hijri = ''; try { hijri = now.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  const np = nextPrayer();
  const rows = prayer ? PRAYERS.filter(([k]) => k !== 'Sunrise').map(([k, ar]) => `<div class="h-pr ${np && np.ar === ar ? 'on' : ''}"><span>${ar}</span><b>${fmt12(prayer.times[k])}</b></div>`).join('') : '<div class="muted">جاري تحميل الأوقات…</div>';
  return `<aside class="h-panel h-left">
    <div class="h-lbl">◢ الوقت</div><div class="h-time">${esc(time)}</div>
    <div class="h-sub">${esc(now.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
    <div class="h-sub">${esc(hijri)}</div>
    <div class="h-lbl" style="margin-top:18px">◢ الصلاة ${np && np.mins != null ? `<em>بعد ${np.mins >= 60 ? Math.floor(np.mins / 60) + ' س ' : ''}${np.mins % 60} د</em>` : ''}</div>
    ${rows}
  </aside>`;
}
function hudRight() {
  const w = weather ? `<div class="h-big">${weather.t}°</div><div class="h-sub">${esc(WCODE(weather.code))} · ${esc(city()[0])}</div>${typeof dustAlert === 'function' && dustAlert() ? '<div class="h-warn">⚠ غبار مرتفع</div>' : ''}` : '<div class="muted">…</div>';
  const msgs = (family && family.messages || []).slice(0, 2).map((m) => `<div class="h-msg">💬 ${esc(m.text)}</div>`).join('');
  let match = '';
  try {
    const n = (matches && matches.next || []).map((m) => ({ ...m, d: matchTime(m) })).find((m) => m.d && m.d > Date.now());
    if (n) match = `<div class="h-lbl" style="margin-top:18px">◢ المباراة الجاية</div><div class="h-sub" style="color:#fff">${esc(n.home)} × ${esc(n.away)}</div><div class="h-sub">${esc(n.d.toLocaleString('ar-SA-u-nu-latn', { weekday: 'short', hour: 'numeric', minute: '2-digit' }))}</div>`;
  } catch (e) {}
  const [v, ref] = verseToday();
  return `<aside class="h-panel h-right">
    <div class="h-lbl">◢ الطقس</div>${w}
    ${match}
    ${msgs ? `<div class="h-lbl" style="margin-top:18px">◢ رسائل البيت</div>${msgs}` : ''}
    <div class="h-lbl" style="margin-top:18px">◢ آية اليوم</div><div class="h-verse">﴿${esc(v)}﴾<span>${esc(ref)}</span></div>
  </aside>`;
}

function viewHud() {
  ORB.items = orbitItems();
  ORB.sel = Math.min(store.get('orbSel', 0), ORB.items.length - 1);
  const cards = ORB.items.map((it, i) => `<button class="orb-item" onclick="orbitOpen(${i})" style="background:${esc(it.bg)};color:${esc(it.fg)}">
      ${it.img ? `<img src="${it.img}" alt="" style="width:80px;height:80px">` : it.emoji ? `<span class="orb-e">${it.emoji}</span>` : it.icon && I[it.icon] ? `<span class="orb-e">${svg(I[it.icon], 60)}</span>` : ''}
      <span class="orb-l">${esc(it.label || it.title)}</span></button>`).join('');
  setTimeout(() => { orbitLayout(false); const f = document.getElementById('orbFocus'); if (f && (!document.activeElement || document.activeElement === document.body || !document.getElementById('app').contains(document.activeElement))) f.focus({ preventScroll: true }); }, 0);
  const h = new Date().getHours();
  const greet = h < 5 ? 'تصبحون على خير' : h < 12 ? 'صباح الخير يا أهل البيت' : h < 17 ? 'مساء النور يا أهل البيت' : 'مساء الخير يا أهل البيت';
  return header(greet, CFG.homeName || 'البيت سمارت') + `<main class="hud">
    <div class="hud-scan"></div>
    ${hudLeft()}
    <section class="hud-center orb-world">
      <div class="hud-core"><i></i><i></i><i></i><i></i><b></b></div>
      <div class="orb-stage">${cards}</div>
      <div id="orbCap" class="orb-cap"></div>
      <button id="orbFocus" class="orb-hit" data-nav onclick="orbitOpen()" aria-label="فتح"></button>
    </section>
    ${hudRight()}
    <nav class="hud-dock">
      <button class="btn" data-nav onclick="go('browse');setTimeout(voiceSearch,300)">🎤 كلّم سمارت</button>
      <button class="btn" data-nav onclick="store.set('homeStyle','rows');render()">☰ الواجهة الكلاسيكية</button>
      <button class="btn" data-nav onclick="go('remote')">📱 جوالك ريموت</button>
      <button class="btn" data-nav onclick="${isAdmin() ? "go('settings')" : "go('pin')"}">⚙️ الإعدادات</button>
    </nav>
  </main>`;
}
