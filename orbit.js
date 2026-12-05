/* =====================================================================
   عالم التطبيقات: كل التطبيقات والأقسام والألعاب في مدار دائري ثلاثي الأبعاد
   يمين/يسار يدوّر المدار، OK يفتح، والانتقال بين الصفحات بدائرة تتوسع
   ===================================================================== */
'use strict';
let ORB = { sel: 0, items: [] };

function orbitItems() {
  const apps = Object.entries(CFG.apps || {}).map(([id, a]) => {
    const l = (typeof APP_LOOK !== 'undefined' && APP_LOOK[id]) || { bg: '#1c2433', fg: '#fff', label: a.name };
    return { kind: 'app', id, title: a.name, bg: l.bg, fg: l.fg, label: l.label, sub: (!a.family ? 'يحتاج موافقة المدير' : 'تطبيق') };
  });
  const cats = (CFG.categories || []).map((c) => ({ kind: 'cat', id: c.id, title: c.title, bg: c.grad || c.bg || '#123', fg: '#fff', icon: c.icon, sub: 'قسم' }));
  const extra = [
    { kind: 'go', id: 'game', title: 'مسابقة العائلة', bg: 'linear-gradient(135deg,#db2777,#7c3aed)', fg: '#fff', emoji: '🎮', sub: 'لعبة' },
    { kind: 'go', id: 'race', title: 'سباق العائلة', bg: 'linear-gradient(135deg,#f97316,#ef4444)', fg: '#fff', emoji: '🏎️', sub: 'لعبة' },
    { kind: 'go', id: 'browse', title: 'البحث', bg: 'linear-gradient(135deg,#0ea5e9,#1e3a8a)', fg: '#fff', emoji: '🔎', sub: 'بحث وتصفح' },
    { kind: 'go', id: 'remote', title: 'جوالك ريموت', bg: 'linear-gradient(135deg,#334155,#0f172a)', fg: '#fff', emoji: '📱', sub: 'تحكم' },
  ];
  const dev = (typeof deviceApps === 'function' ? deviceApps() : []).map((a) => {
    const ic = appIcon(a.pkg) || '';
    return { kind: 'pkg', id: a.pkg, title: a.label, bg: ic[0] === 'B' ? `#111 url(${ic.slice(1)}) center/cover` : '#1c2433', fg: '#fff', label: ic[0] === 'B' ? '' : a.label, img: ic[0] === 'I' ? ic.slice(1) : '', sub: 'تطبيق مثبّت' };
  });
  return [...apps, ...dev, ...cats, ...extra];
}

function orbitLayout(animate) {
  const els = document.querySelectorAll('.orb-item'); const n = els.length; if (!n) return;
  const world = document.querySelector('.orb-world');
  const hud = world && world.classList.contains('hud-center');
  const R = hud ? Math.min(world.clientWidth * 0.62, 760) : 760;              // نصف قطر المدار (عرض)
  const span = hud ? 3 : 7;
  els.forEach((el, i) => {
    let d = ((i - ORB.sel) % n + n) % n; if (d > n / 2) d -= n;   // المسافة عن المختار (- يسار، + يمين)
    const a = (d / n) * Math.PI * 2;
    const x = Math.sin(a) * R, z = Math.cos(a);                 // z: 1 قدّام، -1 ورا
    const s = 0.3 + 0.75 * Math.pow((z + 1) / 2, 1.6);
    const y = (1 - z) * -150;                                     // اللي ورا يرتفع شوي مثل المدار
    el.style.transition = animate ? 'transform .45s cubic-bezier(.2,.8,.2,1), opacity .45s' : 'none';
    el.style.transform = `translate(-50%,-50%) translate(${-x}px, ${y}px) scale(${s})`;
    el.style.opacity = Math.abs(d) > span ? 0 : z < 0 ? 0.3 : 0.4 + 0.6 * z;
    el.style.pointerEvents = Math.abs(d) > span ? 'none' : '';
    el.style.zIndex = String(Math.round((z + 1) * 100));
    el.classList.toggle('on', d === 0);
  });
  const it = ORB.items[ORB.sel];
  const cap = document.getElementById('orbCap');
  if (cap && it) cap.innerHTML = `<div class="orb-t">${esc(it.title)}</div><div class="orb-s">${esc(it.sub)} · ${ORB.sel + 1} / ${n}</div>`;
}
function orbitMove(dir) { const n = ORB.items.length; if (!n) return; ORB.sel = (ORB.sel + dir + n) % n; store.set('orbSel', ORB.sel); orbitLayout(true); }
function orbitOpen(i) {
  if (i != null && i !== ORB.sel) { ORB.sel = i; orbitLayout(true); return; }
  const it = ORB.items[ORB.sel]; if (!it) return;
  store.set('orbSel', ORB.sel);
  if (it.kind === 'app') openApp(it.id);
  else if (it.kind === 'pkg') openPkg(it.id);
  else if (it.kind === 'cat') go('cat', it.id);
  else go(it.id);
}

function viewOrbit() {
  ORB.items = orbitItems();
  ORB.sel = Math.min(store.get('orbSel', 0), ORB.items.length - 1);
  const cards = ORB.items.map((it, i) => `<button class="orb-item" onclick="orbitOpen(${i})" style="background:${esc(it.bg)};color:${esc(it.fg)}">
      ${it.img ? `<img src="${it.img}" alt="" style="width:90px;height:90px">` : it.emoji ? `<span class="orb-e">${it.emoji}</span>` : it.icon && typeof I !== 'undefined' && I[it.icon] ? `<span class="orb-e">${svg(I[it.icon], 70)}</span>` : ''}
      <span class="orb-l">${esc(it.label || it.title)}</span></button>`).join('');
  setTimeout(() => { orbitLayout(false); const f = document.getElementById('orbFocus'); if (f) f.focus({ preventScroll: true }); }, 0);
  return header('🪐 عالم التطبيقات', 'المدار', true) + `<main class="orb-world">
    <div class="orb-rings"><i></i><i></i><i></i></div>
    <div class="orb-stage">${cards}</div>
    <div id="orbCap" class="orb-cap"></div>
    <button id="orbFocus" class="orb-hit" data-nav onclick="orbitOpen()" aria-label="فتح"></button>
    <div class="orb-hint">◀ ▶ لفّ المدار · OK افتح · رجوع للرئيسية</div>
  </main>`;
}

/* الانتقال بين الصفحات: دائرة تتوسع من النص مثل بوابة لعالم ثاني */
function portal() {
  const a = document.getElementById('app'); if (!a || document.body.classList.contains('slow')) return;
  a.classList.remove('portal'); void a.offsetWidth; a.classList.add('portal');
}
window.addEventListener('hashchange', portal);
