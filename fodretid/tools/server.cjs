/* Fælles for testene: lille webserver med spillets mappe som rod, og hovedløs Chrome i mobilstørrelse.
   SHOTS=/sti  hvor skærmbilleder gemmes (standard tools/shots, som ikke kommer med i git) */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require(process.env.PUPPETEER || 'puppeteer-core');
const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'shots');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.css': 'text/css' };

/* extra: {'/kunde.js': 'tekst'} erstatter en fil (bruges til at teste en kunde) */
function serve(extra = {}) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      if (extra[url] != null) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(url)] || 'text/plain', 'Cache-Control': 'no-store' }); res.end(extra[url]); return; }
      let p = path.join(ROOT, url);
      if (p.endsWith(path.sep) || (fs.existsSync(p) && fs.statSync(p).isDirectory())) p = path.join(p, 'index.html');
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
const launch = (args = []) => puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
module.exports = { serve, launch, sleep, ROOT, SHOTS, fs, path };
