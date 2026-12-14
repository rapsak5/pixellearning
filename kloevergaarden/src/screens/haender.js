/* ============================================================
   KLØVERGÅRDEN · screens/haender.js  (V3.01, forslag 14)
   Fyldopgaver med hænderne: tegning og tryk.
     * Ukrudt på markerne (mælkebøtte, skvalderkål): tryk, så trækkes det op
       og flyver til kompostbunken.
     * Snegle på kål og salat (og på de ramte marker i en sneglesplage):
       tryk, så samles de. Løbeænderne får dem, ellers kommer de i en spand.
     * Insekthotellet: en boble over hotellet, når det er fuldt. Tryk viser
       gæsterne og giver et kløverblad.
   Alt tegnes i kode i spillets bløde, malede stil. Reglerne ligger i
   src/sim/haender.js. Her er kun det, man ser og trykker på.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM, FX = KG.FX, COL = KG.COL, ISO = KG.ISO;
  const H = KG.HAENDER_UI = { fly: [] };
  const TAU = Math.PI * 2;

  /* ---------- tegning ---------- */
  const skygge = (ctx, w) => { ctx.fillStyle = 'rgba(40,30,10,.2)'; ctx.beginPath(); ctx.ellipse(0, 3, w, w * 0.32, 0, 0, TAU); ctx.fill(); };
  const blad = (ctx, ang, len, bredde, tand, c1, c2) => {
    /* et takket blad, der peger ud fra roden */
    ctx.save(); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(38,92,36,.9)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0);
    const n = tand || 3;
    for (let i = 1; i <= n; i++) { const x = len * i / n; ctx.lineTo(x - len * 0.12, -bredde * (1 - i / (n + 1) * 0.6)); ctx.lineTo(x, -bredde * 0.25); }
    ctx.lineTo(len, 0);
    for (let i = n; i >= 1; i--) { const x = len * i / n; ctx.lineTo(x, bredde * 0.25); ctx.lineTo(x - len * 0.12, bredde * (1 - i / (n + 1) * 0.6)); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(len * 0.85, 0); ctx.stroke();
    ctx.restore();
  };
  /* mælkebøtte: krans af takkede blade, en stilk og en gul blomst (eller en hvid fnug-kugle) */
  H.drawMaelkeboette = (ctx, t, o) => {
    o = o || {};
    const sw = Math.sin(t * 1.6 + (o.fase || 0)) * 0.05;
    skygge(ctx, 20);
    for (let i = 0; i < 8; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 8 * 1; blad(ctx, a * 0.92 + (i % 2 ? 0.08 : -0.08), 20 + (i % 3) * 3, 6.5, 3, '#8ccf5c', '#4f9b3a'); }
    ctx.save(); ctx.rotate(sw);
    ctx.strokeStyle = '#6cae48'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(3, -18, 0, -34); ctx.stroke();
    if (o.fnug) {
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.3;
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ctx.beginPath(); ctx.moveTo(0, -37); ctx.lineTo(Math.cos(a) * 11, -37 + Math.sin(a) * 11); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(Math.cos(a) * 11, -37 + Math.sin(a) * 11, 1.8, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#e8e2c8'; ctx.beginPath(); ctx.arc(0, -37, 3.2, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = '#d99a00'; ctx.lineWidth = 1; ctx.fillStyle = '#ffd23c';
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ctx.save(); ctx.translate(0, -37); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(8, 0, 6, 2.1, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
      const g = ctx.createRadialGradient(-2, -39, 1, 0, -37, 7); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#f4b400');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -37, 5.6, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  /* skvalderkål: lysegrønne blade i tre og en skærm af små hvide blomster */
  H.drawSkvalderkaal = (ctx, t, o) => {
    o = o || {};
    skygge(ctx, 20);
    const stilke = [[-12, -22, -0.35], [11, -24, 0.3], [-1, -30, 0.02]];
    stilke.forEach((s, k) => {
      const sw = Math.sin(t * 1.4 + k + (o.fase || 0)) * 0.04;
      ctx.save(); ctx.translate(s[0] * 0.3, 0); ctx.rotate(sw);
      ctx.strokeStyle = '#7fbf5a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s[0] * 0.5, s[1] * 0.5, s[0], s[1]); ctx.stroke();
      ctx.translate(s[0], s[1]);
      for (let i = -1; i <= 1; i++) {
        ctx.save(); ctx.rotate(s[2] + i * 0.95);
        const g = ctx.createLinearGradient(0, 0, 0, -14); g.addColorStop(0, '#b4e28a'); g.addColorStop(1, '#6fb84a');
        ctx.fillStyle = g; ctx.strokeStyle = 'rgba(46,104,40,.9)'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-8, -6, -5, -12); ctx.lineTo(-2.5, -11); ctx.lineTo(-1.5, -15); ctx.lineTo(1.5, -11); ctx.lineTo(3, -14); ctx.quadraticCurveTo(8, -7, 0, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });
    /* blomsterskærmen */
    ctx.save(); ctx.rotate(Math.sin(t * 1.2 + (o.fase || 0)) * 0.03);
    ctx.strokeStyle = '#8bc467'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(2, -44); ctx.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, x = 2 + Math.cos(a) * 10, y = -44 + Math.sin(a) * 4; ctx.strokeStyle = '#8bc467'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, -44); ctx.lineTo(x, y - 4); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(160,170,130,.9)'; ctx.beginPath(); ctx.arc(x, y - 5, 3, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  };
  H.drawUkrudt = (ctx, t, u, k) => {
    ctx.save(); ctx.scale(k, k);
    if (u.art === 0) H.drawMaelkeboette(ctx, t, { fnug: u.x > 0.55, fase: u.x * 7 }); else H.drawSkvalderkaal(ctx, t, { fase: u.y * 5 });
    ctx.restore();
  };
  /* guldøje: slank grøn krop og fire gennemsigtige vinger med årer, store gyldne øjne */
  H.drawGuldoeje = (ctx, t, o) => {
    o = o || {}; ctx.save(); const sw = Math.sin(t * 5 + (o.fase || 0)) * 0.06;
    [[-1, 0.5], [1, 0.5]].forEach(([d, v]) => {
      ctx.save(); ctx.rotate(d * (0.5 + sw)); ctx.fillStyle = 'rgba(214,244,222,.72)'; ctx.strokeStyle = 'rgba(88,150,110,.9)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(d * 14, -30, 10, 28, d * 0.15, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d * 14, -55); ctx.lineTo(d * 14, -4); ctx.moveTo(d * 9, -46); ctx.lineTo(d * 14, -34); ctx.moveTo(d * 19, -44); ctx.lineTo(d * 14, -30); ctx.stroke();
      ctx.restore();
    });
    const g = ctx.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#8fd36a'); g.addColorStop(1, '#5fae48');
    ctx.fillStyle = g; ctx.strokeStyle = '#3d7d34'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, -22, 6.5, 24, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6cb852'; ctx.beginPath(); ctx.arc(0, 6, 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = '#a8761a'; ctx.beginPath(); ctx.arc(-4.5, 4, 3.4, 0, TAU); ctx.arc(4.5, 4, 3.4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3d7d34'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-2, 10); ctx.quadraticCurveTo(-8, 18, -12, 16); ctx.moveTo(2, 10); ctx.quadraticCurveTo(8, 18, 12, 16); ctx.stroke();
    ctx.restore();
  };
  /* snegl med hus. Den kravler langsomt og vifter med følehornene */
  H.drawSnegl = (ctx, t, k, o) => {
    o = o || {}; ctx.save(); ctx.scale(k * (o.flip ? -1 : 1), k);
    skygge(ctx, 15);
    const b = Math.sin(t * 2.2 + (o.fase || 0)) * 1.2;
    /* krop */
    const g = ctx.createLinearGradient(0, -10, 0, 2); g.addColorStop(0, '#d8c9a6'); g.addColorStop(1, '#b3a07a');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(96,74,40,.9)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 1); ctx.quadraticCurveTo(-18, -6, -9, -6 + b * 0.3); ctx.lineTo(9, -7); ctx.quadraticCurveTo(15, -12 + b, 14, -17 + b); ctx.quadraticCurveTo(18, -9, 17, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    /* følehorn */
    ctx.strokeStyle = '#7a6338'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(13, -15 + b); ctx.lineTo(10 + Math.sin(t * 3) * 1.5, -25 + b); ctx.moveTo(16, -14 + b); ctx.lineTo(19 + Math.sin(t * 3 + 1) * 1.5, -24 + b); ctx.stroke();
    ctx.fillStyle = '#2b2218'; ctx.beginPath(); ctx.arc(10 + Math.sin(t * 3) * 1.5, -25.5 + b, 1.6, 0, TAU); ctx.arc(19 + Math.sin(t * 3 + 1) * 1.5, -24.5 + b, 1.6, 0, TAU); ctx.fill();
    /* hus */
    const h = ctx.createRadialGradient(-3, -22, 2, -1, -16, 15); h.addColorStop(0, '#f2b878'); h.addColorStop(1, '#c87b3c');
    ctx.fillStyle = h; ctx.strokeStyle = '#8e5424'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-3, -16, 13, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8e5424'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let a = 0; a < 9; a += 0.25) { const r = 1.2 + a * 1.25; const x = -3 + Math.cos(a * 1.35 + 1) * r, y = -16 + Math.sin(a * 1.35 + 1) * r; if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.restore();
  };

  /* V3.02 (Kaspers ønske 14/12): ukrudtet, sneglen og guldøjet er malede billeder fra ChatGPT og Gemini.
     Billedets bund står på jorden i (0, 0). Kodetegningerne ovenfor bruges kun, hvis billedet mangler */
  const malet = (ctx, fil, h, flip, sw) => {
    const U = KG.UI, im = U && U.bild && U.bild(fil), G = KG.GRAFIK && KG.GRAFIK.filer[fil]; if (!im || !G || !G.bb) return false;
    const b = G.bb, k = im.naturalWidth / G.w, bw = b[2] - b[0], bh = b[3] - b[1], s = h / bh;
    ctx.save(); if (flip) ctx.scale(-1, 1); if (sw) ctx.rotate(sw);
    ctx.drawImage(im, b[0] * k, b[1] * k, bw * k, bh * k, -bw * s / 2, -bh * s, bw * s, bh * s); ctx.restore(); return true;
  };
  const kodeM = H.drawMaelkeboette, kodeS = H.drawSkvalderkaal, kodeSn = H.drawSnegl, kodeG = H.drawGuldoeje;
  H.drawMaelkeboette = (ctx, t, o) => { o = o || {}; if (!malet(ctx, 'ukrudt_maelkeboette', 52, false, Math.sin(t * 1.6 + (o.fase || 0)) * 0.05)) kodeM(ctx, t, o); };
  H.drawSkvalderkaal = (ctx, t, o) => { o = o || {}; if (!malet(ctx, 'ukrudt_skvalderkaal', 50, false, Math.sin(t * 1.4 + (o.fase || 0)) * 0.04)) kodeS(ctx, t, o); };
  H.drawSnegl = (ctx, t, k, o) => { o = o || {}; ctx.save(); ctx.scale(k, k); const ok = malet(ctx, KG.GRAFIK && KG.GRAFIK.filer.dyr_snegl_hus ? 'dyr_snegl_hus' : 'dyr_snegl', 26, !!o.flip); ctx.restore(); if (!ok) kodeSn(ctx, t, k, o); };
  H.drawGuldoeje = (ctx, t, o) => { if (!malet(ctx, 'dyr_guldoeje', 40, false, Math.sin(t * 2 + ((o && o.fase) || 0)) * 0.08)) kodeG(ctx, t, o); };

  /* ---------- på markerne ---------- */
  const mid = (d, u) => ISO.iso(d.gx + u.x * d.w, d.gy + u.y * d.d);
  const rr = () => Math.max(56, 40 * ISO.K);
  const kk = () => Math.max(0.7, ISO.K * 0.8);
  H.mark = (ctx, t, d, c) => {
    const st = KG.st; if (!st.haender || SIM.inTut(st)) return;
    const K = kk();
    SIM.ukrudtPaa(st, d.id).forEach((u) => {
      const q = mid(d, u), pul = 0.5 + 0.5 * Math.sin(t * 3 + u.x * 9);
      ctx.save(); ctx.translate(q[0], q[1]);
      ctx.fillStyle = 'rgba(255,248,200,' + (0.18 + pul * 0.2) + ')'; ctx.beginPath(); ctx.ellipse(0, 3, 38 * K, 14 * K, 0, 0, TAU); ctx.fill();
      H.drawUkrudt(ctx, t, u, K);
      ctx.restore();
      KG.ZC(q[0], q[1] - 20 * K, rr(), () => KG.G.lug(d.id), 'ukrudt_' + d.id);
    });
    SIM.snegleVed(st, d.id).forEach((s, i) => {
      const q = mid(d, s), gl = Math.sin(t * 0.5 + s.x * 6) * 8 * K;
      ctx.save(); ctx.translate(q[0] + gl, q[1]);
      if (s.plage) { ctx.strokeStyle = '#e2523d'; ctx.lineWidth = 4; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4); ctx.beginPath(); ctx.ellipse(0, 2, 34 * K, 13 * K, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      H.drawSnegl(ctx, t, K * 1.05, { flip: Math.cos(t * 0.5 + s.x * 6) < 0, fase: s.x * 5 });
      ctx.restore();
      KG.ZC(q[0] + gl, q[1] - 16 * K, rr(), () => KG.G.samlSnegl(d.id), 'snegl_' + d.id + (i ? '_' + i : ''));
    });
  };
  /* de ting, der flyver til kompostbunken eller spanden */
  H.over = (ctx, t) => {
    const now = KG.time || 0;
    H.fly = H.fly.filter((f) => now - f.t0 < f.dur);
    H.fly.forEach((f) => {
      const u = (now - f.t0) / f.dur, e = u * u * (3 - 2 * u), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(u * Math.PI) * 120;
      ctx.save(); ctx.translate(x, y); ctx.rotate(u * 5 * (f.dir || 1)); ctx.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1;
      if (f.slags === 'snegl') H.drawSnegl(ctx, t, f.k * (1 - u * 0.4)); else H.drawUkrudt(ctx, t, f.u, f.k * (1 - u * 0.55));
      ctx.restore();
    });
  };

  /* ---------- tryk ---------- */
  KG.G.lug = (id) => H.lug(id); KG.G.samlSnegl = (id) => H.samlSnegl(id);
  H.lug = (plotId) => {
    const st = KG.st, g = KG.G, now = KG.now(), c = g.plotPt(plotId), u = SIM.ukrudtPaa(st, plotId)[0];
    const r = SIM.lug(st, plotId, now); if (!r.ok) return r;
    KG.sfx.saa(); g.farmer.hop = 1;
    const d = KG.FIELD.plots[plotId], q = u ? mid(d, u) : c, kp = ISO.iso(15.4, 10.0);
    H.fly.push({ t0: KG.time, dur: 0.9, x0: q[0], y0: q[1] - 20, x1: SIM.has(st, 'kompost') ? kp[0] : q[0], y1: SIM.has(st, 'kompost') ? kp[1] - 30 : q[1] - 120, slags: 'ukrudt', u: u || { art: 0, x: 0.3, y: 0.3 }, k: kk() });
    FX.pop(q[0], q[1] - 30, '#b9f2a0');
    FX.text(q[0], q[1] - 130, r.goedning ? '+' + r.goedning + ' gødning' : 'Luget', { size: 38, fill: '#e9d2a8', dur: 1.6 });
    if (r.moenter) FX.fly('coin', q[0], q[1] - 60, 2, r.moenter);
    if (!st.haender.set.lugget) { st.haender.set.lugget = 1; KG.say(KG.HAENDER_TXT.lugget + ' Økologer luger i stedet for at sprøjte.'); }
    KG.save(); return r;
  };
  H.samlSnegl = (plotId) => {
    const st = KG.st, g = KG.G, now = KG.now(), c = g.plotPt(plotId), s = SIM.snegleVed(st, plotId)[0];
    const r = SIM.samlSnegl(st, plotId, now); if (!r.ok) return r;
    KG.sfx.saa(); g.farmer.hop = 1;
    const d = KG.FIELD.plots[plotId], q = s ? mid(d, s) : c;
    FX.pop(q[0], q[1] - 30, '#ffe0a0');
    FX.text(q[0], q[1] - 120, r.til === 'ander' ? 'Til løbeænderne' : 'I spanden', { size: 36, fill: '#fff', dur: 1.6 });
    if (r.moenter) FX.fly('coin', q[0], q[1] - 60, 2, r.moenter);
    H.fly.push({ t0: KG.time, dur: 0.8, x0: q[0], y0: q[1] - 10, x1: q[0] + 140, y1: q[1] - 150, slags: 'snegl', k: 1.1, dir: -1 });
    if (r.klaret) KG.say(KG.HAENDER_TXT.sneglePlageKlaret);
    else if (!st.haender.set.snegl) { st.haender.set.snegl = 1; KG.say(r.til === 'ander' ? KG.HAENDER_TXT.sneglAnder : KG.HAENDER_TXT.sneglSpand); }
    g.dirty = 6; KG.save(); return r;
  };
  H.hotelMark = (ctx, t, c) => {
    const st = KG.st, now = KG.now(); if (SIM.inTut(st) || !SIM.hotelFuldt(st, now)) return;
    KG.tip('hotel');
    const bob = Math.sin(t * 3.4) * 6, y = c[1] - 215 + bob;
    ctx.save(); ctx.translate(c[0], y);
    ctx.fillStyle = 'rgba(255,253,244,.95)'; ctx.strokeStyle = '#f6c445'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 54, 0, TAU); ctx.fill(); ctx.stroke();
    /* tre små gæster i boblen: en bi, en mariehøne og et guldøje */
    KG.putFit(ctx, 'bee', {}, -22, -8, 44, 44); KG.putFit(ctx, 'ladybug', {}, 22, -6, 40, 40); KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, 0, 22, 34, 34);
    ctx.restore();
    KG.ZC(c[0], y, 66, () => H.hotelTryk(), 'hotel_gaester');
  };
  H.hotelTryk = () => {
    const st = KG.st, now = KG.now(), r = SIM.hotelTjek(st, now);
    if (!r.ok) { KG.sfx.tap(); KG.say('Insekthotellet. Gæsterne kommer igen om ' + KG.sigTid(Math.ceil(r.left / 1000)) + '.'); return r; }
    KG.sfx.rigtigt(); FX.fly('kloeverblad', KG.LW / 2, 400, 1, r.blade);
    KG.open(KG.LAG.hotel(r.gaester)); KG.save(); return r;
  };
  /* lille panel: hvem bor på hotellet */
  KG.LAG.hotel = (gaester) => {
    const L = {
      name: 'hotel',
      enter() { KG.say('På hotellet bor ' + gaester.map((id) => KG.HOTEL_GAESTER[id].en).join(', ').replace(/, ([^,]*)$/, ' og $1') + '. ' + KG.HAENDER_TXT.hotelBlad); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1180, ph = 620, px = (KG.W - pw) / 2, py = 220 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'luk');
        ui.text(ctx, px + pw / 2, py + 76, 'Gæster på hotellet', 56, { fill: COL.ink, weight: 700 });
        const cw = 330, gap = 40, x0 = px + (pw - (cw * 3 + gap * 2)) / 2;
        gaester.forEach((id, i) => {
          const G = KG.HOTEL_GAESTER[id], x = x0 + i * (cw + gap), y = py + 140;
          ui.card(ctx, x, y, cw, 330, {});
          if (G.ikon === 'kode') { ctx.save(); ctx.translate(x + cw / 2, y + 190 + Math.sin(t * 2 + i) * 6); ctx.scale(2.4, 2.4); H.drawGuldoeje(ctx, t, { fase: i }); ctx.restore(); }
          else KG.putFit(ctx, G.ikon, { flip: i % 2 }, x + cw / 2, y + 120 + Math.sin(t * 2 + i) * 6, 150, 150);
          ui.text(ctx, x + cw / 2, y + 250, G.navn, 38, { fill: COL.ink, weight: 700, fit: cw - 30 });
          KG.Z(x, y, cw, 330, () => { KG.sfx.tap(); KG.say(G.fakta); }, 'gaest_' + id);
        });
        const tx = '+1 kløverblad. Kom igen i morgen.', tw = ui.measure(ctx, tx, 34, 700);
        KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, px + pw / 2 - tw / 2 - 40, py + ph - 70, 64, 64);
        ui.text(ctx, px + pw / 2 - tw / 2 + 14, py + ph - 68, tx, 34, { fill: COL.green, anchor: 'left', weight: 700 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); },
      tapFree() { KG.close(L); }
    };
    return L;
  };

  /* hænder, der skal laves, når man ser dem første gang: Otto forklarer, men kun én gang */
  H.haendelse = (e) => {
    const st = KG.st; if (!st.haender) return;
    if (e.type === 'ukrudt_kommer') KG.tip('ukrudt');
    else if (e.type === 'snegl_kommer') KG.tip('snegl');
    else if (e.type === 'haender_ryd') KG.G.dirty = 6;
  };
})();
