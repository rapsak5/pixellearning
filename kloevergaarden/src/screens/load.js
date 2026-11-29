/* ============================================================
   KLØVERGÅRDEN · screens/load.js
   Indlæsning: venter på skriften (Fredoka), baggrundene og de første
   billeder i cachen. Går videre af sig selv, også hvis noget mangler.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui;
  const L = { t: 0, fonts: false, done: false };
  const BGS = ['start_a', 'kort', 'lade', 'jord', 'jord_sne'];
  function warm() {
    /* bed om de billeder, startskærmen og Marken bruger, så de er klar */
    const K = 190 / 64;
    KG.img('icon', { kind: 'play' }, 1); KG.img('item', { kind: 'coin' }, 1.25); KG.img('item', { kind: 'kloeverblad' }, 1.25);
    KG.img('plot', { w: 2, d: 2, soil: 0.5 }, K); KG.spriteSize('otto', { hat: KG.XMAS ? 'nisse' : 'straa' });
    ['kloever', 'korn', 'blomst'].forEach((c) => { for (let s = 0; s < 4; s++) KG.img('crop', { crop: c, stage: 3, sick: false, seed: s }, K); });
  }
  KG.screen('load', {
    enter() {
      L.t = 0;
      const ready = () => { L.fonts = true; };
      try { Promise.all([500, 600, 700].map((w) => document.fonts.load(w + ' 40px Fredoka', 'Kløvergården æøå'))).then(ready, ready); } catch (e) { ready(); }
      BGS.forEach((b) => KG.bg(b));
      warm();
    },
    update(dt) {
      L.t += dt; if (L.done) return;
      const bgs = BGS.every((b) => KG.bgState(b) !== 'load');
      if ((L.fonts && bgs && KG.pending === 0 && L.t > 0.4) || L.t > 6) { L.done = true; KG.go('start'); }
    },
    draw(ctx, t) {
      const g = ctx.createLinearGradient(0, 0, 0, KG.H); g.addColorStop(0, '#5fb548'); g.addColorStop(1, '#3f9a45'); ctx.fillStyle = g; ctx.fillRect(0, 0, KG.W, KG.H);
      if (L.fonts) ui.logo(ctx, KG.W / 2, 430, 170);
      KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, KG.W / 2, 700 + Math.sin(t * 4) * 14, 130, 130);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,246,224,' + (0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - i * 0.9))) + ')'; ctx.beginPath(); ctx.arc(KG.W / 2 + (i - 1) * 56, 840, 14, 0, 7); ctx.fill(); }
    }
  });
})();
