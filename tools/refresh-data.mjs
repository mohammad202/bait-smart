// يجلب فيديوهات القنوات ومباريات روشن ويكتبها في data/*.json (يشغّله GitHub Actions كل 30 دقيقة)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const cfg = JSON.parse(readFileSync('config.json', 'utf8'));
const ID = /^UC[\w-]{22}$/;
const ids = [...new Set([...(cfg.categories || []).flatMap((c) => c.channels || []), ...(cfg.news?.channels || []), ...(cfg.karaoke?.channels || []), ...(cfg.karaoke?.arabic || [])])].filter((i) => ID.test(i));
const pick = (s, re) => (s.match(re) || [])[1] || '';
// فك الرموز: &amp; آخر شي عشان &amp;quot; ما تتحول غلط
const un = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
async function channel(id) {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { headers: { 'user-agent': 'Mozilla/5.0 SmartHomeTV' } });
  if (!r.ok) throw new Error(r.status);
  const xml = await r.text();
  const videos = xml.split('<entry>').slice(1).map((e) => {
    const v = pick(e, /<yt:videoId>([^<]+)<\/yt:videoId>/);
    return { v, title: un(pick(e, /<title>([^<]*)<\/title>/)), published: pick(e, /<published>([^<]+)<\/published>/),
      thumb: `https://i.ytimg.com/vi/${v}/hqdefault.jpg`, short: pick(e, /<link rel="alternate" href="([^"]+)"/).includes('/shorts/') };
  }).filter((x) => x.v && !x.short).slice(0, 12);
  return { id, title: un(pick(xml, /<title>([^<]*)<\/title>/)), videos };
}
let old = {}; try { old = JSON.parse(readFileSync('data/feeds.json', 'utf8')).channels || {}; } catch {}
const feeds = {};
for (const id of ids) { try { feeds[id] = await channel(id); } catch { if (old[id]) feeds[id] = old[id]; } }
const AR = {'Al-Hilal':'الهلال','Al-Nassr':'النصر','Al-Ittihad':'الاتحاد','Al-Ahli':'الأهلي','Al-Shabab':'الشباب','Al-Ettifaq':'الاتفاق','Al-Taawoun':'التعاون','Al-Fateh':'الفتح','Al-Fayha':'الفيحاء','Damac':'ضمك','Al-Khaleej':'الخليج','Al-Raed':'الرائد','Al-Riyadh':'الرياض','Al-Okhdood':'الأخدود','Al-Wehda':'الوحدة','Al-Qadsiah':'القادسية','Al-Kholood':'الخلود','Al-Orobah':'العروبة','Al-Orubah':'العروبة','Neom':'نيوم','Al-Najma':'النجمة','Al-Hazem':'الحزم','Al-Taee':'الطائي','Abha':'أبها','Al-Akhdoud':'الأخدود'};
const ar = (n) => AR[n] || AR[(n || '').replace(/ FC$/, '')] || n;
const get = async (u) => { try { const r = await fetch(u); return r.ok ? await r.json() : {}; } catch { return {}; } };
const base = 'https://www.thesportsdb.com/api/v1/json/123';
const [next, past] = await Promise.all([get(`${base}/eventsnextleague.php?id=4668`), get(`${base}/eventspastleague.php?id=4668`)]);
const map = (e) => ({ home: ar(e.strHomeTeam), away: ar(e.strAwayTeam), hs: e.intHomeScore, as: e.intAwayScore,
  ts: e.strTimestamp || (e.dateEvent && e.strTime ? `${e.dateEvent}T${e.strTime}` : e.dateEvent), round: e.intRound, league: e.strLeague,
  venue: e.strVenue, homeBadge: e.strHomeTeamBadge, awayBadge: e.strAwayTeamBadge });
const matches = { next: (next.events || []).map(map).slice(0, 10), past: (past.events || []).map(map).slice(0, 10) };
mkdirSync('data', { recursive: true });
const at = new Date().toISOString();
writeFileSync('data/feeds.json', JSON.stringify({ at, channels: feeds }));
if (matches.next.length || matches.past.length) writeFileSync('data/matches.json', JSON.stringify({ at, ...matches }));
console.log('channels', Object.keys(feeds).length, 'matches', matches.next.length, matches.past.length);

/* ---------------- 🎤 مكتبة الكاريوكي: تتجهز مرة باليوم من بحث يوتيوب (بدون مفتاح) ---------------- */
import { existsSync, statSync } from 'node:fs';
const KAR_FILE = 'data/karaoke.json';
const karOld = existsSync(KAR_FILE) ? JSON.parse(readFileSync(KAR_FILE, 'utf8')) : null;
const ytSearch = async (q) => {
  const r = await fetch('https://www.youtube.com/results?hl=ar&gl=SA&search_query=' + encodeURIComponent(q), { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36', 'accept-language': 'ar,en;q=0.8' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(r.status);
  const html = await r.text(), m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) throw new Error('no data');
  const out = [], seen = new Set();
  (function walk(o) {
    if (!o || typeof o !== 'object' || out.length >= 14) return;
    if (o.videoRenderer) {
      const v = o.videoRenderer, id = v.videoId, title = (v.title?.runs || []).map((x) => x.text).join(''), len = v.lengthText?.simpleText || '';
      const secs = len.split(':').reduce((a, x) => a * 60 + (+x || 0), 0);
      if (id && !seen.has(id) && secs >= 60 && secs <= 15 * 60) { seen.add(id); out.push({ v: id, title, by: (v.ownerText?.runs || [])[0]?.text || '', len }); }
      return;
    }
    for (const k in o) walk(o[k]);
  })(JSON.parse(m[1]));
  return out;
};
if (cfg.karaokeLib) {
  // يوتيوب يقطع الطلبات الكثيرة من سيرفرات GitHub، فنبني المكتبة على دفعات: 4 عمليات بحث بكل تشغيل (كل نص ساعة)
  const lib = karOld && karOld.groups ? karOld : { at: new Date(0).toISOString(), groups: [], done: {} };
  lib.done = lib.done || {};
  const day = new Date().toISOString().slice(0, 10);
  const todo = [];
  for (const g of cfg.karaokeLib) for (const q of g.queries) if (lib.done[q] !== day) todo.push([g, q]);
  // الأولوية للمجموعات الفاضية
  const count = (id) => (lib.groups.find((x) => x.id === id) || { songs: [] }).songs.length;
  todo.sort((a, b) => count(a[0].id) - count(b[0].id));
  let n = 0;
  for (const [g, q] of todo.slice(0, 4)) {
    let res = null;
    for (let t = 0; t < 2 && !res; t++) { try { res = await ytSearch(q); } catch (e) { console.log('karaoke search failed', q, e.message); await new Promise((r) => setTimeout(r, 4000)); } }
    if (!res) break;   // انقطعنا: نكمل التشغيل الجاي
    let grp = lib.groups.find((x) => x.id === g.id); if (!grp) { grp = { id: g.id, title: g.title, songs: [] }; lib.groups.push(grp); }
    grp.title = g.title;
    const seen = new Set(grp.songs.map((x) => x.v));
    for (const s of res) if (!seen.has(s.v)) { seen.add(s.v); grp.songs.push(s); }
    grp.songs = grp.songs.slice(-(g.max || 30) * 2).slice(0, (g.max || 30) * 2);
    lib.done[q] = day; n++;
    await new Promise((r) => setTimeout(r, 2500));
  }
  lib.groups.sort((a, b) => cfg.karaokeLib.findIndex((g) => g.id === a.id) - cfg.karaokeLib.findIndex((g) => g.id === b.id));
  if (n) { lib.at = new Date().toISOString(); writeFileSync(KAR_FILE, JSON.stringify(lib)); }
  console.log('karaoke', n, 'queries ·', lib.groups.map((g) => g.id + ':' + g.songs.length).join(' '));
}

