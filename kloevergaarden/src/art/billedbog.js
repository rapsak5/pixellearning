/* Kløvergården: billedbog v3 (KG.ART)
 * Lægges oven på art.js. To ting:
 * 1. Landmanden er tegnet om som malet 2D (bud 1 fra avatar-labbet) og kan alle figurbyggerens valg:
 *    hud, seks frisurer, hårfarve, hat, trøje (ternet), overalls, støvler, biavlerdragt og regntøj.
 * 2. Alle tegninger får en sort streg rundt om. Figuren får en tyndere streg end resten.
 * Ikoner, faner og varer får ingen streg, så knapperne er skarpe som før.
 */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var KG = root.KG = root.KG || {};
  var A = KG.ART;
  if (!A || !A.sprite) return;
  var orig = A.sprite;

  /* ---------- farver ---------- */
  function rgb(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join(''); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function hex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; })); }
  function sh(c, t) { return t < 0 ? mix(c, '#1a0f08', -t) : mix(c, '#ffffff', t); }
  function lum(c) { var x = rgb(c); return (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

  var LOOK0 = { skin: ['#f6c9a0', '#e2a67a'], hair: '#7a4a2a', style: 'kroeller', hat: 'ingen', hatcol: '#f2c450', shirt: '#5cb646', pants: '#4a7fd4', boots: '#ffcf2e', iris: '#4a7aa8' };

  function ringlet(x0, y0, len, w, ph, drift, C, out) {
    var pts = [], per = w * 1.25;
    for (var t = 0; t <= len; t += 2) {
      var taper = 1 - Math.pow(t / len, 3) * 0.35;
      pts.push([x0 + Math.sin(t / per * Math.PI + ph) * w * 0.32 * taper + drift * t, y0 + t]);
    }
    var P = function (dx, dy) { return 'M' + pts.map(function (p) { return (p[0] + dx).toFixed(1) + ' ' + (p[1] + dy).toFixed(1); }).join(' L'); };
    out.push('<path d="' + P(0, 0) + '" stroke="' + C.hairOl + '" stroke-width="' + (w + 4) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    out.push('<path d="' + P(0, 0) + '" stroke="' + C.hair + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    out.push('<path d="' + P(w * 0.2, 1) + '" stroke="' + C.hairSh + '" stroke-width="' + (w * 0.42) + '" fill="none" stroke-linecap="round" opacity=".85"/>');
    out.push('<path d="' + P(-w * 0.2, 0) + '" stroke="' + C.hairLt + '" stroke-width="' + (w * 0.2) + '" fill="none" stroke-linecap="round" stroke-dasharray="' + (per * 0.55).toFixed(1) + ' ' + (per * 0.75).toFixed(1) + '" stroke-dashoffset="' + (ph * 5).toFixed(1) + '" opacity=".9"/>');
  }

  /* ---------- figuren: viewBox 40 20 320 620, fødderne i (200, 620) ---------- */
  function figur(L, o) {
    o = o || {};
    L = Object.assign({}, LOOK0, L || {});
    var id = 'f' + hash(JSON.stringify(L) + JSON.stringify(o));
    var skin = Array.isArray(L.skin) ? L.skin : [L.skin, sh(L.skin, -0.12)];
    var outfit = L.outfit, hat = o.nisse ? 'nisse' : (L.hat || 'ingen');
    var shirt = L.shirt, pants = L.pants, boots = L.boots, glove = null, plaid = true, coat = null;
    if (outfit === 'biavler') { shirt = '#f6f4ec'; pants = '#f1eee4'; glove = '#f0d878'; plaid = false; if (!o.nisse) hat = 'biavler'; }
    if (outfit === 'regntoej') { coat = L.coat || '#ffcf2e'; if (!o.nisse) { hat = 'sydvest'; L.hatcol = coat; } }
    var light = lum(skin[0]) > 0.62;
    var C = {
      skin: skin[0], skinSh: skin[1], skinDeep: sh(skin[1], -0.18), skinOl: sh(skin[1], -0.5), rim: sh(skin[0], 0.6),
      hair: L.hair, hairSh: sh(L.hair, -0.38), hairLt: sh(L.hair, 0.32), hairOl: sh(L.hair, -0.62),
      pA: shirt, pB: sh(shirt, -0.32), pC: '#f2ead2', pD: '#e0b23a', shirtOl: sh(shirt, -0.62), shirtSh: sh(shirt, -0.55),
      den: pants, denSh: sh(pants, -0.3), denLt: sh(pants, 0.3), denOl: sh(pants, -0.62), stitch: outfit === 'biavler' ? '#c8c0a8' : '#f0a83a',
      boot: boots, bootSh: sh(boots, -0.2), bootLt: sh(boots, 0.6), bootOl: sh(boots, -0.55), sole: '#5a3e2a',
      ink: '#2a140c', iris: L.iris || '#4a7aa8', olw: 2.6
    };
    var hc = L.hatcol || '#f2c450';
    var ol = function (c, w) { return ' stroke="' + c + '" stroke-width="' + (w || C.olw) + '" stroke-linejoin="round"'; };
    var u = function (n) { return 'url(#' + id + n + ')'; };
    var out = [];
    var HEAD = 'M128 182 C126 122 160 100 200 100 C240 100 274 122 272 182 C272 230 248 268 200 270 C152 268 128 230 128 182 Z';
    var SHIRT = 'M128 314 C138 294 168 287 200 291 C232 287 262 294 272 314 L270 420 L130 420 Z';
    var BIB = 'M160 330 L240 330 C242 360 244 390 246 412 L154 412 C156 390 158 360 160 330 Z';
    var PANTS = 'M138 404 L262 404 C268 450 270 500 268 548 L208 548 L205 468 L195 468 L192 548 L132 548 C130 500 132 450 138 404 Z';
    var COAT = 'M126 312 C138 292 168 286 200 290 C232 286 262 292 274 312 L286 484 Q200 498 114 484 Z';
    function boot(x) { return 'M' + (x + 2) + ' 560 L' + (x + 56) + ' 560 L' + (x + 59) + ' 604 Q' + (x + 60) + ' 618 ' + (x + 44) + ' 619 L' + (x + 14) + ' 619 Q' + (x - 2) + ' 618 ' + (x - 1) + ' 604 Z'; }

    // ---------- defs ----------
    out.push('<defs>');
    out.push('<pattern id="' + id + 'plaid" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)"><rect width="44" height="44" fill="' + C.pA + '"/>' +
      (plaid ? '<rect y="16" width="44" height="12" fill="' + C.pB + '" opacity=".6"/><rect x="16" width="12" height="44" fill="' + C.pB + '" opacity=".6"/>' +
        '<rect y="4" width="44" height="2" fill="' + C.pC + '" opacity=".85"/><rect x="4" width="2" height="44" fill="' + C.pC + '" opacity=".85"/>' +
        '<rect y="36" width="44" height="1.4" fill="' + C.pD + '"/><rect x="36" width="1.4" height="44" fill="' + C.pD + '"/>' : '<rect y="0" width="44" height="1" fill="#d8d2c2" opacity=".5"/>') + '</pattern>');
    out.push('<pattern id="' + id + 'twill" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="' + C.den + '"/><rect width="6" height="1.6" fill="' + C.denLt + '" opacity=".28"/><rect y="3" width="6" height="0.8" fill="' + C.denSh + '" opacity=".35"/></pattern>');
    out.push('<pattern id="' + id + 'straw" width="14" height="8" patternUnits="userSpaceOnUse"><rect width="14" height="8" fill="' + hc + '"/><path d="M0 4 Q3.5 0 7 4 T14 4" stroke="' + sh(hc, -0.3) + '" stroke-width="1.1" fill="none" opacity=".6"/><path d="M0 7 Q3.5 3 7 7 T14 7" stroke="' + sh(hc, 0.45) + '" stroke-width=".9" fill="none" opacity=".7"/></pattern>');
    out.push('<radialGradient id="' + id + 'skin" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="' + C.rim + '" stop-opacity=".5"/><stop offset=".35" stop-color="' + C.skin + '"/><stop offset="1" stop-color="' + C.skinSh + '"/></radialGradient>');
    out.push('<radialGradient id="' + id + 'blush"><stop offset="0" stop-color="#f06a6a" stop-opacity="' + (light ? 0.5 : 0.3) + '"/><stop offset="1" stop-color="#f06a6a" stop-opacity="0"/></radialGradient>');
    out.push('<radialGradient id="' + id + 'iris" cx=".45" cy=".65" r=".6"><stop offset="0" stop-color="' + sh(C.iris, 0.5) + '"/><stop offset=".55" stop-color="' + C.iris + '"/><stop offset="1" stop-color="' + sh(C.iris, -0.6) + '"/></radialGradient>');
    out.push('<linearGradient id="' + id + 'shade" x1="0" x2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0a20" stop-opacity=".32"/></linearGradient>');
    out.push('<linearGradient id="' + id + 'rimL" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".08" stop-color="#fff" stop-opacity="0"/></linearGradient>');
    out.push('<linearGradient id="' + id + 'boot" x1="0" x2="1"><stop offset="0" stop-color="' + C.bootLt + '"/><stop offset=".25" stop-color="' + C.boot + '"/><stop offset="1" stop-color="' + C.bootSh + '"/></linearGradient>');
    out.push('<linearGradient id="' + id + 'hair" x1="0" x2="1"><stop offset="0" stop-color="' + C.hairLt + '"/><stop offset=".3" stop-color="' + C.hair + '"/><stop offset="1" stop-color="' + C.hairSh + '"/></linearGradient>');
    out.push('<radialGradient id="' + id + 'gold" cx=".35" cy=".3"><stop offset="0" stop-color="#fff8d0"/><stop offset=".5" stop-color="#ffd44a"/><stop offset="1" stop-color="#b8860a"/></radialGradient>');
    out.push('<filter id="' + id + 'soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5"/></filter>');
    out.push('<filter id="' + id + 'blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>');
    out.push('<clipPath id="' + id + 'cHead"><path d="' + HEAD + '"/></clipPath><clipPath id="' + id + 'cShirt"><path d="' + SHIRT + '"/></clipPath>');
    out.push('<clipPath id="' + id + 'cPants"><path d="' + PANTS + '"/></clipPath><clipPath id="' + id + 'cBib"><path d="' + BIB + '"/></clipPath><clipPath id="' + id + 'cCoat"><path d="' + COAT + '"/></clipPath>');
    out.push('</defs>');

    if (!o.head) out.push('<ellipse cx="200" cy="621" rx="108" ry="15" fill="#2a3a10" opacity=".28" filter="' + u('blur8') + '"/>');
    out.push(o.flip ? '<g transform="translate(400 0) scale(-1 1)">' : '<g>');

    // ---------- hår bagved ----------
    var st = L.style || 'kort';
    if (st === 'kroeller') {
      out.push('<path d="M126 150 C110 200 104 260 112 330 L288 330 C296 260 290 200 274 150 Z" fill="' + C.hairSh + '"' + ol(C.hairOl) + '/>');
      [[116, 160, 160, 26, 0, -0.08], [134, 176, 168, 24, 1.4, -0.05], [104, 196, 120, 22, 2.2, -0.02], [282, 160, 160, 26, 2.4, 0.08], [264, 176, 168, 24, 0.6, 0.05], [296, 196, 120, 22, 1.2, 0.02], [150, 190, 140, 20, 1.9, -0.02], [250, 190, 140, 20, 0.2, 0.02]]
        .forEach(function (l) { ringlet(l[0], l[1], l[2], l[3], l[4], l[5], C, out); });
    } else if (st === 'langt') {
      out.push('<path d="M124 150 C106 220 106 300 114 352 Q160 364 200 360 Q240 364 286 352 C294 300 294 220 276 150 Z" fill="' + u('hair') + '"' + ol(C.hairOl) + '/>');
      [130, 146, 254, 270].forEach(function (x, i) { out.push('<path d="M' + x + ' 190 Q' + (x + (i < 2 ? -8 : 8)) + ' 270 ' + (x + (i < 2 ? -4 : 4)) + ' 348" stroke="' + (i % 2 ? C.hairLt : C.hairSh) + '" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>'); });
    } else if (st === 'fletninger') {
      [[132, -1], [268, 1]].forEach(function (b) {
        for (var k = 0; k < 7; k++) {
          var y = 206 + k * 19, x = b[0] + b[1] * (k * 1.5), r = 15 - k * 0.6;
          out.push('<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 0.9) + '" fill="' + u('hair') + '"' + ol(C.hairOl, 2.2) + '/><path d="M' + (x - r * 0.7) + ' ' + (y - 2) + ' Q' + x + ' ' + (y + r * 0.6) + ' ' + (x + r * 0.7) + ' ' + (y - 2) + '" stroke="' + C.hairSh + '" stroke-width="2.4" fill="none"/>');
        }
        var ex = b[0] + b[1] * 10, ey = 342;
        out.push('<path d="M' + (ex - 14) + ' ' + (ey - 8) + ' L' + (ex + 14) + ' ' + (ey + 8) + ' L' + (ex + 14) + ' ' + (ey - 8) + ' L' + (ex - 14) + ' ' + (ey + 8) + ' Z" fill="#e0343a"' + ol('#8a1420', 2) + '/><circle cx="' + ex + '" cy="' + ey + '" r="4" fill="#c02a30"/>');
        out.push('<path d="M' + (ex - 6) + ' ' + (ey + 4) + ' Q' + ex + ' ' + (ey + 28) + ' ' + (ex + 6) + ' ' + (ey + 4) + ' Z" fill="' + C.hair + '"' + ol(C.hairOl, 2) + '/>');
      });
    } else if (st === 'pufler') {
      [[140, 104], [260, 104]].forEach(function (p) {
        out.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="30" fill="' + u('hair') + '"' + ol(C.hairOl) + '/><path d="M' + (p[0] - 18) + ' ' + (p[1] - 6) + ' Q' + p[0] + ' ' + (p[1] - 22) + ' ' + (p[0] + 18) + ' ' + (p[1] - 6) + '" stroke="' + C.hairLt + '" stroke-width="3" fill="none" opacity=".8"/>');
      });
    }

    if (!o.head) {
      // ---------- ben, bukser, støvler ----------
      [134, 208].forEach(function (x) {
        out.push('<path d="' + boot(x) + '" fill="' + u('boot') + '"' + ol(C.bootOl) + '/>');
        out.push('<path d="M' + (x + 10) + ' 570 Q' + (x + 8) + ' 590 ' + (x + 11) + ' 606" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6" fill="none"/><circle cx="' + (x + 44) + '" cy="572" r="2.5" fill="#fff" opacity=".7"/>');
        out.push('<path d="M' + (x - 2) + ' 611 Q' + (x + 29) + ' 616 ' + (x + 60) + ' 611 L' + (x + 59) + ' 619 Q' + (x + 29) + ' 625 ' + (x - 1) + ' 619 Z" fill="' + C.sole + '"/>');
        [[6, 604, 4], [14, 609, 2.6], [40, 606, 3.2], [50, 600, 2], [24, 612, 2.2]].forEach(function (m) { out.push('<circle cx="' + (x + m[0]) + '" cy="' + m[1] + '" r="' + m[2] + '" fill="#6a4a2a" opacity=".7"/>'); });
      });
      out.push('<path d="' + PANTS + '" fill="' + u('twill') + '"' + ol(C.denOl) + '/>');
      out.push('<g clip-path="' + u('cPants') + '"><rect x="130" y="400" width="140" height="150" fill="' + u('shade') + '"/>');
      out.push('<path d="M196 460 L205 460 L210 552 L190 552 Z" fill="' + C.denSh + '" opacity=".6" filter="' + u('soft') + '"/>');
      out.push('<g stroke="' + C.denSh + '" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"><path d="M144 480 Q156 486 168 480"/><path d="M150 492 Q160 496 172 490"/><path d="M232 482 Q244 488 256 480"/><path d="M228 494 Q240 498 252 492"/></g>');
      out.push('<g stroke="' + C.stitch + '" stroke-width="1.4" fill="none" stroke-dasharray="4 3" opacity=".9"><path d="M200 410 L200 466"/><path d="M148 420 Q152 440 143 452"/><path d="M252 420 Q248 440 257 452"/></g></g>');
      [[132, 192], [208, 268]].forEach(function (c) {
        out.push('<path d="M' + c[0] + ' 536 L' + c[1] + ' 536 L' + (c[1] + 2) + ' 560 L' + (c[0] - 2) + ' 560 Z" fill="' + C.denLt + '"' + ol(C.denOl) + '/>');
        out.push('<path d="M' + (c[0] + 2) + ' 544 L' + (c[1] - 1) + ' 544" stroke="' + C.stitch + '" stroke-width="1.4" stroke-dasharray="4 3"/>');
      });
    }

    // ---------- arme, krop ----------
    var handFill = glove || C.skin, handOl = glove ? sh(glove, -0.5) : C.skinOl;
    function sleeve(d, sd) {
      out.push('<path d="' + d + '" stroke="' + (coat ? sh(coat, -0.55) : C.shirtOl) + '" stroke-width="' + (36 + C.olw * 2) + '" fill="none" stroke-linecap="round"/>');
      out.push('<path d="' + d + '" stroke="' + (coat || u('plaid')) + '" stroke-width="36" fill="none" stroke-linecap="round"/>');
      out.push('<path d="' + sd + '" stroke="' + (coat ? sh(coat, -0.3) : C.shirtSh) + '" stroke-width="10" fill="none" stroke-linecap="round" opacity=".45"/>');
    }
    function handDown(s) {
      // s = 1 for venstre side af billedet, -1 for højre
      var t = function (x) { return s > 0 ? x : 400 - x; };
      out.push('<path d="M' + t(100) + ' 430 Q' + t(120) + ' 424 ' + t(140) + ' 432 L' + t(140) + ' 448 Q' + t(120) + ' 442 ' + t(100) + ' 448 Z" fill="' + (coat || C.pA) + '"' + ol(coat ? sh(coat, -0.55) : C.shirtOl) + '/>');
      out.push('<g' + ol(handOl) + ' fill="' + handFill + '"><path d="M' + t(104) + ' 446 C' + t(98) + ' 462 ' + t(102) + ' 480 ' + t(112) + ' 488 C' + t(120) + ' 494 ' + t(134) + ' 492 ' + t(138) + ' 482 C' + t(142) + ' 470 ' + t(140) + ' 456 ' + t(138) + ' 446 Z"/>' +
        '<path d="M' + t(104) + ' 452 C' + t(96) + ' 458 ' + t(94) + ' 468 ' + t(98) + ' 472 C' + t(102) + ' 474 ' + t(106) + ' 468 ' + t(108) + ' 462 Z"/></g>');
      out.push('<g stroke="' + handOl + '" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M' + t(116) + ' 488 Q' + t(118) + ' 478 ' + t(116) + ' 470"/><path d="M' + t(124) + ' 490 Q' + t(126) + ' 480 ' + t(124) + ' 470"/><path d="M' + t(131) + ' 486 Q' + t(133) + ' 478 ' + t(131) + ' 468"/></g>');
    }
    if (!o.head) {
      sleeve('M138 322 Q112 372 120 436', 'M150 330 Q128 372 134 430');
      handDown(1);
      if (!o.wave) { sleeve('M262 322 Q288 372 280 436', 'M274 330 Q296 372 290 430'); handDown(-1); }
    }
    if (coat) {
      out.push('<path d="' + COAT + '" fill="' + coat + '"' + ol(sh(coat, -0.55)) + '/>');
      out.push('<g clip-path="' + u('cCoat') + '"><rect x="110" y="286" width="180" height="210" fill="' + u('shade') + '"/></g>');
      out.push('<path d="M200 296 L200 490" stroke="' + sh(coat, -0.45) + '" stroke-width="2.4"/>');
      [330, 372, 414, 456].forEach(function (y) { out.push('<rect x="206" y="' + (y - 4) + '" width="16" height="7" rx="3" fill="#8a5a20"/>'); });
      out.push('<rect x="140" y="420" width="38" height="28" rx="4" fill="' + sh(coat, -0.08) + '"' + ol(sh(coat, -0.55), 1.6) + '/>');
      out.push('<path d="M184 288 L160 302 L178 322 L199 300 Z M216 288 L240 302 L222 322 L201 300 Z" fill="' + sh(coat, -0.1) + '"' + ol(sh(coat, -0.55)) + '/>');
    } else {
      out.push('<path d="' + SHIRT + '" fill="' + u('plaid') + '"' + ol(C.shirtOl) + '/>');
      out.push('<g clip-path="' + u('cShirt') + '"><rect x="128" y="286" width="146" height="140" fill="' + u('shade') + '"/><path d="M170 290 Q200 312 230 290 L230 300 Q200 326 170 300 Z" fill="' + C.shirtSh + '" opacity=".5" filter="' + u('soft') + '"/></g>');
      out.push('<path d="M184 286 L156 300 L176 322 L199 300 Z" fill="' + C.pA + '"' + ol(C.shirtOl) + '/><path d="M216 286 L244 300 L224 322 L201 300 Z" fill="' + C.pA + '"' + ol(C.shirtOl) + '/>');
      if (!o.head) {
        out.push('<path d="' + BIB + '" fill="' + u('twill') + '"' + ol(C.denOl) + '/>');
        out.push('<g clip-path="' + u('cBib') + '"><rect x="150" y="326" width="100" height="90" fill="' + u('shade') + '"/></g>');
        out.push('<path d="M164 336 L236 336 C238 362 240 388 241 406 L159 406 C160 388 162 362 164 336 Z" stroke="' + C.stitch + '" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>');
        out.push('<rect x="181" y="354" width="38" height="32" rx="4" fill="' + C.den + '"' + ol(C.denOl, 1.6) + '/><rect x="184" y="357" width="32" height="26" rx="3" stroke="' + C.stitch + '" stroke-width="1.3" stroke-dasharray="3.5 2.5" fill="none"/>');
        if (outfit !== 'biavler') out.push('<path d="M206 356 L210 340 L214 356 Z" fill="#f07a2a"' + ol('#8a3a10', 1.4) + '/><path d="M210 340 Q206 330 202 328 M210 340 Q211 329 213 326 M210 340 Q215 331 219 330" stroke="#3a9a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>');
        [[166, 1], [234, -1]].forEach(function (s) {
          var x = s[0], k = s[1], d = 'M' + x + ' 336 L' + (x - k * 12) + ' 298 L' + (x - k * 18) + ' 290';
          out.push('<path d="' + d + '" stroke="' + C.denOl + '" stroke-width="' + (14 + C.olw * 2) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="' + C.den + '" stroke-width="14" fill="none" stroke-linecap="round"/>');
          out.push('<circle cx="' + x + '" cy="338" r="7.5" fill="' + u('gold') + '"' + ol('#b8860a', 1.4) + '/>');
        });
      }
    }

    // ---------- hals og hoved ----------
    out.push('<path d="M184 252 L184 292 Q200 302 216 292 L216 252 Z" fill="' + C.skinSh + '"' + ol(C.skinOl) + '/>');
    out.push('<path d="M184 262 Q200 282 216 262 L216 252 L184 252 Z" fill="' + C.skinDeep + '" opacity=".5"/>');
    [[128, 196], [272, 196]].forEach(function (e, i) {
      out.push('<ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="12" ry="18" fill="' + (i ? C.skinSh : C.skin) + '"' + ol(C.skinOl) + '/><path d="M' + (e[0] + (i ? 3 : -3)) + ' 186 Q' + (e[0] + (i ? -4 : 4)) + ' 196 ' + (e[0] + (i ? 2 : -2)) + ' 206" stroke="' + C.skinDeep + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>');
    });
    out.push('<path d="' + HEAD + '" fill="' + u('skin') + '"' + ol(C.skinOl) + '/>');
    out.push('<g clip-path="' + u('cHead') + '"><path d="M246 104 C300 160 290 250 206 276 L320 300 L320 90 Z" fill="' + C.skinSh + '" opacity=".7" filter="' + u('soft') + '"/>');
    out.push('<path d="M150 262 Q200 282 250 262 L250 280 L150 280 Z" fill="' + C.skinDeep + '" opacity=".35" filter="' + u('soft') + '"/>');
    out.push('<path d="' + HEAD + '" fill="none" stroke="' + u('rimL') + '" stroke-width="10"/></g>');
    out.push('<circle cx="158" cy="224" r="22" fill="' + u('blush') + '"/><circle cx="242" cy="224" r="22" fill="' + u('blush') + '"/>');
    if (light) [[183, 210], [188, 216], [178, 217], [212, 210], [217, 216], [222, 210], [165, 213], [235, 213]].forEach(function (f) { out.push('<circle cx="' + f[0] + '" cy="' + f[1] + '" r="1.5" fill="' + C.skinDeep + '" opacity=".7"/>'); });
    // øjne
    [172, 228].forEach(function (cx, i) {
      var cy = 192, s = i ? 1 : -1;
      var eye = 'M' + (cx - 17) + ' ' + cy + ' C' + (cx - 15) + ' ' + (cy - 17) + ' ' + (cx + 15) + ' ' + (cy - 17) + ' ' + (cx + 17) + ' ' + cy + ' C' + (cx + 14) + ' ' + (cy + 15) + ' ' + (cx - 14) + ' ' + (cy + 15) + ' ' + (cx - 17) + ' ' + cy + ' Z';
      out.push('<clipPath id="' + id + 'ce' + i + '"><path d="' + eye + '"/></clipPath><path d="' + eye + '" fill="#fffaf4"/>');
      out.push('<g clip-path="' + u('ce' + i) + '"><circle cx="' + (cx + 1) + '" cy="' + (cy + 2) + '" r="12" fill="' + u('iris') + '"/><circle cx="' + (cx + 1) + '" cy="' + (cy + 3) + '" r="5.6" fill="#120a06"/>' +
        '<path d="M' + (cx - 20) + ' ' + (cy - 14) + ' Q' + cx + ' ' + (cy - 4) + ' ' + (cx + 20) + ' ' + (cy - 14) + ' L' + (cx + 20) + ' ' + (cy - 20) + ' L' + (cx - 20) + ' ' + (cy - 20) + ' Z" fill="' + C.skinDeep + '" opacity=".35"/></g>');
      out.push('<circle cx="' + (cx + 5) + '" cy="' + (cy - 3) + '" r="3.6" fill="#fff"/><circle cx="' + (cx - 3) + '" cy="' + (cy + 7) + '" r="1.6" fill="#fff" opacity=".85"/>');
      out.push('<path d="M' + (cx - 18) + ' ' + (cy + 1) + ' C' + (cx - 15) + ' ' + (cy - 18) + ' ' + (cx + 15) + ' ' + (cy - 18) + ' ' + (cx + 18) + ' ' + (cy + 1) + '" stroke="' + C.ink + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>');
      var ox = cx + s * 17, oy = cy - 2;
      out.push('<path d="M' + ox + ' ' + oy + ' l' + (s * 6) + ' -5 M' + (ox - s * 3) + ' ' + (oy - 6) + ' l' + (s * 5) + ' -6" stroke="' + C.ink + '" stroke-width="2.4" stroke-linecap="round"/>');
      out.push('<path d="M' + (cx - s * 18) + ' ' + (cy - 26) + ' Q' + (cx + s * 2) + ' ' + (cy - 38) + ' ' + (cx + s * 20) + ' ' + (cy - 28) + ' Q' + (cx + s * 2) + ' ' + (cy - 33) + ' ' + (cx - s * 18) + ' ' + (cy - 23) + ' Z" fill="' + (st === 'skaeg' ? C.hair : C.hairSh) + '"/>');
    });
    out.push('<path d="M199 205 Q193 219 199 224 Q206 226 209 220" stroke="' + C.skinOl + '" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M203 208 Q209 216 206 222" stroke="' + C.skinSh + '" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/><circle cx="198" cy="216" r="2" fill="#fff" opacity=".6"/>');
    var M = 'M178 236 Q200 244 222 236 Q216 260 200 261 Q184 260 178 236 Z';
    out.push('<clipPath id="' + id + 'cm"><path d="' + M + '"/></clipPath><path d="' + M + '" fill="#7c1e26"/><g clip-path="' + u('cm') + '"><rect x="176" y="232" width="48" height="10" fill="#fff8f0"/><ellipse cx="200" cy="262" rx="14" ry="10" fill="#ee6f78"/></g>');
    out.push('<path d="' + M + '" fill="none" stroke="' + C.ink + '" stroke-width="2.4" stroke-linejoin="round"/>');
    if (st === 'skaeg') {
      out.push('<path d="M132 206 C134 262 168 292 200 294 C232 292 266 262 268 206 C258 236 238 250 224 254 Q212 268 200 268 Q188 268 176 254 C162 250 142 236 132 206 Z" fill="' + u('hair') + '"' + ol(C.hairOl) + '/>');
      out.push('<path d="M176 240 Q188 230 200 236 Q212 230 224 240 Q212 244 200 240 Q188 244 176 240 Z" fill="' + C.hair + '"' + ol(C.hairOl, 1.6) + '/>');
      [150, 170, 230, 250].forEach(function (x) { out.push('<path d="M' + x + ' 252 q4 12 0 22" stroke="' + C.hairSh + '" stroke-width="2" fill="none" opacity=".7"/>'); });
    }

    // ---------- hår foran (hårkappe over panden) ----------
    var CAP = 'M126 186 C122 120 160 96 200 96 C240 96 278 120 274 186 C266 152 240 138 200 140 C160 138 134 152 126 186 Z';
    if (st === 'kroeller') {
      out.push('<path d="' + CAP + '" fill="' + C.hair + '"' + ol(C.hairOl) + '/>');
      [[146, 126, 34, 18, 0.4, -0.12], [164, 122, 30, 18, 1.8, -0.05], [182, 120, 26, 17, 0.9, 0], [218, 120, 26, 17, 2.1, 0], [236, 122, 30, 18, 1.1, 0.05], [254, 126, 34, 18, 2.6, 0.12], [200, 118, 22, 16, 1.5, 0]]
        .forEach(function (l) { ringlet(l[0], l[1], l[2], l[3], l[4], l[5], C, out); });
    } else if (st === 'kort' || st === 'skaeg') {
      out.push('<path d="M126 178 C120 118 160 94 200 94 C244 94 282 118 274 178 C268 156 252 144 234 142 C220 150 204 146 196 140 C182 150 160 150 146 146 C136 156 130 166 126 178 Z" fill="' + u('hair') + '"' + ol(C.hairOl) + '/>');
      out.push('<path d="M160 112 Q190 100 226 108" stroke="' + C.hairLt + '" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>');
      if (hat === 'ingen' && st === 'kort') out.push('<path d="M196 96 C190 80 204 72 212 78 C206 80 202 86 204 96 Z" fill="' + C.hair + '"' + ol(C.hairOl, 2) + '/>');
    } else {
      // midterskilning: langt, fletninger, pufler
      out.push('<path d="M126 184 C120 120 160 94 200 94 C240 94 280 120 274 184 C268 150 244 134 206 134 L200 140 L194 134 C156 134 132 150 126 184 Z" fill="' + u('hair') + '"' + ol(C.hairOl) + '/>');
      out.push('<path d="M154 116 Q174 106 194 108 M206 108 Q228 106 248 116" stroke="' + C.hairLt + '" stroke-width="3.6" fill="none" opacity=".7" stroke-linecap="round"/>');
      if (st === 'langt') {
        out.push('<path d="M126 180 C120 220 120 260 118 300 Q128 296 134 290 C136 250 136 214 138 168 Z" fill="' + u('hair') + '"' + ol(C.hairOl, 2) + '/>');
        out.push('<path d="M274 180 C280 220 280 260 282 300 Q272 296 266 290 C264 250 264 214 262 168 Z" fill="' + u('hair') + '"' + ol(C.hairOl, 2) + '/>');
      }
    }

    // ---------- vinkende arm ----------
    if (o.wave && !o.head) {
      sleeve('M262 322 Q312 304 326 246', 'M270 336 Q322 318 338 256');
      out.push('<path d="M306 244 Q326 236 346 246 L342 262 Q324 252 306 258 Z" fill="' + (coat || C.pA) + '"' + ol(coat ? sh(coat, -0.55) : C.shirtOl) + '/>');
      var fingers = [[316, 214, 312, 190], [326, 210, 326, 184], [336, 212, 340, 188], [344, 220, 352, 202]];
      out.push('<g stroke="' + handOl + '" stroke-width="' + (10 + C.olw * 2) + '" stroke-linecap="round">');
      fingers.forEach(function (f) { out.push('<path d="M' + f[0] + ' ' + f[1] + ' L' + f[2] + ' ' + f[3] + '"/>'); });
      out.push('<path d="M310 232 L298 222"/></g>');
      out.push('<path d="M310 244 C302 230 306 214 318 210 C330 206 346 210 350 222 C354 234 344 246 330 248 Z" fill="' + handFill + '"' + ol(handOl) + '/>');
      out.push('<g stroke="' + handFill + '" stroke-width="10" stroke-linecap="round">');
      fingers.forEach(function (f) { out.push('<path d="M' + f[0] + ' ' + f[1] + ' L' + f[2] + ' ' + f[3] + '"/>'); });
      out.push('<path d="M310 232 L298 222"/></g>');
      out.push('<path d="M312 236 C316 224 330 220 344 226" stroke="' + (glove ? sh(glove, -0.2) : C.skinSh) + '" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>');
    }

    // ---------- hat ----------
    if (hat === 'straahat' || hat === 'biavler') {
      var bc = hat === 'biavler' ? '#f4f0e4' : hc;
      if (hat === 'biavler') {
        out.push('<path d="M70 130 C70 210 92 290 120 330 Q200 350 280 330 C308 290 330 210 330 130 Z" fill="#2a2a2a" opacity=".1" stroke="#f4f0e4" stroke-width="3"/>');
        for (var k = 0; k < 9; k++) out.push('<path d="M' + (80 + k * 30) + ' 136 Q' + (84 + k * 29) + ' 240 ' + (120 + k * 20) + ' 334" stroke="#333" stroke-width="1" fill="none" opacity=".22"/>');
        for (var j = 0; j < 7; j++) out.push('<path d="M' + (74 + j * 4) + ' ' + (160 + j * 26) + ' L' + (326 - j * 4) + ' ' + (160 + j * 26) + '" stroke="#333" stroke-width="1" opacity=".2"/>');
      }
      out.push('<g transform="rotate(-5 200 120)">');
      out.push('<ellipse cx="200" cy="126" rx="138" ry="36" fill="' + (hat === 'biavler' ? bc : u('straw')) + '"' + ol(sh(bc, -0.55)) + '/>');
      out.push('<path d="M62 126 Q200 178 338 126 Q300 158 200 162 Q100 158 62 126 Z" fill="' + sh(bc, -0.3) + '" opacity=".55"/>');
      out.push('<path d="M148 124 C146 86 160 56 200 54 C240 56 254 86 252 124 Q200 136 148 124 Z" fill="' + (hat === 'biavler' ? bc : u('straw')) + '"' + ol(sh(bc, -0.55)) + '/>');
      out.push('<path d="M222 60 C244 70 252 96 252 124 Q238 128 226 128 C232 100 230 76 222 60 Z" fill="' + sh(bc, -0.3) + '" opacity=".45"/><path d="M164 70 Q170 62 184 58" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round" fill="none"/>');
      out.push('<path d="M149 104 Q200 116 251 104 L252 122 Q200 134 148 122 Z" fill="' + (hat === 'biavler' ? '#d6c9a8' : '#d8343c') + '"' + ol(hat === 'biavler' ? '#a89a78' : '#9a1e28', 1.8) + '/>');
      if (hat === 'straahat') {
        for (var q = 0; q < 10; q++) out.push('<ellipse cx="238" cy="103" rx="3.6" ry="9" fill="#fffdf6" stroke="#c8c0a8" stroke-width="1" transform="rotate(' + (q * 36) + ' 238 112)"/>');
        out.push('<circle cx="238" cy="112" r="5.5" fill="#ffc82a" stroke="#c88a10" stroke-width="1.2"/>');
      }
      out.push('</g>');
    } else if (hat === 'kasket') {
      out.push('<path d="M132 140 C130 86 164 62 200 62 C236 62 270 86 268 140 Q200 126 132 140 Z" fill="' + hc + '"' + ol(sh(hc, -0.55)) + '/>');
      out.push('<path d="M236 70 C258 84 268 108 268 140 Q256 136 244 134 C248 110 246 88 236 70 Z" fill="' + sh(hc, -0.25) + '" opacity=".6"/><path d="M200 64 L200 130 M166 72 Q156 100 158 132 M234 72 Q244 100 242 132" stroke="' + sh(hc, -0.35) + '" stroke-width="1.6" fill="none" opacity=".6"/>');
      out.push('<path d="M150 132 Q230 118 312 140 Q300 156 250 154 Q196 150 150 146 Z" fill="' + sh(hc, -0.22) + '"' + ol(sh(hc, -0.55)) + '/>');
      out.push('<circle cx="200" cy="64" r="7" fill="' + sh(hc, -0.15) + '"' + ol(sh(hc, -0.55), 1.6) + '/><path d="M162 84 Q172 74 186 70" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>');
    } else if (hat === 'sydvest') {
      out.push('<path d="M96 146 Q110 112 200 110 Q290 112 304 146 Q296 164 200 160 Q104 164 96 146 Z" fill="' + hc + '"' + ol(sh(hc, -0.55)) + '/>');
      out.push('<path d="M100 150 Q200 172 300 150" stroke="' + sh(hc, -0.3) + '" stroke-width="2" fill="none" stroke-dasharray="5 4"/>');
      out.push('<path d="M142 128 C140 80 168 58 200 58 C232 58 260 80 258 128 Q200 118 142 128 Z" fill="' + hc + '"' + ol(sh(hc, -0.55)) + '/>');
      out.push('<path d="M230 64 C252 76 258 100 258 128 Q246 126 236 126 C240 102 238 80 230 64 Z" fill="' + sh(hc, -0.2) + '" opacity=".6"/><path d="M200 60 L200 120" stroke="' + sh(hc, -0.3) + '" stroke-width="2" stroke-dasharray="5 4"/><path d="M160 80 Q170 68 186 64" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>');
    } else if (hat === 'nisse') {
      out.push('<path d="M136 132 C140 70 190 34 250 44 C290 52 318 84 330 132 L318 136 C306 104 292 92 280 104 C270 116 266 128 264 136 Z" fill="#d8283a"' + ol('#8a1420') + '/>');
      out.push('<path d="M150 120 C160 80 200 56 246 58" stroke="#ff8a8a" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round"/>');
      out.push('<circle cx="326" cy="140" r="18" fill="#fffdf6"' + ol('#b8c4d0') + '/>');
      out.push('<path d="M124 128 Q200 108 276 128 Q284 132 282 146 Q200 128 118 146 Q114 132 124 128 Z" fill="#fffdf6"' + ol('#b8c4d0') + '/>');
    }
    out.push('</g>');
    return { id: id, body: out.join('') };
  }

  /* ---------- sort streg om en tegning ---------- */
  var nInk = 0;
  function ink(sp, rUnits) {
    if (!sp || !sp.svg) return sp;
    var m = sp.svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/); if (!m) return sp;
    var x0 = +m[1], y0 = +m[2], vw = +m[3], vh = +m[4], u = vw / sp.w, r = rUnits * u, pad = r + u;
    var w = +(sp.w + 2 * pad / u).toFixed(2), h = +(sp.h + 2 * pad / u).toFixed(2);
    var svg = sp.svg.replace(m[0], 'viewBox="' + (x0 - pad) + ' ' + (y0 - pad) + ' ' + (vw + 2 * pad) + ' ' + (vh + 2 * pad) + '"')
      .replace(/(<svg\b[^>]*?)\swidth="[^"]*"\s+height="[^"]*"/, '$1 width="' + w + '" height="' + h + '"');
    var id = 'ink' + (nInk++).toString(36);
    var i = svg.indexOf('>', svg.indexOf('<svg')) + 1;
    svg = svg.slice(0, i) + '<defs><filter id="' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="discrete" tableValues="0 0 0 0 1 1 1 1"/></feComponentTransfer>' +
      '<feMorphology in="a" operator="dilate" radius="' + r.toFixed(2) + '" result="d"/><feFlood flood-color="#1b140f"/><feComposite in2="d" operator="in" result="o"/>' +
      '<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#' + id + ')">' + svg.slice(i).replace(/<\/svg>\s*$/, '</g></svg>');
    return { svg: svg, w: w, h: h, ax: (sp.ax || 0) + pad / u, ay: (sp.ay || 0) + pad / u };
  }

  /* ---------- sprites ---------- */
  var H = 131;   // samme højde som den gamle figur, i kortets enheder
  function farmerSprite(p) {
    var k = H / 600, f = figur(p.look, { wave: !!p.wave, nisse: !!p.nisse, flip: !!p.flip });
    var w = +(320 * k).toFixed(2), h = +(620 * k).toFixed(2);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 20 320 620" width="' + w + '" height="' + h + '">' + f.body + '</svg>';
    return ink({ svg: svg, w: w, h: h, ax: +(160 * k).toFixed(2), ay: +(600 * k).toFixed(2) }, 0.7);
  }
  function headSprite(p) {
    var f = figur(p.look, { head: true, nisse: !!p.nisse });
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="64 40 272 272" width="60" height="60">' + f.body + '</svg>';
    return ink({ svg: svg, w: 60, h: 60, ax: 30, ay: 56 }, 0.6);
  }
  var cache = {};
  var NOINK = { icon: 1, tab: 1, item: 1 };
  A.sprite = function (name, params) {
    params = params || {};
    var key = name + '|' + JSON.stringify(params);
    if (cache[key]) return cache[key];
    var out;
    if (name === 'farmer') out = farmerSprite(params);
    else if (name === 'farmer_head') out = headSprite(params);
    else if (NOINK[name]) out = orig(name, params);
    else out = ink(orig(name, params), 1.2);
    cache[key] = out;
    return out;
  };
  var origClear = A.clearCache;
  A.clearCache = function () { cache = {}; if (origClear) origClear(); };
  A.figur = figur;
  A.BILLEDBOG = 3;
})();
