/* =====================================================================
   جلسة العائلة: برا السالفة · مين فينا؟ · أكثر إجابة  +  دوري العائلة
   التلفزيون هو الشاشة، وكل واحد يلعب من جواله (party.html) عبر PeerJS
   ===================================================================== */
'use strict';
const PARTY_URL = 'https://mohammad202.github.io/bait-smart/party.html';

/* ---------------- بنك المحتوى ---------------- */
const SALFA = {
  'أكلات': ['كبسة', 'مندي', 'جريش', 'مرقوق', 'سليق', 'مطازيز', 'شاورما', 'بيتزا', 'برجر', 'سمبوسة', 'لقيمات', 'كنافة', 'مكرونة', 'فول', 'شكشوكة', 'حنيني'],
  'أماكن': ['المطار', 'المستشفى', 'المدرسة', 'البحر', 'البر', 'المول', 'المسجد', 'المطبخ', 'الملعب', 'البنك', 'الحديقة', 'السوبرماركت', 'الاستراحة', 'محطة البنزين', 'الصالون', 'السينما'],
  'حيوانات': ['جمل', 'صقر', 'قطة', 'أسد', 'فيل', 'زرافة', 'حصان', 'دلفين', 'بطريق', 'تمساح', 'أرنب', 'ضب', 'غزال', 'نحلة', 'سلحفاة', 'ديك'],
  'مهن': ['طبيب', 'معلم', 'طيار', 'طباخ', 'مهندس', 'شرطي', 'إطفائي', 'حلاق', 'نجار', 'محامي', 'ممرض', 'مذيع', 'رسام', 'مزارع', 'صياد', 'سباك'],
  'أشياء في البيت': ['ثلاجة', 'مكيف', 'كنب', 'مخدة', 'ريموت', 'غسالة', 'مرآة', 'دلة', 'مكنسة', 'ستارة', 'سجادة', 'فرن', 'شاحن', 'مروحة', 'دولاب', 'مبخرة'],
  'دول': ['السعودية', 'مصر', 'اليابان', 'تركيا', 'فرنسا', 'البرازيل', 'الهند', 'المغرب', 'أمريكا', 'الكويت', 'إيطاليا', 'الصين', 'الأردن', 'إسبانيا', 'ماليزيا', 'عُمان'],
  'رياضات': ['كرة قدم', 'سباحة', 'بولينج', 'تنس', 'ملاكمة', 'فروسية', 'جولف', 'سلة', 'طائرة', 'تزلج', 'كاراتيه', 'بلوت', 'شطرنج', 'رماية', 'دراجات', 'غوص'],
  'مواصلات': ['سيارة', 'طيارة', 'قطار', 'باص', 'سفينة', 'دباب', 'سيكل', 'تاكسي', 'مترو', 'هليكوبتر', 'قارب', 'شاحنة', 'إسعاف', 'سكوتر', 'تلفريك', 'غواصة'],
};
const WHO_Q = [
  'مين أكثر واحد ينام يوم الجمعة؟', 'مين أول واحد يخلص أكله؟', 'مين أكثر واحد يتأخر عن الطلعات؟', 'مين أكثر واحد يضيّع أغراضه؟',
  'مين أكثر واحد جواله ما يطيح من يده؟', 'مين أكثر واحد يضحك على أي شي؟', 'مين أكثر واحد يحب الحلا؟', 'مين أكثر واحد يعرف يطبخ؟',
  'مين أكثر واحد يصير رئيس لو صار مدير؟', 'مين أكثر واحد يسافر لو معه فلوس؟', 'مين أكثر واحد يتحمّس في المباريات؟', 'مين أكثر واحد يقعد سهران؟',
  'مين أكثر واحد يحب يتصور؟', 'مين أكثر واحد يعرف أخبار العائلة كلها؟', 'مين أكثر واحد يصير مشهور؟', 'مين أكثر واحد يزعل بسرعة ويرضى بسرعة؟',
  'مين أكثر واحد يطلب أكل من التطبيقات؟', 'مين أكثر واحد ينسى المواعيد؟', 'مين أكثر واحد يحب يرتّب؟', 'مين أكثر واحد يفوز بالبلوت؟',
  'مين أكثر واحد يقدر يعيش في البر أسبوع؟', 'مين أكثر واحد يضحّك الكل؟', 'مين أكثر واحد يخاف من الصراصير؟', 'مين أكثر واحد يحب القهوة؟',
  'مين أكثر واحد يتكلم في الهاتف ساعات؟', 'مين أكثر واحد يقول «خمس دقايق وأجي» وما يجي؟', 'مين أكثر واحد يعطي نصايح؟', 'مين أكثر واحد يغني في السيارة؟',
];
// أكثر إجابة: كل إجابة [النقاط، الاسم الظاهر، ...كلمات تطابقها]
const FEUD = [
  ['شي تلقاه في شنطة الأم', [30, 'مناديل', 'منديل', 'مناديل', 'كلينكس'], [22, 'جوال', 'جوال', 'تلفون', 'موبايل'], [18, 'محفظة', 'محفظه', 'بوك', 'فلوس'], [15, 'مفاتيح', 'مفتاح', 'مفاتيح'], [10, 'عطر', 'عطر', 'بخاخ']],
  ['شي نسويه في رمضان', [32, 'نصلي التراويح', 'تراويح', 'صلاة', 'نصلي'], [24, 'نقرأ قرآن', 'قرآن', 'نقرا', 'ختمة'], [18, 'نفطر مع العائلة', 'فطور', 'افطار', 'إفطار'], [14, 'السحور', 'سحور'], [8, 'نشوف مسلسلات', 'مسلسل', 'مسلسلات']],
  ['أكلة ما تغيب عن سفرة رمضان', [34, 'سمبوسة', 'سمبوسة', 'سمبوسه'], [24, 'شوربة', 'شوربة', 'شوربه'], [16, 'تمر', 'تمر', 'رطب'], [12, 'لقيمات', 'لقيمات', 'لقيمة'], [8, 'فول', 'فول']],
  ['شي تاخذه معك للبر', [30, 'خيمة', 'خيمة', 'خيمه', 'بيت شعر'], [24, 'حطب', 'حطب', 'نار'], [18, 'دلة القهوة', 'دلة', 'قهوة', 'دله'], [14, 'شواية', 'شواية', 'شوي', 'فحم'], [10, 'كشاف', 'كشاف', 'إضاءة', 'لمبة']],
  ['سبب يخليك تتأخر عن الدوام', [36, 'الزحمة', 'زحمة', 'زحمه', 'طريق'], [26, 'النوم', 'نوم', 'نمت', 'منبه'], [16, 'السيارة', 'سيارة', 'بنزين', 'بنشر'], [12, 'العيال', 'عيال', 'مدرسة', 'الأطفال'], [6, 'المطر', 'مطر']],
  ['شي يزعّل الأب', [30, 'الفوضى', 'فوضى', 'ترتيب', 'وصخ'], [24, 'التأخير', 'تأخير', 'سهر'], [18, 'الفاتورة', 'فاتورة', 'كهرباء', 'فلوس'], [14, 'الصوت العالي', 'صوت', 'إزعاج', 'ازعاج'], [10, 'الجوال', 'جوال', 'جوالات']],
  ['شي تسويه أول ما تصحى', [34, 'أشيك الجوال', 'جوال', 'جوالي'], [24, 'أتوضى', 'وضوء', 'اتوضا', 'صلاة'], [18, 'أغسل وجهي', 'وجه', 'اغسل', 'حمام'], [14, 'قهوة', 'قهوة', 'شاي'], [6, 'أرجع أنام', 'نوم', 'انام']],
  ['شي تلقاه في ثلاجة أي بيت', [32, 'ماء', 'ماء', 'موية', 'مويه'], [24, 'حليب', 'حليب', 'لبن'], [18, 'بيض', 'بيض'], [14, 'جبن', 'جبن', 'جبنة'], [8, 'خضار', 'خضار', 'طماطم', 'خيار']],
  ['مكان تروحه العائلة في الويكند', [32, 'المول', 'مول', 'مجمع'], [24, 'الاستراحة', 'استراحة', 'استراحه'], [18, 'بيت الجد', 'جد', 'جدة', 'الأهل'], [14, 'المطعم', 'مطعم'], [10, 'البحر', 'بحر', 'كورنيش']],
  ['شي يسويه الضيف لما يجي', [34, 'يشرب قهوة', 'قهوة', 'قهوه', 'فنجال'], [26, 'يسلم', 'سلام', 'يسلم'], [16, 'ياكل تمر', 'تمر'], [14, 'يتبخر', 'بخور', 'عود'], [6, 'يسولف', 'سالفة', 'سوالف']],
  ['هدية تفرح فيها الأم', [32, 'عطر', 'عطر', 'دهن عود'], [24, 'ذهب', 'ذهب', 'سلسال', 'خاتم'], [18, 'ورد', 'ورد', 'ورود'], [14, 'شنطة', 'شنطة', 'شنطه'], [8, 'سفرة', 'سفر', 'رحلة']],
  ['شي تسويه لما ينقطع النت', [34, 'أنام', 'نوم', 'انام'], [24, 'أكلّم الشركة', 'شركة', 'اتصل'], [18, 'أطفي الراوتر وأشغله', 'راوتر', 'مودم'], [14, 'أفتح البيانات', 'بيانات', 'داتا'], [8, 'أقرأ كتاب', 'كتاب', 'اقرا']],
  ['تطبيق ما تقدر تعيش بدونه', [34, 'واتساب', 'واتس', 'واتساب', 'whatsapp'], [22, 'يوتيوب', 'يوتيوب', 'youtube'], [18, 'سناب', 'سناب', 'سناب شات'], [14, 'تويتر', 'تويتر', 'إكس', 'x'], [10, 'توصيل', 'هنقرستيشن', 'جاهز', 'كيتا']],
  ['شي يخلي الطفل يبكي', [32, 'الجوع', 'جوع', 'جوعان'], [24, 'النوم', 'نوم', 'نعسان'], [18, 'ياخذون لعبته', 'لعبة', 'لعبه'], [14, 'يطيح', 'طاح', 'يطيح', 'ضربة'], [10, 'التطعيم', 'إبرة', 'ابره', 'تطعيم']],
  ['شي تلقاه في سيارة سعودية', [30, 'مناديل', 'مناديل', 'منديل'], [24, 'شاحن', 'شاحن'], [18, 'معطر', 'معطر', 'عطر'], [14, 'نظارة شمسية', 'نظارة', 'نظاره'], [10, 'ماء', 'ماء', 'موية']],
  ['شي يصير في العيد', [34, 'العيدية', 'عيدية', 'عيديه', 'فلوس'], [24, 'صلاة العيد', 'صلاة', 'مصلى'], [18, 'لبس جديد', 'لبس', 'ثوب', 'ملابس'], [14, 'زيارة الأهل', 'زيارة', 'أهل', 'معايدة'], [8, 'الحلويات', 'حلا', 'شوكولاتة', 'حلويات']],
];

/* ---------------- الحالة والاتصال ---------------- */
let P = { mode: '', phase: 'off', players: {}, peer: null, code: '', ready: false, err: '', round: 0, data: {} };
const pplayers = () => Object.values(P.players).filter((p) => p.online);
const pRedraw = () => { if (route === 'party' && !playerOn()) render(true); };
const pSend = (p, o) => { try { p.conn && p.conn.open && p.conn.send(o); } catch (e) {} };
const pAll = (o) => pplayers().forEach((p) => pSend(p, o));

async function partyOpen() {
  if (P.peer && !P.peer.destroyed) return;
  P.phase = 'lobby'; P.err = '';
  try { await Promise.all([loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'), loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js')]); }
  catch (e) { P.err = 'تعذّر تحميل الجلسة، تأكد من الإنترنت'; return pRedraw(); }
  const start = (keep) => {
    if (!keep) P.code = String(100000 + Math.floor(Math.random() * 900000));
    P.ready = false;
    const peer = P.peer = new Peer('bsparty-' + P.code, { debug: 0 });
    peer.on('open', () => { P.ready = true; P.err = ''; P.retries = 0; pRedraw(); });
    peer.on('disconnected', () => { P.ready = false; pRedraw(); setTimeout(() => { try { if (!peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) {} }, 1500); });
    peer.on('error', (e) => {
      if (e.type === 'unavailable-id') { peer.destroy(); const k = !!P.retries && P.retries++ < 3; return setTimeout(() => start(k), k ? 3000 : 0); }
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        P.ready = false; P.retries = (P.retries || 0) + 1; pRedraw();
        return setTimeout(() => { try { peer.destroy(); } catch (x) {} start(true); }, Math.min(15000, 2500 * P.retries));
      }
    });
    peer.on('connection', (conn) => {
      conn.on('data', (m) => partyMsg(conn, m));
      conn.on('close', () => { const p = P.players[conn.__pid]; if (p) { p.online = false; pRedraw(); } });
    });
  };
  start(); pRedraw();
  clearInterval(P.hb); P.hb = setInterval(() => { const p = P.peer; if (!p || p.destroyed) return clearInterval(P.hb); if (p.disconnected) try { p.reconnect(); } catch (e) {} }, 15000);
}
function partyClose() {
  clearInterval(P.tick); pAll({ t: 'closed' });
  try { P.peer && P.peer.destroy(); } catch (e) {}
  P = { mode: '', phase: 'off', players: {}, peer: null, code: '', ready: false, err: '', round: 0, data: {} };
}
function partyMsg(conn, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'join') {
    const pid = /^[\w-]{8,40}$/.test(m.pid || '') ? m.pid : conn.peer; conn.__pid = pid;
    const old = P.players[pid];
    if (!old && Object.keys(P.players).length >= 16) return pSend({ conn }, { t: 'closed' });
    P.players[pid] = { id: pid, name: String(m.name || 'لاعب').slice(0, 16), avatar: String(m.avatar || '🙂').slice(0, 4), conn, online: true, pts: old ? old.pts : 0 };
    toast(`${P.players[pid].avatar} ${P.players[pid].name} دخل الجلسة`);
    pSend(P.players[pid], { t: 'wait', text: P.mode ? 'اللعبة شغّالة — تدخل مع الجولة الجاية' : 'أنت داخل! انتظر لين نختار اللعبة' });
    return pRedraw();
  }
  const p = P.players[conn.__pid]; if (!p) return;
  if (m.t === 'vote' && P.phase === 'vote' && !(p.id in P.data.votes)) {
    if (!P.data.choices.some((c) => c.id === m.id)) return;
    P.data.votes[p.id] = m.id; pSend(p, { t: 'wait', text: 'تم ✔ انتظر الباقين' });
    if (Object.keys(P.data.votes).length >= P.data.voters.filter((id) => P.players[id] && P.players[id].online).length) pReveal();
    else pRedraw();
  } else if (m.t === 'text' && P.phase === 'answer' && !(p.id in P.data.answers)) {
    P.data.answers[p.id] = String(m.v || '').slice(0, 40); pSend(p, { t: 'wait', text: 'تم ✔ انتظر الباقين' });
    if (Object.keys(P.data.answers).length >= pplayers().length) pReveal(); else pRedraw();
  } else if (m.t === 'guess' && P.phase === 'guess' && p.id === P.data.out) {
    P.data.guess = String(m.v || ''); pReveal();
  }
}
function pTimer(sec, done) {
  clearInterval(P.tick); P.until = Date.now() + sec * 1000;
  P.tick = setInterval(() => {
    const left = Math.max(0, Math.ceil((P.until - Date.now()) / 1000)), el = document.getElementById('pLeft');
    if (el) el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    if (left <= 0) { clearInterval(P.tick); done(); }
  }, 500);
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const pAdd = (id, n) => { const p = P.players[id]; if (p && n) { p.pts += n; leagueAdd(p.name, p.avatar, n); } };

/* ---------------- الألعاب ---------------- */
function partyStart(mode) {
  if (pplayers().length < (mode === 'salfa' ? 3 : 2)) return toast(mode === 'salfa' ? 'برا السالفة تحتاج 3 لاعبين على الأقل' : 'تحتاج لاعبين على الأقل');
  P.mode = mode; P.round = 0; P.used = []; pplayers().forEach((p) => { p.pts = 0; });
  pNext();
}
function pNext() {
  clearInterval(P.tick); P.round++;
  const ids = pplayers().map((p) => p.id);
  if (P.round > (P.mode === 'salfa' ? 5 : 8)) return pEnd();
  if (P.mode === 'salfa') {
    const topic = pick(Object.keys(SALFA)), word = pick(SALFA[topic]), out = pick(ids);
    const order = shuffle(ids), pairs = order.map((id, i) => [id, order[(i + 1) % order.length]]);
    P.data = { topic, word, out, pairs, voters: ids };
    P.phase = 'talk';
    ids.forEach((id) => pSend(P.players[id], id === out ? { t: 'secret', out: true, topic } : { t: 'secret', word, topic }));
    pTimer(150, pVote);
  } else if (P.mode === 'who') {
    const q = pick(WHO_Q.filter((x) => !P.used.includes(x))); P.used.push(q);
    P.data = { q, voters: ids, votes: {}, choices: ids.map((id) => ({ id, label: P.players[id].avatar + ' ' + P.players[id].name })) };
    P.phase = 'vote'; pAll({ t: 'vote', title: q, choices: P.data.choices });
    pTimer(30, pReveal);
  } else {
    const f = pick(FEUD.filter((x) => !P.used.includes(x[0]))); P.used.push(f[0]);
    P.data = { q: f[0], board: f.slice(1).map(([pts, label, ...keys]) => ({ pts, label, keys, by: [] })), answers: {} };
    P.phase = 'answer'; pAll({ t: 'text', title: f[0], hint: 'اكتب أكثر إجابة تتوقع الناس تقولها' });
    pTimer(35, pReveal);
  }
  pRedraw();
}
function pVote() {   // برا السالفة: التصويت
  P.phase = 'vote'; P.data.votes = {};
  P.data.choices = P.data.voters.filter((id) => P.players[id]).map((id) => ({ id, label: P.players[id].avatar + ' ' + P.players[id].name }));
  P.data.voters.forEach((id) => pSend(P.players[id], { t: 'vote', title: 'مين اللي برا السالفة؟', choices: P.data.choices.filter((c) => c.id !== id) }));
  pTimer(40, pReveal); pRedraw();
}
const norm = (s) => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').replace(/^ال/, '').trim();
function pReveal() {
  clearInterval(P.tick);
  if (P.mode === 'salfa') {
    if (P.phase === 'vote') {
      const tally = {}; Object.values(P.data.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1; });
      const top = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
      P.data.tally = tally; P.data.caught = top === P.data.out;
      if (P.data.caught) {   // انمسك: يحاول يخمّن الكلمة
        P.data.voters.forEach((id) => { if (P.data.votes[id] === P.data.out) pAdd(id, 1); });
        P.phase = 'guess'; P.data.options = shuffle([P.data.word, ...shuffle(SALFA[P.data.topic].filter((w) => w !== P.data.word)).slice(0, 5)]);
        pSend(P.players[P.data.out], { t: 'guess', title: 'انمسكت! خمّن الكلمة وتاخذ نقطتين', options: P.data.options });
        P.data.voters.filter((id) => id !== P.data.out).forEach((id) => pSend(P.players[id], { t: 'wait', text: 'مسكتوه! ينتظر يخمّن الكلمة…' }));
        pTimer(25, pReveal); return pRedraw();
      }
      pAdd(P.data.out, 3);
    } else if (P.phase === 'guess' && P.data.guess === P.data.word) pAdd(P.data.out, 2);
    P.phase = 'reveal';
  } else if (P.mode === 'who') {
    const tally = {}; Object.values(P.data.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1; });
    const max = Math.max(0, ...Object.values(tally)); P.data.tally = tally; P.data.top = Object.keys(tally).filter((id) => tally[id] === max);
    Object.entries(P.data.votes).forEach(([voter, id]) => { if (P.data.top.includes(id)) pAdd(voter, 1); });   // اللي صوّت مع الأغلبية ياخذ نقطة
    P.phase = 'reveal';
  } else {
    Object.entries(P.data.answers).forEach(([id, txt]) => {
      const a = norm(txt); if (!a) return;
      const hit = P.data.board.find((b) => b.keys.some((k) => { const kk = norm(k); return kk && (a.includes(kk) || kk.includes(a) && a.length >= 3); }));
      if (hit) { hit.by.push(id); pAdd(id, Math.round(hit.pts / 5)); }
    });
    P.phase = 'reveal';
  }
  pAll({ t: 'wait', text: 'شوفوا النتيجة على التلفزيون 📺' });
  pRedraw();
}
function pEnd() {
  P.phase = 'end'; clearInterval(P.tick);
  const r = pplayers().slice().sort((a, b) => b.pts - a.pts);
  r.forEach((p, i) => pSend(p, { t: 'end', text: `المركز ${i + 1} من ${r.length} · ${p.pts} نقطة` }));
  if (r[0] && r[0].pts) leagueAdd(r[0].name, r[0].avatar, 2);   // بونص الفوز بالجولة
  pRedraw();
}
function partyBack() { P.mode = ''; P.phase = 'lobby'; clearInterval(P.tick); pAll({ t: 'wait', text: 'نختار لعبة جديدة…' }); pRedraw(); }

/* ---------------- دوري العائلة ---------------- */
function weekKey(d = new Date()) { const t = new Date(d); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 1) % 7)); return t.toLocaleDateString('en-CA'); }   // الأسبوع يبدأ السبت
function league() { const L = store.get('league', { wk: weekKey(), week: {}, all: {}, champs: [] }); if (L.wk !== weekKey()) { const top = Object.entries(L.week).sort((a, b) => b[1].pts - a[1].pts)[0]; if (top) L.champs.unshift({ wk: L.wk, name: top[0], avatar: top[1].avatar, pts: top[1].pts }); L.champs = L.champs.slice(0, 10); L.wk = weekKey(); L.week = {}; store.set('league', L); } return L; }
function leagueAdd(name, avatar, pts) {
  if (!name || !pts) return; const L = league(), key = String(name).trim().slice(0, 16);
  for (const b of [L.week, L.all]) { b[key] = b[key] || { pts: 0, avatar }; b[key].pts += pts; b[key].avatar = avatar || b[key].avatar; }
  store.set('league', L);
}
window.leagueAdd = leagueAdd;
function viewLeague() {
  const L = league(), rows = (o) => Object.entries(o).sort((a, b) => b[1].pts - a[1].pts);
  const list = (o, crown) => rows(o).map(([n, v], i) => `<div class="lrow ${i === 0 && crown ? 'gold' : ''}"><b>${i === 0 && crown ? '👑' : i + 1}</b><span>${esc(v.avatar || '🙂')} ${esc(n)}</span><em>${v.pts}</em></div>`).join('') || '<div class="muted" style="font-size:22px">لسا ما فيه نقاط — العبوا المسابقة أو السباق أو جلسة العائلة</div>';
  return header('🏆 دوري العائلة', 'الترتيب يتجدد كل سبت', true) + `<main class="scroll lg">
    <section><div class="rtitle">هذا الأسبوع</div><div class="llist">${list(L.week, true)}</div></section>
    <section><div class="rtitle">الترتيب العام</div><div class="llist">${list(L.all, false)}</div></section>
    ${L.champs.length ? `<section><div class="rtitle">أبطال الأسابيع</div><div class="dchips">${L.champs.map((c) => `<span class="btn">👑 ${esc(c.avatar || '')} ${esc(c.name)} · ${c.pts}</span>`).join('')}</div></section>` : ''}
    <section class="muted" style="font-size:19px">كيف تنحسب النقاط: المسابقة والسباق (الأول 5، الثاني 3، الثالث 2، الباقي 1) · جلسة العائلة: كل نقطة تجيبها + 2 للفائز بالجولة</section>
  </main>`;
}

/* ---------------- الشاشة ---------------- */
function pQR() {
  if (!window.qrcode || !P.ready) return '<div class="gqr muted" style="font-size:22px;text-align:center">جاري تجهيز الاتصال…</div>';
  const q = qrcode(0, 'M'); q.addData(PARTY_URL + '#' + P.code); q.make();
  return `<div class="gqr">${q.createSvgTag({ cellSize: 6, margin: 2, scalable: true })}</div>`;
}
function pName(id) { const p = P.players[id]; return p ? esc(p.avatar + ' ' + p.name) : '؟'; }
function viewParty() {
  if (P.phase === 'off') setTimeout(partyOpen, 30);
  const ps = Object.values(P.players), board = pplayers().slice().sort((a, b) => b.pts - a.pts);
  const side = `<aside class="pside"><div class="rtitle">اللاعبين (${pplayers().length})</div>${board.map((p) => `<div class="lrow"><span>${esc(p.avatar)} ${esc(p.name)}</span><em>${p.pts}</em></div>`).join('') || '<div class="muted">…</div>'}</aside>`;
  let body = '';
  if (!P.mode) {
    body = `<section class="plobby">
      <div class="pjoin">${pQR()}<div><div class="muted" style="font-size:22px">صوّروا الرمز أو افتحوا <b>is.gd/baitparty</b></div><div class="gcode">${P.ready ? P.code.split('').map((d) => `<span>${d}</span>`).join('') : '…'}</div>
        <div class="dchips" style="margin-top:14px">${ps.map((p) => `<span class="btn" style="${p.online ? '' : 'opacity:.4'}">${esc(p.avatar)} ${esc(p.name)}</span>`).join('')}</div></div></div>
      <div class="pmodes">
        <button class="pmode" data-nav onclick="partyStart('salfa')"><i>🕵️</i><b>برا السالفة</b><span>الكل يعرف الكلمة إلا واحد… مين هو؟ (3+ لاعبين)</span></button>
        <button class="pmode" data-nav onclick="partyStart('who')"><i>👉</i><b>مين فينا؟</b><span>صوّتوا على أكثر واحد ينطبق عليه السؤال</span></button>
        <button class="pmode" data-nav onclick="partyStart('feud')"><i>📊</i><b>أكثر إجابة</b><span>خمّنوا أكثر الإجابات اللي يقولها الناس</span></button>
        <button class="pmode" data-nav onclick="go('league')"><i>🏆</i><b>دوري العائلة</b><span>ترتيب الأسبوع والترتيب العام</span></button>
      </div>${P.err ? `<div class="muted">${esc(P.err)}</div>` : ''}</section>`;
  } else if (P.phase === 'end') {
    body = `<section class="pstage"><div class="ptitle">🏆 خلصت الجولة</div><div class="pod">${board.slice(0, 3).map((p, i) => `<div class="pd p${i}"><i>${['🥇', '🥈', '🥉'][i]}</i><b>${esc(p.avatar)} ${esc(p.name)}</b><em>${p.pts} نقطة</em></div>`).join('')}</div>
      <div class="row" style="gap:16px;justify-content:center"><button class="btn primary" data-nav onclick="partyStart(P.mode)">جولة ثانية</button><button class="btn" data-nav onclick="partyBack()">لعبة ثانية</button><button class="btn" data-nav onclick="go('league')">🏆 الدوري</button></div></section>`;
  } else {
    const D = P.data, rnd = `<div class="muted" style="font-size:20px">الجولة ${P.round} من ${P.mode === 'salfa' ? 5 : 8}</div>`;
    const timer = P.phase === 'reveal' ? '' : `<div class="ptimer" id="pLeft">…</div>`;
    const next = `<button class="btn primary" data-nav onclick="pNext()">${P.round >= (P.mode === 'salfa' ? 5 : 8) ? 'النتيجة النهائية' : 'الجولة الجاية'} ◀</button>`;
    const bars = (tally) => D.choices.map((c) => { const n = tally[c.id] || 0, mx = Math.max(1, ...Object.values(tally)); return `<div class="pbar"><span>${esc(c.label)}</span><div><i style="width:${(n / mx) * 100}%"></i></div><b>${n}</b></div>`; }).join('');
    if (P.mode === 'salfa') {
      if (P.phase === 'talk') body = `<section class="pstage">${rnd}<div class="ptag">الموضوع</div><div class="ptitle">${esc(D.topic)}</div>${timer}
        <div class="muted" style="font-size:22px">اسألوا بعض بالترتيب (سؤال واحد لكل واحد):</div><div class="dchips" style="justify-content:center">${D.pairs.map(([a, b]) => `<span class="btn">${pName(a)} ← يسأل ${pName(b)}</span>`).join('')}</div>
        <button class="btn primary" data-nav onclick="pVote()">جاهزين نصوّت</button></section>`;
      else if (P.phase === 'vote') body = `<section class="pstage">${rnd}<div class="ptitle">🗳️ صوّتوا من جوالاتكم: مين برا السالفة؟</div>${timer}<div class="muted" style="font-size:24px">${Object.keys(D.votes).length} صوّتوا</div><button class="btn" data-nav onclick="pReveal()">اكشف الحين</button></section>`;
      else if (P.phase === 'guess') body = `<section class="pstage"><div class="ptitle">🎯 مسكتوه! ${pName(D.out)}</div><div style="font-size:28px">الحين يحاول يخمّن الكلمة من جواله…</div>${timer}</section>`;
      else body = `<section class="pstage"><div class="ptag">اللي برا السالفة</div><div class="ptitle">${pName(D.out)}</div><div style="font-size:30px">الكلمة كانت: <b class="pword">${esc(D.word)}</b></div>
        <div style="font-size:26px">${!D.caught ? '😎 ما مسكتوه! ياخذ 3 نقاط' : D.guess === D.word ? '🔥 مسكتوه بس خمّن الكلمة صح! +2' : '✅ مسكتوه وما عرف الكلمة'}</div>${D.choices ? bars(D.tally || {}) : ''}${next}</section>`;
    } else if (P.mode === 'who') {
      body = P.phase === 'vote'
        ? `<section class="pstage">${rnd}<div class="ptitle">${esc(D.q)}</div>${timer}<div class="muted" style="font-size:24px">${Object.keys(D.votes).length} من ${D.voters.length} صوّتوا</div><button class="btn" data-nav onclick="pReveal()">اكشف الحين</button></section>`
        : `<section class="pstage">${rnd}<div class="ptitle" style="font-size:44px">${esc(D.q)}</div><div class="ptag">العائلة اختارت</div><div class="ptitle">${D.top.length ? D.top.map(pName).join(' و ') : '—'}</div>${bars(D.tally)}<div class="muted" style="font-size:20px">اللي صوّت مع الأغلبية ياخذ نقطة</div>${next}</section>`;
    } else {
      body = P.phase === 'answer'
        ? `<section class="pstage">${rnd}<div class="ptag">أكثر إجابة</div><div class="ptitle">${esc(D.q)}</div>${timer}<div class="muted" style="font-size:24px">${Object.keys(D.answers).length} من ${pplayers().length} جاوبوا</div><button class="btn" data-nav onclick="pReveal()">اكشف الحين</button></section>`
        : `<section class="pstage">${rnd}<div class="ptitle" style="font-size:44px">${esc(D.q)}</div><div class="fboard">${D.board.map((b, i) => `<div class="frow ${b.by.length ? 'hit' : ''}"><b>${i + 1}</b><span>${esc(b.label)}</span><em>${b.pts}</em><small>${b.by.map(pName).join('، ')}</small></div>`).join('')}</div>
          <div class="muted" style="font-size:19px">إجاباتكم: ${Object.entries(D.answers).map(([id, a]) => pName(id) + ': «' + esc(a) + '»').join(' · ') || '—'}</div>${next}</section>`;
    }
  }
  setTimeout(() => { if (P.until && P.phase !== 'reveal') { const el = document.getElementById('pLeft'); if (el) { const left = Math.max(0, Math.ceil((P.until - Date.now()) / 1000)); el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); } } }, 0);
  return header('🎉 جلسة العائلة', P.mode ? { salfa: 'برا السالفة', who: 'مين فينا؟', feud: 'أكثر إجابة' }[P.mode] : 'اختاروا لعبة', true) + `<main class="scroll party">${body}${P.mode ? side : ''}</main>`;
}
