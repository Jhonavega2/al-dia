// Busca una foto para cada fuente y la guarda en feeds.json (campo "avatar").
//   node tools/avatars.js        -> solo las que no tienen
const fs = require('fs'), path = require('path');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const file = path.join(__dirname, '..', 'feeds.json');
const GH = { // personas con blog propio: su foto de GitHub
  'Simon Willison': 'simonw', 'Andrej Karpathy (blog)': 'karpathy', 'Lilian Weng': 'lilianweng', 'Chip Huyen': 'chiphuyen',
  'Hamel Husain': 'hamelsmu', 'Eugene Yan': 'eugeneyan', 'swyx': 'swyxio', 'Sam Altman': 'sama',
  'Sebastian Raschka': 'rasbt', 'Nathan Lambert · Interconnects': 'natolambert', 'Hugging Face': 'huggingface',
  'GitHub Trending': 'github', 'Hugging Face Papers': 'huggingface', 'Mistral': 'mistralai', 'OpenAI': 'openai',
  'Google DeepMind': 'google-deepmind', 'Microsoft Research': 'microsoft', 'NVIDIA AI': 'NVIDIA',
  'Google Research': 'google-research', 'Google AI': 'google',
};
const get = (u) => fetch(u, { headers: { 'user-agent': UA, 'accept-language': 'en' }, signal: AbortSignal.timeout(20000) });
const dec = (s) => s.replace(/&amp;/g, '&');
async function find(f) {
  if (f.kind === 'video') {
    const id = f.url.split('channel_id=')[1];
    const t = await (await get('https://www.youtube.com/channel/' + id)).text();
    const m = t.match(/<meta property="og:image" content="([^"]+)"/);
    return m && dec(m[1]).replace(/=s\d+[^/]*$/, '=s88-c-k-c0x00ffffff-no-rj');
  }
  const b = f.url.match(/bsky\.app\/profile\/([^/]+)\/rss/);
  if (b) return (await (await get('https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=' + b[1])).json()).avatar;
  if (GH[f.name]) return 'https://github.com/' + GH[f.name] + '.png?size=88';
  if (f.kind === 'hn') return 'https://news.ycombinator.com/y18.svg';
  const x = await (await get(f.url)).text();
  const head = x.slice(0, Math.max(0, x.search(/<(item|entry)[\s>]/)));
  const m = head.match(/<image>[\s\S]*?<url>\s*([^<\s]+)/) || head.match(/<itunes:image[^>]*href="([^"]+)"/) || head.match(/<(?:logo|icon)>\s*([^<\s]+)/);
  if (m && /^https:\/\//.test(m[1])) return dec(m[1]);
  return 'https://www.google.com/s2/favicons?sz=128&domain=' + new URL(f.url).hostname.replace(/^www\./, '');
}
(async () => {
  const feeds = JSON.parse(fs.readFileSync(file, 'utf8'));
  await Promise.all(feeds.map(async (f) => {
    if (f.avatar) return;
    try { const a = await find(f); if (a && /^https:\/\//.test(a)) f.avatar = a; } catch (e) {}
    console.log(f.avatar ? 'OK  ' : 'FALTA', f.name, '|', (f.avatar || '').slice(0, 70));
  }));
  fs.writeFileSync(file, '[\n' + feeds.map((x) => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n');
})();
