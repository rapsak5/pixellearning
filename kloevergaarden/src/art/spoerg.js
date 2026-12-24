/* ============================================================
   KLØVERGÅRDEN · art/spoerg.js  (V3.17, Kaspers ønske 24/12)
   Billeder til svarene i kløverspørgsmålene, så børn, der ikke kan læse, kan se dem.
   Lægges efter dybde.js, modtagere.js og soeen.js.

   KG.putFit(ctx, 'fil', {n})     en malet fil fra assets/grafik direkte, fx dyr_bladlus
   KG.putFit(ctx, 'spm', {kind})  små tegninger i kode: vikinghjelm, flag, måne, rod ...
   KG.SPM.tegn(ctx, a, cx, cy, w, h)  svar, der viser en mængde eller et mål. a er én af:
     {n, af, tal}     n billeder af 'af' og tallet under (3, 30 og 300 mælk ser forskellige ud)
     {ud, i, af}      ud af i, fx 1 af 10 køer i farver
     {kal, enhed}     kalender med tal og enhed (3 år)
     {cm, fisk}       fisk med lineal under
     {kage}           fødselsdagskage med tallet på
     {ur}             ur, hvor så mange af døgnets timer er farvet
     {mark}           Danmark som en rund mark, hvor så mange procent er grøn
   ============================================================ */
(function () {
  'use strict';
  var KG = window.KG, A = KG && KG.ART; if (!A || !A.sprite) return;
  var INK = '#5b3a1e', S = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ';
  function flag(ind) { return '<path d="M16 96V8"' + S + ' stroke-width="5"/><clipPath id="f"><rect x="18" y="12" width="78" height="54" rx="4"/></clipPath><g clip-path="url(#f)">' + ind + '</g><rect x="18" y="12" width="78" height="54" rx="4" fill="none"' + S + '/>'; }
  var r = function (x, y, w, h, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; };
  function hus(tag, streger) {
    return '<path d="M20 50V90H80V50" fill="#fff3d6"' + S + '/><rect x="43" y="64" width="15" height="26" rx="2" fill="#7fae5a"' + S + '/><rect x="26" y="60" width="11" height="11" fill="#bfe3f2"' + S + '/><rect x="64" y="60" width="11" height="11" fill="#bfe3f2"' + S + '/><path d="M8 54Q26 14 34 12H66Q74 14 92 54Q50 62 8 54Z" fill="' + tag + '"' + S + '/>' + streger;
  }
  var strI = ''; for (var q = 0; q < 9; q++) strI += '<path d="M' + (32 + q * 4.6) + ' 17L' + (17 + q * 8.4) + ' 50" stroke="#a87b32" stroke-width="2" stroke-linecap="round"/>';
  var stjerner = ''; for (q = 0; q < 12; q++) stjerner += '<circle cx="' + (24 + (q % 4) * 8) + '" cy="' + (18 + Math.floor(q / 4) * 9) + '" r="2" fill="#fff"/>';
  var striber = ''; for (q = 0; q < 7; q++) striber += r(18, 12 + q * 7.8, 78, 3.9, '#c8313f');
  var T = {
    dk: flag(r(18, 12, 78, 54, '#d02b3a') + r(40, 12, 9, 54, '#fff') + r(18, 34.5, 78, 9, '#fff')),
    england: flag(r(18, 12, 78, 54, '#fff') + r(52, 12, 11, 54, '#d02b3a') + r(18, 33.5, 78, 11, '#d02b3a')),
    usa: flag(r(18, 12, 78, 54, '#fff') + striber + r(18, 12, 36, 31, '#33508f') + stjerner),
    tyskland: flag(r(18, 12, 78, 18, '#2b2b2b') + r(18, 30, 78, 18, '#d02b3a') + r(18, 48, 78, 18, '#f3c433')),
    italien: flag(r(18, 12, 26, 54, '#3b9a56') + r(44, 12, 26, 54, '#fff') + r(70, 12, 26, 54, '#d02b3a')),
    vikinger: '<path d="M22 52Q4 46 8 16Q18 34 32 36Z" fill="#fff3d6"' + S + '/><path d="M78 52Q96 46 92 16Q82 34 68 36Z" fill="#fff3d6"' + S + '/><path d="M18 62Q18 22 50 20Q82 22 82 62Z" fill="#aab4bd"' + S + '/><path d="M44 21H56V62H44Z" fill="#d9a441"' + S + '/><path d="M14 60H86V72H14Z" fill="#d9a441"' + S + '/><path d="M45 72H55V88Q50 92 45 88Z" fill="#aab4bd"' + S + '/><circle cx="26" cy="66" r="2.4" fill="#5b3a1e"/><circle cx="74" cy="66" r="2.4" fill="#5b3a1e"/>',
    romere: '<path d="M20 44Q22 6 56 6Q92 10 92 46Q80 30 62 26Q38 24 32 44Z" fill="#d02b3a"' + S + '/><path d="M24 62Q22 24 54 24Q82 26 82 62V84Q74 90 66 86V62H48Q46 78 34 88Q24 84 24 62Z" fill="#e3b04b"' + S + '/><path d="M26 56H82" fill="none"' + S + '/>',
    maane: '<rect x="6" y="6" width="88" height="88" rx="20" fill="#2f3f73"' + S + '/><path d="M60 20A32 32 0 1 0 78 66A26 26 0 0 1 60 20Z" fill="#ffe59a"' + S + '/><g fill="#fff"><circle cx="78" cy="28" r="3"/><circle cx="84" cy="46" r="2"/><circle cx="24" cy="22" r="2.4"/><circle cx="68" cy="40" r="2"/></g>',
    solopgang: '<rect x="6" y="6" width="88" height="88" rx="20" fill="#ffd9a0"' + S + '/><g stroke="#f39a2d" stroke-width="5" stroke-linecap="round"><path d="M50 18V28M24 28L31 36M76 28L69 36M14 52H23M86 52H77"/></g><circle cx="50" cy="60" r="21" fill="#ffc93c"' + S + '/><path d="M7.500 62Q30 52 52 62T92.500 60V76Q92 92 76 92.500H24Q8 92 7.500 76Z" fill="#7cb950"' + S + '/>',
    foraar: '<path d="M50 94V54" stroke="#8a5a30" stroke-width="9" stroke-linecap="round"/><path d="M50 72L32 58M50 66L70 52" stroke="#8a5a30" stroke-width="5" stroke-linecap="round"/><g fill="#ffd0de"' + S + '><circle cx="28" cy="46" r="17"/><circle cx="72" cy="42" r="18"/><circle cx="50" cy="28" r="21"/><circle cx="50" cy="50" r="16"/></g><g fill="#f58aa8"><circle cx="24" cy="42" r="3.500"/><circle cx="36" cy="52" r="3.500"/><circle cx="46" cy="22" r="3.500"/><circle cx="58" cy="36" r="3.500"/><circle cx="74" cy="36" r="3.500"/><circle cx="68" cy="50" r="3.500"/><circle cx="48" cy="52" r="3.500"/></g>',
    gaer: '<path d="M20 44L52 32L84 44L52 58Z" fill="#f4e3bd"' + S + '/><path d="M20 44V72L52 88V58Z" fill="#e3cb96"' + S + '/><path d="M84 44V72L52 88V58Z" fill="#d3b67c"' + S + '/><g fill="#fff"' + S + ' stroke-width="2"><circle cx="38" cy="20" r="6"/><circle cx="54" cy="12" r="8"/><circle cx="70" cy="24" r="5"/></g>',
    kerner: '<path d="M50 24Q36 10 20 22Q4 40 18 70Q32 96 50 86Q68 96 82 70Q96 40 80 22Q64 10 50 24Z" fill="#d6373a"' + S + '/><path d="M50 32Q38 20 26 30Q14 44 26 68Q36 86 50 78Q64 86 74 68Q86 44 74 30Q62 20 50 32Z" fill="#fff6d8"/><path d="M50 24Q50 14 56 6" fill="none"' + S + ' stroke-width="5"/><g fill="#6b3b1a"' + S + ' stroke-width="1.500"><ellipse cx="42" cy="50" rx="4.500" ry="8" transform="rotate(14 42 50)"/><ellipse cx="58" cy="50" rx="4.500" ry="8" transform="rotate(-14 58 50)"/><ellipse cx="50" cy="63" rx="4.500" ry="7"/></g>',
    is: '<path d="M4 74H96V92Q50 98 4 92Z" fill="#6fb7de"' + S + '/><path d="M14 76L30 34L42 46L56 12L72 44L80 40L90 76Z" fill="#eaf7ff"' + S + '/><path d="M56 12L50 44L58 60L52 76M30 34L32 56L26 76" fill="none" stroke="#a9d3ea" stroke-width="3"/>',
    afrika: '<rect x="4" y="8" width="92" height="84" rx="16" fill="#ffc36b"' + S + '/><circle cx="72" cy="34" r="13" fill="#fff0a8"/><path d="M5.500 72Q50 62 94.500 72V78Q94 90 82 90.500H18Q6 90 5.500 78Z" fill="#d18f3c"/><path d="M36 76Q38 56 34 44M36 58L48 44" fill="none" stroke="#5b3a1e" stroke-width="5" stroke-linecap="round"/><path d="M8 42Q14 26 34 28Q58 26 62 42Q50 48 34 46Q18 48 8 42Z" fill="#5f9a45"' + S + '/>',
    loebe: '<path d="M40 14H60V34L74 56V84Q74 92 66 92H34Q26 92 26 84V56L40 34Z" fill="#eef8fb"' + S + '/><path d="M28 60H72V83Q72 90 65 90H35Q28 90 28 83Z" fill="#f2d68a"/><rect x="36" y="6" width="28" height="12" rx="3" fill="#b98446"' + S + '/><path d="M40 72Q50 66 60 72" fill="none"' + S + '/>',
    vand: '<path d="M50 6Q20 46 20 64A30 30 0 0 0 80 64Q80 46 50 6Z" fill="#5db4e6"' + S + '/><path d="M34 64Q34 78 47 82" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    ild: '<path d="M50 6Q56 28 72 42Q88 62 76 80Q66 94 50 94Q32 94 23 80Q14 60 32 42Q34 54 42 56Q36 28 50 6Z" fill="#f2762e"' + S + '/><path d="M50 50Q66 66 62 80Q58 90 50 90Q40 90 38 80Q36 68 50 50Z" fill="#ffd34d"/>',
    roeg: '<g fill="#dfe7ec"' + S + '><circle cx="30" cy="66" r="19"/><circle cx="56" cy="56" r="24"/><circle cx="78" cy="70" r="15"/></g><path d="M50 10V38M37 17L63 31M63 17L37 31" stroke="#4aa3d8" stroke-width="5" stroke-linecap="round"/>',
    klit: '<rect x="4" y="8" width="92" height="84" rx="16" fill="#bfe3f2"' + S + '/><path d="M5.500 66Q26 38 50 56Q74 34 94.500 54V78Q94 90 82 90.500H18Q6 90 5.500 78Z" fill="#f0d79a"' + S + '/><g stroke="#6f9a3e" stroke-width="3.500" stroke-linecap="round" fill="none"><path d="M28 52Q26 40 18 34M29 52V32M30 52Q32 40 40 36M72 48Q70 38 62 34M73 48V28M74 48Q78 36 86 34"/></g>',
    rod: '<path d="M34 8Q30 20 40 28M50 4V26M66 8Q70 20 60 28" fill="none" stroke="#6da544" stroke-width="7" stroke-linecap="round"/><path d="M34 30Q50 22 66 30Q66 58 52 76Q50 88 46 96Q46 82 42 72Q32 54 34 30Z" fill="#c99a62"' + S + '/><path d="M36 48Q22 52 14 66M63 50Q78 56 84 72M44 70Q34 76 30 88M56 66Q66 76 68 88" fill="none" stroke="#b07f47" stroke-width="5" stroke-linecap="round"/>',
    straatag: hus('#d8ab57', strI),
    vinger: '<g stroke="#8fb8cc" stroke-width="4" stroke-linecap="round"><path d="M4 28H16M2 44H14M84 28H96M86 44H98"/></g><g fill="#dff2fa"' + S + '><ellipse cx="32" cy="36" rx="13" ry="22" transform="rotate(-38 32 36)"/><ellipse cx="68" cy="36" rx="13" ry="22" transform="rotate(38 68 36)"/></g><ellipse cx="50" cy="62" rx="18" ry="28" fill="#f7bd32"' + S + '/><path d="M33 56H67M33 68H67M37 80H63" stroke="#4a3018" stroke-width="6"/><circle cx="50" cy="34" r="12" fill="#5b3a1e"/><circle cx="45" cy="32" r="3" fill="#fff"/><circle cx="55" cy="32" r="3" fill="#fff"/>',
    larve: '<g fill="#8cc152"' + S + '><circle cx="82" cy="66" r="12"/><circle cx="68" cy="58" r="14"/><circle cx="52" cy="62" r="15"/><circle cx="36" cy="58" r="16"/></g><path d="M16 32L8 18M28 30L30 14" fill="none"' + S + '/><circle cx="22" cy="46" r="18" fill="#a5d86a"' + S + '/><g fill="#5b3a1e"><circle cx="8" cy="17" r="4"/><circle cx="30" cy="13" r="4"/><circle cx="15" cy="43" r="3.4"/><circle cx="28" cy="43" r="3.4"/></g><path d="M15 52Q21 58 28 52" fill="none"' + S + '/><path d="M40 76V84M54 78V86M68 74V82M80 79V86" fill="none"' + S + ' stroke-width="5"/>',
    oeje: '<ellipse cx="50" cy="50" rx="42" ry="34" fill="#fff"' + S + ' stroke-width="5"/><circle cx="50" cy="50" r="20" fill="#5b3a1e"/><circle cx="43" cy="42" r="7" fill="#fff"/>',
    mave: '<path d="M30 10Q36 26 24 38Q4 60 24 80Q46 98 72 84Q96 66 78 44Q66 34 50 44Q46 28 44 8Z" fill="#f2a0a0"' + S + ' stroke-width="4"/><path d="M34 62Q50 74 68 62" fill="none"' + S + '/>',
    aldrig: '<circle cx="50" cy="50" r="40" fill="#fff" stroke="#d6453a" stroke-width="11"/><path d="M22 78L78 22" stroke="#d6453a" stroke-width="11"/>',
    frem: '<path d="M18 50H78M56 26L80 50L56 74" fill="none"' + S + ' stroke-width="11"/>'
  };
  /* S har sin egen stregbredde. Står der én til i samme tegn, gælder den sidste */
  var ryd = function (x) { return x.replace(/<[^>]+>/g, function (m) { var i = m.lastIndexOf(' stroke-width='); return i < 0 ? m : m.slice(0, i).replace(/ stroke-width="[^"]*"/g, '') + m.slice(i); }); };
  var cache = {}, prev = A.sprite, G = KG.GRAFIK, D = KG.DYBDE;
  A.sprite = function (name, p) {
    if (name !== 'spm' && name !== 'fil') return prev.apply(this, arguments);
    p = p || {}; var key = name + (p.n || p.kind); if (cache[key]) return cache[key];
    if (name === 'fil') {
      var e = G && G.filer[p.n];
      if (!e || !D || !D.har(p.n)) return prev.call(this, 'icon', { kind: 'star' });
      var sk = 100 / Math.max(e.w, e.h);
      return (cache[key] = { png: D.url(p.n), fil: p.n, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>', w: e.w * sk, h: e.h * sk, ax: 0, ay: 0, mw: e.w, mh: e.h, bb: e.bb });
    }
    return (cache[key] = { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">' + ryd(T[p.kind] || T.aldrig) + '</svg>', w: 100, h: 100, ax: 50, ay: 50 });
  };

  /* ---------- mængder og mål ---------- */
  var put = function (ctx, a, x, y, w, h) { return KG.putFit(ctx, a.name, a.params || {}, x, y, w, h); };
  var txt = function (ctx, x, y, s, size, fill) { KG.ui.text(ctx, x, y, s, size, { fill: fill || KG.COL.green, weight: 800 }); };
  function net(ctx, n, af, cx, cy, w, h) {
    var vis = Math.min(n, 300), kol = Math.max(1, Math.ceil(Math.sqrt(vis * w / h))), rk = Math.ceil(vis / kol);
    if (vis === 2) { kol = 2; rk = 1; }
    var c = Math.min(w / kol, h / rk), x0 = cx - (kol - 1) * c / 2, y0 = cy - (rk - 1) * c / 2;
    for (var i = 0; i < vis; i++) { var rad = Math.floor(i / kol), iRad = Math.min(kol, vis - rad * kol); put(ctx, af, x0 + (i % kol) * c + (kol - iRad) * c / 2, y0 + rad * c, c * 0.94, c * 0.94); }
  }
  /* en sværm: prikker i en rund sky. Bruges, når tallet er for stort til at tegne hver enkelt */
  function svaerm(ctx, taet, af, cx, cy, w, h) {
    ctx.save(); ctx.fillStyle = '#8a5a1e';
    for (var i = 0; i < taet; i++) { var v = i * 2.39996, rr = Math.sqrt((i + 0.5) / taet); ctx.beginPath(); ctx.arc(cx + Math.cos(v) * rr * w * 0.48, cy + Math.sin(v) * rr * h * 0.48, 2.7, 0, 7); ctx.fill(); }
    ctx.restore(); put(ctx, af, cx, cy, w * 0.36, h * 0.36);
  }
  KG.SPM = {
    er: function (a) { return !!a && (a.n != null || a.ud != null || a.kal != null || a.cm != null || a.kage != null || a.ur != null || a.mark != null); },
    tegn: function (ctx, a, cx, cy, w, h) {
      var i, v;
      if (a.n != null) {
        var tal = a.tal == null ? String(a.n) : a.tal, th = tal ? h * 0.27 : 0, ih = h - th;
        if (a.taet) svaerm(ctx, a.taet, a.af, cx, cy - th / 2, w, ih); else net(ctx, a.n, a.af, cx, cy - th / 2, w, ih);
        if (tal) txt(ctx, cx, cy + h / 2 - th * 0.38, tal, Math.min(h * 0.27, w * 1.6 / tal.length));
      } else if (a.ud != null) {
        var kol = 4, c = Math.min(w / 4, h / 3);
        for (i = 0; i < a.i; i++) { var rk = Math.floor(i / kol), ir = Math.min(kol, a.i - rk * kol); ctx.save(); if (i >= a.ud) ctx.globalAlpha *= 0.2; put(ctx, a.af, cx + ((i % kol) - (ir - 1) / 2) * c, cy + (rk - 1) * c, c * 0.94, c * 0.94); ctx.restore(); }
      } else if (a.kal != null) {
        var kw = Math.min(w, h) * 0.86, x = cx - kw / 2, y = cy - kw / 2;
        ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#fffdf5'; ctx.beginPath(); ctx.roundRect(x, y, kw, kw, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d6453a'; ctx.beginPath(); ctx.roundRect(x + 3, y + 3, kw - 6, kw * 0.22, [21, 21, 0, 0]); ctx.fill();
        ctx.fillStyle = INK; [0.27, 0.73].forEach(function (f) { ctx.beginPath(); ctx.roundRect(x + kw * f - 6, y - 14, 12, 34, 6); ctx.fill(); }); ctx.restore();
        var s = String(a.kal); txt(ctx, cx, cy + kw * 0.06, s, Math.min(kw * 0.42, kw * 1.35 / s.length)); txt(ctx, cx, cy + kw * 0.36, a.enhed, Math.min(kw * 0.17, kw * 1.4 / a.enhed.length), INK);
      } else if (a.cm != null) {
        /* linealen er lige lang på alle kort, så fiskene kan sammenlignes */
        var mx = a.max || 100, L = w * 0.96, x1 = cx - L / 2, y1 = cy + h * 0.12;
        KG.putFit(ctx, 'soe_fisk', { art: a.fisk }, x1 + L * a.cm / mx / 2, cy - h * 0.14, L * a.cm / mx, h * 0.42);
        ctx.save(); ctx.fillStyle = '#ffd86b'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x1, y1, L, h * 0.13, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f39a2d'; ctx.fillRect(x1 + 2, y1 + 2, L * a.cm / mx - 2, h * 0.13 - 4);
        ctx.lineWidth = 3; for (i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(x1 + L * i / 10, y1); ctx.lineTo(x1 + L * i / 10, y1 + h * (i === 5 ? 0.09 : 0.055)); ctx.stroke(); } ctx.restore();
        txt(ctx, cx, cy + h * 0.4, String(a.cm), h * 0.24);
      } else if (a.kage != null) {
        ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = INK; var kb = w * 0.8, yb = cy + h * 0.42, nl = Math.min(a.kage, 18);
        for (i = 0; i < nl; i++) { var lx = cx + (i - (nl - 1) / 2) * Math.min(kb * 0.13, kb * 0.86 / nl); ctx.fillStyle = ['#5db4e6', '#f58aa8', '#7cb950'][i % 3]; ctx.fillRect(lx - 4, cy - h * 0.3, 8, h * 0.2); ctx.fillStyle = '#f39a2d'; ctx.beginPath(); ctx.ellipse(lx, cy - h * 0.35, 5, 10, 0, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cx - kb / 2, cy - h * 0.12, kb, h * 0.54, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f7a8bd'; ctx.beginPath(); ctx.roundRect(cx - kb / 2 + 3, cy - h * 0.12 + 3, kb - 6, h * 0.12, 14); ctx.fill(); ctx.restore();
        txt(ctx, cx, yb - h * 0.2, String(a.kage), h * 0.32);
      } else if (a.ur != null) {
        var R = Math.min(w, h) * 0.45; ctx.save(); ctx.fillStyle = '#fffdf5'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
        ctx.fillStyle = '#7cc04a'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a.ur / 24); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.lineWidth = 4;
        for (i = 0; i < 24; i++) { v = i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(v) * R * 0.88, cy + Math.sin(v) * R * 0.88); ctx.lineTo(cx + Math.cos(v) * R * 0.97, cy + Math.sin(v) * R * 0.97); ctx.stroke(); }
        ctx.restore(); txt(ctx, cx, cy + 4, String(a.ur), R * 0.72, INK);
      } else if (a.mark != null) {
        var R2 = Math.min(w, h) * 0.45; ctx.save(); ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, 7); ctx.fill(); ctx.clip();
        ctx.fillStyle = '#7cc04a'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a.mark / 100); ctx.fill(); ctx.restore();
        ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, 7); ctx.stroke(); ctx.restore();
        put(ctx, { name: 'crop', params: { crop: 'korn', stage: 3, seed: 3 } }, cx + R2 * 0.42, cy - R2 * 0.2, R2 * 0.7, R2 * 0.7);
      }
      return true;
    }
  };
})();
