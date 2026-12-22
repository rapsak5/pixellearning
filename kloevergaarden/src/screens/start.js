/* ============================================================
   KLØVERGÅRDEN · screens/start.js
   Forsiden (V3.01): gården om morgenen, logo, bånd, landmanden der vinker,
   stor afspilknap, bogen, figurknappen, højttaler og spillerens egne m² blomster.
   Har telefonen en gård i forvejen, viser forsiden et profilkort:
   navn, gård, mønter, kløverblade og m² blomster. "Ny gård" kræver,
   at man holder knappen nede, så gården ikke slettes ved et uheld.

   V3.01: forsiden er lagt ud for hele bredden fra 16:9 (1920) til 21:9 (2546) og
   bredere. Alt regnes fra KG.EL og KG.ER (skærmens kanter) og en sikker margen.
   Baggrunden dækker skærmen uden at blive strakt (R.cover). Tekst måles og krympes
   eller ombrydes, så den passer. Indlæsningen (screens/load.js) bruger samme
   baggrund og samme logoplads, så der ikke er et hop, når forsiden kommer.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, R = KG.RENDER, ISO = KG.ISO;
  const H = KG.H;

  /* baggrunde i den rækkefølge, de prøves. start_v3 (2560x1080 fra Gemini, rolig venstre tredjedel)
     kommer senere. Indtil da bruges start_a. fx er fokuspunktet, som siderne beskæres omkring:
     0,375 holder venstre kant fast på 16:9, så den rolige venstre tredjedel altid ses.
     start_a_jul (sne og gammel tegnestil) bruges kun med ?sne=1, som i resten af spillet (Kaspers ønske 3/12) */
  const START_BG = [
    { id: 'start_v3_jul', jul: true, fx: 0.375 },
    { id: 'start_v3', fx: 0.375 },
    { id: 'start_a', fx: 0.5 }
  ];
  const bgList = () => START_BG.filter((b) => !b.jul || KG.XMAS);
  /* den første baggrund, der er hentet. Er ingen klar, er svaret null */
  const pickBg = () => { for (const b of bgList()) if (R.bgLoad(b.id).state === 'ok') return b; return null; };
  /* sandt, når alle forsidens baggrunde er hentet eller mangler (indlæsningen venter på det) */
  const bgReady = () => bgList().every((b) => R.bgLoad(b.id).state !== 'load');

  function play() {
    const st = KG.st;
    if (!st.figur) KG.go('design', { from: 'start', first: true });
    else KG.go('gaard', { area: 'marken' });        // øvebanen starter selv, hvis den ikke er klaret
  }
  /* nødbaggrund, når start_a mangler: en lille gård tegnet med kortets ting */
  function fallbackFarm(ctx, t) {
    ISO.setup(1250, 330, 150);
    const items = [], snow = KG.SNE;
    [[-4.5, -3], [-2, -4.4], [1, -4.8], [4.4, -4.6], [7.6, -3.4], [8.6, 0], [-5.5, 0.5], [9, 3.4]].forEach((s, i) => items.push({ n: 'tree', p: { kind: i % 2 ? 'skov' : 'skov2', seed: i, snow, fruit: false, blossom: false }, gx: s[0], gy: s[1] }));
    items.push({ n: 'house', p: { snow, lit: snow }, gx: 1.2, gy: -2.6 }, { n: 'barn', p: { snow, lit: false }, gx: 5.2, gy: -2.4 });
    R.plotItems(items, { gx: -0.4, gy: 0.6, w: 2, d: 2 }, 0.8, 'korn', 3, false, t, 1);
    R.plotItems(items, { gx: 2, gy: 0.6, w: 2, d: 2 }, 0.8, 'kloever', 3, false, t, 2);
    R.plotItems(items, { gx: -0.4, gy: 3, w: 2, d: 2 }, 0.8, 'kaal', 3, false, t, 3);
    R.plotItems(items, { gx: 2, gy: 3, w: 2, d: 2 }, 0.8, 'kartoffel', 3, false, t, 4);
    R.plotItems(items, { gx: -0.4, gy: 5.3, w: 4.4, d: 0.8 }, 0.8, 'blomst', 3, false, t, 5);
    items.push({ n: 'beehive', p: {}, gx: 5.2, gy: 1.6 }, { n: 'cow', p: {}, gx: 6, gy: 4.2 }, { n: 'haybale', p: {}, gx: 5, gy: 3 });
    R.flyers(items, 'bee', 3, 2.4, 2.2, 1.6, t, 2);
    R.scene(ctx, items);
  }
  /* ny gård på samme telefon: alt slettes undtagen lyd. Man skal holde knappen nede */
  const HOLD_SEK = 1.5;
  function newFarm() {
    const mute = !!KG.st.mute;
    KG.reset(); KG.st.mute = mute; KG.save();
    if (KG.countersReset) KG.countersReset();
    if (KG.requeue) KG.requeue();
    KG.go('design', { from: 'start', first: true });
  }
  const nyGaard = () => {
    const L = {
      name: 'ny_gaard', h0: 0, done: false,
      enter() { KG.say('Vil du starte en ny gård? Så bliver din gård, dine mønter og dine kløverblade slettet. Hold fingeren på den røde knap. Eller tryk på krydset.'); },
      draw(ctx, t) {
        const sl = KG.slideIn(L, t), pw = 1040, ph = 620, px = (KG.W - pw) / 2, py = 220 + (1 - sl) * 60, st = KG.st;
        KG.dim(ctx, 0.55 * sl, () => KG.close(L)); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 84, 'Ny gård?', 66, { fill: KG.COL.ink, weight: 700 });
        KG.putH(ctx, 'farmer', KG.farmer({ wave: false }), px + 170, py + 430, 300);
        KG.lines(ctx, px + 330, py + 230, (st.gaard || 'Din gård') + ', dine mønter, kløverblade og kort på denne telefon bliver slettet. Du starter forfra.', 40, pw - 400, { fill: KG.COL.ink, anchor: 'left', weight: 500 });
        /* hold-knappen fyldes, mens fingeren er nede */
        const bx = px + 330, by = py + 400, bw = 560, bh = 110;
        const down = KG.down(bx - 8, by - 8, bw + 16, bh + 20);
        if (down && !L.h0) { L.h0 = t; KG.sfx.tap(); }
        if (!down) L.h0 = 0;
        const f = L.h0 ? Math.min(1, (t - L.h0) / HOLD_SEK) : 0;
        ui.pill(ctx, bx, by, bw, bh, { gold: false, pressed: down });
        if (f > 0) { ctx.save(); ctx.globalAlpha *= 0.85; ctx.fillStyle = KG.COL.red; const r = bh / 2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx + 6, by + 6 + (down ? 4 : 0), Math.max(bh - 12, (bw - 12) * f), bh - 12, r - 6) : ctx.rect(bx + 6, by + 6, (bw - 12) * f, bh - 12); ctx.fill(); ctx.restore(); }
        ui.text(ctx, bx + bw / 2, by + bh / 2 + 2 + (down ? 4 : 0), f > 0 ? 'Hold...' : 'Hold for ny gård', 46, { fill: f > 0.5 ? '#fff6e0' : KG.COL.ink, weight: 600, fit: bw - 40 });
        KG.Z(bx - 8, by - 8, bw + 16, bh + 20, () => {}, 'hold_ny');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'nej');
        ctx.globalAlpha = 1;
        if (f >= 1 && !L.done) { L.done = true; KG.close(L); newFarm(); }
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- tekst, der skal passe ----------
     ui.text og ui.measure gør tekst under 46 større (KG.UI.big). Her regnes den rigtige størrelse ud
     først, og så tegnes og måles med exact, så målet og tegningen altid er ens */
  const eff = (size) => (size < 46 ? Math.min(46, size * (ui.big || KG.UI.big || 1.3)) : size);
  const meas = (ctx, s, size, weight) => ui.measure(ctx, s, size, weight || 600, true);
  /* største størrelse (højst size, mindst min), hvor teksten er højst maxW bred */
  const fitSize = (ctx, s, size, maxW, weight, min) => { const w = meas(ctx, s, size, weight); return w <= maxW ? size : Math.max(min || 1, Math.floor(size * maxW / w)); };
  const txt = (ctx, x, y, s, size, o) => ui.text(ctx, x, y, s, size, Object.assign({ exact: true }, o));

  /* ---------- sikker zone ----------
     Telefonens hak og runde hjørner (env(safe-area-inset-*)) plus en fast margen.
     Brede telefoner (over 2:1) har næsten altid hak eller kamerahul, så de får lidt mere luft */
  let probe = null, safeKey = '', safeL = 0, safeR = 0;
  function insets() {
    const key = innerWidth + 'x' + innerHeight + '|' + KG.LW;
    if (key === safeKey) return;
    safeKey = key; safeL = 0; safeR = 0;
    try {
      if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)'; document.body.appendChild(probe); }
      const cs = getComputedStyle(probe), r = KG.cv.getBoundingClientRect(), f = KG.LW / Math.max(1, r.width);
      safeL = Math.max(0, (parseFloat(cs.paddingLeft) || 0) - r.left) * f;
      safeR = Math.max(0, (parseFloat(cs.paddingRight) || 0) - (innerWidth - r.right)) * f;
    } catch (e) { /* ingen sikker zone at læse */ }
  }

  /* ---------- layout ----------
     Alle mål i de centrerede skærmes koordinater: venstre kant er KG.EL, højre kant KG.ER.
     Svaret har plads til logo, bånd, landmand, knapper, profilkort og versionsnummer */
  const LOGO_W = 6.4, LOGO_H = 1.16;               // logoets bogstaver i forhold til størrelsen (ui.logo)
  /* den synlige del af landmanden (uden den gennemsigtige kant om billedet) i forhold til højden,
     med ankeret i (0, 0). Regnes én gang pr. udseende */
  let visKey = '', visVal = null;
  function farmerVis() {
    const p = KG.farmer({ wave: true }), key = JSON.stringify(p);
    if (key === visKey) return visVal;
    let sp = null; try { sp = KG.sprite('farmer', p); } catch (e) { sp = null; }
    if (!sp || !(sp.h > 0)) return null;
    visKey = key;
    const bb = sp.bb && sp.mw ? [sp.bb[0] / sp.mw * sp.w, sp.bb[1] / sp.mh * sp.h, sp.bb[2] / sp.mw * sp.w, sp.bb[3] / sp.mh * sp.h] : [0, 0, sp.w, sp.h];
    visVal = { x: (bb[0] - sp.ax) / sp.h, y: (bb[1] - sp.ay) / sp.h, w: (bb[2] - bb[0]) / sp.h, h: (bb[3] - bb[1]) / sp.h };
    return visVal;
  }
  function layout(ctx) {
    insets();
    const LW = KG.LW, EL = KG.EL, ER = KG.ER, wide = LW / H > 2.05;
    const padL = Math.max(wide ? 84 : 48, safeL + 24), padR = Math.max(wide ? 84 : 48, safeR + 24);
    const L0 = EL + padL, R0 = ER - padR;
    /* logoet følger bredden, men bliver aldrig større end i dag */
    const S = Math.round(KG.clamp(LW * 0.4 / LOGO_W, 112, 146));
    const logo = { x: L0 + S * LOGO_W / 2 - S * 0.1, y: 40 + S * 0.8, s: S };
    const ribS = Math.round(S * 0.28), ribTW = meas(ctx, 'Økologisk landbrug', eff(ribS), 600);
    const rib = { x: logo.x, y: logo.y + S * 0.82 + ribS * 0.9, s: ribS, w: ribTW + ribS * 3.8 + 20, h: ribS * 1.55 + 20 };
    /* landmanden vinker nede til venstre. Kun overkroppen ses */
    const farmer = { x: L0 + 200, y: 1470, h: 1040 };
    const vis = farmerVis();
    if (vis) farmer.box = { x: farmer.x + vis.x * farmer.h, y: farmer.y + vis.y * farmer.h, w: vis.w * farmer.h, h: vis.h * farmer.h };
    const fr = farmer.box ? farmer.box.x + farmer.box.w : farmer.x + 200;
    /* afspilknappen lige til højre for landmandens vinkende hånd, bogen og figuren ved siden af */
    const r = 118, sr = 64;
    const playB = { x: Math.max(L0 + 540, fr + 24 + r), y: 832, r };
    const bog = { x: playB.x + r + 34 + sr, y: 906, r: sr };
    const figur = { x: bog.x + sr * 2 + 30, y: 906, r: sr };
    const lyd = { x: R0 - 56, y: 40 + 56, r: 56 };
    const backup = { x: lyd.x - 142, y: lyd.y, r: 56 };
    return { LW, EL, ER, L0, R0, padL, padR, logo, rib, farmer, play: playB, bog, figur, lyd, backup, ver: { x: R0, y: H - 30 }, bottom: H - 66 };
  }

  /* ---------- baggrund og logo (deles med indlæsningen) ---------- */
  function drawBg(ctx, t) {
    const b = pickBg();
    if (b && R.cover(ctx, b.id, { fx: b.fx })) return b.id;
    if (!R.bg(ctx, 'start_a')) fallbackFarm(ctx, t);
    return null;
  }
  function drawLogo(ctx, Lo) {
    ui.logo(ctx, Lo.logo.x, Lo.logo.y, Lo.logo.s);
    ui.ribbon(ctx, Lo.rib.x, Lo.rib.y, 'Økologisk landbrug', Lo.rib.s);
  }

  /* ---------- profilkortet nederst til højre ----------
     Bredden følger indholdet og den plads, der er. Navnet og gården krymper eller deles i to linjer */
  function profileCard(ctx, st, Lo, maxW, a, boxes) {
    const name = st.navn || 'Din landmand', farm = st.gaard ? 'på ' + st.gaard : '';
    const NS = 56, FS = eff(36), VS = 48, IC = 62, PS = eff(32), PH = 70;
    const vals = [['coin', KG.fmt(st.moenter)], ['kloeverblad', KG.fmt(st.blade)], ['blomst', KG.fmt(st.m2) + ' m²']];
    const statW = (vs) => vals.reduce((s, v) => s + IC + 12 + meas(ctx, v[1], vs, 700), 0) + 34 * (vals.length - 1);
    const titleW = (ns, fs) => meas(ctx, name, ns, 700) + (farm ? 20 + meas(ctx, farm, fs, 500) : 0);
    const pillW = Math.ceil(meas(ctx, 'Ny gård', PS, 600) + PH * 0.7 + 14 + 56);
    const want = Math.max(titleW(NS, FS), statW(VS), pillW) + 80;
    const w = Math.round(KG.clamp(want, Math.min(560, maxW), maxW)), inner = w - 80;
    /* overskriften: én linje, hvis den kan krympes lidt. Ellers to linjer */
    let ns = NS, fs = FS, two = false;
    const tw = titleW(NS, FS);
    if (tw > inner) { const k = inner / tw; if (k >= 0.78) { ns = Math.floor(NS * k); fs = Math.floor(FS * k); } else { two = true; ns = fitSize(ctx, name, NS, inner, 700, 34); fs = fitSize(ctx, farm, FS, inner, 500, 28); } }
    let vs = VS; const sw = statW(VS); if (sw > inner) vs = Math.max(30, Math.floor(VS * inner / sw));
    const h = 40 + (two ? ns + 10 + fs : ns) + 26 + 70 + 22 + PH + 26;
    const x = Lo.R0 - w, y = Lo.bottom - h + (1 - a) * 40;
    ctx.save(); ctx.globalAlpha *= a;
    ui.panel(ctx, x, y, w, h, { dark: true });
    let ty = y + 40 + ns / 2;
    txt(ctx, x + 40, ty, name, ns, { fill: '#ffd34d', stroke: '#5a3418', sw: 8, anchor: 'left', weight: 700 });
    if (farm) {
      if (two) { ty += ns / 2 + 10 + fs / 2; txt(ctx, x + 40, ty, farm, fs, { fill: '#fff6e0', anchor: 'left', weight: 500 }); }
      else txt(ctx, x + 60 + meas(ctx, name, ns, 700), ty + 4, farm, fs, { fill: '#fff6e0', anchor: 'left', weight: 500 });
    }
    const sy = ty + (two ? fs : ns) / 2 + 26 + 35, k = vs / VS, ic = Math.round(IC * Math.max(0.75, k));
    let cx = x + 40;
    vals.forEach(([kind, v]) => {
      KG.putFit(ctx, 'item', { kind }, cx + ic / 2, sy, ic, ic);
      txt(ctx, cx + ic + 12, sy + 2, v, vs, { fill: '#fff6e0', anchor: 'left', weight: 700 });
      cx += ic + 12 + meas(ctx, v, vs, 700) + 34;
    });
    KG.Z(x, sy - 45, w, 90, () => KG.say('Her er dine mønter, dine kløverblade og dine blomster.'), 'm2');
    const px = x + w - 30 - pillW, py = sy + 35 + 22;
    KG.pillBtn(ctx, px, py, pillW, PH, 'Ny gård', () => KG.open(nyGaard()), 'ny_gaard', { gold: false, size: PS, art: { name: 'house', params: {} } });
    ctx.restore();
    boxes.push({ n: 'kort', x, y, w, h }, { n: 'ny_gaard', x: px, y: py, w: pillW, h: PH });
    return { x, y, w, h };
  }
  /* uden gård: spillerens egne m² blomster (der er ingen fælles tæller endnu) */
  function m2Panel(ctx, st, Lo, maxW, a, boxes) {
    const num = KG.fmt(st.m2), label = 'm² blomster har du sået', NS = 60, IC = 104;
    const nw = meas(ctx, num, NS, 700);
    let ls = eff(34), lines = [label];
    const room = Math.max(160, maxW - 40 - IC - 20 - nw - 20 - 36);
    if (meas(ctx, label, ls, 500) > room) {
      const s2 = fitSize(ctx, label, ls, room, 500, 30);
      if (meas(ctx, label, s2, 500) <= room) ls = s2;
      else { lines = KG.wrap(ctx, label, ls, room, 500); if (lines.length > 2) lines = [lines[0], lines.slice(1).join(' ')]; ls = Math.min(...lines.map((l) => fitSize(ctx, l, ls, room, 500, 26))); }
    }
    const lw = Math.max(...lines.map((l) => meas(ctx, l, ls, 500)));
    const w = Math.round(Math.min(maxW, 40 + IC + 20 + nw + 20 + lw + 36)), h = lines.length > 1 ? 150 : 124;
    const x = Lo.R0 - w, y = Lo.bottom - h + (1 - a) * 40;
    ctx.save(); ctx.globalAlpha *= a;
    ui.panel(ctx, x, y, w, h, { dark: true });
    KG.putFit(ctx, 'item', { kind: 'blomst' }, x + 30 + IC / 2, y + h / 2, IC, IC);
    txt(ctx, x + 40 + IC + 14, y + h / 2 + 2, num, NS, { fill: '#ffd34d', stroke: '#5a3418', sw: 8, anchor: 'left', weight: 700 });
    const lx = x + 40 + IC + 14 + nw + 22;
    lines.forEach((l, i) => txt(ctx, lx, y + h / 2 + 6 + (i - (lines.length - 1) / 2) * ls * 1.15, l, ls, { fill: '#fff6e0', anchor: 'left', weight: 500 }));
    ctx.restore();
    KG.Z(x, y, w, h, () => KG.say('Her kan du se, hvor mange blomster du har sået.'), 'm2');
    boxes.push({ n: 'm2', x, y, w, h });
  }

  KG.nyGaard = nyGaard;
  const S = { t0: 0 };
  KG.START = { layout, drawBg, drawLogo, pickBg, bgReady, bgList, START_BG, boxes: [] };
  KG.screen('start', {
    enter() { S.t0 = KG.time; const st = KG.st; KG.say(st.figur ? 'Velkommen tilbage. Tryk på den gule knap for at spille videre.' : 'Kløvergården. Tryk på den gule knap for at spille.'); },
    draw(ctx, t) {
      const st = KG.st, Lo = layout(ctx), boxes = [];
      /* landmand, knapper og kort glider blødt ind. Baggrund og logo står stille (som i indlæsningen) */
      const a = KG.ease((t - S.t0) / 0.45);
      KG.START.bg = drawBg(ctx, t);
      R.snow(ctx, t);
      drawLogo(ctx, Lo);
      boxes.push({ n: 'logo', x: Lo.logo.x - Lo.logo.s * LOGO_W / 2, y: Lo.logo.y - Lo.logo.s * LOGO_H / 2, w: Lo.logo.s * LOGO_W, h: Lo.logo.s * LOGO_H },
        { n: 'baand', x: Lo.rib.x - Lo.rib.w / 2, y: Lo.rib.y - Lo.rib.h / 2, w: Lo.rib.w, h: Lo.rib.h });
      /* landmanden vinker nederst til venstre (spillerens egen, når den findes) */
      const fy = Lo.farmer.y + Math.sin(t * 2) * 6 + (1 - a) * 90;
      ctx.save(); ctx.globalAlpha *= a;
      KG.putH(ctx, 'farmer', KG.farmer({ wave: Math.sin(t * 1.3) > -0.3 }), Lo.farmer.x, fy, Lo.farmer.h);
      ctx.restore();
      if (Lo.farmer.box) boxes.push(Object.assign({ n: 'landmand' }, Lo.farmer.box));
      /* knapperne */
      const pulse = 1 + Math.sin(t * 3) * 0.03, pop = 0.6 + 0.4 * a;
      ctx.save(); ctx.globalAlpha *= a;
      KG.btn(ctx, Lo.play.x, Lo.play.y, Lo.play.r * pulse * pop, 'play', play, 'spil', { gold: true });
      KG.btn(ctx, Lo.bog.x, Lo.bog.y, Lo.bog.r * pop, 'book', () => KG.open(KG.LAG.bog()), 'bog');
      if (st.figur) KG.btn(ctx, Lo.figur.x, Lo.figur.y, Lo.figur.r * pop, 'star', () => KG.go('design', { from: 'start' }), 'figur');
      KG.soundBtn(ctx, Lo.lyd.x, Lo.lyd.y, Lo.lyd.r);
      /* V3.13: backup på forsiden, så gården kan hentes igen, når browseren er ryddet */
      KG.BACKUP.knap(ctx, Lo.backup.x, Lo.backup.y, Lo.backup.r, 'ikon_backup', () => KG.open(KG.LAG.backup()), 'backup');
      ctx.restore();
      const cb = (c, n) => boxes.push({ n, x: c.x - c.r * 1.03, y: c.y - c.r * 1.03, w: c.r * 2.06, h: c.r * 2.06 });
      cb(Lo.play, 'spil'); cb(Lo.bog, 'bog'); cb(Lo.lyd, 'lyd'); cb(Lo.backup, 'backup'); if (st.figur) cb(Lo.figur, 'figur');
      /* kortet til højre får pladsen fra knapperne og ud til kanten */
      const leftEdge = (st.figur ? Lo.figur.x + Lo.figur.r : Lo.bog.x + Lo.bog.r) + 40;
      const maxW = Lo.R0 - leftEdge;
      if (st.figur) profileCard(ctx, st, Lo, maxW, a, boxes); else m2Panel(ctx, st, Lo, maxW, a, boxes);
      /* versionen, diskret nederst til højre */
      txt(ctx, Lo.ver.x, Lo.ver.y, 'V' + KG.VERSION, 28, { fill: 'rgba(255,246,224,.9)', stroke: 'rgba(70,40,16,.55)', sw: 6, anchor: 'right', weight: 600 });
      const vw = meas(ctx, 'V' + KG.VERSION, 28, 600);
      boxes.push({ n: 'version', x: Lo.ver.x - vw, y: Lo.ver.y - 16, w: vw, h: 32 });
      KG.START.boxes = boxes; KG.START.lo = { EL: Lo.EL, ER: Lo.ER, L0: Lo.L0, R0: Lo.R0, LW: Lo.LW };
    },
    key(k) { if (k === 'Enter' || k === ' ') play(); else if (k === 'b') KG.open(KG.LAG.bog()); else return false; }
  });
})();
