/* =====================================================================
   مؤثرات: مقدمة تشغيل مثل جارفس، أصوات تنقل خفيفة، وعداد الصلاة الدائري
   ===================================================================== */
'use strict';

/* أصوات خفيفة (بدون ملفات) — تنطفي من الإعدادات */
let FXA = null;
function fxOn() { return store.get('sfx', true) !== false && !DREAM; }
function blip(freq = 880, dur = 0.05, vol = 0.04, type = 'sine') {
  if (!fxOn()) return;
  try {
    FXA = FXA || new (window.AudioContext || window.webkitAudioContext)();
    const o = FXA.createOscillator(), g = FXA.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, FXA.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, FXA.currentTime + dur);
    o.connect(g); g.connect(FXA.destination); o.start(); o.stop(FXA.currentTime + dur);
  } catch (e) {}
}
document.addEventListener('keydown', (e) => {
  if (e.key && e.key.startsWith('Arrow')) blip(route === 'orbit' ? 520 : 760, 0.04, 0.03);
  else if (e.key === 'Enter') { blip(980, 0.06, 0.05); setTimeout(() => blip(1320, 0.07, 0.04), 50); }
  else if (e.key === 'Escape') blip(420, 0.07, 0.04);
}, true);

/* مقدمة التشغيل: حلقات تدور + تحية حسب الوقت + صوت */
function bootIntro() {
  if (DREAM || sessionStorage.getItem('bs_boot')) return;
  sessionStorage.setItem('bs_boot', '1');
  const h = new Date().getHours();
  const greet = h < 12 ? 'صباح الخير يا أهل البيت' : h < 17 ? 'مساء النور يا أهل البيت' : 'مساء الخير يا أهل البيت';
  const d = document.createElement('div'); d.id = 'boot';
  d.innerHTML = `<div class="b-core"><i></i><i></i><i></i><b></b></div>
    <div class="b-name">البيت سمارت</div><div class="b-sub">${greet}</div>
    <div class="b-bar"><span></span></div><div class="b-log" id="bLog"></div>`;
  document.body.appendChild(d);
  const lines = ['تشغيل الأنظمة…', 'أوقات الصلاة ✓', 'الطقس ✓', 'القنوات ✓', 'جاهز'];
  lines.forEach((l, i) => setTimeout(() => { const g = document.getElementById('bLog'); if (g) g.textContent = l; blip(600 + i * 120, 0.05, 0.03); }, 300 + i * 420));
  setTimeout(() => { if (typeof say === 'function') say(greet); }, 900);
  const end = () => { d.classList.add('out'); setTimeout(() => d.remove(), 700); document.removeEventListener('keydown', end, true); };
  document.addEventListener('keydown', end, true);
  setTimeout(end, 2900);
}

/* عداد الصلاة الدائري في الهيدر */
function prayerRing() {
  const np = typeof nextPrayer === 'function' ? nextPrayer() : null;
  if (!np || np.mins == null) return '';
  const total = 240, left = Math.min(np.mins, total), pct = 1 - left / total;
  const C = 2 * Math.PI * 34;
  return `<div class="pring" title="الصلاة الجاية">
    <svg width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r="34" fill="none" stroke="rgba(139,92,246,.15)" stroke-width="6"/>
    <circle cx="42" cy="42" r="34" fill="none" stroke="var(--j,#0a84ff)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 42 42)"/></svg>
    <div class="pr-in"><b>${np.mins >= 60 ? Math.floor(np.mins / 60) + ':' + String(np.mins % 60).padStart(2, '0') : np.mins}</b><span>${esc(np.ar)}</span></div></div>`;
}
