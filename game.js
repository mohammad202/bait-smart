/* =====================================================================
   مسابقة العائلة — التلفزيون يعرض الأسئلة والنقاط، والجوالات تجاوب
   الاتصال مباشر بين الأجهزة (PeerJS) بدون حسابات
   ===================================================================== */
'use strict';

/* [السؤال، الصحيح، خطأ، خطأ، خطأ] */
const GAME_CATS = {
  deen: { title: 'ديني', icon: '🕌', color: 'linear-gradient(135deg,#16a34a,#0d9488)', q: [
    ['كم عدد أركان الإسلام؟', '5', '4', '6', '3'],
    ['ما أطول سورة في القرآن الكريم؟', 'البقرة', 'آل عمران', 'النساء', 'الكهف'],
    ['ما أول سورة في المصحف؟', 'الفاتحة', 'البقرة', 'الإخلاص', 'العلق'],
    ['كم عدد سور القرآن الكريم؟', '114', '110', '120', '99'],
    ['في أي شهر نزل القرآن الكريم؟', 'رمضان', 'شعبان', 'رجب', 'محرم'],
    ['من النبي الذي التقمه الحوت؟', 'يونس عليه السلام', 'موسى عليه السلام', 'نوح عليه السلام', 'يوسف عليه السلام'],
    ['كم عدد الصلوات المفروضة في اليوم والليلة؟', '5', '3', '4', '6'],
    ['ما السورة التي تعدل ثلث القرآن؟', 'الإخلاص', 'الفاتحة', 'الكوثر', 'الناس'],
    ['من أول الخلفاء الراشدين؟', 'أبو بكر الصديق', 'عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب'],
    ['يوم عرفة هو يوم…', '9 ذو الحجة', '10 ذو الحجة', '8 ذو الحجة', '1 شوال'],
    ['من النبي الذي كلّمه الله تكليماً؟', 'موسى عليه السلام', 'عيسى عليه السلام', 'إبراهيم عليه السلام', 'داود عليه السلام'],
    ['ما اسم والد إبراهيم عليه السلام كما ورد في القرآن؟', 'آزر', 'عمران', 'يعقوب', 'لوط'],
  ]},
  saudi: { title: 'السعودية', icon: '🇸🇦', color: 'linear-gradient(135deg,#15803d,#166534)', q: [
    ['ما عاصمة المملكة العربية السعودية؟', 'الرياض', 'جدة', 'مكة المكرمة', 'الدمام'],
    ['متى اليوم الوطني السعودي؟', '23 سبتمبر', '22 فبراير', '1 يناير', '10 أكتوبر'],
    ['متى يوم التأسيس؟', '22 فبراير', '23 سبتمبر', '15 مارس', '1 محرم'],
    ['ما اسم أكبر صحراء رملية في المملكة؟', 'الربع الخالي', 'النفود', 'الدهناء', 'الجافورة'],
    ['ما العملة الرسمية في المملكة؟', 'الريال', 'الدينار', 'الدرهم', 'الجنيه'],
    ['في أي مدينة يقع المسجد النبوي؟', 'المدينة المنورة', 'مكة المكرمة', 'الرياض', 'الطائف'],
    ['ما اسم المدينة المستقبلية في شمال غرب المملكة؟', 'نيوم', 'العلا', 'القدية', 'جازان'],
    ['في أي محافظة يقع موقع الحِجر (مدائن صالح)؟', 'العلا', 'تبوك', 'حائل', 'أبها'],
    ['أي مدينة تُلقّب بعروس البحر الأحمر؟', 'جدة', 'ينبع', 'جازان', 'الوجه'],
    ['ما لون علم المملكة العربية السعودية؟', 'أخضر', 'أحمر', 'أزرق', 'أسود'],
  ]},
  general: { title: 'معلومات عامة', icon: '🌍', color: 'linear-gradient(135deg,#2563eb,#0891b2)', q: [
    ['ما أكبر كوكب في المجموعة الشمسية؟', 'المشتري', 'زحل', 'الأرض', 'المريخ'],
    ['كم عدد قارات العالم؟', '7', '5', '6', '8'],
    ['ما أكبر محيط في العالم؟', 'المحيط الهادئ', 'المحيط الأطلسي', 'المحيط الهندي', 'المحيط المتجمد الشمالي'],
    ['كم يوماً في السنة الكبيسة؟', '366', '365', '364', '360'],
    ['ما الغاز الذي نحتاجه للتنفس؟', 'الأكسجين', 'الهيدروجين', 'النيتروجين', 'ثاني أكسيد الكربون'],
    ['ما أسرع حيوان بري؟', 'الفهد', 'الأسد', 'الحصان', 'الغزال'],
    ['كم ضلعاً للشكل السداسي؟', '6', '5', '8', '4'],
    ['ما عاصمة مصر؟', 'القاهرة', 'الإسكندرية', 'الجيزة', 'أسوان'],
    ['ما أقرب كوكب إلى الشمس؟', 'عطارد', 'الزهرة', 'الأرض', 'المريخ'],
    ['أي حيوان يُلقّب بسفينة الصحراء؟', 'الجمل', 'الحصان', 'الفيل', 'الزرافة'],
  ]},
  kids: { title: 'للأطفال', icon: '🧸', color: 'linear-gradient(135deg,#f59e0b,#ef4444)', q: [
    ['كم يوماً في الأسبوع؟', '7', '5', '6', '8'],
    ['ما لون الموز الناضج؟', 'أصفر', 'أزرق', 'أحمر', 'بنفسجي'],
    ['كم رِجلاً للعنكبوت؟', '8', '6', '4', '10'],
    ['ما صوت القطة؟', 'مياو', 'هاو هاو', 'موووو', 'زقزقة'],
    ['كم يساوي 3 + 4؟', '7', '6', '8', '5'],
    ['أي حيوان له خرطوم طويل؟', 'الفيل', 'الزرافة', 'الأسد', 'الحصان'],
    ['في أي فصل يكون الجو حاراً جداً؟', 'الصيف', 'الشتاء', 'الربيع', 'الخريف'],
    ['ماذا نسمي صغير الأسد؟', 'شِبل', 'مُهر', 'جرو', 'حَمَل'],
    ['كم يساوي 10 − 3؟', '7', '6', '8', '13'],
    ['كم عيناً للإنسان؟', '2', '1', '3', '4'],
  ]},
  english: { title: 'إنجليزي', icon: '🔤', color: 'linear-gradient(135deg,#0ea5e9,#6366f1)', q: [
    ['ما معنى كلمة Apple؟', 'تفاحة', 'برتقالة', 'موزة', 'عنب'],
    ['ما معنى كلمة Book؟', 'كتاب', 'قلم', 'باب', 'كرسي'],
    ['ما معنى كلمة Water؟', 'ماء', 'نار', 'هواء', 'تراب'],
    ['ما معنى كلمة Happy؟', 'سعيد', 'حزين', 'غاضب', 'متعب'],
    ['كيف نقول "بيت" بالإنجليزي؟', 'House', 'Horse', 'Mouse', 'Hose'],
    ['ما معنى Thank you؟', 'شكراً', 'مرحباً', 'آسف', 'مع السلامة'],
    ['ما عكس كلمة Big؟', 'Small', 'Tall', 'Long', 'Fast'],
    ['ما معنى كلمة Sun؟', 'شمس', 'قمر', 'نجمة', 'سحابة'],
    ['كيف نقول "مدرسة" بالإنجليزي؟', 'School', 'Shop', 'Street', 'Ship'],
    ['ما معنى كلمة Blue؟', 'أزرق', 'أحمر', 'أخضر', 'أصفر'],
  ]},
  sport: { title: 'رياضة', icon: '⚽', color: 'linear-gradient(135deg,#f97316,#eab308)', q: [
    ['كم لاعباً لكل فريق كرة قدم داخل الملعب؟', '11', '10', '9', '12'],
    ['كم دقيقة الوقت الأصلي لمباراة كرة القدم؟', '90', '80', '100', '60'],
    ['أين أقيمت كأس العالم 2022؟', 'قطر', 'روسيا', 'البرازيل', 'السعودية'],
    ['أي دولة تستضيف كأس العالم 2034؟', 'السعودية', 'المغرب', 'أمريكا', 'اليابان'],
    ['ما اسم الدوري السعودي للمحترفين حالياً؟', 'دوري روشن', 'دوري زين', 'دوري جميل', 'دوري الأمير'],
    ['كم ربعاً في مباراة كرة السلة؟', '4', '2', '3', '5'],
    ['في أي رياضة نستخدم الريشة والمضرب؟', 'الريشة الطائرة', 'التنس', 'الجولف', 'السباحة'],
    ['كم نقطة للفوز في دوري كرة القدم؟', '3', '2', '1', '4'],
    ['أين أقيمت أول ألعاب أولمبية حديثة عام 1896؟', 'أثينا', 'باريس', 'لندن', 'روما'],
    ['أي رياضة تتسابق فيها السيارات على الحلبة؟', 'فورمولا 1', 'الهوكي', 'الرجبي', 'الكريكيت'],
  ]},
};
GAME_CATS.mix = { title: 'منوّع', icon: '🎲', color: 'linear-gradient(135deg,#db2777,#9333ea)', q: [] };

const Q_TIME = 20, Q_COUNT = 10;
const OPT_COLORS = ['#e11d48', '#2563eb', '#d97706', '#16a34a'];
const OPT_SHAPES = ['▲', '◆', '●', '■'];
const PLAY_URL = 'https://mohammad202.github.io/bait-smart/play.html';

let G = { phase: 'off', cat: 'mix', players: {}, peer: null, code: '', qs: [], qi: -1, qStart: 0, answers: {}, tick: null, auto: null, err: '' };

function loadScript(src) {
  return new Promise((res, rej) => {
    const old = document.querySelector(`script[src="${src}"]`);
    if (old && old.dataset.ok) return res();
    if (old && old.dataset.wait) { old.addEventListener('load', res); old.addEventListener('error', rej); return; }
    if (old) old.remove();                      // محاولة فاشلة قبل: نعيد التحميل بدل ما نرد "تم" (كان يسبب حلقة رسم لا نهائية)
    const s = document.createElement('script'); s.src = src; s.dataset.wait = '1';
    s.onload = () => { s.dataset.ok = '1'; delete s.dataset.wait; res(); };
    s.onerror = () => { s.remove(); rej(new Error('ما تحمّل: ' + src.split('/').pop())); };
    document.head.appendChild(s);
  });
}
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gplayers = () => Object.values(G.players);
const gRedraw = () => { if (route === 'game' && !playerOn()) render(true); };

async function gameOpen() {
  if (G.peer && !G.peer.destroyed) return;
  G.phase = 'lobby'; G.err = ''; G.players = {};
  try {
    await Promise.all([
      loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'),
      loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'),
    ]);
  } catch (e) { G.err = 'تعذّر تحميل المسابقة، تأكد من الإنترنت'; gRedraw(); return; }
  const start = (keep) => {
    if (!keep) G.code = String(100000 + Math.floor(Math.random() * 900000));
    G.ready = false;
    const peer = new Peer('bsgame-' + G.code, { debug: 0 });
    G.peer = peer;
    peer.on('open', () => { G.ready = true; G.err = ''; G.retries = 0; gRedraw(); });
    // الشاشة تفقد اتصالها بخادم PeerJS (نوم/شبكة) => الجوالات تطلع لها peer-unavailable. نعيد الاتصال بنفس الرقم.
    peer.on('disconnected', () => { G.ready = false; gRedraw(); setTimeout(() => { try { if (!peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) {} }, 1500); });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id') { peer.destroy(); const k = !!G.retries && G.retries++ < 3; return setTimeout(() => start(k), k ? 3000 : 0); }   // الرقم محجوز: لو كنا نعيد الاتصال ننتظر، وإلا رقم جديد
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        G.ready = false; G.err = 'الاتصال انقطع — أرجّعه…'; gRedraw();
        G.retries = (G.retries || 0) + 1;
        setTimeout(() => { try { peer.destroy(); } catch (x) {} start(true); }, Math.min(15000, 2500 * G.retries));
        return;
      }
      if (e.type !== 'peer-unavailable') { G.err = 'مشكلة في الاتصال: ' + e.type; gRedraw(); }
    });
    peer.on('connection', (conn) => {
      conn.on('data', (m) => gameMsg(conn, m));
      conn.on('close', () => { const p = G.players[conn.__pid]; if (p) { p.online = false; gRedraw(); } });
    });
  };
  start();
  gRedraw();
  clearInterval(G.hb); G.hb = setInterval(() => { const p = G.peer; if (!p || p.destroyed) return clearInterval(G.hb); if (p.disconnected) { try { p.reconnect(); } catch (e) {} } }, 15000);
}
function gameClose() {
  clearInterval(G.tick); clearTimeout(G.auto);
  try { gBroadcast({ t: 'closed' }); } catch (e) {}
  try { G.peer && G.peer.destroy(); } catch (e) {}
  G = { phase: 'off', cat: G.cat, players: {}, peer: null, code: '', qs: [], qi: -1, qStart: 0, answers: {}, tick: null, auto: null, err: '' };
}
function gSend(p, obj) { try { if (p.conn && p.conn.open) p.conn.send(obj); } catch (e) {} }
function gBroadcast(obj) { gplayers().forEach((p) => gSend(p, obj)); }
function gRank() { return gplayers().slice().sort((a, b) => b.score - a.score); }

function gameMsg(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const name = String(m.name || 'لاعب').slice(0, 16), avatar = String(m.avatar || '🙂').slice(0, 4);
    // معرّف ثابت للاعب: لو انقطع ورجع يحتفظ بنقاطه
    const pid = /^[\w-]{8,40}$/.test(m.pid || '') ? m.pid : conn.peer;
    conn.__pid = pid;
    const old = G.players[pid];
    if (!old && gplayers().length >= 20) { try { conn.send({ t: 'closed' }); } catch (e) {} return; }
    G.players[pid] = { id: pid, name, avatar, score: old ? old.score : 0, conn, online: true, last: old ? old.last : 0 };
    gSend(G.players[pid], { t: 'joined', phase: G.phase });
    if (G.phase === 'question' && !G.answers[pid]) gSendQuestion(G.players[pid]);
    toast(old ? `${avatar} ${name} رجع للمسابقة` : `${avatar} ${name} انضم للمسابقة`);
    gRedraw();
  } else if (m.t === 'answer' && G.phase === 'question') {
    const p = G.players[conn.__pid]; if (!p || G.answers[p.id] || m.q !== G.qi) return;
    const choice = Number(m.choice); if (!(choice >= 0 && choice < 4)) return;
    const elapsed = (Date.now() - G.qStart) / 1000;
    G.answers[p.id] = { choice, elapsed };
    gSend(p, { t: 'got' });
    const cnt = document.getElementById('gAnswered'); if (cnt) cnt.textContent = `${Object.keys(G.answers).length} من ${gplayers().filter((x) => x.online).length} جاوبوا`;
    if (Object.keys(G.answers).length >= gplayers().filter((x) => x.online).length) gReveal();
  }
}

function gStart() {
  if (!gplayers().length) return toast('امسحوا الكود بالجوال أول 📱');
  const pool = G.cat === 'mix' ? Object.entries(GAME_CATS).filter(([k]) => k !== 'mix').flatMap(([, c]) => c.q) : GAME_CATS[G.cat].q;
  G.qs = shuffle(pool).slice(0, Q_COUNT).map(([q, ok, ...bad]) => { const opts = shuffle([ok, ...bad]); return { q, opts, correct: opts.indexOf(ok) }; });
  gplayers().forEach((p) => { p.score = 0; });
  G.qi = -1; gNext();
}
function gSendQuestion(p) { const Q = G.qs[G.qi]; gSend(p, { t: 'question', q: G.qi, total: G.qs.length, text: Q.q, options: Q.opts, time: Q_TIME, left: Math.max(0, Q_TIME - (Date.now() - G.qStart) / 1000) }); }
function gNext() {
  clearTimeout(G.auto); clearInterval(G.tick);
  G.qi++;
  if (G.qi >= G.qs.length) return gEnd();
  G.phase = 'question'; G.answers = {}; G.qStart = Date.now();
  gplayers().forEach(gSendQuestion);
  gRedraw();
  G.tick = setInterval(() => {
    const left = Q_TIME - (Date.now() - G.qStart) / 1000;
    const bar = document.getElementById('gBar'); if (bar) bar.style.width = Math.max(0, (left / Q_TIME) * 100) + '%';
    const num = document.getElementById('gLeft'); if (num) num.textContent = Math.max(0, Math.ceil(left));
    if (left <= 0) gReveal();
  }, 200);
}
function gReveal() {
  if (G.phase !== 'question') return;
  clearInterval(G.tick);
  const Q = G.qs[G.qi];
  gplayers().forEach((p) => {
    const a = G.answers[p.id]; let pts = 0;
    if (a && a.choice === Q.correct) pts = 500 + Math.round(500 * Math.max(0, (Q_TIME - a.elapsed) / Q_TIME));
    p.last = pts; p.score += pts;
  });
  const ranked = gRank();
  gplayers().forEach((p) => gSend(p, { t: 'reveal', correct: Q.correct, answer: Q.opts[Q.correct], yours: G.answers[p.id] ? G.answers[p.id].choice : -1, points: p.last, score: p.score, rank: ranked.indexOf(p) + 1, of: ranked.length }));
  G.phase = 'reveal'; gRedraw();
  G.auto = setTimeout(() => { if (G.qi >= G.qs.length - 1) gEnd(); else { G.phase = 'board'; gRedraw(); G.auto = setTimeout(gNext, 5000); } }, 4500);
}
function gEnd() {
  clearTimeout(G.auto); clearInterval(G.tick);
  G.phase = 'end';
  const ranked = gRank();
  ranked.forEach((p, i) => gSend(p, { t: 'end', rank: i + 1, of: ranked.length, score: p.score, podium: ranked.slice(0, 3).map((x) => ({ name: x.name, avatar: x.avatar, score: x.score })) }));
  gRedraw();
}
function gAgain() { clearTimeout(G.auto); G.phase = 'lobby'; G.qi = -1; gplayers().forEach((p) => { p.score = 0; gSend(p, { t: 'lobby' }); }); gRedraw(); }
function gSetCat(c) { G.cat = c; gRedraw(); }

function gQR() {
  if (!window.qrcode || !G.code || !G.ready) return '<div class="gqr muted" style="font-size:22px;text-align:center">جاري تجهيز الاتصال…</div>';
  const qr = qrcode(0, 'M'); qr.addData(PLAY_URL + '#' + G.code); qr.make();
  return `<div class="gqr">${qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true })}</div>`;
}

function viewGame() {
  if (G.phase === 'off') { gameOpen(); }
  const players = gplayers();
  const pl = players.map((p) => `<div class="gpl ${p.online ? '' : 'off'}"><span>${esc(p.avatar)}</span>${esc(p.name)}</div>`).join('') || '<div class="muted" style="font-size:24px">بانتظار اللاعبين… امسحوا الكود 📱</div>';
  let body = '';
  if (G.err) body = `<div class="gcenter"><div style="font-size:34px">${esc(G.err)}</div><button class="btn primary" data-nav onclick="gameClose();gameOpen()">حاول مرة ثانية</button></div>`;
  else if (G.phase === 'lobby') {
    body = `<div class="globby">
      <section class="gjoin"><div class="gtit">امسح الكود بجوالك 📱</div>${gQR()}
        <div class="muted" style="font-size:22px">أو افتح <b style="color:#fff">is.gd/baitgame</b> واكتب الرقم</div>
        <div class="gcode">${G.code && G.ready ? G.code.split('').map((d) => `<span>${d}</span>`).join('') : '…'}</div></section>
      <section class="gside">
        <div class="gtit">اختر نوع الأسئلة</div>
        <div class="gcats">${Object.entries(GAME_CATS).map(([k, c]) => `<button class="gcat ${G.cat === k ? 'on' : ''}" data-nav onclick="gSetCat('${k}')" style="background:${c.color}"><span>${c.icon}</span>${c.title}</button>`).join('')}</div>
        <div class="gtit" style="margin-top:8px">اللاعبين (${players.length})</div><div class="gpls">${pl}</div>
        <div class="row" style="gap:16px;margin-top:auto"><button class="btn primary gbig" data-nav onclick="gStart()">▶ ابدأ المسابقة</button><button class="btn" data-nav onclick="gameClose();go('home')">إنهاء</button></div>
      </section></div>`;
  } else if (G.phase === 'question' || G.phase === 'reveal') {
    const Q = G.qs[G.qi]; const rev = G.phase === 'reveal';
    const counts = [0, 0, 0, 0]; Object.values(G.answers).forEach((a) => counts[a.choice]++);
    const left = Math.max(0, Math.ceil(Q_TIME - (Date.now() - G.qStart) / 1000));
    body = `<div class="gq">
      <div class="row" style="justify-content:space-between;font-size:26px"><span>سؤال ${G.qi + 1} من ${G.qs.length} · ${GAME_CATS[G.cat].icon} ${GAME_CATS[G.cat].title}</span>
        <span id="gAnswered">${Object.keys(G.answers).length} من ${players.filter((x) => x.online).length} جاوبوا</span>${rev ? '' : `<span class="gleft" id="gLeft">${left}</span>`}</div>
      ${rev ? '' : `<div class="gtrack"><div id="gBar" style="width:${(left / Q_TIME) * 100}%"></div></div>`}
      <div class="gqtext">${esc(Q.q)}</div>
      <div class="gopts">${Q.opts.map((o, i) => `<div class="gopt ${rev ? (i === Q.correct ? 'ok' : 'no') : ''}" style="background:${OPT_COLORS[i]}"><span class="gsh">${OPT_SHAPES[i]}</span><span>${esc(o)}</span>${rev ? `<b class="gcnt">${counts[i]}</b>` : ''}</div>`).join('')}</div>
      ${rev ? `<div class="gwho">${players.filter((p) => p.last > 0).map((p) => `<span>${esc(p.avatar)} ${esc(p.name)} <b>+${p.last}</b></span>`).join('') || '<span>ما أحد جاوب صح هالمرة 😅</span>'}</div>` : ''}
      <div class="row" style="gap:16px;justify-content:center">${rev ? '' : `<button class="btn" data-nav onclick="gReveal()">كشف الإجابة</button>`}<button class="btn" data-nav onclick="gEnd()">إنهاء المسابقة</button></div>
    </div>`;
  } else if (G.phase === 'board') {
    const r = gRank(); const max = Math.max(1, ...r.map((p) => p.score));
    body = `<div class="gboard"><div class="gtit" style="font-size:44px">🏆 الترتيب بعد سؤال ${G.qi + 1}</div>
      ${r.slice(0, 6).map((p, i) => `<div class="grow"><span class="gpos">${i + 1}</span><span class="gav">${esc(p.avatar)}</span><span class="gnm">${esc(p.name)}</span><div class="gbarw"><div style="width:${(p.score / max) * 100}%"></div></div><b>${p.score}</b></div>`).join('')}
      <div class="row" style="gap:16px;justify-content:center"><button class="btn primary" data-nav onclick="gNext()">السؤال التالي ◀</button></div></div>`;
  } else if (G.phase === 'end') {
    const r = gRank(); const med = ['🥇', '🥈', '🥉'];
    const podium = [1, 0, 2].map((i) => r[i] ? `<div class="gpod p${i}"><div style="font-size:70px">${esc(r[i].avatar)}</div><div class="gnm">${esc(r[i].name)}</div><div style="font-size:30px">${med[i]} ${r[i].score}</div><div class="gstep"></div></div>` : '').join('');
    body = `<div class="gend"><div class="gtit" style="font-size:56px">🎉 مبروك ${r[0] ? esc(r[0].name) : ''}!</div><div class="gpodium">${podium}</div>
      <div class="row" style="gap:16px;justify-content:center"><button class="btn primary gbig" data-nav onclick="gAgain()">العب مرة ثانية</button><button class="btn" data-nav onclick="gameClose();go('home')">رجوع للرئيسية</button></div></div>`;
  }
  return header('🎮 مسابقة العائلة', 'المسابقة', true) + `<main class="gmain">${body}</main>`;
}
