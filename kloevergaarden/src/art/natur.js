/* ============================================================
   KLØVERGÅRDEN · art/natur.js  (V3.01, del C)
   Tegninger i kode til materialerne og naturprojekterne, i samme
   bløde, malede stil som art.js. Lægges efter art.js og før
   billedbog.js, så de nye tegninger får samme omrids som resten.
   Indtil Gemini har tegnet billederne, er det disse, der vises.

   item: halm, kvas, sten, trae, fisk
   ting: markSten, stamme, stendige (et stykke), kvasbunke,
         vandhul (fladt), siv, engbund (fladt), natur_skilt
   dyr:  pindsvin, froe, firben, fugl
   ============================================================ */
(function () {
  'use strict';
  var KG = window.KG, A = KG && KG.ART;
  if (!A || !A._lib || !A.sprite) return;   // uden grafikken klarer placeholderen sig selv
  var L = A._lib, B = L.B, rng = L.rng, shade = L.shade, mix = L.mix, I = L.iso, stab = L.stab, snowCap = L.snowCap;
  var prev = A.sprite;

  /* ---------- små byggesten ---------- */
  function sten(b, x, y, rx, ry, col, r) {
    col = col || '#a39c92';
    var pts = [];
    for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, k = 0.86 + r() * 0.22; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    b.blob(pts, b.rad([[0, shade(col, 0.35)], [0.6, col], [1, shade(col, -0.3)]], 0.38, 0.3, 0.8), { s: shade(col, -0.5), w: 0.7 });
    b.ell(x - rx * 0.3, y - ry * 0.35, rx * 0.28, ry * 0.2, '#ffffff', { op: 0.35 });
  }
  var STENFARVER = ['#a39c92', '#b8ae9e', '#8f8a84', '#c2a888', '#9aa0a2', '#b49a86'];
  function grenStump(b, pts, w, col) { b.curve(pts, shade(col, -0.35), w + 1.2); b.curve(pts, col, w); }
  function blad(b, x, y, s, rot, col) { b.ell(x, y, 2.6 * s, 1.3 * s, col || '#5aa83c', { rot: rot }); }

  /* ---------- varer: materialerne ---------- */
  function iHalm() { return prev('haybale', {}); }
  function iKvas() {
    var b = new B('item_kvas'), r = rng('kvas');
    b.shadow(0, 14, 22, 5, 0.25);
    var cols = ['#7a4a2a', '#8a5a32', '#6a3e22', '#9a6438'];
    for (var i = 0; i < 9; i++) {
      var y0 = 10 - i * 2.2 + r() * 2, a = -20 + r() * 40, col = cols[i % 4];
      var x1 = -22 + r() * 4, x2 = 22 - r() * 4;
      grenStump(b, [[x1, y0 + a * 0.05], [0, y0 - 2], [x2, y0 - a * 0.05]], 1.8 + r() * 1.4, col);
      if (r() < 0.6) grenStump(b, [[x2 * 0.5, y0 - 1], [x2 * 0.6 + 4, y0 - 8 - r() * 4]], 1.1, col);
    }
    for (i = 0; i < 7; i++) blad(b, -18 + r() * 36, -10 + r() * 18, 1.4, r() * 180, r() < 0.5 ? '#6ab04a' : '#c8a040');
    b.rect(-4, -12, 8, 26, 3, '#c8463a', { s: '#7a2a22', w: 0.8 });
    return b.done();
  }
  function iSten() {
    var b = new B('item_sten'), r = rng('stenitem');
    b.shadow(0, 14, 24, 6, 0.28);
    [[-11, 6, 11, 8], [10, 7, 10, 7.5], [0, -4, 12, 9], [-2, 10, 8, 5.5], [14, -4, 6, 5]].forEach(function (q, i) { sten(b, q[0], q[1], q[2], q[3], STENFARVER[i % STENFARVER.length], r); });
    return b.done();
  }
  function stammeEnde(b, x, y, rx, ry) {
    b.ell(x, y, rx, ry, b.rad([[0, '#f0d0a0'], [1, '#d4a46a']]), { s: '#8a5a30', w: 1 });
    b.ell(x, y, rx * 0.62, ry * 0.62, 'none', { s: '#b8844e', w: 0.7 }); b.ell(x, y, rx * 0.28, ry * 0.28, 'none', { s: '#b8844e', w: 0.6 });
  }
  function iTrae() {
    var b = new B('item_trae');
    b.shadow(0, 15, 24, 6, 0.28);
    var g = b.lin([[0, '#a06c3c'], [0.5, '#7a4a26'], [1, '#55321a']]);
    [[-10, 8], [10, 8], [0, -6]].forEach(function (q) {
      b.rect(q[0] - 20, q[1] - 8, 26, 16, 7, g, { s: '#4a2a14', w: 0.8 });
      stammeEnde(b, q[0] + 6, q[1], 7, 8);
    });
    return b.done();
  }
  function iFisk() {
    var b = new B('item_fisk');
    b.path(b.P().M(-20, 0).Q(-4, -14, 14, -2).L(22, -10).L(20, 0).L(22, 10).L(14, 2).Q(-4, 14, -20, 0).Z(), b.lin(['#8ec8e8', '#4a8ec0']), { s: '#2a5a80', w: 1 });
    b.circle(-12, -2, 2, '#1e1612');
    b.path(b.P().M(-4, -8).Q(0, -4, -2, 6), 'none', { s: '#2a5a80', w: 0.8, op: 0.6 });
    return b.done();
  }

  /* ---------- sten på marken ---------- */
  function sMarkSten(p) {
    var b = new B('marksten' + stab(p)), r = rng('ms' + (p.seed || 0));
    b.shadow(0, 2, 18, 5, 0.25);
    [[-8, -2, 6, 4.2], [6, -1, 5, 3.6], [0, -5, 6.5, 4.6], [-2, 1, 4, 2.8]].forEach(function (q, i) { sten(b, q[0], q[1], q[2], q[3], STENFARVER[(i + (p.seed || 0)) % STENFARVER.length], r); });
    return b.done();
  }

  /* ---------- væltet stamme i Skovkanten ---------- */
  function sStamme(p) {
    var b = new B('stamme' + stab(p)), r = rng('stamme');
    b.shadow(0, 2, 56, 12, 0.3);
    var g = b.lin([[0, '#a87444'], [0.5, '#7a4a26'], [1, '#4f2e18']]);
    b.push({ rot: -16 });
    /* rodkagen bagerst til venstre */
    b.blob([[-60, -38], [-48, -44], [-40, -30], [-42, -6], [-50, 2], [-62, -4], [-66, -20]], b.rad([[0, '#8a6a4a'], [1, '#5a3e26']]), { s: '#3a2614', w: 1 });
    for (var i = 0; i < 6; i++) grenStump(b, [[-52, -20 + i * 3], [-62 - r() * 6, -30 + i * 6 + r() * 4]], 1.2, '#6a4a2a');
    b.rect(-50, -24, 96, 24, 12, g, { s: '#3e2412', w: 1 });
    for (i = 0; i < 9; i++) b.line([[-44 + i * 10, -20 + r() * 4], [-36 + i * 10, -18 + r() * 4]], '#3e2412', 0.9, { op: 0.55 });
    grenStump(b, [[-10, -22], [-6, -36], [2, -42]], 3, '#7a4a26');
    grenStump(b, [[18, -22], [22, -32]], 2.4, '#7a4a26');
    stammeEnde(b, 46, -12, 7, 12);
    b.blob([[-30, -24], [-18, -27], [-4, -25], [8, -27], [16, -24], [6, -21], [-16, -22]], b.lin(['#9ad85a', '#5aa83c']), {}, 0.8);
    b.pop();
    if (p.snow) snowCap(b, -4, -34, 20);
    return b.done({ flip: !!p.flip });
  }

  /* ---------- stendige: ét stykke, cirka en flise langt (langs x) ---------- */
  function sStendige(p) {
    var b = new B('stendige' + stab(p)), r = rng('dige' + (p.seed || 0)), n = 5;
    b.shadow(16, 6, 30, 7, 0.25);
    /* lidt græs og blomster ved foden */
    for (var i = 0; i < 6; i++) { var g = I(r() * 1.1, 0.18); b.line([[g[0], g[1]], [g[0] - 1 + r() * 2, g[1] - 4 - r() * 3]], '#4f9e3c', 1.2); }
    var lag = [[0, 0, 6.5], [0.1, 9, 5.5], [0.05, 16, 4.6]];
    lag.forEach(function (L, j) {
      var m = n - j;
      for (var k = 0; k < m; k++) {
        var x = L[0] + (k + 0.5) / m * (1.05 - L[0] * 2) + (r() - 0.5) * 0.06, q = I(x, 0.05, L[1]);
        sten(b, q[0], q[1] - L[2] * 0.6, L[2] + r() * 2, L[2] * 0.72 + r() * 1.2, STENFARVER[Math.floor(r() * STENFARVER.length)], r);
      }
    });
    if (r() < 0.6) { var m = I(0.4 + r() * 0.3, 0.05, 22); b.blob([[m[0] - 6, m[1]], [m[0], m[1] - 3], [m[0] + 6, m[1]], [m[0], m[1] + 1.5]], '#7cb84a', { op: 0.85 }); }
    if (p.snow) { var c = I(0.5, 0.05, 22); snowCap(b, c[0], c[1], 14); }
    return b.done();
  }

  /* ---------- kvasbunke ---------- */
  function sKvasbunke(p) {
    var b = new B('kvasbunke' + stab(p)), r = rng('kvasbunke2'), cols = ['#9a6438', '#b07a48', '#7a4a2a', '#c08a52', '#8a5a32'];
    b.shadow(0, 2, 46, 12, 0.32);
    /* en lav, mørk bund, så bunken ikke er gennemsigtig */
    b.blob([[-38, 0], [-24, -12], [0, -18], [24, -13], [40, -1], [18, 5], [-18, 5]], '#5a3a20', { op: 0.85 }, 0.9);
    /* grenene ligger på kryds og tværs i en lav kuppel. De bageste først */
    for (var i = 0; i < 30; i++) {
      var u = i / 30, y = -4 - (1 - Math.abs(u * 2 - 1)) * 22 * (0.6 + r() * 0.5), len = 22 + r() * 26, a = (r() - 0.5) * 1.4 + (i % 2 ? 0.35 : -0.35);
      var cx = -30 + u * 60 + (r() - 0.5) * 10, dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 4, col = cols[i % cols.length];
      grenStump(b, [[cx - dx, y - dy], [cx, y - 1.5], [cx + dx, y + dy]], 1.6 + r() * 1.8, col);
      b.line([[cx - dx * 0.8, y - dy * 0.8 - 0.6], [cx + dx * 0.5, y + dy * 0.5 - 1.1]], shade(col, 0.35), 0.6, { op: 0.7 });
      if (r() < 0.5) grenStump(b, [[cx + dx * 0.6, y + dy * 0.6], [cx + dx * 0.6 + (r() - 0.5) * 8, y + dy * 0.6 - 6 - r() * 6]], 0.9, col);
    }
    for (i = 0; i < 18; i++) blad(b, -34 + r() * 68, -26 + r() * 26, 1.5, r() * 180, ['#d8a040', '#e0843a', '#8ab04a', '#b0602a'][i % 4]);
    if (p.snow) { snowCap(b, -10, -24, 20); snowCap(b, 16, -20, 14); }
    return b.done({ flip: !!p.flip });
  }

  /* ---------- vandhul (fladt) og siv ---------- */
  function sVandhul(p) {
    var w = p.w || 2.8, d = p.d || 2.2, b = new B('vandhul' + stab(p)), r = rng('vandhul'), pts = [], i;
    b.pt(0, 0);
    for (i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2, rr = 0.84 + r() * 0.18; pts.push(I(w / 2 + Math.cos(a) * w / 2 * rr, d / 2 + Math.sin(a) * d / 2 * rr)); }
    b.blob(pts.map(function (q) { var c = I(w / 2, d / 2); return [c[0] + (q[0] - c[0]) * 1.1, c[1] + (q[1] - c[1]) * 1.12 + 1.5]; }), '#7aa848');
    b.blob(pts.map(function (q) { var c = I(w / 2, d / 2); return [c[0] + (q[0] - c[0]) * 1.04, c[1] + (q[1] - c[1]) * 1.05 + 1]; }), '#8a6a42');
    b.blob(pts, p.snow ? b.lin(['#dceefa', '#a8cde8']) : b.lin(['#6cbcd8', '#2f7aa8']));
    if (!p.snow) {
      for (i = 0; i < 4; i++) { var q = I(w * (0.25 + r() * 0.5), d * (0.25 + r() * 0.5)); b.ell(q[0], q[1], 7 + r() * 6, 1.1, '#ffffff', { op: 0.4 }); }
      for (i = 0; i < 5; i++) { var l = I(w * (0.2 + r() * 0.6), d * (0.3 + r() * 0.5)); b.ell(l[0], l[1], 5, 2.6, '#5aa83c', { s: '#3a7a2a', w: 0.5 }); if (i % 2) { b.circle(l[0] + 1, l[1] - 1.5, 1.8, '#fbe8f0'); b.circle(l[0] + 1, l[1] - 1.5, 0.8, '#ffd23a'); } }
    }
    /* sten langs kanten forrest */
    for (i = 0; i < 9; i++) { var e = pts[(i + 2) % 14], c2 = I(w / 2, d / 2); if (e[1] < c2[1]) continue; sten(b, e[0] + (r() - 0.5) * 3, e[1] + 1, 4 + r() * 2.5, 2.8 + r() * 1.5, STENFARVER[i % STENFARVER.length], r); }
    return b.done();
  }
  function sSiv(p) {
    var b = new B('siv' + stab(p)), r = rng('siv' + (p.seed || 0));
    for (var i = 0; i < 12; i++) {
      var x = -9 + r() * 18, h = 14 + r() * 14, k = (r() - 0.5) * 12, col = i % 3 ? '#5aa83c' : '#7cc552';
      b.path(b.P().M(x - 1.2, 0).Q(x + k * 0.3, -h * 0.55, x + k, -h).Q(x + k * 0.3 + 0.8, -h * 0.5, x + 1.2, 0).Z(), col);
      if (i % 4 === 0) { var tx = x + k * 0.55, ty = -h * 0.62; b.ell(tx, ty, 1.5, 3.6, '#7a4a22', { rot: k * 2 }); }
    }
    if (p.snow) snowCap(b, 0, -16, 7);
    return b.done({ flip: !!p.flip });
  }

  /* ---------- blomsterengens bund (fladt) ---------- */
  function sEngbund(p) {
    var w = p.w || 3, d = p.d || 2.4, b = new B('engbund' + stab(p)), r = rng('eng'), pts = [], i;
    b.pt(0, 0);
    for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2, rr = 0.9 + r() * 0.14; pts.push(I(w / 2 + Math.cos(a) * w / 2 * rr, d / 2 + Math.sin(a) * d / 2 * rr)); }
    b.blob(pts, p.snow ? '#eef4f8' : b.rad([[0, '#a8dc6a'], [1, '#86c64e']]), { op: 0.95 });
    if (!p.snow) for (i = 0; i < 40; i++) { var q = I(w * (0.1 + r() * 0.8), d * (0.1 + r() * 0.8)); b.line([[q[0], q[1]], [q[0] - 1 + r() * 2, q[1] - 3 - r() * 2]], r() < 0.5 ? '#5aa83c' : '#7cc552', 0.9); }
    return b.done();
  }

  /* ---------- skilt ved en byggeplads for et naturprojekt ---------- */
  function sSkilt(p) {
    var b = new B('natur_skilt' + stab(p));
    b.shadow(0, 1, 14, 4, 0.3);
    b.rect(-2.2, -34, 4.4, 34, 1.5, b.lin(['#9a6438', '#6a3e22'], 0, 0, 1, 0), { s: '#3e2412', w: 0.8 });
    b.rect(-17, -48, 34, 20, 4, b.lin(['#d8a868', '#b07840']), { s: '#5a3418', w: 1.2 });
    /* et blad på skiltet */
    b.path(b.P().M(-6, -34).Q(-8, -44, 4, -46).Q(6, -36, -6, -34).Z(), '#5cb646', { s: '#2f7a2c', w: 0.8 });
    b.line([[-5, -35], [2, -43]], '#2f7a2c', 0.7);
    if (p.snow) b.rect(-17, -50, 34, 4, 2, '#ffffff');
    return b.done();
  }

  /* ---------- nyttedyrene ---------- */
  function sPindsvin(p) {
    var b = new B('pindsvin' + stab(p)), r = rng('pindsvin');
    b.shadow(0, 0, 13, 3.2, 0.3);
    b.ell(-1, -7, 12, 7.5, b.rad([[0, '#8a6a4e'], [1, '#4a3424']]), { s: '#2a1c12', w: 0.8 });
    for (var i = 0; i < 26; i++) { var a = Math.PI * (0.95 + r() * 1.1), x = -1 + Math.cos(a) * 9 * r(), y = -7 + Math.sin(a) * 5.5 * r(); b.line([[x, y], [x + Math.cos(a) * 5, y + Math.sin(a) * 4 - 1]], r() < 0.5 ? '#2e1e12' : '#c8b49a', 0.9); }
    b.path(b.P().M(8, -9).Q(15, -8, 17, -4).Q(14, -1, 8, -2).Z(), '#c8a880', { s: '#5a4030', w: 0.7 });
    b.circle(17, -4, 1.3, '#1e1612'); b.circle(11.5, -6.5, 1, '#1e1612');
    b.rect(-6, -2, 2.4, 2.4, 1, '#3a2a1c'); b.rect(4, -2, 2.4, 2.4, 1, '#3a2a1c');
    return b.done({ flip: !!p.flip });
  }
  function sFroe(p) {
    var b = new B('froe' + stab(p)), col = p.tudse ? '#a08a5a' : '#6ab04a';
    b.shadow(0, 0, 8, 2.2, 0.3);
    b.ell(0, -5, 7, 4.6, b.rad([[0, shade(col, 0.3)], [1, shade(col, -0.2)]]), { s: shade(col, -0.5), w: 0.7 });
    b.ell(-6, -1.5, 3.5, 1.6, shade(col, -0.1), { s: shade(col, -0.5), w: 0.5 }); b.ell(6, -1.5, 3.5, 1.6, shade(col, -0.1), { s: shade(col, -0.5), w: 0.5 });
    b.circle(-3, -9.5, 2.4, shade(col, 0.1), { s: shade(col, -0.5), w: 0.5 }); b.circle(3, -9.5, 2.4, shade(col, 0.1), { s: shade(col, -0.5), w: 0.5 });
    b.circle(-3, -9.8, 1.1, '#1e1612'); b.circle(3, -9.8, 1.1, '#1e1612');
    b.path(b.P().M(-3, -5).Q(0, -3.5, 3, -5), 'none', { s: shade(col, -0.55), w: 0.6 });
    if (p.tudse) for (var i = 0; i < 6; i++) b.circle(-4 + i * 1.6, -5.5 + (i % 2) * 1.5, 0.7, '#6a5a3a');
    return b.done({ flip: !!p.flip });
  }
  function sFirben(p) {
    var b = new B('firben' + stab(p));
    b.shadow(0, 0, 10, 2, 0.25);
    b.path(b.P().M(-16, -1).Q(-8, -4, -2, -3).Q(4, -5, 9, -3.5).Q(13, -3, 12, -1.5).Q(6, -0.5, 0, -1).Q(-8, 0, -16, -1).Z(), b.lin(['#9a8a4a', '#6a6a2a']), { s: '#3a3a1a', w: 0.6 });
    [[-4, -1], [4, -1.5]].forEach(function (q) { b.line([[q[0], q[1]], [q[0] - 2, q[1] + 2.2], [q[0] - 3.5, q[1] + 2.2]], '#4a4a20', 0.8); b.line([[q[0], q[1] - 1], [q[0] + 1.5, q[1] - 3.2]], '#4a4a20', 0.8); });
    b.circle(10, -3, 0.7, '#1e1612');
    b.line([[-6, -2.4], [6, -3.2]], '#c8b860', 0.6, { op: 0.7 });
    return b.done({ flip: !!p.flip });
  }
  function sFugl(p) {
    var b = new B('fugl' + stab(p)), col = p.col || '#c8743a';
    if (!p.flyv) b.shadow(0, 0, 6, 1.6, 0.25);
    b.push({ y: p.flyv ? 0 : -2 });
    b.ell(0, -6, 6, 4.6, b.rad([[0, shade(col, 0.3)], [1, shade(col, -0.15)]]), { s: shade(col, -0.5), w: 0.6 });
    b.ell(1, -4.5, 3.6, 2.6, '#f4e2c8');
    b.circle(5, -10, 3.4, shade(col, -0.05), { s: shade(col, -0.5), w: 0.6 });
    b.circle(6.2, -10.6, 0.8, '#1e1612');
    b.poly([[8.2, -10], [11.2, -9.2], [8.2, -8.6]], '#e8a830');
    b.path(b.P().M(-5, -6).L(-11, -9).L(-10, -5).Z(), shade(col, -0.25));
    if (p.flyv) { b.path(b.P().M(-1, -8).Q(-4, -17, 3, -19).Q(2, -12, 2, -8).Z(), shade(col, 0.1), { s: shade(col, -0.5), w: 0.5 }); }
    else { b.path(b.P().M(-3, -7).Q(1, -9, 3, -5).Q(-1, -4, -3, -7).Z(), shade(col, -0.2)); b.line([[0, -1.6], [0, 0.4]], '#8a5a30', 0.7); b.line([[2, -1.6], [2.4, 0.4]], '#8a5a30', 0.7); }
    b.pop();
    return b.done({ flip: !!p.flip });
  }

  var ITEMS = { halm: iHalm, kvas: iKvas, sten: iSten, trae: iTrae, fisk: iFisk };
  var SPR = { markSten: sMarkSten, stamme: sStamme, stendige: sStendige, kvasbunke: sKvasbunke, vandhul: sVandhul, siv: sSiv, engbund: sEngbund,
    natur_skilt: sSkilt, pindsvin: sPindsvin, froe: sFroe, firben: sFirben, fugl: sFugl };
  var cache = {};
  A.sprite = function (name, params) {
    var fn = name === 'item' && params && ITEMS[params.kind] ? ITEMS[params.kind] : SPR[name];
    if (!fn) return prev(name, params);
    var key = name + stab(params || {});
    return cache[key] || (cache[key] = fn(Object.assign({}, params || {})));
  };
  var clear0 = A.clearCache;
  A.clearCache = function () { cache = {}; if (clear0) clear0(); };
  A.names = (A.names || []).concat(Object.keys(SPR));
  A.NATUR = 1;
  void mix;
})();
