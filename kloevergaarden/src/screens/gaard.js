/* ============================================================
   KLØVERGÅRDEN · screens/gaard.js
   Gården set tæt på. Marken er det spilbare område: fire marker og
   en blomsterstribe. Swipe til siden flytter ét område ad gangen.
   Skærmen spørger sim/ om alt og tegner svaret.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, ISO = KG.ISO, R = KG.RENDER, FX = KG.FX, SIM = KG.SIM;
  const LIST = ['marken', 'frugthaven', 'skovkanten'];
  const STALL = [6.9, 3.5];
  const POS = { sell: [1520, 978], shop: [1676, 978], map: [1832, 978], sound: [1690, 84], pause: [1832, 84] };
  const G = KG.G = { area: 0, slide: null, farmer: { gx: -0.5, gy: 5.6, tx: -0.5, ty: 5.6, hop: 0, flip: false, wave: 0 }, soil: [], dirty: 0, marks: {}, said: {} };
  KG.mark = (name, x, y) => { G.marks[name] = [x, y]; };
  KG.durLabel = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' sek' : Math.round(s / 60) + ' min'; };
  const tut = () => KG.TUT && KG.TUT.active();
  const allow = (kind, id) => !tut() || KG.TUT.allow(kind, id);

  const plotC = (d) => ISO.iso(d.gx + d.w / 2, d.gy + d.d / 2);
  G.plotPt = (id) => plotC(KG.FIELD.plots[id]);
  G.stripPt = (id) => plotC(KG.FIELD.strips[id]);
  G.POS = POS;
  function walkTo(d) { const f = G.farmer; f.tx = d.gx - 0.55; f.ty = d.gy + d.d + 0.15; if (d.gy > 4) { f.tx = d.gx - 0.7; f.ty = d.gy + 0.6; } }

  /* ---------- handlinger ---------- */
  G.harvest = (id) => {
    const st = KG.st, d = KG.FIELD.plots[id], r = SIM.harvest(st, id, KG.now()); if (!r.ok) return r;
    const c = plotC(d); KG.sfx.hoest(); G.farmer.hop = 1; walkTo(d);
    FX.fly(r.crop, c[0], c[1] - 60, Math.min(6, r.n), 0, POS.sell);
    FX.text(c[0], c[1] - 120, '+' + r.n, { icon: r.crop, fill: r.bonus ? '#ffe27a' : '#fff' });
    if (r.bonus) { FX.text(c[0], c[1] - 190, 'Ekstra fra kløveren', { size: 40, fill: '#b9f2a0', dur: 2 }); if (!tut()) KG.say('Kløveren gav ekstra høst.'); }
    else if (r.traet) { FX.text(c[0], c[1] - 190, 'Træt jord. Halv høst', { size: 40, fill: '#ffd0a0', dur: 2 }); if (!tut()) KG.say('Jorden var træt. Du fik kun det halve.'); }
    else if (r.sick) { FX.text(c[0], c[1] - 190, 'Bladlus. Halv høst', { size: 40, fill: '#ffd0a0', dur: 2 }); if (!tut()) KG.say('Bladlusene spiste med. Du fik kun det halve.'); }
    if (r.kompost) FX.text(c[0], c[1] - 250, 'Ny kompost', { size: 36, fill: '#e9d2a8', dur: 2 });
    if (!tut() && r.crop === 'kloever') KG.trigger('foerste_kloever');
    KG.save(); if (tut()) KG.TUT.on('harvest', r);
    return r;
  };
  G.sow = (id, crop) => {
    const st = KG.st, d = KG.FIELD.plots[id], r = SIM.sow(st, id, crop, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = plotC(d); KG.sfx.saa(); walkTo(d); G.farmer.hop = 1; FX.pop(c[0], c[1], '#fff6e0');
    if (r.same) { FX.text(c[0], c[1] - 150, 'Samme igen. Jorden bliver træt', { size: 40, fill: '#ffd0a0', dur: 2.4 }); if (!tut()) KG.say('Det samme igen. Jorden bliver træt.'); }
    else if (r.bonus) FX.text(c[0], c[1] - 150, 'Kløveren hjælper', { size: 40, fill: '#b9f2a0', dur: 2 });
    if (r.traet && !tut()) KG.trigger('traet_jord');
    KG.save(); if (tut()) KG.TUT.on('sow', { plot: id, crop, r });
    return r;
  };
  G.sowStrip = (id) => {
    const st = KG.st, d = KG.FIELD.strips[id], r = SIM.sowStrip(st, id, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = plotC(d); KG.sfx.saa(); walkTo(d); G.farmer.hop = 1; FX.pop(c[0], c[1], '#ffe27a');
    FX.text(c[0], c[1] - 110, '+' + r.m2 + ' m² blomster', { size: 44, fill: '#ffe27a', dur: 2 });
    if (!tut()) KG.trigger('foerste_blomsterstribe');
    KG.save(); if (tut()) KG.TUT.on('sowStrip', { strip: id });
    return r;
  };
  G.claim = (id) => {
    const st = KG.st, r = SIM.claimStrip(st, id, KG.now()); if (!r.ok) return r;
    const c = plotC(KG.FIELD.strips[id]); KG.sfx.blad(); G.farmer.hop = 1;
    FX.fly('kloeverblad', c[0], c[1] - 110, r.n, r.n); FX.text(c[0], c[1] - 170, '+' + r.n, { icon: 'kloeverblad', fill: '#b9f2a0' });
    KG.save(); if (tut()) KG.TUT.on('claim', r);
    return r;
  };
  G.cure = (id) => {
    const r = SIM.cure(KG.st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); return r; }
    const c = plotC(KG.FIELD.plots[id]); KG.sfx.rigtigt(); FX.pop(c[0], c[1] - 40, '#ff8a8a'); FX.text(c[0], c[1] - 140, 'Mariehønsene spiser bladlusene', { size: 40, fill: '#ffd0d0', dur: 2.2 });
    KG.say('Mariehønsene spiser bladlusene.'); KG.save(); return r;
  };
  G.compost = (id) => {
    const r = SIM.compost(KG.st, id); if (!r.ok) { KG.sfx.laast(); return r; }
    const c = plotC(KG.FIELD.plots[id]); KG.sfx.saa(); FX.text(c[0], c[1] - 140, 'Kompost. Jorden får det bedre', { size: 40, fill: '#e9d2a8', dur: 2 }); KG.save(); return r;
  };
  G.tapPlot = (id) => {
    if (!allow('plot', id)) { KG.sfx.laast(); return; }
    const st = KG.st, p = st.plots[id], v = SIM.plotView(st, p, KG.now());
    if (!v.crop) { KG.sfx.tap(); KG.open(KG.LAG.saa({ type: 'plot', id })); if (tut()) KG.TUT.on('menu'); }
    else if (v.ready) G.harvest(id);
    else if (tut()) { const c = G.plotPt(id); FX.text(c[0], c[1] - 150, SIM.clock(v.left), { size: 44, dur: 0.9 }); }
    else { KG.sfx.tap(); KG.open(KG.LAG.mark(id)); }
  };
  G.tapStrip = (id) => {
    if (!SIM.stripOpen(KG.st, id)) return;
    if (!allow('strip', id)) { KG.sfx.laast(); return; }
    const st = KG.st, s = st.strips[id], v = SIM.stripView(st, s, KG.now()), c = G.stripPt(id);
    if (!v.on) { KG.sfx.tap(); KG.open(KG.LAG.saa({ type: 'strip', id })); if (tut()) KG.TUT.on('menu'); }
    else if (v.blade > 0) G.claim(id);
    else if (!v.bloom) FX.text(c[0], c[1] - 110, SIM.clock(v.left), { size: 44, dur: 0.9 });
    else { KG.sfx.tap(); FX.text(c[0], c[1] - 110, 'Bierne arbejder', { size: 40, dur: 1.2, fill: '#ffe27a' }); }
  };
  G.openSell = () => { if (!allow('sell')) { KG.sfx.laast(); return; } KG.open(KG.LAG.salg()); if (tut()) KG.TUT.on('sellOpen'); };
  G.go = (dir) => {
    if (G.slide || tut() || KG.top()) return;
    const to = G.area + dir; if (to < 0 || to >= LIST.length) { G.bump = dir * 0.25; KG.sfx.laast(); return; }
    G.slide = { from: G.area, to, t: 0, dir }; KG.sfx.tap(); KG.say(KG.AREA[LIST[to]].navn);
  };

  /* ---------- tegning af områder ---------- */
  function deco(items, seed, snow) {
    /* hæk og træer rundt om området. Faste pladser, så billedet står stille */
    const rnd = KG.rng(seed);
    for (let i = 0; i < 9; i++) items.push({ n: 'bush', p: { seed: i, snow }, gx: -1.6 + i * 0.86, gy: -2.3 + (i % 2) * 0.12 });
    const spots = [[-3.4, -1.6], [-3.9, 1.2], [-4.6, 3.4], [7.2, -2.9], [8.0, -0.6], [8.3, 2.0], [5.6, -3.9], [-1.9, -4.3], [2.2, -4.9], [9.6, 3.8], [-5.8, 6.2], [8.6, 6.4]];
    spots.forEach((s, i) => items.push(i % 4 === 3 ? { n: 'pine', p: { seed: i, snow }, gx: s[0], gy: s[1] } : { n: 'tree', p: { kind: i % 2 ? 'skov' : 'skov2', seed: i + Math.floor(rnd() * 3), snow, fruit: false, blossom: false }, gx: s[0], gy: s[1] }));
  }
  function drawMarken(ctx, t, live) {
    const st = KG.st, now = KG.now(), F = KG.FIELD, items = [], snow = KG.XMAS;
    deco(items, 11, snow);
    F.plots.forEach((d) => {
      const p = st.plots[d.id], v = SIM.plotView(st, p, now);
      if (G.soil[d.id] == null) G.soil[d.id] = p.soil;
      R.plotItems(items, d, G.soil[d.id], v.crop, v.stage, v.sick, t, d.id);
      if (v.crop === 'kloever' && v.stage === 3) R.flyers(items, 'bee', 2, d.gx + 1, d.gy + 1, 0.8, t, d.id * 3);
      if (v.crop && v.sick === false && p.lusAt === 0 && st.stat.reddet > 0 && SIM.blomsterNaer(st, d.id, now) && d.id % 2 === 0) R.flyers(items, 'ladybug', 1, d.gx + 1, d.gy + 1, 0.6, t * 0.6, d.id);
    });
    F.strips.forEach((d) => {
      if (!SIM.stripOpen(st, d.id)) return;
      const v = SIM.stripView(st, st.strips[d.id], now);
      R.plotItems(items, d, 0.8, v.on ? 'blomst' : null, v.stage, false, t, d.id + 7);
      if (v.bloom) { R.flyers(items, 'bee', SIM.has(st, 'bistade') ? 3 : 2, d.gx + d.w / 2, d.gy + d.d / 2, 1.5, t, d.id * 5 + 1); R.flyers(items, 'butterfly', 1, d.gx + d.w / 2, d.gy + d.d / 2, 1.8, t * 0.7, d.id * 9 + 2); }
    });
    items.push({ n: 'stall', p: {}, gx: STALL[0], gy: STALL[1] });
    items.push({ n: 'haybale', p: {}, gx: 7.3, gy: 1.3 }, { n: 'haybale', p: {}, gx: 7.75, gy: 1.55 });
    if (SIM.has(st, 'kompost')) items.push({ n: 'compost', p: {}, gx: 5.9, gy: 0.4 });
    if (SIM.has(st, 'bistade')) { items.push({ n: 'beehive', p: {}, gx: -1.5, gy: 1.0 }); R.flyers(items, 'bee', 2, -1.3, 1.2, 0.5, t * 1.2, 31); }
    if (snow) items.push({ n: 'snowman', p: {}, gx: 7.4, gy: -0.6 });
    const f = G.farmer, hop = Math.abs(Math.sin(f.hop * Math.PI)) * 22 + Math.max(0, Math.sin(t * 2.2)) * 3;
    items.push({ n: 'farmer', p: KG.farmer({ flip: f.flip, wave: f.wave > 0 }), gx: f.gx, gy: f.gy, z: hop });
    R.scene(ctx, items);
    if (!live) return;

    /* over hver mark: ormemåler, ur, høstboble eller advarsel */
    const bob = Math.sin(t * 3.2) * 6;
    F.plots.forEach((d) => {
      const p = st.plots[d.id], v = SIM.plotView(st, p, now), c = plotC(d);
      KG.mark('plot' + d.id, c[0], c[1]);
      ui.wormbar(ctx, c[0], c[1] - 128, G.soil[d.id], 170);
      const by = c[1] - 200;
      if (v.ready) { ui.ready(ctx, c[0], by + bob, v.crop); KG.ZC(c[0], by, 62, () => G.tapPlot(d.id), 'klar' + d.id); if (v.sick) ui.warn(ctx, c[0] + 52, by - 30 + bob, 24); }
      else if (v.crop && v.sick) { ui.warn(ctx, c[0], by + bob, 34); KG.ZC(c[0], by, 56, () => G.tapPlot(d.id), 'lus' + d.id); }
      else if (v.crop) ui.timer(ctx, c[0], by + 8, SIM.clock(v.left));
    });
    F.strips.forEach((d) => {
      if (!SIM.stripOpen(st, d.id)) return;
      const v = SIM.stripView(st, st.strips[d.id], now), c = plotC(d);
      KG.mark('stribe' + d.id, c[0], c[1]);
      const by = c[1] - 120;
      if (v.blade > 0) { ui.ready(ctx, c[0], by + bob, 'kloeverblad'); if (v.blade > 1) ui.badge(ctx, c[0] + 40, by - 34 + bob, v.blade, 22); KG.ZC(c[0], by, 62, () => G.tapStrip(d.id), 'blad' + d.id); }
      else if (v.on && !v.bloom) ui.timer(ctx, c[0], by + 20, SIM.clock(v.left));
    });
    const sp = ISO.iso(STALL[0], STALL[1]); KG.mark('bod', sp[0], sp[1] - 110);
  }
  function drawOther(ctx, t, id, live) {
    const items = [], snow = KG.XMAS, st = KG.st, open = !!st.omraader[id], area = KG.AREA[id];
    deco(items, id.length, snow);
    if (id === 'frugthaven') {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) items.push({ n: 'tree', p: { kind: j ? 'aeble2' : 'aeble', fruit: !snow, blossom: false, snow, seed: i + j * 3 }, gx: 0.2 + i * 1.9, gy: 0.2 + j * 2.4 });
      items.push({ n: 'beehive', p: {}, gx: 5.4, gy: 1.4 }, { n: 'beehive', p: {}, gx: 5.9, gy: 2.1 }, { n: 'rose', p: { seed: 1 }, gx: -0.6, gy: 4.6 }, { n: 'rose', p: { seed: 2 }, gx: 0.4, gy: 4.9 }, { n: 'stall', p: {}, gx: 5.2, gy: 4.6 });
      if (open) R.flyers(items, 'bee', 4, 2.4, 1.8, 2.2, t, 3);
    } else {
      [[0.2, 0.4, 'skov'], [1.6, -0.4, 'skov2'], [3.4, 0.2, 'skov'], [4.8, -0.6, 'skov2']].forEach((s, i) => items.push({ n: 'tree', p: { kind: s[2], seed: i + 20, snow, fruit: false, blossom: false }, gx: s[0], gy: s[1] }));
      items.push({ n: 'cow', p: { flip: false, seed: 1 }, gx: 1.2, gy: 2.9 }, { n: 'cow', p: { flip: true, seed: 2 }, gx: 2.8, gy: 3.6 }, { n: 'hen', p: { flip: false, seed: 1 }, gx: 4.6, gy: 3.0 }, { n: 'hen', p: { flip: true, seed: 2 }, gx: 5.1, gy: 3.7 },
        { n: 'log', p: {}, gx: 0.2, gy: 5.0 }, { n: 'mushroom', p: {}, gx: 0.9, gy: 5.3 }, { n: 'insect_hotel', p: {}, gx: 5.6, gy: 1.2 });
      if (open) R.flyers(items, 'butterfly', 2, 2.5, 3, 2.4, t, 5);
    }
    R.scene(ctx, items);
    if (!live) return;
    if (!open) {
      ctx.fillStyle = 'rgba(240,248,240,.55)'; ctx.fillRect(0, 0, KG.W, KG.H);
      ui.lock(ctx, 960, 470, 90);
      ui.pill(ctx, 960 - 250, 590, 500, 96, { gold: false });
      KG.price(ctx, 960, 638, area.pris, 46);
      KG.Z(660, 360, 600, 350, () => { KG.sfx.tap(); KG.open(KG.LAG.omraade(area)); }, 'laas');
    } else {
      const lines = KG.wrap(ctx, area.snart, 40, 640);
      KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, 250, 1040, 290);
      ui.bubble(ctx, 420, 850, 720, 60 + lines.length * 52, lines, { tail: [330, 900], size: 40 });
    }
  }
  const drawArea = (ctx, t, i, live) => (LIST[i] === 'marken' ? drawMarken(ctx, t, live) : drawOther(ctx, t, LIST[i], live));

  KG.screen('gaard', {
    enter(arg) {
      ISO.setup(1010, 372, 190);
      G.area = Math.max(0, LIST.indexOf((arg && arg.area) || 'marken')); G.slide = null; G.soil = []; G.bump = 0; G.said = {};
      KG.countersReset(); FX.clear();
      SIM.tick(KG.st, KG.now());
      if (KG.TUT && KG.st.tut < KG.STATE.TUT_DONE) KG.TUT.start();
      else KG.say(KG.AREA[LIST[G.area]].siger);
    },
    leave() { KG.save(); },
    update(dt) {
      const st = KG.st, ev = SIM.tick(st, KG.now());
      for (const e of ev) { if (e.type === 'lus') { KG.sfx.lus(); if (!KG.top()) KG.say(SIM.canCure(st, e.plot, KG.now()) ? 'Bladlus! Tryk på marken, så kommer mariehønsene.' : 'Bladlus! Blomster lokker mariehøns til.'); G.dirty = 1; } }
      FX.update(dt);
      st.plots.forEach((p, i) => { if (G.soil[i] == null) G.soil[i] = p.soil; G.soil[i] += (p.soil - G.soil[i]) * Math.min(1, dt * 2.2); });
      const f = G.farmer, dx = f.tx - f.gx, dy = f.ty - f.gy, dist = Math.hypot(dx, dy);
      if (dist > 0.02) { const step = Math.min(dist, dt * 3.2); f.gx += dx / dist * step; f.gy += dy / dist * step; f.flip = (dx - dy) < 0; }
      if (f.hop > 0) f.hop = Math.max(0, f.hop - dt * 2.4);
      if (f.wave > 0) f.wave -= dt;
      if (G.slide) { G.slide.t += dt / 0.42; if (G.slide.t >= 1) { G.area = G.slide.to; G.slide = null; } }
      if (G.bump) { G.bump *= Math.pow(0.001, dt); if (Math.abs(G.bump) < 0.004) G.bump = 0; }
      G.dirty += dt; if (G.dirty > 6) { G.dirty = 0; KG.save(); }
      if (KG.TUT) KG.TUT.update(dt);
    },
    draw(ctx, t) {
      G.marks = {};
      R.ground(ctx);
      const st = KG.st, inTut = tut();
      if (G.slide) {
        const e = KG.ease(G.slide.t), off = e * KG.W * G.slide.dir;
        ctx.save(); ctx.translate(-off, 0); drawArea(ctx, t, G.slide.from, false); ctx.restore();
        ctx.save(); ctx.translate(KG.W * G.slide.dir - off, 0); drawArea(ctx, t, G.slide.to, false); ctx.restore();
      } else { ctx.save(); ctx.translate(-G.bump * 300, 0); drawArea(ctx, t, G.area, true); ctx.restore(); }
      R.snow(ctx, t);

      /* HUD */
      KG.counters(ctx, 0.016);
      const area = KG.AREA[LIST[G.slide ? G.slide.to : G.area]];
      ui.sign(ctx, 960, 78, area.navn, 46, { rope: true });
      KG.soundBtn(ctx, POS.sound[0], POS.sound[1], 56);
      KG.btn(ctx, POS.pause[0], POS.pause[1], 56, 'pause', () => KG.open(KG.LAG.pause()), 'pause');
      const onMark = LIST[G.area] === 'marken' && !G.slide;
      if (onMark && (!inTut || KG.TUT.show('sell'))) KG.btn(ctx, POS.sell[0], POS.sell[1], 66, 'sell', () => G.openSell(), 'saelg', { gold: SIM.stockCount(st) > 0, badge: SIM.stockCount(st) || 0 });
      if (!inTut) {
        KG.btn(ctx, POS.shop[0], POS.shop[1], 66, 'shop', () => KG.open(KG.LAG.butik()), 'butik', { gold: true });
        KG.btn(ctx, POS.map[0], POS.map[1], 66, 'map', () => KG.go('kort'), 'kort');
        if (!G.slide) {
          if (G.area > 0) KG.btn(ctx, 76, 560, 50, 'back', () => G.go(-1), 'venstre');
          if (G.area < LIST.length - 1) KG.btn(ctx, 1844, 560, 50, 'next', () => G.go(1), 'hoejre');
        }
        /* prikker: hvilket område står man i */
        for (let i = 0; i < LIST.length; i++) { ctx.fillStyle = i === (G.slide ? G.slide.to : G.area) ? '#fff6e0' : 'rgba(255,246,224,.45)'; ctx.beginPath(); ctx.arc(960 + (i - 1) * 44, 1040, i === G.area ? 13 : 9, 0, 7); ctx.fill(); }
        if (onMark && SIM.has(st, 'kompost')) { ui.pill(ctx, 36, 200, 190, 66, { gold: false }); KG.putFit(ctx, 'compost', {}, 80, 233, 58, 52); ui.text(ctx, 150, 235, st.kompost + ' af ' + KG.REGLER.kompostMax, 34, { fill: KG.COL.ink, weight: 600 }); }
      }
      if (KG.TUT && inTut) KG.TUT.draw(ctx, t);
      FX.draw(ctx);
    },
    tapFree(x, y) {
      if (G.slide || LIST[G.area] !== 'marken') return;
      const F = KG.FIELD, st = KG.st;
      /* forreste felt først */
      const all = F.strips.filter((d) => SIM.stripOpen(st, d.id)).map((d) => ({ d, type: 'strip' })).concat(F.plots.map((d) => ({ d, type: 'plot' })));
      all.sort((a, b) => (b.d.gx + b.d.gy + b.d.d) - (a.d.gx + a.d.gy + a.d.d));
      for (const a of all) if (ISO.hit(x, y, a.d.gx, a.d.gy, a.d.w, a.d.d, 0.08)) { if (a.type === 'plot') G.tapPlot(a.d.id); else G.tapStrip(a.d.id); return; }
      const sp = ISO.iso(STALL[0], STALL[1]); if (Math.abs(x - sp[0]) < 150 && y > sp[1] - 260 && y < sp[1] + 40 && (!tut() || KG.TUT.show('sell'))) { KG.sfx.tap(); G.openSell(); return; }
      const f = ISO.iso(G.farmer.gx, G.farmer.gy); if (Math.abs(x - f[0]) < 80 && y > f[1] - 230 && y < f[1] + 20) { G.farmer.wave = 1.4; G.farmer.hop = 1; KG.sfx.tap(); KG.say('Hej! Jeg hedder ' + (st.navn || 'Alma') + '.'); }
    },
    swipe(dir) { G.go(dir); },
    key(k) {
      if (k === 'ArrowLeft') G.go(-1); else if (k === 'ArrowRight') G.go(1);
      else if (k === 'Escape' || k === 'p') KG.open(KG.LAG.pause());
      else if (k >= '1' && k <= '4' && LIST[G.area] === 'marken') G.tapPlot(+k - 1);
      else if (k === 'b') G.tapStrip(0); else if (k === 's') G.openSell(); else if (k === 'm' && !tut()) KG.go('kort');
      else return false;
    }
  });
})();
