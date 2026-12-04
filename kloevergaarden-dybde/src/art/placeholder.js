/* ============================================================
   KLØVERGÅRDEN · art/placeholder.js
   Motorens nødudgave af grafikken: enkle, runde former, så spillet
   kører, selv om grafikkens filer mangler eller er halvfærdige.
   Definerer KG.ART, KG.UI, KG.PARTS og KG.CARDS. Grafikkens filer
   (art.js, ui.js, parts.js, cards.js) indlæses efter og overskriver.
   En kopi gemmes i KG.PH_ART, KG.PH_UI, KG.PH_PARTS og KG.PH_CARDS,
   så motoren kan falde tilbage pr. funktion (se KG.sprite og KG.ui).
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG;
  const INK = '#5a3418', CREAM = '#fff6e0', GOLD = '#ffc93c', GOLD2 = '#f29f05', GREEN = '#4caf50', WOOD = '#8a5a2b', WOOD2 = '#6b4420';
  const FONT = 'Fredoka, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';

  /* ---------- små hjælpere til SVG ---------- */
  const svg = (w, h, ax, ay, body) => ({ svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>', w, h, ax, ay });
  const rnd = (seed) => { let s = (seed | 0) * 2654435761 >>> 0 || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const col = (c, d) => (Array.isArray(c) ? c[0] : c) || d;
  const hx = (c) => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t) => mix(c, '#000000', t == null ? 0.25 : t);
  const E = (cx, cy, rx, ry, f, extra) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (extra || '') + '/>';
  const C = (cx, cy, r, f, extra) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + (extra || '') + '/>';
  const RC = (x, y, w, h, r, f, extra) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (extra || '') + '/>';
  const PA = (d, f, extra) => '<path d="' + d + '" fill="' + f + '"' + (extra || '') + '/>';
  const ST = (c, w) => ' stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"';
  const shadow = (cx, cy, rx, ry) => E(cx, cy, rx, ry, 'rgba(30,60,20,.28)');
  const snowCap = (cx, cy, rx, ry) => E(cx, cy, rx, ry, '#ffffff');

  /* ---------- kortets ting ---------- */
  function plot(p) {
    const w = p.w || 2, d = p.d || 2, soil = p.soil == null ? 0.6 : p.soil;
    const W = 32 * (w + d), H = 16 * (w + d) + 10, ax = 32 * d;
    const t = Math.max(0, Math.min(1, (soil - 0.25) / 0.5));
    const top = mix('#a9a59c', '#8a5a34', t), side = mix('#84807a', '#6b4020', t), side2 = mix('#6f6b66', '#573218', t), fur = mix('#96928a', '#74482a', t);
    const P = (gx, gy, z) => (ax + (gx - gy) * 32).toFixed(1) + ',' + ((gx + gy) * 16 + (z || 0)).toFixed(1);
    let s = '<polygon points="' + P(0, d) + ' ' + P(w, d) + ' ' + P(w, d, 9) + ' ' + P(0, d, 9) + '" fill="' + side + '"/>';
    s += '<polygon points="' + P(w, 0) + ' ' + P(w, d) + ' ' + P(w, d, 9) + ' ' + P(w, 0, 9) + '" fill="' + side2 + '"/>';
    s += '<polygon points="' + P(0, 0) + ' ' + P(w, 0) + ' ' + P(w, d) + ' ' + P(0, d) + '" fill="' + top + '"/>';
    const n = Math.max(2, Math.round(d * 4));
    for (let i = 1; i < n; i++) { const gy = d * i / n; s += '<line x1="' + P(0.06, gy).split(',')[0] + '" y1="' + P(0.06, gy).split(',')[1] + '" x2="' + P(w - 0.06, gy).split(',')[0] + '" y2="' + P(w - 0.06, gy).split(',')[1] + '" stroke="' + fur + '" stroke-width="1.6" stroke-linecap="round"/>'; }
    return svg(W, H, ax, 0, s);
  }
  function crop(p) {
    const kind = p.crop || 'spire', st = p.stage | 0, r = rnd((p.seed | 0) + 11), sick = !!p.sick;
    const W = 36, H = 52, cx = 18, gy = 44;
    let s = '';
    const leaf = (x, y, rx, ry, f, rot) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')"/>';
    const g1 = sick ? '#9aa35a' : '#4fae4a', g2 = sick ? '#7d8a45' : '#2f8a3c';
    if (st === 0) { s += E(cx, gy, 7, 3.2, '#5d3a1e') + C(cx - 2, gy - 1, 1.6, '#e8d9a8') + C(cx + 3, gy, 1.4, '#e8d9a8'); }
    else if (st === 1 || kind === 'spire') { s += PA('M' + cx + ' ' + gy + ' q-1 -7 0 -11', 'none', ST(g2, 2)) + leaf(cx - 4, gy - 11, 4.5, 2.4, g1, -30) + leaf(cx + 4, gy - 12, 4.5, 2.4, g1, 30); }
    else if (kind === 'kloever') {
      const n = st === 2 ? 3 : 5;
      for (let i = 0; i < n; i++) { const x = cx - 10 + r() * 20, y = gy - 4 - r() * 8; s += C(x - 3, y, 3.4, g1) + C(x + 3, y, 3.4, g1) + C(x, y - 3.5, 3.4, g2); }
      if (st === 3) for (let i = 0; i < 3; i++) s += C(cx - 9 + i * 9 + r() * 3, gy - 14 - r() * 5, 3.6, i % 2 ? '#ffffff' : '#f6a8cf');
    } else if (kind === 'korn') {
      const hgt = st === 2 ? 22 : 34, cc = st === 2 ? '#8fbf4a' : (sick ? '#c9b46a' : '#f0c040');
      for (let i = 0; i < 5; i++) { const x = cx - 10 + i * 5 + r() * 2, lean = (r() - 0.5) * 6; s += PA('M' + x + ' ' + gy + ' q' + lean / 2 + ' ' + (-hgt / 2) + ' ' + lean + ' ' + (-hgt), 'none', ST(dark(cc, 0.12), 1.8)); if (st === 3) s += leaf(x + lean, gy - hgt - 3, 2.6, 6.5, cc, lean * 3); }
    } else if (kind === 'kartoffel') {
      const n = st === 2 ? 4 : 7;
      for (let i = 0; i < n; i++) s += leaf(cx - 9 + r() * 18, gy - 4 - r() * (st === 2 ? 8 : 14), 5.5, 3.6, i % 2 ? g1 : g2, r() * 80 - 40);
      if (st === 3) s += C(cx - 5, gy - 16, 2.2, '#ffffff') + C(cx + 6, gy - 13, 2.2, '#e9d5ff') + E(cx + 9, gy - 1, 4.4, 3.2, '#c9a467') + E(cx - 9, gy, 3.8, 2.8, '#b89052');
    } else if (kind === 'kaal') {
      const R = st === 2 ? 8 : 12, c1 = sick ? '#a9b889' : '#8fd39a', c2 = sick ? '#8a9b70' : '#5fb878';
      s += E(cx, gy - R * 0.55, R + 3, R * 0.62, g2) + C(cx, gy - R * 0.8, R, c2) + C(cx - 1, gy - R * 0.9, R * 0.66, c1) + PA('M' + (cx - R * 0.5) + ' ' + (gy - R * 0.9) + ' q' + R * 0.5 + ' ' + (-R * 0.5) + ' ' + R + ' 0', 'none', ST(c2, 1.4));
    } else if (kind === 'blomst') {
      const cols = ['#ff5a5a', '#4d7cff', '#ffffff', '#ffb52e', '#c26bff'], n = st === 2 ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const x = cx - 11 + r() * 22, hgt = 8 + r() * (st === 2 ? 8 : 18), y = gy - hgt, cc = cols[Math.floor(r() * cols.length)];
        s += PA('M' + x + ' ' + gy + ' L' + x + ' ' + y, 'none', ST(g2, 1.6));
        if (st === 3) { for (let a = 0; a < 5; a++) s += C(x + Math.cos(a * 1.257) * 3, y + Math.sin(a * 1.257) * 3, 2.4, cc); s += C(x, y, 1.8, '#ffd34d'); } else s += C(x, y, 2.2, g1);
      }
    }
    if (sick && st > 0) for (let i = 0; i < 4; i++) s += C(cx - 8 + r() * 16, gy - 6 - r() * 14, 1.5, '#3b3b2a');
    return svg(W, H, cx, gy, s);
  }
  function tree(p) {
    const r = rnd((p.seed | 0) + 3), forest = /skov/.test(p.kind || ''), g = forest ? '#3f9a45' : '#58b84f', gd = dark(g, 0.18), gl = mix(g, '#ffffff', 0.18);
    let s = shadow(48, 118, 30, 8) + RC(43, 70, 10, 48, 4, '#8a5a34') + C(48, 46, 34, gd) + C(30, 58, 22, g) + C(66, 58, 22, g) + C(48, 36, 28, g) + C(40, 28, 13, gl);
    if (p.blossom) for (let i = 0; i < 9; i++) s += C(22 + r() * 52, 20 + r() * 50, 3, '#ffe3ef');
    if (p.fruit) for (let i = 0; i < 7; i++) s += C(22 + r() * 52, 24 + r() * 48, 3.6, p.kind === 'aeble2' ? '#ffcf3b' : '#e23b3b');
    if (p.snow) s += snowCap(48, 18, 24, 8) + snowCap(28, 44, 12, 5) + snowCap(68, 44, 12, 5);
    return svg(96, 124, 48, 118, s);
  }
  function pine(p) { let s = shadow(30, 104, 20, 6) + RC(26, 84, 8, 20, 3, '#7a4a28'); [[30, 60, 26, 30], [30, 40, 21, 26], [30, 22, 15, 22]].forEach((a) => { s += PA('M' + (a[0] - a[2]) + ' ' + (a[1] + a[3]) + ' L' + a[0] + ' ' + a[1] + ' L' + (a[0] + a[2]) + ' ' + (a[1] + a[3]) + ' Z', '#2f7d4a'); }); if (p.snow) s += PA('M22 40 L30 22 L38 40 Z', '#fff'); return svg(60, 110, 30, 104, s); }
  function bush(p) { let s = shadow(30, 40, 26, 6) + C(18, 30, 14, '#3f9a45') + C(42, 30, 14, '#3f9a45') + C(30, 22, 17, '#4caf50') + C(24, 17, 6, '#6cc76a'); if (p.snow) s += snowCap(30, 9, 13, 4.5); return svg(60, 46, 30, 40, s); }
  function rose(p) { let s = shadow(20, 44, 14, 4) + C(12, 30, 9, '#3f9a45') + C(28, 30, 9, '#3f9a45') + C(20, 22, 11, p.sick ? '#b9c49a' : '#4caf50'); [[12, 24], [26, 20], [20, 32], [30, 30]].forEach((a) => { s += C(a[0], a[1], 3.6, p.sick ? '#d7d2c4' : '#ff5c8a'); }); return svg(40, 48, 20, 44, s); }
  /* bygning i isometri. Anker i hjørnet (gx, gy). bw x bd fliser */
  function building(bw, bd, hgt, wall, roof, o) {
    const pad = 12, ax = 32 * bd + pad, top = hgt + 34, W = 32 * (bw + bd) + pad * 2, H = 16 * (bw + bd) + top + 8;
    const P = (gx, gy, z) => (ax + (gx - gy) * 32).toFixed(1) + ',' + (top + (gx + gy) * 16 - (z || 0)).toFixed(1);
    let s = '';
    s += '<polygon points="' + P(0, bd) + ' ' + P(bw, bd) + ' ' + P(bw, bd, hgt) + ' ' + P(0, bd, hgt) + '" fill="' + wall + '"/>';
    s += '<polygon points="' + P(bw, 0) + ' ' + P(bw, bd) + ' ' + P(bw, bd, hgt) + ' ' + P(bw, 0, hgt) + '" fill="' + dark(wall, 0.14) + '"/>';
    s += '<polygon points="' + P(bw, bd, hgt) + ' ' + P(bw, 0, hgt) + ' ' + P(bw, bd / 2, hgt + 30) + '" fill="' + dark(wall, 0.14) + '"/>';
    s += '<polygon points="' + P(0, bd, hgt) + ' ' + P(bw, bd, hgt) + ' ' + P(bw, bd / 2, hgt + 30) + ' ' + P(0, bd / 2, hgt + 30) + '" fill="' + roof + '"/>';
    s += '<polygon points="' + P(0, 0, hgt) + ' ' + P(0, bd, hgt) + ' ' + P(0, bd / 2, hgt + 30) + '" fill="' + dark(roof, 0.2) + '"/>';
    if (o.snow) s += '<polygon points="' + P(0, bd * 0.8, hgt + 12) + ' ' + P(bw, bd * 0.8, hgt + 12) + ' ' + P(bw, bd / 2, hgt + 30) + ' ' + P(0, bd / 2, hgt + 30) + '" fill="#ffffff"/>';
    const door = o.door || '#6b4420', win = o.lit ? '#ffe27a' : '#bfe3ff';
    s += '<polygon points="' + P(bw * 0.42, bd) + ' ' + P(bw * 0.58, bd) + ' ' + P(bw * 0.58, bd, hgt * 0.62) + ' ' + P(bw * 0.42, bd, hgt * 0.62) + '" fill="' + door + '"/>';
    s += '<polygon points="' + P(bw * 0.12, bd, hgt * 0.3) + ' ' + P(bw * 0.28, bd, hgt * 0.3) + ' ' + P(bw * 0.28, bd, hgt * 0.7) + ' ' + P(bw * 0.12, bd, hgt * 0.7) + '" fill="' + win + '"/>';
    s += '<polygon points="' + P(bw * 0.72, bd, hgt * 0.3) + ' ' + P(bw * 0.88, bd, hgt * 0.3) + ' ' + P(bw * 0.88, bd, hgt * 0.7) + ' ' + P(bw * 0.72, bd, hgt * 0.7) + '" fill="' + win + '"/>';
    return svg(W, H, ax, top, s);
  }
  const simple = {
    beehive: () => svg(40, 56, 20, 50, shadow(20, 50, 16, 4) + RC(8, 44, 4, 8, 1, WOOD2) + RC(28, 44, 4, 8, 1, WOOD2) + RC(6, 18, 28, 28, 3, '#f5c84a') + RC(6, 30, 28, 3, 0, '#d9a52e') + PA('M3 20 L20 8 L37 20 Z', '#a8672f') + RC(15, 38, 10, 4, 2, '#5a3418')),
    haybale: () => svg(56, 44, 28, 38, shadow(28, 38, 24, 5) + RC(6, 10, 44, 28, 8, '#f2c94c') + RC(6, 18, 44, 3, 0, '#d4a531') + RC(6, 28, 44, 3, 0, '#d4a531')),
    compost: () => svg(64, 52, 32, 44, shadow(32, 44, 28, 6) + PA('M8 42 Q32 2 56 42 Z', '#6b4a2a') + PA('M16 42 Q32 14 48 42 Z', '#8a6238') + C(26, 30, 3, '#8fbf4a') + C(38, 34, 3, '#e07b39') + C(32, 24, 2.4, '#f2e2b0') + RC(4, 34, 4, 12, 1, WOOD) + RC(56, 34, 4, 12, 1, WOOD) + RC(4, 38, 56, 3, 1, WOOD)),
    seedbag: () => svg(40, 48, 20, 42, shadow(20, 42, 15, 4) + PA('M8 42 Q4 20 12 12 L28 12 Q36 20 32 42 Z', '#d9b987') + RC(11, 8, 18, 6, 3, '#b8915c') + C(20, 28, 6, GREEN)),
    log: () => svg(72, 36, 36, 30, shadow(36, 30, 32, 5) + RC(6, 12, 56, 18, 9, '#8a5a34') + E(60, 21, 6, 9, '#d9b987') + E(60, 21, 3, 5, '#b8915c') + C(22, 12, 4, '#e23b3b') + C(34, 11, 3, '#ffb52e')),
    insect_hotel: () => svg(44, 64, 22, 58, shadow(22, 58, 16, 4) + RC(19, 34, 6, 24, 2, WOOD2) + RC(6, 12, 32, 28, 3, '#d9b987') + PA('M2 14 L22 2 L42 14 Z', '#a8672f') + [0, 1, 2, 3, 4, 5].map((i) => C(12 + (i % 3) * 10, 20 + Math.floor(i / 3) * 10, 3, '#5a3418')).join('')),
    stall: () => svg(96, 92, 48, 82, shadow(48, 82, 42, 7) + RC(10, 44, 76, 36, 4, '#b8793d') + RC(10, 44, 76, 8, 3, '#d9a05b') + RC(12, 14, 4, 34, 1, WOOD2) + RC(80, 14, 4, 34, 1, WOOD2) + PA('M4 26 L12 6 L84 6 L92 26 Z', '#e23b3b') + [0, 1, 2].map((i) => PA('M' + (20 + i * 24) + ' 6 L' + (16 + i * 24) + ' 26 L' + (28 + i * 24) + ' 26 L' + (32 + i * 24) + ' 6 Z', '#fff6e0')).join('') + C(26, 40, 6, '#e23b3b') + C(40, 40, 6, '#8fd39a') + C(54, 40, 6, '#f0c040') + C(68, 40, 6, '#c9a467')),
    snowman: () => svg(44, 64, 22, 58, shadow(22, 58, 16, 4) + C(22, 44, 14, '#fff') + C(22, 24, 10, '#fff') + C(19, 22, 1.5, '#333') + C(25, 22, 1.5, '#333') + PA('M22 25 L30 27 L22 28 Z', '#ff8a2a') + RC(14, 8, 16, 8, 2, '#333') + RC(10, 15, 24, 3, 1, '#333')),
    mushroom: () => svg(24, 26, 12, 22, RC(9, 12, 6, 10, 3, '#f5ead0') + PA('M2 14 Q12 -2 22 14 Z', '#e23b3b') + C(8, 9, 1.6, '#fff') + C(15, 7, 1.6, '#fff'))
  };
  function cow(p) { const f = p.flip ? ' transform="translate(72 0) scale(-1 1)"' : ''; return svg(72, 56, 36, 50, '<g' + f + '>' + shadow(36, 50, 28, 5) + RC(18, 34, 5, 16, 2, '#f5f0e6') + RC(46, 34, 5, 16, 2, '#f5f0e6') + RC(12, 16, 44, 24, 11, '#fbf7ee') + E(28, 24, 8, 6, '#3a3a3a') + E(46, 30, 7, 5, '#3a3a3a') + RC(50, 8, 18, 18, 7, '#fbf7ee') + E(62, 22, 7, 4.5, '#f6b8c4') + C(58, 14, 1.6, '#333') + C(65, 14, 1.6, '#333') + '</g>'); }
  function hen(p) { const f = p.flip ? ' transform="translate(36 0) scale(-1 1)"' : '', c = col(p.col, '#d9824a'); return svg(36, 34, 18, 30, '<g' + f + '>' + shadow(18, 30, 12, 3) + E(16, 20, 11, 9, c) + C(25, 12, 6, c) + PA('M30 12 L35 14 L30 15 Z', '#ffb52e') + C(26, 11, 1.2, '#333') + PA('M23 6 q2 -4 4 0 q2 -3 3 1 Z', '#e23b3b') + RC(13, 26, 2, 5, 1, '#ffb52e') + RC(19, 26, 2, 5, 1, '#ffb52e') + '</g>'); }
  function bee(p) { const f = p.flip ? ' transform="translate(28 0) scale(-1 1)"' : ''; return svg(28, 24, 14, 12, '<g' + f + '>' + E(10, 6, 6, 4, 'rgba(255,255,255,.85)') + E(16, 5, 6, 4, 'rgba(255,255,255,.85)') + E(14, 14, 9, 6.5, '#ffc93c') + RC(11, 8, 2.6, 12, 1, '#3a2a14') + RC(16, 8.4, 2.6, 11.4, 1, '#3a2a14') + C(21, 13, 1.3, '#3a2a14') + '</g>'); }
  function butterfly() { return svg(28, 24, 14, 12, E(8, 9, 7, 6, '#ff9d2e') + E(20, 9, 7, 6, '#ff9d2e') + E(9, 17, 5, 4, '#ffc56b') + E(19, 17, 5, 4, '#ffc56b') + RC(13, 5, 2.4, 15, 1.2, '#3a2a14')); }
  function ladybug() { return svg(24, 22, 12, 11, E(12, 12, 9, 8, '#e23b3b') + PA('M12 4 L12 20', 'none', ST('#2a1a14', 1.4)) + C(12, 5, 4, '#2a1a14') + C(8, 11, 1.7, '#2a1a14') + C(16, 11, 1.7, '#2a1a14') + C(9, 16, 1.4, '#2a1a14') + C(15, 16, 1.4, '#2a1a14')); }
  function farmer(p) {
    const L = p.look || {}, skin = col(L.skin, '#f6c9a0'), hair = col(L.hair, '#7a4a22'), shirt = col(L.shirt, '#e04848'), pants = col(L.pants, '#4d82d6'), boots = col(L.boots, '#f0c030');
    const hat = p.nisse ? 'nisse' : (L.hat || 'ingen'), hatcol = col(L.hatcol, '#f2d27a'), style = L.style || 'kort', iris = col(L.iris, '#3a2a14');
    const fl = p.flip ? ' transform="translate(64 0) scale(-1 1)"' : '';
    let s = shadow(32, 110, 20, 5);
    if (style === 'lang' || style === 'fletninger') s += RC(13, 24, 38, 40, 14, hair);
    if (style === 'kroeller') s += C(14, 30, 9, hair) + C(50, 30, 9, hair) + C(12, 44, 8, hair) + C(52, 44, 8, hair);
    s += RC(20, 96, 10, 14, 4, boots) + RC(34, 96, 10, 14, 4, boots);
    s += RC(20, 70, 10, 30, 3, pants) + RC(34, 70, 10, 30, 3, pants);
    s += RC(16, 50, 32, 30, 9, shirt);
    s += RC(20, 60, 24, 22, 5, pants) + RC(22, 52, 4, 12, 2, pants) + RC(38, 52, 4, 12, 2, pants) + C(24, 62, 1.8, '#ffd34d') + C(40, 62, 1.8, '#ffd34d');
    s += RC(8, 52, 9, 24, 4.5, shirt) + C(12.5, 77, 4.5, skin);
    if (p.wave) s += '<g transform="rotate(-150 51 56)">' + RC(46.5, 52, 9, 24, 4.5, shirt) + C(51, 77, 4.5, skin) + '</g>';
    else s += RC(47, 52, 9, 24, 4.5, shirt) + C(51.5, 77, 4.5, skin);
    s += C(32, 32, 18, skin);
    s += C(25, 32, 3.4, '#fff') + C(39, 32, 3.4, '#fff') + C(25.4, 32.4, 2, iris) + C(39.4, 32.4, 2, iris) + C(21, 39, 3, 'rgba(240,120,120,.45)') + C(43, 39, 3, 'rgba(240,120,120,.45)');
    s += PA('M26 41 Q32 47 38 41', 'none', ST('#a8442a', 2));
    if (style === 'skaldet') s += '';
    else if (style === 'kroeller') s += C(20, 18, 8, hair) + C(32, 13, 9, hair) + C(44, 18, 8, hair);
    else s += PA('M14 30 Q14 12 32 12 Q50 12 50 30 Q42 20 32 21 Q22 20 14 30 Z', hair);
    if (style === 'fletninger') s += RC(9, 40, 7, 26, 3.5, hair) + RC(48, 40, 7, 26, 3.5, hair);
    if (style === 'skaeg') s += PA('M18 38 Q32 58 46 38 Q40 46 32 44 Q24 46 18 38 Z', hair);
    if (hat === 'nisse') s += PA('M14 22 Q24 -6 52 6 Q44 8 50 22 Z', '#d92b2b') + RC(12, 19, 40, 7, 3.5, '#fff') + C(53, 6, 4.5, '#fff');
    else if (hat === 'straahat') s += E(32, 19, 27, 6, hatcol) + PA('M18 19 Q18 3 32 3 Q46 3 46 19 Z', hatcol) + RC(18, 14, 28, 4, 1, '#d92b2b');
    else if (hat === 'kasket') s += PA('M15 21 Q15 6 32 6 Q49 6 49 21 Z', hatcol) + RC(40, 18, 18, 4.5, 2, dark(hatcol, 0.2));
    else if (hat === 'regnhat') s += E(32, 20, 25, 5.5, '#f5d020') + PA('M17 20 Q17 4 32 4 Q47 4 47 20 Z', '#f5d020');
    else if (hat === 'slør') s += E(32, 16, 26, 5, '#fdfdf4') + PA('M19 16 Q19 4 32 4 Q45 4 45 16 Z', '#fdfdf4') + RC(13, 18, 38, 30, 12, 'rgba(255,255,255,.35)', ST('#e6e2cf', 1.2));
    /* tegnet i 64 x 116 og skaleret ned, så landmanden er godt en flise høj som i moodboardet */
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 116" width="38" height="69"><g' + fl + '>' + s + '</g></svg>', w: 38, h: 69, ax: 19, ay: 65.4 };
  }
  function otto(p) {
    let s = shadow(60, 132, 44, 8);
    s += PA('M96 128 Q118 124 104 104 Q92 88 70 100', 'none', ST('#e98aa0', 26));
    s += PA('M60 128 Q30 128 34 96 Q38 66 52 50', 'none', ST('#f4a3b5', 30));
    s += PA('M60 128 L96 128', 'none', ST('#f4a3b5', 28));
    for (let i = 0; i < 4; i++) s += PA('M' + (26 + i * 2) + ' ' + (112 - i * 14) + ' q12 -5 24 0', 'none', ST('#e98aa0', 2));
    s += C(56, 40, 26, '#f4a3b5') + C(47, 36, 7, '#fff') + C(66, 36, 7, '#fff') + C(48.5, 37, 3.4, '#3a2a14') + C(67.5, 37, 3.4, '#3a2a14') + PA('M46 50 Q57 60 68 50', 'none', ST('#a8442a', 3)) + C(40, 48, 4, 'rgba(240,110,130,.5)') + C(74, 48, 4, 'rgba(240,110,130,.5)');
    if (p.hat === 'nisse') s += PA('M32 28 Q44 -8 82 10 Q70 12 80 28 Z', '#d92b2b') + RC(30, 24, 52, 9, 4.5, '#fff') + C(84, 10, 6, '#fff');
    else s += E(56, 20, 32, 7, '#f2d27a') + PA('M38 20 Q38 2 56 2 Q74 2 74 20 Z', '#f2d27a') + RC(38, 14, 36, 5, 1, '#4caf50');
    return svg(124, 142, 60, 132, s);
  }
  /* ikoner: 64 x 64, anker i midten */
  function icon(p) {
    const k = p.kind, c = p.col || INK; let s = '';
    const stroke = (d, w) => PA(d, 'none', ST(c, w || 7));
    switch (k) {
      case 'play': s = PA('M22 12 L52 32 L22 52 Z', '#fff', ST(c, 5)); break;
      case 'pause': s = RC(16, 12, 12, 40, 4, c) + RC(36, 12, 12, 40, 4, c); break;
      case 'speaker': s = PA('M8 24 L20 24 L34 12 L34 52 L20 40 L8 40 Z', c) + stroke('M42 22 Q50 32 42 42', 5) + stroke('M49 14 Q62 32 49 50', 5); break;
      case 'mute': s = PA('M8 24 L20 24 L34 12 L34 52 L20 40 L8 40 Z', c) + stroke('M42 22 L58 42 M58 22 L42 42', 5); break;
      case 'map': s = PA('M8 16 L24 10 L40 16 L56 10 L56 48 L40 54 L24 48 L8 54 Z', '#e9c58a', ST(c, 4)) + stroke('M24 10 L24 48 M40 16 L40 54', 3); break;
      case 'home': s = PA('M8 32 L32 10 L56 32 L50 32 L50 54 L38 54 L38 38 L26 38 L26 54 L14 54 L14 32 Z', c); break;
      case 'shop': s = PA('M12 26 L52 26 L47 54 L17 54 Z', '#fff', ST(c, 5)) + stroke('M22 26 Q22 10 32 10 Q42 10 42 26', 5); break;
      case 'check': s = stroke('M12 34 L26 48 L52 16', 9); break;
      case 'close': s = stroke('M16 16 L48 48 M48 16 L16 48', 9); break;
      case 'dice': s = RC(10, 10, 44, 44, 9, c) + [[22, 22], [42, 22], [32, 32], [22, 42], [42, 42]].map((a) => C(a[0], a[1], 4, '#fff6e0')).join(''); break;
      case 'star': case 'stjerne': s = PA('M32 6 L39.6 23.6 L58.6 25.3 L44.2 37.9 L48.5 56.6 L32 46.8 L15.5 56.6 L19.8 37.9 L5.4 25.3 L24.4 23.6 Z', '#ffd34d', ST(c, 3.5)); break;
      case 'lock': s = stroke('M20 30 L20 22 Q20 10 32 10 Q44 10 44 22 L44 30', 6) + RC(12, 28, 40, 28, 7, '#ffc93c', ST(c, 4)) + C(32, 42, 4, c); break;
      case 'book': s = PA('M6 14 Q20 8 32 16 Q44 8 58 14 L58 50 Q44 44 32 52 Q20 44 6 50 Z', '#fff', ST(c, 4.5)) + stroke('M32 16 L32 52', 4); break;
      case 'back': s = stroke('M38 12 L18 32 L38 52', 9); break;
      case 'next': s = stroke('M26 12 L46 32 L26 52', 9); break;
      case 'sell': s = C(32, 32, 22, '#ffc93c', ST(c, 4.5)) + C(32, 32, 13, 'none', ST('#e09a10', 3)) + stroke('M32 4 L32 12 M26 9 L32 3 L38 9', 4); break;
      case 'seed': s = PA('M14 54 Q8 28 18 18 L46 18 Q56 28 50 54 Z', '#d9b987', ST(c, 4)) + RC(18, 10, 28, 9, 4, '#b8915c', ST(c, 3)) + C(32, 38, 8, GREEN); break;
      case 'harvest': s = stroke('M14 52 L40 26', 6) + PA('M34 12 Q58 14 54 40 Q50 24 30 20 Z', '#cfd6dc', ST(c, 3.5)); break;
      case 'hand': s = PA('M26 58 Q14 46 16 36 Q20 32 26 38 L26 12 Q26 6 31 6 Q36 6 36 12 L36 28 Q48 28 50 36 Q52 48 44 58 Z', '#ffe0c4', ST(c, 4)); break;
      case 'mariehoene': s = E(32, 36, 20, 18, '#e23b3b', ST(c, 3.5)) + stroke('M32 18 L32 54', 3) + C(32, 17, 9, c) + C(23, 32, 4, c) + C(41, 32, 4, c) + C(25, 45, 3, c) + C(39, 45, 3, c); break;
      case 'slet': s = PA('M22 14 L56 14 L56 50 L22 50 L6 32 Z', '#fff', ST(c, 4.5)) + stroke('M30 24 L46 40 M46 24 L30 40', 5); break;
      case 'hud': s = C(32, 32, 22, '#f6c9a0', ST(c, 3.5)) + C(24, 30, 2.6, c) + C(40, 30, 2.6, c) + stroke('M24 40 Q32 47 40 40', 3); break;
      case 'haar': s = C(32, 36, 18, '#f6c9a0') + PA('M10 36 Q10 8 32 8 Q54 8 54 36 Q44 22 32 24 Q20 22 10 36 Z', '#7a4a22', ST(c, 3)); break;
      case 'hat': s = E(32, 40, 28, 8, '#f2d27a', ST(c, 3)) + PA('M16 40 Q16 16 32 16 Q48 16 48 40 Z', '#f2d27a', ST(c, 3)) + RC(17, 32, 30, 6, 1, '#d92b2b'); break;
      case 'troeje': s = PA('M22 10 L8 20 L14 32 L20 28 L20 54 L44 54 L44 28 L50 32 L56 20 L42 10 Q32 18 22 10 Z', '#4caf50', ST(c, 3.5)); break;
      case 'overalls': s = PA('M18 10 L24 10 L24 22 L40 22 L40 10 L46 10 L46 56 L35 56 L32 38 L29 56 L18 56 Z', '#4d82d6', ST(c, 3.5)); break;
      case 'stoevler': s = PA('M22 8 L38 8 L38 38 L54 44 Q58 54 50 56 L22 56 Z', '#f0c030', ST(c, 3.5)); break;
      default: s = C(32, 32, 14, c);
    }
    return svg(64, 64, 32, 32, s);
  }
  /* varer: 64 x 64, anker i midten */
  function item(p) {
    const k = p.kind; let s = '';
    switch (k) {
      case 'coin': s = C(32, 32, 26, '#ffc93c', ST('#c97f06', 4)) + C(32, 32, 17, '#ffdc70', ST('#e09a10', 3)) + PA('M32 20 L35.5 28.5 L44.5 29 L37.5 35 L40 44 L32 39 L24 44 L26.5 35 L19.5 29 L28.5 28.5 Z', '#f2a50c'); break;
      case 'kloeverblad': s = PA('M32 34 Q30 50 38 60', 'none', ST('#2f8a3c', 5)) + [[22, 22], [42, 22], [22, 40], [42, 40]].map((a) => C(a[0], a[1], 12, '#4caf50', ST('#2f8a3c', 3))).join('') + C(32, 31, 5, '#3f9a45'); break;
      case 'kloever': s = PA('M32 38 L32 58', 'none', ST('#2f8a3c', 4)) + C(22, 30, 11, '#4caf50') + C(42, 30, 11, '#4caf50') + C(32, 18, 11, '#6cc76a') + C(32, 30, 7, '#f6a8cf'); break;
      case 'korn': s = PA('M32 60 L32 22', 'none', ST('#c9952a', 4)) + [0, 1, 2, 3].map((i) => E(25, 16 + i * 9, 5, 8, '#f0c040', ' transform="rotate(-25 25 ' + (16 + i * 9) + ')"') + E(39, 16 + i * 9, 5, 8, '#f0c040', ' transform="rotate(25 39 ' + (16 + i * 9) + ')"')).join('') + E(32, 9, 5, 8, '#f0c040'); break;
      case 'kartoffel': s = E(32, 34, 24, 18, '#c9a467', ST('#9a7a44', 3)) + C(22, 30, 2.2, '#9a7a44') + C(38, 40, 2.2, '#9a7a44') + C(42, 28, 2.2, '#9a7a44'); break;
      case 'kaal': s = C(32, 34, 24, '#5fb878', ST('#3f9a57', 3)) + C(30, 32, 16, '#8fd39a') + PA('M18 32 Q30 18 46 30', 'none', ST('#5fb878', 3)); break;
      case 'blomst': s = PA('M32 36 L32 60', 'none', ST('#2f8a3c', 4)) + [0, 1, 2, 3, 4, 5].map((i) => C(32 + Math.cos(i * 1.047) * 13, 24 + Math.sin(i * 1.047) * 13, 9, i % 2 ? '#ff5a5a' : '#ff7d7d')).join('') + C(32, 24, 8, '#ffd34d'); break;
      case 'regnorm': s = PA('M10 44 Q18 20 30 36 Q40 50 52 26', 'none', ST('#f4a3b5', 12)) + C(52, 26, 2, '#3a2a14'); break;
      case 'aeble': s = C(32, 36, 22, '#e23b3b', ST('#a82020', 3)) + PA('M32 16 Q34 8 40 6', 'none', ST('#6b4420', 4)) + E(44, 12, 7, 4, '#4caf50'); break;
      case 'honning': s = RC(14, 20, 36, 38, 10, '#f5a623', ST('#c97f06', 3)) + RC(12, 12, 40, 10, 4, '#fff6e0', ST('#c9b78a', 3)) + RC(20, 32, 24, 14, 3, '#fff6e0'); break;
      case 'regntoej': s = PA('M20 12 L8 24 L14 36 L20 30 L20 58 L44 58 L44 30 L50 36 L56 24 L44 12 Q32 20 20 12 Z', '#f5d020', ST('#c9a80a', 3)) + C(32, 30, 2.4, '#c9a80a') + C(32, 42, 2.4, '#c9a80a'); break;
      case 'biavler': s = E(32, 22, 26, 7, '#fdfdf4', ST('#cfcab0', 3)) + PA('M18 22 Q18 6 32 6 Q46 6 46 22 Z', '#fdfdf4', ST('#cfcab0', 3)) + RC(14, 26, 36, 32, 12, 'rgba(255,255,255,.7)', ST('#cfcab0', 3)) + C(26, 40, 2.4, '#3a2a14') + C(38, 40, 2.4, '#3a2a14'); break;
      case 'kompost': return simple.compost();
      default: s = C(32, 32, 20, '#d9b987');
    }
    return svg(64, 64, 32, 32, s);
  }

  const ART = {
    sprite(name, p) {
      p = p || {};
      switch (name) {
        case 'plot': return plot(p);
        case 'crop': return crop(p);
        case 'tree': return tree(p);
        case 'pine': return pine(p);
        case 'bush': return bush(p);
        case 'rose': return rose(p);
        case 'house': return building(3.4, 1.8, 46, '#fbf3df', '#d9b25a', p);
        case 'barn': return building(2.2, 2.5, 60, '#d6453a', '#77706a', Object.assign({ door: '#fff6e0' }, p));
        case 'cow': return cow(p);
        case 'hen': return hen(p);
        case 'bee': return bee(p);
        case 'butterfly': return butterfly(p);
        case 'ladybug': return ladybug(p);
        case 'farmer': return farmer(p);
        case 'otto': return otto(p);
        case 'icon': return icon(p);
        case 'item': return item(p);
        default: return simple[name] ? simple[name](p) : svg(32, 32, 16, 28, C(16, 16, 12, '#d9b987'));
      }
    },
    bg() { return null; }
  };

  /* ---------- KG.UI i nødudgave: tegner direkte på lærredet ---------- */
  const font = (size, weight) => (weight || 600) + ' ' + size + 'px ' + FONT;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
  const UI = {
    measure(c, s, size, weight) { c.save(); c.font = font(size, weight); const w = c.measureText(String(s)).width; c.restore(); return w; },
    text(c, x, y, s, size, o) {
      o = o || {}; c.save(); c.font = font(size, o.weight); c.textBaseline = 'middle';
      c.textAlign = o.anchor === 'left' ? 'left' : o.anchor === 'right' ? 'right' : 'center';
      if (o.stroke) { c.lineJoin = 'round'; c.strokeStyle = o.stroke; c.lineWidth = o.sw || size * 0.18; c.strokeText(String(s), x, y); }
      c.fillStyle = o.fill || INK; c.fillText(String(s), x, y); c.restore();
    },
    button(c, x, y, r, ic, o) {
      o = o || {}; const gold = o.gold !== false, py = o.pressed ? r * 0.06 : 0;
      c.save(); if (o.disabled) c.globalAlpha = 0.55;
      c.fillStyle = 'rgba(40,30,10,.3)'; c.beginPath(); c.arc(x, y + r * 0.12, r, 0, 7); c.fill();
      const g = c.createLinearGradient(0, y - r, 0, y + r);
      if (gold) { g.addColorStop(0, '#ffe07a'); g.addColorStop(1, GOLD2); } else { g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ecdcb8'); }
      c.fillStyle = g; c.beginPath(); c.arc(x, y + py, r, 0, 7); c.fill();
      c.lineWidth = Math.max(4, r * 0.09); c.strokeStyle = gold ? '#b56c00' : INK; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(2, r * 0.05); c.beginPath(); c.arc(x, y + py, r * 0.82, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      if (ic) { const sc = Math.round(r * 1.15 / 64 * 200) / 200, im = KG.img('icon', { kind: ic }, sc); if (im) c.drawImage(im, x - im.lw / 2, y + py - im.lh / 2, im.lw, im.lh); }
      c.restore();
    },
    pill(c, x, y, w, h, o) {
      o = o || {}; const py = o.pressed ? 3 : 0, gold = o.gold !== false;
      c.save(); c.fillStyle = 'rgba(40,30,10,.3)'; rr(c, x, y + 7, w, h, h / 2); c.fill();
      const g = c.createLinearGradient(0, y, 0, y + h);
      if (gold) { g.addColorStop(0, '#ffe07a'); g.addColorStop(1, GOLD2); } else { g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ecdcb8'); }
      c.fillStyle = g; rr(c, x, y + py, w, h, h / 2); c.fill(); c.lineWidth = 5; c.strokeStyle = gold ? '#b56c00' : INK; c.stroke(); c.restore();
    },
    counter(c, x, y, kind, txt, w) {
      w = w || 236; const h = 68;
      c.save(); c.fillStyle = 'rgba(40,30,10,.3)'; rr(c, x + 20, y + 5, w - 20, h, h / 2); c.fill();
      c.fillStyle = WOOD2; rr(c, x + 20, y, w - 20, h, h / 2); c.fill(); c.lineWidth = 4; c.strokeStyle = '#f2dfb0'; c.stroke(); c.restore();
      const im = KG.img('item', { kind: kind === 'coin' ? 'coin' : 'kloeverblad' }, 1.25); if (im) c.drawImage(im, x - 6, y + h / 2 - im.lh / 2, im.lw, im.lh);
      UI.text(c, x + 88, y + h / 2 + 2, txt, 40, { fill: '#fff6e0', anchor: 'left', weight: 600 });
    },
    sign(c, x, y, txt, size, o) {
      size = size || 40; o = o || {}; const w = UI.measure(c, txt, size, 600) + size * 1.6, h = size * 1.75;
      c.save();
      if (o.rope !== false) { c.strokeStyle = '#7a5a34'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - w * 0.3, y - h / 2); c.lineTo(x - w * 0.3, y - h / 2 - 60); c.moveTo(x + w * 0.3, y - h / 2); c.lineTo(x + w * 0.3, y - h / 2 - 60); c.stroke(); }
      c.fillStyle = 'rgba(40,30,10,.3)'; rr(c, x - w / 2, y - h / 2 + 6, w, h, 14); c.fill();
      c.fillStyle = '#a8703a'; rr(c, x - w / 2, y - h / 2, w, h, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = WOOD2; c.stroke(); c.restore();
      UI.text(c, x, y + 2, txt, size, { fill: '#fff6e0', stroke: '#5a3418', sw: size * 0.16, weight: 600 });
    },
    bubble(c, x, y, w, h, lines, o) {
      o = o || {}; const size = o.size || 34, r = 30;
      c.save(); c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round';
      if (o.tail) {
        const tx = o.tail[0], ty = o.tail[1], bx = KG.clamp(tx, x + r + 26, x + w - r - 26);
        const top = ty < y, left = tx < x, right = tx > x + w;
        c.beginPath();
        if (!top && ty > y + h) { c.moveTo(bx - 24, y + h - 3); c.lineTo(tx, ty); c.lineTo(bx + 24, y + h - 3); }
        else if (top) { c.moveTo(bx - 24, y + 3); c.lineTo(tx, ty); c.lineTo(bx + 24, y + 3); }
        else if (left) { const by = KG.clamp(ty, y + r + 20, y + h - r - 20); c.moveTo(x + 3, by - 22); c.lineTo(tx, ty); c.lineTo(x + 3, by + 22); }
        else if (right) { const by = KG.clamp(ty, y + r + 20, y + h - r - 20); c.moveTo(x + w - 3, by - 22); c.lineTo(tx, ty); c.lineTo(x + w - 3, by + 22); }
        c.closePath(); c.fill(); c.stroke();
      }
      rr(c, x, y, w, h, r); c.fill(); c.stroke();
      if (o.tail) { c.fillStyle = CREAM; rr(c, x + 4, y + 4, w - 8, h - 8, r - 4); c.fill(); }
      c.restore();
      const lh = size * 1.28, y0 = y + h / 2 - (lines.length - 1) * lh / 2;
      lines.forEach((ln, i) => UI.text(c, x + w / 2, y0 + i * lh + 2, ln, size, { fill: INK, weight: 600 }));
    },
    timer(c, x, y, txt) {
      const w = UI.measure(c, txt, 34, 600) + 82, h = 54;
      c.save(); c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 4; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
      c.fillStyle = '#4d9be6'; c.beginPath(); c.arc(x - w / 2 + 30, y, 17, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w / 2 + 30, y - 9); c.lineTo(x - w / 2 + 30, y); c.lineTo(x - w / 2 + 37, y + 4); c.stroke(); c.restore();
      UI.text(c, x + 20, y + 2, txt, 34, { fill: INK, weight: 600 });
    },
    ready(c, x, y, kind) {
      c.save(); c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 4.5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - 16, y + 30); c.lineTo(x, y + 58); c.lineTo(x + 16, y + 30); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); c.stroke(); c.fillStyle = CREAM; c.beginPath(); c.arc(x, y, 36, 0, 7); c.fill(); c.restore();
      const im = KG.img('item', { kind }, 0.86); if (im) c.drawImage(im, x - im.lw / 2, y - im.lh / 2, im.lw, im.lh);
    },
    warn(c, x, y, r) {
      r = r || 30; c.save(); c.fillStyle = '#ff9d2e'; c.strokeStyle = '#fff6e0'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.restore();
      UI.text(c, x, y + 2, '!', r * 1.4, { fill: '#fff', weight: 700 });
    },
    wormbar(c, x, y, frac, w) {
      w = w || 170; const h = 26; frac = KG.clamp(frac, 0, 1);
      c.save(); c.fillStyle = '#3a2414'; c.strokeStyle = '#fff6e0'; c.lineWidth = 3.5; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
      const x0 = x - w / 2 + 34, bw = w - 42, fw = Math.max(h - 12, bw * frac);
      c.fillStyle = frac < 0.4 ? '#f08a2e' : '#6cc94f'; rr(c, x0, y - h / 2 + 6, fw, h - 12, (h - 12) / 2); c.fill();
      c.strokeStyle = '#f4a3b5'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w / 2 + 9, y + 3); c.quadraticCurveTo(x - w / 2 + 15, y - 9, x - w / 2 + 20, y); c.quadraticCurveTo(x - w / 2 + 24, y + 7, x - w / 2 + 28, y - 3); c.stroke(); c.restore();
    },
    ribbon(c, x, y, txt, size) {
      size = size || 38; const w = UI.measure(c, txt, size, 600) + size * 2, h = size * 1.6;
      c.save(); c.fillStyle = '#2f8a3c'; c.beginPath(); c.moveTo(x - w / 2 - 34, y - h / 2 + 10); c.lineTo(x - w / 2 + 10, y - h / 2 + 10); c.lineTo(x - w / 2 + 10, y + h / 2 + 10); c.lineTo(x - w / 2 - 34, y + h / 2 + 10); c.lineTo(x - w / 2 - 14, y + 10); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + w / 2 + 34, y - h / 2 + 10); c.lineTo(x + w / 2 - 10, y - h / 2 + 10); c.lineTo(x + w / 2 - 10, y + h / 2 + 10); c.lineTo(x + w / 2 + 34, y + h / 2 + 10); c.lineTo(x + w / 2 + 14, y + 10); c.closePath(); c.fill();
      c.fillStyle = '#43a84a'; c.strokeStyle = '#eafbe0'; c.lineWidth = 4; rr(c, x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke(); c.restore();
      UI.text(c, x, y + 2, txt, size, { fill: '#fff', weight: 600 });
    },
    badge(c, x, y, n, r) {
      r = r || 34; c.save(); c.fillStyle = GOLD; c.strokeStyle = '#fff6e0'; c.lineWidth = r * 0.14; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.restore();
      UI.text(c, x, y + 2, String(n), r * 1.1, { fill: '#fff', stroke: '#b56c00', sw: r * 0.16, weight: 700 });
    },
    logo(c, x, y, size) {
      size = size || 150;
      UI.text(c, x, y + size * 0.05, 'Kløvergården', size, { fill: '#5a3418', stroke: '#5a3418', sw: size * 0.26, weight: 700 });
      UI.text(c, x, y, 'Kløvergården', size, { fill: '#ffd34d', stroke: '#8a4b12', sw: size * 0.12, weight: 700 });
    },
    panel(c, x, y, w, h, o) {
      o = o || {}; c.save(); c.fillStyle = 'rgba(40,30,10,.3)'; rr(c, x, y + 10, w, h, 40); c.fill();
      c.fillStyle = o.dark ? '#8a5a2b' : CREAM; rr(c, x, y, w, h, 40); c.fill(); c.lineWidth = 7; c.strokeStyle = o.dark ? '#5a3418' : '#8a5a2b'; c.stroke(); c.restore();
    },
    card(c, x, y, w, h, o) {
      o = o || {}; c.save(); c.fillStyle = 'rgba(40,30,10,.2)'; rr(c, x, y + 6, w, h, 26); c.fill();
      c.fillStyle = o.green ? '#d9f2c4' : '#ffffff'; rr(c, x, y, w, h, 26); c.fill();
      c.lineWidth = o.selected ? 9 : 4; c.strokeStyle = o.selected ? GOLD : '#d9c4a0'; c.stroke(); c.restore();
      if (o.selected) { c.save(); c.fillStyle = GREEN; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x + w - 18, y + 18, 24, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + w - 29, y + 18); c.lineTo(x + w - 21, y + 27); c.lineTo(x + w - 7, y + 10); c.stroke(); c.restore(); }
    },
    swatch(c, x, y, r, color, o) {
      o = o || {}; c.save(); if (o.selected) { c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, r + 9, 0, 7); c.fill(); }
      c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(90,52,24,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 2.5, 0, 7); c.stroke(); c.restore();
    },
    hand(c, x, y, k, t) {
      k = k || 1; const bob = Math.abs(Math.sin((t || 0) * 4)) * 26 * k, sc = 2.1 * k, im = KG.img('icon', { kind: 'hand' }, sc);
      if (im) { c.save(); c.translate(x + bob * 0.35, y + bob); c.rotate(-0.5); c.drawImage(im, -im.lw * 0.47, -im.lh * 0.08, im.lw, im.lh); c.restore(); }
    },
    lock(c, x, y, r) {
      c.save(); c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.restore();
      const sc = Math.round(r * 1.2 / 64 * 200) / 200, im = KG.img('icon', { kind: 'lock' }, sc); if (im) c.drawImage(im, x - im.lw / 2, y - im.lh / 2, im.lw, im.lh);
    }
  };

  /* ---------- figurbyggerens tabel i nødudgave ---------- */
  const PARTS = {
    tabs: [
      { id: 'hud', icon: 'hud', options: [
        { id: 'h1', patch: { skin: ['#ffe0c4', '#f4b890'] } }, { id: 'h2', patch: { skin: ['#f6c9a0', '#e0a878'] } },
        { id: 'h3', patch: { skin: ['#d9a066', '#b97f48'] } }, { id: 'h4', patch: { skin: ['#9a6a40', '#7a4e2a'] } } ] },
      { id: 'haar', icon: 'haar', options: [
        { id: 'kort', patch: { style: 'kort' } }, { id: 'fletninger', patch: { style: 'fletninger' } }, { id: 'lang', patch: { style: 'lang' } },
        { id: 'kroeller', patch: { style: 'kroeller' } }, { id: 'skaeg', patch: { style: 'skaeg' } }, { id: 'skaldet', patch: { style: 'skaldet' } } ],
        colors: [ { id: 'c1', patch: { hair: '#1e1612' } }, { id: 'c2', patch: { hair: '#5a4636' } }, { id: 'c3', patch: { hair: '#7a4a22' } }, { id: 'c4', patch: { hair: '#d9712e' } },
          { id: 'c5', patch: { hair: '#f2d27a' } }, { id: 'c6', patch: { hair: '#d7d7d7' } }, { id: 'c7', patch: { hair: '#f27ab0' } }, { id: 'c8', patch: { hair: '#4d7cff' } } ] },
      { id: 'hat', icon: 'hat', options: [ { id: 'ingen', patch: { hat: 'ingen' } }, { id: 'straahat', patch: { hat: 'straahat', hatcol: '#f2d27a' } }, { id: 'kasket', patch: { hat: 'kasket', hatcol: '#4caf50' } } ] },
      { id: 'troeje', icon: 'troeje', options: [ { id: 'roed', patch: { shirt: '#e04848' } }, { id: 'groen', patch: { shirt: '#4caf50' } }, { id: 'gul', patch: { shirt: '#f5c030' } }, { id: 'lilla', patch: { shirt: '#9a6ad6' } } ] },
      { id: 'overalls', icon: 'overalls', options: [ { id: 'blaa', patch: { pants: '#4d82d6' } }, { id: 'brun', patch: { pants: '#9a6a40' } }, { id: 'groen', patch: { pants: '#3f8a57' } }, { id: 'graa', patch: { pants: '#7d8794' } } ] },
      { id: 'stoevler', icon: 'stoevler', options: [ { id: 'gule', patch: { boots: '#f0c030' } }, { id: 'groenne', patch: { boots: '#3f9a45' } }, { id: 'roede', patch: { boots: '#d6453a' } } ] },
      { id: 'outfit', icon: 'stjerne', options: [
        { id: 'regntoej', patch: { shirt: '#f5d020', pants: '#f5d020', hat: 'regnhat' }, shop: 'regntoej' },
        { id: 'biavler', patch: { shirt: '#fdfdf4', pants: '#fdfdf4', boots: '#fdfdf4', hat: 'slør' }, shop: 'biavler' } ] }
    ],
    defaults: { hud: 'h2', haar: 'fletninger', haarfarve: 'c4', hat: 'straahat', troeje: 'roed', overalls: 'blaa', stoevler: 'gule', outfit: null },
    look(sel) {
      const look = { iris: '#3a2a14' };
      this.tabs.forEach((tab) => {
        const o = tab.options.find((x) => x.id === sel[tab.id]); if (o && o.patch) Object.assign(look, o.patch);
        if (tab.colors) { const cc = tab.colors.find((x) => x.id === sel[tab.id + 'farve']); if (cc && cc.patch) Object.assign(look, cc.patch); }
      });
      return look;
    },
    tabIcon(id) { const tab = this.tabs.find((x) => x.id === id); return { name: 'icon', params: { kind: tab ? tab.icon : id } }; },
    optionPreview(tabId, optionId, sel) { const s = Object.assign({}, sel); s[tabId] = optionId; if (tabId !== 'outfit') s.outfit = null; return { name: 'farmer', params: { look: this.look(s) } }; }
  };

  /* ---------- Vidste du-kort i nødudgave. Fakta står på PixelLearning-siden under "Viden i spillet" ---------- */
  const CARDS = [
    { id: 'kloever', trigger: 'oevebane6', q: 'Hvad gør kløver godt for?', say: 'Hvad gør kløver godt for? Jorden, taget eller sneen?',
      svar: [ { t: 'Jorden', art: { name: 'item', params: { kind: 'regnorm' } } }, { t: 'Taget', art: { name: 'house', params: {} } }, { t: 'Sneen', art: { name: 'snowman', params: {} } } ], rigtig: 0,
      fakta: 'Kløver samler kvælstof fra luften og gemmer det i jorden.', kilde: 'Landbrugsavisen', blade: 3 },
    { id: 'hvede', trigger: 'traet_jord', q: 'Hvad sker der, når man sår hvede år efter år?', say: 'Hvad sker der, når man sår hvede år efter år? Bliver jorden træt, glad eller blå?',
      svar: [ { t: 'Jorden bliver glad', art: { name: 'item', params: { kind: 'blomst' } } }, { t: 'Jorden bliver træt', art: { name: 'item', params: { kind: 'korn' } } }, { t: 'Jorden bliver blå', art: { name: 'butterfly', params: {} } } ], rigtig: 1,
      fakta: 'Hvede efter hvede giver svampesygdomme som goldfodsyge.', kilde: 'lex.dk og SEGES', blade: 3 },
    { id: 'blomster', trigger: 'foerste_blomsterstribe', q: 'Hvem flytter ind i en blomsterstribe?', say: 'Hvem flytter ind i en blomsterstribe? Mariehøns, køer eller snemænd?',
      svar: [ { t: 'Køer', art: { name: 'cow', params: {} } }, { t: 'Snemænd', art: { name: 'snowman', params: {} } }, { t: 'Mariehøns', art: { name: 'ladybug', params: {} } } ], rigtig: 2,
      fakta: 'Blomsterstriber med flere arter giver i snit 70 procent flere af skadedyrenes naturlige fjender.', kilde: 'Københavns Universitet', blade: 3 }
  ];

  KG.PH_ART = ART; KG.PH_UI = UI; KG.PH_PARTS = PARTS; KG.PH_CARDS = CARDS;
  KG.ART = ART; KG.UI = UI;
  if (!KG.PARTS) KG.PARTS = PARTS;
  if (!KG.CARDS) KG.CARDS = CARDS;
})();
