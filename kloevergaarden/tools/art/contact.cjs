// Kontaktark: tegner alle sprites fra src/art/art.js med anker (rødt kryds) og ramme (viewBox).
// Brug: node tools/art/contact.cjs [udfil.png] [filter]
// Kræver Playwright (/opt/node-tools/node_modules/playwright) eller puppeteer-core.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
global.window = global;
require(path.join(ROOT, 'src/art/art.js'));
require(path.join(ROOT, 'src/art/billedbog.js'));
const ART = global.KG.ART;

const LOOKS = [
  {},
  { style: 'kort', hair: '#1e1612', skin: ['#8a5a3c', '#6e4430'], shirt: '#e0453a', pants: '#3a5a9a', boots: '#2f8f4a', hat: 'kasket', iris: '#3a2214' },
  { style: 'fletninger', hair: '#e07a2a', hat: 'straahat', shirt: '#e0453a', iris: '#3a8a5a' },
  { style: 'pufler', hair: '#2a1a12', skin: ['#c88a5e', '#a86e48'], shirt: '#ffcf2e', pants: '#4a7fd4' },
  { style: 'langt', hair: '#f0d070', shirt: '#4a9ae0', pants: '#5a8a3a', boots: '#d8383c', hat: 'sydvest' },
  { style: 'skaeg', hair: '#d8d4cc', skin: ['#5a3a28', '#46291c'], shirt: '#5cb646', pants: '#2e4a7a' },
  { outfit: 'biavler', style: 'kort' },
  { outfit: 'regntoej', style: 'langt', hair: '#7a4a2a' },
];

function groups() {
  const G = [];
  const add = (title, items) => G.push({ title, items });
  add('Marker', [
    ['plot', { w: 2, d: 2, soil: 1 }], ['plot', { w: 2, d: 2, soil: 0.6 }], ['plot', { w: 2, d: 2, soil: 0.2 }], ['plot', { w: 3, d: 1, soil: 0.8 }], ['plot', { w: 2, d: 2, soil: 1, snow: true }],
  ]);
  for (const c of ['kloever', 'korn', 'kartoffel', 'kaal', 'blomst', 'spire']) {
    const it = [];
    for (let s = 0; s < 4; s++) it.push(['crop', { crop: c, stage: s, seed: 1 }]);
    it.push(['crop', { crop: c, stage: 3, sick: true, seed: 1 }]);
    it.push(['crop', { crop: c, stage: 3, seed: 7 }]);
    add('Afgrøde ' + c, it);
  }
  add('Træer', [
    ['tree', { kind: 'aeble', fruit: true, seed: 1 }], ['tree', { kind: 'aeble', blossom: true, seed: 2 }], ['tree', { kind: 'aeble2', fruit: true, seed: 3 }], ['tree', { kind: 'aeble2', blossom: true, seed: 4 }],
    ['tree', { kind: 'skov', seed: 5 }], ['tree', { kind: 'skov2', seed: 6 }], ['tree', { kind: 'skov', snow: true, seed: 5 }], ['tree', { kind: 'aeble', snow: true, seed: 1 }],
    ['pine', { seed: 1 }], ['pine', { seed: 2, snow: true }], ['bush', { seed: 1 }], ['bush', { seed: 3, sick: true }], ['bush', { seed: 2, snow: true }],
    ['rose', { seed: 1 }], ['rose', { seed: 1, sick: true }], ['rose', { seed: 1, snow: true }], ['vine', { seed: 1 }], ['vine', { seed: 2, white: true }],
  ]);
  add('Bygninger', [['house', {}], ['house', { lit: true }], ['house', { snow: true, lit: true }], ['barn', {}], ['barn', { snow: true, lit: true }]]);
  add('Ting', [['beehive', {}], ['beehive', { snow: true }], ['haybale', {}], ['compost', {}], ['seedbag', {}], ['log', {}], ['insect_hotel', {}], ['stall', {}], ['snowman', {}], ['mushroom', {}],
    ['fence', { len: 2, dir: 'x' }], ['fence', { len: 2, dir: 'y' }], ['birdhouse', {}], ['pond', { w: 3, d: 2 }]]);
  add('Dyr', [['cow', { seed: 1 }], ['cow', { seed: 2, flip: true }], ['cow', { seed: 3, col: 'brun' }], ['cow', { col: 'jersey' }], ['hen', {}], ['hen', { col: 'hvid', flip: true }], ['hen', { col: 'sort' }],
    ['bee', {}], ['bee', { flip: true }], ['butterfly', {}], ['butterfly', { col: '#5ab0ff' }], ['ladybug', {}]]);
  add('Landmænd', LOOKS.map((l, i) => ['farmer', { look: l, wave: i % 2 === 0 }]).concat([['farmer', { look: {}, nisse: true, wave: true }], ['farmer', { look: LOOKS[5], nisse: true }], ['farmer', { look: LOOKS[1], flip: true, wave: true }]]));
  add('Hoveder og dele', LOOKS.map((l) => ['farmer_head', { look: l }]).concat([['farmer_head', { look: {}, nisse: true }], ['boots', { col: '#d8383c' }], ['shirt', { col: '#e0453a' }], ['overalls', { col: '#5a8a3a' }]]));
  add('Otto', [['otto', {}], ['otto', { hat: true }], ['otto', { hat: 'nisse' }], ['otto', { hat: 'kasket' }]]);
  add('Ikoner', 'play pause speaker mute map home shop check close dice star lock book back next sell seed harvest hand kloever coin plus rotate worm sun'.split(' ').map((k) => ['icon', { kind: k }]));
  add('Varer', 'kloever korn kartoffel kaal blomst coin kloeverblad regnorm aeble honning aeg maelk regntoej biavler kompost'.split(' ').map((k) => ['item', { kind: k }]));
  add('Faner', 'hud haar hat troeje overalls stoevler stjerne'.split(' ').map((k) => ['tab', { kind: k }]));
  return G;
}

function html(filter, scale) {
  let out = `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:16px;background:#cfe8b0;font:600 13px Fredoka,system-ui,sans-serif;color:#3a2412}
  h2{margin:14px 0 6px;font-size:16px}
  .row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
  .c{position:relative;background:repeating-conic-gradient(#e9f4dc 0 25%,#f6fbef 0 50%) 0 0/16px 16px;outline:1px dashed #8a5a32}
  .c img{display:block}
  .a{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px}
  .a:before,.a:after{content:'';position:absolute;background:#e0002a}
  .a:before{left:5px;top:0;width:2px;height:12px}.a:after{top:5px;left:0;height:2px;width:12px}
  .l{font-size:10px;max-width:170px;word-break:break-all;margin-top:2px}
  </style></head><body>`;
  for (const g of groups()) {
    if (filter && !g.title.toLowerCase().includes(filter)) continue;
    out += `<h2>${g.title}</h2><div class="row">`;
    for (const [n, p] of g.items) {
      const s = ART.sprite(n, p);
      const sc = n === 'icon' || n === 'item' || n === 'tab' ? 1.2 : (n === 'house' || n === 'barn' || n === 'plot' || n === 'pond' ? 1.6 : 2.4);
      const k = scale || sc;
      const uri = 'data:image/svg+xml;base64,' + Buffer.from(s.svg).toString('base64');
      out += `<div><div class="c" style="width:${s.w * k}px;height:${s.h * k}px"><img src="${uri}" width="${s.w * k}" height="${s.h * k}"><div class="a" style="left:${s.ax * k}px;top:${s.ay * k}px"></div></div><div class="l">${n} ${JSON.stringify(p).slice(0, 60)}<br>${s.w}x${s.h} @${s.ax},${s.ay}</div></div>`;
    }
    out += '</div>';
  }
  return out + '</body></html>';
}

async function shot(htmlStr, outFile, width) {
  const tmp = path.join('/tmp', 'kg-contact-' + process.pid + '.html');
  fs.writeFileSync(tmp, htmlStr);
  const { chromium } = require('/opt/node-tools/node_modules/playwright');
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const pg = await br.newPage({ viewport: { width: width || 1500, height: 900 } });
  await pg.goto('file://' + tmp);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: outFile, fullPage: true });
  await br.close();
}

if (require.main === module) {
  const out = process.argv[2] || '/home/claude/kg-art-shots/contact.png';
  const filter = (process.argv[3] || '').toLowerCase();
  const scale = process.argv[4] ? +process.argv[4] : 0;
  const h = html(filter, scale);
  fs.writeFileSync(out.replace(/\.png$/, '.html'), h);
  shot(h, out).then(() => console.log('ok', out));
}
module.exports = { shot };
