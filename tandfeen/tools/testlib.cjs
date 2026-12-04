/* Fælles testhjælp: lille webserver i spillets mappe og en hovedløs Chrome. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require(process.env.PUPPETEER || 'puppeteer-core');
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(__dirname, 'shots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.xml': 'application/xml', '.css': 'text/css', '.mp3': 'audio/mpeg' };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (p.endsWith(path.sep) || (fs.existsSync(p) && fs.statSync(p).isDirectory())) p = path.join(p, 'index.html');
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
/* Attrap af topscorerserveren (server/worker.js) til test_flow: svarer som serveren og husker alle kald.
   api.ok=false giver 500 på alt, som når serveren er nede. felt er det, der tælles (FELT). */
function scoresAttrap(felt, total = 1234) {
  return new Promise((resolve) => {
    let n = 0;
    const api = { log: [], ok: true, total };
    api.srv = http.createServer((req, res) => {
      const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
      if (req.method === 'OPTIONS') { res.writeHead(204, H); res.end(); return; }
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        let data = null; try { data = body ? JSON.parse(body) : null; } catch (e) {}
        api.log.push({ method: req.method, path: req.url, data, ok: api.ok });
        if (!api.ok) { res.writeHead(500, H); res.end('{"ok":false,"error":"server error"}'); return; }
        let out = { ok: false };
        if (req.url === '/total') out = { total: api.total };
        else if (req.url === '/run/start') out = { ok: true, run: 'attrap-loeb-' + String(++n).padStart(8, '0') };
        else if (req.url === '/run/finish') { api.total += data[felt] | 0; out = { ok: true, best: data.score, score: data.score, total: api.total, name: data.name ? true : null }; }
        res.writeHead(200, H); res.end(JSON.stringify(out));
      });
    });
    api.srv.listen(0, '127.0.0.1', () => { api.url = `http://127.0.0.1:${api.srv.address().port}`; resolve(api); });
  });
}
const launch = (extra = []) => puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...extra] });
module.exports = { ROOT, SHOTS, serve, launch, scoresAttrap, fs, path };
