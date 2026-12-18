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
