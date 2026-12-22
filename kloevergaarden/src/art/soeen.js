/* ============================================================
   KLØVERGÅRDEN · art/soeen.js  (V3.07, Kaspers ønske 19/12 2026)
   Søens tegninger i kode (billedbog med sort streg), til Gemini og ChatGPT
   har tegnet dem (claude/kloevergaarden-soeen-billedprompt.md).
   Pakker KG.ART.sprite ind:
     soe_trae {art, state, snow}   soe_hus {id, ruin}   soe_siv {klar}   soe_pil {klar}
     soe_baad   soe_fisk {art}   soe_dyr {art}   soe_svamp {art}   soe_affald {k}
     item {kind} for Søens varer, og bygning {kind} for Søens huse (niveauskærmen)
   ============================================================ */
(function () {
  'use strict';
  var KG = window.KG; if (!KG || !KG.ART || typeof KG.ART.sprite !== 'function') return;
  var INK = '#3a2414';
  var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  var rng = function (seed) { var s = seed >>> 0 || 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
  function svg(w, h, ax, ay, body) {
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '"><g stroke="' + INK + '" stroke-linejoin="round" stroke-linecap="round">' + body + '</g></svg>', w: w, h: h, ax: ax, ay: ay };
  }
  var P = function (d, fill, sw, ex) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke-width="' + (sw == null ? 2.5 : sw) + '"' + (ex || '') + '/>'; };
  var E = function (cx, cy, rx, ry, fill, sw, ex) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke-width="' + (sw == null ? 2.5 : sw) + '"' + (ex || '') + '/>'; };
  var Rr = function (x, y, w, h, r, fill, sw, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '" stroke-width="' + (sw == null ? 2.5 : sw) + '"' + (ex || '') + '/>'; };
  var C = function (cx, cy, r, fill, sw, ex) { return E(cx, cy, r, r, fill, sw, ex); };
  var NS = ' stroke="none"';
  var skygge = function (cx, cy, rx, ry) { return E(cx, cy, rx, ry, 'rgba(40,60,30,.28)', 0, NS); };

  /* ---------- fisk (sidebillede, hoved mod højre). 200 x 100 ---------- */
  function fiskBody(F, x0, y0, s) {
    s = s || 1;
    var L = F.lang ? 1.18 : 1, Hh = F.hoej ? 1.35 : 1, w = 150 * L * s, h = 52 * Hh * s, cx = x0, cy = y0;
    var b = '';
    /* hale */
    b += P('M' + (cx - w * 0.42) + ',' + cy + ' L' + (cx - w * 0.62) + ',' + (cy - h * 0.55) + ' Q' + (cx - w * 0.56) + ',' + cy + ' ' + (cx - w * 0.62) + ',' + (cy + h * 0.55) + ' Z', F.finne);
    /* rygfinne og bugfinne */
    b += P('M' + (cx - w * 0.12) + ',' + (cy - h * 0.46) + ' Q' + (cx + w * 0.02) + ',' + (cy - h * (F.striber ? 1.05 : 0.85)) + ' ' + (cx + w * 0.14) + ',' + (cy - h * 0.44) + ' Z', F.finne);
    b += P('M' + (cx - w * 0.05) + ',' + (cy + h * 0.44) + ' Q' + (cx + w * 0.04) + ',' + (cy + h * 0.78) + ' ' + (cx + w * 0.12) + ',' + (cy + h * 0.42) + ' Z', F.finne);
    /* krop */
    b += P('M' + (cx - w * 0.44) + ',' + cy + ' Q' + (cx - w * 0.2) + ',' + (cy - h * 0.62) + ' ' + (cx + w * 0.22) + ',' + (cy - h * 0.5) + ' Q' + (cx + w * 0.5) + ',' + (cy - h * 0.25) + ' ' + (cx + w * (F.lang ? 0.56 : 0.5)) + ',' + (cy + h * 0.02) + ' Q' + (cx + w * 0.45) + ',' + (cy + h * 0.38) + ' ' + (cx + w * 0.2) + ',' + (cy + h * 0.5) + ' Q' + (cx - w * 0.2) + ',' + (cy + h * 0.6) + ' ' + (cx - w * 0.44) + ',' + cy + ' Z', F.farve);
    /* lys bug */
    b += P('M' + (cx - w * 0.36) + ',' + (cy + h * 0.12) + ' Q' + (cx) + ',' + (cy + h * 0.5) + ' ' + (cx + w * 0.4) + ',' + (cy + h * 0.16), 'none', 0, ' stroke="none"') + P('M' + (cx - w * 0.36) + ',' + (cy + h * 0.14) + ' Q' + cx + ',' + (cy + h * 0.52) + ' ' + (cx + w * 0.42) + ',' + (cy + h * 0.14) + ' Q' + cx + ',' + (cy + h * 0.34) + ' ' + (cx - w * 0.36) + ',' + (cy + h * 0.14) + ' Z', 'rgba(255,250,230,.55)', 0, NS);
    if (F.striber) for (var i = 0; i < 5; i++) { var sx = cx - w * 0.22 + i * w * 0.11; b += P('M' + sx + ',' + (cy - h * 0.44) + ' Q' + (sx + 3 * s) + ',' + cy + ' ' + (sx - 2 * s) + ',' + (cy + h * 0.3), 'none', 5 * s, ' stroke="rgba(40,50,20,.55)"'); }
    if (F.regnbue) { b += P('M' + (cx - w * 0.38) + ',' + cy + ' Q' + cx + ',' + (cy - h * 0.06) + ' ' + (cx + w * 0.42) + ',' + cy, 'none', 9 * s, ' stroke="rgba(220,110,150,.75)"'); var r = rng(7); for (var j = 0; j < 14; j++) b += C(cx - w * 0.3 + r() * w * 0.6, cy - h * 0.35 + r() * h * 0.3, 2.2 * s, '#3a3a30', 0, NS); }
    if (F.lang && !F.striber) { var r2 = rng(3); for (var k = 0; k < 12; k++) b += E(cx - w * 0.32 + r2() * w * 0.62, cy - h * 0.3 + r2() * h * 0.55, 5 * s, 3 * s, 'rgba(230,230,160,.7)', 0, NS); }
    /* øje og mund */
    b += C(cx + w * 0.36, cy - h * 0.12, 6 * s, F.oeje || (F.finne === '#d8503a' ? '#d04030' : '#f4ead0'), 2) + C(cx + w * 0.365, cy - h * 0.12, 2.6 * s, '#20160c', 0, NS);
    b += P('M' + (cx + w * (F.lang ? 0.56 : 0.5)) + ',' + (cy + h * 0.06) + ' L' + (cx + w * 0.42) + ',' + (cy + h * 0.08), 'none', 2.2);
    b += P('M' + (cx + w * 0.26) + ',' + (cy - h * 0.38) + ' Q' + (cx + w * 0.2) + ',' + cy + ' ' + (cx + w * 0.27) + ',' + (cy + h * 0.36), 'none', 2);
    return b;
  }
  var sFisk = function (p) { var F = KG.SOE_FISK[p.art] || KG.SOE_FISK.aborre; return svg(240, 130, 120, 65, fiskBody(F, 118, 65, 1)); };

  /* ---------- dyr ---------- */
  function sDyr(p) {
    var a = p.art, b = '';
    if (a === 'hejre') {
      b += skygge(90, 236, 40, 8);
      b += P('M84,236 L86,170 M98,236 L96,170', 'none', 4);
      b += P('M60,120 Q70,80 110,90 Q150,110 140,160 Q120,185 84,175 Q58,160 60,120 Z', '#a8b0b8');
      b += P('M70,118 Q60,150 84,174', 'none', 3, ' stroke="#5a6068"');
      b += P('M112,92 Q118,60 108,40 Q100,22 116,14', 'none', 12, ' stroke="' + INK + '"') + P('M112,92 Q118,60 108,40 Q100,22 116,14', 'none', 8, ' stroke="#e8ecee"');
      b += P('M114,12 L160,22 L116,20 Z', '#e0b030', 2) + C(118, 15, 2.2, INK, 0, NS) + P('M106,12 Q96,14 88,22', 'none', 3);
      return svg(180, 250, 90, 236, b);
    }
    if (a === 'mink') {
      b += skygge(80, 88, 60, 8);
      b += P('M18,70 Q10,40 40,52 Q70,40 110,52 Q140,50 150,70 Q140,86 110,82 Q70,90 40,84 Q20,84 18,70 Z', '#3a2a22');
      b += P('M10,72 Q-6,60 4,50', 'none', 8, ' stroke="#3a2a22"');
      b += C(140, 64, 3, '#f0e0c0', 0, NS) + C(152, 70, 3, INK, 0, NS) + P('M130,54 L134,46 L140,54', '#3a2a22', 2);
      b += P('M140,76 Q148,80 150,76', 'none', 2, ' stroke="#f4f0e8"');
      return svg(170, 100, 80, 88, b);
    }
    if (a === 'odder') {
      b += P('M10,70 Q40,40 90,44 Q140,40 170,58 Q180,70 168,80 Q130,92 90,88 Q40,92 10,70 Z', '#7a5636');
      b += P('M10,70 Q-10,76 -2,90', 'none', 10, ' stroke="#7a5636"');
      b += E(160, 62, 20, 17, '#8a6444') + C(168, 56, 3.4, INK, 0, NS) + C(178, 64, 4, '#2a1a10', 0, NS) + P('M166,72 Q174,76 182,70', 'none', 2);
      b += P('M150,50 Q152,44 158,48', '#7a5636', 2) + P('M172,66 L190,62 M172,68 L190,70', 'none', 1.5);
      b += P('M30,88 Q90,98 160,86', 'none', 4, ' stroke="rgba(255,255,255,.7)"');
      return svg(200, 100, 100, 80, b);
    }
    if (a === 'aal') {
      b += P('M10,40 Q40,10 80,36 Q120,62 160,32 Q180,20 194,30 Q186,44 160,46 Q120,74 80,50 Q42,28 14,48 Z', '#6a5a36');
      b += C(184, 30, 2.6, INK, 0, NS);
      return svg(200, 80, 100, 40, b);
    }
    if (a === 'signalkrebs' || a === 'flodkrebs') {
      var col = a === 'signalkrebs' ? '#7a4a34' : '#5a4a3a';
      b += P('M70,60 Q60,30 72,14 M86,60 Q100,32 90,12', 'none', 2);
      b += P('M50,74 Q30,64 26,44 Q40,34 54,52 Z', col) + P('M110,74 Q130,64 134,44 Q120,34 106,52 Z', col);
      if (a === 'signalkrebs') b += C(40, 50, 4, '#f4f0e8', 0, NS) + C(120, 50, 4, '#f4f0e8', 0, NS);
      b += E(80, 84, 18, 22, col) + P('M66,104 Q80,150 94,104 Z', col) + P('M70,120 L90,120 M68,134 L92,134', 'none', 2);
      b += P('M68,150 L80,164 L92,150 Z', col);
      b += C(73, 70, 2.4, INK, 0, NS) + C(87, 70, 2.4, INK, 0, NS);
      return svg(160, 170, 80, 90, b);
    }
    return svg(10, 10, 5, 5, '');
  }

  /* ---------- svampe. 120 x 140, foden i (60, 132) ---------- */
  function sSvamp(p) {
    var a = p.art, b = skygge(60, 132, 36, 6);
    if (a === 'kantarel') {
      b += P('M50,130 Q46,96 30,70 L90,70 Q74,96 70,130 Z', '#f0b830');
      b += P('M42,82 L54,118 M60,76 L60,122 M78,82 L66,118', 'none', 1.8, ' stroke="#b07a10"');
      b += P('M18,62 Q30,48 60,52 Q90,48 104,62 Q98,74 84,70 Q72,76 60,72 Q46,76 34,70 Q22,74 18,62 Z', '#f6c434');
    } else if (a === 'karljohan') {
      b += P('M40,130 Q34,96 44,74 L78,74 Q88,98 80,130 Z', '#efe4c4');
      b += P('M48,90 L72,90 M46,104 L76,104 M46,118 L76,118', 'none', 1.2, ' stroke="#c8b890"');
      b += P('M12,76 Q14,30 60,28 Q106,30 108,76 Q60,86 12,76 Z', '#8a5428');
      b += P('M16,76 Q60,90 104,76 Q60,82 16,76 Z', '#d8d070', 1.8);
      b += P('M30,46 Q44,36 58,38', 'none', 4, ' stroke="rgba(255,240,210,.5)"');
    } else if (a === 'oestershat') {
      b += P('M0,128 L120,128 L120,112 Q60,104 0,112 Z', '#7a5a3a') + P('M10,120 L40,120 M70,118 L110,120', 'none', 1.5);
      /* vifter, der sidder på stammen i den ene side, med lameller ud fra foden */
      [[14, 104, 58, 30, '#9c9284'], [20, 80, 50, 26, '#b0a696'], [10, 58, 44, 22, '#a09686']].forEach(function (q) {
        var a = q[0], c = q[1], rx = q[2], ry = q[3];
        b += P('M' + a + ',' + c + ' Q' + (a + rx * 0.25) + ',' + (c - ry * 1.1) + ' ' + (a + rx * 0.85) + ',' + (c - ry * 0.75) + ' Q' + (a + rx * 1.2) + ',' + (c - ry * 0.1) + ' ' + (a + rx) + ',' + (c + ry * 0.45) + ' Q' + (a + rx * 0.45) + ',' + (c + ry * 0.55) + ' ' + a + ',' + c + ' Z', q[4]);
        for (var g = 0; g < 7; g++) { var f = g / 6, ex = a + rx * (0.95 + 0.15 * Math.sin(f * 3.1)), ey = c - ry * 0.55 + f * ry * 0.95; b += P('M' + (a + 3) + ',' + c + ' L' + (a + (ex - a) * 0.9) + ',' + (c + (ey - c) * 0.9), 'none', 1.2, ' stroke="#e8e0d2"'); }
        b += P('M' + (a + rx * 0.2) + ',' + (c - ry * 0.65) + ' Q' + (a + rx * 0.6) + ',' + (c - ry * 0.9) + ' ' + (a + rx * 0.85) + ',' + (c - ry * 0.6), 'none', 3, ' stroke="rgba(255,255,255,.35)"');
      });
    } else if (a === 'pigsvamp') {
      b += P('M46,130 Q42,100 48,80 L72,80 Q78,100 74,130 Z', '#f2e6d0');
      b += P('M14,76 Q20,38 60,36 Q102,38 106,76 Q60,88 14,76 Z', '#e8b478');
      var r = rng(11); for (var i = 0; i < 16; i++) { var x = 22 + i * 5.2; b += P('M' + x + ',' + (79 + r() * 3) + ' l0,' + (5 + r() * 4), 'none', 2, ' stroke="#c88a48"'); }
    } else if (a === 'roedflue' || a === 'groenflue' || a === 'hvidflue') {
      var hat = a === 'roedflue' ? '#d83228' : a === 'groenflue' ? '#a8b470' : '#f6f4ec';
      b += P('M36,132 Q30,120 46,114 L74,114 Q90,120 84,132 Z', '#f4f0e4');
      b += P('M48,116 Q46,90 50,72 L70,72 Q74,90 72,116 Z', '#f8f6ee');
      b += P('M44,92 Q60,104 76,92 Q72,98 60,100 Q48,98 44,92 Z', '#f8f6ee', 1.8);
      b += P('M10,72 Q12,24 60,22 Q108,24 110,72 Q60,82 10,72 Z', hat);
      b += P('M14,72 Q60,86 106,72', 'none', 1.8);
      if (a === 'roedflue') [[32, 46], [56, 34], [80, 44], [44, 62], [72, 60], [94, 60], [24, 62]].forEach(function (q) { b += E(q[0], q[1], 6, 4.5, '#fffaf0', 1.4); });
      if (a === 'groenflue') b += P('M30,40 Q60,30 90,40', 'none', 2, ' stroke="rgba(80,90,40,.5)"');
    }
    return svg(120, 140, 60, 132, b);
  }

  /* ---------- træer i søskoven. Foden i (100, 300) ---------- */
  function sTrae(p) {
    var a = p.art, st = p.state || 'voksen', b = skygge(100, 300, 50, 10), snow = p.snow;
    if (st === 'stub') {
      b += P('M78,300 L80,268 Q100,260 120,268 L122,300 Z', a === 'birk' ? '#efece2' : '#7a5a3a') + E(100, 268, 20, 7, '#e8c890') + E(100, 268, 10, 3.5, 'none', 1.4);
      return svg(200, 310, 100, 300, b);
    }
    var k = st === 'ung' ? 0.42 : 1, top = 300 - 260 * k;
    var stamme = a === 'birk' ? '#f2eee4' : a === 'el' ? '#5a4a3c' : '#9a9488';
    b += P('M' + (100 - 9 * k) + ',300 L' + (100 - 6 * k) + ',' + (top + 90 * k) + ' L' + (100 + 6 * k) + ',' + (top + 90 * k) + ' L' + (100 + 9 * k) + ',300 Z', stamme);
    if (a === 'birk') for (var i = 0; i < 5; i++) b += P('M' + (100 - 7 * k) + ',' + (300 - (30 + i * 34) * k) + ' l' + (7 * k) + ',' + (-3 * k), 'none', 3 * k, ' stroke="#2a2420"');
    var blad = snow ? '#e8eef2' : a === 'birk' ? '#9ac05a' : a === 'el' ? '#4a7a3a' : '#6a9a3e', blad2 = snow ? '#ffffff' : a === 'birk' ? '#b4d470' : a === 'el' ? '#5e9248' : '#84b04c';
    var cy = top + 70 * k, r = rng(hash(a + st));
    if (a === 'birk') { b += E(100, cy + 10 * k, 52 * k, 80 * k, blad); b += E(88, cy - 10 * k, 30 * k, 44 * k, blad2, 0, NS); }
    else { b += P('M' + (100 - 80 * k) + ',' + (cy + 40 * k) + ' Q' + (100 - 92 * k) + ',' + (cy - 40 * k) + ' ' + (100 - 30 * k) + ',' + (cy - 70 * k) + ' Q' + 100 + ',' + (cy - 100 * k) + ' ' + (100 + 34 * k) + ',' + (cy - 70 * k) + ' Q' + (100 + 92 * k) + ',' + (cy - 40 * k) + ' ' + (100 + 80 * k) + ',' + (cy + 40 * k) + ' Q' + 100 + ',' + (cy + 70 * k) + ' ' + (100 - 80 * k) + ',' + (cy + 40 * k) + ' Z', blad); b += E(80, cy - 30 * k, 36 * k, 28 * k, blad2, 0, NS); }
    for (var j = 0; j < 8; j++) b += C(100 + (r() - 0.5) * 110 * k, cy + (r() - 0.6) * 100 * k, 5 * k, 'rgba(40,70,30,.25)', 0, NS);
    return svg(200, 310, 100, 300, b);
  }
  /* sivbælte: tagrør med duske. 220 x 160, foden i (110, 150) */
  function sSiv(p) {
    var b = '', r = rng(31), klar = p.klar !== false;
    for (var i = 0; i < 16; i++) {
      var x = 20 + i * 12 + r() * 6, h = klar ? 90 + r() * 50 : 24 + r() * 14, bend = (r() - 0.5) * 20;
      b += P('M' + x + ',150 Q' + (x + bend * 0.5) + ',' + (150 - h * 0.6) + ' ' + (x + bend) + ',' + (150 - h), 'none', 3, ' stroke="' + (klar ? '#8a9a48' : '#7a9a48') + '"');
      if (klar && i % 2 === 0) b += E(x + bend, 150 - h - 6, 6, 12, '#a07848', 1.6, ' transform="rotate(' + (bend * 0.8) + ' ' + (x + bend) + ' ' + (150 - h - 6) + ')"');
    }
    return svg(220, 160, 110, 150, b);
  }
  /* pilebusk med lange grene. 200 x 200, foden i (100, 190) */
  function sPil(p) {
    var b = skygge(100, 190, 60, 10), r = rng(41), klar = p.klar !== false;
    for (var i = 0; i < 18; i++) {
      var a = -Math.PI / 2 + (r() - 0.5) * 1.6, L = klar ? 110 + r() * 60 : 30 + r() * 20, x2 = 100 + Math.cos(a) * L, y2 = 190 + Math.sin(a) * L;
      b += P('M100,190 Q' + (100 + Math.cos(a) * L * 0.4) + ',' + (190 + Math.sin(a) * L * 0.6) + ' ' + x2 + ',' + y2, 'none', 3.4, ' stroke="#8a6a3a"');
      if (klar) b += E(x2, y2, 7, 3, '#9ab860', 1.2, ' transform="rotate(' + (a * 57) + ' ' + x2 + ' ' + y2 + ')"');
    }
    return svg(200, 200, 100, 190, b);
  }

  /* ---------- husene ---------- */
  function planker(x, y, w, h, col, n, skaev) {
    var b = Rr(x, y, w, h, 0, col);
    for (var i = 1; i < n; i++) b += P('M' + (x + i * w / n) + ',' + (y + (skaev ? (i % 2) * 6 : 0)) + ' L' + (x + i * w / n) + ',' + (y + h), 'none', 1.6, ' stroke="rgba(58,36,20,.55)"');
    return b;
  }
  function sHus(p) {
    var id = p.id, ruin = !!p.ruin, b = '';
    if (id === 'baadhus') {
      b += skygge(170, 262, 160, 18);
      b += planker(40, 120, 260, 140, ruin ? '#8a7a6a' : '#7a4a30', 13, ruin);
      b += P('M30,124 L170,40 L310,124 Z', ruin ? 'none' : '#4a5a3a', 0, NS);
      if (!ruin) b += P('M24,128 L170,36 L316,128 L300,132 L170,50 L40,132 Z', '#c8a048') + P('M40,128 L170,50 L300,128', 'none', 2, ' stroke="rgba(58,36,20,.5)"');
      else b += P('M24,128 L110,72 L130,96 L170,64 L160,90 L210,80 L316,128 Z', '#a89060') + P('M150,70 L160,110 M210,82 L230,120', 'none', 3);
      b += P('M110,260 L110,170 Q170,140 230,170 L230,260 Z', '#2a2018');
      if (!ruin) b += P('M126,250 Q170,262 214,250 L206,236 L134,236 Z', '#c8603a') + P('M134,236 L206,236', 'none', 2);
      else b += P('M120,256 L150,236 L200,248 L216,256 Z', '#7a6a5a') + P('M150,236 L160,256', 'none', 2);
      b += Rr(256, 150, 30, 30, 2, ruin ? '#5a5048' : '#ffe8a0') + P('M271,150 L271,180 M256,165 L286,165', 'none', 2);
      if (ruin) b += P('M60,160 L80,180 M70,200 L90,190', 'none', 3);
      return svg(340, 270, 170, 262, b);
    }
    if (id === 'braendeskur' || id === 'braendebod') {   // V3.15: braendebod er halvtaget ved fiskeboden
      b += skygge(140, 222, 130, 14);
      b += Rr(30, 90, 12, 130, 0, '#6a4a2a') + Rr(240, 90, 12, 130, 0, '#6a4a2a');
      b += P('M16,96 L140,52 L266,96 L256,104 L140,64 L26,104 Z', '#8a5a34');
      for (var r0 = 0; r0 < 5; r0++) for (var c0 = 0; c0 < 9; c0++) b += C(56 + c0 * 21 + (r0 % 2) * 10, 206 - r0 * 21, 10, r0 < 2 ? '#c89868' : '#d8b080', 1.6) + C(56 + c0 * 21 + (r0 % 2) * 10, 206 - r0 * 21, 4, 'none', 1);
      b += P('M262,222 L264,196 Q284,190 304,196 L306,222 Z', '#9a7048') + E(284, 196, 20, 6, '#e0c090') + P('M276,192 L300,150 M296,148 L310,156 L302,170 Z', '#a8a8a8', 3);
      return svg(320, 230, 140, 222, b);
    }
    if (id === 'roegeri') {
      b += skygge(120, 252, 110, 14);
      b += Rr(30, 120, 180, 130, 4, ruin ? '#9a8a7a' : '#b86a48');
      for (var r1 = 0; r1 < 6; r1++) b += P('M30,' + (140 + r1 * 20) + ' L210,' + (140 + r1 * 20), 'none', 1.2, ' stroke="rgba(58,36,20,.35)"');
      if (!ruin) { b += P('M20,124 L120,64 L220,124 Z', '#5a4a40'); b += Rr(150, 40, 30, 70, 2, '#a85a3a') + (p.roeg ? E(170, 24, 18, 12, 'rgba(230,230,230,.8)', 0, NS) + E(186, 6, 14, 9, 'rgba(230,230,230,.6)', 0, NS) : ''); }
      else { b += P('M20,124 L80,84 L100,110 L140,78 L220,124 Z', '#6a5a50'); b += Rr(150, 86, 30, 30, 2, '#9a5a3a') + P('M150,86 L166,70 L180,86', 'none', 3); }
      b += Rr(96, 180, 48, 70, 3, ruin ? '#5a4a3a' : '#5a3a24') + C(134, 216, 3, '#e0c060', 1);
      if (!ruin) b += P('M52,150 L84,150 L84,170 L52,170 Z', '#2a2018') + P('M56,154 l6,10 M66,152 l6,12 M76,154 l6,10', 'none', 2, ' stroke="#e8a050"');
      return svg(240, 260, 120, 252, b);
    }
    if (id === 'koekken') {
      b += skygge(130, 232, 120, 14);
      b += planker(30, 110, 200, 120, '#c84a3a', 10);
      b += P('M18,114 L130,50 L242,114 Z', '#3a3a3a') + Rr(180, 52, 22, 50, 2, '#8a6a5a') + E(192, 40, 12, 8, 'rgba(230,230,230,.7)', 0, NS);
      b += Rr(54, 140, 46, 40, 2, '#ffe8a0') + P('M77,140 L77,180 M54,160 L100,160', 'none', 2);
      b += Rr(140, 150, 50, 80, 3, '#f4ead0') + C(180, 190, 3, INK, 0, NS);
      b += Rr(100, 86, 60, 30, 6, '#f4ead0') + P('M112,101 Q128,90 146,101 Q128,112 112,101 Z M146,101 L154,94 L154,108 Z', '#6a8aa8', 1.6);
      return svg(260, 240, 130, 232, b);
    }
    if (id === 'fiskehandel') {
      b += skygge(130, 222, 120, 12);
      b += Rr(40, 120, 180, 100, 3, ruin ? '#9a8a7a' : '#d8c8a8');
      b += Rr(30, 150, 200, 20, 3, ruin ? '#7a6a5a' : '#f4f4f8');
      if (!ruin) { b += P('M40,152 l14,-8 l14,8 M80,154 l12,-6 l14,6 M150,152 l16,-8 l12,8', 'none', 2, ' stroke="#6a8aa8"'); for (var i2 = 0; i2 < 6; i2++) b += C(60 + i2 * 28, 160, 5, '#a8c8e0', 1); }
      b += Rr(36, 40, 10, 112, 0, '#6a4a2a') + Rr(214, 40, 10, 112, 0, '#6a4a2a');
      var str = ''; for (var s2 = 0; s2 < 8; s2++) str += P('M' + (22 + s2 * 27) + ',40 L' + (49 + s2 * 27) + ',40 L' + (49 + s2 * 27) + ',80 Q' + (35 + s2 * 27) + ',' + (ruin && s2 % 3 === 1 ? 98 : 90) + ' ' + (22 + s2 * 27) + ',80 Z', s2 % 2 ? '#f6f6f6' : (ruin ? '#7a8a9a' : '#2a5a9a'), 2);
      b += str;
      if (ruin) b += P('M70,190 L90,170 M160,200 L180,178', 'none', 3);
      else b += Rr(90, 8, 80, 28, 6, '#f4ead0') + P('M104,22 Q122,12 142,22 Q122,32 104,22 Z M142,22 L152,14 L152,30 Z', '#2a5a9a', 1.6);
      return svg(260, 230, 130, 222, b);
    }
    if (id === 'badebro') {
      b += planker(10, 60, 260, 40, '#b08858', 12) + Rr(30, 96, 10, 40, 0, '#6a4a2a') + Rr(130, 96, 10, 40, 0, '#6a4a2a') + Rr(230, 96, 10, 40, 0, '#6a4a2a');
      b += P('M250,40 L250,130 M270,40 L270,130 M250,70 L270,70 M250,96 L270,96 M250,120 L270,120', 'none', 4, ' stroke="#c8c8c8"') + P('M250,40 L250,130 M270,40 L270,130', 'none', 1.5);
      b += Rr(20, 30, 50, 14, 6, '#f8f8f0') + P('M24,37 L66,37', 'none', 2, ' stroke="#d84a3a"');
      return svg(290, 140, 140, 100, b);
    }
    if (id === 'redekurv') {
      b += P('M60,150 L60,70', 'none', 5, ' stroke="#6a4a2a"');
      b += P('M30,60 Q30,96 60,98 Q90,96 90,60 Z', '#c8a060');
      for (var w0 = 0; w0 < 4; w0++) b += P('M32,' + (66 + w0 * 8) + ' Q60,' + (72 + w0 * 8) + ' 88,' + (66 + w0 * 8), 'none', 1.5);
      b += E(60, 60, 30, 9, '#8a6a3a') + E(60, 58, 18, 5, '#5a4a2a', 0, NS);
      return svg(120, 160, 60, 150, b);
    }
    if (id === 'flagermus') {
      b += P('M50,170 L50,90', 'none', 6, ' stroke="#6a4a2a"');
      b += P('M20,30 L50,14 L80,30 L80,100 L20,100 Z', '#8a6a4a') + P('M26,98 L74,98 L74,104 L26,104 Z', '#5a3a24', 2);
      b += P('M32,50 Q40,42 50,50 Q60,42 68,50 Q60,56 50,54 Q40,56 32,50 Z', '#3a2a22', 1.5);
      return svg(100, 180, 50, 170, b);
    }
    return svg(10, 10, 5, 5, '');
  }
  function sBaad(p) {
    var b = P('M10,40 Q20,72 100,74 Q180,72 190,40 Z', '#c8603a') + P('M10,40 L190,40', 'none', 3) + P('M30,52 Q100,62 170,52', 'none', 2, ' stroke="rgba(255,255,255,.6)"');
    b += P('M60,40 L40,10 M140,40 L160,10', 'none', 4, ' stroke="#9a7a4a"');
    return svg(200, 80, 100, 60, b);
  }
  function sAffald(p) {
    var k = p.k | 0, b = '';
    if (k === 0) b += P('M20,30 L60,22 L64,30 L78,28 L80,38 L66,40 L68,46 L24,52 Z', 'rgba(140,200,160,.85)') + Rr(76, 26, 8, 14, 2, '#3a7a5a');
    else if (k === 1) b += P('M20,20 Q50,4 80,20 L76,52 Q50,60 24,52 Z', 'rgba(240,240,240,.85)') + P('M34,28 Q50,36 66,28', 'none', 2);
    else b += Rr(30, 14, 40, 44, 6, '#c83a3a') + E(50, 16, 20, 5, '#d8d8d8') + P('M36,30 L64,30', 'none', 2, ' stroke="#f4f4f4"');
    return svg(100, 70, 50, 40, b);
  }

  /* ---------- varerne (100 x 100) ---------- */
  function sVare(k) {
    var b = '', F = KG.SOE_FISK;
    var fisk1 = function (F0, x, y, s) { return fiskBody(F0, x, y, s); };
    var braende = function (col, vaad) { var o = ''; [[30, 70], [60, 72], [45, 48], [74, 50]].forEach(function (q) { o += P('M' + (q[0] - 16) + ',' + (q[1] + 14) + ' L' + q[0] + ',' + (q[1] - 16) + ' L' + (q[0] + 16) + ',' + (q[1] + 14) + ' Z', col); o += P('M' + (q[0] - 8) + ',' + (q[1] + 6) + ' L' + q[0] + ',' + (q[1] - 6) + ' L' + (q[0] + 8) + ',' + (q[1] + 6), 'none', 1.4); }); if (vaad) o += P('M80,20 Q86,30 80,34 Q74,30 80,20 Z M20,26 Q25,34 20,38 Q15,34 20,26 Z', '#7ab8e8', 1.4); return o; };
    switch (k) {
      case 'fisk': b += fisk1(F.aborre, 50, 50, 0.52); break;
      case 'oerred': b += fisk1(F.oerred, 50, 50, 0.52); break;
      case 'krebs': b += P('M44,40 Q36,20 44,8 M56,40 Q66,20 58,8', 'none', 2) + P('M34,50 Q16,44 12,26 Q26,18 38,36 Z', '#8a4a30') + P('M66,50 Q84,44 88,26 Q74,18 62,36 Z', '#8a4a30') + C(22, 30, 3, '#f4f0e8', 0, NS) + C(78, 30, 3, '#f4f0e8', 0, NS) + E(50, 56, 14, 17, '#8a4a30') + P('M38,70 Q50,104 62,70 Z', '#8a4a30') + P('M42,82 L58,82 M43,92 L57,92', 'none', 1.6) + P('M40,100 L50,110 L60,100 Z', '#8a4a30') + C(45, 47, 2, INK, 0, NS) + C(55, 47, 2, INK, 0, NS); return svg(100, 114, 50, 57, b);
      case 'svampe': b += E(50, 78, 38, 14, '#c8a060') + P('M12,74 Q14,92 50,94 Q86,92 88,74', '#c8a060') + P('M24,70 Q26,52 40,54 Q50,40 60,52 Q74,50 76,70 Z', '#f0b830') + P('M40,62 L46,70 M58,58 L56,70', 'none', 1.5, ' stroke="#b07a10"'); break;
      case 'stamme': b += P('M14,40 L78,30 Q92,46 80,66 L16,74 Z', '#8a6a44') + E(16, 57, 10, 17, '#e8c890') + E(16, 57, 5, 9, 'none', 1.4) + P('M30,44 L66,38 M30,62 L66,56', 'none', 1.5); break;
      case 'birkebark': b += P('M20,30 Q50,20 80,30 Q86,50 80,70 Q50,80 20,70 Q12,50 20,30 Z', '#f4f0e6') + P('M28,40 l14,-2 M50,56 l18,-3 M30,64 l10,-1', 'none', 3, ' stroke="#2a2420"') + P('M78,30 Q92,46 80,70', 'none', 2); break;
      case 'vaadt_braende': b += braende('#b89060', true); break;
      case 'braende': b += braende('#e0b880', false); break;
      case 'tagroer': for (var i = 0; i < 9; i++) b += P('M' + (34 + i * 4) + ',92 L' + (24 + i * 7) + ',14', 'none', 3, ' stroke="#b0a060"'); b += Rr(30, 52, 40, 10, 3, '#8a6a3a'); break;
      case 'pil': for (var j = 0; j < 8; j++) b += P('M' + (20 + j * 3) + ',90 Q' + (40 + j * 4) + ',50 ' + (74 + j * 3) + ',' + (10 + j * 4), 'none', 3, ' stroke="#8a7040"'); b += P('M40,66 L56,60', 'none', 6, ' stroke="#c8a060"'); break;
      case 'saltfisk': b += E(50, 78, 40, 12, '#f6f6f2') + fisk1(F.skalle, 50, 56, 0.48) + C(30, 76, 3, '#fff', 1) + C(62, 80, 3, '#fff', 1) + C(76, 74, 3, '#fff', 1); break;
      case 'varmroeget': b += fisk1({ farve: '#c88a30', finne: '#8a5a20', oeje: '#e0c080' }, 50, 50, 0.5); break;
      case 'birkeroeget': b += P('M14,74 Q50,62 86,74 Q86,86 50,88 Q14,86 14,74 Z', '#f4f0e6') + P('M28,78 l10,-1 M58,80 l12,-1', 'none', 3, ' stroke="#2a2420"') + fisk1({ farve: '#b87a2a', finne: '#7a4a18', oeje: '#e0c080' }, 50, 50, 0.46); break;
      case 'koldroeget': b += Rr(14, 60, 72, 26, 6, '#c89058') + P('M20,58 Q40,40 60,52 Q72,40 84,56 L80,64 L24,64 Z', '#f08a50') + P('M30,54 l8,6 M48,50 l8,8 M64,52 l8,6', 'none', 1.8, ' stroke="#f8d0b0"'); break;
      case 'fiskefrikadeller': b += E(50, 70, 42, 16, '#f4f4f8') + E(34, 62, 14, 9, '#b8823a') + E(62, 60, 14, 9, '#c08a40') + E(48, 52, 14, 9, '#b07a34') + P('M72,48 L84,40', 'none', 3, ' stroke="#e8d040"'); break;
      case 'fiskesuppe': b += P('M14,50 Q16,86 50,88 Q84,86 86,50 Z', '#e8e0d0') + E(50, 50, 36, 10, '#f0c070') + C(40, 50, 4, '#e07a30', 1) + C(58, 48, 4, '#e07a30', 1) + E(50, 52, 6, 3, '#f8f0e0', 1) + P('M40,30 Q36,22 42,14 M58,30 Q54,22 60,14', 'none', 2, ' stroke="rgba(160,160,160,.8)"'); break;
      case 'krebs_kogte': b += E(50, 74, 42, 14, '#f4f4f8') + P('M30,60 Q50,40 70,60 Q60,72 50,70 Q40,72 30,60 Z', '#e04a2a') + P('M30,60 Q16,52 18,40 M70,60 Q84,52 82,40', 'none', 6, ' stroke="#e04a2a"') + P('M30,60 Q16,52 18,40 M70,60 Q84,52 82,40', 'none', 1.5) + P('M60,74 l10,-10 l4,12', '#7ab040', 1.4); break;
      case 'svampe_toerrede': b += P('M22,30 L78,30 L84,90 L16,90 Z', '#d8b888') + P('M22,30 L30,22 L70,22 L78,30', '#c8a878') + Rr(30, 46, 40, 30, 6, '#f4ead0') + E(42, 60, 7, 5, '#a87838') + E(56, 64, 7, 5, '#b8884a'); break;
      case 'svampe_syltede': b += Rr(24, 30, 52, 60, 8, 'rgba(220,230,210,.85)') + Rr(22, 22, 56, 12, 3, '#c84a3a') + E(40, 58, 8, 5, '#d8a040') + E(58, 66, 8, 5, '#c89030') + E(46, 76, 8, 5, '#d8a040') + C(62, 50, 3, '#f8f0d8', 1); break;
      default: return null;
    }
    return svg(100, 100, 50, 50, b);
  }

  /* ---------- KG.ART.sprite ---------- */
  var HUS = { braendeskur: 1, braendebod: 1, baadhus: 1, roegeri: 1, koekken: 1, fiskehandel: 1, badebro: 1, redekurv: 1, flagermus: 1 };
  var cache = {};
  var sprite0 = KG.ART.sprite;
  KG.ART.sprite = function (name, params) {
    params = params || {};
    var key = null;
    if (/^soe_/.test(name)) key = name + JSON.stringify(params);
    else if (name === 'item' && KG.SOE_VARER && KG.SOE_VARER.indexOf(params.kind) >= 0) key = 'item' + params.kind;
    else if (name === 'bygning' && HUS[params.kind]) key = 'bygning' + params.kind + (params.ruin ? 'r' : '');
    if (!key) return sprite0.apply(this, arguments);
    if (cache[key]) return cache[key];
    var out = null;
    try {
      if (name === 'soe_fisk') out = sFisk(params);
      else if (name === 'soe_dyr') out = sDyr(params);
      else if (name === 'soe_svamp') out = sSvamp(params);
      else if (name === 'soe_trae') out = sTrae(params);
      else if (name === 'soe_siv') out = sSiv(params);
      else if (name === 'soe_pil') out = sPil(params);
      else if (name === 'soe_hus') out = sHus(params);
      else if (name === 'soe_baad') out = sBaad(params);
      else if (name === 'soe_affald') out = sAffald(params);
      else if (name === 'item') out = sVare(params.kind);
      else if (name === 'bygning') out = sHus({ id: params.kind, ruin: params.ruin });
    } catch (e) { out = null; }
    if (!out) return sprite0.apply(this, arguments);
    cache[key] = out;
    return out;
  };
  KG.SOE_ART = { hash: hash, rng: rng };
})();
