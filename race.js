/* =====================================================================
   سباق العائلة — كل واحد يتحكم بسيارته من جواله، والتلفزيون يعرض السباق
   اضغط «بنزين» للسرعة، و«قفز» فوق الأقماع. أول واحد يوصل خط النهاية يفوز
   ===================================================================== */
'use strict';
const RACE_URL = 'https://mohammad202.github.io/bait-smart/race.html';
const CAR_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
const TRACK = 100;            // طول المسار
const MAXV = 14, ACC = 9, DRAG = 6, JUMP_T = 0.7, CRASH_T = 1.1;

let R = { phase: 'off', peer: null, code: '', players: {}, cones: [], raf: 0, t0: 0, last: 0, count: 0, order: [], err: '' };
const rplayers = () => Object.values(R.players);
const rRedraw = () => { if (route === 'race' && !playerOn()) render(true); };
function rSend(p, o) { try { if (p.conn && p.conn.open) p.conn.send(o); } catch (e) {} }

async function raceOpen() {
  if (R.peer && !R.peer.destroyed) return;
  R.phase = 'lobby'; R.err = ''; R.players = {};
  try {
    await Promise.all([
      loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'),
      loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'),
    ]);
  } catch (e) { R.err = 'تعذّر تحميل السباق، تأكد من الإنترنت'; rRedraw(); return; }
  const start = (keep) => {
    if (!keep) R.code = String(100000 + Math.floor(Math.random() * 900000));
    R.ready = false;
    const peer = new Peer('bsrace-' + R.code, { debug: 0 });
    R.peer = peer;
    peer.on('open', () => { R.ready = true; R.err = ''; R.retries = 0; rRedraw(); });
    // الشاشة تفقد اتصالها بخادم PeerJS (نوم/شبكة) => الجوالات تطلع لها peer-unavailable. نعيد الاتصال بنفس الرقم.
    peer.on('disconnected', () => { R.ready = false; rRedraw(); setTimeout(() => { try { if (!peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) {} }, 1500); });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id') { peer.destroy(); const k = !!R.retries && R.retries++ < 3; return setTimeout(() => start(k), k ? 3000 : 0); }   // الرقم محجوز: لو كنا نعيد الاتصال ننتظر، وإلا رقم جديد
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        R.ready = false; R.err = 'الاتصال انقطع — أرجّعه…'; rRedraw();
        R.retries = (R.retries || 0) + 1;
        setTimeout(() => { try { peer.destroy(); } catch (x) {} start(true); }, Math.min(15000, 2500 * R.retries));
        return;
      }
      if (e.type !== 'peer-unavailable') { R.err = 'مشكلة في الاتصال: ' + e.type; rRedraw(); }
    });
    peer.on('connection', (conn) => {
      conn.on('data', (m) => raceMsg(conn, m));
      conn.on('close', () => { const p = R.players[conn.__pid]; if (p) { p.online = false; p.gas = false; if (R.phase === 'lobby') rRedraw(); } });
    });
  };
  start(); rRedraw();
  clearInterval(R.hb); R.hb = setInterval(() => { const p = R.peer; if (!p || p.destroyed) return clearInterval(R.hb); if (p.disconnected) { try { p.reconnect(); } catch (e) {} } }, 15000);
}
function raceClose() {
  cancelAnimationFrame(R.raf);
  rplayers().forEach((p) => rSend(p, { t: 'closed' }));
  try { R.peer && R.peer.destroy(); } catch (e) {}
  R = { phase: 'off', peer: null, code: '', players: {}, cones: [], raf: 0, t0: 0, last: 0, count: 0, order: [], err: '' };
}
function raceMsg(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const pid = /^[\w-]{8,40}$/.test(m.pid || '') ? m.pid : conn.peer; conn.__pid = pid;
    const old = R.players[pid];
    if (!old && rplayers().length >= 6) { try { conn.send({ t: 'full' }); } catch (e) {} return; }
    const lane = old ? old.lane : rplayers().length;
    R.players[pid] = Object.assign(old || { x: 0, v: 0, jump: 0, crash: 0, done: 0 }, {
      id: pid, conn, online: true, lane, gas: false,
      name: String(m.name || 'لاعب').slice(0, 14), avatar: String(m.avatar || '🙂').slice(0, 4), color: CAR_COLORS[lane % CAR_COLORS.length],
    });
    rSend(R.players[pid], { t: 'joined', color: R.players[pid].color, phase: R.phase });
    toast(`${R.players[pid].avatar} ${R.players[pid].name} ${old ? 'رجع' : 'دخل'} السباق`);
    if (R.phase === 'lobby') rRedraw();
  } else {
    const p = R.players[conn.__pid]; if (!p) return;
    if (m.t === 'gas') p.gas = !!m.on;
    if (m.t === 'jump' && R.phase === 'race' && p.jump <= 0 && p.crash <= 0 && !p.done) p.jump = JUMP_T;
  }
}

function raceStart() {
  if (!rplayers().length) return toast('امسحوا الكود بالجوال أول 📱');
  const n = rplayers().length;
  // أقماع عشوائية: نفس العدد لكل مسار عشان يكون عادل
  R.cones = [];
  const spots = []; for (let x = 14; x < TRACK - 6; x += 9 + Math.random() * 5) spots.push(x);
  rplayers().forEach((p) => {
    Object.assign(p, { x: 0, v: 0, jump: 0, crash: 0, done: 0 });
    shuffle(spots).slice(0, 6).forEach((x) => R.cones.push({ lane: p.lane, x: x + Math.random() * 2, hit: false }));
  });
  R.order = []; R.phase = 'count'; R.count = 3; rRedraw();
  rplayers().forEach((p) => rSend(p, { t: 'count' }));
  const tick = () => {
    R.count--;
    if (R.count > 0) { drawRace(); setTimeout(tick, 1000); return; }
    R.phase = 'race'; R.t0 = performance.now(); R.last = R.t0;
    rplayers().forEach((p) => rSend(p, { t: 'go' }));
    R.raf = requestAnimationFrame(raceLoop);
  };
  setTimeout(() => { drawRace(); setTimeout(tick, 1000); }, 50);
  void n;
}
function raceLoop(now) {
  if (R.phase !== 'race' || route !== 'race') return;
  const dt = Math.min(0.05, (now - R.last) / 1000); R.last = now;
  rplayers().forEach((p) => {
    if (p.done) return;
    if (p.crash > 0) { p.crash -= dt; p.v = 0; return; }
    p.v += (p.gas && p.online ? ACC : -DRAG) * dt; p.v = Math.max(0, Math.min(MAXV, p.v));
    const nx = p.x + p.v * dt;
    if (p.jump > 0) p.jump -= dt;
    else {
      const c = R.cones.find((c) => c.lane === p.lane && !c.hit && c.x > p.x && c.x <= nx + 0.8);
      if (c) { c.hit = true; p.crash = CRASH_T; p.v = 0; rSend(p, { t: 'crash' }); return; }
    }
    p.x = nx;
    if (p.x >= TRACK) { p.x = TRACK; p.done = (now - R.t0) / 1000; R.order.push(p); rSend(p, { t: 'finish', rank: R.order.length, time: p.done.toFixed(1) }); }
  });
  drawRace();
  const active = rplayers().filter((p) => p.online && !p.done);
  if (!active.length || (now - R.t0) > 120000) return raceEnd();
  R.raf = requestAnimationFrame(raceLoop);
}
function raceEnd() {
  cancelAnimationFrame(R.raf);
  rplayers().filter((p) => !p.done).sort((a, b) => b.x - a.x).forEach((p) => R.order.push(p));
  R.phase = 'end';
  R.order.forEach((p, i) => rSend(p, { t: 'end', rank: i + 1, of: R.order.length }));
  if (window.leagueAdd && R.order.length > 1) R.order.forEach((p, i) => leagueAdd(p.name, p.avatar || p.car || '🏎️', [5, 3, 2][i] || 1));
  rRedraw();
}
function raceAgain() { R.phase = 'lobby'; rplayers().forEach((p) => { p.gas = false; rSend(p, { t: 'lobby' }); }); rRedraw(); }

/* ---- رسم المسار ---- */
function drawRace() {
  const cv = document.getElementById('rcv'); if (!cv) return;
  const g = cv.getContext('2d'); const W = cv.width, H = cv.height;
  const ps = rplayers().sort((a, b) => a.lane - b.lane); const n = Math.max(ps.length, 1);
  const top = 20, laneH = Math.min(210, (H - 40) / n), x0 = W - 150, x1 = 110; // يمشون من اليمين لليسار
  const X = (x) => x0 - (x / TRACK) * (x0 - x1);
  g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, W, H);
  ps.forEach((p, i) => {
    const y = top + i * laneH;
    g.fillStyle = i % 2 ? '#1c1c20' : '#232328'; g.beginPath(); g.roundRect(20, y + 6, W - 40, laneH - 12, 22); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.setLineDash([26, 22]); g.lineWidth = 3;
    g.beginPath(); g.moveTo(x0, y + laneH / 2); g.lineTo(x1, y + laneH / 2); g.stroke(); g.setLineDash([]);
    // خط النهاية
    const fs = (laneH - 12) / 6;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? '#fff' : '#111'; g.fillRect(x1 - 30 + c * 15, y + 6 + r * fs, 15, fs); }
    // الأقماع
    R.cones.filter((c) => c.lane === p.lane).forEach((c) => {
      const cx = X(c.x), cy = y + laneH / 2, s = laneH * 0.22;
      g.globalAlpha = c.hit ? 0.25 : 1; g.fillStyle = '#f97316';
      g.beginPath(); g.moveTo(cx, cy - s); g.lineTo(cx + s * 0.7, cy + s); g.lineTo(cx - s * 0.7, cy + s); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(cx - s * 0.35, cy, s * 0.7, s * 0.22); g.globalAlpha = 1;
    });
    // السيارة
    const jumpH = p.jump > 0 ? Math.sin((1 - p.jump / JUMP_T) * Math.PI) * laneH * 0.35 : 0;
    const cx = X(p.x), cy = y + laneH / 2 - jumpH, cw = laneH * 0.95, ch = laneH * 0.48;
    g.save(); g.translate(cx, cy); if (p.crash > 0) g.rotate(Math.sin(p.crash * 30) * 0.25);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, ch / 2 + 6 + jumpH, cw / 2, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = p.color; g.beginPath(); g.roundRect(-cw / 2, -ch / 2, cw, ch, 16); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(-cw / 2 + 10, -ch / 2 + 8, cw * 0.28, ch - 16, 8); g.fill();
    g.fillStyle = '#111'; [[-cw / 3, -ch / 2], [cw / 3, -ch / 2], [-cw / 3, ch / 2], [cw / 3, ch / 2]].forEach(([wx, wy]) => { g.beginPath(); g.roundRect(wx - 14, wy - 6, 28, 12, 5); g.fill(); });
    g.font = `${Math.round(ch * 0.7)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.avatar, cw * 0.12, 2);
    g.restore();
    g.fillStyle = p.online ? '#fff' : 'rgba(255,255,255,.4)'; g.font = '600 26px "IBM Plex Sans Arabic", sans-serif'; g.textAlign = 'right'; g.textBaseline = 'top';
    g.fillText(p.name + (p.done ? `  🏁 ${R.order.indexOf(p) + 1}` : p.crash > 0 ? '  💥' : ''), W - 40, y + 12);
  });
  if (R.phase === 'count') {
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.font = '800 260px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(R.count > 0 ? R.count : 'انطلق!', W / 2, H / 2);
  }
}

function viewRace() {
  if (R.phase === 'off') raceOpen();
  const ps = rplayers();
  let body = '';
  if (R.err) body = `<div class="gcenter"><div style="font-size:34px">${esc(R.err)}</div><button class="btn primary" data-nav onclick="raceClose();raceOpen()">حاول مرة ثانية</button></div>`;
  else if (R.phase === 'lobby') {
    let qr = '<div class="gqr muted">…</div>';
    if (window.qrcode && R.code) { const q = qrcode(0, 'M'); q.addData(RACE_URL + '#' + R.code); q.make(); qr = `<div class="gqr">${q.createSvgTag({ cellSize: 8, margin: 2, scalable: true })}</div>`; }
    body = `<div class="globby">
      <section class="gjoin"><div class="gtit">امسح الكود بجوالك 📱</div>${qr}
        <div class="muted" style="font-size:22px">أو افتح <b style="color:#fff">is.gd/baitrace</b> واكتب الرقم</div>
        <div class="gcode">${R.code && R.ready ? R.code.split('').map((d) => `<span>${d}</span>`).join('') : '…'}</div></section>
      <section class="gside">
        <div class="gtit">🏎️ سباق العائلة</div>
        <div style="font-size:26px;line-height:1.7;color:var(--mute)">اضغط <b style="color:#fff">⛽ بنزين</b> في جوالك عشان تسرع، و<b style="color:#fff">🦘 قفز</b> فوق الأقماع 🔶<br>إذا صدمت قمع توقف ثانية. أول واحد يوصل 🏁 يفوز!</div>
        <div class="gtit" style="margin-top:8px">المتسابقين (${ps.length} من 6)</div>
        <div class="gpls">${ps.map((p) => `<div class="gpl ${p.online ? '' : 'off'}"><span>${esc(p.avatar)}</span><i style="width:18px;height:18px;border-radius:50%;background:${p.color}"></i>${esc(p.name)}</div>`).join('') || '<div class="muted" style="font-size:24px">بانتظار المتسابقين…</div>'}</div>
        <div class="row" style="gap:16px;margin-top:auto"><button class="btn primary gbig" data-nav onclick="raceStart()">🏁 ابدأ السباق</button><button class="btn" data-nav onclick="raceClose();go('home')">إنهاء</button></div>
      </section></div>`;
  } else if (R.phase === 'count' || R.phase === 'race') {
    body = `<canvas id="rcv" width="1760" height="860" style="width:1760px;height:860px;border-radius:28px"></canvas>`;
    setTimeout(drawRace, 0);
  } else if (R.phase === 'end') {
    const med = ['🥇', '🥈', '🥉'];
    const podium = [1, 0, 2].map((i) => R.order[i] ? `<div class="gpod p${i}"><div style="font-size:70px">${esc(R.order[i].avatar)}</div><div class="gnm">${esc(R.order[i].name)}</div><div style="font-size:30px">${med[i]} ${R.order[i].done ? R.order[i].done.toFixed(1) + ' ث' : ''}</div><div class="gstep"></div></div>` : '').join('');
    body = `<div class="gend"><div class="gtit" style="font-size:56px">🏆 الفائز ${R.order[0] ? esc(R.order[0].name) : ''}!</div><div class="gpodium">${podium}</div>
      <div class="row" style="gap:16px;justify-content:center"><button class="btn primary gbig" data-nav onclick="raceAgain()">سباق ثاني</button><button class="btn" data-nav onclick="raceClose();go('home')">رجوع للرئيسية</button></div></div>`;
  }
  return header('🏎️ سباق العائلة', 'السباق', true) + `<main class="gmain">${body}</main>`;
}
