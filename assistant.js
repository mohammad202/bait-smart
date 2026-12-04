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

/* كل كلام يوصل بالصوت يمر على المساعد أول، وإذا ما عرفه يصير بحث */
(function hookVoice() {
  const searchVoice = window.__voice;
  window.__voice = function (text) {
    if (assistCommand(String(text || ''))) return;
    reply(text, 'أدوّر لك على «' + text + '»');
    searchVoice(text);
  };
})();
