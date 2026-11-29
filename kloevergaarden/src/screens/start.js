/* ============================================================
   KLØVERGÅRDEN · screens/start.js
   Startskærm A: gården om morgenen, logo, bånd, landmanden der vinker,
   stor afspilknap, bogen, højttaler og spillerens egne m² blomster.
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
  KG.screen('start', {
    enter() { KG.say('Kløvergården. Tryk på den gule knap for at spille.'); },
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
      /* spillerens egne m² blomster. Der er ingen fælles tæller endnu */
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
