// Lee todas las fuentes de feeds.json y devuelve una lista corta y ordenada.
// Uso:  node build.js            -> escribe public/data.json
//       require('./build').collect()  -> lo usa server.js
const fs = require('fs');
const path = require('path');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const DAYS = 7;          // ventana: solo la última semana
const PER_FEED = 6;      // tope por fuente, para que nadie inunde la lista
const AI_RE = /\b(AI|A\.I\.|LLMs?|GPT|Claude|Gemini|OpenAI|Anthropic|DeepMind|Mistral|Llama|agents?|neural|transformers?|diffusion|machine learning|inference|fine-?tun\w+|RAG|MCP)\b/i;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
const clean = (s) => {
  if (!s) return '';
  s = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  s = decode(s).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return decode(s).replace(/\s+/g, ' ').trim();
};
const tag = (block, names) => {
  for (const n of names) {
    const m = block.match(new RegExp('<' + n + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + n + '>', 'i'));
    if (m) return m[1];
  }
  return '';
};
const cut = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

function parseFeed(xml, feed) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) || [];
  const out = [];
  // Algunas listas (GitHub Trending) no fechan cada entrada: se usa la fecha del propio feed.
  const head = xml.slice(0, xml.search(/<(item|entry)[\s>]/));
  const feedDate = clean(tag(head, ['pubDate', 'updated', 'lastBuildDate']));
  for (const b of blocks) {
    const date = new Date(clean(tag(b, ['pubDate', 'published', 'updated', 'dc:date'])) || feedDate);
    if (isNaN(date)) continue;
    let link = clean(tag(b, ['link']));
    if (!/^https?:/.test(link)) {
      const alt = b.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i) ||
                  b.match(/<link[^>]*href=["']([^"']+)["']/i);
      link = alt ? decode(alt[1]) : '';
    }
    if (!/^https?:\/\//.test(link)) continue;
    const text = clean(tag(b, ['description', 'summary', 'media:description', 'content:encoded', 'content']));
    let title = clean(tag(b, ['title']));
    let summary = cut(text, 230);
    if (!title) { title = cut(text, 200); summary = ''; }   // posts sin título (Bluesky)
    if (!title) continue;
    const item = { title, link, date: date.toISOString(), summary };
    const vid = b.match(/<yt:videoId>([\w-]+)</);
    if (vid) {
      if (/\/shorts\//.test(link)) continue;
      item.thumb = 'https://i.ytimg.com/vi/' + vid[1] + '/mqdefault.jpg';
      item.summary = '';
    }
    out.push(item);
  }
  return out;
}

async function fetchHN(feed, since) {
  const base = 'https://hn.algolia.com/api/v1/search?hitsPerPage=60&numericFilters=';
  const url = feed.url === 'show'
    ? base + encodeURIComponent('points>100,created_at_i>' + since) + '&tags=show_hn'
    : base + encodeURIComponent('points>250,created_at_i>' + since) + '&tags=story';
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const j = await r.json();
  let hits = j.hits || [];
  if (feed.url === 'ai') hits = hits.filter((h) => AI_RE.test(h.title) && !/^Show HN/.test(h.title));
  return hits.sort((a, b) => b.points - a.points).slice(0, 8).map((h) => ({
    title: h.title.replace(/^Show HN:\s*/, ''),
    link: h.url || 'https://news.ycombinator.com/item?id=' + h.objectID,
    date: h.created_at,
    summary: h.points + ' puntos · ' + (h.num_comments || 0) + ' comentarios',
    extra: 'https://news.ycombinator.com/item?id=' + h.objectID,
  }));
}

async function fetchOne(feed, since) {
  if (feed.kind === 'hn') return fetchHN(feed, since);
  const r = await fetch(feed.url, {
    headers: { 'user-agent': UA, accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*' },
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const xml = await r.text();
  if (!/<(item|entry)[\s>]/.test(xml)) throw new Error('vacío');   // respuesta sin entradas: se trata como fallo
  return feed.kind === 'trinos' ? parseTrinos(xml) : parseFeed(xml, feed);
}

// AINews publica cada día un repaso de los trinos de IA más comentados: autor, resumen y enlace.
// De ahí sale la pestaña de trinos, sin tocar X.
const TRINOS_POR_DIA = 25;
function parseTrinos(xml) {
  const out = [];
  const issues = (xml.match(/<item>[\s\S]*?<\/item>/g) || []).filter((b) => /<title>[^<]*AINews/.test(b));
  for (const issue of issues) {
    const date = new Date(clean(tag(issue, ['pubDate'])));
    if (isNaN(date)) continue;
    const body = decode(tag(issue, ['content:encoded']).replace(/<!\[CDATA\[|\]\]>/g, ''));
    const start = body.search(/Twitter Recap/i);
    if (start < 0) continue;
    const end = body.indexOf('Reddit Recap', start);
    const recap = body.slice(start, end < 0 ? undefined : end);
    const re = /<p><b>([^<]+)<\/b><\/p>|<li><p>([\s\S]*?)<\/p>/g;
    let m, theme = '', n = 0;
    while ((m = re.exec(recap)) && n < TRINOS_POR_DIA) {
      if (m[1]) { theme = clean(m[1]); continue; }
      const a = m[2].match(/<a[^>]*href="(https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+)"[^>]*>\s*@([A-Za-z0-9_]+)\s*<\/a>/);
      if (!a) continue;
      out.push({
        title: cut(clean(m[2]).replace(/\s+([:,.)])/g, '$1'), 420),
        link: a[1],
        date: new Date(date.getTime() - n * 1000).toISOString(),   // conserva el orden del repaso
        summary: theme,
        source: '@' + a[2],
        avatar: 'https://unavatar.io/x/' + a[2],
      });
      n++;
    }
  }
  return out;
}

async function collect(prev) {
  const feeds = JSON.parse(fs.readFileSync(path.join(__dirname, 'feeds.json'), 'utf8'));
  const since = Date.now() - DAYS * 864e5;
  const failed = [];
  const lists = await Promise.all(feeds.map(async (feed) => {
    try {
      const sec = Math.floor(since / 1000);
      const items = await fetchOne(feed, sec).catch(async () => {   // un segundo intento tras una pausa
        await new Promise((r) => setTimeout(r, 2500 + Math.random() * 2500));
        return fetchOne(feed, sec);
      });
      return items
        .filter((i) => Date.parse(i.date) >= since && Date.parse(i.date) <= Date.now() + 36e5)
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
        .slice(0, feed.max || PER_FEED)
        .map((i) => ({ ...i, source: i.source || feed.name, feed: feed.name, section: feed.section, lang: feed.lang, kind: feed.kind }));
    } catch (e) {
      failed.push(feed.name);
      return [];
    }
  }));
  // Si una fuente falla esta vez, se conserva lo que trajo en la lectura anterior.
  const kept = ((prev && prev.items) || []).filter((i) => failed.includes(i.feed || i.source) &&Date.parse(i.date) >= since);
  const seen = new Set();
  const items = lists.flat().concat(kept)
    .filter((i) => !seen.has(i.link) && seen.add(i.link))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const avatars = {};
  for (const f of feeds) if (f.avatar && !avatars[f.name]) avatars[f.name] = f.avatar;
  return { updated: new Date().toISOString(), sources: feeds.length, failed, avatars, items };
}

module.exports = { collect };

if (require.main === module) {
  const prevUrl = process.env.PREV_URL;
  const prev = prevUrl
    ? fetch(prevUrl, { signal: AbortSignal.timeout(15000) }).then((r) => r.json()).catch(() => null)
    : Promise.resolve(null);
  prev.then(collect).then((data) => {
    fs.writeFileSync(path.join(__dirname, 'public', 'data.json'), JSON.stringify(data));
    console.log(data.items.length + ' entradas de ' + (data.sources - data.failed.length) + '/' + data.sources + ' fuentes');
    if (data.failed.length) console.log('Sin respuesta: ' + data.failed.join(', '));
  });
}
