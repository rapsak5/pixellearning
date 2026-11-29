/* ============================================================
   KLØVERGÅRDEN · screens/start.js
   Startskærm A: gården om morgenen, logo, bånd, landmanden der vinker,
   stor afspilknap, bogen, højttaler og spillerens egne m² blomster.
   Har telefonen en gård i forvejen, viser startskærmen et profilkort:
   navn, gård, mønter, kløverblade og m² blomster. "Ny gård" kræver,
   at man holder knappen nede, så gården ikke slettes ved et uheld.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, R = KG.RENDER, ISO = KG.ISO;
  function play() {
    const st = KG.st;
    if (!st.figur) KG.go('design', { from: 'start', first: true });
    else KG.go('gaard', { area: 'marken' });        // øvebanen starter selv, hvis den ikke er klaret
  }
  /* nødbaggrund, når start_a mangler: en lille gård tegnet med kortets ting */
  function fallbackFarm(ctx, t) {
    ISO.setup(1250, 330, 150);
    const items = [], snow = KG.XMAS;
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
        ui.text(ctx, bx + bw / 2, by + bh / 2 + 2 + (down ? 4 : 0), f > 0 ? 'Hold...' : 'Hold for ny gård', 46, { fill: f > 0.5 ? '#fff6e0' : KG.COL.ink, weight: 600 });
        KG.Z(bx - 8, by - 8, bw + 16, bh + 20, () => {}, 'hold_ny');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'nej');
        ctx.globalAlpha = 1;
        if (f >= 1 && !L.done) { L.done = true; KG.close(L); newFarm(); }
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
  /* profilkortet nederst til højre */
  function profileCard(ctx, st) {
    const px = 1190, py = 770, pw = 690, ph = 270;
    ui.panel(ctx, px, py, pw, ph, { dark: true });
    ui.text(ctx, px + 40, py + 58, st.navn || 'Din landmand', 56, { fill: '#ffd34d', stroke: '#5a3418', sw: 8, anchor: 'left', weight: 700 });
    if (st.gaard) { const nw = ui.measure(ctx, st.navn || 'Din landmand', 56, 700); ui.text(ctx, px + 60 + nw, py + 62, 'på ' + st.gaard, 36, { fill: '#fff6e0', anchor: 'left', weight: 500 }); }
    const cols = [['coin', KG.fmt(st.moenter), 'moenter'], ['kloeverblad', KG.fmt(st.blade), 'blade']];
    let cx = px + 40;
    cols.forEach(([k, v]) => { KG.putFit(ctx, 'item', { kind: k }, cx + 30, py + 128, 62, 62); ui.text(ctx, cx + 72, py + 130, v, 48, { fill: '#fff6e0', anchor: 'left', weight: 700 }); cx += 100 + ui.measure(ctx, v, 48, 700) + 30; });
    KG.putFit(ctx, 'item', { kind: 'blomst' }, cx + 30, py + 128, 66, 66);
    ui.text(ctx, cx + 72, py + 130, KG.fmt(st.m2) + ' m²', 48, { fill: '#fff6e0', anchor: 'left', weight: 700 });
    KG.Z(px, py + 84, pw, 90, () => KG.say('Du har ' + st.moenter + ' mønter, ' + st.blade + ' kløverblade og har sået ' + st.m2 + ' kvadratmeter blomster.'), 'm2');
    KG.pillBtn(ctx, px + pw - 250, py + ph - 90, 220, 68, 'Ny gård', () => KG.open(nyGaard()), 'ny_gaard', { gold: false, size: 32, art: { name: 'house', params: {} } });
  }
  KG.nyGaard = nyGaard;
  KG.screen('start', {
    enter() { const st = KG.st; KG.say(st.figur ? 'Velkommen tilbage' + (st.navn ? ', ' + st.navn : '') + '. Tryk på den gule knap for at spille videre.' : 'Kløvergården. Tryk på den gule knap for at spille.'); },
    draw(ctx, t) {
      const st = KG.st;
      if (!R.bg(ctx, 'start_a')) fallbackFarm(ctx, t);
      R.snow(ctx, t);
      ui.logo(ctx, 700, 190, 150);
      ui.ribbon(ctx, 700, 318, 'Økologisk landbrug', 40);
      /* landmanden vinker nederst til venstre (spillerens egen, når den findes) */
      KG.putH(ctx, 'farmer', KG.farmer({ wave: Math.sin(t * 1.3) > -0.3 }), 300, 1470 + Math.sin(t * 2) * 6, 1040);
      const pulse = 1 + Math.sin(t * 3) * 0.03;
      KG.btn(ctx, 800, 900, 108 * pulse, 'play', play, 'spil', { gold: true });
      KG.btn(ctx, 1000, 940, 66, 'book', () => KG.open(KG.LAG.bog()), 'bog');
      KG.soundBtn(ctx, 1832, 84, 56);
      if (st.figur) KG.btn(ctx, 1690, 84, 56, 'star', () => KG.go('design', { from: 'start' }), 'figur');
      /* med en gård i forvejen: profilkortet. Ellers spillerens egne m² blomster (der er ingen fælles tæller endnu) */
      if (st.figur) { profileCard(ctx, st); return; }
      const px = 1240, py = 900, pw = 640, ph = 120;
      ui.panel(ctx, px, py, pw, ph, { dark: true });
      KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, px + 70, py + ph / 2, 110, 110);
      ui.text(ctx, px + 140, py + ph / 2 + 2, KG.fmt(st.m2), 60, { fill: '#ffd34d', stroke: '#5a3418', sw: 8, anchor: 'left', weight: 700 });
      const nw = ui.measure(ctx, KG.fmt(st.m2), 60, 700);
      ui.text(ctx, px + 160 + nw, py + ph / 2 + 6, 'm² blomster har du sået', 34, { fill: '#fff6e0', anchor: 'left', weight: 500 });
      KG.Z(px, py, pw, ph, () => KG.say('Du har sået ' + st.m2 + ' kvadratmeter blomster.'), 'm2');
    },
    key(k) { if (k === 'Enter' || k === ' ') play(); else if (k === 'b') KG.open(KG.LAG.bog()); else return false; }
  });
})();
