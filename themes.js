/* =====================================================================
   الثيمات والإضافات وتحويل البيت سمارت لواجهة التلفزيون الأساسية
   ===================================================================== */
'use strict';
const THEMES = [
  { id: 'violet', n: 'بنفسجي', a: '#8b5cf6', b: '#d946ef' },
  { id: 'gold', n: 'ذهبي', a: '#f59e0b', b: '#f97316' },
  { id: 'ocean', n: 'أزرق', a: '#3b82f6', b: '#06b6d4' },
  { id: 'emerald', n: 'أخضر', a: '#10b981', b: '#84cc16' },
  { id: 'rose', n: 'وردي', a: '#f43f5e', b: '#ec4899' },
];
const WIDGETS = [
  { id: 'weather', n: 'الطقس', sel: '.cine .ctop .ctl:nth-of-type(3)' },
  { id: 'prayer', n: 'الصلاة', sel: '.cine .cside' },
  { id: 'strip', n: 'المقترحات', sel: '.cine .cstrip,.cine .clbl' },
  { id: 'assist', n: 'سمارت', sel: '#assist' },
];
function curTheme() { return THEMES.find((t) => t.id === store.get('theme3', 'violet')) || THEMES[0]; }
function applyLook() {
  const t = curTheme(), off = store.get('widgetsOff', []);
  let css = `:root{--th1:${t.a};--th2:${t.b}}
.btn.primary,.cwatch:focus,.mcard.on{background:linear-gradient(135deg,${t.a},${t.b})!important;color:#fff!important}
[data-nav]:focus,.focus{outline-color:${t.a}!important;box-shadow:0 0 0 4px ${t.a}99,0 12px 40px ${t.a}55!important}
.rtitle::before{background:linear-gradient(135deg,${t.a},${t.b})!important}`;
  for (const w of WIDGETS) if (off.includes(w.id)) css += `${w.sel}{display:none!important}`;
  let el = document.getElementById('lookCss'); if (!el) { el = document.createElement('style'); el.id = 'lookCss'; document.head.appendChild(el); }
  el.textContent = css;
}
function setTheme(id) { store.set('theme3', id); applyLook(); render(true); }
function toggleWidget(id) { const off = store.get('widgetsOff', []); const i = off.indexOf(id); i < 0 ? off.push(id) : off.splice(i, 1); store.set('widgetsOff', off); applyLook(); render(true); }

/* زر الهوم والتشغيل التلقائي (تطبيق 2.7+) */
const SHx = () => window.SmartHome || {};
const homeReady = () => !!SHx().homeServiceOn;
function tvPref(k) { try { return SHx().getPref ? SHx().getPref(k) : true; } catch (e) { return true; } }
function setTvPref(k, v) { try { SHx().setPref && SHx().setPref(k, v); } catch (e) {} render(true); }
function openAccess() { if (!SHx().accessibilitySettings) return toast('حدّث التطبيق لـ 2.7 من is.gd/baitapp'); SHx().accessibilitySettings(); toast('اختر «البيت سمارت · زر الهوم» وفعّله'); }

function lookSettingsHtml() {
  const t = curTheme(), off = store.get('widgetsOff', []);
  const svcOn = homeReady() && SHx().homeServiceOn();
  return `
    <div class="setrow"><span><b>زر الهوم يفتح البيت سمارت</b> · ${!homeReady() ? 'يحتاج تطبيق 2.7' : svcOn ? '✅ مفعّل' : 'غير مفعّل'}</span>
      <span class="row" style="gap:12px">${svcOn ? `<button class="btn" data-nav onclick="setTvPref('takeover',${!tvPref('takeover')})">${tvPref('takeover') ? 'شغّال' : 'موقّف'}</button>` : ''}
      <button class="btn ${svcOn ? '' : 'primary'}" data-nav onclick="openAccess()">${svcOn ? 'الإعدادات' : 'فعّله'}</button></span></div>
    <div class="setrow"><span>يفتح أول ما يشتغل التلفزيون</span><button class="btn ${tvPref('autostart') ? 'primary' : ''}" data-nav onclick="setTvPref('autostart',${!tvPref('autostart')})">${tvPref('autostart') ? 'شغّال' : 'مطفي'}</button></div>
    <div class="setrow"><span>لون الثيم</span><span class="row" style="gap:10px">${THEMES.map((x) => `<button class="btn ${x.id === t.id ? 'primary' : ''}" data-nav onclick="setTheme('${x.id}')"><span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:linear-gradient(135deg,${x.a},${x.b})"></span> ${x.n}</button>`).join('')}</span></div>
    <div class="setrow"><span>إضافات الشاشة الرئيسية</span><span class="row" style="gap:10px">${WIDGETS.map((w) => `<button style="white-space:nowrap" class="btn ${off.includes(w.id) ? '' : 'primary'}" data-nav onclick="toggleWidget('${w.id}')">${off.includes(w.id) ? '○' : '✓'} ${w.n}</button>`).join('')}</span></div>`;
}
applyLook();
