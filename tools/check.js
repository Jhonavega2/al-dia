// Verifica candidatos: resuelve handles de YouTube a channel_id y prueba cada feed.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';

const yt = [
  // [handle, nombre, seccion, idioma]
  ['DotCSV', 'Dot CSV', 'divulgadores', 'es'],
  ['XavierMitjana', 'Xavier Mitjana', 'divulgadores', 'es'],
  ['LaHoraMaker', 'La Hora Maker', 'divulgadores', 'es'],
  ['QuantumFracture', 'QuantumFracture', 'ciencia', 'es'],
  ['CdeCiencia', 'CdeCiencia', 'ciencia', 'es'],
  ['Derivando', 'Derivando', 'ciencia', 'es'],
  ['elrobotdeplaton', 'El Robot de Platón', 'ciencia', 'es'],
  ['DateUnVlog', 'Date un Vlog', 'ciencia', 'es'],
  ['midudev', 'midudev', 'divulgadores', 'es'],
  ['AlejaviRivera', 'Alejavi Rivera', 'divulgadores', 'es'],
  ['Inteligencia-Artificial', 'Inteligencia Artificial', 'divulgadores', 'es'],
  ['TwoMinutePapers', 'Two Minute Papers', 'divulgadores', 'en'],
  ['aiexplained-official', 'AI Explained', 'divulgadores', 'en'],
  ['AndrejKarpathy', 'Andrej Karpathy', 'divulgadores', 'en'],
  ['YannicKilcher', 'Yannic Kilcher', 'divulgadores', 'en'],
  ['matthew_berman', 'Matthew Berman', 'divulgadores', 'en'],
  ['Fireship', 'Fireship', 'divulgadores', 'en'],
  ['DwarkeshPatel', 'Dwarkesh Patel', 'divulgadores', 'en'],
  ['bycloudAI', 'bycloud', 'divulgadores', 'en'],
  ['MachineLearningStreetTalk', 'ML Street Talk', 'divulgadores', 'en'],
  ['WesRoth', 'Wes Roth', 'divulgadores', 'en'],
  ['3blue1brown', '3Blue1Brown', 'ciencia', 'en'],
  ['veritasium', 'Veritasium', 'ciencia', 'en'],
  ['kurzgesagt', 'Kurzgesagt', 'ciencia', 'en'],
  ['WelchLabsVideo', 'Welch Labs', 'ciencia', 'en'],
  ['ArtemKirsanov', 'Artem Kirsanov', 'ciencia', 'en'],
  ['anthropic-ai', 'Anthropic', 'laboratorios', 'en'],
  ['OpenAI', 'OpenAI', 'laboratorios', 'en'],
  ['GoogleDeepMind', 'Google DeepMind', 'laboratorios', 'en'],
];

const feeds = [
  ['Simon Willison', 'personas', 'en', 'https://simonwillison.net/atom/everything/'],
  ['Andrej Karpathy (blog)', 'personas', 'en', 'https://karpathy.bearblog.dev/feed/'],
  ['Ethan Mollick', 'personas', 'en', 'https://www.oneusefulthing.org/feed'],
  ['Jack Clark · Import AI', 'personas', 'en', 'https://importai.substack.com/feed'],
  ['Latent Space', 'personas', 'en', 'https://www.latent.space/feed'],
  ['Gary Marcus', 'personas', 'en', 'https://garymarcus.substack.com/feed'],
  ['Nathan Lambert · Interconnects', 'personas', 'en', 'https://www.interconnects.ai/feed'],
  ['Sebastian Raschka', 'personas', 'en', 'https://magazine.sebastianraschka.com/feed'],
  ['Timothy B. Lee · Understanding AI', 'personas', 'en', 'https://www.understandingai.org/feed'],
  ['Lilian Weng', 'personas', 'en', 'https://lilianweng.github.io/index.xml'],
  ['Sam Altman', 'personas', 'en', 'https://blog.samaltman.com/posts.atom'],
  ['Zvi Mowshowitz', 'personas', 'en', 'https://thezvi.substack.com/feed'],
  ['Chip Huyen', 'personas', 'en', 'https://huyenchip.com/feed.xml'],
  ['Hamel Husain', 'personas', 'en', 'https://hamel.dev/index.xml'],
  ['Eugene Yan', 'personas', 'en', 'https://eugeneyan.com/rss/'],
  ['swyx', 'personas', 'en', 'https://www.swyx.io/rss.xml'],
  ['Simon Willison (Bluesky)', 'personas', 'en', 'https://bsky.app/profile/simonwillison.net/rss'],
  ['Ethan Mollick (Bluesky)', 'personas', 'en', 'https://bsky.app/profile/emollick.bsky.social/rss'],
  ['Yann LeCun (Bluesky)', 'personas', 'en', 'https://bsky.app/profile/yann-lecun.bsky.social/rss'],
  ['François Chollet (Bluesky)', 'personas', 'en', 'https://bsky.app/profile/fchollet.bsky.social/rss'],
  ['Carlos Santana · DotCSV (Bluesky)', 'personas', 'es', 'https://bsky.app/profile/dotcsv.bsky.social/rss'],
  ['AINews · resumen del Twitter de IA', 'resumen', 'en', 'https://news.smol.ai/rss.xml'],
  ['TLDR AI', 'resumen', 'en', 'https://tldr.tech/api/rss/ai'],
  ['The Batch', 'resumen', 'en', 'https://www.deeplearning.ai/the-batch/feed/'],
  ['Last Week in AI', 'resumen', 'en', 'https://lastweekin.ai/feed'],
  ['OpenAI', 'laboratorios', 'en', 'https://openai.com/news/rss.xml'],
  ['Google DeepMind', 'laboratorios', 'en', 'https://deepmind.google/blog/rss.xml'],
  ['Google AI', 'laboratorios', 'en', 'https://blog.google/technology/ai/rss/'],
  ['Google Research', 'laboratorios', 'en', 'https://research.google/blog/rss/'],
  ['Hugging Face', 'laboratorios', 'en', 'https://huggingface.co/blog/feed.xml'],
  ['Anthropic', 'laboratorios', 'en', 'https://www.anthropic.com/rss.xml'],
  ['Anthropic (news)', 'laboratorios', 'en', 'https://www.anthropic.com/news/rss.xml'],
  ['Meta AI', 'laboratorios', 'en', 'https://ai.meta.com/blog/rss/'],
  ['Mistral', 'laboratorios', 'en', 'https://mistral.ai/rss.xml'],
  ['Microsoft Research', 'laboratorios', 'en', 'https://www.microsoft.com/en-us/research/feed/'],
  ['NVIDIA AI', 'laboratorios', 'en', 'https://blogs.nvidia.com/blog/category/deep-learning/feed/'],
  ['Show HN', 'construyendo', 'en', 'https://hnrss.org/show?points=120'],
  ['Hacker News · IA', 'construyendo', 'en', 'https://hnrss.org/newest?q=AI+OR+LLM+OR+GPT+OR+Claude+OR+Gemini&points=200'],
  ['GitHub Trending', 'construyendo', 'en', 'https://mshibanami.github.io/GitHubTrendingRSS/daily/all.xml'],
  ['r/LocalLLaMA', 'construyendo', 'en', 'https://www.reddit.com/r/LocalLLaMA/top/.rss?t=day'],
  ['r/MachineLearning', 'construyendo', 'en', 'https://www.reddit.com/r/MachineLearning/top/.rss?t=day'],
  ['Product Hunt', 'construyendo', 'en', 'https://www.producthunt.com/feed'],
  ['Hugging Face Papers', 'construyendo', 'en', 'https://papers.takara.ai/api/feed'],
  ['Quanta Magazine', 'ciencia', 'en', 'https://www.quantamagazine.org/feed/'],
  ['Nature', 'ciencia', 'en', 'https://www.nature.com/nature.rss'],
  ['MIT Technology Review', 'ciencia', 'en', 'https://www.technologyreview.com/feed/'],
  ['Ars Technica · Ciencia', 'ciencia', 'en', 'https://arstechnica.com/science/feed/'],
  ['Naukas', 'ciencia', 'es', 'https://naukas.com/feed/'],
  ['Agencia SINC', 'ciencia', 'es', 'https://www.agenciasinc.es/var/ezwebin_site/storage/rss/rss_portada.xml'],
  ['Xataka · IA', 'ciencia', 'es', 'https://www.xataka.com/tag/inteligencia-artificial/rss2.xml'],
  ['Xataka', 'ciencia', 'es', 'https://www.xataka.com/feedburner.xml'],
  ['Microsiervos', 'ciencia', 'es', 'https://www.microsiervos.com/index.xml'],
];

async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'es,en;q=0.8' }, signal: AbortSignal.timeout(20000) });
  return { status: r.status, text: await r.text() };
}
const count = (t) => (t.match(/<(item|entry)[\s>]/g) || []).length;

(async () => {
  const out = [];
  await Promise.all(yt.map(async ([h, name, section, lang]) => {
    try {
      const { text } = await get('https://www.youtube.com/@' + h);
      const m = text.match(/"(?:channelId|externalId)":"(UC[\w-]{22})"/) || text.match(/channel\/(UC[\w-]{22})/);
      const title = (text.match(/<title>([^<]*)<\/title>/) || [])[1];
      if (!m) return console.log('YT FAIL', h);
      const url = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + m[1];
      const f = await get(url);
      console.log('YT', f.status, count(f.text), h, '|', title);
      if (f.status === 200 && count(f.text)) out.push({ name, section, lang, kind: 'video', url });
    } catch (e) { console.log('YT ERR', h, e.message); }
  }));
  await Promise.all(feeds.map(async ([name, section, lang, url]) => {
    try {
      const f = await get(url);
      const n = count(f.text);
      const last = (f.text.match(/<(?:pubDate|updated|published|dc:date)>([^<]+)</) || [])[1];
      console.log(f.status === 200 && n ? 'OK  ' : 'FAIL', f.status, n, name, '|', last);
      if (f.status === 200 && n) out.push({ name, section, lang, kind: 'post', url });
    } catch (e) { console.log('ERR ', name, e.message); }
  }));
  require('fs').writeFileSync(__dirname + '/ok.json', JSON.stringify(out, null, 1));
  console.log(out.length, 'ok');
})();
