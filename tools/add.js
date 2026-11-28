// Resuelve handles de YouTube y los añade a feeds.json:  node tools/add.js
const fs = require('fs'), path = require('path');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const list = JSON.parse(process.argv[2]);
const dry = process.argv[3] === 'dry';
const file = path.join(__dirname, '..', 'feeds.json');
(async () => {
  const feeds = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const [handles, name, section, lang] of list) {
    let done = false;
    for (const h of handles.split('|')) {
      try {
        const t = await (await fetch('https://www.youtube.com/@' + h, { headers: { 'user-agent': UA, 'accept-language': 'es,en' } })).text();
        const m = t.match(/"(?:channelId|externalId)":"(UC[\w-]{22})"/);
        const title = (t.match(/<title>([^<]*)<\/title>/) || [])[1];
        if (!m) continue;
        const url = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + m[1];
        const x = await (await fetch(url, { headers: { 'user-agent': UA } })).text();
        const n = (x.match(/<entry>/g) || []).length;
        const last = (x.match(/<entry>[\s\S]*?<published>([^<]+)/) || [])[1];
        console.log('OK ', name, '| @' + h, '|', title, '|', n, last);
        if (n && !feeds.some((f) => f.url === url)) feeds.push({ name, section, lang, kind: 'video', url });
        done = true; break;
      } catch (e) {}
    }
    if (!done) console.log('FAIL', name, handles);
  }
  if (!dry) fs.writeFileSync(file, '[\n' + feeds.map((x) => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(feeds.length);
})();
