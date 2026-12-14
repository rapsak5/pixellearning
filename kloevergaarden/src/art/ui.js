/* Kløvergården: brugerflade (KG.UI)
 * Canvas 2D i logiske 1920x1080. Samme stil som moodboardet: cremefarvede og gyldne knapper,
 * træskilte, mørke træplader, bløde skygger og Fredoka.
 * Faste baggrunde (knapper, skilte, plader) tegnes én gang i små lærreder og genbruges,
 * så der ikke bruges filtre eller skyggeslør pr. billede.
 * Koordinater: pill, counter, bubble, panel og card tager øverste venstre hjørne. Resten tager midten.
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  var FONT = 'Fredoka, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
  var INK = '#4a2c17', CREAM = '#fdf4e1', WOOD = '#8a5a32', WOODD = '#5b3a1e';

  function font(size, weight) { return (weight || 600) + ' ' + Math.round(size * 10) / 10 + 'px ' + FONT; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, Math.PI * 2); }
  function vgrad(g, y0, y1, stops) { var gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); return gr; }
  function softShadow(g, cx, cy, rx, ry, a) {
    g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
    var gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, 'rgba(40,24,8,' + a + ')'); gr.addColorStop(0.6, 'rgba(40,24,8,' + a * 0.6 + ')'); gr.addColorStop(1, 'rgba(40,24,8,0)');
    g.fillStyle = gr; circ(g, 0, 0, rx); g.fill(); g.restore();
  }

  /* ---------- cache af faste baggrunde ---------- */
  var CACHE = {}, CN = 0;
  function pxScale(ctx) {
    var s = 1;
    try { var t = ctx.getTransform(); s = Math.sqrt(t.a * t.a + t.b * t.b); } catch (e) { s = 1; }
    return clamp(Math.ceil(s * 4) / 4, 0.25, 4);
  }
  // tegner draw(g) i et lærred, der dækker kassen (bx,by,bw,bh) omkring (x,y), og genbruger det
  function blit(ctx, key, x, y, bx, by, bw, bh, draw) {
    if (typeof document === 'undefined') { ctx.save(); ctx.translate(x, y); draw(ctx); ctx.restore(); return; }
    var ps = pxScale(ctx), k = key + '@' + ps, c = CACHE[k];
    if (!c) {
      if (CN > 600) { CACHE = {}; CN = 0; }
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(bw * ps)); c.height = Math.max(1, Math.ceil(bh * ps));
      var g = c.getContext('2d'); g.scale(ps, ps); g.translate(-bx, -by); draw(g);
      CACHE[k] = c; CN++;
    }
    ctx.drawImage(c, x + bx, y + by, c.width / ps, c.height / ps);
  }
  function fontsReady(weight) {
    try { return !document.fonts || document.fonts.check(font(40, weight || 700)); } catch (e) { return true; }
  }

  /* ---------- billeder fra KG.ART via motorens KG.img ---------- */
  function sprite(name, params, sc) {
    if (typeof KG.img !== 'function') return null;
    sc = Math.round(sc * 200) / 200;
    try { return KG.img(name, params, sc); } catch (e) { return null; }
  }
  // tegner et billede centreret i (cx, cy), så det fylder højst box logiske pixels
  function drawCentered(ctx, name, params, cx, cy, box, unitBox) {
    var im = sprite(name, params, box / unitBox);
    if (!im) return false;
    var lw = im.lw || im.width, lh = im.lh || im.height;
    var ax = im.lax !== undefined ? im.lax : lw / 2, ay = im.lay !== undefined ? im.lay : lh / 2;
    ctx.drawImage(im, cx - ax, cy - ay, lw, lh);
    return true;
  }
  function iconAt(ctx, kind, cx, cy, size) {
    if (!drawCentered(ctx, 'icon', { kind: kind }, cx, cy, size, 80)) {
      ctx.save(); ctx.globalAlpha *= 0.25; ctx.fillStyle = INK; circ(ctx, cx, cy, size * 0.18); ctx.fill(); ctx.restore();
    }
  }
  function itemAt(ctx, kind, cx, cy, size) {
    if (!drawCentered(ctx, 'item', { kind: kind }, cx, cy, size, 64)) {
      ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = kind === 'coin' ? '#f5b417' : '#5cbc3e'; circ(ctx, cx, cy, size * 0.3); ctx.fill(); ctx.restore();
    }
  }

  var UI = {};

  /* ---------- tekst ---------- */
  UI.measure = function (ctx, s, size, weight, exact) {
    if (!exact && size < 46) size = Math.min(46, size * (UI.big || 1));
    ctx.save(); ctx.font = font(size, weight); var w = ctx.measureText(String(s)).width; ctx.restore(); return w;
  };
  /* v0.11: små tekster gøres større, så de kan læses på en telefon (Kaspers ønske 3/12).
     Under 46 ganges med 1,3, dog højst op til 46. Med o.fit = bredde krympes teksten, så den passer */
  UI.big = 1.3;
  UI.text = function (ctx, x, y, s, size, o) {
    o = o || {}; s = String(s);
    if (!o.exact && size < 46) size = Math.min(46, size * UI.big);
    if (o.fit) { ctx.save(); ctx.font = font(size, o.weight || 600); const w = ctx.measureText(s).width; ctx.restore(); if (w > o.fit) size *= o.fit / w; }
    ctx.save();
    ctx.font = font(size, o.weight || 600);
    ctx.textBaseline = 'middle';
    ctx.textAlign = o.anchor === 'left' ? 'left' : o.anchor === 'right' ? 'right' : 'center';
    if (o.drop) {
      ctx.fillStyle = o.drop === true ? 'rgba(40,20,5,.35)' : o.drop;
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = o.sw || size * 0.16; ctx.strokeText(s, x, y + size * 0.07); }
      ctx.fillText(s, x, y + size * 0.07);
    }
    if (o.stroke) { ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.strokeStyle = o.stroke; ctx.lineWidth = o.sw || size * 0.16; ctx.strokeText(s, x, y); }
    ctx.fillStyle = o.fill || INK;
    ctx.fillText(s, x, y);
    ctx.restore();
  };

  /* ---------- runde knapper ---------- */
  function buttonBg(g, r, gold, pressed, disabled) {
    var py = pressed ? r * 0.07 : 0, side = pressed ? r * 0.03 : r * 0.1;
    softShadow(g, 0, r * 0.2, r * 1.05, r * 0.5, 0.32);
    var ol = gold ? '#7a4206' : '#6b4220';
    if (disabled) { gold = false; ol = '#8a7a68'; }
    // kant under (giver dybde)
    g.fillStyle = gold ? '#c46a08' : (disabled ? '#b8ab98' : '#b68a58');
    circ(g, 0, py + side, r); g.fill();
    g.lineWidth = Math.max(2, r * 0.065); g.strokeStyle = ol; g.stroke();
    // flade
    g.fillStyle = gold ? vgrad(g, py - r, py + r, [[0, '#ffe98a'], [0.5, '#ffc93a'], [1, '#f29a0c']])
      : disabled ? vgrad(g, py - r, py + r, [[0, '#f2eee6'], [1, '#d6cfc2']]) : vgrad(g, py - r, py + r, [[0, '#fffdf6'], [0.55, '#fbf0da'], [1, '#ead6b0']]);
    circ(g, 0, py, r); g.fill();
    g.lineWidth = Math.max(2, r * 0.065); g.strokeStyle = ol; g.stroke();
    // indre ring og glans
    g.lineWidth = Math.max(1.5, r * 0.045); g.strokeStyle = gold ? 'rgba(255,246,190,.75)' : 'rgba(255,255,255,.9)';
    circ(g, 0, py, r * 0.84); g.stroke();
    g.save(); circ(g, 0, py, r * 0.95); g.clip();
    var gl = g.createLinearGradient(0, py - r, 0, py);
    gl.addColorStop(0, 'rgba(255,255,255,.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl; g.beginPath(); g.ellipse(0, py - r * 0.42, r * 0.7, r * 0.38, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  UI.button = function (ctx, x, y, r, icon, o) {
    o = o || {};
    var gold = o.gold !== false, pressed = !!o.pressed, disabled = !!o.disabled, R = Math.round(r * 2) / 2;
    /* V3.02 (Kaspers ønske 14/12): knappens bund er Geminis runde knap. Koden nedenfor er kun reserve */
    if (knapBund(ctx, x, y, r, gold && !disabled, pressed, disabled)) {
      if (icon) { ctx.save(); if (disabled) ctx.globalAlpha *= 0.5; iconAt(ctx, icon, x, y + (pressed ? r * 0.07 : 0), r * (icon === 'play' ? 1.05 : 1.15)); ctx.restore(); }
      return;
    }
    blit(ctx, 'btn|' + R + '|' + gold + pressed + disabled, x, y, -R * 1.2, -R * 1.2, R * 2.4, R * 2.6, function (g) { buttonBg(g, R, gold, pressed, disabled); });
    if (icon) {
      ctx.save(); if (disabled) ctx.globalAlpha *= 0.5;
      iconAt(ctx, icon, x, y + (pressed ? r * 0.07 : 0), r * (icon === 'play' ? 1.05 : 1.15));
      ctx.restore();
    }
  };
  UI.lock = function (ctx, x, y, r) {
    r = r || 40; var R = Math.round(r * 2) / 2;
    if (!knapBund(ctx, x, y, r, false, false, false)) blit(ctx, 'lock|' + R, x, y, -R * 1.2, -R * 1.2, R * 2.4, R * 2.6, function (g) { buttonBg(g, R, false, false, false); });
    iconAt(ctx, 'lock', x, y, r * 1.2);
  };

  /* ---------- aflang knap (øverste venstre hjørne) ---------- */

  /* ---------- dybde 0.2b: malede rammer fra Gemini (knap, panel, timer, bjælke) strækkes som 9-slice ---------- */
  var BILD = {};
  function bild(fil) {
    var D = KG.DYBDE, G = KG.GRAFIK;
    if (!D || !D.har || !D.har(fil) || !G || !G.filer[fil] || !G.filer[fil].bb || typeof Image === 'undefined') return null;
    var e = BILD[fil];
    if (!e) { e = BILD[fil] = new Image(); e.onload = function () { if (KG.G) KG.G.dirty = 1; }; e.src = D.url(fil); }
    return e.complete && e.naturalWidth ? e : null;
  }
  UI.bild = bild;
  /* tegn den synlige del af fil i (x, y, w, h). ins: kanter i masterpixels [v, t, h, b]; dins: de samme kanter på skærmen */
  function slice(ctx, fil, x, y, w, h, ins, dins) {
    var im = bild(fil); if (!im) return false;
    var e = KG.GRAFIK.filer[fil], k = im.naturalWidth / e.w, bb = e.bb;
    var sx = [bb[0] * k, (bb[0] + ins[0]) * k, (bb[2] - ins[2]) * k, bb[2] * k];
    var sy = [bb[1] * k, (bb[1] + ins[1]) * k, (bb[3] - ins[3]) * k, bb[3] * k];
    var dx = [x, x + dins[0], x + w - dins[2], x + w], dy = [y, y + dins[1], y + h - dins[3], y + h];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var sw = sx[i + 1] - sx[i], sh = sy[j + 1] - sy[j], dw = dx[i + 1] - dx[i], dh = dy[j + 1] - dy[j];
      if (sw > 0.5 && sh > 0.5 && dw > 0.5 && dh > 0.5) ctx.drawImage(im, sx[i], sy[j], sw, sh, dx[i], dy[j], dw + (i < 2 ? 0.6 : 0), dh + (j < 2 ? 0.6 : 0));
    }
    return true;
  }
  UI.slice = slice;
  /* vandret pille: enderne bevarer formen, midten strækkes */
  function pilleBild(ctx, fil, x, y, w, h) {
    var e = KG.GRAFIK && KG.GRAFIK.filer[fil]; if (!e || !e.bb) return false;
    var bh = e.bb[3] - e.bb[1], bw = e.bb[2] - e.bb[0], end = Math.min(bh / 2, bw / 2 - 1), de = Math.min(w / 2, end * h / bh);
    return slice(ctx, fil, x, y, w, h, [end, 0, end, 0], [de, 0, de, 0]);
  }
  UI.pilleBild = pilleBild;
  /* fremdriftsbjælke: tom rille og grønt fyld. f fra 0 til 1 */
  UI.bjaelke = function (ctx, x, y, w, h, f) {
    if (!bild('ui_bjaelke_tom') || !bild('ui_bjaelke_fyld')) return false;
    pilleBild(ctx, 'ui_bjaelke_tom', x, y, w, h);
    f = Math.max(0, Math.min(1, f));
    if (f > 0.001) { var p = h * 0.2, fw = Math.max(h - 2 * p, (w - 2 * p) * f); pilleBild(ctx, 'ui_bjaelke_fyld', x + p, y + p, fw, h - 2 * p); }
    return true;
  };
  /* tegn den synlige del af en fil centreret i (cx, cy), højst box stor */
  function bildAt(ctx, fil, cx, cy, box) {
    var im = bild(fil); if (!im) return false;
    var e = KG.GRAFIK.filer[fil], k = im.naturalWidth / e.w, bb = e.bb, bw = bb[2] - bb[0], bh = bb[3] - bb[1], s = box / Math.max(bw, bh);
    ctx.drawImage(im, bb[0] * k, bb[1] * k, bw * k, bh * k, cx - bw * s / 2, cy - bh * s / 2, bw * s, bh * s); return true;
  }
  UI.bildAt = bildAt;
  /* V3.02: Geminis runde knap som bund. Inaktive knapper bliver grå (filter) og halvt gennemsigtige */
  function knapBund(ctx, x, y, r, gold, pressed, disabled) {
    var fil = gold ? 'ui_knap_rund_guld' : 'ui_knap_rund'; if (!bild(fil)) return false;
    ctx.save(); if (disabled) { try { ctx.filter = 'grayscale(1)'; } catch (e) { /* uden filter */ } ctx.globalAlpha *= 0.75; }
    bildAt(ctx, fil, x, y + (pressed ? r * 0.07 : 0), r * 2.25); ctx.restore(); return true;
  }
  /* et billede strakt ud over (x, y, w, h) med bevarede ender: kv og kh er endernes andel af billedets bredde */
  function strak(ctx, fil, x, y, w, h, kv, kh) {
    var e = KG.GRAFIK && KG.GRAFIK.filer[fil]; if (!e || !e.bb || !bild(fil)) return false;
    var bw = e.bb[2] - e.bb[0], bh = e.bb[3] - e.bb[1], iv = bw * kv, ih = bw * (kh == null ? kv : kh), s = h / bh;
    return slice(ctx, fil, x, y, w, h, [iv, 0, ih, 0], [Math.min(w / 2, iv * s), 0, Math.min(w / 2, ih * s), 0]);
  }
  /* et billede med bevarede hjørner (9-slice): k er hjørnets andel af den korte side */
  function ramme(ctx, fil, x, y, w, h, k, dmax) {
    var e = KG.GRAFIK && KG.GRAFIK.filer[fil]; if (!e || !e.bb || !bild(fil)) return false;
    var i = Math.min(e.bb[2] - e.bb[0], e.bb[3] - e.bb[1]) * k, d = Math.min(dmax || 60, w / 3, h / 3);
    return slice(ctx, fil, x, y, w, h, [i, i, i, i], [d, d, d, d]);
  }
  UI.strak = strak; UI.ramme = ramme;
  UI.pill = function (ctx, x, y, w, h, o) {
    o = o || {};
    if (pilleBild(ctx, o.gold ? 'ui_knap_guld' : 'ui_knap_creme', x - 4, y + (o.pressed ? h * 0.05 : 0) - 4, w + 8, h + 12)) return;
    var gold = !!o.gold, pressed = !!o.pressed, W = Math.round(w), H = Math.round(h);
    blit(ctx, 'pill|' + W + 'x' + H + '|' + gold + pressed, x, y, -14, -12, W + 28, H + 34, function (g) {
      var py = pressed ? H * 0.06 : 0, side = pressed ? 2 : Math.max(4, H * 0.09), r = H / 2, ol = gold ? '#7a4206' : '#6b4220';
      softShadow(g, W / 2, H + 4, W * 0.55, H * 0.35, 0.28);
      g.fillStyle = gold ? '#c46a08' : '#b68a58'; rr(g, 0, py + side, W, H, r); g.fill();
      g.lineWidth = Math.max(3, H * 0.06); g.strokeStyle = ol; g.stroke();
      g.fillStyle = gold ? vgrad(g, py, py + H, [[0, '#ffe98a'], [0.5, '#ffc93a'], [1, '#f29a0c']]) : vgrad(g, py, py + H, [[0, '#fffdf6'], [0.55, '#fbf0da'], [1, '#ead6b0']]);
      rr(g, 0, py, W, H, r); g.fill(); g.stroke();
      g.lineWidth = Math.max(1.5, H * 0.04); g.strokeStyle = gold ? 'rgba(255,246,190,.7)' : 'rgba(255,255,255,.9)';
      rr(g, H * 0.1, py + H * 0.1, W - H * 0.2, H * 0.8, r * 0.8); g.stroke();
      g.save(); rr(g, 0, py, W, H, r); g.clip();
      g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, H * 0.25, py + H * 0.08, W - H * 0.5, H * 0.34, H * 0.17); g.fill();
      g.restore();
    });
  };

  /* ---------- tæller (øverste venstre hjørne, højde 68) ---------- */
  UI.counter = function (ctx, x, y, kind, txt, w) {
    w = Math.round(w || 236); var h = 68;
    if (bild('ui_taeller') && bild('ui_knap_rund')) {   // V3.02: Geminis træplade og runde knap
      strak(ctx, 'ui_taeller', x + 18, y + 2, w - 10, h - 4, 0.2);
      bildAt(ctx, 'ui_knap_rund', x + 34, y + h / 2, 74);
    } else blit(ctx, 'cnt|' + w, x, y, -8, -10, w + 20, h + 26, function (g) {
      softShadow(g, w / 2 + 14, h + 2, w * 0.5, 14, 0.3);
      g.fillStyle = vgrad(g, 6, h - 2, [[0, '#7a4e2c'], [1, '#4f3019']]);
      rr(g, 26, 6, w - 26, h - 8, (h - 8) / 2); g.fill();
      g.lineWidth = 4; g.strokeStyle = '#f3dfb4'; g.stroke();
      g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.25)'; rr(g, 31, 11, w - 36, h - 18, (h - 18) / 2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, 50, 11, w - 70, (h - 18) * 0.4, 10); g.fill();
      // rund plads til ikonet
      circ(g, 34, h / 2, 33); g.fillStyle = vgrad(g, h / 2 - 33, h / 2 + 33, [[0, '#fff8e6'], [1, '#ecd8b2']]); g.fill();
      g.lineWidth = 4; g.strokeStyle = '#6b4220'; g.stroke();
    });
    itemAt(ctx, kind === 'coin' ? 'coin' : 'kloeverblad', x + 34, y + h / 2, 58);
    var size = 38, maxw = w - 92, tw = UI.measure(ctx, txt, size, 700);
    if (tw > maxw) size = size * maxw / tw;
    UI.text(ctx, x + 78, y + h / 2 + 1, txt, size, { fill: '#fff2c8', anchor: 'left', weight: 700, stroke: '#3a2412', sw: 5 });
  };

  /* ---------- træskilt (midten) ---------- */
  function plank(g, w, h, rope) {
    if (rope) {
      g.lineCap = 'round';
      [-1, 1].forEach(function (s) {
        var rx = s * w * 0.32;
        g.strokeStyle = '#6a4a26'; g.lineWidth = 7; g.beginPath(); g.moveTo(rx, -h / 2 + 6); g.lineTo(rx, -h / 2 - 200); g.stroke();
        g.strokeStyle = '#c8a46a'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(rx, -h / 2 + 6); g.lineTo(rx, -h / 2 - 200); g.stroke(); g.setLineDash([]);
      });
    }
    softShadow(g, 0, h / 2 + 4, w * 0.55, 16, 0.3);
    g.fillStyle = '#6b4220'; rr(g, -w / 2, -h / 2 + 6, w, h, 14); g.fill();
    g.fillStyle = vgrad(g, -h / 2, h / 2, [[0, '#d8a466'], [0.5, '#c08648'], [1, '#a46a34']]);
    rr(g, -w / 2, -h / 2, w, h, 14); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#6b4220'; g.stroke();
    // årer i træet
    g.save(); rr(g, -w / 2, -h / 2, w, h, 14); g.clip();
    g.strokeStyle = 'rgba(110,64,26,.28)'; g.lineWidth = 2;
    for (var i = 0; i < 3; i++) { var yy = -h / 2 + h * (0.28 + i * 0.24); g.beginPath(); g.moveTo(-w / 2 + 10, yy); g.bezierCurveTo(-w / 6, yy - 5, w / 6, yy + 5, w / 2 - 10, yy - 2); g.stroke(); }
    g.fillStyle = 'rgba(255,240,200,.35)'; rr(g, -w / 2 + 8, -h / 2 + 5, w - 16, h * 0.22, 8); g.fill();
    g.restore();
    [-1, 1].forEach(function (s) { circ(g, s * (w / 2 - 16), 0, 5); g.fillStyle = '#7a6a5a'; g.fill(); circ(g, s * (w / 2 - 16) - 1.5, -1.5, 1.8); g.fillStyle = '#e8e0d4'; g.fill(); });
  }
  UI.sign = function (ctx, x, y, txt, size, o) {
    size = size || 40; o = o || {};
    var rope = o.rope !== false, tw = UI.measure(ctx, txt, size, 600);
    var w = Math.round(tw + size * 1.9), h = Math.round(size * 1.7);
    if (ramme(ctx, 'ui_skilt', x - w / 2 - 6, y - h / 2 - 8, w + 12, h + 16, 0.18, h * 0.45)) { UI.text(ctx, x, y + size * 0.04, txt, size, { fill: '#fff8e8', stroke: '#5b3417', sw: size * 0.2, weight: 600 }); return; }   // V3.02: Geminis træskilt
    blit(ctx, 'sign|' + w + 'x' + h + '|' + rope, x, y, -w / 2 - 10, -h / 2 - (rope ? 205 : 10), w + 20, h + (rope ? 230 : 34), function (g) { plank(g, w, h, rope); });
    UI.text(ctx, x, y + size * 0.04, txt, size, { fill: '#fff8e8', stroke: '#5b3417', sw: size * 0.2, weight: 600 });
  };

  /* ---------- taleboble (øverste venstre hjørne) ---------- */
  function bubblePath(g, x, y, w, h, r, tail) {
    var side = null, tx = 0, ty = 0;
    if (tail) {
      tx = tail[0]; ty = tail[1];
      if (ty > y + h) side = 'b'; else if (ty < y) side = 't'; else if (tx < x) side = 'l'; else if (tx > x + w) side = 'r';
    }
    var bw = 26;
    g.beginPath();
    g.moveTo(x + r, y);
    if (side === 't') { var bx = clamp(tx, x + r + bw + 4, x + w - r - bw - 4); g.lineTo(bx - bw, y); g.quadraticCurveTo(bx - bw * 0.2, y - (y - ty) * 0.3, tx, ty); g.quadraticCurveTo(bx + bw * 0.4, y - (y - ty) * 0.25, bx + bw, y); }
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    if (side === 'r') { var by = clamp(ty, y + r + bw + 4, y + h - r - bw - 4); g.lineTo(x + w, by - bw); g.quadraticCurveTo(x + w + (tx - x - w) * 0.3, by - bw * 0.2, tx, ty); g.quadraticCurveTo(x + w + (tx - x - w) * 0.25, by + bw * 0.4, x + w, by + bw); }
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    if (side === 'b') { var bx2 = clamp(tx, x + r + bw + 4, x + w - r - bw - 4); g.lineTo(bx2 + bw, y + h); g.quadraticCurveTo(bx2 + bw * 0.2, y + h + (ty - y - h) * 0.3, tx, ty); g.quadraticCurveTo(bx2 - bw * 0.4, y + h + (ty - y - h) * 0.25, bx2 - bw, y + h); }
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    if (side === 'l') { var by2 = clamp(ty, y + r + bw + 4, y + h - r - bw - 4); g.lineTo(x, by2 + bw); g.quadraticCurveTo(x - (x - tx) * 0.3, by2 + bw * 0.2, tx, ty); g.quadraticCurveTo(x - (x - tx) * 0.25, by2 - bw * 0.4, x, by2 - bw); }
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  UI.bubble = function (ctx, x, y, w, h, lines, o) {
    o = o || {}; var size = o.size || 34, r = Math.min(34, h / 2);
    if (!Array.isArray(lines)) lines = String(lines || '').split('\n');
    if (ramme(ctx, 'ui_boble', x - 6, y - 6, w + 12, h + 16, 0.22, 46)) {   // V3.02: Geminis boble
      var lh0 = size * 1.3, y00 = y + h / 2 - (lines.length - 1) * lh0 / 2;
      for (var i0 = 0; i0 < lines.length; i0++) UI.text(ctx, x + w / 2, y00 + i0 * lh0 + 2, lines[i0], size, { fill: INK, weight: 600 });
      return;
    }
    ctx.save();
    ctx.lineJoin = 'round';
    // skygge
    ctx.save(); ctx.translate(0, 8); bubblePath(ctx, x, y, w, h, r, o.tail); ctx.fillStyle = 'rgba(40,24,8,.22)'; ctx.fill(); ctx.restore();
    bubblePath(ctx, x, y, w, h, r, o.tail);
    ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#fffdf7'], [1, '#fbf0da']]); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#6b4220'; ctx.stroke();
    ctx.restore();
    var lh = size * 1.3, y0 = y + h / 2 - (lines.length - 1) * lh / 2;
    for (var i = 0; i < lines.length; i++) UI.text(ctx, x + w / 2, y0 + i * lh + 2, lines[i], size, { fill: INK, weight: 600 });
  };

  /* ---------- lille ur over en mark (midten) ---------- */
  UI.timer = function (ctx, x, y, txt) {
    var size = 32, tw = UI.measure(ctx, txt, size, 600), w = Math.round(tw + 86), h = 54;
    if (bild('ui_pille') && bild('ui_ur')) { pilleBild(ctx, 'ui_pille', x - w / 2 - 6, y - h / 2 - 4, w + 12, h + 8); bildAt(ctx, 'ui_ur', x - w / 2 + 30, y, 46); UI.text(ctx, x + 20, y + 1, txt, size, { fill: INK, weight: 600 }); return; }
    blit(ctx, 'timer|' + w, x, y, -w / 2 - 8, -h / 2 - 8, w + 16, h + 24, function (g) {
      softShadow(g, 0, h / 2 + 2, w * 0.5, 10, 0.25);
      rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = vgrad(g, -h / 2, h / 2, [[0, '#ffffff'], [1, '#f2ead8']]); g.fill();
      g.lineWidth = 4; g.strokeStyle = '#6b4220'; g.stroke();
      var cx = -w / 2 + 29;
      circ(g, cx, 0, 19); g.fillStyle = vgrad(g, -19, 19, [[0, '#6ab4f2'], [1, '#2f78c8']]); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1e4f8a'; g.stroke();
      circ(g, cx, 0, 13.5); g.fillStyle = '#ffffff'; g.fill();
      g.strokeStyle = '#1e4f8a'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, -8.5); g.lineTo(cx, 0); g.lineTo(cx + 6, 3.5); g.stroke();
    });
    UI.text(ctx, x + 20, y + 1, txt, size, { fill: INK, weight: 600 });
  };

  /* ---------- høstboble (midten af cirklen, spidsen peger ned til y+58) ---------- */
  /* v0.13: større og tydeligere boble (som i de store gårdspil): hvid, blød skygge, kort hale,
     stort billede. o.icon tegner et ikon i stedet for en vare, o.gold giver en gul kant */
  UI.ready = function (ctx, x, y, kind, o) {
    o = o || {}; var gold = !!o.gold, R = 64;
    if (bild('ui_boble_klar')) {   // V3.02: Geminis boble med hale
      bildAt(ctx, 'ui_boble_klar', x, y + 10, R * 2.5);
      if (gold && bild('ui_maerke_groen')) bildAt(ctx, 'ui_maerke_groen', x + R * 0.78, y - R * 0.72, 40);
      if (o.icon) iconAt(ctx, o.icon, x, y, 84); else itemAt(ctx, kind, x, y, 96);
      return;
    }
    blit(ctx, 'ready3|' + gold, x, y, -R - 14, -R - 14, R * 2 + 28, R * 2 + 52, function (g) {
      softShadow(g, 0, R + 30, 28, 8, 0.28);
      g.save(); g.shadowColor = 'rgba(40,24,8,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 6;
      g.beginPath(); g.moveTo(-22, R - 16); g.quadraticCurveTo(-5, R + 4, 0, R + 24); g.quadraticCurveTo(5, R + 4, 22, R - 16); g.closePath(); g.fillStyle = '#ffffff'; g.fill();
      circ(g, 0, 0, R); g.fill(); g.restore();
      g.lineWidth = gold ? 7 : 4; g.lineJoin = 'round'; g.strokeStyle = gold ? '#e8a810' : '#8a6a4a';
      var a0 = Math.asin(22 / R);
      g.beginPath(); g.arc(0, 0, R, Math.PI / 2 + a0, Math.PI * 2.5 - a0); g.quadraticCurveTo(5, R + 4, 0, R + 24); g.quadraticCurveTo(-5, R + 4, -22, Math.cos(a0) * R); g.stroke();
      g.fillStyle = vgrad(g, -R, R, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(230,220,200,.35)']]); circ(g, 0, 0, R - 3); g.fill();
    });
    if (o.icon) iconAt(ctx, o.icon, x, y, 84); else itemAt(ctx, kind, x, y, 96);
  };

  /* ---------- advarsel (midten) ---------- */
  UI.warn = function (ctx, x, y, r) {
    r = r || 30; var R = Math.round(r);
    if (bildAt(ctx, 'ui_maerke_advarsel', x, y, R * 2.4)) return;   // V3.02: Geminis mærke
    blit(ctx, 'warn|' + R, x, y, -R * 1.35, -R * 1.35, R * 2.7, R * 2.9, function (g) {
      softShadow(g, 0, R * 0.9, R, R * 0.35, 0.3);
      circ(g, 0, 0, R * 1.12); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = R * 0.08; g.strokeStyle = '#7a3a08'; g.stroke();
      circ(g, 0, 0, R * 0.92); g.fillStyle = vgrad(g, -R, R, [[0, '#ffb54a'], [1, '#f0700c']]); g.fill();
      g.fillStyle = '#ffffff';
      rr(g, -R * 0.14, -R * 0.62, R * 0.28, R * 0.78, R * 0.14); g.fill();
      circ(g, 0, R * 0.42, R * 0.15); g.fill();
      g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-R * 0.3, -R * 0.5, R * 0.3, R * 0.16, -0.6, 0, Math.PI * 2); g.fill();
    });
  };

  /* ---------- ormemåleren (midten) ---------- */
  UI.wormbar = function (ctx, x, y, frac, w) {
    w = Math.round(w || 170); frac = clamp(+frac || 0, 0, 1);
    var h = 28;
    if (bild('ui_bjaelke_tom') && bild('ui_bjaelke_fyld') && bild('dyr_regnorm')) {   // V3.02: Geminis bjælke og regnorm
      UI.bjaelke(ctx, x - w / 2 + 22, y - h / 2, w - 22, h, frac);
      bildAt(ctx, 'dyr_regnorm', x - w / 2 + 10, y, 40); return;
    }
    blit(ctx, 'worm|' + w, x, y, -w / 2 - 8, -h / 2 - 8, w + 16, h + 22, function (g) {
      softShadow(g, 0, h / 2 + 2, w * 0.5, 7, 0.25);
      rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = '#3e2a1a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#fbefd4'; g.stroke();
      // ormen
      var wx = -w / 2 + 16;
      g.lineCap = 'round'; g.strokeStyle = '#8a2a44'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(wx - 7, 4); g.quadraticCurveTo(wx - 3, -8, wx + 2, 1); g.quadraticCurveTo(wx + 6, 8, wx + 10, -3); g.stroke();
      g.strokeStyle = '#f59aac'; g.lineWidth = 6; g.stroke();
      circ(g, wx + 10.5, -4, 1.4); g.fillStyle = '#3a1a22'; g.fill();
    });
    /* fyldet gemmes også som billede (i trin på 2,5 %), så seksten målere ikke tegner farveforløb i hvert billede */
    var q = Math.round(frac * 40) / 40, bw = w - 44, bh = h - 12, ox = -w / 2 + 34, oy = -h / 2 + 6;
    blit(ctx, 'wormf|' + w + '|' + q, x, y, ox - 1, oy - 1, bw + 2, bh + 2, function (g) {
      rr(g, ox, oy, bw, bh, bh / 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill();
      if (q > 0.01) {
        var fw = Math.max(bh, bw * q), col = q < 0.4 ? ['#ffb04a', '#e8601a'] : q < 0.7 ? ['#d8e85a', '#9ab82a'] : ['#8ee06a', '#3fa832'];
        rr(g, ox, oy, fw, bh, bh / 2); g.fillStyle = vgrad(g, oy, oy + bh, [[0, col[0]], [1, col[1]]]); g.fill();
        rr(g, ox + 4, oy + 2, Math.max(0, fw - 8), bh * 0.35, bh * 0.2); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
      }
    });
  };

  /* ---------- bånd (midten) ---------- */
  UI.ribbon = function (ctx, x, y, txt, size) {
    size = size || 38;
    var tw = UI.measure(ctx, txt, size, 600), w = Math.round(tw + size * 1.6), h = Math.round(size * 1.55), ex = size * 1.1;
    if (strak(ctx, 'ui_baand', x - w / 2 - ex, y - h * 0.75, w + ex * 2, h * 1.6, 0.2)) { UI.text(ctx, x, y + size * 0.04, txt, size, { fill: '#ffffff', stroke: '#1c4f18', sw: size * 0.16, weight: 600 }); return; }   // V3.02: Geminis bånd
    blit(ctx, 'rib|' + w + 'x' + h, x, y, -w / 2 - ex - 10, -h / 2 - 8, w + ex * 2 + 20, h + 34, function (g) {
      softShadow(g, 0, h / 2 + 8, w * 0.6, 12, 0.25);
      [-1, 1].forEach(function (s) {
        var x0 = s * (w / 2 - 6), x1 = s * (w / 2 + ex);
        g.beginPath(); g.moveTo(x0, -h / 2 + 12); g.lineTo(x1, -h / 2 + 12); g.lineTo(x1 - s * ex * 0.4, 10 + 4); g.lineTo(x1, h / 2 + 12); g.lineTo(x0, h / 2 + 12); g.closePath();
        g.fillStyle = '#2b7a26'; g.fill(); g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = '#1c4f18'; g.stroke();
        g.beginPath(); g.moveTo(x0, h / 2 - 2); g.lineTo(x0 + s * 4, h / 2 + 12); g.lineTo(x0 - s * 14, h / 2 + 12); g.closePath(); g.fillStyle = '#174414'; g.fill();
      });
      rr(g, -w / 2, -h / 2, w, h, 12); g.fillStyle = vgrad(g, -h / 2, h / 2, [[0, '#6ccc54'], [0.5, '#46a83a'], [1, '#2f8a2a']]); g.fill();
      g.lineWidth = 3.5; g.strokeStyle = '#1c4f18'; g.stroke();
      rr(g, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 8); g.lineWidth = 2.5; g.strokeStyle = 'rgba(236,255,220,.85)'; g.stroke();
    });
    UI.text(ctx, x, y + size * 0.04, txt, size, { fill: '#ffffff', stroke: '#1c4f18', sw: size * 0.16, weight: 600 });
  };

  /* ---------- tal i en gylden cirkel (midten) ---------- */
  UI.badge = function (ctx, x, y, n, r) {
    r = r || 34; var R = Math.round(r);
    if (bildAt(ctx, 'ui_maerke_roed', x, y, R * 2.3)) { UI.text(ctx, x, y + r * 0.05, String(n), r * 1.15, { fill: '#ffffff', stroke: '#8a1010', sw: r * 0.18, weight: 700 }); return; }   // V3.02: Geminis mærke
    blit(ctx, 'badge|' + R, x, y, -R * 1.3, -R * 1.3, R * 2.6, R * 2.8, function (g) {
      softShadow(g, 0, R * 0.95, R, R * 0.3, 0.3);
      circ(g, 0, 0, R * 1.08); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = R * 0.08; g.strokeStyle = '#7a4206'; g.stroke();
      circ(g, 0, 0, R * 0.9); g.fillStyle = vgrad(g, -R, R, [[0, '#ffe46a'], [1, '#f2a010']]); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(0, -R * 0.45, R * 0.55, R * 0.25, 0, 0, Math.PI * 2); g.fill();
    });
    UI.text(ctx, x, y + r * 0.05, String(n), r * 1.15, { fill: '#ffffff', stroke: '#9a5a06', sw: r * 0.2, weight: 700 });
  };

  /* ---------- logoet "Kløvergården" (midten) ---------- */
  var LOGO = 'Kløvergården';
  function drawLogo(g, size) {
    g.font = font(size, 700); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
    var chars = LOGO.split(''), ws = chars.map(function (c) { return g.measureText(c).width; });
    var sp = -size * 0.01, total = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (chars.length - 1);
    var rot = [-0.06, 0.04, -0.03, 0.05, -0.04, 0.03, -0.05, 0.04, -0.03, 0.05, -0.04, 0.03];
    var bob = [0.02, -0.03, 0.01, -0.02, 0.03, -0.01, 0.02, -0.03, 0.02, -0.02, 0.01, -0.02];
    function each(fn) {
      var x = -total / 2;
      for (var i = 0; i < chars.length; i++) {
        g.save(); g.translate(x + ws[i] / 2, bob[i % bob.length] * size); g.rotate(rot[i % rot.length]); fn(chars[i], -ws[i] / 2, i); g.restore();
        x += ws[i] + sp;
      }
    }
    // skygge
    each(function (c, x) { g.strokeStyle = 'rgba(50,24,6,.45)'; g.lineWidth = size * 0.3; g.strokeText(c, x, size * 0.07); });
    // tyk brun kant
    each(function (c, x) { g.strokeStyle = '#5a2c0c'; g.lineWidth = size * 0.24; g.strokeText(c, x, 0); });
    // lys kant inden for
    each(function (c, x) { g.strokeStyle = '#ffeaa0'; g.lineWidth = size * 0.07; g.strokeText(c, x, 0); });
    // guld
    var gr = g.createLinearGradient(0, -size * 0.42, 0, size * 0.42);
    // guld med en blank stribe foroven (kun i bogstaverne, ikke i kanten)
    gr.addColorStop(0, '#fffbd8'); gr.addColorStop(0.36, '#ffe98a'); gr.addColorStop(0.4, '#ffd33e'); gr.addColorStop(0.75, '#f7a516'); gr.addColorStop(1, '#e8820c');
    each(function (c, x) { g.fillStyle = gr; g.fillText(c, x, 0); });
  }
  UI.logo = function (ctx, x, y, size) {
    size = size || 150; var S = Math.round(size);
    /* V3.02: Geminis logo (batch 15) med firkløveret. Bogstaverne i kode bruges kun, til billedet er hentet */
    if (bild('logo')) { var lw = S * 6.2; bildAt(ctx, 'logo', x, y - S * 0.12, lw); return; }
    var w = S * 7.2, h = S * 1.7;
    if (!fontsReady(700) || typeof document === 'undefined') { ctx.save(); ctx.translate(x, y); drawLogo(ctx, S); ctx.restore(); return; }
    blit(ctx, 'logo|' + S, x, y, -w / 2, -h / 2, w, h, function (g) {
      // tegn i et eget lag, så glansen kun rammer bogstaverne
      var c2 = document.createElement('canvas'), t = g.getTransform(), ps = Math.sqrt(t.a * t.a + t.b * t.b);
      c2.width = Math.ceil(w * ps); c2.height = Math.ceil(h * ps);
      var g2 = c2.getContext('2d'); g2.scale(ps, ps); g2.translate(w / 2, h / 2); drawLogo(g2, S);
      g.drawImage(c2, -w / 2, -h / 2, w, h);
    });
  };

  /* ---------- plader og kort (øverste venstre hjørne) ---------- */
  UI.panel = function (ctx, x, y, w, h, o) {
    o = o || {}; var W = Math.round(w), H = Math.round(h), dark = !!o.dark;
    if (!dark) { var pe = KG.GRAFIK && KG.GRAFIK.filer.ui_panel, pi = pe && pe.bb ? Math.min(pe.bb[2] - pe.bb[0], pe.bb[3] - pe.bb[1]) * 0.16 : 0, pd = Math.min(70, W / 4, H / 4);
      if (pi && slice(ctx, 'ui_panel', x - 8, y - 8, W + 16, H + 18, [pi, pi, pi, pi], [pd, pd, pd, pd])) return; }
    blit(ctx, 'panel|' + W + 'x' + H + '|' + dark, x, y, -16, -12, W + 32, H + 40, function (g) {
      var r = dark ? Math.min(40, H / 2) : Math.min(40, H / 4);
      softShadow(g, W / 2, H + 6, W * 0.55, 22, 0.3);
      if (dark) {
        rr(g, 0, 6, W, H, r); g.fillStyle = '#2e1a0c'; g.fill();
        rr(g, 0, 0, W, H, r); g.fillStyle = vgrad(g, 0, H, [[0, '#7c5030'], [1, '#4b2d17']]); g.fill();
        g.lineWidth = 5; g.strokeStyle = '#f3dfb4'; g.stroke();
        g.save(); rr(g, 0, 0, W, H, r); g.clip();
        g.strokeStyle = 'rgba(30,14,4,.25)'; g.lineWidth = 2;
        for (var i = 1; i < 4; i++) { var yy = H * i / 4; g.beginPath(); g.moveTo(10, yy); g.bezierCurveTo(W * 0.3, yy - 6, W * 0.6, yy + 6, W - 10, yy); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, r * 0.5, 6, W - r, H * 0.3, r * 0.5); g.fill();
        g.restore();
      } else {
        rr(g, 0, 6, W, H, r); g.fillStyle = '#a8784a'; g.fill();
        rr(g, 0, 0, W, H, r); g.fillStyle = vgrad(g, 0, H, [[0, '#fffbf0'], [1, '#f7ebd2']]); g.fill();
        g.lineWidth = 6; g.strokeStyle = '#a8784a'; g.stroke();
        rr(g, 9, 9, W - 18, H - 18, Math.max(4, r - 8)); g.lineWidth = 2; g.strokeStyle = 'rgba(168,120,74,.35)'; g.stroke();
      }
    });
  };
  UI.card = function (ctx, x, y, w, h, o) {
    o = o || {}; var W = Math.round(w), H = Math.round(h), sel = !!o.selected, green = !!o.green;
    /* V3.02: Geminis kort (creme eller grønt). Valgt: varm glød og Geminis flueben */
    if (bild(green ? 'ui_kortbund_groen' : 'ui_kortbund')) {
      ctx.save(); if (sel) { ctx.shadowColor = 'rgba(255,190,30,.95)'; ctx.shadowBlur = 26; }
      ramme(ctx, green ? 'ui_kortbund_groen' : 'ui_kortbund', x - 4, y - 4, W + 8, H + 10, 0.14, 40); ctx.restore();
      if (sel) bildAt(ctx, 'ui_maerke_groen', x + W - 8, y + 8, 52);
      return;
    }
    blit(ctx, 'card|' + W + 'x' + H + '|' + sel + green, x, y, -14, -30, W + 44, H + 50, function (g) {
      var r = Math.min(26, W / 6);
      softShadow(g, W / 2, H + 4, W * 0.5, 12, 0.25);
      rr(g, 0, 4, W, H, r); g.fillStyle = sel ? '#c47a08' : '#d8c09a'; g.fill();
      rr(g, 0, 0, W, H, r);
      g.fillStyle = green ? vgrad(g, 0, H, [[0, '#e6f7d2'], [1, '#c2e6a0']]) : vgrad(g, 0, H, [[0, '#ffffff'], [1, '#fbf4e6']]);
      g.fill();
      if (sel) { g.lineWidth = 8; g.strokeStyle = '#ffc22e'; g.stroke(); rr(g, -2, -2, W + 4, H + 4, r + 2); g.lineWidth = 2.5; g.strokeStyle = '#a86206'; g.stroke(); }
      else { g.lineWidth = 3.5; g.strokeStyle = '#d4bc94'; g.stroke(); }
      if (sel) {
        var cx = W - 8, cy = 8;
        circ(g, cx, cy, 22); g.fillStyle = vgrad(g, cy - 22, cy + 22, [[0, '#6cd04a'], [1, '#2f9a2a']]); g.fill();
        g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke();
        g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(cx - 9, cy + 1); g.lineTo(cx - 3, cy + 8); g.lineTo(cx + 10, cy - 7); g.stroke();
      }
    });
  };
  UI.swatch = function (ctx, x, y, r, color, o) {
    o = o || {}; var R = Math.round(r), sel = !!o.selected;
    blit(ctx, 'sw|' + R + '|' + color + '|' + sel, x, y, -R - 16, -R - 14, R * 2 + 32, R * 2 + 36, function (g) {
      softShadow(g, 0, R * 0.85, R * 1.05, R * 0.4, 0.28);
      if (sel) { circ(g, 0, 0, R + 11); g.fillStyle = vgrad(g, -R - 11, R + 11, [[0, '#ffe46a'], [1, '#f2a010']]); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#9a5a06'; g.stroke(); }
      circ(g, 0, 0, R + 3); g.fillStyle = '#ffffff'; g.fill();
      if (!sel) { g.lineWidth = 2; g.strokeStyle = 'rgba(107,66,32,.35)'; g.stroke(); }
      var gr = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R);
      gr.addColorStop(0, 'rgba(255,255,255,.45)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.18)');
      circ(g, 0, 0, R - 1); g.fillStyle = color; g.fill(); g.fillStyle = gr; g.fill();
    });
  };

  /* ---------- peg-hånd: fingerspidsen trykker på (x, y) ---------- */
  UI.hand = function (ctx, x, y, k, t) {
    k = k || 1; t = t || 0;
    var ph = (t % 1.1) / 1.1, lift = ph < 0.55 ? Math.sin(ph / 0.55 * Math.PI) : 0;
    // ring, hver gang fingeren rører
    var rp = ph < 0.55 ? 1 : (ph - 0.55) / 0.45;
    if (rp < 1) {
      ctx.save(); ctx.globalAlpha *= (1 - rp) * 0.7; ctx.lineWidth = 6 * k; ctx.strokeStyle = '#ffffff';
      circ(ctx, x, y, (14 + rp * 42) * k); ctx.stroke(); ctx.restore();
    }
    var dx = lift * 22 * k, dy = lift * 30 * k, sc = 1.9 * k, tip = 33.7;
    /* dybde 0.2: Geminis hånd (ui_haand) peger opad. Fingerspidsen sidder øverst, lidt til venstre for midten */
    if (KG.DYBDE && !KG.DYBDE.off && KG.DYBDE.har('ui_haand')) {
      var hs = 150 * k, hi = sprite('icon', { kind: 'hand' }, hs / 80);
      if (hi) {
        var hw = hi.lw || hi.width, hh = hi.lh || hi.height;
        ctx.save(); ctx.translate(x + dx * 0.6, y + dy * 0.8); ctx.rotate(-0.25);
        ctx.drawImage(hi, -hw * 0.38, -hh * 0.06, hw, hh);
        ctx.restore(); return;
      }
    }
    var im = sprite('icon', { kind: 'hand' }, sc);
    if (!im) return;
    var lw = im.lw || im.width, lh = im.lh || im.height, ax = im.lax !== undefined ? im.lax : lw / 2, ay = im.lay !== undefined ? im.lay : lh / 2;
    ctx.save();
    ctx.translate(x + dx, y + dy); ctx.rotate(-0.38);
    var sq = 1 - (1 - lift) * 0.04;
    ctx.scale(sq, sq);
    ctx.drawImage(im, -ax, -ay + tip * sc, lw, lh);
    ctx.restore();
  };

  /* ---------- ekstra: træpodie til figurbyggeren (midten af toppen) ---------- */
  UI.podium = function (ctx, x, y, rx) {
    rx = Math.round(rx || 250); var ry = Math.round(rx * 0.21);
    if (bildAt(ctx, 'ui_podie_rund', x, y + ry * 0.3, rx * 2.15)) return;   // V3.02: Geminis træscene
    blit(ctx, 'podium|' + rx, x, y, -rx - 30, -ry - 10, rx * 2 + 60, ry * 2 + 50, function (g) {
      softShadow(g, 0, ry * 0.9, rx * 1.08, ry * 1.1, 0.35);
      g.fillStyle = vgrad(g, 0, ry + 18, [[0, '#a8743e'], [1, '#6e421e']]);
      g.beginPath(); g.ellipse(0, 16, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillRect(-rx, 0, rx * 2, 16);
      var gr = g.createRadialGradient(-rx * 0.2, -ry * 0.3, 10, 0, 0, rx);
      gr.addColorStop(0, '#f6d29a'); gr.addColorStop(0.7, '#dca468'); gr.addColorStop(1, '#c48a50');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 3; g.strokeStyle = '#8a5a30'; g.stroke();
      g.strokeStyle = 'rgba(138,90,48,.4)'; g.lineWidth = 1.6;
      for (var k = 1; k < 4; k++) { g.beginPath(); g.ellipse(0, 0, rx * k / 4, ry * k / 4, 0, 0, Math.PI * 2); g.stroke(); }
    });
  };

  KG.UI = UI;
  KG.UI.clearCache = function () { CACHE = {}; CN = 0; };
})();
