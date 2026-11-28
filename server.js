// Servidor local: cada vez que abres la página vuelve a leer las fuentes.
//   node server.js   ->  http://localhost:4321
const http = require('http');
const fs = require('fs');
const path = require('path');
const { collect } = require('./build');

const PORT = process.env.PORT || 4321;
const FRESH_MS = 3 * 60 * 1000;   // si recargas antes de 3 min, reutiliza la lectura anterior
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

let cache = null, at = 0, pending = null;
async function data() {
  if (cache && Date.now() - at < FRESH_MS) return cache;
  pending ||= collect().then((d) => { cache = d; at = Date.now(); }).finally(() => { pending = null; });
  await pending;
  return cache;
}

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  try {
    if (url === '/data.json') {
      const body = JSON.stringify(await data());
      res.writeHead(200, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' });
      return res.end(body);
    }
    const file = path.join(__dirname, 'public', url === '/' ? 'index.html' : path.normalize(url).replace(/^([\\/]|\.\.)+/, ''));
    if (!file.startsWith(path.join(__dirname, 'public'))) throw new Error('fuera');
    const buf = fs.readFileSync(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('No encontrado');
  }
}).listen(PORT, () => console.log('Al Día abierto en http://localhost:' + PORT));
