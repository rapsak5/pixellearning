/* ============================================================
   KLØVERGÅRDEN · screens/kort.js
   Gårdskortet (startskærm B) er menuen: Marken er åben, Frugthaven og
   Skovkanten er låst med pris i mønter og kløverblade, søen ligger i tåge.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, R = KG.RENDER, ISO = KG.ISO, SIM = KG.SIM;
  const K = { first: false, t0: 0 };
  /* nødbaggrund, når 'kort' mangler */
  function fallbackMap(ctx, t) {
    ISO.setup(1020, 330, 120);
    const items = [], snow = KG.XMAS;
    [[-6, -4], [-2.5, -5.6], [1.5, -6], [5, -5.4], [8.6, -3.6], [10, 0], [-7.5, 0.5], [10.4, 4.4], [-7, 5.6], [6.5, 8.6]].forEach((s, i) => items.push({ n: 'tree', p: { kind: i % 2 ? 'skov' : 'skov2', seed: i, snow, fruit: false, blossom: false }, gx: s[0], gy: s[1] }));
    items.push({ n: 'house', p: { snow, lit: snow }, gx: 0.2, gy: -1.6 }, { n: 'barn', p: { snow, lit: false }, gx: 3.6, gy: -0.6 });
    R.plotItems(items, { gx: -4.2, gy: -0.6, w: 1.5, d: 1.5 }, 0.8, 'korn', 3, false, t, 1);
    R.plotItems(items, { gx: -2.5, gy: -0.6, w: 1.5, d: 1.5 }, 0.8, 'kloever', 3, false, t, 2);
    R.plotItems(items, { gx: -4.2, gy: 1.1, w: 1.5, d: 1.5 }, 0.8, 'blomst', 3, false, t, 3);
    R.plotItems(items, { gx: -2.5, gy: 1.1, w: 1.5, d: 1.5 }, 0.8, 'kaal', 3, false, t, 4);
    for (let i = 0; i < 4; i++) items.push({ n: 'tree', p: { kind: i % 2 ? 'aeble2' : 'aeble', fruit: !snow, seed: i, snow, blossom: false }, gx: 6.6 + (i % 2) * 1.6, gy: -2.4 + Math.floor(i / 2) * 1.6 });
    items.push({ n: 'beehive', p: {}, gx: 9.4, gy: -0.6 }, { n: 'cow', p: {}, gx: 4.6, gy: 4.2 }, { n: 'cow', p: { flip: true }, gx: 5.8, gy: 4.8 }, { n: 'log', p: {}, gx: 4.4, gy: 6.2 }, { n: 'mushroom', p: {}, gx: 5, gy: 6.4 });
    R.scene(ctx, items);
  }
  function fog(ctx, x, y, t) {
    ctx.save();
    for (let i = 0; i < 9; i++) { const a = i * 0.7, rx = 150 + (i % 3) * 40; ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.1 * Math.sin(t * 0.8 + i)) + ')'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 190 + Math.sin(t * 0.4 + i) * 14, y + Math.sin(a) * 60, rx, 62, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  KG.screen('kort', {
    enter(arg) { K.first = !!(arg && arg.first); K.t0 = KG.time; KG.countersReset(); KG.FX.clear(); KG.say(K.first ? 'Gårdskortet. Tryk på Marken for at passe din gård.' : 'Gårdskortet. Hvor vil du hen?'); },
    update(dt) { KG.FX.update(dt); },
    draw(ctx, t) {
      const st = KG.st;
      if (!R.bg(ctx, 'kort')) fallbackMap(ctx, t);
      R.snow(ctx, t);
      KG.AREAS.forEach((a) => {
        const x = a.kort.x, y = a.kort.y, open = !!st.omraader[a.id];
        if (a.taage) {
          fog(ctx, x, y, t);
          ui.lock(ctx, x, y - 40, 62);
          ui.pill(ctx, x - 150, y + 44, 300, 78, { gold: false });
          KG.price(ctx, x, y + 84, a.pris, 40, { plain: true });
          KG.Z(x - 220, y - 120, 440, 260, () => { KG.sfx.laast(); KG.open(KG.LAG.omraade(a)); }, 'omr_' + a.id);
          return;
        }
        const bob = open ? Math.sin(t * 2.4 + a.nr) * 5 : 0;
        ctx.save(); if (!open) ctx.globalAlpha = 0.92;
        ui.sign(ctx, x, y + bob, a.navn, 46, { rope: false });
        ctx.restore();
        if (open) ui.badge(ctx, x, y - 78 + bob, a.nr, 36);
        else {
          ui.lock(ctx, x, y - 84, 44);
          const ok = SIM.afford(st, a.pris);
          ui.pill(ctx, x - 210, y + 58, 420, 76, { gold: ok });
          KG.price(ctx, x, y + 97, a.pris, 38);
        }
        KG.Z(x - 230, y - 140, 460, open ? 220 : 290, () => {
          KG.sfx.tap();
          if (open) KG.go('gaard', { area: a.id }); else KG.open(KG.LAG.omraade(a));
        }, 'omr_' + a.id);
      });
      KG.counters(ctx, 0.016);
      ui.sign(ctx, 960, 78, 'Gårdskortet', 46, { rope: true });
      KG.btn(ctx, KG.ER - 372, 84, 56, 'star', () => KG.go('design', { from: 'kort' }), 'figur');
      KG.btn(ctx, KG.ER - 230, 84, 56, 'book', () => KG.open(KG.LAG.bog()), 'bog');
      KG.soundBtn(ctx, KG.ER - 88, 84, 56);
      KG.btn(ctx, KG.EL + 92, 986, 60, 'home', () => KG.go('start'), 'hjem');
      KG.btn(ctx, KG.ER - 88, 986, 66, 'shop', () => KG.open(KG.LAG.butik()), 'butik', { gold: true });
      if (K.first && !KG.top() && t - K.t0 < 12) ui.hand(ctx, KG.AREA.marken.kort.x + 30, KG.AREA.marken.kort.y + 50, 1, t);
      KG.FX.draw(ctx);
    },
    key(k) { if (k === 'Enter' || k === '1') KG.go('gaard', { area: 'marken' }); else if (k === 'Escape') KG.go('start'); else return false; }
  });
})();
