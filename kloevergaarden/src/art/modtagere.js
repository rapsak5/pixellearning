/* ============================================================
   KLØVERGÅRDEN · art/modtagere.js  (V3.01, del D)
   Tegninger i kode til bestillingerne og grøntkassen. Lægges efter dybde.js
   og pakker KG.ART.sprite ind, så de nye navne virker overalt (KG.put, KG.putFit, kort).

   modtager {kind}      rundt portræt: skole, bager, nabo, plejehjem, boernehave, koebmand
   saeson {kind}        lille mærke: sol (sommer, i sæson), blad (efterår), sne (vinter)
   groentkasse {fuld}   trækasse med grøntsager, der står på Gården. fuld 0 til 1
   icon {kind:'skrald'} skraldespand til at afvise en seddel
   icon {kind:'kasse'}  knap til grøntkassen
   ============================================================ */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var KG = root.KG = root.KG || {};
  var A = KG.ART; if (!A || !A.sprite || !A._lib) return;
  var L = A._lib, B = L.B, shade = L.shade, stab = L.stab;
  var prev = A.sprite;
  var INK = '#5b3a1e', HUD = '#f6c9a0', HUDD = '#d99a6c';

  /* fælles: et ansigt med øjne, kinder og smil. r er radius */
  function ansigt(b, x, y, r, o) {
    o = o || {};
    b.ell(x, y, r, r * 1.05, b.rad([[0, shade(o.hud || HUD, 0.12)], [1, o.hud ? shade(o.hud, -0.1) : HUDD]], 0.45, 0.35, 0.8), { s: INK, w: 1.6 });
    b.ell(x - r * 0.36, y - r * 0.05, r * 0.1, r * 0.13, '#2a1a10'); b.ell(x + r * 0.36, y - r * 0.05, r * 0.1, r * 0.13, '#2a1a10');
    b.circle(x - r * 0.33, y - r * 0.1, r * 0.035, '#ffffff'); b.circle(x + r * 0.39, y - r * 0.1, r * 0.035, '#ffffff');
    b.ell(x - r * 0.58, y + r * 0.28, r * 0.17, r * 0.11, '#f08a8a', { op: 0.6 }); b.ell(x + r * 0.58, y + r * 0.28, r * 0.17, r * 0.11, '#f08a8a', { op: 0.6 });
    b.path(b.P().M(x - r * 0.3, y + r * 0.3).Q(x, y + r * 0.62, x + r * 0.3, y + r * 0.3), 'none', { s: '#7a2a1a', w: r * 0.09 });
  }
  function bund(b, col) {
    b.circle(0, 0, 50, b.rad([[0, shade(col, 0.35)], [1, shade(col, -0.08)]], 0.45, 0.35, 0.75), { s: '#7a4a22', w: 4 });
  }
  function krop(b, col, kant) { b.path(b.P().M(-30, 48).Q(-30, 22, 0, 20).Q(30, 22, 30, 48).Z(), col, { s: kant || INK, w: 1.6 }); }

  function sModtager(p) {
    var k = p.kind || 'nabo', b = new B('modtager' + stab(p)), M = KG.MODTAGERE && KG.MODTAGERE[k], col = (M && M.farve) || '#e8e0d0';
    var clip = b.clip(function (c) { c.circle(0, 0, 48, '#000'); });
    bund(b, col);
    b.push({ clip: clip });
    switch (k) {
      case 'bager':
        krop(b, '#ffffff'); b.rect(-6, 24, 12, 24, 0, '#f0e8dc');
        ansigt(b, 0, 2, 20);
        b.path(b.P().M(-9, 13).Q(-4, 9, 0, 12).Q(4, 9, 9, 13).Q(4, 15, 0, 13.5).Q(-4, 15, -9, 13).Z(), '#6a3a1a');   // overskæg
        b.rect(-19, -20, 38, 8, 3, '#f4f0ea', { s: '#b8aa98', w: 1.2 });                                              // kokkehue
        b.blob([[-20, -20], [-24, -34], [-12, -44], [0, -40], [12, -46], [24, -34], [20, -20]], '#ffffff', { s: '#b8aa98', w: 1.4 });
        b.circle(15, 30, 3, '#e8d8b0'); b.circle(-14, 34, 2.4, '#e8d8b0');                                              // mel på forklædet
        break;
      case 'nabo':
        krop(b, '#4f9e3c'); b.path(b.P().M(-8, 20).L(0, 30).L(8, 20), 'none', { s: '#ffffff', w: 3 });
        b.blob([[-24, 6], [-26, -14], [-14, -26], [0, -28], [14, -26], [26, -14], [24, 6], [18, 16], [-18, 16]], '#8a4a20', { s: INK, w: 1.4 });   // hår
        ansigt(b, 0, 0, 19);
        b.path(b.P().M(-19, -6).Q(-14, -22, 0, -20).Q(14, -22, 19, -6).Q(10, -14, 0, -13).Q(-10, -14, -19, -6).Z(), '#8a4a20');               // pandehår
        b.circle(-16, 4, 2.6, '#ffd34d'); b.circle(16, 4, 2.6, '#ffd34d');   // øreringe
        break;
      case 'plejehjem':
        krop(b, '#9a7ad0'); b.path(b.P().M(-10, 21).Q(0, 28, 10, 21), 'none', { s: '#ffffff', w: 3 });
        b.circle(0, -24, 11, '#e4e4ea', { s: '#9a9aa8', w: 1.4 });   // knold
        b.blob([[-22, 6], [-24, -10], [-14, -22], [0, -24], [14, -22], [24, -10], [22, 6]], '#e4e4ea', { s: '#9a9aa8', w: 1.4 });
        ansigt(b, 0, 1, 18, { hud: '#f2c4a4' });
        b.circle(-6.5, 0, 6, 'none', { s: '#5b3a1e', w: 1.6 }); b.circle(6.5, 0, 6, 'none', { s: '#5b3a1e', w: 1.6 }); b.line([[-0.5, 0], [0.5, 0]], '#5b3a1e', 1.6);   // briller
        break;
      case 'boernehave':
        krop(b, '#f08a3a'); b.circle(-8, 34, 3, '#ffd34d'); b.circle(8, 40, 3, '#59c3ff');
        ansigt(b, 0, 6, 18);
        b.path(b.P().M(-20, -2).Q(-18, -26, 0, -26).Q(18, -26, 20, -2).Q(10, -10, 0, -10).Q(-10, -10, -20, -2).Z(), '#ffcf3a', { s: '#c08a10', w: 1.4 });   // kasket
        b.path(b.P().M(2, -8).Q(22, -12, 30, -2).Q(18, -3, 2, -4).Z(), '#ffb800', { s: '#c08a10', w: 1.2 });
        b.circle(0, -24, 3, '#d8383c');
        break;
      case 'skole':
        /* skolen med klokketårn og en grøn tavle i vinduet */
        b.rect(-60, 22, 120, 40, 0, '#7cc242');
        b.rect(-32, -6, 64, 36, 2, '#e8784a', { s: '#8a3a1a', w: 1.6 });
        b.poly([[-38, -6], [0, -26], [38, -6]], '#8a4a2a', { s: INK, w: 1.6 });
        b.rect(-8, -42, 16, 18, 1, '#e8784a', { s: '#8a3a1a', w: 1.4 }); b.poly([[-11, -42], [0, -52], [11, -42]], '#8a4a2a', { s: INK, w: 1.4 });
        b.path(b.P().M(-4, -27).Q(-4, -36, 0, -36).Q(4, -36, 4, -27).Z(), '#ffc93c', { s: '#b87a10', w: 1 });   // klokken
        b.rect(-26, 2, 18, 13, 1, '#2f5a3a', { s: '#fff6e0', w: 2 }); b.line([[-23, 6], [-13, 6]], '#ffffff', 1.2); b.line([[-23, 10], [-16, 10]], '#ffffff', 1.2);
        b.rect(10, 2, 14, 13, 1, '#bfe3f5', { s: '#fff6e0', w: 2 });
        b.rect(-6, 14, 12, 16, 1, '#5b3a1e');
        b.circle(28, 24, 6, '#4f9e3c'); b.circle(-30, 25, 5, '#4f9e3c');
        break;
      case 'koebmand':
        /* købmandens butik med stribet markise */
        b.rect(-60, 26, 120, 40, 0, '#c8b088');
        b.rect(-34, -14, 68, 44, 2, '#fff6e0', { s: INK, w: 1.6 });
        b.poly([[-38, -14], [0, -32], [38, -14]], '#d8383c', { s: '#8a1a1a', w: 1.6 });
        for (var i = 0; i < 6; i++) b.path(b.P().M(-36 + i * 12, -8).L(-24 + i * 12, -8).L(-24 + i * 12, 2).Q(-30 + i * 12, 7, -36 + i * 12, 2).Z(), i % 2 ? '#ffffff' : '#3f9a45', { s: '#2a5a2a', w: 0.8 });
        b.rect(-26, 8, 22, 16, 1, '#bfe3f5', { s: INK, w: 1.2 }); b.circle(-20, 20, 3, '#d8383c'); b.circle(-12, 20, 3, '#ffd34d');
        b.rect(6, 6, 16, 24, 1, '#7a4a2a', { s: INK, w: 1.2 }); b.circle(19, 19, 1.4, '#ffc93c');
        b.rect(-30, 26, 18, 6, 1, '#a8784a'); b.circle(-26, 25, 3, '#f08a3a'); b.circle(-19, 25, 3, '#7cc242');
        break;
    }
    b.pop();
    b.circle(0, 0, 48.5, 'none', { s: '#7a4a22', w: 4 });
    return b.done({ box: [-51, -51, 51, 51], pad: 1 });
  }

  function sSaeson(p) {
    var k = p.kind || 'sol', b = new B('saeson' + stab(p)), i;
    if (k === 'sol') {
      b.circle(0, 0, 30, '#fff3b0', { s: '#e8a21a', w: 3 });
      for (i = 0; i < 10; i++) { var a = i * Math.PI / 5; b.line([[Math.cos(a) * 15, Math.sin(a) * 15], [Math.cos(a) * 23, Math.sin(a) * 23]], '#f39c1f', 4); }
      b.circle(0, 0, 11, '#ffd43a', { s: '#f39c1f', w: 2.4 });
      b.path(b.P().M(8, 12).Q(24, 8, 26, 24).Q(12, 28, 8, 12).Z(), '#4f9e3c', { s: '#2f6a2a', w: 1.4 });   // et lille blad: frisk fra marken
    } else if (k === 'blad') {
      b.circle(0, 0, 30, '#ffe2bd', { s: '#d27a1c', w: 3 });
      b.path(b.P().M(-16, 16).Q(-18, -14, 16, -18).Q(18, 14, -16, 16).Z(), '#e07a1a', { s: '#9a4a10', w: 2 });
      b.line([[-16, 16], [12, -12]], '#9a4a10', 2);
    } else {
      b.circle(0, 0, 30, '#e6f3ff', { s: '#59b4ea', w: 3 });
      for (i = 0; i < 6; i++) { var c = Math.cos(i * Math.PI / 3), s = Math.sin(i * Math.PI / 3); b.line([[0, 0], [c * 20, s * 20]], '#59b4ea', 4); b.line([[c * 11 - s * 5, s * 11 + c * 5], [c * 14, s * 14], [c * 11 + s * 5, s * 11 - c * 5]], '#59b4ea', 3); }
    }
    return b.done();
  }

  /* grøntkassen står på jorden: anker i bunden midt for. Mål i flise-enheder (64 = én flise) */
  function sKasse(p) {
    var b = new B('groentkasse' + stab(p)), f = Math.max(0, Math.min(1, p.fuld == null ? 0.6 : p.fuld)), WD = '#c8894a', WDD = '#8a5226', WDL = '#e0a868';
    b.shadow(6, 4, 58, 14, 0.3);
    /* kassen set lidt fra siden: bagkant og højre side */
    b.poly([[-46, -8], [-32, -20], [60, -20], [46, -8]], shade(WD, -0.45), { s: WDD, w: 1.4 });
    b.poly([[46, -8], [60, -20], [60, 10], [46, 22]], shade(WD, -0.2), { s: WDD, w: 1.6 });
    b.line([[46, 3], [60, -8]], WDD, 1.2); b.line([[46, 13], [60, 1]], WDD, 1.2);
    /* grøntsager, der stikker op. Flere, jo fyldigere kassen er */
    var top = -22 - f * 14;
    b.path(b.P().M(-30, -8).Q(-34, top - 16, -26, top - 22).Q(-24, top - 8, -22, -8).Z(), '#4f9e3c', { s: '#2f6a2a', w: 1 });   // gulerodstop
    b.path(b.P().M(-24, -8).Q(-20, top - 18, -14, top - 14).Q(-16, top - 4, -16, -8).Z(), '#7cc552', { s: '#2f6a2a', w: 1 });
    b.circle(-6, top + 4, 13, b.rad([[0, '#a8e070'], [1, '#4f9e3c']], 0.4, 0.35, 0.8), { s: '#2f6a2a', w: 1.2 });   // kål
    b.path(b.P().M(-12, top + 2).Q(-6, top - 6, 0, top + 2), 'none', { s: '#2f6a2a', w: 1 });
    b.circle(12, top + 8, 8, b.rad([[0, '#ff7a6a'], [1, '#c8262a']], 0.35, 0.3, 0.8), { s: '#8a1a1a', w: 1 });   // æble
    b.line([[12, top], [13, top - 4]], '#6a3a1a', 1.6);
    b.circle(24, top + 10, 7, b.rad([[0, '#ffe08a'], [1, '#d89a32']], 0.35, 0.3, 0.8), { s: '#8a5a1a', w: 1 });   // løg
    if (f > 0.5) { b.circle(32, top + 14, 6, '#d8383c', { s: '#8a1a1a', w: 1 }); b.circle(-36, top + 16, 6, '#c89a5a', { s: '#7a5a2a', w: 1 }); }
    /* forvæg med brædder */
    b.poly([[-46, -8], [46, -8], [42, 22], [-42, 22]], b.lin([WDL, WD]), { s: WDD, w: 2 });
    b.line([[-45, 2], [45, 2]], WDD, 1.4); b.line([[-44, 12], [44, 12]], WDD, 1.4);
    b.rect(-6, -2, 12, 8, 2, shade(WD, -0.35));   // håndtag
    /* et lille skilt med et kløverblad: økologisk fra gården */
    b.rect(18, 4, 20, 14, 3, '#fff6e0', { s: WDD, w: 1.2 });
    [[0, -3.4], [-3.4, 0], [3.4, 0]].forEach(function (q) { b.circle(28 + q[0], 11 + q[1], 3.2, '#3f9a45'); });
    b.line([[28, 12], [29.5, 16]], '#2f6a2a', 1.2);
    return b.done();
  }

  function sIkon(p) {
    var b = new B('dicon' + stab(p));
    if (p.kind === 'skrald') {
      b.rect(-17, -14, 34, 38, 5, '#fff8e8', { s: INK, w: 5 });
      b.line([[-7, -6], [-7, 16]], INK, 3.5); b.line([[0, -6], [0, 16]], INK, 3.5); b.line([[7, -6], [7, 16]], INK, 3.5);
      b.rect(-23, -22, 46, 8, 3, '#fff8e8', { s: INK, w: 5 });
      b.rect(-7, -29, 14, 7, 2, '#fff8e8', { s: INK, w: 4 });
    } else {
      b.poly([[-26, -6], [26, -6], [22, 22], [-22, 22]], '#e0a868', { s: INK, w: 5 });
      b.line([[-24, 6], [24, 6]], INK, 3);
      b.path(b.P().M(-16, -6).Q(-20, -24, -12, -28).Q(-10, -16, -10, -6).Z(), '#7cc552', { s: INK, w: 3 });
      b.circle(4, -12, 10, '#7cc552', { s: INK, w: 3 });
      b.circle(18, -10, 7, '#ef5a54', { s: INK, w: 3 });
    }
    return b.done();
  }

  var NYE = { modtager: sModtager, saeson: sSaeson, groentkasse: sKasse }, cache = {};
  A.sprite = function (name, params) {
    var fn = NYE[name] || (name === 'icon' && params && (params.kind === 'skrald' || params.kind === 'kasse') ? sIkon : null);
    if (!fn) return prev.apply(this, arguments);
    var key = name + stab(params || {});
    if (cache[key]) return cache[key];
    var o = fn(Object.assign({}, params || {})), png = A.pngFra ? A.pngFra(name, params || {}, o) : null;   // V3.02: Geminis billede, når det findes
    return (cache[key] = png || o);
  };
  if (Array.isArray(A.names)) A.names.push('modtager', 'saeson', 'groentkasse');
})();
