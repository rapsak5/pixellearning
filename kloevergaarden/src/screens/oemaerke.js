/* ============================================================
   KLØVERGÅRDEN · screens/oemaerke.js (V3.01, del F)
   Ø-mærket: panelet med de seks krav, kontrollantens besøg og
   mærket på laden og gårdbutikken. Reglerne står i sim/oemaerke.js.

   * Ø-skiltet hænger på laden fra start (gråt). Tryk på det, så åbner panelet.
     Gårdbutikkens panel har også en Ø-knap.
   * Hvert krav er et stort billede med en bjælke og et flueben. Tryk på et krav, så læser Otto det op.
   * Nederst: omlægningen (tre dage) og, når den er færdig, knappen til kontrollanten.
   * Kontrollantens besøg er en lille scene tegnet i kode (LAG.oeBesoeg).
   * Tegningerne (mærket, kontrollanten og giften med kryds) lægges oven på KG.ART som nye navne.
   * Tre Vidste du-kort om Ø-mærket (trigger 'oemaerke').
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, SIM = KG.SIM, ui = KG.ui, COL = KG.COL, FX = KG.FX, LAG = KG.LAG;
  if (!KG.OE_KRAV || !LAG) return;
  const T = KG.OE_TXT, KRAV = KG.OE_KRAV, kravAf = (id) => KRAV.find((k) => k.id === id);
  const RED = '#c8202e';

  /* ---------- tegninger i kode (SVG som resten af grafikken) ---------- */
  const svg = (vb, w, h, body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="' + w + '" height="' + h + '">' + body + '</svg>';
  /* Ø-mærket: rødt og rundt med et hvidt Ø. graa: endnu ikke fået (blegt). farve: til Vidste du-kortet */
  function maerke(p) {
    const F = { roed: ['#e03a3f', '#b0141f', '#6e0a12'], groen: ['#4caf50', '#2f7d32', '#1b4a1d'], blaa: ['#4a8ad8', '#2a5ea8', '#16365f'], graa: ['#d8d0c4', '#b4aa9c', '#857a6c'] };
    const c = F[p.graa ? 'graa' : p.farve || 'roed'] || F.roed, hvid = p.graa ? '#fbf8f2' : '#ffffff';
    const b = '<defs><radialGradient id="oeg' + (p.graa ? 'g' : p.farve || 'r') + '" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient></defs>' +
      '<circle cx="60" cy="63" r="56" fill="#000" opacity=".18"/>' +
      '<circle cx="60" cy="60" r="56" fill="url(#oeg' + (p.graa ? 'g' : p.farve || 'r') + ')" stroke="' + c[2] + '" stroke-width="4"/>' +
      '<circle cx="60" cy="60" r="46" fill="none" stroke="' + hvid + '" stroke-width="3.5"' + (p.graa ? ' stroke-dasharray="7 6"' : '') + '/>' +
      '<ellipse cx="60" cy="60" rx="17" ry="23" fill="none" stroke="' + hvid + '" stroke-width="9"/>' +
      '<path d="M41 86 L79 34" stroke="' + hvid + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M22 46 Q30 22 56 14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>';
    return { svg: svg('0 0 120 124', 60, 62, b), w: 60, h: 62, ax: 30, ay: 31 };
  }
  /* sprøjten med rødt kryds: ingen gift på Kløvergården */
  function gift() {
    const b = '<path d="M40 30 L58 30 L58 22 L76 22 L80 30 L70 34 L70 40 L48 40 L48 46 Z" fill="#9aa4a8" stroke="#4a5458" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="34" y="44" width="44" height="58" rx="10" fill="#c9d4c0" stroke="#4a5458" stroke-width="3"/>' +
      '<rect x="40" y="58" width="32" height="22" rx="4" fill="#f4f0e0" stroke="#4a5458" stroke-width="2"/>' +
      '<path d="M50 64 L62 76 M62 64 L50 76" stroke="#4a5458" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="90" cy="20" r="3" fill="#9aa4a8"/><circle cx="98" cy="28" r="2.5" fill="#9aa4a8"/><circle cx="96" cy="14" r="2" fill="#9aa4a8"/>' +
      '<circle cx="60" cy="60" r="50" fill="none" stroke="' + RED + '" stroke-width="10"/><path d="M25 95 L95 25" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>';
    return { svg: svg('0 0 120 120', 60, 60, b), w: 60, h: 60, ax: 30, ay: 30 };
  }
  /* kontrollanten: en venlig figur i samme stil som landmanden, med kasket, skriveplade og et lille Ø på brystet */
  const KLOOK = { skin: ['#f6c9a0', '#e2a67a'], hair: '#5a3a24', style: 'kort', hat: 'kasket', hatcol: '#2f7a4a', shirt: '#4f86c6', pants: '#3e4c63', boots: '#7a5232', iris: '#4a7aa8' };
  function kontrollant(p) {
    const A = KG.ART; if (!A || typeof A.figur !== 'function') return null;
    const f = A.figur(KLOOK, { wave: !!p.vink, flip: false });
    const plade = '<g transform="translate(270 404) rotate(-10)"><rect x="-34" y="-46" width="68" height="92" rx="7" fill="#b07a44" stroke="#4a2a12" stroke-width="3"/>' +
      '<rect x="-26" y="-34" width="52" height="72" rx="3" fill="#fffdf4" stroke="#8a6a48" stroke-width="1.5"/><rect x="-14" y="-52" width="28" height="14" rx="4" fill="#9aa4a8" stroke="#4a5458" stroke-width="2.5"/>' +
      '<path d="M-18 -18 L-13 -12 L-4 -24 M-18 4 L-13 10 L-4 -2 M-18 26 L-13 32 L-4 20" stroke="#3f9a45" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M2 -18 L20 -18 M2 4 L20 4 M2 26 L20 26" stroke="#b4a890" stroke-width="3" stroke-linecap="round"/></g>';
    const pin = '<circle cx="172" cy="338" r="13" fill="' + RED + '" stroke="#6e0a12" stroke-width="2.5"/><ellipse cx="172" cy="338" rx="4.5" ry="6" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M166.5 345 L177.5 331" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
    const k = 131 / 600, w = +(320 * k).toFixed(2), h = +(620 * k).toFixed(2);
    return { svg: svg('40 20 320 620', w, h, f.body + pin + (p.vink ? '' : plade)), w, h, ax: +(160 * k).toFixed(2), ay: +(600 * k).toFixed(2) };
  }
  const NYE = { oe_maerke: maerke, oe_gift: gift, kontrollant };
  if (KG.ART && typeof KG.ART.sprite === 'function' && !KG.ART.oeNye) {
    const orig = KG.ART.sprite, cache = {};
    KG.ART.sprite = function (name, params) {
      if (NYE[name]) { const key = name + JSON.stringify(params || {}); if (!(key in cache)) { try { const o = NYE[name](params || {}); cache[key] = (o && KG.ART.pngFra && KG.ART.pngFra(name, params || {}, o)) || o; } catch (e) { cache[key] = null; } } if (cache[key]) return cache[key]; }   // V3.02: Geminis billede, når det findes
      return orig.apply(this, arguments);
    };
    KG.ART.oeNye = 1;
  }

  /* ---------- billedet til hvert krav ---------- */
  const kravArt = (ctx, id, cx, cy, s, alpha) => {
    const o = alpha == null ? undefined : { alpha };
    if (id === 'gift') KG.putFit(ctx, 'oe_gift', {}, cx, cy, 150 * s, 150 * s, o);
    else if (id === 'graes') { graes(ctx, cx, cy + 42 * s, s * 0.9, alpha); KG.putFit(ctx, 'cow', { seed: 2 }, cx, cy - 6 * s, 128 * s, 106 * s, o); }
    else if (id === 'skifte') {
      KG.putFit(ctx, 'crop', { crop: 'korn', stage: 3, seed: 3 }, cx - 40 * s, cy + 6 * s, 90 * s, 110 * s, o);
      KG.putFit(ctx, 'crop', { crop: 'kartoffel', stage: 3, seed: 4 }, cx + 42 * s, cy + 12 * s, 90 * s, 100 * s, o);
      pil(ctx, cx, cy - 50 * s, s, alpha);
    } else if (id === 'kloever') KG.putFit(ctx, 'crop', { crop: 'kloever', stage: 3, seed: 5 }, cx, cy, 140 * s, 140 * s, o);
    else if (id === 'foder') { KG.putFit(ctx, 'icon', { kind: 'lade' }, cx - 24 * s, cy - 10 * s, 110 * s, 110 * s, o); KG.putFit(ctx, 'item', { kind: 'korn' }, cx + 42 * s, cy + 36 * s, 80 * s, 80 * s, o); }
    else if (id === 'kompost') KG.putFit(ctx, 'compost', {}, cx, cy, 150 * s, 130 * s, o);
  };
  function graes(ctx, x, y, s, a) {
    ctx.save(); if (a != null) ctx.globalAlpha *= a;
    ctx.fillStyle = '#7cc254'; ctx.beginPath(); ctx.ellipse(x, y, 70 * s, 16 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4f9a34'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { const gx = x + i * 19 * s; ctx.beginPath(); ctx.moveTo(gx, y + 4 * s); ctx.lineTo(gx - 5 * s, y - 14 * s); ctx.moveTo(gx, y + 4 * s); ctx.lineTo(gx + 6 * s, y - 12 * s); ctx.stroke(); }
    ctx.restore();
  }
  /* en rund pil: afgrøderne skifter */
  function pil(ctx, x, y, s, a) {
    ctx.save(); if (a != null) ctx.globalAlpha *= a;
    ctx.strokeStyle = '#3f9a45'; ctx.fillStyle = '#3f9a45'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y + 30 * s, 40 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    const ex = x + Math.cos(Math.PI * 1.85) * 40 * s, ey = y + 30 * s + Math.sin(Math.PI * 1.85) * 40 * s;
    ctx.beginPath(); ctx.moveTo(ex + 14 * s, ey + 2 * s); ctx.lineTo(ex - 6 * s, ey - 12 * s); ctx.lineTo(ex - 4 * s, ey + 12 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const bar = (ctx, x, y, w, h, frac, ok) => {
    ctx.save();
    ctx.fillStyle = 'rgba(90,52,24,.22)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = ok ? COL.green : '#f0b030'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,52,24,.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
    ctx.restore();
  };
  const flueben = (ctx, x, y, r) => {
    ctx.save(); ctx.fillStyle = COL.green; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = r * 0.14; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.lineWidth = r * 0.24; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.02); ctx.lineTo(x - r * 0.12, y + r * 0.36); ctx.lineTo(x + r * 0.48, y - r * 0.34); ctx.stroke(); ctx.restore();
  };
  const sol = (ctx, x, y, r, fyldt) => {
    ctx.save();
    ctx.fillStyle = fyldt ? '#ffc93c' : 'rgba(90,52,24,.12)'; ctx.strokeStyle = fyldt ? '#c88a10' : 'rgba(90,52,24,.4)'; ctx.lineWidth = 4;
    if (fyldt) { ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2); ctx.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); ctx.stroke(); } }
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /* ---------- panelet ---------- */
  LAG.oemaerke = () => {
    const L = {
      name: 'oemaerke',
      enter() {
        const st = KG.st, nu = KG.now(); SIM.oeTjek(st, nu);
        const v = SIM.oeView(st, nu), forst = !st.sete.oe_set;
        st.sete.oe_set = 1;
        if (KG.intro) KG.intro('oemaerke', T.intro, null, v.maerke ? T.butik : v.klar ? T.klar : '');
        else KG.say(T.intro);
        if (forst && KG.trigger) KG.trigger('oemaerke');
        KG.save();
      },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), v = SIM.oeView(st, now);
        const pw = 1560, ph = 900, px = (KG.W - pw) / 2, py = 90 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'luk');
        /* mærket og overskriften */
        KG.putFit(ctx, 'oe_maerke', { graa: !v.maerke }, px + 120, py + 100, 150, 150);
        KG.Z(px + 40, py + 20, 160, 160, () => { KG.sfx.tap(); KG.say(v.maerke ? T.maerke : T.intro); }, 'oe_maerke_info');
        ui.text(ctx, KG.W / 2, py + 76, 'Ø-mærket', 62, { fill: COL.ink, weight: 700 });
        KG.Z(KG.W / 2 - 220, py + 36, 440, 80, () => { KG.sfx.tap(); KG.say(T.intro); }, 'titel_intro');
        ui.text(ctx, KG.W / 2, py + 136, v.ok + ' af ' + v.krav.length, 40, { fill: v.alle ? COL.green : COL.soft, weight: 700 });
        /* de seks krav */
        const cw = 470, ch = 250, gx = 22, gy = 22, x0 = px + (pw - (3 * cw + 2 * gx)) / 2, y0 = py + 182;
        v.krav.forEach((k, i) => {
          const K = kravAf(k.id), c = i % 3, r = Math.floor(i / 3), x = x0 + c * (cw + gx), y = y0 + r * (ch + gy);
          ui.card(ctx, x, y, cw, ch, { green: k.ok });
          kravArt(ctx, k.id, x + 110, y + 122, 1.05);
          ui.text(ctx, x + 338, y + 62, K.navn, 38, { fill: COL.ink, weight: 700, fit: 230 });
          bar(ctx, x + 228, y + 116, 210, 34, k.frac, k.ok);
          ui.text(ctx, x + 333, y + 192, k.id === 'gift' ? 'Altid' : k.har + ' af ' + k.maal, 38, { fill: k.ok ? COL.green : COL.ink, weight: 700 });
          if (k.ok) flueben(ctx, x + cw - 18, y + 18, 34);
          KG.Z(x, y, cw, ch, () => { KG.sfx.tap(); KG.say(K.siger + ' ' + K.fakta); }, 'oe_krav_' + k.id);
        });
        /* nederst: omlægning, kontrollanten eller mærket */
        const by = py + ph - 150, bx = px + 60, bw = pw - 120;
        if (v.maerke) {
          ui.card(ctx, bx, by, bw, 120, { green: true });
          KG.putFit(ctx, 'oe_maerke', {}, bx + 70, by + 60, 90, 90);
          ui.text(ctx, bx + 140, by + 62, 'Gården er økologisk', 44, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.putFit(ctx, 'item', { kind: 'coin' }, bx + bw - 420, by + 60, 70, 70);
          ui.text(ctx, bx + bw - 375, by + 62, '+' + Math.round((KG.OE_R.faktor - 1) * 100) + ' % i butikken', 40, { fill: COL.green, weight: 700, anchor: 'left' });
          KG.Z(bx, by, bw, 120, () => { KG.sfx.tap(); KG.say(T.butik); }, 'oe_butik_info');
        } else if (v.klar) {
          KG.pillBtn(ctx, KG.W / 2 - 380, by, 760, 120, 'Kontrollanten er her', () => { KG.close(L); KG.open(LAG.oeBesoeg()); }, 'oe_kontrol', { gold: true, size: 46, art: { name: 'kontrollant', params: {} } });
        } else {
          ui.card(ctx, bx, by, bw, 120, {});
          ui.text(ctx, bx + 40, by + 62, 'Omlægning', 44, { fill: COL.ink, weight: 700, anchor: 'left' });
          for (let d = 0; d < v.omlaeg; d++) sol(ctx, bx + 420 + d * 120, by + 60, 30, d < v.dage);
          ui.text(ctx, bx + 420 + v.omlaeg * 120, by + 62, v.alle ? 'Dag ' + Math.max(1, v.dage) + ' af ' + v.omlaeg : 'Klar alle krav først', 38, { fill: COL.soft, weight: 700, anchor: 'left' });
          KG.Z(bx, by, bw, 120, () => { KG.sfx.tap(); KG.say((v.alle ? T.alle : 'Først skal alle seks krav være klaret. ') + ' ' + T.omlaeg); }, 'oe_omlaeg');
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- kontrollantens besøg: en lille scene ---------- */
  LAG.oeBesoeg = () => {
    const D = { ind: 1.8, tjek: 1.9, hvert: 0.45 }, slutTjek = D.ind + D.tjek + KRAV.length * D.hvert;   // sekunder
    const L = {
      name: 'oe_besoeg', sagt: 0, givet: false, krydset: 0,
      enter() { KG.say('Kontrollanten kommer på besøg. Hun ser efter, om gården følger reglerne for økologi.'); },
      tid(t) { return t - L.t0; },
      spring() { if (L.tid(KG.time) < slutTjek + 0.3) L.t0 = KG.time - slutTjek - 0.3; },
      giv() {
        if (L.givet) return; L.givet = true;
        const st = KG.st, r = SIM.oeGiv(st, KG.now());
        KG.close(L);
        if (r.ok) { KG.sfx.aaben(); KG.say(T.maerke); KG.save(); }
      },
      draw(ctx, t) {
        const a = L.tid(t), W = KG.W, H = KG.H || 1080, st = KG.st;
        /* himmel, bakke og laden */
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd0f4'); g.addColorStop(0.55, '#d8f0fa'); g.addColorStop(0.56, '#8cc85a'); g.addColorStop(1, '#5fa03c');
        ctx.fillStyle = g; ctx.fillRect(-KG.curOX, 0, KG.LW, H);
        KG.Z(-KG.curOX, 0, KG.LW, H, () => L.spring(), 'udenfor');
        ctx.fillStyle = '#7dbb4e'; ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.66, W * 0.55, 120, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.85; [[300, 160, 1], [1500, 120, 1.3], [1000, 220, 0.8]].forEach((c) => { const x = (c[0] + a * 18 * c[2]) % (W + 300) - 150; ctx.beginPath(); ctx.ellipse(x, c[1], 90 * c[2], 34 * c[2], 0, 0, 7); ctx.ellipse(x + 50 * c[2], c[1] - 20 * c[2], 60 * c[2], 30 * c[2], 0, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
        KG.putFit(ctx, 'barn', { lit: false, snow: false }, 420, 560, 560, 460, { verden: 1 });
        if (L.givet || a > slutTjek + 0.4) KG.putFit(ctx, 'oe_maerke', {}, 470, 500, 110, 110, { verden: 1 });
        /* landmanden står og venter, kontrollanten går ind fra højre */
        const fv = Math.sin(a * 6) > 0 && a > slutTjek;
        KG.putH(ctx, 'farmer', KG.farmer({ wave: fv }), 820, 930, 420);
        const xk = a < D.ind ? W + 160 - (W + 160 - 1260) * KG.ease(a / D.ind) : 1260, hop = a < D.ind ? Math.abs(Math.sin(a * 9)) * 14 : 0;
        if (!KG.putH(ctx, 'kontrollant', { vink: a > slutTjek + 0.4 && Math.sin(a * 5) > 0 }, xk, 930 - hop, 420)) KG.putH(ctx, 'farmer', KG.farmer(), xk, 930 - hop, 420, { flip: true });
        /* skrivepladen: kravene får flueben et efter et */
        const n = KRAV.length, cw = 150, gap = 18, x0 = W / 2 - (n * cw + (n - 1) * gap) / 2, y = 70;
        if (a > D.ind) {
          ui.panel(ctx, x0 - 30, y - 20, n * cw + (n - 1) * gap + 60, cw + 70, {});
          KRAV.forEach((K, i) => {
            const x = x0 + i * (cw + gap), tk = D.ind + D.tjek * 0.4 + i * D.hvert;
            ui.card(ctx, x, y, cw, cw + 30, { green: a >= tk });
            kravArt(ctx, K.id, x + cw / 2, y + cw / 2 + 4, 0.62);
            if (a >= tk) { const p = Math.min(1, (a - tk) / 0.2); flueben(ctx, x + cw - 20, y + 22, 26 * (0.6 + 0.4 * p)); if (L.krydset <= i) { L.krydset = i + 1; KG.sfx.tap(); } }
          });
        }
        /* mærket: kommer frem og vokser med stråler */
        if (a > slutTjek) {
          const p = KG.ease(Math.min(1, (a - slutTjek) / 0.7)), cx = 1040, cy = 390;   // mellem landmanden og kontrollanten, over hovederne
          if (L.sagt < 1) { L.sagt = 1; KG.sfx.aaben(); KG.say('Alt er i orden. Her er jeres Ø-mærke.'); }
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a * 0.4); ctx.globalAlpha = 0.5 * p; ctx.fillStyle = '#ffe680';
          for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -200 * p); ctx.lineTo(22, -200 * p); ctx.closePath(); ctx.fill(); }
          ctx.restore();
          ctx.save(); ctx.translate(cx, cy); ctx.scale(Math.max(0.01, p), Math.max(0.01, p)); KG.putFit(ctx, 'oe_maerke', {}, 0, 0, 230, 230); ctx.restore();   // fast størrelse, så billedet ikke tegnes om hver gang
          /* små konfetti i kode */
          ctx.save(); for (let i = 0; i < 40; i++) { const q = (a - slutTjek) * (0.6 + (i % 7) * 0.08), fx = cx + Math.sin(i * 12.9) * 560 * Math.min(1, q), fy = cy - 200 + ((i * 47) % 200) + q * 260; ctx.fillStyle = ['#e03a3f', '#ffc93c', '#3f9a45', '#4a8ad8'][i % 4]; ctx.save(); ctx.translate(fx, fy); ctx.rotate(i + a * 3); ctx.fillRect(-6, -3, 12, 6); ctx.restore(); } ctx.restore();
          if (a > slutTjek + 0.9) KG.pillBtn(ctx, W / 2 - 200, H - 160, 400, 110, 'Tak', () => L.giv(), 'oe_tak', { gold: true, size: 48, art: { name: 'oe_maerke', params: {} } });
        }
      },
      key(k) { if (k === 'Enter' || k === ' ') { if (L.tid(KG.time) > slutTjek + 0.9) L.giv(); else L.spring(); } }
    };
    return L;
  };

  /* ---------- på gården: skiltet på laden og mærket på gårdbutikken ---------- */
  KG.OE_POS = { lade: [-1.42, 0.27, 0.25], butik: [-0.09, -0.96, 0.13] };   // [x, y, radius] i fliser fra ladens midte og butikkens fod (passer til Geminis billeder)
  KG.OE_UI = {
    gaard(ctx, t) {
      const st = KG.st, G = KG.G, ISO = KG.ISO; if (!G || !G.ladePt || (SIM.inTut && SIM.inTut(st))) return;
      const now = KG.now(), v = SIM.oeView(st, now);
      /* gårdbutikken får mærket, når man har det */
      const q = KG.BYG_PLADS && KG.BYG_PLADS.gaardbutik;
      if (v.maerke && q && SIM.bygLvl(st, 'gaardbutik', now) && !st.byg.gaardbutik.doneAt) {
        G.setIso(q[0]); const c = ISO.iso(q[1], q[2]), tw = ISO.tw, P = KG.OE_POS.butik;
        KG.putFit(ctx, 'oe_maerke', {}, c[0] + P[0] * tw, c[1] + P[1] * tw, P[2] * 2 * tw, P[2] * 2 * tw);
      }
      /* laden: et skilt, gråt indtil mærket er der */
      const c = G.ladePt(), P = KG.OE_POS.lade, tw = ISO.tw, x = c[0] + P[0] * tw, y = c[1] + P[1] * tw, r = P[2] * tw;
      if (!v.maerke) {
        ctx.save(); ctx.fillStyle = '#c99a62'; ctx.strokeStyle = '#5a3418'; ctx.lineWidth = Math.max(2, r * 0.1);
        ctx.beginPath(); ctx.roundRect(x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5, r * 0.4); ctx.fill(); ctx.stroke();
        /* en ring, der fyldes, efterhånden som kravene bliver klaret */
        ctx.lineWidth = r * 0.22; ctx.strokeStyle = 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.arc(x, y, r * 1.08, 0, 7); ctx.stroke();
        ctx.strokeStyle = v.alle ? COL.green : '#ffc93c'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r * 1.08, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v.ok / v.krav.length); ctx.stroke();
        ctx.restore();
      }
      KG.putFit(ctx, 'oe_maerke', { graa: !v.maerke }, x, y, r * 2, r * 2);
      KG.mark('oe_skilt', x, y);
      KG.Z(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8, () => { KG.sfx.tap(); KG.open(LAG.oemaerke()); }, 'oe_skilt');
      /* en boble, når der er nyt: første gang og når kontrollanten er kommet */
      if (v.klar || !st.sete.oe_set) {
        const by = y - r * 1.4 - 80 + Math.sin(t * 3.2) * 5;
        ctx.save(); ctx.translate(x, by); ctx.scale(0.85, 0.85); ui.ready(ctx, 0, 0, 'coin', { gold: true, icon: 'blank' }); ctx.restore();
        KG.putFit(ctx, v.klar ? 'kontrollant' : 'oe_maerke', {}, x, by, 86, 86);
        KG.ZC(x, by, 62, () => { KG.sfx.tap(); KG.open(LAG.oemaerke()); }, 'oe_boble');
      }
    },
    /* hændelser fra SIM.tick (gaard.js sender dem videre) */
    ev(e) {
      const st = KG.st, fri = !KG.top();
      if (e.type === 'oe_krav') { KG.sfx.rigtigt(); if (fri) KG.say(T.nytKrav + ' ' + kravAf(e.id).navn + '.'); }
      else if (e.type === 'oe_alle') { KG.sfx.aaben(); if (fri) KG.say(T.alle); }
      else if (e.type === 'oe_dag') { if (fri) KG.say(T.dag); }
      else if (e.type === 'oe_klar') { KG.sfx.aaben(); KG.say(T.klar); }
      else if (e.type === 'oe_mistet') { if (fri && e.id === 'graes') KG.say(SIM.oeHar(st) ? T.mistet : 'Husk dyrene. Ø-mærket kræver dyr på græs.'); }
      KG.save();
    },
    /* Ø-knappen i gårdbutikkens panel */
    knap(ctx, x, y, L) {
      const har = SIM.oeHar(KG.st);
      KG.putFit(ctx, 'oe_maerke', { graa: !har }, x, y, 90, 90);
      if (har) ui.text(ctx, x - 56, y + 2, '+' + Math.round((KG.OE_R.faktor - 1) * 100) + ' %', 36, { fill: COL.green, weight: 700, anchor: 'right' });
      KG.ZC(x, y, 56, () => { KG.sfx.tap(); KG.open(LAG.oemaerke()); }, 'butik_oe');
    }
  };

  /* ---------- tre Vidste du-kort om Ø-mærket ---------- */
  if (Array.isArray(KG.CARDS)) {
    const art = (name, params) => ({ name, params: params || {} });
    const KILDE = 'Styrelsen for Grøn Arealomlægning og Vandmiljø';
    [
      { id: 'oe_omlaeg', trigger: 'oemaerke', type: 'tre', q: 'Hvor lang tid tager det at lægge en mark om til økologi?', say: 'Hvor lang tid tager det at lægge en mark om til økologi? En uge, to år eller halvtreds år?',
        svar: [{ t: '1 uge', art: { stor: '1 uge' } }, { t: '2 år', art: { stor: '2 år' } }, { t: '50 år', art: { stor: '50 år' } }], rigtig: 1,
        fakta: 'Marken skal følge reglerne for økologi i 2 år, før det, man sår, er økologisk. Frugttræer og buske skal vente 3 år.', kilde: KILDE, blade: 4 },
      { id: 'oe_kontrol', trigger: 'oemaerke', type: 'janej', q: 'En kontrollant besøger alle økologiske gårde mindst én gang om året. Passer det?', say: 'En kontrollant besøger alle økologiske gårde mindst én gang om året. Passer det? Ja eller nej?',
        svar: [{ t: 'Ja', art: art('icon', { kind: 'check' }) }, { t: 'Nej', art: art('icon', { kind: 'close' }) }], rigtig: 0,
        fakta: 'Alle økologiske gårde får mindst ét kontrolbesøg om året. Nogle af besøgene kommer uden at være meldt.', kilde: KILDE, blade: 3 },
      { id: 'oe_farve', trigger: 'oemaerke', type: 'tre', q: 'Hvilken farve har det danske Ø-mærke?', say: 'Hvilken farve har det danske Ø-mærke? Rød, grøn eller blå?',
        svar: [{ t: 'Rød', art: art('oe_maerke') }, { t: 'Grøn', art: art('oe_maerke', { farve: 'groen' }) }, { t: 'Blå', art: art('oe_maerke', { farve: 'blaa' }) }], rigtig: 0,
        fakta: 'Det røde Ø-mærke betyder, at staten har kontrolleret varen. Det kom kort efter Danmarks første lov om økologi fra 1987.', kilde: 'Fødevarestyrelsen', blade: 3 }
    ].forEach((c) => { if (!KG.CARDS.some((x) => x.id === c.id)) KG.CARDS.push(c); });
  }
})();
