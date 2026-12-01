/* ============================================================
   KLØVERGÅRDEN · screens/gaard.js
   Gården set tæt på i bredformat (hele telefonens bredde).
   Tre områder, swipe til siden flytter ét ad gangen:
     Marken      16 marker (fire fra start, resten købes) og tre blomsterstriber
     Frugthaven  otte pladser til æbletræer og et bistade
     Skovkanten  hønsegård, kofold, dødt ved og insekthotel
   Skærmen spørger sim/ om alt og tegner svaret.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, ISO = KG.ISO, R = KG.RENDER, FX = KG.FX, SIM = KG.SIM;
  const LIST = ['marken', 'frugthaven', 'skovkanten'];
  const CY = 592;
  /* flisens bredde følger skærmen, så Marken fylder bredden uden at gå ind under knapperne */
  const twBase = () => KG.clamp((KG.LW - 520) / 9.525, 140, 176);
  const TWMUL = { marken: 1, frugthaven: 1.0, skovkanten: 1.22 }, CYA = { marken: 0, frugthaven: 60, skovkanten: 0 };
  const G = KG.G = { area: 0, slide: null, farmer: { gx: -1.2, gy: 6.2, tx: -1.2, ty: 6.2, hop: 0, flip: false, wave: 0 }, soil: [], dirty: 0, marks: {}, said: {}, opgSet: -1 };
  KG.mark = (name, x, y) => { G.marks[name] = [x, y]; };
  KG.durLabel = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' sek' : s < 3600 ? Math.round(s / 60) + ' min' : Math.round(s / 360) / 10 + ' t'; };
  const tut = () => KG.TUT && KG.TUT.active();
  const allow = (kind, id) => !tut() || KG.TUT.allow(kind, id);
  const areaId = () => LIST[G.area];

  /* knapperne i kanten følger skærmens bredde */
  const POS = {
    get sell() { return [KG.LW - 400, 978]; }, get shop() { return [KG.LW - 244, 978]; }, get map() { return [KG.LW - 88, 978]; },
    get sound() { return [KG.LW - 230, 84]; }, get pause() { return [KG.LW - 88, 84]; }, gave: [96, 978]
  };
  G.POS = POS;

  /* hvert område har sin egen midte, så det står midt på skærmen */
  const MIDT = { marken: () => KG.FIELD.midt, frugthaven: () => KG.ORCHARD.midt, skovkanten: () => KG.WOODS.midt };
  /* kameraet: zoom z og midten (cx, cy) af det, man ser, målt i skærmens koordinater ved zoom 1.
     Hvert område husker sit eget. I øvebanen står kameraet altid på zoom 1 */
  const ZMIN = 1, ZMAX = 2.4;
  const CAM = G.cam = { marken: { z: 1, cx: null, cy: null, tz: null }, frugthaven: { z: 1, cx: null, cy: null, tz: null }, skovkanten: { z: 1, cx: null, cy: null, tz: null } };
  const TUTCAM = { z: 1, get cx() { return KG.LW / 2; }, get cy() { return KG.H / 2; } };
  function clampCam(c) { const hw = KG.LW / (2 * c.z), hh = KG.H / (2 * c.z); c.cx = KG.clamp(c.cx, hw, KG.LW - hw); c.cy = KG.clamp(c.cy, hh, KG.H - hh); }
  const OVCAM = { z: 1, get cx() { return KG.LW / 2; }, get cy() { return KG.H / 2; } };
  function cam(id) {
    if (tut()) return TUTCAM;
    if (G.ovDraw) return OVCAM;
    const c = CAM[id]; if (c.cx == null) { c.cx = KG.LW / 2; c.cy = KG.H / 2; }
    clampCam(c); return c;
  }
  G.camOf = cam;
  /* zoom om et skærmpunkt (sx, sy), så det, der står under fingeren, bliver stående */
  G.zoomAt = (sx, sy, f, id) => {
    const c = cam(id || areaId()); if (c === TUTCAM) return;
    const wx = (sx - KG.LW / 2) / c.z + c.cx, wy = (sy - KG.H / 2) / c.z + c.cy;
    c.z = KG.clamp(c.z * f, ZMIN, ZMAX);
    c.cx = wx - (sx - KG.LW / 2) / c.z; c.cy = wy - (sy - KG.H / 2) / c.z; clampCam(c);
  };
  G.zoomTo = (z) => { const c = cam(areaId()); if (c === TUTCAM) return; c.tz = KG.clamp(z, ZMIN, ZMAX); };
  /* fra skærmen ved zoom 1 til skærmen nu */
  const W2S = (id, x, y) => { const c = cam(id); return [(x - c.cx) * c.z + KG.LW / 2, (y - c.cy) * c.z + KG.H / 2]; };
  function setIso(id) {
    const m = MIDT[id](), TW = twBase() * TWMUL[id], c = cam(id), ox = KG.LW / 2 - (m[0] - m[1]) * TW / 2, oy = CY + CYA[id] - (m[0] + m[1]) * TW / 4;
    G.isoArea = id;
    ISO.setup((ox - c.cx) * c.z + KG.LW / 2, (oy - c.cy) * c.z + KG.H / 2, TW * c.z);
  }
  G.setIso = setIso;
  const center = (d) => ISO.iso(d.gx + d.w / 2, d.gy + d.d / 2);
  G.plotPt = (id) => { setIso('marken'); return center(KG.FIELD.plots[id]); };
  G.stripPt = (id) => { setIso('marken'); return center(KG.FIELD.strips[id]); };
  function walkTo(gx, gy) { const f = G.farmer; f.tx = gx; f.ty = gy; }
  const walkPlot = (d) => walkTo(d.gx - 0.45, d.gy + d.d + 0.1);

  /* små overlays over markerne. Skaleret ned, så seksten marker ikke drukner i skilte */
  function small(ctx, x, y, s, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); }

  /* ---------- Ottos tip: forklarer noget første gang, man møder det (afløser den lange øvebane) ---------- */
  const TIP = {
    gave: 'I gaven nederst til venstre ligger regnskyer og en kartoffelkasse. Brug dem, når du vil.',
    niveau: 'Alt, du gør på gården, giver erfaring. Den blå bjælke øverst viser, hvornår du får nye ting.',
    traet: 'Samme afgrøde to gange gør jorden træt. Se ormemåleren. Så kløver, så bliver jorden glad igen.',
    stribe: 'Så blomster i striben. De lokker bier og mariehøns til og giver kløverblade.',
    lus: 'Bladlus! Tryk på marken, så kommer mariehønsene fra blomsterne og spiser dem. Det giver ekstra høst.',
    kloever: 'Se den lille kløver i græsset. Tryk på den, hvis du vil have et spørgsmål.',
    frugthaven: 'Her planter du æbletræer og bærbuske. To æblesorter giver flere æbler.',
    skovkanten: 'Her bor høns og køer. Giv dem mad, så giver de æg og mælk.',
    hele: 'Knib fingrene sammen, eller tryk på minus, så ser du hele gården på én gang.'
  };
  G.tips = []; G.tipNu = null;
  KG.tip = (id) => {
    const st = KG.st; if (tut() || !TIP[id] || st.sete['tip_' + id] || (G.tipNu && G.tipNu.id === id) || G.tips.some((x) => x.id === id)) return;
    G.tips.push({ id, text: TIP[id] });
  };
  function drawTip(ctx, t) {
    const T = G.tipNu; if (!T) return;
    const a = Math.min(1, T.t * 4, (T.dur - T.t) * 3), lines = KG.wrap(ctx, T.text, 38, 640), bw = 720, bh = 50 + lines.length * 48, bx = 520, by = 1040 - bh - 70;
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, 420, 1000 + Math.sin(t * 2.4) * 5, 220, { rot: Math.sin(t * 1.7) * 0.03 });
    ui.bubble(ctx, bx, by, bw, bh, lines, { tail: [490, by + bh - 50], size: 38 });
    ctx.restore();
    KG.Z(bx, by, bw, bh, () => { KG.sfx.tap(); T.t = Math.max(T.t, T.dur - 0.35); }, 'tip_luk');
  }

  /* salg direkte: varen hopper op, og mønterne flyver til tælleren */
  G.sale = (vare, n, moenter, x, y, gold) => {
    FX.fly(vare, x, y, Math.min(4, n), 0, [x, y - 120]);
    FX.text(x, y - 50, '+' + n, { icon: vare, fill: gold ? '#ffe27a' : '#fff', size: 44 });
    if (moenter > 0) { FX.fly('coin', x, y - 20, Math.min(8, Math.max(2, Math.ceil(moenter / 25))), moenter); FX.text(x + 90, y - 50, '+' + KG.fmt(moenter), { icon: 'coin', fill: '#ffe27a', size: 44 }); }
    if (!tut() && !KG.st.sete.foerste_salg) KG.trigger('foerste_salg');
  };

  /* ---------- handlinger: Marken ---------- */
  G.harvest = (id) => {
    setIso('marken');
    const st = KG.st, d = KG.FIELD.plots[id], r = SIM.harvest(st, id, KG.now()); if (!r.ok) return r;
    const c = center(d); KG.sfx.hoest(); G.farmer.hop = 1; walkPlot(d);
    G.sale(r.vare, r.n, r.moenter, c[0], c[1] - 50, r.bonus);
    G.nySort(r, c);
    const note = (s, say) => { FX.text(c[0], c[1] - 160, s, { size: 36, fill: '#ffd0a0', dur: 2 }); if (!tut() && say) KG.say(say); };
    if (r.bonus) { FX.text(c[0], c[1] - 160, 'Ekstra fra kløveren', { size: 36, fill: '#b9f2a0', dur: 2 }); if (!tut()) KG.say('Kløveren gav ekstra høst.'); }
    else if (r.traet) note('Træt jord. Halv høst', 'Jorden var træt. Du fik kun det halve.');
    else if (r.sick) note('Bladlus. Halv høst', 'Bladlusene spiste med. Du fik kun det halve.');
    else if (r.mh) { FX.text(c[0], c[1] - 160, 'Ekstra fra mariehønsene', { size: 36, fill: '#b9f2a0', dur: 2 }); if (!tut()) KG.say('Mariehønsene gav ekstra høst.'); }
    else if (r.uBier) note('Ingen bier. Halv høst', 'Jordbærrene fik ikke besøg af bier. Du fik kun det halve.');
    if (r.kompost) FX.text(c[0], c[1] - 210, 'Ny kompost', { size: 34, fill: '#e9d2a8', dur: 2 });
    if (!tut() && r.crop === 'kloever') KG.trigger('foerste_kloever');
    if (!tut() && r.crop === 'jordbaer') KG.trigger('jordbaer');
    KG.save(); if (tut()) KG.TUT.on('harvest', r);
    return r;
  };
  /* første høst af en ny sort: kløverblade og en lille fest */
  G.nySort = (r, c) => {
    if (!r.nySort) return;
    const so = KG.SORT[r.sort] || KG.TREES[r.sort] || KG.BUSKE[r.sort], navn = so ? (so.kort || so.navn) : '';
    FX.fly('kloeverblad', c[0], c[1] - 60, r.nySort, r.nySort); FX.text(c[0], c[1] - 260, 'Ny sort: ' + navn, { size: 40, fill: '#b9f2a0', dur: 2.6 });
    KG.sfx.blad(); KG.say('Ny sort afprøvet! Du får kløverblade.');
  };
  G.sow = (id, crop) => {
    setIso('marken');
    const st = KG.st, d = KG.FIELD.plots[id], r = SIM.sow(st, id, crop, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = center(d); KG.sfx.saa(); walkPlot(d); G.farmer.hop = 1; FX.pop(c[0], c[1], '#fff6e0');
    if (r.same) { FX.text(c[0], c[1] - 140, 'Samme igen. Jorden bliver træt', { size: 36, fill: '#ffd0a0', dur: 2.4 }); if (!tut()) KG.say('Det samme igen. Jorden bliver træt.'); }
    else if (r.bonus) FX.text(c[0], c[1] - 140, 'Kløveren hjælper', { size: 36, fill: '#b9f2a0', dur: 2 });
    if (r.traet && !tut()) { KG.trigger('traet_jord'); KG.tip('traet'); }
    if (!tut() && crop === 'kaal') KG.trigger('kaal');
    KG.save(); if (tut()) KG.TUT.on('sow', { plot: id, crop, r });
    return r;
  };
  G.sowStrip = (id) => {
    setIso('marken');
    const st = KG.st, d = KG.FIELD.strips[id], r = SIM.sowStrip(st, id, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = center(d); KG.sfx.saa(); walkTo(d.gx - 0.6, d.gy + 0.5); G.farmer.hop = 1; FX.pop(c[0], c[1], '#ffe27a');
    FX.text(c[0], c[1] - 100, '+' + r.m2 + ' m² blomster', { size: 40, fill: '#ffe27a', dur: 2 });
    if (!tut()) KG.trigger('foerste_blomsterstribe');
    KG.save(); if (tut()) KG.TUT.on('sowStrip', { strip: id });
    return r;
  };
  G.claim = (id) => {
    setIso('marken');
    const st = KG.st, r = SIM.claimStrip(st, id, KG.now()); if (!r.ok) return r;
    const c = center(KG.FIELD.strips[id]); KG.sfx.blad(); G.farmer.hop = 1;
    FX.fly('kloeverblad', c[0], c[1] - 100, r.n, r.n); FX.text(c[0], c[1] - 160, '+' + r.n, { icon: 'kloeverblad', fill: '#b9f2a0' });
    KG.save(); if (tut()) KG.TUT.on('claim', r);
    return r;
  };
  G.cure = (id) => {
    setIso('marken');
    const r = SIM.cure(KG.st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); return r; }
    const c = center(KG.FIELD.plots[id]); KG.sfx.rigtigt(); FX.pop(c[0], c[1] - 40, '#ff8a8a'); FX.text(c[0], c[1] - 130, 'Mariehønsene spiser bladlusene', { size: 36, fill: '#ffd0d0', dur: 2.2 });
    KG.say('Mariehønsene spiser bladlusene.'); KG.save(); return r;
  };
  G.compost = (id) => {
    setIso('marken');
    const r = SIM.compost(KG.st, id); if (!r.ok) { KG.sfx.laast(); return r; }
    const c = center(KG.FIELD.plots[id]); KG.sfx.saa(); FX.text(c[0], c[1] - 130, 'Kompost. Jorden får det bedre', { size: 36, fill: '#e9d2a8', dur: 2 }); KG.save(); return r;
  };
  /* ---------- træk for at så og høste (v0.7, som i Hay Day og Township) ----------
     Pres på en moden mark og træk: seglen høster alle modne marker, fingeren passerer.
     Træk et frø ud af så-menuen: det sår alle tomme marker, fingeren passerer. */
  G.plotAt = (x, y) => {
    if (areaId() !== 'marken' || G.slide) return -1;
    setIso('marken');
    const F = KG.FIELD, ps = F.plots.slice().sort((a, b) => (b.gx + b.gy + b.d) - (a.gx + a.gy + a.d));
    for (const d of ps) if (ISO.hit(x, y, d.gx, d.gy, d.w, d.d, 0.06)) return d.id;
    return -1;
  };
  G.drag = null;
  G.dragStart = (mode, o) => { G.drag = Object.assign({ mode, n: 0, x: 0, y: 0, sagt: false }, o || {}); };
  G.dragMove = (x, y) => {
    const d = G.drag; if (!d) return;
    d.x = x; d.y = y; d.moved = true;
    const id = G.plotAt(x, y); if (id < 0) return;
    const st = KG.st, p = st.plots[id]; if (!p.open) return;
    if (d.mode === 'hoest') { if (p.crop && KG.now() >= p.readyAt) { const r = G.harvest(id); if (r && r.ok) d.n++; } }
    else if (d.mode === 'saa' && !p.crop) {
      if (d.sort) st.valg[d.crop] = d.sort;
      const r = SIM.canSow(st, id, d.crop);
      if (r.ok) { if (G.sow(id, d.crop).ok) d.n++; }
      else if (r.why === 'raad' && !d.sagt) { d.sagt = true; KG.say('Du har ikke mønter nok til flere.'); }
    }
  };
  G.dragEnd = () => { const d = G.drag; G.drag = null; if (d && d.n) KG.save(); };
  function drawDrag(ctx, t) {
    const d = G.drag; if (!d || !d.moved) return;
    ctx.save(); ctx.translate(d.x + 40, d.y - 70); ctx.rotate(Math.sin(t * 10) * 0.12);
    if (d.mode === 'hoest') KG.putFit(ctx, 'icon', { kind: 'harvest' }, 0, 0, 120, 120);
    else KG.putFit(ctx, 'item', { kind: d.crop }, 0, 0, 110, 110);
    ctx.restore();
  }

  G.tapPlot = (id) => {
    const st = KG.st, p = st.plots[id];
    if (!p.open) { if (tut()) { KG.sfx.laast(); return; } KG.sfx.tap(); KG.open(KG.LAG.koebMark('plot', id)); return; }
    if (!allow('plot', id)) { KG.sfx.laast(); return; }
    const v = SIM.plotView(st, p, KG.now());
    if (!v.crop) { KG.sfx.tap(); KG.open(KG.LAG.saa({ type: 'plot', id })); if (tut()) KG.TUT.on('menu'); }
    else if (v.ready) G.harvest(id);
    else if (tut()) { const c = G.plotPt(id); FX.text(c[0], c[1] - 140, SIM.clock(v.left), { size: 40, dur: 0.9 }); }
    else { KG.sfx.tap(); KG.open(KG.LAG.mark(id)); }
  };
  G.tapStrip = (id) => {
    const st = KG.st, s = st.strips[id];
    if (!s.open) { if (tut()) { KG.sfx.laast(); return; } KG.sfx.tap(); KG.open(KG.LAG.koebMark('strip', id)); return; }
    if (!allow('strip', id)) { KG.sfx.laast(); return; }
    const v = SIM.stripView(st, s, KG.now()), c = G.stripPt(id);
    if (!v.on) { KG.sfx.tap(); KG.open(KG.LAG.saa({ type: 'strip', id })); if (tut()) KG.TUT.on('menu'); }
    else if (v.blade > 0) G.claim(id);
    else if (!v.bloom) FX.text(c[0], c[1] - 100, SIM.clock(v.left), { size: 40, dur: 0.9 });
    else { KG.sfx.tap(); FX.text(c[0], c[1] - 100, 'Bierne arbejder', { size: 36, dur: 1.2, fill: '#ffe27a' }); }
  };
  /* høst alt, der er klar (knap, når mere end én mark er klar) */

  /* ---------- handlinger: Frugthaven ---------- */
  const treePt = (i) => { setIso('frugthaven'); const s = KG.ORCHARD.slots[i]; return ISO.iso(s.gx, s.gy); };
  G.treePt = treePt;
  G.plant = (slot, sort) => {
    const st = KG.st, r = SIM.plant(st, slot, sort, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = treePt(slot); KG.sfx.saa(); FX.pop(c[0], c[1] - 40, '#b9f2a0'); G.farmer.hop = 1;
    const s = KG.ORCHARD.slots[slot]; walkTo(s.gx - 0.8, s.gy + 0.6);
    if (!tut()) { KG.say(r.sorter >= 2 ? 'Nu har du to sorter. Så får du flere æbler.' : 'Æbletræet er plantet. Det skal vokse.'); KG.trigger('aabn_frugthaven'); }
    KG.save(); if (tut()) KG.TUT.on('plant', r);
    return r;
  };
  G.pick = (slot) => {
    const st = KG.st, r = SIM.pick(st, slot, KG.now()); if (!r.ok) return r;
    const c = treePt(slot); KG.sfx.hoest(); G.farmer.hop = 1;
    G.sale('aeble', r.n, r.moenter, c[0], c[1] - 140, r.pol >= 1);
    if (!tut()) G.nySort(Object.assign({ sort: st.trees[slot].sort }, r), [c[0], c[1] - 100]);
    if (!tut() && r.pol < KG.REGLER.toSorter) { FX.text(c[0], c[1] - 250, 'Træet mangler en anden sort', { size: 34, fill: '#ffd0a0', dur: 2.2 }); if (!G.said.pol) { G.said.pol = 1; KG.say('Æbletræet vil have en anden sort i nærheden. Så får du flere æbler.'); } }
    KG.save(); if (tut()) KG.TUT.on('pick', r);
    return r;
  };
  G.tapTree = (slot) => {
    if (!allow('tree', slot)) { KG.sfx.laast(); return; }
    const st = KG.st, t = st.trees[slot], v = SIM.treeView(st, t, KG.now());
    if (!t.sort) { KG.sfx.tap(); KG.open(KG.LAG.trae(slot)); if (tut()) KG.TUT.on('menu'); }
    else if (v.ready) G.pick(slot);
    else { KG.sfx.tap(); KG.open(KG.LAG.traeInfo(slot)); }
  };

  /* bærbuske */
  const buskPt = (i) => { setIso('frugthaven'); const s = KG.ORCHARD.buske[i]; return ISO.iso(s.gx, s.gy); };
  G.buskPt = buskPt;
  G.plantBusk = (slot, kind) => {
    const st = KG.st, r = SIM.plantBusk(st, slot, kind, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = buskPt(slot); KG.sfx.saa(); FX.pop(c[0], c[1] - 30, '#b9f2a0'); G.farmer.hop = 1;
    KG.say(KG.BUSKE[kind].navn + ' er plantet.'); KG.save(); return r;
  };
  G.pickBusk = (slot) => {
    const st = KG.st, sort = st.buske[slot].sort, r = SIM.pickBusk(st, slot, KG.now()); if (!r.ok) return r;
    const c = buskPt(slot); KG.sfx.hoest(); G.farmer.hop = 1;
    G.sale(r.vare, r.n, r.moenter, c[0], c[1] - 80, r.bier);
    if (!r.bier && !G.said.buskbi) { G.said.buskbi = 1; KG.say('Et bistade giver flere bær.'); }
    G.nySort(Object.assign({ sort }, r), [c[0], c[1] - 60]);
    KG.save(); return r;
  };
  G.tapBusk = (slot) => {
    if (tut()) { KG.sfx.laast(); return; }
    const st = KG.st, t = st.buske[slot], v = SIM.buskView(st, t, KG.now());
    if (!t.sort) { KG.sfx.tap(); KG.open(KG.LAG.busk(slot)); }
    else if (v.ready) G.pickBusk(slot);
    else { KG.sfx.tap(); KG.open(KG.LAG.buskInfo(slot)); }
  };

  /* ---------- handlinger: Skovkanten ---------- */
  const flokPt = (id) => { setIso('skovkanten'); const w = KG.WOODS[id]; return ISO.iso(w.gx + w.w / 2, w.gy + w.d / 2); };
  G.flokPt = flokPt;
  G.collect = (id) => {
    const st = KG.st, r = SIM.collect(st, id, KG.now()); if (!r.ok) return r;
    const c = flokPt(id); KG.sfx.hoest(); G.farmer.hop = 1;
    G.sale(r.vare, r.n, r.moenter, c[0], c[1] - 80, false);
    if (r.goedning) { FX.text(c[0], c[1] - 190, '+' + r.goedning + ' gødning til jorden', { size: 34, fill: '#e9d2a8', dur: 2.2 }); if (!G.said.goed) { G.said.goed = 1; KG.say('Køerne gav gødning. Den løfter en træt mark.'); } }
    KG.save(); return r;
  };
  G.feed = (id, buy) => {
    const st = KG.st, r = SIM.feed(st, id, KG.now(), buy);
    if (!r.ok) { KG.sfx.laast(); return r; }
    const c = flokPt(id); KG.sfx.saa(); FX.pop(c[0], c[1] - 40, '#ffe27a');
    FX.text(c[0], c[1] - 120, 'Mums', { size: 40, fill: '#fff', dur: 1.4 }); KG.save(); return r;
  };
  G.tapFlok = (id) => {
    const st = KG.st, v = SIM.flokView(st, id, KG.now());
    if (v.state === 'klar') G.collect(id);
    else if (v.state === 'sulten' && v.kan) G.feed(id);
    else { KG.sfx.tap(); KG.open(KG.LAG.dyr(id)); }
  };
  G.claimVed = (key) => {
    const st = KG.st, r = SIM.claimVed(st, key, KG.now()); if (!r.ok) return r;
    setIso('skovkanten'); const p = key === 'log' ? KG.WOODS.ved : KG.WOODS.hotel, c = ISO.iso(p[0], p[1]);
    KG.sfx.blad(); FX.fly('kloeverblad', c[0], c[1] - 80, r.n, r.n); FX.text(c[0], c[1] - 140, '+' + r.n, { icon: 'kloeverblad', fill: '#b9f2a0' });
    KG.trigger('doedt_ved'); KG.save(); return r;
  };

  /* ---------- powerups og opgaver ---------- */
  G.usePower = (id) => {
    const st = KG.st, r = SIM.usePower(st, id, areaId(), KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'intet') KG.say('Der vokser ikke noget her lige nu.'); return r; }
    const cx = KG.LW / 2;
    if (id === 'regnsky') { G.rain = 1.6; KG.sfx.blad(); KG.say('Regnskyen. Alt, der vokser her, bliver klar med det samme.'); }
    else if (id === 'kasse') { KG.sfx.koeb(); G.sale('kartoffel', r.n, r.moenter, cx, 520, true); KG.say('En kasse med ti kartofler. De bliver solgt med det samme.'); }
    else if (id === 'bog') {
      const c = KG.cards().find((x) => KG.cardOK(x) && !(x.id in st.kort) && KG.cardQueue.indexOf(x.id) < 0);
      if (c) { KG.save(); KG.open(KG.LAG.kort(c)); return r; } else { st.blade += 2; FX.fly('kloeverblad', cx, 520, 2, 2); KG.say('Du har alle kortene. Her er to kløverblade.'); }
    }
    KG.save(); if (tut()) KG.TUT.on('power', { id }); return r;
  };
  G.opgHent = () => {
    const st = KG.st, r = SIM.opgHent(st); if (!r.ok) { KG.sfx.laast(); return r; }
    const g = r.gave, x = 330, y = 246;
    KG.sfx.rigtigt();
    if (g.moenter) FX.fly('coin', x, y, Math.min(8, Math.max(3, Math.ceil(g.moenter / 40))), g.moenter);
    if (g.blade) FX.fly('kloeverblad', x, y, Math.min(6, g.blade), g.blade);
    if (g.power) for (const k in g.power) FX.fly(k, x, y, g.power[k], 0, POS.gave);
    let say = 'Godt klaret!';
    if (g.afgroede) { say += ' Nu kan du så ' + KG.CROPS[g.afgroede].navn.toLowerCase() + '.'; FX.text(KG.LW / 2, 420, KG.CROPS[g.afgroede].navn + ' er låst op', { icon: g.afgroede, size: 54, dur: 2.6, fill: '#ffe27a' }); }
    KG.say(say); G.opgSay = KG.time + 2.6; KG.save();
    return r;
  };

  G.go = (dir) => {
    if (G.slide || KG.top() || (tut() && !KG.TUT.allow('go', dir))) return;
    const to = G.area + dir; if (to < 0 || to >= LIST.length) { G.bump = dir * 0.25; KG.sfx.laast(); return; }
    G.slide = { from: G.area, to, t: 0, dir }; KG.sfx.tap(); KG.say(KG.AREA[LIST[to]].navn);
  };

  /* ---------- pynt rundt om: træer og buske ude i siderne, så bredformatet er fyldt ---------- */
  function sideTrees(items, seed, snow) {
    const rnd = KG.rng(seed), half = KG.LW / 2;
    const spots = [[-1.02, 250], [-0.9, 470], [-1.0, 720], [-0.86, 980], [-0.74, 170], [-0.66, 1010], [1.0, 260], [0.88, 160], [0.95, 520], [1.02, 800], [0.8, 1000], [0.68, 140]];
    spots.forEach((s, i) => {
      const w = W2S(G.isoArea, KG.LW / 2 + s[0] * half, s[1] + 40), g = ISO.inv(w[0], w[1]);
      items.push(i % 4 === 3 ? { n: 'pine', p: { seed: i + seed, snow }, gx: g[0], gy: g[1] } : { n: 'tree', p: { kind: i % 2 ? 'skov' : 'skov2', seed: i + Math.floor(rnd() * 3), snow, fruit: false, blossom: false }, gx: g[0], gy: g[1] });
    });
  }

  /* ---------- Marken ---------- */
  function lockedOutline(ctx, d) {
    const a = ISO.iso(d.gx, d.gy), b = ISO.iso(d.gx + d.w, d.gy), c = ISO.iso(d.gx + d.w, d.gy + d.d), e = ISO.iso(d.gx, d.gy + d.d);
    ctx.save(); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(e[0], e[1]); ctx.closePath();
    ctx.fillStyle = 'rgba(255,250,220,.16)'; ctx.fill();
    ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,250,225,.75)'; ctx.stroke(); ctx.restore();
  }
  /* pynt, man har købt, står på sin faste plads. Juletræet kun i december */
  function pyntItems(items, omr, snow) {
    const st = KG.st;
    for (const it of KG.PYNT) if (it.omraade === omr && SIM.has(st, it.id) && (!it.jul || KG.XMAS)) items.push({ n: it.art.name, p: Object.assign({}, it.art.params, { snow }), gx: it.sted[0], gy: it.sted[1], k: it.id === 'juletrae' ? 1.1 : 1 });
  }
  function drawMarken(ctx, t, live) {
    setIso('marken');
    const st = KG.st, now = KG.now(), F = KG.FIELD, items = [], snow = KG.XMAS;
    sideTrees(items, 11, snow);
    for (let i = 0; i < 11; i++) items.push({ n: 'bush', p: { seed: i, snow }, gx: -0.8 + i * 0.86, gy: -2.4 + (i % 2) * 0.12 });
    F.plots.forEach((d) => {
      const p = st.plots[d.id];
      if (!p.open) { lockedOutline(ctx, d); return; }
      const v = SIM.plotView(st, p, now);
      if (G.soil[d.id] == null) G.soil[d.id] = p.soil;
      R.plotItems(items, d, G.soil[d.id], v.crop, v.stage, v.sick, t, d.id);
      if ((v.crop === 'kloever' || v.crop === 'jordbaer') && v.stage === 3 && d.id % 3 === 0) R.flyers(items, 'bee', 1, d.gx + 0.9, d.gy + 0.9, 0.7, t, d.id * 3);
    });
    F.strips.forEach((d) => {
      const s = st.strips[d.id];
      if (!s.open) { lockedOutline(ctx, d); return; }
      const v = SIM.stripView(st, s, now);
      R.plotItems(items, d, 0.8, v.on ? 'blomst' : null, v.stage, false, t, d.id + 7);
      if (v.bloom) { R.flyers(items, 'bee', SIM.has(st, 'bistade') ? 3 : 2, d.gx + d.w / 2, d.gy + d.d / 2, 2.2, t, d.id * 5 + 1); R.flyers(items, 'butterfly', 2, d.gx + d.w / 2, d.gy + d.d / 2, 2.6, t * 0.7, d.id * 9 + 2); }
    });
    items.push({ n: 'haybale', p: {}, gx: 10.4, gy: 5.4 }, { n: 'haybale', p: {}, gx: 10.9, gy: 5.7 });
    if (SIM.has(st, 'kompost')) items.push({ n: 'compost', p: {}, gx: 10.6, gy: 7.6 });
    if (SIM.has(st, 'bistade')) { items.push({ n: 'beehive', p: {}, gx: -1.4, gy: 9.4 }); R.flyers(items, 'bee', 2, -1.2, 9.6, 0.5, t * 1.2, 31); }
    if (snow) items.push({ n: 'snowman', p: {}, gx: 10.6, gy: -0.6 });
    pyntItems(items, 'marken', snow);
    farmerItem(items, t);
    R.scene(ctx, items);
    if (!live) return;

    /* plus på de marker, der kan købes (tegnes først, så de ikke dækker urene) */
    const bob = Math.sin(t * 3.2) * 5;
    let nextId = -1;
    F.plots.forEach((d) => { if (!st.plots[d.id].open && nextId < 0) nextId = d.id; });
    if (!tut()) F.plots.forEach((d) => {
      if (st.plots[d.id].open) return;
      const c = center(d), next = d.id === nextId;
      ctx.save(); ctx.globalAlpha = next ? 1 : 0.6; KG.btn(ctx, c[0], c[1], next ? 40 : 30, 'plus', () => G.tapPlot(d.id), 'koebmark' + d.id, { gold: next, pad: 30 }); ctx.restore();
      if (next) {
        const pr = SIM.plotPrice(st), nv = SIM.plotNiveau(st);
        if (nv) { ui.pill(ctx, c[0] - 105, c[1] + 46, 210, 58, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] - 60, c[1] + 75, 44, 44); ui.text(ctx, c[0] + 16, c[1] + 77, 'Niv. ' + nv, 30, { fill: KG.COL.ink, weight: 700 }); }
        else if (pr) { const w = pr.blade ? 300 : 210; ui.pill(ctx, c[0] - w / 2, c[1] + 46, w, 58, { gold: false }); KG.price(ctx, c[0], c[1] + 76, pr, 32); }
      }
    });
    /* over hver åben mark: ur, høstboble eller advarsel og ormemåleren */
    F.plots.forEach((d) => {
      const p = st.plots[d.id], c = center(d);
      KG.mark('plot' + d.id, c[0], c[1]);
      if (!p.open) return;
      const v = SIM.plotView(st, p, now), by = c[1] - 150;
      small(ctx, c[0], c[1] - 96, 0.78, () => ui.wormbar(ctx, 0, 0, G.soil[d.id], 160));
      if (v.ready) { small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, v.crop); if (v.sick) ui.warn(ctx, 52, -30, 24); }); KG.ZC(c[0], by, 56, () => G.tapPlot(d.id), 'klar' + d.id); }
      else if (v.crop && v.sick) { ui.warn(ctx, c[0], by + bob, 30); KG.ZC(c[0], by, 50, () => G.tapPlot(d.id), 'lus' + d.id); }
      else if (v.crop) small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    });
    F.strips.forEach((d) => {
      const s = st.strips[d.id], c = center(d);
      KG.mark('stribe' + d.id, c[0], c[1]);
      if (!s.open) { if (!tut()) { ctx.save(); ctx.globalAlpha = 0.75; KG.btn(ctx, c[0], c[1], 32, 'plus', () => G.tapStrip(d.id), 'koebstribe' + d.id, { pad: 24 }); ctx.restore(); } return; }
      const v = SIM.stripView(st, s, now), by = c[1] - 100;
      if (v.blade > 0) { small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, 'kloeverblad'); if (v.blade > 1) ui.badge(ctx, 40, -34, v.blade, 22); }); KG.ZC(c[0], by, 56, () => G.tapStrip(d.id), 'blad' + d.id); }
      else if (v.on && !v.bloom) small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    });
    const sp = ISO.iso(10.2, 2.6); KG.mark('bod', sp[0], sp[1] - 90);
  }

  /* ---------- Frugthaven ---------- */
  /* pynt i siderne ud fra skærmpunkter: (andel af halv bredde, y) */
  const atScreen = (fx, y) => { const w = W2S(G.isoArea, KG.LW / 2 + fx * KG.LW / 2, y); return ISO.inv(w[0], w[1]); };
  function drawFrugthaven(ctx, t, live) {
    setIso('frugthaven');
    const st = KG.st, now = KG.now(), O = KG.ORCHARD, items = [], snow = KG.XMAS, open = !!st.omraader.frugthaven;
    sideTrees(items, 23, snow);
    for (let i = 0; i < 9; i++) items.push({ n: 'bush', p: { seed: i + 4, snow }, gx: -1.6 + i * 0.95, gy: -1.9 + (i % 2) * 0.12 });
    /* vinmarken til venstre med roser for enden af rækkerne (kun pynt indtil videre) */
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const g = atScreen(-0.92 + i * 0.08 + r * 0.045, 430 + r * 130 + i * 22); items.push({ n: i === 0 ? 'rose' : 'vine', p: { seed: r * 4 + i }, gx: g[0], gy: g[1] }); }
    /* blomstereng til højre */
    { const g = atScreen(0.62, 640); R.plotItems(items, { gx: g[0] - 0.9, gy: g[1] - 0.9, w: 1.8, d: 1.8 }, 0.8, 'blomst', 3, false, t, 41); }
    O.slots.forEach((s) => {
      const tr = st.trees[s.id], v = SIM.treeView(st, tr, now);
      if (!tr.sort) { items.push({ n: 'plot', p: { w: 1, d: 1, soil: 0.7 }, gx: s.gx - 0.5, gy: s.gy - 0.5, flat: true }); return; }
      const k = v.stage === 0 ? 0.55 : v.stage === 1 ? 0.85 : 1.2;
      items.push({ n: 'tree', p: { kind: tr.sort, fruit: v.stage === 3, blossom: !!v.blossom, snow, seed: s.id }, gx: s.gx, gy: s.gy, k });
    });
    O.buske.forEach((s) => {
      const bu = st.buske[s.id], v = SIM.buskView(st, bu, now);
      if (!bu.sort) { items.push({ n: 'plot', p: { w: 0.7, d: 0.7, soil: 0.9 }, gx: s.gx - 0.35, gy: s.gy - 0.35, flat: true }); return; }
      items.push({ n: 'berrybush', p: { kind: bu.sort, stage: v.stage, snow, seed: s.id }, gx: s.gx, gy: s.gy, k: 1.25 });
    });
    if (SIM.has(st, 'bistade')) { items.push({ n: 'beehive', p: {}, gx: O.bistade[0], gy: O.bistade[1] }); if (open) R.flyers(items, 'bee', 5, O.bistade[0], O.bistade[1], 2.6, t, 3); }
    if (open) pyntItems(items, 'frugthaven', snow);
    else if (open && SIM.treeSorts(st) >= 2) R.flyers(items, 'bee', 1, O.bistade[0], O.bistade[1], 2.4, t, 3);
    if (open) farmerItem(items, t);
    R.scene(ctx, items);
    if (!live) return;
    if (!open) { lockOverlay(ctx, 'frugthaven'); return; }
    const bob = Math.sin(t * 3.2) * 5, firstFree = st.trees.findIndex((x) => !x.sort), K = ISO.K;
    O.slots.forEach((s) => {
      const tr = st.trees[s.id], v = SIM.treeView(st, tr, now), c = ISO.iso(s.gx, s.gy);
      KG.mark('trae' + s.id, c[0], c[1] - 30);
      if (!tr.sort) {
        if (!tut() || KG.TUT.allow('tree', s.id)) { ctx.save(); ctx.globalAlpha = s.id === firstFree ? 1 : 0.7; KG.btn(ctx, c[0], c[1] - 10, s.id === firstFree ? 40 : 32, 'plus', () => G.tapTree(s.id), 'plant' + s.id, { gold: s.id === firstFree, pad: 40 }); ctx.restore(); }
        return;
      }
      const top = c[1] - K * (v.stage === 0 ? 46 : v.stage === 1 ? 70 : 100);
      KG.Z(c[0] - 34 * K, top, 68 * K, c[1] - top + 20, () => G.tapTree(s.id), 'trae_tap' + s.id);
      if (v.ready) { small(ctx, c[0], top - 30 + bob, 0.9, () => ui.ready(ctx, 0, 0, 'aeble')); KG.ZC(c[0], top - 30, 56, () => G.tapTree(s.id), 'pluk' + s.id); }
      else small(ctx, c[0], top - 6, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    });
    const firstBusk = st.buske.findIndex((x) => !x.sort);
    O.buske.forEach((s) => {
      const bu = st.buske[s.id], v = SIM.buskView(st, bu, now), c = ISO.iso(s.gx, s.gy);
      KG.mark('busk' + s.id, c[0], c[1] - 20);
      if (!bu.sort) { if (!tut()) { ctx.save(); ctx.globalAlpha = s.id === firstBusk ? 1 : 0.7; KG.btn(ctx, c[0], c[1] - 8, s.id === firstBusk ? 30 : 24, 'plus', () => G.tapBusk(s.id), 'buskplads' + s.id, { gold: s.id === firstBusk, pad: 26 }); ctx.restore(); } return; }
      const top = c[1] - K * (v.stage === 0 ? 30 : 46);
      KG.Z(c[0] - 26 * K, top, 52 * K, c[1] - top + 16, () => G.tapBusk(s.id), 'busk_tap' + s.id);
      if (v.ready) { small(ctx, c[0], top - 30 + bob, 0.8, () => ui.ready(ctx, 0, 0, bu.sort)); KG.ZC(c[0], top - 30, 50, () => G.tapBusk(s.id), 'buskpluk' + s.id); }
      else small(ctx, c[0], top - 8, 0.7, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    });
    /* bestøvning: tre bier. Én sort giver én bi, to sorter to, og bistadet den tredje */
    const n = SIM.treeCount(st) ? (SIM.treeSorts(st) >= 2 ? (SIM.has(st, 'bistade') ? 3 : 2) : 1) : 0;
    const bx = 36, byy = 318;
    ui.pill(ctx, bx, byy, 300, 84, { gold: n === 3 });
    for (let i = 0; i < 3; i++) KG.putFit(ctx, 'bee', {}, bx + 70 + i * 80, byy + 42, 64, 56, { alpha: i < n ? 1 : 0.25 });
    KG.Z(bx, byy, 300, 84, () => KG.say(n >= 3 ? 'Fuld bestøvning. Bierne har travlt.' : n === 2 ? 'To sorter giver flere æbler. Et bistade giver endnu flere.' : 'Æbletræet vil have en anden sort i nærheden. Så får du flere æbler.'), 'bestoevning');
  }

  /* ---------- Skovkanten ---------- */
  function fenceBox(items, w, snow) {
    items.push({ n: 'fence', p: { len: w.w, dir: 'x', snow }, gx: w.gx, gy: w.gy, bias: -0.2 }, { n: 'fence', p: { len: w.d, dir: 'y', snow }, gx: w.gx, gy: w.gy, bias: -0.2 },
      { n: 'fence', p: { len: w.w, dir: 'x', snow }, gx: w.gx, gy: w.gy + w.d, bias: 0.3 }, { n: 'fence', p: { len: w.d, dir: 'y', snow }, gx: w.gx + w.w, gy: w.gy, bias: 0.3 });
  }
  function drawSkovkanten(ctx, t, live) {
    setIso('skovkanten');
    const st = KG.st, now = KG.now(), W = KG.WOODS, items = [], snow = KG.XMAS, open = !!st.omraader.skovkanten;
    sideTrees(items, 37, snow);
    [[-2.0, -1.6, 'skov'], [0.2, -2.4, 'skov2'], [2.6, -2.2, 'skov'], [4.4, -3.2, 'skov2'], [6.8, -2.8, 'skov'], [9.0, -2.4, 'skov2'], [11.0, -1.2, 'skov']].forEach((s, i) => items.push({ n: 'tree', p: { kind: s[2], seed: i + 20, snow, fruit: false, blossom: false }, gx: s[0], gy: s[1] }));
    fenceBox(items, W.hoens, snow); fenceBox(items, W.koeer, snow);
    items.push({ n: 'coop', p: { snow }, gx: W.hoens.gx + W.hoens.hus[0], gy: W.hoens.gy + W.hoens.hus[1], k: 1.3 });
    const nh = open ? st.dyr.hoens.n : 2, nk = open ? st.dyr.koeer.n : 2;
    for (let i = 0; i < nh; i++) { const a = t * 0.3 + i * 1.7, x = W.hoens.gx + 2.1 + Math.cos(a) * 0.8 + (i % 3 - 1) * 0.45, y = W.hoens.gy + 2.1 + Math.sin(a * 1.3) * 0.6 + (i % 2) * 0.35; items.push({ n: 'hen', p: { flip: Math.sin(a) > 0, col: ['brun', 'hvid', 'sort'][i % 3] }, gx: x, gy: y }); }
    for (let i = 0; i < nk; i++) { const x = W.koeer.gx + 1.1 + (i % 2) * 2.1 + Math.sin(t * 0.15 + i) * 0.25, y = W.koeer.gy + 1.2 + Math.floor(i / 2) * 1.9; items.push({ n: 'cow', p: { flip: i % 2 === 1, seed: i + 1, col: i === 2 ? 'brun' : 'sort' }, gx: x, gy: y, k: 1.15 }); }
    items.push({ n: 'log', p: {}, gx: W.ved[0], gy: W.ved[1], k: 1.2 }, { n: 'mushroom', p: {}, gx: W.ved[0] + 0.8, gy: W.ved[1] + 0.4 }, { n: 'birdhouse', p: {}, gx: -1.6, gy: 3.6 });
    { const g = atScreen(0.66, 700); R.plotItems(items, { gx: g[0] - 0.8, gy: g[1] - 0.8, w: 1.6, d: 1.6 }, 0.8, 'blomst', 3, false, t, 43); }
    { const g = atScreen(-0.7, 760); items.push({ n: 'pond', p: { w: 2, d: 1.5 }, gx: g[0] - 1, gy: g[1] - 0.75, flat: true }); }
    if (SIM.has(st, 'hotel')) items.push({ n: 'insect_hotel', p: {}, gx: W.hotel[0], gy: W.hotel[1] });
    if (st.omraader.skovkanten) pyntItems(items, 'skovkanten', snow);
    if (open) { R.flyers(items, 'butterfly', 2, 3.5, 6, 2.4, t, 5); farmerItem(items, t); }
    R.scene(ctx, items);
    if (!live) return;
    if (!open) { lockOverlay(ctx, 'skovkanten'); return; }
    const bob = Math.sin(t * 3.2) * 5;
    ['hoens', 'koeer'].forEach((id) => {
      const D = KG.DYR[id], w = W[id], v = SIM.flokView(st, id, now), c = ISO.iso(w.gx + w.w / 2, w.gy + w.d / 2), by = c[1] - 150;
      KG.mark('flok_' + id, c[0], c[1]);
      KG.Z(c[0] - 200, c[1] - 120, 400, 220, () => G.tapFlok(id), 'flok_tap_' + id);
      if (v.state === 'tom') KG.btn(ctx, c[0], c[1] - 40, 44, 'plus', () => G.tapFlok(id), 'dyr_' + id, { gold: true, pad: 30 });
      else if (v.state === 'klar') { small(ctx, c[0], by + bob, 0.85, () => ui.ready(ctx, 0, 0, D.giver)); KG.ZC(c[0], by, 56, () => G.tapFlok(id), 'saml_' + id); }
      else if (v.state === 'sulten') { small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, D.foder); if (!v.kan) ui.warn(ctx, 48, -30, 22); }); KG.ZC(c[0], by, 56, () => G.tapFlok(id), 'fodr_' + id); }
      else small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
      if (v.n && v.n < D.max) { const e = ISO.iso(w.gx + w.w, w.gy + w.d); ctx.save(); ctx.globalAlpha = 0.8; KG.btn(ctx, e[0] + 24, e[1] - 20, 28, 'plus', () => { KG.sfx.tap(); KG.open(KG.LAG.dyr(id)); }, 'flere_' + id, { pad: 20 }); ctx.restore(); }
    });
    [['log', W.ved], ['hotel', W.hotel]].forEach(([key, p]) => {
      if (!SIM.vedOpen(st, key)) return;
      const c = ISO.iso(p[0], p[1]), n = SIM.vedBlade(st, key, now), by = c[1] - 110;
      if (n > 0) { small(ctx, c[0], by + bob, 0.8, () => { ui.ready(ctx, 0, 0, 'kloeverblad'); if (n > 1) ui.badge(ctx, 40, -34, n, 22); }); KG.ZC(c[0], by, 56, () => G.claimVed(key), 'ved_' + key); }
      else { small(ctx, c[0], by + 20, 0.7, () => ui.timer(ctx, 0, 0, SIM.clock(SIM.vedLeft(st, key, now)))); KG.Z(c[0] - 70, c[1] - 90, 140, 110, () => KG.say(key === 'log' ? 'Dødt ved. Insekter og svampe bor her. Det giver kløverblade.' : 'Insekthotellet. Vilde bier og biller bor her. Det giver kløverblade.'), 'ved_info_' + key); }
    });
  }

  function lockOverlay(ctx, id) {
    const area = KG.AREA[id], x = KG.LW / 2;
    ctx.fillStyle = 'rgba(240,248,240,.5)'; ctx.fillRect(0, 0, KG.LW, KG.H);
    ui.lock(ctx, x, 470, 90);
    ui.pill(ctx, x - 250, 590, 500, 96, { gold: SIM.afford(KG.st, area.pris) });
    KG.price(ctx, x, 638, area.pris, 46);
    KG.Z(x - 300, 360, 600, 350, () => { KG.sfx.tap(); KG.open(KG.LAG.omraade(area)); }, 'laas');
  }
  function farmerItem(items, t) {
    const f = G.farmer, hop = Math.abs(Math.sin(f.hop * Math.PI)) * 22 + Math.max(0, Math.sin(t * 2.2)) * 3;
    items.push({ n: 'farmer', p: KG.farmer({ flip: f.flip, wave: f.wave > 0 }), gx: f.gx, gy: f.gy, z: hop });
  }
  const DRAW = { marken: drawMarken, frugthaven: drawFrugthaven, skovkanten: drawSkovkanten };
  const HOME = { marken: [1.0, 10.7], frugthaven: [8.6, 5.4], skovkanten: [4.0, 6.6] };
  const drawArea = (ctx, t, i, live) => { DRAW[LIST[i]](ctx, t, live); if (live) drawKloevere(ctx, t, LIST[i]); };

  /* ---------- hele gården (v0.7) ----------
     Zoomer man ud fra zoom 1, ser man Marken, Frugthaven og Skovkanten side om side som én gård.
     Tryk på et område, så zoomer gården ind på det. */
  G.over = false; G.ov = 0; G.knib = 1;
  const areaLaast = (id) => id !== 'marken' && !KG.st.omraader[id];
  const areaNiveau = (id) => { for (let L = 1; L < 60; L++) if (KG.NIVEAU[L] && KG.NIVEAU[L].omraade === id) return L; return 0; };
  G.overview = (on, to) => {
    if (tut()) return;
    if (on) { if (G.over || G.slide) return; G.over = true; G.knib = 1; CAM[areaId()].tz = null; KG.sfx.tap(); KG.say('Hele gården. Tryk på et område.'); return; }
    if (!G.over) return;
    G.over = false; G.knib = 1;
    if (to != null && to !== G.area) { G.area = to; const h = HOME[areaId()]; G.farmer.gx = G.farmer.tx = h[0]; G.farmer.gy = G.farmer.ty = h[1]; }
    const c = CAM[areaId()]; c.z = 1; c.tz = null; c.cx = KG.LW / 2; c.cy = KG.H / 2;
    KG.sfx.tap(); KG.say(KG.AREA[areaId()].navn);
  };
  function ovTiles(e) {
    const LW = KG.LW, H = KG.H, k1 = 0.305, w = LW * k1, h = H * k1, g = LW * 0.018, x0 = (LW - (3 * w + 2 * g)) / 2, y0 = (H - h) / 2 + 20, k = 1 + (k1 - 1) * e;
    return LIST.map((id, j) => ({ id, j, k, w: LW * k, h: H * k, x: (j - G.area) * LW * (1 - e) + (x0 + j * (w + g)) * e, y: y0 * e }));
  }
  G.ovTiles = () => ovTiles(1);
  function drawOverview(ctx, t) {
    const e = KG.ease(Math.min(1, G.ov)), st = KG.st, LW = KG.LW;
    ctx.save(); R.ground(ctx); ctx.fillStyle = 'rgba(40,62,30,' + (0.45 * e) + ')'; ctx.fillRect(-KG.curOX, 0, LW, KG.H); ctx.restore();
    { const T0 = ovTiles(1); ctx.save(); ctx.globalAlpha = e; ctx.strokeStyle = '#c9a46a'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(T0[0].x + T0[0].w * 0.5, T0[0].y + T0[0].h * 0.78); ctx.lineTo(T0[2].x + T0[2].w * 0.5, T0[2].y + T0[2].h * 0.78); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,.35)'; ctx.lineWidth = 6; ctx.setLineDash([26, 22]); ctx.stroke(); ctx.restore(); }
    for (const T of ovTiles(e)) {
      ctx.save(); ctx.translate(T.x, T.y); ctx.scale(T.k, T.k);
      ctx.beginPath(); ctx.roundRect(0, 0, LW, KG.H, 60 * e); ctx.clip();
      R.ground(ctx); G.ovDraw = true; try { drawArea(ctx, t, T.j, false); } finally { G.ovDraw = false; }
      ctx.restore();
      if (e > 0.3) {
        ctx.save(); ctx.globalAlpha = Math.min(1, (e - 0.3) / 0.5);
        ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(T.x, T.y, T.w, T.h, 60 * e * T.k); ctx.stroke();
        if (areaLaast(T.id)) {
          ctx.fillStyle = 'rgba(30,30,30,.45)'; ctx.beginPath(); ctx.roundRect(T.x, T.y, T.w, T.h, 60 * e * T.k); ctx.fill();
          KG.putFit(ctx, 'icon', { kind: 'lock' }, T.x + T.w / 2, T.y + T.h / 2 - 20, 110, 110);
          const L = areaNiveau(T.id); if (L) ui.text(ctx, T.x + T.w / 2, T.y + T.h / 2 + 70, 'Niveau ' + L, 40, { fill: '#fff', stroke: '#3a2a1a', sw: 6, weight: 700 });
        }
        ui.sign(ctx, T.x + T.w / 2, T.y + T.h + 70, KG.AREA[T.id].navn, 40, { rope: false });
        ctx.restore();
        if (G.over && e >= 0.99) KG.Z(T.x, T.y, T.w, T.h + 110, () => G.overview(false, T.j), 'hele_' + T.id);
      }
    }
  }

  /* ---------- spørgsmål: små kløvere i græsset ----------
     Vidste du-kortene popper ikke op af sig selv. De ligger som små kløvere med et spørgsmålstegn,
     og man trykker på dem, når man har lyst. Højst tre ad gangen. */
  const KLOEVER_PLADS = G.KLOEVER_PLADS = { marken: [[-1.5, 4.6], [-0.6, 3.8], [-1.3, 5.9]], frugthaven: [[-1.6, 3.2], [-1.0, 2.5], [-2.3, 3.9]], skovkanten: [[5.3, 7.6], [6.1, 8.2], [4.6, 8.3]] };
  G.kloeverTap = () => {
    const id = KG.cardQueue[0], c = id && KG.cards().find((x) => x.id === id); if (!c) return;
    KG.cardQueue.shift(); KG.sfx.blad(); KG.open(KG.LAG.kort(c));
  };
  function drawKloevere(ctx, t, id) {
    const n = Math.min(3, KG.cardQueue.length);
    if (!n || tut() || (id !== 'marken' && !KG.st.omraader[id])) return;
    setIso(id);
    for (let i = 0; i < n; i++) {
      const g = KLOEVER_PLADS[id][i], c = ISO.iso(g[0], g[1]), bob = Math.sin(t * 2.6 + i * 1.7) * 6, y = c[1] - 40 + bob;
      ctx.save(); ctx.translate(c[0], y); ctx.rotate(Math.sin(t * 1.8 + i) * 0.12);
      KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, 0, 0, 100, 100);
      ctx.restore();
      ui.badge(ctx, c[0] + 40, y - 40, '?', 22);
      KG.ZC(c[0], y, 66, () => G.kloeverTap(), 'kloever' + i);
    }
  }

  /* ---------- opgaven øverst til venstre ---------- */
  function drawOpgave(ctx, t) {
    const q = SIM.opgNu(KG.st); if (!q) return;
    const x = 36, y = 196, w = 600, h = 100, done = q.done, pulse = done ? 1 + Math.sin(t * 5) * 0.02 : 1;
    if (G.opgSet !== KG.st.opg.i) { G.opgSet = KG.st.opg.i; if (!KG.top() && KG.time > (G.opgSay || 0)) KG.say('Ny opgave. ' + q.o.tekst + '.'); else G.opgLater = true; }
    if (G.opgLater && !KG.top() && KG.time > (G.opgSay || 0)) { G.opgLater = false; KG.say('Ny opgave. ' + q.o.tekst + '.'); }
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(pulse, pulse); ctx.translate(-x - w / 2, -y - h / 2);
    ui.pill(ctx, x, y, w, h, { gold: done, pressed: KG.down(x, y, w, h) });
    KG.putFit(ctx, 'icon', { kind: done ? 'check' : 'opgave' }, x + 52, y + h / 2, 70, 70);
    const lines = KG.wrap(ctx, q.o.tekst, 32, 330);
    KG.lines(ctx, x + 100, y + h / 2 - (q.n > 1 && !done ? 12 : 0), lines.slice(0, 2), lines.length > 1 ? 28 : 32, 330, { fill: KG.COL.ink, anchor: 'left', weight: 600, lh: 1.1 });
    if (q.n > 1 && !done) {
      const bw = 240, bx = x + 100, byy = y + h - 26;
      ctx.fillStyle = 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.roundRect(bx, byy - 8, bw, 14, 7); ctx.fill();
      ctx.fillStyle = '#6cc94f'; ctx.beginPath(); ctx.roundRect(bx, byy - 8, Math.max(14, bw * q.have / q.n), 14, 7); ctx.fill();
      ui.text(ctx, bx + bw + 14, byy - 2, KG.fmt(q.have) + '/' + KG.fmt(q.n), 26, { fill: KG.COL.soft, anchor: 'left', weight: 600 });
    }
    /* gaven */
    const g = q.o.gave, gx = x + w - 62;
    const art = g.afgroede ? ['item', { kind: g.afgroede }] : g.power ? ['item', { kind: Object.keys(g.power)[0] }] : g.blade ? ['item', { kind: 'kloeverblad' }] : ['item', { kind: 'coin' }];
    KG.putFit(ctx, art[0], art[1], gx, y + h / 2, 70, 70);
    if (g.afgroede) ui.badge(ctx, gx + 26, y + 18, 'Ny', 20);
    if (!g.afgroede && !g.power) ui.text(ctx, gx, y + h - 12, '+' + KG.fmt(g.moenter || g.blade), 24, { fill: KG.COL.ink, stroke: '#fff6e0', sw: 5, weight: 700 });
    ctx.restore();
    KG.Z(x, y, w, h, () => { if (done) G.opgHent(); else { KG.sfx.tap(); KG.say(q.o.tekst + '.' + (g.afgroede ? ' Så får du ' + KG.CROPS[g.afgroede].navn.toLowerCase() + '.' : '')); } }, done ? 'opgave_hent' : 'opgave');
    if (done) ui.hand(ctx, x + w - 40, y + h - 10, 0.7, t);
  }

  KG.screen('gaard', {
    wide: true,
    enter(arg) {
      G.area = Math.max(0, LIST.indexOf((arg && arg.area) || 'marken')); G.slide = null; G.soil = []; G.bump = 0; G.said = {}; G.rain = 0;
      const h = HOME[areaId()]; G.farmer.gx = G.farmer.tx = h[0]; G.farmer.gy = G.farmer.ty = h[1];
      KG.countersReset(); FX.clear();
      SIM.tick(KG.st, KG.now());
      G.opgSet = KG.st.opg.i;
      if (KG.TUT && KG.st.tut < KG.STATE.TUT_DONE) KG.TUT.start();
      else KG.say(KG.AREA[areaId()].siger);
    },
    leave() { KG.save(); },
    update(dt) {
      const st = KG.st, ev = SIM.tick(st, KG.now());
      for (const e of ev) { if (e.type === 'lus') { KG.sfx.lus(); if (!st.sete.tip_lus) KG.tip('lus'); else if (!KG.top() && areaId() === 'marken') KG.say(SIM.canCure(st, e.plot, KG.now()) ? 'Bladlus! Tryk på marken, så kommer mariehønsene.' : 'Bladlus! Blomster lokker mariehøns til.'); G.dirty = 1; } }
      FX.update(dt);
      st.plots.forEach((p, i) => { if (G.soil[i] == null) G.soil[i] = p.soil; G.soil[i] += (p.soil - G.soil[i]) * Math.min(1, dt * 2.2); });
      const f = G.farmer, dx = f.tx - f.gx, dy = f.ty - f.gy, dist = Math.hypot(dx, dy);
      if (dist > 0.02) { const step = Math.min(dist, dt * 4.5); f.gx += dx / dist * step; f.gy += dy / dist * step; f.flip = (dx - dy) < 0; }
      if (f.hop > 0) f.hop = Math.max(0, f.hop - dt * 2.4);
      if (f.wave > 0) f.wave -= dt;
      if (G.rain > 0) G.rain -= dt;
      if (G.slide && G.slide.hand) { /* fingeren holder gården */ }
      else if (G.slide && G.slide.back) { G.slide.t -= dt / 0.3; if (G.slide.t <= 0) G.slide = null; }
      else if (G.slide) { G.slide.t += dt / (G.slide.fra ? 0.3 * (1 - G.slide.fra) + 0.05 : 0.42); if (G.slide.t >= 1) { G.area = G.slide.to; G.slide = null; const h = HOME[areaId()]; G.farmer.gx = G.farmer.tx = h[0]; G.farmer.gy = G.farmer.ty = h[1]; if (tut()) KG.TUT.on('area', areaId()); } }
      G.ov = Math.max(0, Math.min(1, G.ov + (G.over ? 1 : -1) * dt / 0.45));
      if (G.bump) { G.bump *= Math.pow(0.001, dt); if (Math.abs(G.bump) < 0.004) G.bump = 0; }
      G.dirty += dt; if (G.dirty > 6) { G.dirty = 0; KG.save(); }
      /* knapperne zoomer blødt mod et mål */
      const c = CAM[areaId()];
      if (c.tz != null && !tut()) { const z = c.z + (c.tz - c.z) * Math.min(1, dt * 9); G.zoomAt(KG.LW / 2, KG.H / 2, z / c.z); if (Math.abs(c.z - c.tz) < 0.005) c.tz = null; }
      if (KG.TUT) KG.TUT.update(dt);
      /* Ottos tip: ét ad gangen, når der er ro */
      if (!tut()) {
        KG.tip('gave'); KG.tip('niveau');
        if (st.niveau >= 2) KG.tip('stribe');
        if (st.niveau >= 3) KG.tip('hele');
        if (KG.cardQueue.length) KG.tip('kloever');
        if (!G.slide && (areaId() === 'frugthaven' || areaId() === 'skovkanten') && st.omraader[areaId()]) KG.tip(areaId());
      }
      if (G.tipNu) { G.tipNu.t += dt; if (G.tipNu.t >= G.tipNu.dur) G.tipNu = null; }
      else if (G.tips.length && !KG.top() && !KG.fading && !G.slide && !G.ov) { const x = G.tips.shift(); st.sete['tip_' + x.id] = 1; G.tipNu = Object.assign(x, { t: 0, dur: Math.max(6, x.text.split(' ').length * 0.42) }); KG.say(x.text); }
      /* nyt niveau: vis det, når der er ro */
      if (st._nye && st._nye.length && !KG.top() && !KG.fading && !FX.busy && !G.slide && !G.ov) KG.open(KG.LAG.niveau(st._nye.shift()));
      /* Ottos daglige gave: vises, når man kommer ind på gården, og når der er ro */
      else if (!tut() && !KG.top() && !KG.fading && !G.slide && !G.ov && (G.gaveTjek = (G.gaveTjek || 0) - dt) <= 0) { G.gaveTjek = 5; if (SIM.dagsgaveNu(st, KG.now())) KG.open(KG.LAG.dagsgave()); }
    },
    draw(ctx, t) {
      G.marks = {};
      const st = KG.st, inTut = tut(), LW = KG.LW;
      if (G.ov > 0) {
        drawOverview(ctx, t);
        R.snow(ctx, t);
        KG.counters(ctx, 0.016);
        ui.sign(ctx, LW / 2, 78, 'Hele gården', 46, { rope: true });
        KG.soundBtn(ctx, POS.sound[0], POS.sound[1], 56);
        KG.btn(ctx, POS.pause[0], POS.pause[1], 56, 'pause', () => KG.open(KG.LAG.pause()), 'pause');
        if (G.over) KG.btn(ctx, LW - 76, 300, 46, 'zoomind', () => G.overview(false), 'zoom_ind');
        FX.draw(ctx);
        return;
      }
      R.groundCam(ctx, cam(areaId()));
      if (G.slide) {
        const sl = G.slide, e = sl.drag ? sl.t : KG.ease(sl.t), off = e * LW * sl.dir;
        ctx.save(); ctx.translate(-off, 0); drawArea(ctx, t, sl.from, false); ctx.restore();
        if (sl.ok !== false) { ctx.save(); ctx.translate(LW * sl.dir - off, 0); drawArea(ctx, t, sl.to, false); ctx.restore(); }
      } else { ctx.save(); ctx.translate(-G.bump * 300, 0); drawArea(ctx, t, G.area, true); ctx.restore(); }
      R.snow(ctx, t);
      if (G.rain > 0) rain(ctx, t);

      /* HUD */
      KG.counters(ctx, 0.016);
      if (!inTut || st.niveau > 1) {
        /* niveau og erfaring ved siden af tællerne */
        const nf = SIM.niveauInfo(st), hx = 300, hy = 30;
        ui.pill(ctx, hx, hy, 300, 70, { gold: false });
        KG.putFit(ctx, 'icon', { kind: 'star' }, hx + 40, hy + 34, 70, 70);
        ui.text(ctx, hx + 40, hy + 37, String(nf.niveau), 30, { fill: '#fff', stroke: '#9a5a06', sw: 6, weight: 700 });
        ctx.fillStyle = 'rgba(90,52,24,.3)'; ctx.beginPath(); ctx.roundRect(hx + 86, hy + 26, 190, 18, 9); ctx.fill();
        ctx.fillStyle = '#7fb6ff'; ctx.beginPath(); ctx.roundRect(hx + 86, hy + 26, Math.max(18, 190 * nf.frac), 18, 9); ctx.fill();
        KG.Z(hx, hy, 300, 70, () => { KG.sfx.tap(); const nx = KG.NIVEAU[nf.niveau + 1]; KG.say('Niveau ' + nf.niveau + '. Alt, du gør på gården, giver erfaring.' + (nx && nx.afgroede ? ' På næste niveau får du ' + KG.CROPS[nx.afgroede].navn.toLowerCase() + '.' : '')); }, 'niveau');
      }
      const vis = G.slide ? (G.slide.t > 0.5 && G.slide.ok !== false ? G.slide.to : G.slide.from) : G.area, area = KG.AREA[LIST[vis]], here = !G.slide ? areaId() : null;
      ui.sign(ctx, LW / 2, 78, area.navn, 46, { rope: true });
      KG.soundBtn(ctx, POS.sound[0], POS.sound[1], 56);
      KG.btn(ctx, POS.pause[0], POS.pause[1], 56, 'pause', () => KG.open(KG.LAG.pause()), 'pause');
      if (!inTut) {
        /* julekalender i december, og en lyskæde med en pære pr. åbnet låge */
        const jl = SIM.julLaager(st, KG.now());
        if (jl) {
          const nk = jl.filter((l) => l.kan).length;
          KG.btn(ctx, POS.gave[0] + 150, POS.gave[1], 58, 'gave', () => KG.open(KG.LAG.jul()), 'jul', { gold: nk > 0, badge: nk || 0 });
          const n = st.jul.aabnet.length;
          if (n) { ctx.save(); ctx.strokeStyle = '#3d5a2a'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = 650 + i * (LW - 1300) / 24, y = 14 + Math.sin(i * 1.3) * 6 + (i % 2) * 10; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
            const cols = ['#ff5a4a', '#ffd34d', '#59c3ff', '#7be07b'];
            for (let i = 0; i < 24; i++) { const x = 650 + (i + 0.5) * (LW - 1300) / 24, y = 26 + Math.sin(i * 1.3) * 6 + (i % 2) * 6, on = i < n; ctx.fillStyle = on ? cols[i % 4] : 'rgba(255,255,255,.25)'; if (on) { ctx.shadowColor = cols[i % 4]; ctx.shadowBlur = 14 + Math.sin(t * 3 + i) * 6; } ctx.beginPath(); ctx.ellipse(x, y, 8, 11, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
            ctx.restore(); }
        }
      }
      if (!inTut) { SIM.bestTjek(st); const nk = st.best.filter(SIM.bestKlar).length; KG.btn(ctx, POS.sell[0], POS.sell[1], 66, 'opgave', () => KG.open(KG.LAG.bestil()), 'bestil', { gold: nk > 0, badge: nk || 0 }); }
      const pw = KG.POWER_ORDER.reduce((a, k) => a + (st.power[k] || 0), 0);
      if (!inTut || KG.TUT.show('gave')) KG.btn(ctx, POS.gave[0], POS.gave[1], 62, 'gave', () => KG.open(KG.LAG.power()), 'gave', { gold: pw > 0, badge: pw || 0 });
      if (!inTut) {
        KG.btn(ctx, POS.shop[0], POS.shop[1], 66, 'shop', () => KG.open(KG.LAG.butik()), 'butik', { gold: true });
        KG.btn(ctx, POS.map[0], POS.map[1], 66, 'map', () => KG.go('kort'), 'kort');
        if (here && st.kompost > 0) { ui.pill(ctx, 36, 318 + (here === 'frugthaven' ? 96 : 0), 200, 66, { gold: false }); KG.putFit(ctx, 'compost', {}, 80, 351 + (here === 'frugthaven' ? 96 : 0), 58, 52); ui.text(ctx, 150, 353 + (here === 'frugthaven' ? 96 : 0), st.kompost + ' stk.', 32, { fill: KG.COL.ink, weight: 600 }); }
        if (here === 'marken') {
          /* mangfoldighed: hvor mange sorter vokser lige nu. Flere sorter giver færre bladlus */
          const mf = SIM.mangfold(st), my = st.kompost > 0 ? 400 : 318;
          ui.pill(ctx, 36, my, 300, 76, { gold: mf >= 4 });
          for (let i = 0; i < 5; i++) KG.putFit(ctx, 'item', { kind: 'blomst' }, 80 + i * 52, my + 38, 48, 48, { alpha: i < mf ? 1 : 0.22 });
          KG.Z(36, my, 300, 76, () => { KG.sfx.tap(); KG.say('Mangfoldighed. Mange forskellige sorter på marken giver færre bladlus.'); }, 'mangfold');
        }
        drawOpgave(ctx, t);
      }
      if (!inTut) {
        /* zoom: lup med plus og minus */
        const c = cam(areaId()), zt = c.tz != null ? c.tz : c.z;
        KG.btn(ctx, LW - 76, 300, 46, 'zoomind', () => G.zoomTo(zt * 1.4), 'zoom_ind', { disabled: zt >= ZMAX - 0.01, quiet: false });
        KG.btn(ctx, LW - 76, 410, 46, 'zoomud', () => (zt <= ZMIN + 0.01 ? G.overview(true) : G.zoomTo(zt / 1.4)), 'zoom_ud');
      }
      if (!G.slide && (!inTut || KG.TUT.allow('go', 1) || KG.TUT.allow('go', -1))) {
        if (G.area > 0 && (!inTut || KG.TUT.allow('go', -1))) KG.btn(ctx, 76, 600, 50, 'back', () => G.go(-1), 'venstre');
        if (G.area < LIST.length - 1 && (!inTut || KG.TUT.allow('go', 1))) KG.btn(ctx, LW - 76, 600, 50, 'next', () => G.go(1), 'hoejre');
      }
      if (!inTut) for (let i = 0; i < LIST.length; i++) { ctx.fillStyle = i === vis ? '#fff6e0' : 'rgba(255,246,224,.45)'; ctx.beginPath(); ctx.arc(LW / 2 + (i - 1) * 44, 1046, i === G.area ? 13 : 9, 0, 7); ctx.fill(); }
      drawDrag(ctx, t);
      if (KG.TUT && inTut) KG.TUT.draw(ctx, t);
      else drawTip(ctx, t);
      FX.draw(ctx);
    },
    tapFree(x, y) {
      if (G.slide || G.ov) return;
      const st = KG.st, id = areaId();
      if (id === 'marken') {
        setIso('marken');
        const F = KG.FIELD;
        const all = F.strips.map((d) => ({ d, type: 'strip' })).concat(F.plots.map((d) => ({ d, type: 'plot' })));
        all.sort((a, b) => (b.d.gx + b.d.gy + b.d.d) - (a.d.gx + a.d.gy + a.d.d));
        for (const a of all) if (ISO.hit(x, y, a.d.gx, a.d.gy, a.d.w, a.d.d, 0.06)) { if (a.type === 'plot') G.tapPlot(a.d.id); else G.tapStrip(a.d.id); return; }
      } else if (id === 'frugthaven' && st.omraader.frugthaven) {
        setIso('frugthaven');
        for (const s of KG.ORCHARD.slots) if (ISO.hit(x, y, s.gx - 0.8, s.gy - 0.8, 1.6, 1.6, 0)) { G.tapTree(s.id); return; }
        for (const s of KG.ORCHARD.buske) if (ISO.hit(x, y, s.gx - 0.6, s.gy - 0.6, 1.2, 1.2, 0)) { G.tapBusk(s.id); return; }
      }
      setIso(id);
      const f = ISO.iso(G.farmer.gx, G.farmer.gy); if (Math.abs(x - f[0]) < 70 && y > f[1] - 200 && y < f[1] + 20) { G.farmer.wave = 1.4; G.farmer.hop = 1; KG.sfx.tap(); KG.say('Hej!'); }
    },
    swipe(dir) { if (!G.ov) G.go(dir); },
    /* træk for at høste: pres på en moden mark */
    press(x, y) {
      if (tut() || G.slide || G.ov) return false;
      const id = G.plotAt(x, y); if (id < 0) return false;
      const st = KG.st, p = st.plots[id];
      if (p.open && p.crop && KG.now() >= p.readyAt) { G.dragStart('hoest'); return true; }
      return false;
    },
    toolMove(x, y) { G.dragMove(x, y); },
    toolEnd() { G.dragEnd(); },
    /* zoom og scroll */
    /* gården er ét sammenhængende kort: ved zoom 1 følger den fingeren fra område til område (v0.7) */
    canDrag() { return !tut() && (!G.slide || G.slide.hand) && !G.drag && !G.ov; },
    dragEnd() {
      const sl = G.slide; if (!sl || !sl.hand) return;
      sl.hand = false;
      if (!sl.ok || sl.t < 0.18) { sl.back = true; if (!sl.ok) G.bump = 0; }
      else { sl.fra = sl.t; KG.sfx.tap(); KG.say(KG.AREA[LIST[sl.to]].navn); }
    },
    drag(dx, dy) {
      const c = cam(areaId()); if (c === TUTCAM) return;
      if (c.z > 1.01 && !G.slide) { c.tz = null; c.cx -= dx / c.z; c.cy -= dy / c.z; clampCam(c); return; }
      /* zoom 1: træk hen til nabo-området. Ingen nabo: gården giver lidt efter og fjedrer tilbage */
      let sl = G.slide;
      if (!sl) { if (Math.abs(dx) < 1 || performance.now() - (G.knibAt || 0) < 400) return; const dir = dx < 0 ? 1 : -1, to = G.area + dir; sl = G.slide = { from: G.area, to: Math.max(0, Math.min(LIST.length - 1, to)), t: 0, dir, hand: true, drag: true, ok: to >= 0 && to < LIST.length }; }
      if (!sl.hand) return;
      sl.t = Math.max(0, Math.min(1, sl.t - dx * sl.dir / KG.LW));
      if (!sl.ok) { sl.t = Math.min(sl.t, 0.08); }
      if (sl.t <= 0 && !sl.ok) { G.slide = null; }
    },
    /* zoom ud forbi 1: hele gården. Zoom ind på hele gården: området under fingrene */
    pinch(f, x, y) { G.knibZoom(f, x, y); },
    wheel(dy, x, y) { G.knibZoom(Math.exp(-dy * 0.0015), x, y); },
    key(k) {
      if (G.over) { if (k === '+' || k === '=' || k === 'Escape') { G.overview(false); return; } if (k === 'ArrowLeft' || k === 'ArrowRight') { G.area = KG.clamp(G.area + (k === 'ArrowLeft' ? -1 : 1), 0, LIST.length - 1); return; } if (k === 'Enter') { G.overview(false); return; } return false; }
      if (k === '-' && !tut() && CAM[areaId()].z <= ZMIN + 0.01 && CAM[areaId()].tz == null) { G.overview(true); return; }
      if (k === 'ArrowLeft') G.go(-1); else if (k === 'ArrowRight') G.go(1);
      else if (k === 'Escape' || k === 'p') KG.open(KG.LAG.pause());
      else if (k >= '1' && k <= '4' && areaId() === 'marken') G.tapPlot(+k - 1);
      else if (k === 'b') G.tapStrip(0); else if (k === 'm' && !tut()) KG.go('kort');
      else if ((k === '+' || k === '=') && !tut()) G.zoomTo((CAM[areaId()].tz || CAM[areaId()].z) * 1.4);
      else if (k === '-' && !tut()) G.zoomTo((CAM[areaId()].tz || CAM[areaId()].z) / 1.4);
      else return false;
    }
  });
  G.knibZoom = (f, x, y) => {
    G.knibAt = performance.now();        // to fingre: midtpunktet må ikke trække gården hen til nabo-området
    if (tut() || G.slide) return;
    if (G.over) {
      G.knib *= f;
      if (G.knib > 1.25 && G.ov >= 1) { const T = G.ovTiles().find((q) => x >= q.x && x <= q.x + q.w) || G.ovTiles()[G.area]; G.overview(false, T.j); }
      return;
    }
    if (G.ov > 0) return;
    const c = CAM[areaId()]; c.tz = null;
    if (c.z <= ZMIN + 0.001 && f < 1) { G.knib *= f; if (G.knib < 0.8) G.overview(true); return; }
    G.knib = 1; G.zoomAt(x, y, f);
  };
  /* handlingerne regner i hele skærmens koordinater, også når de kaldes fra et centreret lag */
  ['harvest', 'sow', 'sowStrip', 'claim', 'cure', 'compost', 'plant', 'pick', 'plantBusk', 'pickBusk', 'collect', 'feed', 'claimVed', 'usePower', 'opgHent'].forEach((k) => {
    const fn = G[k]; G[k] = function () { const o = KG.curOX; KG.curOX = 0; try { return fn.apply(null, arguments); } finally { KG.curOX = o; } };
  });


  /* regnskyen: et kort regnvejr over hele skærmen */
  function rain(ctx, t) {
    const a = Math.min(1, G.rain), LW = KG.LW;
    ctx.save(); ctx.globalAlpha = a * 0.9;
    KG.putFit(ctx, 'item', { kind: 'regnsky' }, LW / 2, 180, 420, 300);
    ctx.strokeStyle = 'rgba(120,170,240,.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 120; i++) { const x = (i * 97.3) % LW, y = ((i * 53.1 + t * 900) % 900) + 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 26); ctx.stroke(); }
    ctx.restore();
  }
})();
