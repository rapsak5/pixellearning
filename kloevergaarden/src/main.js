/* ============================================================
   KLØVERGÅRDEN · main.js
   Binder det hele sammen og starter spillet. Testkrogene ligger i
   window.__kg (se tools/test_play.cjs og tools/test_flow.cjs).
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG;
  KG.topDraw = (ctx, t) => { if (KG.scr === 'soe') { if (KG.GUIDE && KG.GUIDE.active()) KG.GUIDE.drawTop(ctx, t); return; } if (KG.scr !== 'gaard') return; if (KG.TUT && KG.TUT.active()) KG.TUT.drawTop(ctx, t); else if (KG.GUIDE && KG.GUIDE.active()) KG.GUIDE.drawTop(ctx, t); else if (KG.RUND && KG.RUND.active()) KG.RUND.draw(ctx, t); else if (KG.G && KG.G.vejTop) KG.G.vejTop(ctx, t); };
  /* V3.01 del H (forslag 21): fanen er synlig igen, eller telefonen er vågnet. Tiden regnes ud fra tidsstempler (KG.now),
     så alt, der voksede imens, er klar. På gården tikker den næste billedramme selv, så beskederne (fx et færdigt hus) kommer med */
  KG.onWake = () => { if (KG.scr !== 'gaard') KG.SIM.tick(KG.st, KG.now()); };
  KG.boot();
  KG.requeue();

  window.__kg = {
    get scr() { return KG.scr; }, get fading() { return KG.fading; }, get st() { return KG.st; }, get xmas() { return KG.XMAS; },
    get layer() { const l = KG.top(); return l ? l.name : ''; }, get portrait() { return KG.portrait; },
    get guide() { const g = KG.GUIDE && KG.GUIDE.nu; return g ? { id: g.id, i: g.i, n: g.steps.length, line: g.steps[g.i].say } : null; }, get guideKoe() { return KG.GUIDE ? KG.GUIDE.kø.slice() : []; },
    get vej() { const v = KG.G && KG.G.vej; return v ? { omr: v.omr || null, fase: v.fase } : null; },
    get rund() { return KG.RUND ? KG.RUND.info() : null; },
    get tut() { return KG.TUT.active() ? { step: KG.TUT.step, sub: KG.TUT.sub, line: KG.TUT.line } : null; },
    get fallbacks() { return KG.fallbacks; }, get said() { return KG.said; }, get lastSay() { return KG.lastSay; },
    get area() { return KG.G.area; }, get sliding() { return !!(KG.G.fly || KG.G.fling || KG.G.holder); },
    get LW() { return KG.LW; }, get LH() { return KG.LH; }, get OX() { return KG.OX; },
    now: () => KG.now(), skip: (ms) => KG.skip(ms), cache: () => KG.cacheInfo(),
    /* midten af en navngiven trykzone eller et mærke på Marken, i logiske koordinater */
    pt(name) { return KG.zonePt(name) || KG.G.marks[name] || null; },
    zones() { return KG.zones().map((z) => z.name).filter(Boolean); },
    target() { return KG.TUT.target(); },
    usesArt: () => ({ art: KG.ART !== KG.PH_ART, ui: KG.UI !== KG.PH_UI, parts: KG.PARTS !== KG.PH_PARTS, cards: KG.CARDS !== KG.PH_CARDS }),
    texts() { const out = []; const walk = (o) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); }; walk(KG.CROPS); walk(KG.AREAS); walk(KG.SHOP); walk(KG.cards()); return out; }
  };
})();
