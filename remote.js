/* =====================================================================
   الجوال ريموت: يتحكم بالشاشة، يكتب البحث بكيبورد الجوال، ويفتح التطبيقات
   أمان: أي جوال جديد لازم توافق عليه من التلفزيون مرة وحدة
   ===================================================================== */
'use strict';
const REMOTE_URL = 'https://mohammad202.github.io/bait-smart/remote.html';
let RM = { peer: null, code: '', conns: {}, pending: null, ready: false };

function rmCode() {
  let c = store.get('rmCode', '');
  if (!/^\d{6}$/.test(c)) { c = String(100000 + Math.floor(Math.random() * 900000)); store.set('rmCode', c); }
  return c;
}
const rmPaired = () => store.get('rmPaired', {});

async function remoteStart() {
  if (DREAM || (RM.peer && !RM.peer.destroyed)) return;
  try { await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'); } catch (e) { setTimeout(remoteStart, 60000); return; }
  RM.code = rmCode();
  const peer = new Peer('bsremote-' + RM.code, { debug: 0 });
  RM.peer = peer;
  peer.on('open', () => { RM.ready = true; if (route === 'remote') render(true); });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  peer.on('error', (e) => {
    RM.ready = false;
    if (e.type === 'unavailable-id') { store.set('rmCode', ''); try { peer.destroy(); } catch (x) {} setTimeout(remoteStart, 1000); }
    else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { try { peer.destroy(); } catch (x) {} setTimeout(remoteStart, 20000); }
  });
  peer.on('call', (call) => {   // 🎤 مايك الكاريوكي من جوال مقترن
    const conn = [...Object.values(RM.conns), ...Object.values(RM.mics || {})].find((c) => c.peer === call.peer && (c.__ok || c.__mic));
    if (!conn || typeof karMicIn !== 'function') { try { call.close(); } catch (e) {} return; }
    if (route !== 'karaoke' && !playerOn()) go('karaoke');
    karMicIn(call, conn);
  });
  peer.on('connection', (conn) => {
    conn.on('data', (m) => remoteMsg(conn, m));
    conn.on('close', () => { delete RM.conns[conn.__pid]; });
  });
}
function rmSend(conn, o) { try { conn && conn.open && conn.send(o); } catch (e) {} }

function remoteMsg(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'hello') {
    const pid = /^[\w-]{8,40}$/.test(m.pid || '') ? m.pid : ''; if (!pid) return;
    conn.__pid = pid; conn.__name = String(m.name || 'جوال').slice(0, 20);
    if (m.mic) {   // 🎤 دخول كمايك كاريوكي من الـQR: بدون تحكم بالتلفزيون، فما يحتاج موافقة
      conn.__mic = true; RM.mics = RM.mics || {}; RM.mics[pid] = conn;
      conn.on('close', () => { if (RM.mics) delete RM.mics[pid]; });
      rmSend(conn, { t: 'micok' }); toast(`🎤 ${conn.__name} جاهز يغني`);
      if (route !== 'karaoke' && !playerOn()) go('karaoke');
      return;
    }
    if (rmPaired()[pid]) { conn.__ok = true; RM.conns[pid] = conn; rmSend(conn, { t: 'ok', apps: rmApps(), ai: !!store.get('aiKey','') }); toast(`📱 ${conn.__name} متصل كريموت`); }
    else { RM.pending = conn; rmSend(conn, { t: 'wait' }); rmAsk(conn); }
    return;
  }
  if (conn.__mic && !conn.__ok) { if (m.t === 'kscore' && typeof karScore === 'function') karScore(conn, m); return; }
  if (!conn.__ok) return;
  lastActivity = Date.now(); lastKey = Date.now();
  switch (m.t) {
    case 'key': if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'MediaPlayPause'].includes(m.k)) __key(m.k); break;
    case 'home': if (playerOn()) closePlayer(); hideSaver(); go('home'); break;
    case 'text': if (route === 'karaoke' && typeof karSearch === 'function') { karSearch(String(m.v || '').slice(0, 60)); break; } qBuf = String(m.v || '').slice(0, 60); if (route !== 'browse') go('browse'); setTimeout(() => { qShow(); }, 300); break;
    case 'search': if (route === 'karaoke' && typeof karSearch === 'function') { karSearch(String(m.v || '').slice(0, 60)); break; } qBuf = String(m.v || '').slice(0, 60); searchWhere(['device', 'youtube', 'kids', 'web'].includes(m.where) ? m.where : 'youtube'); break;
    case 'app': openApp(String(m.id || '')); break;
    case 'ask': if (window.__voice) __voice(String(m.v || '').slice(0, 120)); break;
    case 'aikey': { const k = String(m.v || '').trim(); if (k === '') { store.set('aiKey', ''); toast('تم حذف مفتاح الذكاء'); } else if (/^sk-ant-[\w-]{20,}$/.test(k) || /^AIza[\w-]{30,}$/.test(k)) { store.set('aiKey', k); toast('🤖 تم تفعيل سمارت الذكي'); say('هلا! أنا سمارت، صرت جاهز. اسألني أي شي'); } else toast('المفتاح شكله غلط'); rmSend(conn, { t: 'aikey', on: !!store.get('aiKey', '') }); break; }
    case 'go': if (['game','race','browse','orbit','home','remote','karaoke','party','league'].includes(m.r)) { if (playerOn()) closePlayer(); go(m.r); } break;
    case 'voice': if (route !== 'browse') go('browse'); setTimeout(voiceSearch, 300); break;
    case 'kscore': if (typeof karScore === 'function') karScore(conn, m); break;
    case 'seek': if (playerOn() && typeof seekBy === 'function') seekBy(Number(m.s) || 0); break;
  }
}
function rmApps() { return Object.entries(CFG.apps || {}).map(([id, a]) => ({ id, name: a.name, locked: !a.family })); }

/* موافقة على جوال جديد من التلفزيون */
function rmAsk(conn) {
  const o = document.getElementById('overlay');
  o.innerHTML = `<div class="ovl" style="background:rgba(0,0,0,.92)"><div style="font-size:90px">📱</div>
    <div style="font-size:48px;font-weight:700">جوال «${esc(conn.__name)}» يبي يتحكم بالشاشة</div>
    <div class="muted" style="font-size:28px">إذا هذا جوالك أو جوال أحد من البيت اضغط سماح</div>
    <div class="row" style="gap:20px"><button class="btn primary gbig" data-nav onclick="rmAnswer(true)">سماح</button><button class="btn gbig" data-nav onclick="rmAnswer(false)">رفض</button></div></div>`;
  o.classList.add('on'); focusEl(o.querySelector('[data-nav]'));
}
function rmAnswer(yes) {
  const c = RM.pending; RM.pending = null; closeOverlay();
  if (!c) return;
  if (yes) { const p = rmPaired(); p[c.__pid] = { name: c.__name, at: Date.now() }; store.set('rmPaired', p); c.__ok = true; RM.conns[c.__pid] = c; rmSend(c, { t: 'ok', apps: rmApps() }); toast('تم ✅ الجوال صار ريموت'); }
  else { rmSend(c, { t: 'denied' }); try { c.close(); } catch (e) {} }
}
function rmForget() { store.set('rmPaired', {}); Object.values(RM.conns).forEach((c) => { try { c.close(); } catch (e) {} }); RM.conns = {}; toast('تم فصل كل الجوالات'); render(true); }

function viewRemote() {
  remoteStart();
  const code = rmCode(); const paired = Object.values(rmPaired());
  let qr = '<div class="gqr muted">…</div>';
  if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(REMOTE_URL + '#' + code); q.make(); qr = `<div class="gqr">${q.createSvgTag({ cellSize: 8, margin: 2, scalable: true })}</div>`; }
  else loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js').then(() => { if (route === 'remote') render(true); }).catch(() => {});
  return header('📱 جوالك ريموت', 'الجوال ريموت', true) + `<main class="gmain"><div class="globby">
    <section class="gjoin"><div class="gtit">امسح الكود بالجوال 📱</div>${qr}
      <div class="muted" style="font-size:22px">أو افتح <b style="color:#fff">is.gd/baitremote</b> واكتب الرقم</div>
      <div class="gcode">${code.split('').map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="muted" style="font-size:20px">${RM.ready ? '🟢 جاهز للاتصال' : '⏳ يجهّز الاتصال…'}</div></section>
    <section class="gside">
      <div class="gtit">وش يسوي الجوال؟</div>
      <div style="font-size:26px;line-height:1.9;color:var(--mute)">
        🕹️ أسهم وOK ورجوع مثل الريموت<br>⌨️ تكتب البحث بكيبورد جوالك وتطلع النتائج على الشاشة<br>📺 تفتح نتفليكس وشاهد ويوتيوب بضغطة<br>⏯️ توقف وتشغّل وتقدّم الفيديو</div>
      <div class="gtit" style="margin-top:8px">الجوالات المسموحة (${paired.length})</div>
      <div class="gpls">${paired.map((p) => `<div class="gpl">📱 ${esc(p.name)}</div>`).join('') || '<div class="muted" style="font-size:24px">ما فيه — أول مرة يطلب الجوال موافقة على التلفزيون</div>'}</div>
      <div class="row" style="gap:16px;margin-top:auto">${paired.length ? `<button class="btn" data-nav onclick="rmForget()">فصل كل الجوالات</button>` : ''}<button class="btn" data-nav onclick="go('home')">رجوع</button></div>
    </section></div></main>`;
}
