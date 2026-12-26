/* ============================================================
   KLØVERGÅRDEN · art/udvid.js  (V3.18, Kaspers ønske 26/12 2026)
   De nye varer tegnet i kode (billedbog med mørk streg), til ChatGPT og Gemini
   har tegnet dem (projektets claude/kloevergaarden-v318-billedprompt.md).
   Pakker KG.ART.sprite ind: item {kind} for varerne i KG.V318_ART.
   Når en fil vare_<id>.webp står i manifestet (src/data/grafik.js), bruger dybde.js den i stedet.
   Husene (sylteri, ismejeri, slagterbod) tegnes i art.js, figentræet i afgroeder.js.
   ============================================================ */
(function () {
  'use strict';
  var KG = window.KG; if (!KG || !KG.ART || typeof KG.ART.sprite !== 'function') return;
  var INK = '#3a2414', NS = ' stroke="none"';
  function svg(body) { return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><g stroke="' + INK + '" stroke-linejoin="round" stroke-linecap="round">' + body + '</g></svg>', w: 100, h: 100, ax: 50, ay: 50 }; }
  var P = function (d, fill, sw, ex) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke-width="' + (sw == null ? 2.5 : sw) + '"' + (ex || '') + '/>'; };
  var E = function (cx, cy, rx, ry, fill, sw, ex) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke-width="' + (sw == null ? 2.5 : sw) + '"' + (ex || '') + '/>'; };
  var R = function (x, y, w, h, r, fill, sw, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '" stroke-width="' + (sw == null ? 2.5 : sw) + '"' + (ex || '') + '/>'; };
  var Ci = function (cx, cy, r, fill, sw, ex) { return E(cx, cy, r, r, fill, sw, ex); };
  var lys = function (cx, cy, rx, ry, rot) { return E(cx, cy, rx, ry, 'rgba(255,255,255,.55)', 0, NS + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '')); };

  /* et syltetøjsglas med stoflåg. ind: det, der ligger i glasset */
  function glas(farve, laag, ind, etiket) {
    var b = R(24, 34, 52, 56, 10, farve) + (ind || '');
    b += P('M30,42 Q28,62 32,82', 'none', 4, ' stroke="rgba(255,255,255,.5)"');
    b += R(20, 22, 60, 14, 5, laag) + P('M22,36 Q50,42 78,36', 'none', 2);
    if (etiket) b += R(34, 54, 32, 20, 3, '#fbf4e0', 1.8) + etiket;
    return b;
  }
  /* en isvaffel med to kugler */
  function is(a, c, drys) {
    var b = P('M34,48 L66,48 L50,94 Z', '#e2ac5c') + P('M40,56 L58,72 M60,56 L44,76 M46,64 L54,84', 'none', 1.4, ' stroke="#9a6a2a"');
    b += Ci(40, 38, 15, a) + Ci(60, 38, 15, c) + Ci(50, 22, 15, a) + lys(44, 16, 5, 3, -30) + lys(34, 32, 4, 2.4, -30);
    return b + (drys || '');
  }
  /* et stykke kød på et bræt */
  var braet = function () { return R(10, 66, 80, 14, 5, '#c89a62') + P('M18,73 L82,73', 'none', 1.2, ' stroke="rgba(90,52,24,.4)"'); };
  var roeg = function () { return P('M26,22 Q20,14 27,7 M74,22 Q80,14 73,7', 'none', 2.2, ' stroke="rgba(150,150,150,.9)"'); };

  var TEGN = {
    figen: function () {
      return P('M50,10 Q54,18 50,24', 'none', 3, ' stroke="#5a7a2a"') +
        P('M50,22 Q30,34 26,58 Q24,86 50,90 Q76,86 74,58 Q70,34 50,22 Z', '#7a3f7c') +
        P('M36,50 Q34,70 44,82', 'none', 4, ' stroke="rgba(255,255,255,.3)"') +
        P('M62,58 L82,50 Q94,62 86,80 Q76,92 62,88 Z', '#f2c4b0') + E(74, 70, 7, 9, '#c8486a', 1.5) + Ci(72, 66, 1.2, '#fbe6c0', 0, NS) + Ci(77, 72, 1.2, '#fbe6c0', 0, NS) + Ci(73, 76, 1.2, '#fbe6c0', 0, NS);
    },
    syltetoej_figen: function () { return glas('#6a2a4a', '#b89ad0', '', P('M50,57 Q43,62 43,68 Q44,73 50,73 Q56,73 57,68 Q57,62 50,57 Z', '#7a3f7c', 1.4)); },
    hytteost: function () {
      var b = P('M14,54 Q16,88 50,90 Q84,88 86,54 Z', '#5aa8d8') + E(50, 54, 36, 11, '#fdfbf2');
      [[36, 50], [46, 46], [58, 49], [66, 53], [42, 56], [54, 57], [30, 55], [50, 52]].forEach(function (q) { b += Ci(q[0], q[1], 4.2, '#fffef8', 1.2); });
      return b + P('M62,40 L78,22', 'none', 3.2, ' stroke="#8a96a0"') + E(60, 42, 5, 3.4, '#c8d0d8', 1.4);
    },
    sweater: function () {
      return P('M34,22 L18,32 L8,58 L22,64 L28,48 L28,86 L72,86 L72,48 L78,64 L92,58 L82,32 L66,22 Q50,34 34,22 Z', '#c84a3a') +
        P('M34,22 Q50,34 66,22', 'none', 4, ' stroke="#f4ead0"') + P('M28,78 L72,78', 'none', 4, ' stroke="#f4ead0"') +
        P('M30,54 l7,-7 l7,7 l7,-7 l7,7 l7,-7 l7,7', 'none', 2.6, ' stroke="#f4ead0"') + P('M12,56 L22,60 M88,56 L78,60', 'none', 3, ' stroke="#f4ead0"');
    },
    halstoerklaede: function () {
      var b = P('M22,26 Q50,10 78,26 Q84,40 70,44 Q50,34 30,44 Q16,40 22,26 Z', '#3f8a5a');
      b += P('M56,38 L72,40 L70,84 L54,84 Z', '#3f8a5a') + P('M57,52 L71,53 M56,66 L70,67', 'none', 3, ' stroke="#f4ead0"');
      for (var i = 0; i < 4; i++) b += P('M' + (56 + i * 4.6) + ',84 l0,9', 'none', 2.4, ' stroke="#2a5a3a"');
      return b + P('M28,30 Q50,20 72,30', 'none', 3, ' stroke="#f4ead0"');
    },
    sylteagurker: function () {
      var ind = '';
      [[36, 62, -8], [50, 64, 4], [64, 62, 10]].forEach(function (q) { ind += E(q[0], q[1], 6, 20, '#5f9a34', 1.6, ' transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"') + Ci(q[0] - 1, q[1] - 8, 1, '#3a6a1e', 0, NS) + Ci(q[0] + 1.5, q[1] + 4, 1, '#3a6a1e', 0, NS); });
      return glas('rgba(214,232,170,.9)', '#d8b060', ind);
    },
    syltede_loeg: function () {
      var ind = '';
      [[38, 50], [58, 48], [48, 64], [64, 68], [36, 76], [52, 80]].forEach(function (q) { ind += Ci(q[0], q[1], 8, '#fbf4e4', 1.5) + P('M' + (q[0] - 4) + ',' + (q[1] - 2) + ' Q' + q[0] + ',' + (q[1] + 5) + ' ' + (q[0] + 4) + ',' + (q[1] - 2), 'none', 1, ' stroke="rgba(120,90,60,.5)"'); });
      return glas('rgba(244,228,196,.9)', '#c8463a', ind);
    },
    surkaal: function () {
      var ind = '';
      for (var i = 0; i < 9; i++) ind += P('M' + (30 + (i * 13) % 40) + ',' + (46 + i * 4.6) + ' q8,-5 14,1 q6,5 12,-1', 'none', 2.6, ' stroke="' + (i % 2 ? '#e6ecb0' : '#cfe08a') + '"');
      return glas('rgba(238,240,200,.92)', '#5f8a3e', ind);
    },
    jordbaeris: function () { return is('#ff8fae', '#ffb6c8', P('M50,2 Q42,6 44,13 Q50,19 56,13 Q58,6 50,2 Z', '#e0283a', 1.6) + P('M46,4 L50,0 L54,4', 'none', 2, ' stroke="#4a9a30"')); },
    hindbaeris: function () { return is('#d85a8a', '#ee8fb0', Ci(46, 6, 3.4, '#b82a5a', 1.2) + Ci(53, 6, 3.4, '#b82a5a', 1.2) + Ci(49.5, 11, 3.4, '#c83a6a', 1.2)); },
    kirsebaeris: function () { return is('#a83a5a', '#d87a94', P('M50,10 Q52,2 60,0', 'none', 2, ' stroke="#5a7a2a"') + Ci(50, 11, 5.5, '#a81028', 1.6) + lys(48, 9, 1.6, 1)); },
    honningis: function () { return is('#f6dc8a', '#fbeab4', P('M36,18 Q44,24 50,16 Q56,24 64,18 Q62,28 56,26 Q50,34 44,26 Q38,28 36,18 Z', '#e0a020', 1.4)); },
    kylling: function () {
      return braet() + P('M24,58 Q18,36 40,28 Q62,22 70,40 L84,34 Q92,36 88,44 L74,52 Q70,70 48,70 Q30,70 24,58 Z', '#f0c48a') +
        P('M34,44 Q46,34 60,40', 'none', 3, ' stroke="rgba(255,255,255,.55)"') + Ci(87, 37, 4.4, '#fbf4e4', 1.6) + Ci(89, 44, 4, '#fbf4e4', 1.6);
    },
    oksekoed: function () {
      return braet() + P('M16,50 Q14,30 38,26 Q66,22 82,36 Q90,48 82,62 Q66,72 40,70 Q18,68 16,50 Z', '#b8323a') +
        P('M26,46 Q40,34 60,36 Q74,38 78,48', 'none', 5, ' stroke="#f4dcd0"') + P('M34,58 Q50,52 66,58', 'none', 2.4, ' stroke="#f4dcd0"') + lys(34, 38, 6, 3, -20);
    },
    lam: function () {
      var b = braet();
      [[30, 0], [52, -3], [72, 2]].forEach(function (q) { b += P('M' + (q[0] + 2) + ',' + (30 + q[1]) + ' L' + (q[0] + 6) + ',' + (12 + q[1]), 'none', 5, ' stroke="' + INK + '"') + P('M' + (q[0] + 2) + ',' + (30 + q[1]) + ' L' + (q[0] + 6) + ',' + (12 + q[1]), 'none', 2.4, ' stroke="#fbf4e4"') + E(q[0], 50 + q[1], 12, 17, '#c8585a') + E(q[0] - 1, 52 + q[1], 6, 9, '#e89a94', 1.2); });
      return b;
    },
    skinke: function () {
      return braet() + P('M20,56 Q14,32 38,24 Q62,18 74,36 L90,26 Q96,30 92,36 L80,48 Q78,70 50,72 Q26,72 20,56 Z', '#f0a0a4') +
        E(44, 48, 15, 13, '#fbd4cc', 1.8) + E(44, 48, 5, 4, '#fbf4e4', 1.4) + P('M26,36 Q40,26 58,28', 'none', 3, ' stroke="rgba(255,255,255,.5)"');
    },
    roeget_skinke: function () {
      return roeg() + braet() + P('M20,56 Q14,32 38,24 Q62,18 74,36 L90,26 Q96,30 92,36 L80,48 Q78,70 50,72 Q26,72 20,56 Z', '#a85a3a') +
        E(44, 48, 15, 13, '#e88a7a', 1.8) + E(44, 48, 5, 4, '#fbf4e4', 1.4) + P('M26,36 Q40,26 58,28', 'none', 3, ' stroke="rgba(255,255,255,.35)"') + P('M90,26 L96,14', 'none', 2, ' stroke="#8a6a3a"');
    },
    spegepoelse: function () {
      var b = braet() + P('M14,54 Q12,40 26,38 L64,34 Q72,34 72,48 Q72,62 64,62 L26,66 Q14,66 14,54 Z', '#8a2a2e');
      b += P('M14,52 L6,48 M14,56 L6,60', 'none', 2.2, ' stroke="#c8a060"') + E(70, 48, 7, 14, '#c84a4a', 2);
      [[68, 42], [72, 48], [68, 54], [71, 40], [70, 57]].forEach(function (q) { b += Ci(q[0], q[1], 1.5, '#fbe6dc', 0, NS); });
      b += E(86, 60, 7, 9, '#c84a4a', 1.8) + Ci(85, 57, 1.4, '#fbe6dc', 0, NS) + Ci(88, 62, 1.4, '#fbe6dc', 0, NS);
      return b + P('M24,44 Q40,40 58,40', 'none', 3, ' stroke="rgba(255,255,255,.3)"');
    },
    saltkoed: function () {
      var b = braet() + P('M18,52 Q16,34 40,30 Q66,26 80,38 Q88,50 80,62 Q64,70 40,68 Q20,66 18,52 Z', '#c8566a');
      b += P('M28,46 Q46,38 70,44', 'none', 2.4, ' stroke="#f4dcd0"') + P('M30,56 Q48,50 72,56', 'none', 2.4, ' stroke="#f4dcd0"');
      [[30, 24], [48, 18], [66, 22], [80, 28], [40, 40], [62, 50]].forEach(function (q) { b += R(q[0] - 2, q[1] - 2, 4, 4, 0.8, '#ffffff', 1); });
      return b;
    },
    roeget_lam: function () {
      return roeg() + braet() + P('M18,54 Q14,34 36,28 Q58,24 66,40 L84,30 Q92,32 90,40 L72,52 Q68,70 44,70 Q22,70 18,54 Z', '#8a4a34') +
        P('M28,42 Q40,32 56,36', 'none', 3, ' stroke="rgba(255,255,255,.35)"') + Ci(88, 34, 4.4, '#fbf4e4', 1.6) + P('M30,58 l6,-6 M42,62 l6,-6 M54,60 l6,-6', 'none', 1.6, ' stroke="#5a2a1a"');
    },
    roeget_kylling: function () {
      return roeg() + braet() + P('M24,58 Q18,36 40,28 Q62,22 70,40 L84,34 Q92,36 88,44 L74,52 Q70,70 48,70 Q30,70 24,58 Z', '#b8763a') +
        P('M34,44 Q46,34 60,40', 'none', 3, ' stroke="rgba(255,255,255,.4)"') + Ci(87, 37, 4.4, '#fbf4e4', 1.6) + Ci(89, 44, 4, '#fbf4e4', 1.6);
    }
  };
  KG.V318_ART = Object.keys(TEGN);

  var cache = {}, sprite0 = KG.ART.sprite;
  KG.ART.sprite = function (name, params) {
    var k = name === 'item' && params ? params.kind : null;
    if (!k || !TEGN[k]) return sprite0.apply(this, arguments);
    if (!cache[k]) { try { cache[k] = svg(TEGN[k]()); } catch (e) { return sprite0.apply(this, arguments); } }
    return cache[k];
  };
})();
