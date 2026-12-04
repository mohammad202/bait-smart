/* =====================================================================
   مساعد البيت: تكلّمه بالريموت أو الجوال، يفهم ويرد بصوت وينفّذ
   يشتغل بدون إنترنت إضافي ولا مفاتيح — أوامر عربية مفهومة
   ===================================================================== */
'use strict';
const ASSIST_NAME = 'سمارت';

function say(text) {
  // صوت التطبيق (Android) أولاً، وإلا صوت المتصفح
  try { if (window.SmartHome && typeof SmartHome.speak === 'function') { SmartHome.speak(text); return; } } catch (e) {}
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}

/* فقاعة الرد على الشاشة مثل أفلام الخيال العلمي */
function assistBubble(heard, reply) {
  if (typeof route !== 'undefined' && route === 'smart') return;   // في شاشة سمارت الرد يطلع في المحادثة
  let b = document.getElementById('assist');
  if (!b) { b = document.createElement('div'); b.id = 'assist'; document.body.appendChild(b); }
  b.innerHTML = `<div class="aorb"><i></i><i></i><i></i></div><div class="atext">${heard ? `<div class="aheard">«${esc(heard)}»</div>` : ''}<div class="areply">${esc(reply)}</div></div>`;
  b.classList.add('on'); clearTimeout(assistBubble.t);
  assistBubble.t = setTimeout(() => b.classList.remove('on'), 7000);
}
function reply(heard, text) { assistBubble(heard, text); say(text); return true; }

const has = (t, ...ws) => ws.some((w) => t.includes(normAr(w)));

/* يفهم الأمر — يرجع true إذا عرفه */
function assistCommand(raw) {
  const t = normAr(raw).replace(/^(يا )?سمارت\s*/, '');
  const h = raw;
  // الوقت والتاريخ
  if (has(t, 'كم الساعه', 'الساعه كم', 'الوقت')) return reply(h, 'الساعة الحين ' + new Date().toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }));
  if (has(t, 'التاريخ', 'اليوم وش', 'كم التاريخ')) return reply(h, 'اليوم ' + new Date().toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }) + '، الموافق ' + new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' }));
  // الصلاة
  if (has(t, 'صلاه', 'الاذان', 'اذان')) {
    const np = typeof nextPrayer === 'function' ? nextPrayer() : null;
    if (!np) return reply(h, 'ما عندي أوقات الصلاة الحين، تأكد من الإنترنت');
    return reply(h, `الصلاة الجاية ${np.ar} الساعة ${fmt12(np.time)}${np.mins != null ? '، باقي ' + (np.mins >= 60 ? Math.floor(np.mins / 60) + ' ساعة و' + (np.mins % 60) + ' دقيقة' : np.mins + ' دقيقة') : ''}`);
  }
  // الطقس
  if (has(t, 'الطقس', 'الجو', 'الحراره', 'غبار')) {
    if (!weather) return reply(h, 'ما وصلتني بيانات الطقس للحين');
    return reply(h, `الجو الحين ${weather.t} درجة، ${WCODE(weather.code)}${typeof dustAlert === 'function' && dustAlert() ? '، وفيه غبار مرتفع انتبهوا' : ''}`);
  }
  // التحكم بالتشغيل
  if (has(t, 'وقف', 'ايقاف', 'اسكت', 'بس خلاص')) { if (playerOn()) { closePlayer(); return reply(h, 'تم، وقّفت'); } return reply(h, 'ما فيه شي شغّال'); }
  if (has(t, 'التالي', 'اللي بعده')) { if (playerOn()) { nextItem(); return reply(h, 'التالي'); } }
  if (has(t, 'الرئيسيه', 'رجعني', 'البيت')) { if (playerOn()) closePlayer(); go('home'); return reply(h, 'رجعتك للرئيسية'); }
  // القرآن والأذكار
  if (has(t, 'اذكار', 'دعاء الصباح', 'قران الصباح')) { startMorning(); return reply(h, 'أبشر، شغّلت قرآن وأذكار الصباح'); }
  if (has(t, 'الحرم', 'مكه مباشر')) { playLive(0); return reply(h, 'هذا الحرم المكي مباشر'); }
  // الألعاب
  if (has(t, 'مسابقه', 'اسئله')) { go('game'); return reply(h, 'يلا مسابقة! امسحوا الكود بجوالاتكم'); }
  if (has(t, 'سباق', 'سيارات')) { go('race'); return reply(h, 'جهّزوا سياراتكم! امسحوا الكود'); }
  // التطبيقات
  for (const [id, a] of Object.entries(CFG.apps || {})) {
    const names = [a.name, id, ...(APP_WORDS[id] || [])];
    if (names.some((n) => t.includes(normAr(n)))) { openApp(id); return reply(h, 'أفتح لك ' + a.name); }
  }
  // الأقسام
  for (const c of CFG.categories || []) {
    const words = [c.title, ...(CAT_WORDS[c.id] || [])];
    if (words.some((w) => t.includes(normAr(w)))) { go('cat', c.id); return reply(h, 'هذا قسم ' + c.title); }
  }
  // تحية
  if (has(t, 'السلام عليكم')) return reply(h, 'وعليكم السلام ورحمة الله، وش أقدر أسوي لك؟');
  if (has(t, 'مرحبا', 'هلا', 'شلونك', 'كيفك')) return reply(h, 'هلا والله! أنا مساعد البيت، قل لي شغّل القرآن، أو كم باقي على الصلاة، أو افتح نتفليكس');
  if (has(t, 'وش تقدر', 'ساعدني', 'وش تسوي')) return reply(h, 'أقدر أقول لك الوقت والصلاة والطقس، وأفتح التطبيقات والأقسام، وأشغّل الحرم والأذكار، وأبدأ المسابقة والسباق. وأي شي ثاني أدوّره لك');
  return false;
}
const APP_WORDS = { netflix: ['نتفلكس', 'نيتفليكس'], shahid: ['شاهد'], youtube: ['يوتيوب', 'يوتوب'], youtubekids: ['يوتيوب كيدز', 'كيدز'], prime: ['برايم', 'امازون'], disney: ['ديزني'], appletv: ['ابل تي في'], starzplay: ['ستارز'], osn: ['او اس ان'] };
const CAT_WORDS = { quran: ['قران', 'القران'], deen: ['دروس', 'ديني'], movies: ['افلام', 'فلم'], turkish: ['تركي', 'مسلسلات'], sport: ['رياضه', 'مباريات', 'كوره'], motivate: ['تحفيز'], learn: ['تعليم', 'اطفال'], english: ['انجليزي', 'انقليزي'] };

/* ================= جارفس: ذكاء اصطناعي حقيقي (Claude) =================
   المفتاح محفوظ في هذا التلفزيون بس (ما ينرفع لأي مكان)، يُدخل من الجوال الريموت */
const AI_MODEL = 'claude-haiku-5-5';
let aiHistory = [];
const aiKey = () => store.get('aiKey', '');
function aiContext() {
  const np = typeof nextPrayer === 'function' ? nextPrayer() : null;
  return [
    'الوقت الحين: ' + new Date().toLocaleString('ar-SA-u-nu-latn', { weekday: 'long', hour: 'numeric', minute: '2-digit' }),
    'التاريخ الهجري: ' + (() => { try { return new Date().toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } })(),
    'المدينة: ' + (typeof city === 'function' ? city()[0] : 'الرياض'),
    np ? `الصلاة الجاية: ${np.ar} ${fmt12(np.time)}${np.mins != null ? ' (باقي ' + np.mins + ' دقيقة)' : ''}` : '',
    weather ? `الطقس: ${weather.t}° ${WCODE(weather.code)}` : '',
    'التطبيقات: ' + Object.entries(CFG.apps || {}).map(([id, a]) => id + '=' + a.name).join('، '),
    'الأقسام: ' + (CFG.categories || []).map((c) => c.id + '=' + c.title).join('، '),
  ].filter(Boolean).join('\n');
}
const AI_SYSTEM = `أنت «سمارت»، مساعد ذكي لعائلة سعودية مسلمة على شاشة التلفزيون في البيت، مثل جارفس.
تكلّم باللهجة السعودية، بلطف واحترام، وردودك قصيرة (جملة أو جملتين) لأنها تُقرأ بصوت.
احترم القيم الإسلامية والعائلية، والمحتوى مناسب للأطفال. لا تختلق معلومات؛ إذا ما تعرف قل ما أعرف.
في الفتوى والأمور الطبية والمالية الجادة: أعط معلومة عامة وانصح بالرجوع لأهل الاختصاص.
تقدر تتحكم بالشاشة. رد دائماً بـ JSON فقط بهذا الشكل:
{"say":"ردك","action":{"type":"none|app|cat|search|youtube|home|stop|quran|game|race","id":"","q":""}}
app: id من التطبيقات. cat: id من الأقسام. search/youtube: q كلمة البحث. quran: قرآن وأذكار الصباح.`;
async function askAI(text) {
  aiHistory.push({ role: 'user', content: text });
  aiHistory = aiHistory.slice(-10);
  assistBubble(text, '…أفكّر');
  const sys = AI_SYSTEM + '\n\nمعلومات الحين:\n' + aiContext();
  let out;
  if (/^AIza/.test(aiKey())) {
    // Gemini المجاني من جوجل
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': aiKey() },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: aiHistory.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: 400, responseMimeType: 'application/json' } }),
    });
    if (r.status === 400 || r.status === 401 || r.status === 403) throw new Error('key');
    if (r.status === 429) { aiHistory.pop(); throw new Error('limit'); }
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json();
    out = ((j.candidates || [])[0]?.content?.parts || []).map((x) => x.text || '').join('').trim();
  } else {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': aiKey(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 400, system: sys, messages: aiHistory }),
  });
  if (r.status === 401) throw new Error('key');
  if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json();
  out = (j.content || []).map((c) => c.text || '').join('').trim();
  }
  aiHistory.push({ role: 'assistant', content: out });
  let d; try { d = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch (e) { d = { say: out, action: { type: 'none' } }; }
  reply(text, String(d.say || '').slice(0, 400));
  aiAct(d.action || {});
}
function aiAct(a) {
  const id = String(a.id || ''), q = String(a.q || '').slice(0, 60);
  switch (a.type) {
    case 'app': if (CFG.apps && CFG.apps[id]) openApp(id); break;
    case 'cat': if ((CFG.categories || []).some((c) => c.id === id)) go('cat', id); break;
    case 'search': if (q) { qBuf = q; go('browse'); setTimeout(qShow, 300); } break;
    case 'youtube': if (q) { qBuf = q; searchWhere('youtube'); } break;
    case 'home': if (playerOn()) closePlayer(); go('home'); break;
    case 'stop': if (playerOn()) closePlayer(); break;
    case 'quran': startMorning(); break;
    case 'game': go('game'); break;
    case 'race': go('race'); break;
  }
}

/* كل كلام يوصل بالصوت: الأوامر السريعة أول، بعدها الذكاء الاصطناعي، وإلا بحث */
(function hookVoice() {
  const searchVoice = window.__voice;
  window.__voice = async function (text) {
    text = String(text || '').trim(); if (!text) return;
    if (assistCommand(text)) return;
    if (aiKey()) {
      try { await askAI(text); return; }
      catch (e) { if (e.message === 'key') reply(text, 'مفتاح الذكاء غلط أو منتهي، غيّره من الجوال'); else if (e.message === 'limit') reply(text, 'خلص رصيد اليوم المجاني، بكرة يرجع. بدوّر لك بدالها'); else reply(text, 'ما قدرت أوصل للذكاء الحين، بدوّر لك بدالها'); }
    } else reply(text, 'أدوّر لك على «' + text + '»');
    searchVoice(text);
  };
})();
