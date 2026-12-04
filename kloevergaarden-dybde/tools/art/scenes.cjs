// Baggrunde til Kløvergården. Bygges af de samme sprites som spillet (src/art/art.js).
// Brug: node tools/art/scenes.cjs [navn ...]   (uden navn: alle)
// Skriver assets/bg/<navn>.jpg (1920x1080, JPG kvalitet 85) og et tjekbillede i /home/claude/kg-art-shots/.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
global.window = global;
require(path.join(ROOT, 'src/art/art.js'));
require(path.join(ROOT, 'src/art/billedbog.js'));
const ART = global.KG.ART;
const { B, rng, shade, mix, iso } = ART._lib;
const W = 1920, H = 1080;

function nest(s, x, y, k) {
  const i = s.svg.indexOf('>');
  let head = s.svg.slice(0, i);
  head = head.replace('<svg ', `<svg x="${(x - s.ax * k).toFixed(1)}" y="${(y - s.ay * k).toFixed(1)}" `)
    .replace(`width="${s.w}" height="${s.h}"`, `width="${(s.w * k).toFixed(1)}" height="${(s.h * k).toFixed(1)}" overflow="visible"`);
  return head + s.svg.slice(i);
}
function raw(b) { return (b.defs.length ? '<defs>' + b.defs.join('') + '</defs>' : '') + b.o.join(''); }

class Scene {
  constructor(name) { this.name = name; this.ground = []; this.items = []; this.over = []; this.n = 0; }
  put(name, p, x, y, k, sortY) { this.items.push({ y: sortY === undefined ? y : sortY, i: this.n++, el: nest(ART.sprite(name, p), x, y, k) }); }
  flat(name, p, x, y, k) { this.ground.push(nest(ART.sprite(name, p), x, y, k)); }
  svg() {
    this.items.sort((a, b) => a.y - b.y || a.i - b.i);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
      this.ground.join('') + this.items.map((q) => q.el).join('') + this.over.join('') + '</svg>';
  }
}

/* ---------- græs ---------- */
function grass(key, opt = {}) {
  const b = new B('grass' + key), r = rng('grass' + key), snow = !!opt.snow, wrap = !!opt.wrap;
  const w = opt.w || W, h = opt.h || H;
  const base = opt.base || (snow ? ['#f4f8fd', '#e2ecf7'] : ['#8cce4e', '#72bb3e']);
  b.rect(0, 0, w, h, 0, b.lin(base));
  const rep = (fn) => { for (const dx of wrap ? [-w, 0, w] : [0]) for (const dy of wrap ? [-h, 0, h] : [0]) fn(dx, dy); };
  // store bløde pletter
  for (let i = 0; i < (opt.patches || 34); i++) {
    const x = r() * w, y = r() * h, rx = 120 + r() * 220, ry = rx * (0.45 + r() * 0.2), light = r() < 0.5;
    const c = snow ? (light ? '#ffffff' : '#c8d8ec') : (light ? '#b4e46a' : '#4f9a2c');
    const g = b.rad([[0, c, snow ? 0.55 : 0.32], [1, c, 0]]);
    rep((dx, dy) => b.ell(x + dx, y + dy, rx, ry, g));
  }
  // græstotter
  const nt = opt.tufts === undefined ? 900 : opt.tufts;
  for (let i = 0; i < nt; i++) {
    const x = r() * w, y = r() * h, s = (0.7 + r() * 0.7) * (opt.tuftScale || 1) * (0.75 + 0.5 * y / h);
    const dark = snow ? '#6a8a5a' : (r() < 0.75 ? '#4f9a2e' : '#3f8526'), light = snow ? '#8aa87a' : '#a8de66';
    rep((dx, dy) => {
      const X = x + dx, Y = y + dy;
      if (X < -30 || X > w + 30 || Y < -30 || Y > h + 30) return;
      if (snow && r() < 0.6) return;
      for (const [ox, lx, hh] of [[-3, -6, 10], [0, 1, 14], [3, 7, 9]]) {
        const pa = b.P().M(X + ox * s - 1.6 * s, Y).Q(X + ox * s, Y - hh * s * 0.5, X + lx * s, Y - hh * s).Q(X + ox * s + 0.4 * s, Y - hh * s * 0.45, X + ox * s + 1.6 * s, Y).Z();
        b.path(pa, ox === 0 ? light : dark, { op: snow ? 0.7 : 0.85 });
      }
    });
  }
  // små blomster
  const nf = opt.flowers === undefined ? 160 : opt.flowers;
  const fc = ['#ffffff', '#ffffff', '#ffd23a', '#f7a8c4', '#c9a8f0'];
  for (let i = 0; i < nf; i++) {
    const x = r() * w, y = r() * h, c = fc[i % fc.length], s = 1.3 + r() * 0.9 + 1.2 * y / h;
    rep((dx, dy) => {
      const X = x + dx, Y = y + dy;
      if (X < -20 || X > w + 20 || Y < -20 || Y > h + 20) return;
      for (let j = 0; j < 5; j++) { const a = j * 1.2566; b.circle(X + Math.cos(a) * s, Y + Math.sin(a) * s * 0.8, s * 0.85, c); }
      b.circle(X, Y, s * 0.6, c === '#ffd23a' ? '#f08a20' : '#ffd23a');
    });
  }
  if (snow) for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h; rep((dx, dy) => b.circle(x + dx, y + dy, 0.8 + r() * 1.4, '#ffffff', { op: 0.9 })); }
  return raw(b);
}
function sandPath(key, pts, width, snow) {
  const b = new B('path' + key);
  const edge = snow ? '#d6e2ee' : '#d4bb80', fill = snow ? '#f6f9fc' : '#ecd9a6', hi = snow ? '#ffffff' : '#f6e8c0';
  b.curve(pts, edge, width + 8, { op: 0.9 });
  b.curve(pts, fill, width);
  b.curve(pts, hi, width * 0.35, { op: 0.6 });
  const r = rng('p' + key);
  if (!snow) for (let i = 0; i < pts.length * 8; i++) {
    const k = Math.floor(r() * (pts.length - 1)), t = r(), x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t + (r() - 0.5) * width * 0.7, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t + (r() - 0.5) * width * 0.35;
    b.ell(x, y, 2 + r() * 2.5, 1.2 + r(), r() < 0.5 ? '#d4bb80' : '#fff4d4', { op: 0.7 });
  }
  return raw(b);
}
function light(key, cx, cy, rad, col, a) {
  const b = new B('light' + key);
  b.rect(0, 0, W, H, 0, b.rad([[0, col, a], [0.5, col, a * 0.45], [1, col, 0]], cx / W, cy / H, rad));
  return raw(b);
}
function vignette(key, a, col) {
  const b = new B('vig' + key);
  b.rect(0, 0, W, H, 0, b.rad([[0, col || '#1a3a0a', 0], [0.7, col || '#1a3a0a', 0], [1, col || '#1a3a0a', a]], 0.5, 0.5, 0.75));
  return raw(b);
}

/* ---------- hjælpere til marker og hegn ---------- */
function field(sc, x, y, k, w, d, crop, stage, opt = {}) {
  sc.flat('plot', { w, d, soil: opt.soil === undefined ? 0.9 : opt.soil, snow: opt.snow }, x, y, k);
  if (!crop) return;
  for (let j = 0; j < d * 2; j++) for (let i = 0; i < w * 2; i++) {
    const q = iso(0.25 + 0.5 * i, 0.25 + 0.5 * j);
    const st = typeof stage === 'function' ? stage(i, j) : stage;
    sc.put('crop', { crop, stage: st, sick: !!opt.sick, seed: (opt.seed || 0) * 100 + j * 10 + i }, x + q[0] * k, y + q[1] * k, k);
  }
}
function fenceBox(sc, x, y, k, w, d, snow) {
  const P = (gx, gy) => { const q = iso(gx, gy); return [x + q[0] * k, y + q[1] * k]; };
  let a = P(0, 0); sc.put('fence', { len: w, dir: 'x', snow }, a[0], a[1], k, a[1]);
  sc.put('fence', { len: d, dir: 'y', snow }, a[0], a[1], k, a[1] + 1);
  a = P(0, d); sc.put('fence', { len: w, dir: 'x', snow }, a[0], a[1], k, P(w / 2, d)[1] + 20);
  a = P(w, 0); sc.put('fence', { len: d, dir: 'y', snow }, a[0], a[1], k, P(w, d / 2)[1] + 20);
}
function trees(sc, list, k, snow) {
  for (const t of list) {
    const [name, x, y, s, extra] = t;
    if (name === 'pine') sc.put('pine', Object.assign({ seed: x + y, snow }, extra || {}), x, y, k * (s || 1));
    else if (name === 'bush') sc.put('bush', Object.assign({ seed: x + y, snow }, extra || {}), x, y, k * (s || 1));
    else sc.put('tree', Object.assign({ kind: name, seed: x * 7 + y, snow }, extra || {}), x, y, k * (s || 1));
  }
}

/* ---------- startskærm A: gården om morgenen ---------- */
// Skærmpositioner i 1920x1080. Venstre forreste del er rolig (landmanden), midten af toppen er rolig (logoet).
function startA(jul) {
  const sc = new Scene('start_a' + (jul ? '_jul' : '')), K = 1.9, snow = !!jul, j = jul ? 'j' : '';
  const at = (x, y, gx, gy) => { const q = iso(gx, gy); return [x + q[0] * K, y + q[1] * K]; };
  sc.ground.push(grass('startA' + j, { snow, tufts: 1100, flowers: jul ? 0 : 170 }));
  // stier
  sc.ground.push(sandPath('a1' + j, [[1168, 452], [1150, 540], [1112, 650], [1100, 760], [1140, 880], [1196, 1000], [1226, 1110]], 54, snow));
  sc.ground.push(sandPath('a2' + j, [[1585, 575], [1500, 615], [1330, 640], [1160, 640]], 44, snow));
  // gården
  sc.put('house', { snow, lit: snow }, 1150, 330, K, 420);
  sc.put('barn', { snow, lit: snow }, 1500, 445, K, 520);
  // marker
  const F = [760, 470];
  if (!jul) {
    let a = at(F[0], F[1], 0, 0); field(sc, a[0], a[1], K, 2, 2, 'korn', 3, { seed: 1 });
    a = at(F[0], F[1], 2.3, 0); field(sc, a[0], a[1], K, 2, 2, 'kloever', 3, { seed: 2 });
    a = at(F[0], F[1], 0, 2.3); field(sc, a[0], a[1], K, 2, 2, 'kaal', 3, { seed: 3 });
    a = at(F[0], F[1], 2.3, 2.3); field(sc, a[0], a[1], K, 2, 2, 'kartoffel', 3, { seed: 4 });
    a = at(F[0], F[1], 4.75, 0); field(sc, a[0], a[1], K, 0.5, 4.3, 'blomst', 3, { seed: 5, soil: 0.8 });
  } else {
    for (const g of [[0, 0], [2.3, 0], [0, 2.3], [2.3, 2.3]]) { const a = at(F[0], F[1], g[0], g[1]); field(sc, a[0], a[1], K, 2, 2, null, 0, { snow: true }); }
  }
  // dyr og ting
  fenceBox(sc, 1360, 670, K, 3.4, 2.3, snow);
  if (!jul) {
    let c = at(1360, 670, 1.3, 1.0); sc.put('cow', { seed: 1 }, c[0], c[1], K * 0.85);
    c = at(1360, 670, 2.6, 1.5); sc.put('cow', { seed: 4, flip: true }, c[0], c[1], K * 0.85);
    sc.put('hen', { col: 'brun' }, 1250, 880, K); sc.put('hen', { col: 'hvid', flip: true }, 1205, 905, K); sc.put('hen', { col: 'brun', flip: true }, 1290, 915, K);
    sc.put('beehive', {}, 1700, 560, K); sc.put('beehive', {}, 1752, 592, K);
    sc.put('haybale', {}, 1650, 650, K); sc.put('haybale', {}, 1700, 676, K);
    sc.put('bee', {}, 860, 640, K * 1.3, 2000); sc.put('bee', { flip: true }, 960, 520, K * 1.3, 2000); sc.put('bee', {}, 1060, 690, K * 1.3, 2000);
    sc.put('butterfly', {}, 610, 760, K * 1.2, 2000); sc.put('butterfly', { col: '#5ab0ff' }, 1010, 600, K * 1.1, 2000); sc.put('ladybug', {}, 900, 850, K * 1.4, 2000);
  } else {
    let c = at(1360, 670, 1.7, 1.2); sc.put('snowman', {}, c[0], c[1], K * 1.2);
    sc.put('pine', { seed: 9, snow: true, lights: true }, 960, 400, K * 1.2);
    sc.put('haybale', {}, 1650, 650, K);
    sc.put('beehive', { snow: true }, 1700, 560, K);
    sc.put('hen', { col: 'brun' }, 1040, 840, K);
  }
  // træer
  const tr = [], r = rng('treesA' + j);
  for (let x = -60; x < 2000; x += 105 + r() * 40) tr.push([r() < 0.55 ? 'skov' : 'skov2', x, 100 + r() * 30, 1.25 + r() * 0.15]);
  for (let x = -40; x < 2000; x += 150 + r() * 50) { if (x > 480 && x < 1440) continue; tr.push([r() < 0.5 ? 'skov' : 'skov2', x + 30, 220 + r() * 40, 1.6]); }
  for (let x = 0; x < 2000; x += 180 + r() * 40) { if (x > 420 && x < 1720) continue; tr.push([r() < 0.5 ? 'skov' : 'skov2', x + 30, 360 + r() * 60, 1.7]); }
  tr.push(['skov2', 40, 520, 1.8], ['skov', -40, 700, 1.8], ['bush', 400, 470, 1.4]);
  tr.push(['skov', 1880, 560, 1.8], ['aeble', 1840, 760, 1.7, { fruit: !jul }], ['skov', 1960, 920, 1.7]);
  tr.push(['bush', 1800, 950, 1.6], ['bush', 1040, 520, 1.3]);
  tr.push(['aeble2', 1700, 440, 1.5, { fruit: !jul }]);
  trees(sc, tr, 1, snow);
  if (!jul) {
    sc.over.push(light('mA', 1450, 0, 0.85, '#fff2b8', 0.3));
    sc.over.push(vignette('A', 0.26));
  } else {
    sc.over.push(light('jA', 1300, 430, 0.45, '#ffd27a', 0.16));
    sc.over.push(vignette('Aj', 0.3, '#1a2a4a'));
  }
  return sc;
}

/* ---------- gårdskortet ---------- */
// Områdernes midtpunkter står i ART.mapSpots (art.js). Motoren sætter skilte, tal, lås og tåge der.
const SPOTS = ART.mapSpots;
function kort(jul) {
  const sc = new Scene('kort' + (jul ? '_jul' : '')), K = 1.45, snow = !!jul, j = jul ? 'j' : '';
  const at = (x, y, gx, gy) => { const q = iso(gx, gy); return [x + q[0] * K, y + q[1] * K]; };
  const ctr = (spot, w, d) => { const q = iso(w / 2, d / 2); return [spot[0] - q[0] * K, spot[1] - q[1] * K]; };
  sc.ground.push(grass('kort' + j, { snow, tufts: 1100, flowers: jul ? 0 : 200, tuftScale: 0.9 }));
  const m = SPOTS.marken, f = SPOTS.frugthaven, s = SPOTS.skovkanten, so = SPOTS.soeen;
  // stier fra gården
  sc.ground.push(sandPath('k1' + j, [[905, 395], [850, 450], [800, 500]], 40, snow));
  sc.ground.push(sandPath('k2' + j, [[1150, 440], [1260, 480], [1380, 500]], 40, snow));
  sc.ground.push(sandPath('k3' + j, [[960, 420], [1000, 500], [1050, 580], [1090, 650]], 40, snow));
  sc.ground.push(sandPath('k4' + j, [[930, 420], [870, 540], [780, 640], [700, 700]], 34, snow));
  // søen
  let q = ctr(so, 5, 3.6); sc.flat('pond', { w: 5, d: 3.6, snow }, q[0], q[1], K);
  // gården
  sc.put('house', { snow, lit: snow }, 860, 240, K, 330);
  sc.put('barn', { snow, lit: snow }, 1110, 318, K, 400);
  // Marken
  const mc = ctr(m, 4.0, 4.0);
  const crops = ['korn', 'kloever', 'kaal', 'kartoffel'];
  [[0, 0], [2.1, 0], [0, 2.1], [2.1, 2.1]].forEach((g, i) => {
    const a = at(mc[0], mc[1], g[0], g[1]);
    if (jul) field(sc, a[0], a[1], K, 2, 2, null, 0, { snow: true });
    else field(sc, a[0], a[1], K, 2, 2, crops[i], 3, { seed: 10 + i });
  });
  if (!jul) { const a = at(mc[0], mc[1], 0, 4.35); field(sc, a[0], a[1], K, 4.1, 0.5, 'blomst', 3, { seed: 20, soil: 0.8 }); }
  // Frugthaven
  const ft = [['aeble', f[0] - 150, f[1] - 40, 1.0, { blossom: !jul }], ['aeble2', f[0] - 30, f[1] - 100, 1.0, { fruit: !jul }], ['aeble', f[0] + 100, f[1] - 60, 1.0, { fruit: !jul }],
    ['aeble2', f[0] - 70, f[1] + 20, 1.0, { blossom: !jul }], ['aeble', f[0] + 50, f[1] + 10, 1.0, { blossom: !jul }], ['aeble2', f[0] + 190, f[1] - 10, 1.0, { fruit: !jul }]];
  trees(sc, ft, K, snow);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const v = at(f[0] - 40, f[1] + 90, c * 0.55, r * 0.75);
    if (!jul) sc.put('vine', { seed: r * 5 + c, white: (r + c) % 3 === 0 }, v[0], v[1], K);
  }
  const roseAt = [[-170, 110], [-140, 150], [-110, 190]];
  roseAt.forEach((d, i) => sc.put('rose', { seed: i, snow }, f[0] + d[0], f[1] + d[1], K));
  sc.put('beehive', { snow }, f[0] + 260, f[1] + 70, K); if (!jul) sc.put('beehive', {}, f[0] + 300, f[1] + 98, K);
  if (!jul) { sc.put('bee', {}, f[0] - 60, f[1] - 40, K * 1.3, 3000); sc.put('bee', { flip: true }, f[0] + 120, f[1] - 90, K * 1.3, 3000); }
  // Skovkanten
  q = at(s[0] - 60, s[1] - 80, 0, 0); fenceBox(sc, q[0], q[1], K, 3, 2.2, snow);
  if (!jul) {
    let c = at(q[0], q[1], 1.1, 0.9); sc.put('cow', { seed: 1 }, c[0], c[1], K * 0.95);
    c = at(q[0], q[1], 2.3, 1.4); sc.put('cow', { seed: 2, flip: true }, c[0], c[1], K * 0.95);
    sc.put('hen', {}, s[0] - 210, s[1] + 60, K); sc.put('hen', { col: 'hvid', flip: true }, s[0] - 180, s[1] + 85, K);
  } else { const c = at(q[0], q[1], 1.6, 1.1); sc.put('snowman', {}, c[0], c[1], K); }
  sc.put('log', {}, s[0] - 40, s[1] + 175, K);
  sc.put('mushroom', {}, s[0] + 30, s[1] + 195, K);
  sc.put('insect_hotel', { snow }, s[0] + 250, s[1] + 70, K);
  sc.put('compost', {}, s[0] - 270, s[1] + 20, K);
  sc.put('birdhouse', {}, s[0] + 330, s[1] + 150, K);
  if (!jul) { sc.put('butterfly', {}, s[0] + 200, s[1] - 10, K * 1.2, 3000); sc.put('bee', {}, s[0] + 300, s[1] + 20, K * 1.2, 3000); }
  trees(sc, [['pine', s[0] + 210, s[1] - 70, 1.0], ['pine', s[0] + 300, s[1] - 30, 0.95, jul ? { lights: true } : {}], ['skov', s[0] + 420, s[1] + 40, 1.0], ['pine', s[0] + 440, s[1] + 170, 1.0],
    ['skov2', s[0] + 330, s[1] + 260, 1.0], ['pine', s[0] + 200, s[1] + 280, 0.95], ['bush', s[0] + 120, s[1] + 230, 1.0], ['bush', s[0] - 170, s[1] + 230, 1.0], ['skov', s[0] + 560, s[1] + 230, 1.0]], K, snow);
  // søens kant
  trees(sc, [['bush', so[0] - 230, so[1] - 80, 1.1], ['bush', so[0] + 200, so[1] + 70, 1.0], ['skov2', so[0] - 330, so[1] + 60, 1.0], ['bush', so[0] - 120, so[1] + 130, 0.9]], K, snow);
  // kanttræer
  const tr = [], r = rng('treesK' + j);
  for (let x = -40; x < 2000; x += 150 + r() * 50) { if (x > 640 && x < 1300) continue; tr.push([r() < 0.6 ? 'skov' : 'skov2', x, 80 + r() * 60, 0.95 + r() * 0.2]); }
  tr.push(['skov', 1760, 330, 1.0], ['skov2', 1870, 230, 1.05], ['skov', 1880, 520, 1.05], ['skov', 1860, 760, 1.0], ['skov2', 1890, 980, 1.0], ['pine', 1700, 900, 1.0, jul ? {} : {}], ['skov', 1440, 1000, 1.0], ['pine', 1800, 1060, 1.05],
    ['skov', 60, 300, 1.0], ['skov2', 170, 200, 0.95], ['skov', 40, 560, 1.0], ['skov', 90, 1020, 1.0], ['bush', 250, 640, 0.95], ['bush', 760, 1020, 1.0], ['bush', 640, 980, 0.9], ['skov', 1560, 1060, 0.95]);
  trees(sc, tr, K, snow);
  if (!jul) sc.over.push(light('mK', 1300, 0, 0.9, '#fff4c0', 0.22));
  else sc.over.push(light('jK', 960, 380, 0.55, '#ffd27a', 0.12));
  sc.over.push(vignette('K' + j, 0.25, jul ? '#1a2a4a' : undefined));
  return sc;
}

/* ---------- laden bag figurbyggeren ---------- */
function lade() {
  const sc = new Scene('lade');
  const b = new B('ladeBg'), r = rng('lade');
  // brædder
  const pw = 74;
  for (let i = 0; i * pw < W + pw; i++) {
    const x = i * pw - 20, c = ['#c9363c', '#bf3036', '#cf3b40', '#c2333a'][i % 4];
    b.rect(x, 0, pw, 860, 0, b.lin([[0, shade(c, 0.06)], [0.6, c], [1, shade(c, -0.18)]]));
    b.rect(x, 0, 5, 860, 0, '#8e1e24', { op: 0.6 });
    b.rect(x + 5, 0, 3, 860, 0, '#e8585a', { op: 0.35 });
    for (let k = 0; k < 3; k++) { const y = r() * 800; b.ell(x + 20 + r() * 40, y, 3 + r() * 3, 10 + r() * 14, '#9e2428', { op: 0.25 }); }
    for (const y of [70, 205, 600]) { b.circle(x + 14, y, 3, '#6e1a1e', { op: 0.6 }); b.circle(x + pw - 12, y, 3, '#6e1a1e', { op: 0.6 }); }
  }
  // hvid bjælke
  b.rect(0, 112, W, 30, 0, b.lin(['#fffaf2', '#e8dccb']));
  b.rect(0, 142, W, 10, 0, '#5a1014', { op: 0.25 });
  // gulvliste
  b.rect(0, 840, W, 24, 0, b.lin(['#8a5a30', '#6a4020']));
  // halmgulv
  b.rect(0, 860, W, 220, 0, b.lin(['#f2cf72', '#e2b452']));
  for (let i = 0; i < 1400; i++) {
    const x = r() * W, y = 866 + r() * 214, l = 8 + r() * 18, a = (r() - 0.5) * 0.9;
    b.line([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5]], r() < 0.55 ? '#c8902e' : '#fff0b0', 1.3 + r(), { op: 0.75 });
  }
  b.rect(0, 860, W, 18, 0, '#5a3010', { op: 0.18 });
  sc.ground.push(raw(b));
  // lys bag figuren
  sc.ground.push(light('lade', 330, 520, 0.42, '#ffd9a0', 0.55));
  // høballe nederst til højre
  sc.put('haybale', {}, 1830, 1000, 6);
  sc.over.push(vignette('lade', 0.35, '#3a0a0a'));
  return sc;
}

/* ---------- tapet ---------- */
function jord(snow) {
  const sc = new Scene(snow ? 'jord_sne' : 'jord');
  sc.ground.push(grass('jord' + (snow ? 's' : ''), { snow, wrap: true, tufts: 1100, flowers: snow ? 0 : 130, patches: 40, base: snow ? ['#edf3fa', '#edf3fa'] : ['#80c648', '#80c648'] }));
  return sc;
}

const ALL = {
  start_a: () => startA(false), start_a_jul: () => startA(true), kort: () => kort(false), kort_jul: () => kort(true),
  lade, jord: () => jord(false), jord_sne: () => jord(true),
};

async function render(names) {
  const { chromium } = require('/opt/node-tools/node_modules/playwright');
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const pg = await br.newPage({ viewport: { width: W, height: H } });
  const outDir = path.join(ROOT, 'assets/bg');
  fs.mkdirSync(outDir, { recursive: true });
  for (const n of names) {
    const sc = ALL[n]();
    const svg = sc.svg();
    await pg.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
    await pg.waitForTimeout(200);
    const out = path.join(outDir, n + '.jpg');
    await pg.screenshot({ path: out, type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: W, height: H } });
    console.log(n, Math.round(fs.statSync(out).size / 1024) + ' KB', 'svg ' + Math.round(svg.length / 1024) + ' KB');
  }
  await br.close();
}

if (require.main === module) {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ALL);
  render(names).catch((e) => { console.error(e); process.exit(1); });
}
module.exports = { ALL, Scene, grass };
