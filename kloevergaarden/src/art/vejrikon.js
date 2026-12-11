/* ============================================================
   KLØVERGÅRDEN · art/vejrikon.js  (v0.25)
   Ikoner for vejret: frost, hede (tørke og varme), regn (skybrud)
   og storm. Findes Geminis maleri (vejr_<id> i grafikmanifestet),
   bruges det. Ellers tegnes et enkelt ikon i kode.
   KG.vejrIkon(ctx, id, x, y, str, o)   o.ring: hvid kant, o.kryds: rødt kryds (tåler ikke)
   KG.taalIkoner(ctx, liste, x, y, str, o)  en række små ikoner centreret om x
   ============================================================ */
(function (KG) {
  'use strict';
  var BG = { frost: '#d7efff', hede: '#fff0b8', regn: '#d6e4fb', storm: '#e4e8ec' };
  var RING = { frost: '#59b4ea', hede: '#f0a92a', regn: '#3f74c7', storm: '#7e8a96' };
  var INK = '#3b2a1c';

  KG.harGrafik = function (n) { var f = KG.GRAFIK && KG.GRAFIK.filer && KG.GRAFIK.filer[n]; return !!(f && f.s === 'available'); };

  function snefnug(ctx, r) {
    ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
    for (var pass = 0; pass < 2; pass++) {
      ctx.lineWidth = pass ? r * 0.09 : r * 0.2; ctx.strokeStyle = pass ? '#ffffff' : '#59b4ea';
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(c * r * 0.72, s * r * 0.72); ctx.stroke();
        var bx = c * r * 0.42, by = s * r * 0.42, l = r * 0.2;
        [-0.75, 0.75].forEach(function (d) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + d) * l, by + Math.sin(a + d) * l); ctx.stroke(); });
      }
    }
  }
  function sol(ctx, r) {
    ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.ellipse(0, r * 0.5, r * 0.7, r * 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.42); ctx.lineTo(-r * 0.1, r * 0.55); ctx.lineTo(r * 0.05, r * 0.45); ctx.moveTo(r * 0.2, r * 0.38); ctx.lineTo(r * 0.35, r * 0.56); ctx.stroke();
    ctx.save(); ctx.translate(0, -r * 0.1);
    ctx.strokeStyle = '#f39c1f'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); ctx.stroke(); }
    ctx.fillStyle = '#ffd43a'; ctx.strokeStyle = '#f39c1f'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, 0, r * 0.33, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function sky(ctx, r, col) {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.1, r * 0.26, 0, 7); ctx.arc(r * 0.05, -r * 0.28, r * 0.33, 0, 7); ctx.arc(r * 0.38, -r * 0.06, r * 0.24, 0, 7);
    ctx.roundRect(-r * 0.56, -r * 0.1, r * 1.16, r * 0.3, r * 0.15); ctx.fill();
  }
  function regn(ctx, r) {
    sky(ctx, r, '#6c7b92');
    ctx.fillStyle = '#3f8de0';
    [[-r * 0.32, r * 0.42], [0, r * 0.55], [r * 0.32, r * 0.42], [-r * 0.16, r * 0.72], [r * 0.18, r * 0.72]].forEach(function (q) {
      ctx.beginPath(); ctx.moveTo(q[0], q[1] - r * 0.15); ctx.quadraticCurveTo(q[0] + r * 0.1, q[1], q[0], q[1] + r * 0.06); ctx.quadraticCurveTo(q[0] - r * 0.1, q[1], q[0], q[1] - r * 0.15); ctx.fill();
    });
  }
  function storm(ctx, r) {
    ctx.strokeStyle = '#5b6875'; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.12;
    [[-r * 0.35, r * 0.55, -r * 0.3], [-r * 0.5, r * 0.7, 0], [-r * 0.3, r * 0.45, r * 0.3]].forEach(function (q) {
      ctx.beginPath(); ctx.moveTo(q[0], q[2]); ctx.lineTo(q[1] - r * 0.2, q[2]);
      ctx.arc(q[1] - r * 0.2, q[2] - r * 0.14, r * 0.14, Math.PI / 2, -Math.PI * 0.7, true); ctx.stroke();
    });
    ctx.fillStyle = '#7bb35a'; ctx.save(); ctx.translate(r * 0.42, r * 0.42); ctx.rotate(-0.6); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.16, r * 0.08, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  var TEGN = { frost: snefnug, hede: sol, regn: regn, storm: storm };

  KG.vejrIkon = function (ctx, id, x, y, str, o) {
    o = o || {};
    var r = str / 2;
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (KG.harGrafik('vejr_' + id) && !o.kode) {
      KG.putFit(ctx, 'item', { kind: 'vejr_' + id }, x, y, str, str);
    } else {
      ctx.translate(x, y);
      ctx.fillStyle = BG[id]; ctx.strokeStyle = o.ring === false ? INK : RING[id]; ctx.lineWidth = Math.max(2, r * 0.12);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.94, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.94, 0, 7); ctx.clip();
      TEGN[id](ctx, r * 0.95);
      ctx.translate(-x, -y);
    }
    ctx.restore();
    if (o.kryds) {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#e2523d'; ctx.lineWidth = Math.max(3, r * 0.16); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.6); ctx.stroke(); ctx.restore();
    }
  };
  /* en række ikoner for det, en afgrøde tåler. Returnerer bredden */
  KG.taalIkoner = function (ctx, liste, x, y, str, o) {
    o = o || {};
    var gap = o.gap != null ? o.gap : str * 0.12, w = liste.length * str + Math.max(0, liste.length - 1) * gap, x0 = o.venstre ? x : x - w / 2;
    liste.forEach(function (id, i) { KG.vejrIkon(ctx, id, x0 + str / 2 + i * (str + gap), y, str, o); });
    return w;
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
