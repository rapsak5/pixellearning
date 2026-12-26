/* Kløvergården V3.01 del A: tegninger i kode til de nye afgrøder, træer og varer (Kaspers ønske 14/12).
 * Lægges efter billedbog.js og bruger art.js' tegnebygger (KG.ART._lib): bløde, malede former med farveovergange.
 * De får ikke billedbogens sorte streg, så de passer bedre ved siden af de malede billeder fra Gemini.
 *
 *   crop  {crop, stage 0 til 3, sick, sort, seed}  porre, asparges, artiskok, agurk, squash, græskar, salat, selleri
 *   tree  {kind, fruit, blossom, snow, seed, flip}  paere, paere2 (Clara Frijs, Conference), kirsebaer, kirsebaer2 (Stevnsbær, Stella)
 *   item  {kind}  de nye varer og deres sorter (fx salat, roedsalat, asparges_hvid, hokkaido)
 *   icon  {kind: 'kalender'}  den lille kalender ved den rigtige tid
 *
 * Når Gemini har malet billederne (se slutrapporten for V3.01 del A), lægges de i dybde.js som de gamle.
 */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var KG = root.KG = root.KG || {};
  var A = KG.ART;
  if (!A || !A.sprite || !A._lib) return;
  var L = A._lib, B = L.B, rng = L.rng, shade = L.shade, mix = L.mix, stab = L.stab, canopy = L.canopy, snowCap = L.snowCap;
  var D2R = Math.PI / 180;
  var orig = A.sprite;

  /* ---------- små byggesten ---------- */
  function leaf(b, x, y, len, wid, ang, fill, o) {
    var c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
    function T(u, v) { return [x + u * c - v * s, y + u * s + v * c]; }
    var p0 = T(0, 0), p1 = T(len * 0.4, -wid), p2 = T(len, 0), p3 = T(len * 0.4, wid);
    b.path(b.P().M(p0[0], p0[1]).Q(p1[0], p1[1], p2[0], p2[1]).Q(p3[0], p3[1], p0[0], p0[1]).Z(), fill, o);
  }
  /* et stort, rundt blad med fem runde lapper (squash, græskar, agurk), set lidt fra oven */
  function bigLeaf(b, x, y, R, ang, col, o) {
    o = o || {};
    var fl = o.flat || 0.62, g = b.rad([[0, shade(col, 0.32)], [0.7, col], [1, shade(col, -0.25)]], 0.42, 0.38, 0.75), ol = { s: shade(col, -0.38), w: 0.45 };
    for (var i = 0; i < 5; i++) {
      var a = (ang - 90 + (i - 2) * 46) * D2R, rr = R * (i === 2 ? 0.62 : i % 2 ? 0.56 : 0.5);
      b.ell(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5 * fl, rr, rr * fl * 1.05, g, ol);
    }
    b.ell(x, y, R * 0.55, R * 0.55 * fl, g);
    for (var j = 0; j < 5; j++) { var q = (ang - 90 + (j - 2) * 46) * D2R; b.line([[x, y], [x + Math.cos(q) * R * 0.85, y + Math.sin(q) * R * 0.85 * fl]], shade(col, 0.42), 0.45, { op: 0.75 }); }
    if (o.spots) for (var k = 0; k < 4; k++) b.circle(x + (k - 1.5) * R * 0.3, y - R * 0.12 * fl + (k % 2) * R * 0.15 * fl, R * 0.08, '#e8f0dc', { op: 0.55 });
  }
  function flower5(b, x, y, r, col, mid) {
    for (var j = 0; j < 5; j++) { var a = (j * 72 - 90) * D2R; b.ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.55, r * 0.4, col, { rot: j * 72, s: shade(col, -0.3), w: 0.3 }); }
    b.circle(x, y, r * 0.32, mid || '#f0a020');
  }
  function sickDots(b, r, n, cx, cy, w, h) { for (var i = 0; i < n; i++) b.circle(cx - w / 2 + r() * w, cy - h / 2 + r() * h, 0.9 + r(), '#5a4a22', { op: 0.6 }); }
  var SYG = '#a8a65a', SYGD = '#80783e', SKALA = 1.4;

  /* ---------- afgrøderne på marken (én celle, roden i 0,0) ---------- */
  function seeds(b, r, col) {
    b.ell(0, 0.5, 10, 4.5, '#5a3420', { op: 0.85 });
    b.ell(-0.5, -0.3, 8, 3.4, '#7e4c2c');
    for (var i = 0; i < 3; i++) b.ell(-4 + i * 4 + (r() - 0.5) * 1.5, -0.6 + (r() - 0.5), 1.3, 0.9, col || '#f0d79a');
  }
  function sprout(b, col, colD, k) {
    k = k || 1;
    b.ell(0, 0.4, 5 * k, 2 * k, '#5a3420', { op: 0.6 });
    var h = 7 * k;
    b.line([[0, 0], [0, -h]], colD, 1.3 * k);
    leaf(b, 0, -h, 6.5 * k, 2.8 * k, -150, b.lin([shade(col, 0.2), colD]));
    leaf(b, 0, -h, 6.5 * k, 2.8 * k, -30, b.lin([shade(col, 0.3), col]));
  }

  function salat(b, st, sick, sort, r) {
    var rod = sort === 'roedsalat', R = st === 3 ? 11 : 7.5;
    var ytter = sick ? SYG : rod ? '#a83a4e' : '#6cbf44', inder = sick ? SYGD : rod ? '#c85a66' : '#9ad85a', hjerte = sick ? '#c8c890' : rod ? '#e8f0b0' : '#dcf7a8';
    b.shadow(1, 0.5, R + 2, R * 0.42, 0.25);
    var n = 9, i, a;
    for (i = 0; i < n; i++) {   // ydre blade, lidt krusede
      a = (i / n) * 360 + r() * 10;
      var x = Math.cos(a * D2R) * R * 0.55, y = -R * 0.3 + Math.sin(a * D2R) * R * 0.3;
      b.ell(x, y, R * 0.55, R * 0.38, b.rad([[0, shade(ytter, 0.25)], [0.75, ytter], [1, shade(ytter, -0.3)]], 0.4, 0.35, 0.7), { rot: a, s: shade(ytter, -0.4), w: 0.4 });
      if (rod && !sick) b.ell(x * 0.7, y * 0.7 - R * 0.05, R * 0.2, R * 0.12, '#7cbf4a', { op: 0.8, rot: a });
    }
    for (i = 0; i < 6; i++) { a = (i / 6) * 360 + 30; b.ell(Math.cos(a * D2R) * R * 0.28, -R * 0.42 + Math.sin(a * D2R) * R * 0.16, R * 0.36, R * 0.28, inder, { rot: a, s: shade(inder, -0.35), w: 0.35 }); }
    if (st === 3) b.circle(0, -R * 0.48, R * 0.32, b.rad([[0, '#ffffff'], [0.5, hjerte], [1, inder]], 0.4, 0.35, 0.7));
    if (sick) sickDots(b, r, 5, 0, -R * 0.4, R * 1.6, R * 0.6);
  }
  function porre(b, st, sick, sort, r) {
    var vinter = sort === 'vinterporre', col = sick ? SYG : vinter ? '#4f8a7c' : '#62ac46', colD = sick ? SYGD : vinter ? '#2f6a5a' : '#3a8030';
    var big = st === 3, H = big ? 25 : 17;
    b.shadow(1, 0.5, 11, 4, 0.25);
    [-5, 5].forEach(function (x0, j) {
      var x = x0 + (r() - 0.5) * 1.5, sw = big ? 2.6 : 1.8, shaft = big ? 10 : 6;
      b.path(b.P().M(x - sw, 0).L(x - sw * 0.9, -shaft).L(x + sw * 0.9, -shaft).L(x + sw, 0).Z(), b.lin(['#fdfbf0', '#e8e6c8', '#cfd8a8'], 0, 0, 1, 0), { s: '#a8a880', w: 0.4 });
      [-26, -8, 12, 30].forEach(function (ang, i) {
        var h = H * (0.75 + (i % 2) * 0.25), ex = x + Math.sin(ang * D2R) * h * 0.55, ey = -shaft - Math.cos(ang * D2R) * h;
        var g = b.lin([[0, shade(col, 0.25)], [1, colD]], 0, 0, 1, 0);
        b.path(b.P().M(x - 1.2, -shaft + 1).Q(x + (ex - x) * 0.3 - 1.5, (ey - shaft) * 0.55, ex, ey).Q(x + (ex - x) * 0.3 + 1.8, (ey - shaft) * 0.5, x + 1.2, -shaft + 1).Z(), g, { s: shade(colD, -0.2), w: 0.35 });
      });
    });
    if (sick) sickDots(b, r, 4, 0, -H * 0.6, 18, H * 0.6);
  }
  function agurk(b, st, sick, sort, r) {
    var col = sick ? SYG : '#4f9e3a', colD = sick ? SYGD : '#2e6c26', sylte = sort === 'sylteagurk';
    b.shadow(1, 0.5, 12, 4.5, 0.25);
    b.line([[0, 1], [0, -28]], '#a8783e', 1.6);                 // pind med snor
    b.line([[0, -28], [-3, -29]], '#d8c8a0', 0.5);
    b.path(b.P().M(0, 0).Q(-4, -8, 1, -14).Q(5, -20, -1, -26), 'none', { s: colD, w: 1.2 });
    var blade = [[-6, -6, -160], [6, -10, -20], [-6, -15, -170], [6, -19, -10], [-4, -24, -150]];
    blade.forEach(function (q, i) { if (st === 2 && i > 3) return; bigLeaf(b, q[0], q[1], 5.2, q[2], col, { flat: 0.8 }); });
    if (st >= 2 && !sick) [[4, -13], [-4, -21]].forEach(function (q) { flower5(b, q[0], q[1], 2.2, '#ffd23a', '#e09a10'); });
    if (st === 3 && !sick) [[-3, -8], [3, -16], [-2, -19]].forEach(function (q, i) {
      var l = sylte ? 3.4 : 6.5, w = sylte ? 1.6 : 1.4;
      b.path(b.P().M(q[0] - w, q[1] - l / 2).Q(q[0] - w * 1.3, q[1] + l / 2, q[0], q[1] + l / 2 + 0.8).Q(q[0] + w * 1.3, q[1] + l / 2, q[0] + w, q[1] - l / 2).Q(q[0], q[1] - l / 2 - 0.8, q[0] - w, q[1] - l / 2).Z(),
        b.lin(['#5aa83c', '#2a6a22'], 0, 0, 1, 0), { s: '#1e4a18', w: 0.4 });
      b.line([[q[0] - w * 0.3, q[1] - l * 0.35], [q[0] - w * 0.3, q[1] + l * 0.3]], '#a8d880', 0.45, { op: 0.8 });
      if (sylte) for (var k = 0; k < 3; k++) b.circle(q[0] + (k % 2 ? 0.6 : -0.6), q[1] - 1 + k * 1.2, 0.25, '#e8f0c8');
    });
    if (sick) sickDots(b, r, 5, 0, -16, 14, 20);
  }
  function squash(b, st, sick, sort, r) {
    var col = sick ? SYG : '#4a9a38', big = st === 3, gul = sort === 'gulsquash';
    b.shadow(1, 0.5, big ? 14 : 10, big ? 5 : 3.8, 0.25);
    var R = big ? 7.5 : 5.8;
    [[-6, -7, 200], [6, -8, -20], [0, -12, -90], [-4, -14, 230], [5, -15, 300]].forEach(function (q, i) {
      if (!big && i > 3) return;
      b.line([[0, -2], [q[0] * 0.8, q[1] + 2]], shade(col, -0.2), 1);
      bigLeaf(b, q[0], q[1], R * (0.85 + r() * 0.2), q[2], col, { spots: true });
    });
    if (st >= 2 && !sick) flower5(b, 1, -9, big ? 3 : 3.4, '#ffc414', '#e07a08');
    if (big && !sick) [[-7, 1.5, -14], [7.5, 2.5, 16]].forEach(function (q) {   // frugterne ligger foran ved foden
      b.push({ x: q[0], y: q[1], rot: q[2] });
      b.path(b.P().M(-6, -1.8).Q(-6.5, 2, 0, 2.2).Q(6, 2.4, 6.6, 0).Q(6.4, -2.6, 0, -2.6).Q(-5.6, -2.8, -6, -1.8).Z(),
        b.lin(gul ? ['#ffe36a', '#e0a80c'] : ['#4a8a3a', '#1e4a1c']), { s: gul ? '#a87808' : '#123012', w: 0.45 });
      b.line([[-4, -1.4], [4, -1.6]], gul ? '#fff6b0' : '#8acb6a', 0.5, { op: 0.7 });
      b.rect(-7.4, -1.1, 1.6, 1.6, 0.4, '#7a8a3a');
      b.pop();
    });
    if (sick) sickDots(b, r, 5, 0, -10, 20, 10);
  }
  function selleri(b, st, sick, sort, r) {
    var blad = sort === 'bladselleri', col = sick ? SYG : '#58a840', colD = sick ? SYGD : '#3a7a2c', big = st === 3;
    b.shadow(1, 0.5, 11, 4, 0.25);
    if (!blad && st >= 2) {   // knolden i jordoverfladen
      var kr = big ? 6.5 : 4.2;
      b.ell(0, -kr * 0.45, kr, kr * 0.75, b.rad([[0, '#f6ecd0'], [0.6, '#d8c49a'], [1, '#a8905e']], 0.4, 0.35, 0.75), { s: '#7a6440', w: 0.5 });
      b.path(b.P().M(-kr * 0.6, -kr * 0.1).Q(0, kr * 0.25, kr * 0.6, -kr * 0.15), 'none', { s: '#9a8458', w: 0.5 });
      for (var k = 0; k < 3; k++) b.line([[-2 + k * 2, 0.2], [-3 + k * 3, 2]], '#8a7450', 0.4);
    }
    var n = blad ? 7 : 6, H = (big ? 20 : 14) * (blad ? 1.15 : 1);
    for (var i = 0; i < n; i++) {
      var ang = -36 + i * (72 / (n - 1)) + (r() - 0.5) * 6, x0 = blad ? (i - (n - 1) / 2) * 0.8 : (i - (n - 1) / 2) * 1.2, y0 = blad ? 0 : -(big ? 5 : 3);
      var ex = x0 + Math.sin(ang * D2R) * H * 0.7, ey = y0 - Math.cos(ang * D2R) * H;
      b.line([[x0, y0], [(x0 + ex) / 2, (y0 + ey) / 2 - 0.5], [ex, ey]], blad ? (sick ? SYG : '#9ad46a') : colD, blad ? 2.2 : 0.9);
      if (blad) b.line([[x0 - 0.4, y0 - 1], [(x0 + ex) / 2 - 0.4, (y0 + ey) / 2 - 1]], '#d8f0b0', 0.5, { op: 0.8 });
      for (var j = 0; j < 3; j++) leaf(b, ex, ey, 3.6, 1.8, -90 + ang + (j - 1) * 50, b.lin([shade(col, 0.25), colD]));
    }
    if (sick) sickDots(b, r, 5, 0, -12, 18, 12);
  }
  function asparges(b, st, sick, sort, r) {
    var hvid = sort === 'hvidasparges', big = st === 3;
    if (hvid) {   // en vold af jord over rækken. Spidserne titter frem
      b.shadow(1, 0.5, 13, 4.5, 0.2);
      b.path(b.P().M(-13, 1).Q(-8, -6, 0, -6.5).Q(8, -6, 13, 1).Q(0, 3, -13, 1).Z(), b.lin(['#946039', '#6a4026']), { s: '#4a2c18', w: 0.4 });
      for (var k = 0; k < 6; k++) b.circle(-8 + k * 3.2, -3 + (k % 2) * 1.5, 0.6, '#b07a4a', { op: 0.7 });
      if (st >= 2) [[-6, -5], [-1, -6.2], [4.5, -5.4], [8, -3.6]].forEach(function (q, i) {
        if (!big && i % 2) return;
        var h = big ? 4.5 : 2.6;
        b.path(b.P().M(q[0] - 1.1, q[1] + 1).L(q[0] - 1, q[1] - h).Q(q[0], q[1] - h - 1.8, q[0] + 1, q[1] - h).L(q[0] + 1.1, q[1] + 1).Z(), b.lin(['#fffdf2', '#efe4c0'], 0, 0, 1, 0), { s: '#b8a878', w: 0.4 });
      });
      if (sick) sickDots(b, r, 3, 0, -5, 16, 4);
      return;
    }
    b.shadow(1, 0.5, 10, 3.8, 0.22);
    b.ell(0, 0.3, 9, 3, '#5a3420', { op: 0.5 });
    var spyd = big ? [[-6, 15], [-2.5, 18], [1.5, 13], [5, 16.5], [8, 11], [-8.5, 10]] : [[-4, 8], [0.5, 10.5], [4.5, 7]];
    spyd.forEach(function (q) {
      var x = q[0], h = q[1], c1 = sick ? SYG : '#7cc24a', c2 = sick ? SYGD : '#3f8a2c';
      b.path(b.P().M(x - 1.2, 0).L(x - 1, -h).Q(x, -h - 2.4, x + 1, -h).L(x + 1.2, 0).Z(), b.lin([c1, c2], 0, 0, 1, 0), { s: shade(c2, -0.3), w: 0.35 });
      b.path(b.P().M(x - 1, -h + 0.3).Q(x, -h - 2.4, x + 1, -h + 0.3).Q(x, -h + 1.2, x - 1, -h + 0.3).Z(), sick ? SYGD : '#8a5a9a');   // lilla spids
      for (var j = 1; j < 4; j++) leaf(b, x, -h * j / 4.4, 1.6, 0.6, j % 2 ? -60 : -120, sick ? SYGD : '#5aa838', { op: 0.9 });
    });
  }
  function artiskok(b, st, sick, sort, r) {
    var violet = sort === 'violetartiskok', col = sick ? SYG : '#8eae86', colD = sick ? SYGD : '#5a7a58', big = st === 3;
    var K = 1.45;   // stor plante, få pr. mark
    b.shadow(1, 0.5, 20, 7, 0.28);
    for (var i = 0; i < 8; i++) {   // store, takkede, sølvgrønne blade
      var a = -180 + i * 25 + (r() - 0.5) * 8, len = (big ? 15 : 12) * K * (0.85 + r() * 0.25);
      var g = b.lin([shade(col, 0.25), colD]);
      leaf(b, 0, -2, len, 3.4 * K, a, g, { s: shade(colD, -0.3), w: 0.4 });
      for (var t = 1; t < 4; t++) { var u = len * t / 4.2, c = Math.cos(a * D2R), s = Math.sin(a * D2R); leaf(b, u * c, -2 + u * s, 3.2 * K, 1.1 * K, a + (t % 2 ? 50 : -50), g); }
    }
    if (st >= 2) {
      var knopper = big ? [[0, -26, 1], [-7, -20, 0.75], [7, -22, 0.8]] : [[0, -20, 0.6]];
      knopper.forEach(function (q) {
        b.line([[q[0] * 0.3, -3], [q[0], q[1] + 3 * q[2]]], colD, 1.6);
        var R = 4.4 * q[2] * K * (big ? 1 : 0.85), kc = sick ? SYG : violet ? '#8a5a8e' : '#7aa060', kd = sick ? SYGD : violet ? '#5a3462' : '#4a7040';
        b.ell(q[0], q[1], R, R * 1.1, b.rad([[0, shade(kc, 0.3)], [0.7, kc], [1, kd]], 0.4, 0.35, 0.75), { s: shade(kd, -0.3), w: 0.4 });
        for (var rr = 0; rr < 3; rr++) for (var sk = 0; sk < 4; sk++) {   // skæl i lag
          var yy = q[1] + R * 0.55 - rr * R * 0.5, xx = q[0] + (sk - 1.5) * R * 0.48 * (1 - rr * 0.18);
          b.path(b.P().M(xx - R * 0.26, yy).Q(xx, yy - R * 0.55, xx + R * 0.26, yy).Z(), shade(kc, 0.1 - rr * 0.06), { s: kd, w: 0.3 });
        }
      });
    }
    if (sick) sickDots(b, r, 6, 0, -12, 28, 14);
  }
  function graeskar(b, st, sick, sort, r) {
    var col = sick ? SYG : '#4f9a3a', big = st === 3, hok = sort === 'hokkaido', K = 1.35;
    b.shadow(1, 0.5, 20, 7, 0.26);
    b.path(b.P().M(-16, -2).Q(-6, -6, 2, -3).Q(10, 0, 17, -4), 'none', { s: shade(col, -0.25), w: 1.2 });   // rankerne
    [[-13, -4, 190], [-4, -8, 250], [7, -7, 300], [14, -3, -10], [0, -2, 90]].forEach(function (q, i) {
      if (!big && i === 4) return;
      bigLeaf(b, q[0], q[1], 6.2 * K * (0.85 + r() * 0.2), q[2], col);
    });
    if (st === 2 && !sick) { flower5(b, -6, -10, 3.4, '#ffb414', '#e06a08'); b.circle(8, -4, 2.6, b.rad([[0, '#bfe08a'], [1, '#6a9a3a']])); }
    if (big && !sick) {
      var R = hok ? 6.5 : 9, c0 = hok ? '#f07a28' : '#ff9a26', c1 = hok ? '#b8401a' : '#d06010';
      var px = 2, py = -R * 0.72;
      b.ell(px, py, R * 1.15, R * 0.85, b.rad([[0, shade(c0, 0.35)], [0.65, c0], [1, c1]], 0.38, 0.32, 0.8), { s: shade(c1, -0.4), w: 0.6 });
      for (var k = -2; k <= 2; k++) b.path(b.P().M(px + k * R * 0.32, py - R * 0.8).Q(px + k * R * 0.5, py, px + k * R * 0.32, py + R * 0.8), 'none', { s: c1, w: 0.6, op: 0.7 });
      b.ell(px - R * 0.4, py - R * 0.35, R * 0.28, R * 0.18, '#ffffff', { op: 0.35, rot: -20 });
      b.path(b.P().M(px - 0.8, py - R * 0.8).L(px - 1, py - R * 0.8 - 3).Q(px + 1.5, py - R * 0.8 - 4.5, px + 2.2, py - R * 0.8 - 2.6).L(px + 0.9, py - R * 0.78).Z(), '#6a7a2a', { s: '#3a4a1a', w: 0.4 });
    }
    if (sick) sickDots(b, r, 6, 0, -6, 28, 10);
  }
  var CROP = { salat: salat, porre: porre, agurk: agurk, squash: squash, selleri: selleri, asparges: asparges, artiskok: artiskok, graeskar: graeskar };
  var SPIRE = { salat: '#8ad04e', porre: '#6ab04a', agurk: '#5aa83c', squash: '#5aa83c', selleri: '#5aa83c', asparges: '#6ab83e', artiskok: '#8eae86', graeskar: '#5aa83c' };
  function sCrop(p) {
    var crop = p.crop, st = Math.max(0, Math.min(3, p.stage | 0)), b = new B('ny_crop' + stab(p)), r = rng('nyc' + crop + (p.seed || 0) + (p.sort || ''));
    if (st === 0) { seeds(b, r, crop === 'asparges' ? '#c8a878' : '#f0d79a'); return b.done(); }
    b.push({ s: SKALA });   // de malede afgrøder fra Gemini er større end de gamle kodetegninger
    if (st === 1) {
      b.shadow(1, 0.5, 9, 3.5, 0.22);
      if (crop === 'porre') { b.ell(0, 0.4, 5, 2, '#5a3420', { op: 0.6 }); [-2, 0, 2].forEach(function (x) { b.path(b.P().M(x, 0).Q(x + 0.5, -5, x + x * 1.2, -9), 'none', { s: p.sick ? SYG : '#6ab04a', w: 1.2 }); }); }
      else if (crop === 'asparges') asparges(b, 2, !!p.sick, p.sort, r);
      else sprout(b, p.sick ? SYG : SPIRE[crop], p.sick ? SYGD : shade(SPIRE[crop], -0.3), crop === 'artiskok' || crop === 'graeskar' ? 1.4 : 1);
      b.pop(); return b.done();
    }
    CROP[crop](b, st, !!p.sick, p.sort, r);
    b.pop(); return b.done();
  }

  /* ---------- pæretræer og kirsebærtræer (som æbletræerne i art.js) ---------- */
  function trunk(b, h, w, col) {
    var g = b.lin([shade(col, 0.15), col, shade(col, -0.35)], 0, 0, 1, 0);
    b.path(b.P().M(-w * 1.4, 0).Q(-w * 0.8, -h * 0.15, -w * 0.75, -h * 0.5).L(-w * 0.55, -h).L(w * 0.55, -h).L(w * 0.75, -h * 0.5)
      .Q(w * 0.8, -h * 0.15, w * 1.4, 0).Q(0, 2, -w * 1.4, 0).Z(), g);
    b.path(b.P().M(-w * 0.2, -h * 0.15).Q(-w * 0.35, -h * 0.5, -w * 0.15, -h * 0.85), 'none', { s: shade(col, -0.4), w: 0.8, op: 0.5 });
  }
  function pear(b, x, y, s, c0, c1, russet) {
    var g = b.rad([[0, shade(c0, 0.4)], [0.6, c0], [1, c1]], 0.35, 0.3, 0.8);
    b.path(b.P().M(x, y - 4.2 * s).C(x - 1.6 * s, y - 4.2 * s, x - 1.5 * s, y - 1.6 * s, x - 2.6 * s, y + 0.2 * s).C(x - 3.6 * s, y + 2.4 * s, x - 2.4 * s, y + 3.6 * s, x, y + 3.6 * s)
      .C(x + 2.4 * s, y + 3.6 * s, x + 3.6 * s, y + 2.4 * s, x + 2.6 * s, y + 0.2 * s).C(x + 1.5 * s, y - 1.6 * s, x + 1.6 * s, y - 4.2 * s, x, y - 4.2 * s).Z(), g, { s: shade(c1, -0.35), w: 0.35 * s });
    if (russet) { b.circle(x + 0.8 * s, y + 1.4 * s, 0.9 * s, '#a8783a', { op: 0.45 }); b.circle(x - 1.2 * s, y + 2.2 * s, 0.6 * s, '#a8783a', { op: 0.4 }); }
    b.ell(x - 1.1 * s, y + 0.4 * s, 0.6 * s, 1 * s, '#ffffff', { op: 0.45 });
    b.line([[x, y - 4.1 * s], [x + 0.5 * s, y - 5.6 * s]], '#6a4020', 0.45 * s);
  }
  function cherryPair(b, x, y, s, c0, c1) {
    var g = b.rad([[0, shade(c0, 0.45)], [0.55, c0], [1, c1]], 0.35, 0.3, 0.75);
    b.path(b.P().M(x - 1.6 * s, y).Q(x - 1 * s, y - 3 * s, x + 0.2 * s, y - 4.2 * s).Q(x + 0.6 * s, y - 2.8 * s, x + 1.6 * s, y + 0.3 * s), 'none', { s: '#5a7a2a', w: 0.35 * s });
    b.circle(x - 1.6 * s, y + 1.1 * s, 1.35 * s, g, { s: shade(c1, -0.4), w: 0.25 * s }); b.circle(x - 2 * s, y + 0.6 * s, 0.38 * s, '#fff', { op: 0.7 });
    b.circle(x + 1.6 * s, y + 1.4 * s, 1.35 * s, g, { s: shade(c1, -0.4), w: 0.25 * s }); b.circle(x + 1.2 * s, y + 0.9 * s, 0.38 * s, '#fff', { op: 0.7 });
  }
  var TCFG = {
    paere:      { h: 18, w: 4.6, R: 26, cy: -46, sy: 1.15, sx: 0.98, cols: ['#4a8a30', '#76b044', '#b4d86a'], frugt: ['#e6ec50', '#90a018'], blomst: ['#ffffff', '#fbf6f0'], russet: false },
    paere2:     { h: 18, w: 4.6, R: 25, cy: -46, sy: 1.2, sx: 0.94, cols: ['#4f8e34', '#7ab44a', '#b8da70'], frugt: ['#b8c04a', '#7a7a2a'], blomst: ['#ffffff', '#fbf6f0'], russet: true },
    kirsebaer:  { h: 16, w: 4.8, R: 28, cy: -40, sy: 0.88, sx: 1.12, cols: ['#3f8030', '#68a840', '#a6d466'], frugt: ['#a81028', '#5a0614'], blomst: ['#ffffff', '#fff0f4'] },
    kirsebaer2: { h: 16, w: 4.8, R: 28, cy: -40, sy: 0.9, sx: 1.1, cols: ['#44862f', '#6eae44', '#acd86c'], frugt: ['#e0283a', '#8a0c1c'], blomst: ['#ffffff', '#ffe4ee'] },
    /* V3.18: figentræet. Lav og bred krone med store, mørke blade. Figner har ingen synlige blomster: de små, grønne figner kommer i stedet */
    figen:      { h: 12, w: 5.2, R: 27, cy: -34, sy: 0.82, sx: 1.2, cols: ['#2f6e2e', '#4f9438', '#8cc458'], frugt: ['#8a4a8a', '#3e1a44'], blomst: ['#9ccf5a', '#7ab040'], figen: true }
  };
  function sTree(p) {
    var cfg = TCFG[p.kind], b = new B('nytrae' + stab(p)), r = rng('nytrae' + (p.seed || 0) + p.kind), snow = !!p.snow, i;
    b.push({ s: 0.86 });   // samme målestok som de malede æbletræer (dybde.js: trae_aeble f 0.86)
    var cols = snow ? cfg.cols.map(function (c) { return mix(c, '#3d6a5a', 0.35); }) : cfg.cols;
    b.shadow(6, 1, cfg.R * 0.95, cfg.R * 0.32, 0.32, snow ? '#3a5a8a' : undefined);
    trunk(b, cfg.h + 10, cfg.w, p.kind.indexOf('kirsebaer') === 0 ? '#6a3a2a' : '#7a4a2a');
    /* grenene går op i kronen, som på de malede æbletræer */
    var tc = p.kind.indexOf('kirsebaer') === 0 ? '#6a3a2a' : '#7a4a2a';
    [[-1, -14, -10], [1, 12, -11], [0, -2, -15]].forEach(function (g) { b.path(b.P().M(g[0] * cfg.w * 0.3, -cfg.h - 6).Q(g[1] * 0.4, -cfg.h - 6 + g[2] * 0.6, g[1], -cfg.h - 6 + g[2]), 'none', { s: tc, w: cfg.w * 0.55 }); });
    if (p.kind.indexOf('kirsebaer') === 0) for (i = 0; i < 3; i++) b.line([[-cfg.w * 0.4, -cfg.h * (0.55 + i * 0.12)], [cfg.w * 0.4, -cfg.h * (0.55 + i * 0.12)]], '#a8786a', 0.5, { op: 0.6 });   // kirsebærbarkens striber
    /* en mørk, blød kant om kronen (i stedet for billedbogens sorte streg), så kronen og den malede lys og skygge */
    var mork = shade(cols[0], -0.45);
    canopy(b, 0, cfg.cy + 0.8, cfg.R * 1.05, [mork, mork, mork], rng('nytrae' + (p.seed || 0) + p.kind), { sy: cfg.sy, sx: cfg.sx });
    var tops = canopy(b, 0, cfg.cy, cfg.R, cols, r, { sy: cfg.sy, sx: cfg.sx });
    for (i = 0; i < 46; i++) {   // malede bladklatter
      var la = r() * Math.PI * 2, ld = Math.sqrt(r()) * cfg.R * 0.82, lx = Math.cos(la) * ld * cfg.sx, ly = cfg.cy + Math.sin(la) * ld * 0.8 * cfg.sy;
      var lc = ly < cfg.cy && lx < 0 ? shade(cols[2], 0.15) : r() < 0.5 ? shade(cols[0], -0.1) : cols[1];
      b.ell(lx, ly, 2.2 + r() * 1.6, 1.4 + r(), lc, { op: 0.55, rot: r() * 180 });
    }
    if (snow) { tops.sort(function (a, c) { return a[1] - c[1]; }); tops.forEach(function (t) { snowCap(b, t[0], t[1], t[2]); }); b.pop(); return b.done({ flip: !!p.flip }); }
    if (p.blossom && cfg.figen) {
      for (i = 0; i < 9; i++) { var af = r() * Math.PI * 2, df = (0.3 + 0.6 * Math.sqrt(r())) * cfg.R * 0.8; pear(b, Math.cos(af) * df * cfg.sx, cfg.cy + Math.sin(af) * df * 0.75 * cfg.sy + 2, 0.85, cfg.blomst[0], cfg.blomst[1], false); }
    } else if (p.blossom) {
      var n = p.kind.indexOf('kirsebaer') === 0 ? 34 : 24;
      for (i = 0; i < n; i++) {
        var a = r() * Math.PI * 2, d = Math.sqrt(r()) * cfg.R * 0.85;
        var x = Math.cos(a) * d * cfg.sx, y = cfg.cy + Math.sin(a) * d * 0.8 * cfg.sy, c = cfg.blomst[i % 2], s = 1.5 + r() * 0.5;
        for (var j = 0; j < 5; j++) { var q = j * 72 * D2R + i; b.circle(x + Math.cos(q) * s, y + Math.sin(q) * s, s * 0.9, c); }
        b.circle(x, y, s * 0.5, p.kind.indexOf('paere') === 0 ? '#a8303a' : '#ffd84a');   // pærens blomster har røde støvknapper
      }
    } else if (p.fruit) {
      var m = p.kind.indexOf('kirsebaer') === 0 ? 11 : 8;
      for (i = 0; i < m; i++) {
        var a2 = r() * Math.PI * 2, d2 = (0.35 + 0.55 * Math.sqrt(r())) * cfg.R * 0.8;
        var fx = Math.cos(a2) * d2 * cfg.sx, fy = cfg.cy + Math.sin(a2) * d2 * 0.75 * cfg.sy + cfg.R * 0.08;
        if (p.kind.indexOf('kirsebaer') === 0) cherryPair(b, fx, fy, 1.55, cfg.frugt[0], cfg.frugt[1]);
        else pear(b, fx, fy, 1.35, cfg.frugt[0], cfg.frugt[1], cfg.russet);
      }
    }
    b.pop();
    return b.done({ flip: !!p.flip });
  }

  /* ---------- varer (64x64, anker i midten) ---------- */
  function iSalat(b, rod) {
    var ytter = rod ? '#b03a52' : '#6cbf44', inder = rod ? '#d0606a' : '#a8de66';
    for (var i = 0; i < 9; i++) { var a = i * 40; b.ell(Math.cos(a * D2R) * 12, 4 + Math.sin(a * D2R) * 8, 13, 9, b.rad([[0, shade(ytter, 0.3)], [0.75, ytter], [1, shade(ytter, -0.3)]], 0.4, 0.35, 0.7), { rot: a, s: shade(ytter, -0.45), w: 0.9 }); }
    if (rod) for (var k = 0; k < 6; k++) { var a3 = k * 60 + 20; b.ell(Math.cos(a3 * D2R) * 7, 4 + Math.sin(a3 * D2R) * 5, 4, 2.4, '#7cbf4a', { rot: a3, op: 0.85 }); }
    for (var j = 0; j < 6; j++) { var a2 = j * 60 + 30; b.ell(Math.cos(a2 * D2R) * 6, -2 + Math.sin(a2 * D2R) * 4, 9, 6.5, inder, { rot: a2, s: shade(inder, -0.4), w: 0.8 }); }
    b.circle(0, -4, 7.5, b.rad([[0, '#ffffff'], [0.5, rod ? '#f0f4c0' : '#e2f8b4'], [1, inder]], 0.4, 0.35, 0.7));
  }
  function iPorre(b, vinter) {
    var col = vinter ? '#4f8a7c' : '#62ac46', colD = vinter ? '#2f6a5a' : '#3a8030';
    b.push({ rot: -35 });
    b.path(b.P().M(-6.5, 26).Q(-7.5, 30, 0, 30).Q(7.5, 30, 6.5, 26).L(5.8, 0).L(-5.8, 0).Z(), b.lin(['#fdfbf0', '#e6e4c4', '#c8d0a0'], 0, 0, 1, 0), { s: '#9a9a78', w: 1 });
    [[-4, 30, -12], [0, 32, 0], [3, 28, 14]].forEach(function (q) { b.path(b.P().M(q[0] - 1, 26).L(q[0] + q[2] * 0.3, 31), 'none', { s: '#d8cfb0', w: 0.8 }); });
    [-14, -4, 8, 16].forEach(function (ang, i) {
      var h = 26 + (i % 2) * 6, ex = Math.sin(ang * D2R) * h, ey = -Math.cos(ang * D2R) * h;
      b.path(b.P().M(-3.4, 1).Q(ex * 0.3 - 3, ey * 0.55, ex, ey).Q(ex * 0.3 + 3.4, ey * 0.5, 3.4, 1).Z(), b.lin([shade(col, 0.25), colD], 0, 0, 1, 0), { s: shade(colD, -0.3), w: 0.8 });
    });
    b.pop();
  }
  function iAgurk(b, sylte) {
    var one = function (x, y, rot, l, w) {
      b.push({ x: x, y: y, rot: rot });
      b.path(b.P().M(-l, -w * 0.4).Q(-l - 2, w * 0.8, -l + 4, w).L(l - 4, w).Q(l + 2, w * 0.8, l, -w * 0.4).Q(l - 2, -w * 1.1, l - 5, -w).L(-l + 5, -w).Q(-l + 2, -w * 1.1, -l, -w * 0.4).Z(),
        b.lin(['#6ab84a', '#2e6e26', '#1e4a1a']), { s: '#143212', w: 1 });
      b.line([[-l + 5, -w * 0.45], [l - 5, -w * 0.45]], '#b8e08a', 1.4, { op: 0.8 });
      for (var k2 = 0; k2 < 8; k2++) b.circle(-l + 5 + k2 * (2 * l - 10) / 7, w * (k2 % 2 ? 0.15 : 0.5), 0.55, '#cfe8a8', { op: 0.8 });   // små knopper
      if (sylte) for (var k = 0; k < 6; k++) b.circle(-l + 4 + k * (2 * l - 8) / 5, (k % 2 ? 0.2 : 0.6) * w, 0.9, '#d8eab0');
      b.rect(-l - 2.4, -1.4, 3, 2.8, 0.8, '#8a9a3a');
      b.pop();
    };
    if (sylte) { one(-6, -6, -18, 12, 5.5); one(7, 7, -18, 12, 5.5); }
    else { one(-3, -5, -28, 22, 7.5); one(5, 8, -28, 20, 7); }
  }
  /* squash: tyk i den ene ende og med en stjerneformet stilk i den anden, så den ikke ligner en agurk.
     Den almindelige vare viser en grøn og en gul */
  function iSquash(b, gul, blandet) {
    [[-6, 7, -24, blandet ? false : gul], [7, -5, -24, blandet ? true : gul]].forEach(function (q) {
      var g = q[3];
      b.push({ x: q[0], y: q[1], rot: q[2] });
      b.path(b.P().M(-19, -4).Q(-21, 4, -13, 5.5).L(10, 8).Q(22, 8.5, 22, 0).Q(22, -8.5, 10, -8).L(-13, -5.5).Q(-19, -6, -19, -4).Z(),
        b.lin(g ? ['#ffef90', '#f2c418', '#c08a06'] : ['#6aa852', '#2f6a2a', '#17391a']), { s: g ? '#8a6206' : '#0e260e', w: 1 });
      b.line([[-12, -3], [13, -4.5]], g ? '#fff8c8' : '#9ad478', 1.5, { op: 0.75 });
      if (!g) for (var k = 0; k < 7; k++) b.circle(-10 + k * 3.6, 1 + (k % 2) * 2.4, 0.7, '#a8d890', { op: 0.75 });
      /* stjernen ved stilken */
      for (var j = 0; j < 5; j++) { var a = (j * 72) * D2R; b.ell(-19 + Math.cos(a) * 2.6, -0.5 + Math.sin(a) * 2.6, 2.6, 1.3, '#5a8a2a', { rot: j * 72, s: '#2a4a14', w: 0.5 }); }
      b.rect(-26, -2, 7, 3.4, 1.2, '#7a9a3a', { s: '#3a5a1a', w: 0.7 });
      b.pop();
    });
  }
  function iSelleri(b, blad) {
    if (!blad) {
      [-8, -3, 2, 7].forEach(function (x, i) { b.line([[x * 0.4, -6], [x * 1.4, -26 + (i % 2) * 4]], '#6ab048', 2.2); for (var j = 0; j < 3; j++) leaf(b, x * 1.4, -26 + (i % 2) * 4, 6, 2.8, -90 + (j - 1) * 50 + x * 2, '#4f9e3a'); });
      b.ell(0, 6, 17, 14, b.rad([[0, '#fbf2d8'], [0.6, '#dcc89c'], [1, '#a89060']], 0.4, 0.35, 0.75), { s: '#7a6440', w: 1.2 });
      b.path(b.P().M(-12, 4).Q(0, 10, 12, 3), 'none', { s: '#a08860', w: 1 });
      [[-8, 18], [-2, 20], [5, 19], [10, 16]].forEach(function (q) { b.line([[q[0], q[1] - 2], [q[0] + (q[0] > 0 ? 2 : -2), q[1] + 4]], '#8a7450', 1); });
      return;
    }
    for (var i = 0; i < 6; i++) {
      var x = -7 + i * 2.8, ang = (i - 2.5) * 4;
      b.push({ x: x, y: 24, rot: ang });
      b.path(b.P().M(-2.4, 0).Q(-3, -20, -1.8, -40).L(1.8, -40).Q(3, -20, 2.4, 0).Q(0, 1.5, -2.4, 0).Z(), b.lin(['#d8f0a8', '#9ad46a', '#6aac44'], 0, 0, 1, 0), { s: '#4a7a30', w: 0.8 });
      b.line([[-0.6, -2], [-0.6, -36]], '#effad8', 0.7, { op: 0.8 });
      b.pop();
    }
    [-6, 0, 6].forEach(function (x) { for (var j = 0; j < 3; j++) leaf(b, x, -16, 7, 3, -90 + (j - 1) * 45 + x * 2, '#4f9e3a', { s: '#2e6a26', w: 0.6 }); });
  }
  function iAsparges(b, hvid) {
    for (var i = 0; i < 7; i++) {
      var x = -12 + i * 4, top = -26 + Math.abs(i - 3) * 1.2;
      var c1 = hvid ? '#fffdf2' : '#8ad050', c2 = hvid ? '#e6d8b0' : '#3e8a2c';
      b.path(b.P().M(x - 2.2, 26).L(x - 2, top).Q(x, top - 4.5, x + 2, top).L(x + 2.2, 26).Z(), b.lin([c1, c2], 0, 0, 1, 0), { s: hvid ? '#a89a70' : '#2a5a1e', w: 0.8 });
      b.path(b.P().M(x - 1.6, top + 0.5).Q(x, top - 4, x + 1.6, top + 0.5).Q(x, top + 2.4, x - 1.6, top + 0.5).Z(), hvid ? '#f4e8c8' : '#8a5a9a');
      for (var j = 1; j < 4; j++) leaf(b, x, top + j * 7, 2.4, 0.9, j % 2 ? -60 : -120, hvid ? '#e8dcb8' : '#5aa838');
    }
    b.rect(-16, 8, 32, 6, 2, '#d8383c', { s: '#8a1a1a', w: 0.8 });
  }
  function iArtiskok(b, violet) {
    var kc = violet ? '#8a5a8e' : '#7aa060', kd = violet ? '#5a3462' : '#4a7040';
    b.line([[0, 14], [2, 28]], '#5a7a50', 3.4);
    b.ell(0, 0, 18, 20, b.rad([[0, shade(kc, 0.3)], [0.7, kc], [1, kd]], 0.4, 0.35, 0.75), { s: shade(kd, -0.35), w: 1 });
    for (var rr = 0; rr < 4; rr++) for (var sk = 0; sk < 5 - (rr > 2 ? 1 : 0); sk++) {
      var n = 5 - (rr > 2 ? 1 : 0), yy = 15 - rr * 8.5, w = 30 - rr * 6, xx = -w / 2 + (sk + 0.5) * w / n;
      b.path(b.P().M(xx - w / n * 0.62, yy).Q(xx, yy - 12, xx + w / n * 0.62, yy).Q(xx, yy - 3, xx - w / n * 0.62, yy).Z(), b.lin([shade(kc, 0.2 - rr * 0.05), kd]), { s: shade(kd, -0.3), w: 0.7 });
    }
    b.ell(-7, -6, 3, 5, '#ffffff', { op: 0.3, rot: 20 });
  }
  function iGraeskar(b, hok) {
    var c0 = hok ? '#f07a28' : '#ff9a26', c1 = hok ? '#b8401a' : '#d06010', R = hok ? 18 : 22;
    var y = hok ? 4 : 3;
    if (hok) b.path(b.P().M(0, y - R * 1.05).C(-R * 0.6, y - R * 1.05, -R * 1.15, y - R * 0.2, -R * 1.1, y + R * 0.3).C(-R, y + R * 0.95, R, y + R * 0.95, R * 1.1, y + R * 0.3).C(R * 1.15, y - R * 0.2, R * 0.6, y - R * 1.05, 0, y - R * 1.05).Z(),
      b.rad([[0, shade(c0, 0.35)], [0.65, c0], [1, c1]], 0.38, 0.32, 0.8), { s: shade(c1, -0.4), w: 1.2 });
    else b.ell(0, y, R * 1.25, R * 0.92, b.rad([[0, shade(c0, 0.35)], [0.65, c0], [1, c1]], 0.38, 0.32, 0.8), { s: shade(c1, -0.4), w: 1.2 });
    for (var k = -2; k <= 2; k++) b.path(b.P().M(k * R * 0.3, y - R * 0.85).Q(k * R * 0.55, y, k * R * 0.3, y + R * 0.85), 'none', { s: c1, w: 1.3, op: 0.65 });
    b.ell(-R * 0.45, y - R * 0.4, R * 0.25, R * 0.16, '#ffffff', { op: 0.4, rot: -20 });
    b.path(b.P().M(-2, y - R * 0.85).L(-2.5, y - R * 0.85 - 8).Q(2, y - R * 0.85 - 12, 4, y - R * 0.85 - 7).L(2, y - R * 0.82).Z(), '#6a7a2a', { s: '#3a4a1a', w: 1 });
    leaf(b, 3, y - R * 0.9 - 6, 11, 4, -20, '#4f9a3a', { s: '#2a5a22', w: 0.8 });
  }
  function iPaere(b) {
    pear(b, -7, 4, 5.4, '#d8e25a', '#8aa82a', false);
    pear(b, 9, 8, 4.4, '#b8c04a', '#7a7a2a', true);
    leaf(b, -4, -19, 11, 4, -30, b.lin(['#8ad45a', '#3e9a2e']), { s: '#2a6a20', w: 0.8 });
  }
  function iKirsebaer(b) {
    b.path(b.P().M(-9, 8).Q(-6, -10, 2, -22).Q(4, -10, 10, 10), 'none', { s: '#5a7a2a', w: 1.8 });
    leaf(b, 2, -22, 13, 5, -20, b.lin(['#8ad45a', '#3e9a2e']), { s: '#2a6a20', w: 0.8 });
    [[-9, 12], [10, 14]].forEach(function (q) {
      b.circle(q[0], q[1], 9, b.rad([[0, '#ff7080'], [0.55, '#d81e34'], [1, '#7a0818']], 0.35, 0.3, 0.75), { s: '#4a0410', w: 1 });
      b.circle(q[0] - 3, q[1] - 3.5, 2.2, '#ffffff', { op: 0.6 });
    });
  }
  var ITEM = {
    salat: function (b) { iSalat(b, false); }, hjertesalat: function (b) { iSalat(b, false); }, roedsalat: function (b) { iSalat(b, true); },
    porre: function (b) { iPorre(b, false); }, sommerporre: function (b) { iPorre(b, false); }, vinterporre: function (b) { iPorre(b, true); },
    agurk: function (b) { iAgurk(b, false); }, slangeagurk: function (b) { iAgurk(b, false); }, sylteagurk: function (b) { iAgurk(b, true); },
    squash: function (b) { iSquash(b, false, true); }, groensquash: function (b) { iSquash(b, false); }, gulsquash: function (b) { iSquash(b, true); },
    selleri: function (b) { iSelleri(b, false); }, knoldselleri: function (b) { iSelleri(b, false); }, bladselleri: function (b) { iSelleri(b, true); },
    asparges: function (b) { iAsparges(b, false); }, groenasparges: function (b) { iAsparges(b, false); }, asparges_hvid: function (b) { iAsparges(b, true); }, hvidasparges: function (b) { iAsparges(b, true); },
    artiskok: function (b) { iArtiskok(b, false); }, groenartiskok: function (b) { iArtiskok(b, false); }, violetartiskok: function (b) { iArtiskok(b, true); },
    graeskar: function (b) { iGraeskar(b, false); }, halloween: function (b) { iGraeskar(b, false); }, hokkaido: function (b) { iGraeskar(b, true); },
    paere: iPaere, kirsebaer: iKirsebaer
  };
  var ITEM_SKALA = { salat: 1.2, hjertesalat: 1.2, roedsalat: 1.2, porre: 1.15, sommerporre: 1.15, vinterporre: 1.15, agurk: 1.15, slangeagurk: 1.15, sylteagurk: 1.25,
    squash: 1.12, groensquash: 1.12, gulsquash: 1.12, asparges: 1.15, groenasparges: 1.15, asparges_hvid: 1.15, hvidasparges: 1.15, kirsebaer: 1.1 };
  function sItem(p) { var b = new B('ny_item' + stab(p)); b.push({ s: ITEM_SKALA[p.kind] || 1 }); ITEM[p.kind](b); b.pop(); return b.done({ box: [-32, -32, 32, 32], pad: 2 }); }

  /* ---------- kalenderen ---------- */
  function sKalender(p) {
    var b = new B('kalender' + stab(p));
    b.push({ s: 1.25, y: 2 });
    b.rect(-26, -22, 52, 50, 8, b.lin(['#fffdf6', '#efe4cc']), { s: '#7a5a3a', w: 3 });
    b.path(b.P().M(-26, -10).L(-26, -14).Q(-26, -22, -18, -22).L(18, -22).Q(26, -22, 26, -14).L(26, -10).Z(), b.lin(['#ef5a54', '#c8302e']), { s: '#7a5a3a', w: 3 });
    [-12, 12].forEach(function (x) { b.rect(x - 3, -29, 6, 13, 3, '#8a6a4a', { s: '#4a3420', w: 1.5 }); });
    for (var j = 0; j < 3; j++) for (var i = 0; i < 4; i++) b.rect(-19 + i * 10.4, -4 + j * 9.6, 7, 6.4, 1.6, j === 1 && i === 2 ? '#5cb646' : '#d8c8a8');
    b.pop();
    return b.done({ box: [-40, -40, 40, 40], pad: 10 });
  }

  var cache = {}, KORNVARE = { rug: 'korn', vinterrug: 'korn', svedjerug: 'korn', havre: 'korn', gulhavre: 'korn', sorthavre: 'korn', rugmel: 'mel', havregryn: 'mel', rugbroed: 'broed', paeremost: 'most', syltetoej_kirsebaer: 'syltetoej_hindbaer', syltetoej_stikkelsbaer: 'syltetoej_solbaer' };
  A.sprite = function (name, params) {
    params = params || {};
    /* V3.04: rug og havre har Geminis billeder. Hveden i art.js er målestok og reserve */
    if (name === 'crop' && (params.crop === 'rug' || params.crop === 'havre')) return orig(name, Object.assign({}, params, { crop: 'korn', sort: null }));
    if (name === 'item' && KORNVARE[params.kind]) return orig(name, Object.assign({}, params, { kind: KORNVARE[params.kind] }));
    var ny = (name === 'crop' && CROP[params.crop]) || (name === 'tree' && TCFG[params.kind]) || (name === 'item' && ITEM[params.kind]) || (name === 'icon' && params.kind === 'kalender');
    if (!ny) return orig(name, params);
    var key = name + stab(params);
    if (cache[key]) return cache[key];
    var out = name === 'crop' ? sCrop(Object.assign({}, params)) : name === 'tree' ? sTree(Object.assign({}, params)) : name === 'item' ? sItem(params) : sKalender(params);
    cache[key] = out;
    return out;
  };
  var origClear = A.clearCache;
  A.clearCache = function () { cache = {}; if (origClear) origClear(); };
  A.AFGROEDER = 1;
})();
