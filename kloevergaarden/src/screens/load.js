/* ============================================================
   KLØVERGÅRDEN · screens/load.js
   Indlæsning: venter på skriften (Fredoka), baggrundene og de første
   billeder i cachen. Går videre af sig selv, også hvis noget mangler.

   V3.01: indlæsningen ligner starten af forsiden. Den begynder i samme mørkegrønne
   farve som siden før spillet (index.html), forsidens baggrund toner frem, så snart
   den er hentet, og logoet står præcis, hvor det står på forsiden. Kløverbladet
   hopper, hvor afspilknappen kommer. Så skiftes der uden at blænde ned (KG.go med cut),
   og kun knapper, landmand og kort glider ind.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, R = KG.RENDER;
  const L = { t: 0, fonts: false, done: false, bgAt: 0, logoAt: 0 };
  const BGS = ['kort', 'lade', 'jord', 'jord_sne'];
  const TONE = 0.35;                                     // sekunder, baggrunden toner frem
  function warm() {
    /* bed om de billeder, startskærmen og Marken bruger, så de er klar */
    const K = 190 / 64;
    KG.img('icon', { kind: 'play' }, 1); KG.img('item', { kind: 'coin' }, 1.25); KG.img('item', { kind: 'kloeverblad' }, 1.25);
    KG.img('plot', { w: 2, d: 2, soil: 0.5 }, K); KG.spriteSize('otto', { hat: KG.XMAS ? 'nisse' : 'straa' });
    ['kloever', 'korn', 'blomst'].forEach((c) => { for (let s = 0; s < 4; s++) KG.img('crop', { crop: c, stage: 3, sick: false, seed: s }, K); });
  }
  const START = () => KG.START || null;
  KG.screen('load', {
    enter() {
      L.t = 0; L.bgAt = 0; L.logoAt = 0;
      const ready = () => { L.fonts = true; };
      try { Promise.all([500, 600, 700].map((w) => document.fonts.load(w + ' 40px Fredoka', 'Kløvergården æøå'))).then(ready, ready); } catch (e) { ready(); }
      BGS.forEach((b) => KG.bg(b));
      if (START()) START().bgList().forEach((b) => R.bgLoad(b.id)); else KG.bg('start_a');
      warm();
    },
    update(dt) {
      L.t += dt; if (L.done) return;
      const S = START(), startOk = S ? S.bgReady() : KG.bgState('start_a') !== 'load';
      const bgs = startOk && BGS.every((b) => KG.bgState(b) !== 'load');
      const shown = !!(S && S.pickBg() && L.bgAt);
      /* baggrunden skal være helt fremme, før der skiftes uden at blænde ned */
      const toned = shown && L.t - L.bgAt >= TONE && L.logoAt;
      if ((L.fonts && bgs && KG.pending === 0 && L.t > 0.4 && (!shown || toned)) || L.t > 6) {
        L.done = true;
        if (toned) KG.go('start', undefined, { cut: true }); else KG.go('start');
      }
    },
    draw(ctx, t) {
      const H = KG.H, S = START(), Lo = S ? S.layout(ctx) : null;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f4f26'); g.addColorStop(1, '#2b6a33');
      ctx.fillStyle = g; ctx.fillRect(KG.EL, 0, KG.LW, H);
      /* forsidens baggrund toner frem, når den er hentet */
      if (S && S.pickBg()) {
        if (!L.bgAt) L.bgAt = L.t;
        const a = KG.ease((L.t - L.bgAt) / TONE);
        ctx.save(); ctx.globalAlpha = a; S.drawBg(ctx, t); ctx.restore();
      }
      if (L.fonts) {
        if (!L.logoAt) L.logoAt = L.t;
        ctx.save(); ctx.globalAlpha = KG.ease((L.t - L.logoAt) / 0.2);
        if (Lo) S.drawLogo(ctx, Lo); else ui.logo(ctx, KG.W / 2, 430, 170);
        ctx.restore();
      }
      /* kløverbladet hopper, hvor afspilknappen kommer */
      const px = Lo ? Lo.play.x : KG.W / 2, py = Lo ? Lo.play.y : 700;
      KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, px, py + Math.sin(t * 4) * 14, 130, 130);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,246,224,' + (0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - i * 0.9))) + ')'; ctx.beginPath(); ctx.arc(px + (i - 1) * 56, py + 130, 14, 0, 7); ctx.fill(); }
    }
  });
})();
