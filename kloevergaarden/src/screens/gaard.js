/* ============================================================
   KLØVERGÅRDEN · screens/gaard.js
   Gården set tæt på i bredformat (hele telefonens bredde).
   Fra v0.8 er gården ét stort kort, man trækker frit rundt på og zoomer ud og ind på.
   Områderne ligger side om side (hvert er én skærm bredt ved zoom 1) med skov imellem:
     Marken      16 marker (fire fra start, resten købes) og tre blomsterstriber
     Frugthaven  otte pladser til æbletræer og et bistade
     Skovkanten  hønsegård, kofold, dødt ved og insekthotel
   Skærmen spørger sim/ om alt og tegner svaret.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, ISO = KG.ISO, R = KG.RENDER, FX = KG.FX, SIM = KG.SIM;
  const LIST = ['marken', 'frugthaven', 'skovkanten', 'gaarden'];
  /* Gården (v0.9): stuehuset, laden og den lille sø. Altid åben, og ikke et område på gårdskortet */
  KG.AREA.gaarden = KG.AREA.gaarden || { id: 'gaarden', navn: 'Gården', aaben: true, siger: 'Gården. Her står stuehuset og laden ved den lille sø.' };
  const aabent = (id) => !!id && (id === 'marken' || id === 'gaarden' || !!KG.st.omraader[id]);
  const CY = 592;
  /* flisens bredde følger skærmen, så Marken fylder bredden uden at gå ind under knapperne */
  const twBase = () => KG.clamp((KG.LW - 520) / 9.525, 140, 176);
  const TWMUL = { marken: 1, frugthaven: 1.0, skovkanten: 1.22, gaarden: 1.1 }, CYA = { marken: 0, frugthaven: 60, skovkanten: 0, gaarden: 20 };
  const G = KG.G = { area: 0, slide: null, farmer: { gx: -1.2, gy: 6.2, tx: -1.2, ty: 6.2, hop: 0, flip: false, wave: 0 }, soil: [], dirty: 0, marks: {}, said: {}, opgSet: -1 };
  KG.mark = (name, x, y) => { G.marks[name] = [x, y]; };
  KG.durLabel = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' sek' : s < 3600 ? Math.round(s / 60) + ' min' : String(Math.round(s / 360) / 10).replace('.', ',') + ' t'; };
  const tut = () => KG.TUT && KG.TUT.active();
  const allow = (kind, id) => !tut() || KG.TUT.allow(kind, id);
  const areaId = () => LIST[G.area];

  /* knapperne i kanten følger skærmens bredde */
  const POS = {
    get sell() { return [KG.LW - 400, 978]; }, get shop() { return [KG.LW - 244, 978]; }, get map() { return [KG.LW - 88, 978]; },
    get sound() { return [KG.LW - 230, 84]; }, get pause() { return [KG.LW - 88, 84]; }, gave: [96, 978]
  };
  G.POS = POS;

  /* hvert område har sin egen midte, så det står midt på sin del af kortet */
  const MIDT = { marken: () => KG.FIELD.midt, frugthaven: () => KG.ORCHARD.midt, skovkanten: () => KG.WOODS.midt, gaarden: () => [4.2, 3.6] };
  /* ét kort for hele gården (v0.9, større områder i v0.10). Hvert område har sit hjørne af kortet:
     Gården og Skovkanten øverst, Marken og Frugthaven nederst. Imellem ligger en smal eng med stier.
     Hvert område er tegnet i en skærm (LW x H) og forstørret SC gange på kortet, så marker, træer og dyr
     er store ved zoom 1, og man trækker rundt for at se resten.
     Kameraet har zoom z og midten (cx, cy) af det, man ser, målt på kortet.
     I øvebanen står kameraet fast på Marken ved zoom 1 */
  const GRID = { gaarden: [0, 0], skovkanten: [1, 0], marken: [0, 1], frugthaven: [1, 1] };
  const SC = G.SC = { marken: 1.5, frugthaven: 1.3, skovkanten: 1.3, gaarden: 1.25 };
  /* dybde 0.2 (Kaspers ønske 4/12): mindre tom flade. Kanten af hvert område (CROP) og engen imellem (GAP) er skåret ned */
  /* 0.2c: toppen skæres næsten ikke (mejeriet i Skovkanten stod uden for kortet), bunden skæres mere */
  const GAP = 40, CROPX = 0.84, CROPY = 0.90, TOPC = 0.03;
  /* v0.28: Marken har 28 marker og er større end en skærm. EXT er, hvor meget større end LW x H området er,
     regnet ud fra det, der står på Marken (KG.FIELD.ramme), og flisens bredde. De andre områder er en skærm */
  const EXT = (id) => {
    if (id !== 'marken' || !KG.FIELD.ramme) return [1, 1];
    const R = KG.FIELD.ramme, TW = twBase() * TWMUL.marken;
    return [Math.max(1, (R.u[1] - R.u[0]) * TW / 2 / (KG.LW * CROPX)), Math.max(1, ((R.v[1] - R.v[0]) * TW / 4 + 160) / (KG.H * CROPY))];
  };
  const LWa = (id) => KG.LW * EXT(id)[0], Ha = (id) => KG.H * EXT(id)[1];
  G.LWa = LWa; G.Ha = Ha;
  const AW = (id) => LWa(id) * SC[id] * CROPX, AH = (id) => Ha(id) * SC[id] * CROPY;
  const colW = (c) => Math.max(...LIST.filter((id) => GRID[id][0] === c).map(AW));
  const rowH = (r) => Math.max(...LIST.filter((id) => GRID[id][1] === r).map(AH));
  const QW = () => colW(0) + colW(1) + 3 * GAP, QH = () => rowH(0) + rowH(1) + 3 * GAP;
  const offX = (id) => { const c = GRID[id][0]; return GAP + (c ? colW(0) + GAP : 0) + (colW(c) - AW(id)) / 2; };
  const offY = (id) => { const r = GRID[id][1]; return GAP + (r ? rowH(0) + GAP : 0) + (rowH(r) - AH(id)) / 2; };
  G.rect = (id) => [offX(id), offY(id), AW(id), AH(id)];
  const ZMAX = 2.4, ZMIN = () => Math.min(0.5, Math.min(KG.LW / QW(), KG.H / QH()) * 1.02);
  const WC = { z: 1, cx: null, cy: null, tz: null };
  const CAM = G.cam = { marken: WC, frugthaven: WC, skovkanten: WC, gaarden: WC, gaard: WC };
  const TUTW = { z: 1, get cx() { return fokusOf('marken')[0]; }, get cy() { return fokusOf('marken')[1]; } };
  function clampCam(c) {
    const hw = KG.LW / (2 * c.z), hh = KG.H / (2 * c.z), qw = QW(), qh = QH();
    c.cx = hw * 2 >= qw ? qw / 2 : KG.clamp(c.cx, hw, qw - hw);
    c.cy = hh * 2 >= qh ? qh / 2 : KG.clamp(c.cy, hh, qh - hh + (KG.GUIDE && KG.GUIDE.active() ? 260 : 0));   // v0.22: Ottos guide må se lidt længere ned (andefolden ligger i kanten)
  }
  const centerOf = (id) => [offX(id) + AW(id) / 2, offY(id) + AH(id) / 2];
  /* v0.28: hvor kameraet kigger hen i et område. På Marken er det de første marker, ikke midten af de 28 */
  const fokusOf = (id) => {
    if (id === 'gaarden' && !tut()) { const m = centerOf(id); return [m[0], m[1] + 60]; }   // V3.10: lidt ned, så søen og skiltet Tag til søen er fri af knapperne
    if (id === 'frugthaven' && !tut()) { const m = centerOf(id); return [m[0] + 150, m[1] - 40]; }   // V3.04: lidt til højre, så den tredje række træer er fri af knapperne
    if (id !== 'marken' || !KG.FIELD.fokus) return centerOf(id);
    const m = MIDT.marken(), f = KG.FIELD.fokus, TW = twBase() * TWMUL.marken;
    const lx = LWa(id) / 2 + ((f[0] - f[1]) - (m[0] - m[1])) * TW / 2, ly = CY + CYA[id] + (Ha(id) - KG.H) / 2 + ((f[0] + f[1]) - (m[0] + m[1])) * TW / 4;
    return [offX(id) + (lx - LWa(id) * (1 - CROPX) / 2) * SC[id], offY(id) + (ly - Ha(id) * TOPC) * SC[id]];
  };
  G.fokusOf = fokusOf;
  function wcam() {
    if (tut()) return TUTW;
    if (WC.cx == null) { const m = fokusOf(areaId()); WC.cx = m[0]; WC.cy = m[1]; }
    clampCam(WC); return WC;
  }
  G.wcam = wcam;
  /* kameraet set fra et område: samme zoom, midten flyttet ind i områdets egne koordinater */
  function cam(id) { const w = wcam(), f = SC[id]; return { z: w.z * f, cx: (w.cx - offX(id)) / f + LWa(id) * (1 - CROPX) / 2, cy: (w.cy - offY(id)) / f + Ha(id) * TOPC }; }
  G.camOf = cam;
  /* fra skærmen til kortet, og hvilket område et skærmpunkt ligger i (-1 på engen) */
  const S2W = (sx, sy) => { const w = wcam(); return [(sx - KG.LW / 2) / w.z + w.cx, (sy - KG.H / 2) / w.z + w.cy]; };
  const W2Sw = (wx, wy) => { const w = wcam(); return [(wx - w.cx) * w.z + KG.LW / 2, (wy - w.cy) * w.z + KG.H / 2]; };
  const areaAt = (sx, sy) => {
    const p = S2W(sx, sy);
    for (let i = 0; i < LIST.length; i++) { const id = LIST[i], x0 = offX(id), y0 = offY(id); if (p[0] >= x0 - GAP / 2 && p[0] < x0 + AW(id) + GAP / 2 && p[1] >= y0 - GAP / 2 && p[1] < y0 + AH(id) + GAP / 2) return i; }
    return -1;
  };
  G.areaAt = areaAt;
  /* det område, der ligger nærmest midten af skærmen */
  const nearest = (wx, wy) => { let best = 0, bd = 1e12; LIST.forEach((id, i) => { const m = centerOf(id), d = Math.hypot((m[0] - wx) / AW(id), (m[1] - wy) / AH(id)); if (d < bd) { bd = d; best = i; } }); return best; };
  /* zoom om et skærmpunkt (sx, sy), så det, der står under fingeren, bliver stående */
  G.zoomAt = (sx, sy, f) => {
    const c = wcam(); if (c === TUTW) return;
    const wx = (sx - KG.LW / 2) / c.z + c.cx, wy = (sy - KG.H / 2) / c.z + c.cy;
    c.z = KG.clamp(c.z * f, ZMIN(), ZMAX);
    c.cx = wx - (sx - KG.LW / 2) / c.z; c.cy = wy - (sy - KG.H / 2) / c.z; clampCam(c);
  };
  G.zoomTo = (z) => { const c = wcam(); if (c === TUTW) return; c.tz = KG.clamp(z, ZMIN(), ZMAX); };
  /* fra områdets skærm ved zoom 1 til skærmen nu */
  const W2S = (id, x, y) => { const c = cam(id); return [(x - c.cx) * c.z + KG.LW / 2, (y - c.cy) * c.z + KG.H / 2]; };
  function setIso(id) {
    const m = MIDT[id](), TW = twBase() * TWMUL[id], c = cam(id), ox = LWa(id) / 2 - (m[0] - m[1]) * TW / 2, oy = CY + CYA[id] + (Ha(id) - KG.H) / 2 - (m[0] + m[1]) * TW / 4;
    G.isoArea = id;
    ISO.setup((ox - c.cx) * c.z + KG.LW / 2, (oy - c.cy) * c.z + KG.H / 2, TW * c.z);
  }
  G.setIso = setIso;
  const center = (d) => ISO.iso(d.gx + d.w / 2, d.gy + d.d / 2);
  G.plotPt = (id) => { setIso('marken'); return center(KG.FIELD.plots[id]); };
  G.stripPt = (id) => { setIso('marken'); return center(KG.FIELD.strips[id]); };
  /* landmanden hører til ét område ad gangen. Gør man noget i et andet område, dukker han op der */
  function farmerHome(id) { const f = G.farmer, h = HOME[id]; f.area = id; f.gx = f.tx = h[0]; f.gy = f.ty = h[1]; }
  G.farmerHome = farmerHome;
  function walkTo(gx, gy) {
    const f = G.farmer, id = G.isoArea || 'marken';
    if (f.area !== id) { farmerHome(id); const p = ISO.iso(f.gx, f.gy); FX.pop(p[0], p[1] - 60, '#fff6e0'); }
    f.tx = gx; f.ty = gy;
  }
  const walkPlot = (d) => walkTo(d.gx - 0.45, d.gy + d.d + 0.1);

  /* små overlays over markerne. Skaleret ned, så seksten marker ikke drukner i skilte */
  /* en tydelig boble med et billede, man kan trykke på (v0.13) */
  function bobbel(ctx, x, y, o, fn, name) {
    small(ctx, x, y, 0.85, () => ui.ready(ctx, 0, 0, o.kind, o));
    KG.ZC(x, y, 62, fn, name);
  }
  G.bobbel = bobbel;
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
    hele: 'Træk med fingeren og gå på opdagelse på din gård. Knib fingrene sammen, så ser du mere af den.',
    /* v0.29: katten, hunden og ræven */
    kat: 'Gårdkatten bor i laden. Den jager rotter og mus, så de ikke spiser af kornet og melet.',
    hund: 'Gårdhunden står vagt ved hønsene. Kommer ræven, gør hunden og jager den tilbage i skoven.',
    raev: 'Ræven kommer! Tryk på ræven for at jage den væk, før den når dyrene. Når den når dem, gemmer de sig lidt. En gårdhund kan holde vagt for dig.',
    /* V3.01: fyldopgaver med hænderne */
    ukrudt: 'Ukrudt! Tryk på det og træk det op. Økologer luger i stedet for at sprøjte. Ukrudtet kommer på kompostbunken.',
    snegl: 'En snegl på marken! Tryk på den og saml den. Løbeænderne elsker snegle, ellers kommer den i en spand.',   // V3.01 del H: sneglen kan også sidde på salaten
    hotel: 'Insekthotellet er fuldt af gæster. Tryk og se, hvem der bor der. Du får et kløverblad en gang om dagen.'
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
    const gemt = SIM.sidstGemt || 0, solgt = SIM.sidstSolgt || 0; SIM.sidstGemt = 0; SIM.sidstSolgt = 0;
    /* høsten flyver hen til ladeknappen nederst */
    FX.fly(vare, x, y, Math.min(4, n), 0, gemt > 0 && !tut() ? [POS.sell[0] - 150, POS.sell[1]] : [x, y - 120]);
    FX.text(x, y - 50, '+' + n, { icon: vare, fill: gold ? '#ffe27a' : '#fff', size: 44 });
    if (gemt > 0 && !G.said.lade) { G.said.lade = 1; KG.say('Høsten ligger i laden. Der gemmer du til at så igen og til dyrene, og resten kan du sælge.'); }
    if (solgt > 0) { FX.text(x, y - 130, 'Laden er fuld', { fill: '#ffd0a0', size: 36, dur: 2 }); if (!G.said.fuld) { G.said.fuld = 1; KG.say('Laden er fuld, så resten blev solgt. Sælg noget, eller byg laden større.'); } }
    if (moenter > 0) { FX.fly('coin', x, y - 20, Math.min(8, Math.max(2, Math.ceil(moenter / 25))), moenter); FX.text(x + 90, y - 50, '+' + KG.fmt(moenter), { icon: 'coin', fill: '#ffe27a', size: 44 }); }
    if (!tut() && !KG.st.sete.foerste_salg) KG.trigger('foerste_salg');
  };

  /* v0.32 (Kaspers ønske 13/12): ikke plads i laden. Høsten bliver stående, og man får besked */
  G.ikkePlads = (x, y, r) => {
    KG.sfx.laast(); FX.text(x, y - 150, 'Kan ikke høstes', { size: 42, fill: '#ffb0a0', dur: 1.6 });
    FX.text(x, y - 100, 'Ikke plads i laden', { size: 34, fill: '#ffd0a0', dur: 1.6 });
    if (!G.sagtPlads || KG.time - G.sagtPlads > 6) { G.sagtPlads = KG.time; KG.say('Ups, ikke plads i laden. Sælg noget i laden, eller byg siloen større. Så kan du høste.'); }
    return r;
  };
  /* kan høsten være i laden? Bruges til et rødt udråbstegn over det, der er klar */
  G.pladsTil = (vare, n) => SIM.kanGemme(KG.st, vare, n);
  /* ---------- handlinger: Marken ---------- */
  G.harvest = (id) => {
    setIso('marken');
    const st = KG.st, d = KG.FIELD.plots[id], r = SIM.harvest(st, id, KG.now()); if (!r.ok) { if (r.why === 'plads') { const c = center(d); G.ikkePlads(c[0], c[1] - 50, r); } return r; }
    const c = center(d); KG.sfx.hoest(); G.farmer.hop = 1; walkPlot(d);
    G.sale(r.vare, r.n, r.moenter, c[0], c[1] - 50, r.bonus);
    G.nySort(r, c);
    const note = (s, say) => { FX.text(c[0], c[1] - 160, s, { size: 36, fill: '#ffd0a0', dur: 2 }); if (!tut() && say) KG.say(say); };
    if (r.bonus) { FX.text(c[0], c[1] - 160, 'Ekstra fra kløveren', { size: 36, fill: '#b9f2a0', dur: 2 }); if (!tut()) KG.say('Kløveren gav ekstra høst.'); }
    else if (r.traet) note('Træt jord. Halv høst', 'Jorden var træt. Du fik kun det halve.');
    else if (r.sick) note('Bladlus. Halv høst', 'Bladlusene spiste med. Du fik kun det halve.');
    else if (r.mh) { FX.text(c[0], c[1] - 160, 'Ekstra fra mariehønsene', { size: 36, fill: '#b9f2a0', dur: 2 }); if (!tut()) KG.say('Mariehønsene gav ekstra høst.'); }
    else if (r.uBier) note('Ingen bier. Halv høst', r.crop === 'jordbaer' ? 'Jordbærrene fik ikke besøg af bier. Du fik kun det halve.' : 'Blomsterne fik ikke besøg af bier. Du fik kun det halve.');
    /* V3.01 del A: asparges gror igen. Efter den sidste høst er bedet gammelt, og marken er fri */
    if (r.igen && !tut()) { FX.text(c[0], c[1] - 210, 'Gror igen', { size: 34, fill: '#b9f2a0', dur: 2 }); if (r.gen === 1) KG.say('Asparges gror igen af sig selv. Du skal ikke så.'); }
    if (r.gammelt) { FX.text(c[0], c[1] - 210, 'Bedet er gammelt', { size: 34, fill: '#ffd0a0', dur: 2.4 }); KG.say('Aspargesbedet er blevet gammelt. Nu er marken fri igen.'); }
    if (r.kompost) FX.text(c[0], c[1] - 210, 'Ny kompost', { size: 34, fill: '#e9d2a8', dur: 2 });
    if (!tut() && r.crop === 'kloever') KG.trigger('foerste_kloever');
    if (!tut() && r.crop === 'jordbaer') KG.trigger('jordbaer');
    KG.save(); if (tut()) KG.TUT.on('harvest', r);
    return r;
  };
  /* V3.01 del A: grav en flerårig afgrøde (asparges) op */
  G.graveOp = (id) => {
    setIso('marken');
    const st = KG.st, d = KG.FIELD.plots[id], r = SIM.graveOp(st, id); if (!r.ok) return r;
    const c = center(d); KG.sfx.tap(); walkPlot(d); G.farmer.hop = 1; FX.pop(c[0], c[1], '#e6c27a');
    KG.say('Bedet er gravet op. Nu kan du så noget nyt.'); KG.save(); return r;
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
    if (!tut()) KG.trigger('saa_' + crop);   // V3.01 del A: Vidste du-kort om den nye afgrøde
    if (r.egen) { FX.text(c[0], c[1] - 90, 'Egen såsæd', { size: 32, fill: '#ffe0c0', dur: 1.6 }); if (!G.said.egen) { G.said.egen = 1; KG.say('Du sår med din egen såsæd fra laden. Det er gratis.'); } }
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
    if (LIST[areaAt(x, y)] !== 'marken') return -1;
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
    if (SIM.plageRamt(st, 'p', id)) { G.plageTap('p', id); return; }
    if (SIM.vejrLaast(st, id)) { const V = KG.VEJR[st.vejr.id], c = G.plotPt(id); KG.sfx.laast(); FX.text(c[0], c[1] - 140, V.kort, { size: 40, dur: 1 }); KG.say(V.rammer); return; }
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
    /* V3.01 del A: æbletræerne siger det samme som før. Pære- og kirsebærtræer har deres egne ord */
    if (!tut()) {
      const A = KG.TRAE_ARTER[r.art || 'aeble'];
      KG.say(r.art && r.art !== 'aeble' ? (A.navn + 'et er plantet. ' + (r.sorter >= 2 || r.selv ? 'Bier giver flere ' : 'Plant en anden sort af samme slags, så får du flere ') + KG.CROPS[A.vare].navn.toLowerCase() + '.') : r.sorter >= 2 ? 'Nu har du to sorter. Så får du flere æbler.' : 'Æbletræet er plantet. Det skal vokse.');
      KG.trigger('aabn_frugthaven'); if (r.art) KG.trigger('plant_' + r.art);
    }
    KG.save(); if (tut()) KG.TUT.on('plant', r);
    return r;
  };
  G.pick = (slot) => {
    const st = KG.st, r = SIM.pick(st, slot, KG.now()); if (!r.ok) { if (r.why === 'plads') { const c = treePt(slot); G.ikkePlads(c[0], c[1] - 140, r); } return r; }
    const c = treePt(slot); KG.sfx.hoest(); G.farmer.hop = 1;
    G.sale(r.vare || 'aeble', r.n, r.moenter, c[0], c[1] - 140, r.pol >= 1);
    if (!tut()) G.nySort(Object.assign({ sort: st.trees[slot].sort }, r), [c[0], c[1] - 100]);
    if (r.udtjent) { FX.text(c[0], c[1] - 300, 'Træet er gået ud', { size: 40, fill: '#ffb0a0', dur: 2.8 }); KG.say('Det var æbletræets sidste høst. Det er blevet for gammelt og er gået ud. Fæld det, og plant et nyt.'); }
    else if (r.syg) { FX.text(c[0], c[1] - 300, 'Træet er blevet sygt', { size: 38, fill: '#ffb0a0', dur: 2.6 }); KG.say({ paere: 'Pæretræet har fået frugttræskræft. Det er en svamp.', kirsebaer: 'Kirsebærtræet har fået bakteriekræft. Det er en bakterie.' }[r.art] || 'Æbletræet har fået frugttræskræft. Det er en svamp.'); KG.say('Træet giver halvt, til du trykker på det og beskærer de syge grene.'); }   // V3.02: rigtig sygdom pr. træ (kirsebær får bakteriekræft)
    else if (r.gammel && !G.said['gammel' + slot]) { G.said['gammel' + slot] = 1; FX.text(c[0], c[1] - 300, 'Træet er ved at blive gammelt', { size: 34, fill: '#ffd0a0', dur: 2.4 }); }
    if (!tut() && r.pol < KG.REGLER.toSorter) { FX.text(c[0], c[1] - 250, 'Træet mangler en anden sort', { size: 34, fill: '#ffd0a0', dur: 2.2 }); if (!G.said['pol' + (r.art || '')]) { G.said['pol' + (r.art || '')] = 1; const A = KG.TRAE_ARTER[r.art || 'aeble']; KG.say(A.id === 'aeble' ? 'Æbletræet vil have en anden sort i nærheden. Så får du flere æbler.' : A.navn + 'et vil have en anden sort i nærheden. Så får du flere ' + KG.CROPS[A.vare].navn.toLowerCase() + '.'); } }
    KG.save(); if (tut()) KG.TUT.on('pick', r);
    return r;
  };
  G.tapTree = (slot) => {
    if (!allow('tree', slot)) { KG.sfx.laast(); return; }
    const st = KG.st, t = st.trees[slot]; SIM.treeTjek(st, slot, KG.now()); const v = SIM.treeView(st, t, KG.now());
    if (v.doed || (v.syg && !v.ready)) { KG.sfx.tap(); KG.open(KG.LAG.traeInfo(slot)); return; }   // v3.01: et sygt træ med æbler kan plukkes (halv høst)
    if (SIM.plageRamt(st, 't', slot) && !v.ready) { G.plageTap('t', slot); return; }
    if (!t.sort) { KG.sfx.tap(); KG.open(KG.LAG.trae(slot)); if (tut()) KG.TUT.on('menu'); }
    else if (v.ready) { const r = G.pick(slot); if (r && r.why === 'plads' && !tut()) KG.open(KG.LAG.traeInfo(slot)); }   // V3.04: fuld lade, så kan træet sælges her
    else { KG.sfx.tap(); KG.open(KG.LAG.traeInfo(slot)); }
  };

  /* v0.26: beskær et sygt træ, fæld et gammelt eller dødt træ, fjern en gammel busk */
  G.beskaer = (slot) => {
    const st = KG.st, r = SIM.beskaer(st, slot, KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'raad') KG.say('Du har ikke mønter nok.'); return r; }
    const c = treePt(slot); KG.sfx.hoest(); FX.pop(c[0], c[1] - 120, '#b9f2a0'); G.farmer.hop = 1;
    KG.say('Træet er beskåret. Nu er det raskt igen.'); KG.save(); return r;
  };
  G.faeld = (slot) => {
    const st = KG.st, r = SIM.faeld(st, slot); if (!r.ok) return r;
    const c = treePt(slot); KG.sfx.tap(); FX.pop(c[0], c[1] - 40, '#e6c27a'); G.farmer.hop = 1;
    KG.say(r.moenter ? 'Træet er solgt. Nu kan du plante et nyt.' : 'Træet er fældet. Nu kan du plante et nyt.'); if (r.moenter) { FX.fly('coin', c[0], c[1] - 80, 3, r.moenter); FX.text(c[0] + 90, c[1] - 110, '+' + KG.fmt(r.moenter), { icon: 'coin', fill: '#ffe27a', size: 44 }); } KG.save(); return r;
  };
  G.fjernBusk = (slot) => {
    const st = KG.st, r = SIM.fjernBusk(st, slot); if (!r.ok) return r;
    const c = buskPt(slot); KG.sfx.tap(); FX.pop(c[0], c[1] - 30, '#e6c27a'); G.farmer.hop = 1;
    KG.say(r.moenter ? 'Busken er solgt. Nu kan du plante en ny.' : 'Busken er gravet op. Nu kan du plante en ny.'); if (r.moenter) { FX.fly('coin', c[0], c[1] - 60, 3, r.moenter); FX.text(c[0] + 90, c[1] - 90, '+' + KG.fmt(r.moenter), { icon: 'coin', fill: '#ffe27a', size: 44 }); } KG.save(); return r;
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
    const st = KG.st, sort = st.buske[slot].sort, r = SIM.pickBusk(st, slot, KG.now()); if (!r.ok) { if (r.why === 'plads') { const c = buskPt(slot); G.ikkePlads(c[0], c[1] - 80, r); } return r; }
    const c = buskPt(slot); KG.sfx.hoest(); G.farmer.hop = 1;
    G.sale(r.vare, r.n, r.moenter, c[0], c[1] - 80, r.bier);
    if (r.udtjent) { FX.text(c[0], c[1] - 220, 'Busken er gået ud', { size: 38, fill: '#ffb0a0', dur: 2.8 }); KG.say('Det var buskens sidste høst. Den er blevet for gammel og er gået ud. Grav den op, og plant en ny.'); }
    else if (!r.bier && !G.said.buskbi) { G.said.buskbi = 1; KG.say('Et bistade giver flere bær.'); }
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
  /* hvor bor dyrene? Løbeænderne går på Marken, resten bor i Skovkanten */
  const flokSted = (id) => (id === 'loebeaender' ? ['marken', KG.ANDER] : ['skovkanten', KG.WOODS[id]]);
  G.flokSted = flokSted;
  const flokPt = (id) => { const f = flokSted(id); setIso(f[0]); const w = f[1]; return ISO.iso(w.gx + w.w / 2, w.gy + w.d / 2); };
  G.flokPt = flokPt;
  G.collect = (id) => {
    const st = KG.st, r = SIM.collect(st, id, KG.now()); if (!r.ok) { if (r.why === 'plads') { const c = flokPt(id); G.ikkePlads(c[0], c[1] - 80, r); } return r; }
    const c = flokPt(id); KG.sfx.hoest(); G.farmer.hop = 1;
    if (r.vare) G.sale(r.vare, r.n, r.moenter, c[0], c[1] - 80, false);
    if (r.goedning) { FX.text(c[0], c[1] - 190, '+' + r.goedning + ' gødning til jorden', { size: 34, fill: '#e9d2a8', dur: 2.2 }); if (!G.said.goed) { G.said.goed = 1; KG.say(KG.DYR[id].navn + ' gav gødning. Den løfter en træt mark.'); } }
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
    if (SIM.plageRamt(st, 'd', id) && v.state !== 'klar') { G.plageTap('d', id); return; }
    if (v.gemt) { KG.sfx.tap(); KG.say(KG.DYR[id].navn + ' gemmer sig, fordi ræven kom. De kommer snart frem igen.'); return; }
    if (v.state === 'klar') G.collect(id);
    else if (v.state === 'sulten' && v.kan) G.feed(id);
    else if (st.niveau < (KG.DYR[id].niveau || 1)) { KG.sfx.laast(); KG.say(KG.DYR[id].navn + ' får du på niveau ' + KG.DYR[id].niveau + '.'); }
    else { KG.sfx.tap(); KG.open(KG.LAG.dyr(id)); }
  };
  G.claimVed = (key) => {
    const st = KG.st, r = SIM.claimVed(st, key, KG.now()); if (!r.ok) return r;
    setIso('skovkanten'); const p = key === 'log' ? KG.WOODS.ved : KG.WOODS.hotel, c = ISO.iso(p[0], p[1]);
    KG.sfx.blad(); FX.fly('kloeverblad', c[0], c[1] - 80, r.n, r.n); FX.text(c[0], c[1] - 140, '+' + r.n, { icon: 'kloeverblad', fill: '#b9f2a0' });
    KG.trigger('doedt_ved'); KG.save(); return r;
  };

  /* v0.29b (Kaspers ønske 12/12): honningen tages med biavlerdragten. Uden den åbner butikken med dragten */
  G.tagHonning = () => {
    const st = KG.st, now = KG.now(), r = SIM.tagHonning(st, now);
    if (!r.ok) {
      if (r.why === 'plads') { setIso('frugthaven'); const O = KG.ORCHARD, c = ISO.iso(O.bistade[0], O.bistade[1]); G.ikkePlads(c[0], c[1] - 120, r); }
      else if (r.why === 'dragt') { KG.sfx.laast(); KG.say('Bierne har lavet honning. Du skal have en biavlerdragt for at tage den, så bierne ikke stikker. Køb den i butikken.'); const B = KG.LAG.butik(); B.fane = 'ting'; B.pick = 'biavler'; KG.open(B); }
      else if (r.why === 'ingen') { KG.sfx.tap(); KG.say('Bierne samler nektar i blomsterne. Honningen er klar om ' + KG.sigTid(Math.ceil(SIM.honningLeft(st, now) / 1000)) + '.'); }
      return r;
    }
    setIso('frugthaven'); const O = KG.ORCHARD, c = ISO.iso(O.bistade[0], O.bistade[1]);
    KG.sfx.hoest(); G.farmer.hop = 1; SIM.sidstGemt = r.gemt; G.sale('honning', r.n, r.moenter, c[0], c[1] - 120, true);
    if (!G.said.honning) { G.said.honning = 1; KG.say('Honning! Den ligger i laden. I bageriet kan du lave honningkager af den.'); }
    KG.save(); return r;
  };

  /* ---------- powerups og opgaver ---------- */
  G.usePower = (id) => {
    const st = KG.st, r = SIM.usePower(st, id, areaId(), KG.now());
    if (!r.ok) { KG.sfx.laast(); if (r.why === 'intet') KG.say(id === 'regnsky' ? 'Regnskyen virker kun på det, der vokser. Der vokser ikke noget her lige nu. Så noget først, eller gå hen til et andet sted på gården.' : 'Der vokser ikke noget her lige nu.'); else if (r.why === 'ingen_lus') KG.say('Der er ingen bladlus lige nu. Gem æsken, til de kommer.'); return r; }
    const cx = KG.LW / 2;
    if (id === 'regnsky') { G.rain = 1.6; KG.sfx.blad(); KG.say('Regnskyen. Alt, der vokser her, bliver klar med det samme.'); }
    else if (id === 'kasse') { KG.sfx.koeb(); G.sale('kartoffel', r.n, r.moenter, cx, 520, true); KG.say('En kasse med ti kartofler. De ligger nu i laden.'); }
    else if (id === 'mariehoens') { KG.sfx.rigtigt(); FX.text(cx, 420, 'Mariehønsene spiser bladlusene', { size: 48, fill: '#ffd0d0', dur: 2.4 }); KG.say('Mariehønsene flyver ud over markerne og spiser bladlusene.'); }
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

  /* piletasterne: kameraet flyver hen til nabo-området i den retning (dx, dy) */
  G.go = (dx, dy) => {
    if (KG.top() || tut()) return;
    const g = GRID[areaId()], to = LIST.findIndex((id) => GRID[id][0] === g[0] + dx && GRID[id][1] === g[1] + (dy || 0));
    if (to < 0) { G.bump = (dx || 0) * 0.25; KG.sfx.laast(); return; }
    G.flyTo(to); KG.sfx.tap();
  };
  /* v0.22: flyv hen til et punkt på skærmen (Ottos guider bruger det til folde, der ligger uden for billedet) */
  G.flyToScreen = (sx, sy, z) => {
    const c = wcam(); if (c === TUTW) return;
    const w = S2W(sx, sy); G.fling = null; c.tz = null;
    G.fly = { t: 0, x0: c.cx, y0: c.cy, z0: c.z, x1: w[0], y1: w[1], z1: z || Math.max(1, c.z) };
  };
  G.flyTo = (i, z) => {
    const c = wcam(); if (c === TUTW) return;
    G.fling = null; c.tz = null;
    const m = fokusOf(LIST[i]);
    G.fly = { t: 0, x0: c.cx, y0: c.cy, z0: c.z, x1: m[0], y1: m[1], z1: z || Math.max(1, c.z) };
  };

  /* lidt skov i kanten af hvert område (v0.9: færre træer end før) */
  function sideTrees(items, seed, snow, egne) {
    const id = G.isoArea, rnd = KG.rng(seed), half = LWa(id) / 2, ky = Ha(id) / KG.H;
    const spots = egne || [[-1.02, 250], [-0.9, 990], [1.0, 260], [0.86, 1000]];
    spots.forEach((s, i) => {
      const w = W2S(id, half + s[0] * half, s[1] * ky + 40), g = ISO.inv(w[0], w[1]);
      items.push(i % 3 === 2 ? { n: 'pine', p: { seed: i + seed, snow }, gx: g[0], gy: g[1] } : { n: 'tree', p: { kind: i % 2 ? 'skov' : 'skov2', seed: i + Math.floor(rnd() * 3), snow, fruit: false, blossom: false }, gx: g[0], gy: g[1] });
    });
  }

  /* ---------- Marken ---------- */
  function lockedOutline(ctx, d) { lockedOutlines(ctx, [d]); }
  /* V3.01 del H: alle låste marker tegnes som én sti med én udfyldning og én stiplet streg. Før fik hver af de op til
     37 låste marker sin egen, og det var det, der gjorde Marken langsom at tegne (test_play: 20 ms pr. billede) */
  function lockedOutlines(ctx, liste) {
    if (!liste.length) return;
    ctx.save(); ctx.beginPath();
    for (const d of liste) {
      const a = ISO.iso(d.gx, d.gy), b = ISO.iso(d.gx + d.w, d.gy), c = ISO.iso(d.gx + d.w, d.gy + d.d), e = ISO.iso(d.gx, d.gy + d.d);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(e[0], e[1]); ctx.closePath();
    }
    ctx.fillStyle = 'rgba(255,250,220,.16)'; ctx.fill();
    ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,250,225,.75)'; ctx.stroke(); ctx.restore();
  }
  /* pynt, man har købt, står på sin faste plads. Juletræet kun i december */
  function pyntItems(items, omr, snow) {
    const st = KG.st;
    for (const it of KG.PYNT) if (it.omraade === omr && SIM.has(st, it.id) && (!it.jul || KG.XMAS)) {
      /* v0.29: pynt på Gården står på en plads på skærmen (som husene), resten på en plads i området */
      const g = it.skaerm ? atScreen(it.skaerm[0], it.skaerm[1]) : it.sted;
      const k = it.k ? it.k : it.id === 'juletrae' ? 1.1 : it.id === 'hundehus' ? 0.65 : it.art.name === 'kat' ? 0.75 : it.art.name === 'hund' ? 0.75 : it.skaerm ? 0.9 : 1;
      items.push({ n: it.art.name, p: Object.assign({}, it.art.params, it.art.name === 'pynt' ? { snow } : { nisse: KG.XMAS, flip: it.id === 'hund_plet' || it.id === 'kat_graa' }), gx: g[0], gy: g[1], k });
    }
  }
  /* gårdnissen løber rundt om Marken i december. Tryk på ham, så hopper han */
  function nissePos(t) {
    const F = KG.FIELD, W = F.plots.reduce((m, d) => Math.max(m, d.gx + d.w), 0) + 1.0, D = F.strips[1].gy + 1.6, x0 = -1.6, y0 = -1.9;
    const per = 2 * ((W - x0) + (D - y0)), u = ((t * 0.9) % per + per) % per;
    if (u < W - x0) return [x0 + u, y0, 1];
    if (u < (W - x0) + (D - y0)) return [W, y0 + u - (W - x0), 1];
    if (u < 2 * (W - x0) + (D - y0)) return [W - (u - (W - x0) - (D - y0)), D, -1];
    return [x0, D - (u - 2 * (W - x0) - (D - y0)), -1];
  }
  function nisseItem(items, t) {
    const p = nissePos(t), hop = G.nisseHop > 0 ? Math.abs(Math.sin(G.nisseHop * 10)) * 30 : 0;
    items.push({ n: 'nisse', p: { step: Math.floor(t * 8) % 4, flip: p[2] < 0 }, gx: p[0], gy: p[1], z: hop, k: 1.3 });
  }
  function netOver(ctx, d) {
    const z = 0.9, a = ISO.iso(d.gx, d.gy, 0), b = ISO.iso(d.gx + d.w, d.gy, 0), c = ISO.iso(d.gx + d.w, d.gy + d.d, 0), e = ISO.iso(d.gx, d.gy + d.d, 0), up = 34 * ISO.K * z;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.4 * ISO.K;
    ctx.beginPath(); ctx.moveTo(a[0], a[1] - up); ctx.lineTo(b[0], b[1] - up); ctx.lineTo(c[0], c[1] - up); ctx.lineTo(e[0], e[1] - up); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i < 6; i++) { const f = i / 6; ctx.moveTo(a[0] + (e[0] - a[0]) * f, a[1] + (e[1] - a[1]) * f - up); ctx.lineTo(b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f - up); ctx.moveTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - up); ctx.lineTo(e[0] + (c[0] - e[0]) * f, e[1] + (c[1] - e[1]) * f - up); }
    [a, b, c, e].forEach((q) => { ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0], q[1] - up); });
    ctx.globalAlpha = 0.55; ctx.stroke(); ctx.restore();
  }
  /* v0.29: ændernes stier. Søjler: græsset til venstre og mellem markerne. Rækker: gangene mellem markrækkerne */
  let andNet = null;
  const andNetOf = () => {
    if (andNet) return andNet;
    const F = KG.FIELD, S = 1.8, xs = [-2.9, -1.7, -0.25, 2.0, 4.25, 6.5], ys = [];
    const R = F.rows; ys.push(R[0] - 0.4); for (let k = 0; k + 1 < R.length; k++) ys.push((R[k] + S + R[k + 1]) / 2);
    const P = []; ys.forEach((y, j) => xs.forEach((x, i) => P.push({ i, j, gx: x, gy: y })));
    /* græsset ved ænderhuset har et par punkter mere, så flokken tit er der */
    const A = KG.ANDER; P.push({ i: 0, j: -1, gx: A.gx + 0.4, gy: A.gy + 0.6, hjem: true }, { i: 1, j: -1, gx: A.gx + 1.4, gy: A.gy + 1.6, hjem: true });
    P.forEach((p, a) => { p.nab = []; P.forEach((q, b) => { if (a !== b && Math.hypot(p.gx - q.gx, p.gy - q.gy) < 3.6) p.nab.push(b); }); });
    return (andNet = P);
  };
  const andHash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const andState = [];
  /* v0.35 (Kaspers ønske 13/12): ænderne sitrede, fordi deres tur blev nulstillet hver gang de holdt pause.
     Nu går de roligt fra plet til plet mellem rækkerne, snupper snegle, holder en kort pause og går videre.
     Hver plet har sin egen lille forskydning bagt ind, så de aldrig hopper */
  function andPos(i, t) {
    const P = andNetOf(), V = 0.5;
    let s = andState[i];
    if (!s || t < s.t0 - 30) { const h = P.findIndex((p) => p.hjem) + (i % 2); s = andState[i] = { node: h, a: { gx: P[h].gx, gy: P[h].gy }, b: { gx: P[h].gx, gy: P[h].gy }, t0: t, dur: 0.01, vent: andHash(i + 5, 1) * 2, step: i * 17, flip: false }; }
    while (t >= s.t0 + s.dur + s.vent) {
      const nab = P[s.node].nab, nxt = nab[Math.floor(andHash(i + 1, ++s.step) * nab.length)], B = P[nxt];
      const start = s.t0 + s.dur + s.vent;
      s.a = s.b; s.b = { gx: B.gx + (andHash(i, s.step) - 0.5) * 0.7, gy: B.gy + (andHash(i + 9, s.step) - 0.5) * 0.5 }; s.node = nxt;
      s.t0 = start; s.dur = Math.max(0.8, Math.hypot(s.b.gx - s.a.gx, s.b.gy - s.a.gy) / V);
      s.vent = andHash(i + 7, s.step) < 0.5 ? 0.6 + 2.2 * andHash(i + 3, s.step) : 0.1;   // pause: den snupper en snegl
      const dx = (s.b.gx - s.a.gx) - (s.b.gy - s.a.gy); if (Math.abs(dx) > 0.05) s.flip = dx < 0;
    }
    const u = Math.max(0, Math.min(1, (t - s.t0) / s.dur)), e = u * u * (3 - 2 * u), gaar = u > 0 && u < 1;
    const gx = s.a.gx + (s.b.gx - s.a.gx) * e, gy = s.a.gy + (s.b.gy - s.a.gy) * e;
    /* vralten kun mens den går, et lille nik når den står og spiser */
    const vral = gaar ? Math.sin(t * 9 + i) * 0.025 : 0;
    return { gx: gx + vral, gy, flip: !!s.flip, spiser: !gaar && Math.sin(t * 3 + i * 2) > 0.6 };
  }
  function drawMarken(ctx, t, live) {
    setIso('marken');
    const st = KG.st, now = KG.now(), F = KG.FIELD, items = [], snow = KG.SNE;
    sideTrees(items, 11, snow);
    for (let i = 0; i < 11; i++) items.push({ n: 'bush', p: { seed: i, snow }, gx: -0.8 + i * 0.95, gy: -2.5 + (i % 2) * 0.12 });
    const laast = [];
    F.plots.forEach((d) => {
      const p = st.plots[d.id];
      if (!p.open) { laast.push(d); return; }
      const v = SIM.plotView(st, p, now);
      if (G.soil[d.id] == null) G.soil[d.id] = p.soil;
      R.plotItems(items, d, G.soil[d.id], v.crop, v.stage, v.sick, t, d.id, { sort: p.sort, traet: p.traet });
      if ((v.crop === 'kloever' || v.crop === 'jordbaer') && v.stage === 3 && d.id % 3 === 0) R.flyers(items, 'bee', 1, d.gx + 0.9, d.gy + 0.9, 0.7, t, d.id * 3);
    });
    F.strips.forEach((d) => {
      const s = st.strips[d.id];
      if (!s.open) { laast.push(d); return; }
      const v = SIM.stripView(st, s, now);
      R.plotItems(items, d, 0.8, v.on ? 'blomst' : null, v.stage, false, t, d.id + 7);
      if (v.bloom) { R.flyers(items, 'bee', SIM.has(st, 'bistade') ? 2 : 1, d.gx + d.w / 2, d.gy + d.d / 2, 2.2, t, d.id * 5 + 1); R.flyers(items, 'butterfly', 2, d.gx + d.w / 2, d.gy + d.d / 2, 2.6, t * 0.7, d.id * 9 + 2); }
    });
    lockedOutlines(ctx, laast);
    /* løbeænderne går i en lille flok ved siden af markerne (v0.12) */
    if (dyrSynlig('loebeaender')) {
      const A = KG.ANDER, n = st.dyr.loebeaender.n;
      /* v0.28 (Kaspers ønske 11/12): intet hegn om løbeænderne, kun et lille hus */
      items.push({ n: 'coop', p: { snow }, gx: A.hus[0], gy: A.hus[1], k: 0.6 });
      /* v0.29 (Kaspers ønske 12/12): ænderne går frit rundt mellem markerne og spiser snegle. Hver and går fra punkt til punkt
         i et net af stier (græsset til venstre og gangene mellem rækkerne), holder en lille pause og vælger et nyt nabopunkt */
      if (!SIM.raevGemt(st, 'loebeaender', now)) for (let i = 0; i < n; i++) { const q = andPos(i, t); items.push({ n: 'loebeand', p: { flip: q.flip, seed: i, nisse: KG.XMAS }, gx: q.gx, gy: q.gy, k: 0.85 }); }
    }
    bygItems(items, 'marken', t);
    midlerItems(items, 'marken');
    if (SIM.has(st, 'kompost')) items.push({ n: 'compost', p: {}, gx: 15.4, gy: 10.0 });
    if (SIM.has(st, 'bistade')) { items.push({ n: 'beehive', p: {}, gx: -1.4, gy: 10.3 }); R.flyers(items, 'bee', 1, -1.2, 10.5, 0.5, t * 1.2, 31); }
    if (snow) items.push({ n: 'snowman', p: {}, gx: 15.2, gy: -1.0 });
    pyntItems(items, 'marken', snow);
    if (KG.XMAS && !tut()) nisseItem(items, t);
    raevItems(items, 'marken', t);
    if (KG.NATUR_UI) KG.NATUR_UI.items(items, 'marken', t);   // V3.01: naturprojekter og sten
    gaestItems(items, t); farmerItem(items, t);
    R.scene(ctx, items);
    /* insektnet over kålen */
    if (SIM.bygLvl(st, 'insektnet', now)) F.plots.forEach((d) => {
      if (st.plots[d.id].crop !== 'kaal') return;
      /* dybde v0: det malede insektnet (mark_insektnet.png) ligger oven på kålen. Ellers den gamle tegning */
      if (KG.DYBDE && KG.DYBDE.aktiv('insektnet', { w: d.w, d: d.d })) { const c = ISO.iso(d.gx, d.gy); KG.put(ctx, 'insektnet', { w: d.w, d: d.d }, c[0], c[1], ISO.K); }
      else netOver(ctx, d);
    });
    if (!live) return;
    flokUI(ctx, 'loebeaender', Math.sin(t * 3.2) * 5, now);
    if (KG.HAENDER_UI) KG.HAENDER_UI.over(ctx, t);
    bygUI(ctx, t, 'marken');
    raevUI(ctx, t, 'marken');
    if (KG.XMAS && !tut()) { const p = nissePos(t), c = ISO.iso(p[0], p[1]); KG.Z(c[0] - 60, c[1] - 150 * ISO.K / 3, 120, 160 * ISO.K / 3, () => { G.nisseHop = 0.6; KG.sfx.tap(); KG.say('Hej! Jeg er gårdnissen. Glædelig jul!'); }, 'nisse'); }

    /* plus på de marker, der kan købes (tegnes først, så de ikke dækker urene) */
    const bob = Math.sin(t * 3.2) * 5;
    let nextId = -1;
    F.plots.forEach((d) => { if (!st.plots[d.id].open && nextId < 0) nextId = d.id; });
    if (!tut()) F.plots.forEach((d) => {
      if (st.plots[d.id].open) return;
      const c = center(d), next = d.id === nextId;
      KG.plusBtn(ctx, c[0], c[1], () => G.tapPlot(d.id), 'koebmark' + d.id, 30);
      if (next) {
        const pr = SIM.plotPrice(st), nv = SIM.plotNiveau(st);
        if (nv) { ui.pill(ctx, c[0] - 105, c[1] + 46, 210, 58, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] - 60, c[1] + 75, 44, 44); ui.text(ctx, c[0] + 16, c[1] + 77, 'Niv. ' + nv, 30, { fill: KG.COL.ink, weight: 700 }); }
        else if (pr) { const w = Math.max(210, (KG.priceW ? KG.priceW(ctx, pr, 32) : 240) + 50); ui.pill(ctx, c[0] - w / 2, c[1] + 46, w, 58, { gold: false }); KG.price(ctx, c[0], c[1] + 76, pr, 32); }
      }
    });
    /* over hver åben mark: ur, høstboble eller advarsel og ormemåleren */
    F.plots.forEach((d) => {
      const p = st.plots[d.id], c = center(d);
      KG.mark('plot' + d.id, c[0], c[1]);
      if (!p.open) return;
      const v = SIM.plotView(st, p, now), by = c[1] - 150;
      small(ctx, c[0], c[1] - 96, 0.78, () => ui.wormbar(ctx, 0, 0, G.soil[d.id], 160));
      if (SIM.markStjerne && SIM.markStjerne(st, p)) KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] + 86, c[1] - 98, 42, 42);   // V3.01: sund jord
      if (v.ready) { const fuld = !G.pladsTil(SIM.vareOf(p.crop, KG.SORT[p.sort] || KG.SORTER[p.crop][0]), SIM.yieldOf(st, p, KG.now())); small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, v.crop); if (v.sick || fuld) ui.warn(ctx, 52, -30, 24); }); KG.ZC(c[0], by, 64, () => G.tapPlot(d.id), 'klar' + d.id); }
      else if (v.crop && v.sick) { ui.warn(ctx, c[0], by + bob, 30); KG.ZC(c[0], by, 50, () => G.tapPlot(d.id), 'lus' + d.id); }
      else if (v.crop) small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
      plageMark(ctx, t, 'p', d.id, c[0], c[1] - 250);
      vejrMark(ctx, t, d, c);
      if (KG.HAENDER_UI) KG.HAENDER_UI.mark(ctx, t, d, c);   // V3.01: ukrudt og snegle
    });
    F.strips.forEach((d) => {
      const s = st.strips[d.id], c = center(d);
      KG.mark('stribe' + d.id, c[0], c[1]);
      if (!s.open) { if (!tut()) { KG.plusBtn(ctx, c[0], c[1], () => G.tapStrip(d.id), 'koebstribe' + d.id, 24); } return; }
      const v = SIM.stripView(st, s, now), by = c[1] - 100;
      if (v.blade > 0) { small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, 'kloeverblad'); if (v.blade > 1) ui.badge(ctx, 40, -34, v.blade, 22); }); KG.ZC(c[0], by, 64, () => G.tapStrip(d.id), 'blad' + d.id); }
      else if (v.on && !v.bloom) small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    });
    const sp = ISO.iso(10.2, 2.6); KG.mark('bod', sp[0], sp[1] - 90);
    if (KG.NATUR_UI) KG.NATUR_UI.ui(ctx, t, 'marken');
  }

  /* ---------- Frugthaven ---------- */
  /* pynt i siderne ud fra skærmpunkter: (andel af halv bredde, y) */
  const atScreen = (fx, y) => { const w = W2S(G.isoArea, KG.LW / 2 + fx * KG.LW / 2, y); return ISO.inv(w[0], w[1]); };
  /* v0.29 (Kaspers ønske 12/12): man skal kunne se, hvor gamle og slidte træerne og buskene er.
     Et gammelt træ bliver mat og brunligt, og en lille bjælke under det viser, hvor meget det giver nu */
  const slidFilter = (alder, busk) => {
    const A = KG.REGLER[busk ? 'alderBusk' : 'alderTrae'], x = alder >= 1 ? 0 : Math.min(1, (1 - alder) / (1 - A.min));
    return x > 0 ? 'sepia(' + (x * 0.55).toFixed(2) + ') saturate(' + (1 - x * 0.5).toFixed(2) + ') brightness(' + (1 - x * 0.18).toFixed(2) + ')' : null;
  };
  function alderBar(ctx, x, y, alder, busk) {
    const A = KG.REGLER[busk ? 'alderBusk' : 'alderTrae'], f = Math.max(0, Math.min(1, (alder - A.min) / (1 - A.min))), w = busk ? 90 : 120, h = 16;
    const col = alder >= 1 ? '#5cb646' : alder >= 0.75 ? '#a8c640' : alder >= 0.5 ? '#e8a030' : '#d6453a';
    ctx.save(); ctx.globalAlpha *= 0.92;
    ctx.fillStyle = 'rgba(40,30,20,0.55)'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, 10); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, Math.max(h, w * f), h, 8); ctx.fill();
    ctx.restore();
  }
  function drawFrugthaven(ctx, t, live) {
    setIso('frugthaven');
    const st = KG.st, now = KG.now(), O = KG.ORCHARD, items = [], snow = KG.SNE, open = !!st.omraader.frugthaven;
    sideTrees(items, 23, snow);
    for (let i = 0; i < 9; i++) items.push({ n: 'bush', p: { seed: i + 4, snow }, gx: -1.6 + i * 0.95, gy: -4.4 + (i % 2) * 0.12 });   // V3.04: hækken er rykket om bag den tredje række træer
    /* vinmarken til venstre med roser for enden af rækkerne (kun pynt indtil videre) */
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const g = atScreen(-0.92 + i * 0.08 + r * 0.045, 430 + r * 130 + i * 22); items.push({ n: i === 0 ? 'rose' : 'vine', p: { seed: r * 4 + i }, gx: g[0], gy: g[1] }); }
    /* blomstereng til højre */
    /* 0.2c: flyttet op til højre, så den ikke ligger ind over træernes bede */
    { const g = atScreen(0.7, 300); R.plotItems(items, { gx: g[0] - 0.8, gy: g[1] - 0.8, w: 1.6, d: 1.6 }, 0.8, 'blomst', 3, false, t, 41); }
    O.slots.forEach((s) => {
      const tr = st.trees[s.id], v = SIM.treeView(st, tr, now);
      const B = O.bed || 1; items.push({ n: 'plot', p: { w: B, d: B, soil: 0.7 }, gx: s.gx - B / 2, gy: s.gy - B / 2, flat: true });
      if (!tr.sort) return;
      /* v0.26: et dødt træ ligger som en væltet stamme, til det bliver fældet */
      if (v.doed) { items.push({ n: 'log', p: {}, gx: s.gx, gy: s.gy, k: 0.9 }); return; }
      const k = v.stage === 0 ? 0.55 : v.stage === 1 ? 0.85 : 1.2;
      items.push({ n: 'tree', p: { kind: tr.sort, fruit: v.stage === 3, blossom: !!v.blossom, snow, seed: s.id }, gx: s.gx, gy: s.gy, k, filter: slidFilter(v.alder, false) });
    });
    O.buske.forEach((s) => {
      const bu = st.buske[s.id], v = SIM.buskView(st, bu, now);
      const BB = O.buskBed || [0.7, 0.7]; R.plotItems(items, { gx: s.gx - BB[0] / 2, gy: s.gy - BB[1] / 2, w: BB[0], d: BB[1] }, 0.9, null);   // V3.02: aflange bede som Geminis markflader
      if (!bu.sort) return;
      items.push({ n: 'berrybush', p: { kind: bu.sort, stage: v.doed ? 1 : v.stage, snow, seed: s.id }, gx: s.gx, gy: s.gy, k: v.doed ? 1.05 : 1.25, filter: v.doed ? 'grayscale(0.9) sepia(0.6) brightness(0.62)' : slidFilter(v.alder, true) });
    });
    if (SIM.has(st, 'bistade')) { items.push({ n: 'beehive', p: {}, gx: O.bistade[0], gy: O.bistade[1] }); if (open) R.flyers(items, 'bee', 3, O.bistade[0], O.bistade[1], 2.6, t, 3);
      /* V3.18: de ekstra bistader står ved siden af det første */
      if (KG.BISTADER) for (let i = 0; i < SIM.bistader(st) - 1; i++) { const q = KG.BISTADER.plads[i]; if (q) items.push({ n: 'beehive', p: {}, gx: O.bistade[0] + q[0], gy: O.bistade[1] + q[1] }); } }
    if (open) { pyntItems(items, 'frugthaven', snow); bygItems(items, 'frugthaven', t); midlerItems(items, 'frugthaven'); }
    else if (open && SIM.treeSorts(st) >= 2) R.flyers(items, 'bee', 1, O.bistade[0], O.bistade[1], 2.4, t, 3);
    if (open && KG.NATUR_UI) KG.NATUR_UI.items(items, 'frugthaven', t);   // V3.01
    if (open) gaestItems(items, t); farmerItem(items, t);
    R.scene(ctx, items);
    if (!live) return;
    if (!open) { lockOverlay(ctx, 'frugthaven'); return; }
    bygUI(ctx, t, 'frugthaven');
    const bob = Math.sin(t * 3.2) * 5, firstFree = st.trees.findIndex((x) => !x.sort), K = ISO.K;
    O.slots.forEach((s) => {
      const tr = st.trees[s.id], v = SIM.treeView(st, tr, now), c = ISO.iso(s.gx, s.gy);
      KG.mark('trae' + s.id, c[0], c[1] - 30);
      if (!tr.sort) {
        if (!tut() || KG.TUT.allow('tree', s.id)) { KG.plusBtn(ctx, c[0], c[1] - 10, () => G.tapTree(s.id), 'plant' + s.id, 40); }
        return;
      }
      if (v.doed) {
        KG.Z(c[0] - 40 * K, c[1] - 40 * K, 80 * K, 60 * K, () => G.tapTree(s.id), 'trae_tap' + s.id);
        small(ctx, c[0], c[1] - 50 * K + bob, 0.8, () => KG.putFit(ctx, 'icon', { kind: 'hammer' }, 0, 0, 70, 70));
        return;
      }
      const top = c[1] - K * (v.stage === 0 ? 46 : v.stage === 1 ? 70 : 100);
      KG.Z(c[0] - 34 * K, top, 68 * K, c[1] - top + 20, () => G.tapTree(s.id), 'trae_tap' + s.id);
      /* v0.26: sygt træ (kræft) får et rødt mærke. Tryk og beskær det, så giver det fuld høst igen */
      if (v.syg) { const my = top + 40 * K; ctx.save(); ctx.fillStyle = '#d6453a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(c[0] + 40 * K, my, 26 + Math.sin(t * 5) * 3, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(c[0] + 40 * K - 4, my - 15, 8, 18); ctx.fillRect(c[0] + 40 * K - 4, my + 7, 8, 8); ctx.restore(); }
      if (v.stage >= 2) alderBar(ctx, c[0], c[1] + 24 * K, v.alder, false);
      if (v.ready) { const tv = SIM.traeVare(tr.sort), fuld = !G.pladsTil(tv, SIM.pickYield(st, st.trees[s.id])); small(ctx, c[0], top - 30 + bob, 0.9, () => { ui.ready(ctx, 0, 0, tv); if (fuld) ui.warn(ctx, 52, -30, 24); }); KG.ZC(c[0], top - 30, 64, () => G.tapTree(s.id), 'pluk' + s.id); }
      else small(ctx, c[0], top - 6, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
      plageMark(ctx, t, 't', s.id, c[0], top - 130);
    });
    const firstBusk = st.buske.findIndex((x) => !x.sort);
    O.buske.forEach((s) => {
      const bu = st.buske[s.id], v = SIM.buskView(st, bu, now), c = ISO.iso(s.gx, s.gy);
      KG.mark('busk' + s.id, c[0], c[1] - 20);
      if (!bu.sort) { if (!tut()) { KG.plusBtn(ctx, c[0], c[1] - 8, () => G.tapBusk(s.id), 'buskplads' + s.id, 26); } return; }
      const top = c[1] - K * (v.stage === 0 ? 30 : 46);
      KG.Z(c[0] - 26 * K, top, 52 * K, c[1] - top + 16, () => G.tapBusk(s.id), 'busk_tap' + s.id);
      if (v.doed) { small(ctx, c[0], top - 20 + bob, 0.7, () => KG.putFit(ctx, 'icon', { kind: 'hammer' }, 0, 0, 70, 70)); return; }   // v0.34: gået ud, grav op
      if (bu.gen) alderBar(ctx, c[0], c[1] + 18 * K, v.alder, true);
      if (v.ready) { const fuld = !G.pladsTil(bu.sort, SIM.buskYield(st, bu)); small(ctx, c[0], top - 30 + bob, 0.8, () => { ui.ready(ctx, 0, 0, bu.sort); if (fuld) ui.warn(ctx, 52, -30, 24); }); KG.ZC(c[0], top - 30, 60, () => G.tapBusk(s.id), 'buskpluk' + s.id); }
      else small(ctx, c[0], top - 8, 0.7, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    });
    /* v0.29b: honning ved bistadet. Krukken over bistadet, når der er honning, ellers et ur */
    if (SIM.has(st, 'bistade')) {
      const O = KG.ORCHARD, c = ISO.iso(O.bistade[0], O.bistade[1]), n = SIM.honningKlar(st, now), by = c[1] - 120;
      KG.Z(c[0] - 50, c[1] - 100, 100, 110, () => G.tagHonning(), 'bistade');
      if (n > 0) { small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, 'honning'); if (n > 1) ui.badge(ctx, 40, -34, n, 22); if (!SIM.has(st, 'biavler')) ui.warn(ctx, 48, -30, 22); }); KG.ZC(c[0], by, 64, () => G.tagHonning(), 'honning'); }
      else small(ctx, c[0], by + 20, 0.7, () => ui.timer(ctx, 0, 0, SIM.clock(SIM.honningLeft(st, now))));
      /* V3.18 (Kaspers ønske 26/12): flere bistader. Plusset åbner bistadernes vindue */
      if (KG.BISTADER && KG.LAG.bistader && !(KG.TUT && KG.TUT.active())) KG.plusBtn(ctx, c[0] + 74, c[1] - 6, () => { KG.sfx.tap(); KG.open(KG.LAG.bistader()); }, 'flere_bistader', 20);
    }
    if (KG.NATUR_UI) KG.NATUR_UI.ui(ctx, t, 'frugthaven');   // V3.01
    /* bestøvning: tre bier. Én sort giver én bi, to sorter to, og bistadet den tredje */
    if (areaId() !== 'frugthaven') return;
    const n = SIM.bestoevBier ? SIM.bestoevBier(st) : SIM.treeCount(st) ? (SIM.treeSorts(st) >= 2 ? (SIM.has(st, 'bistade') ? 3 : 2) : 1) : 0;   // V3.01 del A: hver slags træ for sig
    const bx = 36, byy = 318;
    ui.pill(ctx, bx, byy, 300, 84, { gold: n === 3 });
    for (let i = 0; i < 3; i++) KG.putFit(ctx, 'bee', {}, bx + 70 + i * 80, byy + 42, 64, 56, { alpha: i < n ? 1 : 0.25 });
    KG.Z(bx, byy, 300, 84, () => KG.say(n >= 3 ? 'Fuld bestøvning. Bierne har travlt.' : n === 2 ? 'To sorter giver flere æbler. Et bistade giver endnu flere.' : SIM.treeSorts(st, 'aeble') === 1 || !SIM.treeCount(st) ? 'Æbletræet vil have en anden sort i nærheden. Så får du flere æbler.' : 'Et af træerne vil have en anden sort af samme slags i nærheden. Så får du mere frugt.'), 'bestoevning');
  }

  /* ---------- Skovkanten ---------- */
  /* ---------- dyr: fælles for alle flokke (v0.12) ----------
     Et dyr, man ikke kan få endnu, fylder ingenting (undtagen høns og køer, der altid har en fold) */
  const dyrSynlig = (id) => { const st = KG.st, D = KG.DYR[id]; return id === 'hoens' || id === 'koeer' || st.dyr[id].n > 0 || st.niveau >= (D.niveau || 1); };
  G.dyrSynlig = dyrSynlig;
  function flokUI(ctx, id, bob, now) {
    if (!dyrSynlig(id)) return;
    const st = KG.st, D = KG.DYR[id], w = flokSted(id)[1], v = SIM.flokView(st, id, now), c = ISO.iso(w.gx + w.w / 2, w.gy + w.d / 2), by = c[1] - 150;
    KG.mark('flok_' + id, c[0], c[1]);
    KG.Z(c[0] - 200, c[1] - 120, 400, 220, () => G.tapFlok(id), 'flok_tap_' + id);
    /* v3.01: ræven har skræmt dyrene. De gemmer sig lidt og kommer så frem igen */
    if (v.gemt) { small(ctx, c[0], by + 20, 0.85, () => { ui.pill(ctx, -110, -40, 220, 80, { gold: false }); ui.text(ctx, 0, 2, 'Gemmer sig', 32, { fill: KG.COL.ink, weight: 700, fit: 190 }); }); return; }
    if (v.state === 'tom' && st.niveau < (D.niveau || 1)) { ui.pill(ctx, c[0] - 110, c[1] - 70, 220, 70, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] - 62, c[1] - 35, 50, 50); ui.text(ctx, c[0] + 18, c[1] - 33, 'Niv. ' + D.niveau, 36, { fill: KG.COL.ink, weight: 700 }); }
    else if (v.state === 'tom') KG.plusBtn(ctx, c[0], c[1] - 40, () => G.tapFlok(id), 'dyr_' + id, 30);
    else if (v.state === 'klar') { const P = SIM.dyrP(st, id), fuld = P.giver && !G.pladsTil(P.giver, P.antal * v.n); small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, P.giver || 'regnorm'); if (fuld) ui.warn(ctx, 48, -30, 22); }); KG.ZC(c[0], by, 64, () => G.tapFlok(id), 'saml_' + id); }   // V3.18: æg eller kød
    else if (v.state === 'sulten') { small(ctx, c[0], by + bob, 0.85, () => { ui.ready(ctx, 0, 0, D.foder); if (!v.kan) ui.warn(ctx, 48, -30, 22); }); KG.ZC(c[0], by, 64, () => G.tapFlok(id), 'fodr_' + id); }
    else small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(v.left)));
    if (id === 'hoens') plageMark(ctx, KG.time || 0, 'd', 'hoens', c[0] + 150, by - 40);
    if (v.n && v.n < D.max) { const e = ISO.iso(w.gx + w.w, w.gy + w.d); KG.plusBtn(ctx, e[0] + 24, e[1] - 20, () => KG.open(KG.LAG.dyr(id)), 'flere_' + id, 20); }
    /* V3.18 (Kaspers ønske 26/12): en lille rund knap ved folden viser, hvad flokken giver (æg eller kød). Tryk åbner valget */
    if (v.n && D.valg && !(KG.TUT && KG.TUT.active())) {
      const e2 = ISO.iso(w.gx, w.gy + w.d), P2 = SIM.dyrP(st, id, st.dyr[id].v | 0), vx = e2[0] - 20, vy = e2[1] - 26;
      ctx.save(); ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(vx, vy, 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      KG.putFit(ctx, 'item', { kind: P2.giver }, vx, vy, 46, 46);
      KG.ZC(vx, vy, 40, () => { KG.sfx.tap(); KG.open(KG.LAG.dyr(id)); }, 'valg_' + id);
    }
  }

  /* ---------- huse og hjælpere (v0.12) ---------- */
  /* hvor står et hus? Gårdens huse får deres plads, når Gården tegnes */
  const bygPlads = (id) => KG.BYG_PLADS[id] || null;
  /* husene står der altid. Før de er renoveret, er de slidte ruiner (v0.13) */
  const bygSynlig = (id) => !!KG.BYG[id];
  G.bygSynlig = bygSynlig;
  function bygItems(items, area, t) {
    const st = KG.st, now = KG.now();
    Object.keys(KG.BYG_PLADS).forEach((id) => {
      const q = KG.BYG_PLADS[id]; if (q[0] !== area || !bygSynlig(id)) return;
      const b = st.byg[id], L = SIM.bygLvl(st, id, now), k = q[3] || 1.3;
      if (L > 0) { const pv = KG.BYG[id].opskrift ? SIM.prodView(st, id, now) : null; items.push({ n: 'bygning', p: { kind: id, lvl: L, rot: pv && pv.state === 'laver' ? Math.floor(t * 4) : 0 }, gx: q[1], gy: q[2], k }); }
      else items.push({ n: 'bygning', p: { kind: id, ruin: true }, gx: q[1], gy: q[2], k });
      /* dybde v0: stilladset (byggeplads.png) står over huset, mens det bygges eller renoveres */
      if (b && b.doneAt && KG.DYBDE && KG.DYBDE.aktiv('byggeplads', { kind: id })) items.push({ n: 'byggeplads', p: { kind: id }, gx: q[1], gy: q[2], k, bias: 0.02 });
    });
  }
  /* ---------- plager (v0.21): markør over det ramte, tryk for at hjælpe ---------- */
  const KURIKON = { rive: 'plage_rive', blade: 'hand', regntag: 'plage_regntag', rent: 'plage_spand', top: 'plage_rive' };
  G.kurArt = (P) => {
    const k = P.kur;
    if (k.tryk) return k.tryk === 'blade' ? { name: 'icon', params: { kind: 'hand' } } : k.tryk === 'top' ? { name: 'icon', params: { kind: 'harvest' } } : { name: 'item', params: { kind: KURIKON[k.tryk] } };
    if (k.dyr) return { name: 'duck', params: {} };
    if (k.ting) return { name: k.ting, params: {} };
    if (k.byg === 'faelder') return { name: 'bygning', params: { kind: 'faelde' } };
    if (k.byg === 'taarnfalk') return { name: 'item', params: { kind: 'plage_taarnfalk' } };
    if (k.byg === 'regntag') return { name: 'item', params: { kind: 'plage_regntag' } };
    return { name: 'icon', params: { kind: 'hammer' } };
  };
  function plageMark(ctx, t, k, i, x, y) {
    const st = KG.st, pl = SIM.plageAktiv(st);
    if (!pl || !SIM.plageRamt(st, k, i)) return;
    const P = KG.PLAGER[pl.id], b = Math.sin(t * 4 + (typeof i === 'number' ? i : 2)) * 8, tryk = !!P.kur.tryk;
    ctx.save(); ctx.translate(x, y + b);
    ctx.fillStyle = 'rgba(255,253,244,.94)'; ctx.strokeStyle = tryk ? '#f6c445' : '#e2523d'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.stroke();
    KG.putFit(ctx, 'item', { kind: P.ikon }, 0, 0, 88, 88);
    if (tryk) { const a = G.kurArt(P); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(48, 44, 34, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); KG.putFit(ctx, a.name, a.params, 48, 44, 52, 52); }
    ctx.restore();
    KG.ZC(x, y, 72, () => G.plageTap(k, i), 'plage_' + k + i);
  }
  /* v0.29: laden er det ramte sted for rotter og mus */
  G.ladePt = () => { setIso('gaarden'); const b = GD.lade || [0, 0, 0, 0]; return ISO.iso(b[0] + b[2] / 2, b[1] + b[3] / 2); };
  const plagePt = (k, i) => (k === 'p' ? G.plotPt(i) : k === 't' ? G.treePt(i) : k === 'l' ? G.ladePt() : G.flokPt(i));
  G.plageTap = (k, i) => {
    const st = KG.st, pl = SIM.plageAktiv(st); if (!pl) return;
    const P = KG.PLAGER[pl.id];
    if (P.kur.tryk) {
      const r = SIM.plageTryk(st, k, i, KG.now()); if (!r.ok) return;
      const c = plagePt(k, i); KG.sfx.saa(); G.farmer.hop = 1; FX.pop(c[0], c[1] - 60, '#b9f2a0');
      FX.text(c[0], c[1] - 160, r.mangler ? r.mangler + ' tryk mere' : KG.KURTEKST[r.tryk] || 'Klaret', { size: 40, fill: '#fff', dur: 1.2 });
      if (r.tryk === 'top' && !r.mangler) G.dirty = 6;
      if (!r.alle && !st.sete.plage_tryk) { st.sete.plage_tryk = 1; KG.say('Godt. Tryk på de andre også.'); }
      KG.save(); return;
    }
    KG.sfx.tap(); KG.open(KG.LAG.plage());
  };
  /* flyv hen til det første ramte sted */
  G.plageVis = () => {
    const st = KG.st, pl = SIM.plageAktiv(st); if (!pl) return;
    const m = pl.maal.find((q) => pl.fix.indexOf(q.k + q.i) < 0); if (m) { const j = LIST.indexOf(plageOmr(m)); if (j >= 0) G.flyTo(j, 1); }
  };
  KG.KURTEKST = { rive: 'Revet', blade: 'Fjernet', regntag: 'Tag på', rent: 'Rent', top: 'Toppen er væk. Høst nu' };
  const plageOmr = (m) => (m.k === 'p' ? 'marken' : m.k === 't' ? 'frugthaven' : m.k === 'l' ? 'gaarden' : flokSted(m.i)[0]);
  function drawPlage(ctx, t) {
    const st = KG.st, pl = SIM.plageAktiv(st); if (!pl) return;
    const P = KG.PLAGER[pl.id], w = 680, h = 100, x = KG.LW / 2 - w / 2, y = 26;
    const puls = pl.sikret ? 1 : 1 + Math.max(0, Math.sin(t * 4)) * 0.025;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(puls, puls); ctx.translate(-x - w / 2, -y - h / 2);
    ui.pill(ctx, x, y, w, h, { gold: pl.sikret, pressed: KG.down(x, y, w, h) });
    ctx.fillStyle = pl.sikret ? '#7be07b' : '#e2523d'; ctx.beginPath(); ctx.arc(x + 58, y + h / 2, 44, 0, 7); ctx.fill();
    KG.putFit(ctx, 'item', { kind: P.ikon }, x + 58, y + h / 2, 74, 74);
    ui.text(ctx, x + 290, y + 36, P.navn, 34, { fill: KG.COL.ink, weight: 700, fit: 290 });
    const f = Math.max(0, Math.min(1, pl.left / pl.tot)), bx = x + 140, bw = 300;
    ctx.fillStyle = 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.roundRect(bx, y + 60, bw, 20, 10); ctx.fill();
    ctx.fillStyle = pl.sikret ? '#7be07b' : f < 0.25 ? '#e2523d' : '#f6a23d'; ctx.beginPath(); ctx.roundRect(bx, y + 60, Math.max(20, bw * f), 20, 10); ctx.fill();
    if (pl.sikret) KG.putFit(ctx, 'icon', { kind: 'check' }, x + w - 150, y + h / 2, 60, 60);
    else small(ctx, x + w - 150, y + h / 2, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(pl.left)));
    const a = G.kurArt(P); KG.putFit(ctx, a.name, a.params, x + w - 46, y + h / 2, 70, 70);
    ctx.restore();
    KG.Z(x, y, w, h, () => {
      KG.sfx.tap(); if (pl.sikret) KG.say('Afgrøderne er sikret. Plagen forsvinder, når ' + KG.BYG[P.kur.byg].bestemt.toLowerCase() + ' er bygget.'); else KG.open(KG.LAG.plage());
    }, 'plage_banner');
  }

  /* ---------- vejret (v0.25): varsel med nedtælling, og de ramte marker fryser et øjeblik ---------- */
  const VTINT = { frost: 'rgba(215,240,255,.62)', hede: 'rgba(255,205,90,.42)', regn: 'rgba(70,130,220,.45)', storm: 'rgba(140,152,165,.45)' };
  function markPoly(ctx, d) {
    const a = ISO.iso(d.gx, d.gy), b = ISO.iso(d.gx + d.w, d.gy), c = ISO.iso(d.gx + d.w, d.gy + d.d), e = ISO.iso(d.gx, d.gy + d.d);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(e[0], e[1]); ctx.closePath();
  }
  function vejrMark(ctx, t, d, c) {
    const st = KG.st, w = SIM.vejrAktiv(st); if (!w || w.marker.indexOf(d.id) < 0) return;
    const V = KG.VEJR[w.id];
    if (w.fase === 'aktiv') {
      ctx.save(); markPoly(ctx, d); ctx.fillStyle = VTINT[w.id]; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke(); ctx.clip();
      /* lidt bevægelse: snefnug, varmeflimmer, regndråber eller vindstreger */
      ctx.fillStyle = ctx.strokeStyle = w.id === 'frost' ? '#fff' : w.id === 'regn' ? 'rgba(40,90,190,.7)' : w.id === 'hede' ? 'rgba(255,240,180,.6)' : 'rgba(255,255,255,.7)';
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const sx = c[0] - 220 + ((i * 97 + t * (w.id === 'storm' ? 260 : 30)) % 440), sy = c[1] - 110 + ((i * 53 + t * (w.id === 'regn' ? 260 : w.id === 'frost' ? 40 : 0)) % 220);
        ctx.beginPath();
        if (w.id === 'regn') { ctx.moveTo(sx, sy); ctx.lineTo(sx - 6, sy + 22); ctx.stroke(); }
        else if (w.id === 'storm') { ctx.moveTo(sx, sy); ctx.lineTo(sx + 40, sy); ctx.stroke(); }
        else if (w.id === 'hede') { ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 8, sy - 10, sx, sy - 20); ctx.stroke(); }
        else { ctx.arc(sx, sy, 5, 0, 7); ctx.fill(); }
      }
      ctx.restore();
      KG.vejrIkon(ctx, w.id, c[0], c[1] - 20, 110);
      const u = st.plots[d.id].vejr;
      if (u === 1) ui.warn(ctx, c[0] + 52, c[1] - 66, 26);
      else if (u === 2) KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] + 52, c[1] - 66, 46, 46);
    } else {
      /* varslet: stiplet kant i vejrets farve og et lille ikon, der vipper */
      ctx.save(); markPoly(ctx, d); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 7; ctx.strokeStyle = V.farve; ctx.stroke(); ctx.restore();
      const u = SIM.vejrUdfald(st, d.id, w.id), bob = Math.sin(t * 5 + d.id) * 6;
      KG.vejrIkon(ctx, w.id, c[0] + 96, c[1] - 30 + bob, 64, { kryds: u === 'tab' });
    }
  }
  function miniBraet(ctx, x, y, s, w) {
    /* felterne som på Marken (v0.28: 4 x 7), de ramte i vejrets farve */
    const ids = {}; w.marker.forEach((i) => { ids[i] = 1; });
    const nr = KG.FIELD.rows.length, g = s > 12 && nr > 4 ? 3 : 4; s = Math.min(s, Math.floor(76 / nr) - g);
    KG.FIELD.plots.forEach((d) => {
      const px = x + d.col * (s + g), py = y + d.row * (s + g);
      ctx.fillStyle = ids[d.id] ? KG.VEJR[w.id].farve : 'rgba(120,90,50,.25)'; ctx.beginPath(); ctx.roundRect(px, py, s, s, 4); ctx.fill();
      if (ids[d.id]) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(59,42,28,.6)'; ctx.stroke(); }
    });
  }
  function drawVejr(ctx, t) {
    const st = KG.st, w = SIM.vejrAktiv(st); if (!w) return;
    const V = KG.VEJR[w.id], bw = 700, h = 104, x = KG.LW / 2 - bw / 2, y = SIM.plageAktiv(st) ? 140 : 26, aktiv = w.fase === 'aktiv';
    const puls = aktiv ? 1 : 1 + Math.max(0, Math.sin(t * 4)) * 0.02;
    ctx.save(); ctx.translate(x + bw / 2, y + h / 2); ctx.scale(puls, puls); ctx.translate(-x - bw / 2, -y - h / 2);
    ui.pill(ctx, x, y, bw, h, { gold: false, pressed: KG.down(x, y, bw, h) });
    KG.vejrIkon(ctx, w.id, x + 60, y + h / 2, 88);
    ui.text(ctx, x + 250, y + 36, V.navn, 34, { fill: KG.COL.ink, weight: 700, fit: 230 });
    const f = Math.max(0, Math.min(1, w.left / w.tot)), bx = x + 124, bbw = 250;
    ctx.fillStyle = 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.roundRect(bx, y + 62, bbw, 20, 10); ctx.fill();
    ctx.fillStyle = aktiv ? V.farve : f < 0.25 ? '#e2523d' : '#f6a23d'; ctx.beginPath(); ctx.roundRect(bx, y + 62, Math.max(20, bbw * (aktiv ? f : 1 - f)), 20, 10); ctx.fill();
    small(ctx, x + bw - 210, y + h / 2, 0.9, () => ui.timer(ctx, 0, 0, aktiv ? SIM.clock(w.left) : SIM.clock(w.left)));
    miniBraet(ctx, x + bw - 112, y + 14, 16, w);
    ctx.restore();
    KG.Z(x, y, bw, h, () => {
      KG.sfx.tap(); KG.say(aktiv ? V.rammer + ' ' + V.fakta : V.varsel + ' Det rammer om ' + Math.ceil(w.left / 60000) + ' minut' + (w.left > 60000 ? 'ter' : '') + '.');
      const j = LIST.indexOf('marken'); if (j >= 0 && j !== G.area) G.flyTo(j, 1);
    }, 'vejr_banner');
  }

  /* ---------- ræven (v0.29): lister ind fra kanten mod hønsene eller løbeænderne ---------- */
  /* hvor går ræven fra og til (i områdets koordinater) */
  const raevVej = (maal) => {
    if (maal === 'loebeaender') { const A = KG.ANDER; return { omr: 'marken', fra: [A.gx - 2.4, A.gy + 0.4], til: [A.gx + 0.6, A.gy + 1.2] }; }
    const W = KG.WOODS.hoens; return { omr: 'skovkanten', fra: [W.gx - 0.4, W.gy + 4.8], til: [W.gx + 1.9, W.gy + 2.8] };
  };
  G.raevVej = raevVej;
  /* rævens plads lige nu: den lister nærmere, mens uret tæller ned */
  const raevPos = (r) => { const v = raevVej(r.maal), f = Math.min(1, 0.08 + 0.92 * (1 - r.left / r.tot)); return [v.fra[0] + (v.til[0] - v.fra[0]) * f, v.fra[1] + (v.til[1] - v.fra[1]) * f]; };
  G.raevPos = raevPos;
  /* hunden: står vagt ved hønsene. Løber efter ræven, når den vender om */
  const HUNDVAGT = [4.1, 1.4];
  /* ---------- V3.03 (Kaspers ønsker 15/12): gårdhunden og gårdkatten ----------
     De er mindre end før og sidder ude på græsset, ikke i foldene. Når man skifter billede, flytter de sig et andet sted hen,
     mens man ikke kigger. Når man kommer tilbage til appen, sidder de et nyt sted.
     Tryk på dem: landmanden går hen og hilser. Har de en lille boble med en hånd, vil de klappes, og det giver lidt erfaring (ingen mønter, ingen kløverblade).
     Når ræven er der, står hunden vagt ved hønsene. Når der er rotter, sidder katten ved laden. */
  const GAEST_K = 0.55;
  const GAEST_PLADS = G.GAEST_PLADS = {   // set i skærmbilleder: bart græs uden for folde, marker og huse
    marken: [[-2.6, 12.0], [14.6, 8.0], [4.4, -2.6], [14.2, 12.4]],
    frugthaven: [[10.0, 2.8], [-1.6, 0.2], [5.6, 8.4], [-1.0, 4.2]],
    skovkanten: [[10.8, 0.4], [4.2, -1.2], [-0.6, 1.6], [7.4, 10.4], [5.5, -2.0]],
    gaarden: [{ s: [0.36, 790] }, { s: [0.74, 660] }, [1, 3], [3, 4.5]]
  };
  const GAEST = G.GAEST = {};
  const gaestHar = (id) => SIM.has(KG.st, id);
  const hundVagt = (st) => SIM.has(st, 'hund') && !!SIM.raevAktiv(st) && !(G.raevFlugt && G.raevFlugt.hund && KG.time - G.raevFlugt.t0 < G.raevFlugt.dur);
  const katVagt = (st) => { const pl = SIM.has(st, 'kat') && SIM.plageAktiv(st); return !!(pl && pl.id === 'rotter'); };
  const gaestVaek = (id) => id === 'hund' ? (SIM.raevAktiv(KG.st) || (G.raevFlugt && G.raevFlugt.hund && KG.time - G.raevFlugt.t0 < G.raevFlugt.dur)) : katVagt(KG.st);
  const aabneOmr = () => LIST.filter((o) => o === 'gaarden' || KG.st.omraader[o]);
  /* en ny plads, gerne i et område man ikke kan se lige nu */
  function gaestFlyt(id, skjult) {
    const omr = aabneOmr().filter((o) => !skjult || skjult.indexOf(o) >= 0); if (!omr.length) return false;
    const gl = GAEST[id], andet = GAEST[id === 'hund' ? 'kat' : 'hund'];
    let o, i, n = 0;
    do { o = omr[Math.floor(Math.random() * omr.length)]; i = Math.floor(Math.random() * GAEST_PLADS[o].length); n++; }
    while (n < 30 && ((gl && gl.omr === o && gl.i === i) || (andet && andet.omr === o && andet.i === i)));
    GAEST[id] = { omr: o, i, flip: Math.random() < 0.5, vil: Math.random() < 0.5, hop: 0, glad: -9, hilsen: 0 };
    return true;
  }
  /* når man skifter billede: de flytter sig, så snart deres område er ude af syne */
  G.gaestSkift = () => { for (const id of ['hund', 'kat']) if (GAEST[id]) GAEST[id].flyt = true; };
  /* tilbage i appen: et nyt sted med det samme */
  G.gaestNyt = () => { if (!KG.st) return; gaestFlyt('hund'); gaestFlyt('kat'); };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) G.gaestNyt(); });
  const gaestGrid = (g) => { const p = GAEST_PLADS[g.omr][g.i]; return p.s ? atScreen(p.s[0], p.s[1]) : p; };
  function gaestTick(dt) {
    if (!KG.st) return;
    const vis = visible().map((i) => LIST[i]);
    for (const id of ['hund', 'kat']) {
      if (!gaestHar(id)) continue;
      let g = GAEST[id]; if (!g || aabneOmr().indexOf(g.omr) < 0) { gaestFlyt(id); g = GAEST[id]; if (!g) continue; }
      if (g.flyt && vis.indexOf(g.omr) < 0 && !g.hilsen) { const skjult = aabneOmr().filter((o) => vis.indexOf(o) < 0); if (gaestFlyt(id, skjult)) g = GAEST[id]; }
      g.hop = Math.max(0, g.hop - dt * 2.2);
      /* landmanden er nået hen til dyret (eller det har taget for lang tid): hilsen */
      if (g.hilsen) {
        setIso(g.omr); const p = gaestGrid(g), f = G.farmer;
        if ((f.area === g.omr && Math.hypot(f.gx - p[0], f.gy - p[1]) < 1.2) || KG.time - g.hilsen > 2.6) {
          g.hilsen = 0; g.hop = 1; g.glad = KG.time; const c = ISO.iso(p[0], p[1]);
          if (KG.sfx.blad) KG.sfx.blad(); FX.pop(c[0], c[1] - 70, '#ffb3c6');
          if (g.vil) {
            g.vil = false; const st = KG.st, x = KG.XP.klap || 3; SIM.addXP(st, x);
            FX.text(c[0] + 60, c[1] - 120, '+' + x, { icon: 'star', fill: '#ffe27a', size: 44 });
            KG.say(id === 'hund' ? 'Du klapper gårdhunden. Den logrer med halen.' : 'Du kæler for gårdkatten. Den spinder.'); KG.save();
          } else KG.say(id === 'hund' ? 'Hej, hund! Vov!' : 'Hej, kat! Miav.');
        }
      }
    }
  }
  G.gaestTick = gaestTick;
  function gaestItems(items, t) {
    const omr = G.isoArea;
    if (KG.GAEST_ALLE) { GAEST_PLADS[omr].forEach((q, i) => { const p = q.s ? atScreen(q.s[0], q.s[1]) : q; items.push({ n: i % 2 ? 'kat' : 'hund', p: {}, gx: p[0], gy: p[1], k: GAEST_K }); }); return; }   // til at se alle pladserne
    for (const id of ['hund', 'kat']) {
      const g = GAEST[id]; if (!g || g.omr !== omr || !gaestHar(id) || gaestVaek(id)) continue;
      const p = gaestGrid(g), glad = KG.time - g.glad < 1.6;
      items.push({ n: id, p: { nisse: KG.XMAS, flip: g.flip, goer: id === 'hund' && glad && Math.sin(t * 12) > 0 }, gx: p[0], gy: p[1], k: GAEST_K, z: Math.sin(g.hop * Math.PI) * 10 });
    }
  }
  function gaestZ(ctx, t, omr) {
    for (const id of ['hund', 'kat']) {
      const g = GAEST[id]; if (!g || g.omr !== omr || !gaestHar(id) || gaestVaek(id)) continue;
      setIso(omr); const p = gaestGrid(g), c = ISO.iso(p[0], p[1]);
      if (g.vil && !g.hilsen) small(ctx, c[0] + 34, c[1] - 120 + Math.sin(t * 3 + (id === 'kat' ? 1 : 0)) * 5, 0.5, () => ui.ready(ctx, 0, 0, null, { icon: 'hand' }));
      if (KG.time - g.glad < 1.4) { const a = KG.time - g.glad; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - a / 1.4); ui.text(ctx, c[0] + Math.sin(a * 6) * 12, c[1] - 110 - a * 60, '\u2665', 44, { fill: '#ff6f91', weight: 700 }); ctx.restore(); }
      KG.Z(c[0] - 60, c[1] - 120, 120, 130, () => {
        KG.sfx.tap(); setIso(omr); const q = gaestGrid(g); walkTo(q[0] + 0.8, q[1] + 0.6); G.farmer.hop = 1; g.hilsen = KG.time;
      }, 'gaest_' + id);
    }
  }
  function raevItems(items, omr, t) {
    const st = KG.st, r = SIM.raevAktiv(st), F = G.raevFlugt;
    if (r && raevVej(r.maal).omr === omr) {
      const q = raevPos(r), v = raevVej(r.maal), lur = Math.sin(t * 2.2) * 0.04;
      items.push({ n: 'raev', p: { flip: (v.til[0] - v.fra[0]) - (v.til[1] - v.fra[1]) > 0 }, gx: q[0] + lur, gy: q[1] - lur, k: 1.2 });
    }
    if (F && raevVej(F.maal).omr === omr) {
      /* ræven løber tilbage i skoven. Har man en hund, løber den bagefter */
      const v = raevVej(F.maal), f = Math.min(1, (KG.time - F.t0) / F.dur), e = f * f, a = F.fra || v.til;
      const x = a[0] + (v.fra[0] - 1.5 - a[0]) * e, y = a[1] + (v.fra[1] + 0.5 - a[1]) * e, ret = (v.fra[0] - a[0]) - (v.fra[1] - a[1]) > 0;
      if (f < 1) items.push({ n: 'raev', p: { loeb: true, flip: ret }, gx: x, gy: y, k: 1.2 });
      if (F.hund && f < 1) { const lag = Math.max(0, e - 0.12); items.push({ n: 'hund', p: { goer: Math.sin(t * 14) > 0, loeb: true, flip: ret }, gx: a[0] + 0.6 + (v.fra[0] - 1.5 - a[0]) * lag, gy: a[1] + 0.6 + (v.fra[1] + 0.5 - a[1]) * lag, k: GAEST_K }); }
      if (F.bytte && f < 1) items.push({ n: F.maal === 'loebeaender' ? 'loebeand' : 'hen', p: { flip: ret, col: 'hvid' }, gx: x + 0.15, gy: y - 0.2, k: 0.7 });
    }
  }
  function raevUI(ctx, t, omr) {
    const st = KG.st, r = SIM.raevAktiv(st); if (!r || raevVej(r.maal).omr !== omr) return;
    const q = raevPos(r), c = ISO.iso(q[0], q[1]), K = ISO.K * 1.2, y = c[1] - 40 * K, b = Math.sin(t * 5) * 6;
    /* gul boble under ræven: tryk her (over ræven kan den gemme sig bag knapperne) */
    const by = c[1] + 44;
    ctx.save(); ctx.translate(c[0], by + b);
    ctx.fillStyle = 'rgba(255,253,244,.94)'; ctx.strokeStyle = '#f6c445'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.stroke();
    KG.putFit(ctx, 'icon', { kind: 'hand' }, 0, 0, 54, 54);
    if (r.behov > 1) { ui.badge(ctx, 34, -30, r.behov - r.tryk, 22); }
    ctx.restore();
    KG.Z(c[0] - 46 * K, c[1] - 52 * K, 92 * K, 60 * K, () => G.raevTap(), 'raev');
    KG.ZC(c[0], by, 54, () => G.raevTap(), 'raev_boble');
  }
  G.raevTap = () => {
    const st = KG.st, r = SIM.raevAktiv(st); if (!r) return null;
    const q = raevPos(r), v = raevVej(r.maal); setIso(v.omr); const c = ISO.iso(q[0], q[1]);
    const res = SIM.raevTryk(st);
    G.farmer.hop = 1; FX.pop(c[0], c[1] - 60, '#ffd27a');
    if (res.jaget) {
      KG.sfx.rigtigt(); FX.text(c[0], c[1] - 170, 'Væk med dig!', { size: 44, fill: '#fff', dur: 1.4 });
      FX.fly('kloeverblad', c[0], c[1] - 80, res.blade, res.blade); KG.say(KG.RAEV_TXT.jaget);
      G.raevFlugt = { t0: KG.time, dur: 2.6, maal: r.maal, fra: q, hund: false };
    } else { KG.sfx.tap(); FX.text(c[0], c[1] - 170, res.mangler + ' tryk mere', { size: 40, fill: '#fff', dur: 1.2 }); }
    KG.save(); return res;
  };
  /* kameraet flyver hen til ræven */
  G.raevVis = () => {
    const r = SIM.raevAktiv(KG.st); if (!r) return;
    const v = raevVej(r.maal), j = LIST.indexOf(v.omr); if (j >= 0 && j !== G.area) { G.flyTo(j, 1); return; }
    setIso(v.omr); const q = raevPos(r), c = ISO.iso(q[0], q[1]); G.flyToScreen(c[0] + KG.LW * 0.1, c[1] - 60, 1);
  };
  function drawRaev(ctx, t) {
    const st = KG.st, r = SIM.raevAktiv(st); if (!r) return;
    const bw = 660, h = 104, x = KG.LW / 2 - bw / 2, y = 26 + (SIM.plageAktiv(st) ? 114 : 0) + (SIM.vejrAktiv(st) ? 118 : 0);
    const puls = 1 + Math.max(0, Math.sin(t * 5)) * 0.025, f = Math.max(0, Math.min(1, r.left / r.tot));
    ctx.save(); ctx.translate(x + bw / 2, y + h / 2); ctx.scale(puls, puls); ctx.translate(-x - bw / 2, -y - h / 2);
    ui.pill(ctx, x, y, bw, h, { gold: false, pressed: KG.down(x, y, bw, h) });
    ctx.fillStyle = '#e2523d'; ctx.beginPath(); ctx.arc(x + 58, y + h / 2, 44, 0, 7); ctx.fill();
    KG.putFit(ctx, 'raev', {}, x + 58, y + h / 2 + 4, 80, 60);
    ui.text(ctx, x + 250, y + 36, 'Ræven kommer', 34, { fill: KG.COL.ink, weight: 700, fit: 240 });
    const bx = x + 124, bbw = 250;
    ctx.fillStyle = 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.roundRect(bx, y + 62, bbw, 20, 10); ctx.fill();
    ctx.fillStyle = f < 0.3 ? '#e2523d' : '#f6a23d'; ctx.beginPath(); ctx.roundRect(bx, y + 62, Math.max(20, bbw * (1 - f)), 20, 10); ctx.fill();
    small(ctx, x + bw - 200, y + h / 2, 0.9, () => ui.timer(ctx, 0, 0, SIM.clock(r.left)));
    KG.putFit(ctx, KG.DYR_ART[r.maal] || 'hen', { col: 'brun' }, x + bw - 56, y + h / 2, 70, 70);
    ctx.restore();
    KG.Z(x, y, bw, h, () => {
      KG.sfx.tap();
      KG.say('Ræven er på vej mod ' + (r.maal === 'loebeaender' ? 'løbeænderne' : 'hønsene') + '. Den er der om ' + KG.sigTid(Math.ceil(r.left / 1000)) + '. Tryk på ræven for at jage den væk. ' + (SIM.harHund(st) ? '' : 'En gårdhund kan holde vagt.'));
      G.raevVis();
    }, 'raev_banner');
  }

  /* fuglekasser i hækkene og feromonfælder i æbletræerne */
  function midlerItems(items, area) {
    const st = KG.st, now = KG.now(), L = SIM.bygLvl(st, 'fuglekasser', now);
    KG.FUGLEKASSER.slice(0, L * 2).forEach((q, i) => { if (q[0] === area) items.push({ n: 'bygning', p: { kind: 'fuglekasse', fugl: i % 2 === 0 }, gx: q[1], gy: q[2], k: 0.8 }); });
    if (area === 'marken' && SIM.bygLvl(st, 'taarnfalk', now)) { const F = KG.TAARNFALK; items.push({ n: 'bygning', p: { kind: 'taarnfalk' }, gx: F.gx, gy: F.gy, k: F.k }); }
    if (area === 'frugthaven' && SIM.bygLvl(st, 'faelder', now)) KG.ORCHARD.slots.forEach((s) => { if (st.trees[s.id].sort) items.push({ n: 'bygning', p: { kind: 'faelde' }, gx: s.gx + 0.55, gy: s.gy + 0.7, k: 0.5 }); });
  }
  /* bobler over husene: færdig vare, ur, byggeplads */
  function bygUI(ctx, t, area) {
    const st = KG.st, now = KG.now(), bob = Math.sin(t * 3.2) * 5;
    Object.keys(KG.BYG_PLADS).forEach((id) => {
      const q = KG.BYG_PLADS[id]; if (id === 'silo' || q[0] !== area || !bygSynlig(id)) return;
      const c = ISO.iso(q[1], q[2]), k = (q[3] || 1.3) * ISO.K, by = c[1] - 70 * k - 20;
      KG.mark('byg_' + id, c[0], c[1]);
      if (q[4] !== false) KG.Z(c[0] - 45 * k, c[1] - 100 * k, 90 * k, 112 * k, () => G.tapByg(id), 'byg_tap_' + id);
      const b = st.byg[id], v = SIM.bygView(st, id, now);
      if (v.bygger) { small(ctx, c[0], by + 20, 0.8, () => { ui.timer(ctx, 0, 0, SIM.clock(v.left)); KG.putFit(ctx, 'icon', { kind: 'hammer' }, -110, 0, 50, 50); }); return; }
      /* en ruin får en hammer, når man har niveauet til at renovere den. Før det er der ro */
      if (!b.lvl) { if (!v.laast) bobbel(ctx, c[0], by + bob, { icon: 'hammer', gold: SIM.afford(st, v.naeste.pris) }, () => G.tapByg(id), 'nybyg_' + id); return; }
      if (!KG.BYG[id].opskrift) return;
      /* V3.01: husets stjerner (mestring) ved foden af huset */
      const ms = SIM.mestring ? SIM.mestring(st, id) : 0;
      const kk = Math.max(0.6, k / 1.3);
      for (let i = 0; i < ms; i++) KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] + (i - (ms - 1) / 2) * 28 * kk, c[1] + 30 * kk, 28 * kk, 28 * kk);
      const pv = SIM.prodView(st, id, now);
      if (pv.state === 'faerdig') { small(ctx, c[0], by + bob, 0.85, () => ui.ready(ctx, 0, 0, Object.keys(pv.ud)[0])); KG.ZC(c[0], by, 64, () => G.prodHent(id), 'hent_' + id); }
      else if (pv.state === 'laver') small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(pv.left)));
      else { const r = KG.BYG[id].opskrift.findIndex((o, j) => SIM.kanLave(st, id, j)); if (r >= 0) bobbel(ctx, c[0], by + bob, { kind: Object.keys(KG.BYG[id].opskrift[r].ud)[0], gold: true }, () => G.tapByg(id), 'kan_' + id);
        else if (pv.laver) small(ctx, c[0], by + 20, 0.8, () => ui.timer(ctx, 0, 0, SIM.clock(pv.laver.left))); }
    });
    if (area === 'gaarden') { butikUI(ctx, t); butikUI(ctx, t, 'slagter'); }
  }
  /* v0.29: gårdbutikken. Penge i kassen giver en mønt-boble, tomme hylder en vare-boble */
  /* V3.18: hvem er 'slagter' for slagterboden. Uden hvem er det gårdbutikken som før (SIM.BUTIK i sim/udvid.js) */
  function butikUI(ctx, t, hvem) {
    const BU = hvem && SIM.BUTIK ? SIM.BUTIK[hvem] : null, bid = BU ? BU.byg : 'gaardbutik', sl = !!BU;
    const st = KG.st, now = KG.now(), q = KG.BYG_PLADS[bid]; if (!q || !KG.BYG[bid] || !SIM.bygLvl(st, bid, now) || st.byg[bid].doneAt) return;
    const c = ISO.iso(q[1], q[2]), k = (q[3] || 1.3) * ISO.K, by = c[1] - 70 * k - 20, bob = Math.sin(t * 3.2) * 5, v = sl ? BU.view(st, now) : SIM.butikView(st, now);
    if (v.kasse > 0) { bobbel(ctx, c[0], by + bob, { kind: 'coin', gold: true }, () => G.butikKasse(hvem), sl ? 'kasse_slagter' : 'kasse'); return; }
    const kan = sl ? BU.kan(st) : SIM.butikKan(st);
    if (v.tomme && kan.length) bobbel(ctx, c[0], by + bob, { kind: kan[0], gold: true }, () => G.tapByg(bid), sl ? 'hylde_tom_slagter' : 'hylde_tom');
  }
  G.butikKasse = (hvem) => {
    const BU = hvem && SIM.BUTIK ? SIM.BUTIK[hvem] : null, bid = BU ? BU.byg : 'gaardbutik';
    const st = KG.st, q = KG.BYG_PLADS[bid], r = BU ? BU.kasse(st, KG.now()) : SIM.butikKasse(st, KG.now()); if (!r.ok) return r;
    let c = [KG.LW / 2, KG.H / 2 + 120]; if (q) { setIso(q[0]); c = ISO.iso(q[1], q[2]); } KG.sfx.moent(); G.farmer.hop = 1;
    FX.fly('coin', c[0], c[1] - 120, Math.min(12, Math.max(2, Math.ceil(r.moenter / 60))), r.moenter);
    if (BU) { if (!G.said.kasse_slagter) { G.said.kasse_slagter = 1; KG.say(KG.V318.siger.slagterKasse); } }
    else if (!G.said.kasse) { G.said.kasse = 1; KG.say('Kunderne har købt dine varer. Du fik mønter fra kassen.'); }
    KG.save(); return r;
  };
  G.tapByg = (id) => {
    KG.sfx.tap();
    if (id === 'silo') KG.open(KG.LAG.lade());
    else if (id === 'gaardbutik' && KG.st.byg.gaardbutik.lvl) KG.open(KG.LAG.gaardbutik());
    else if (id === 'slagterbod' && KG.st.byg.slagterbod && KG.st.byg.slagterbod.lvl) KG.open(KG.LAG.gaardbutik('slagter'));   // V3.18
    else if (id === 'vaerksted') KG.open(KG.LAG.vaerksted());
    else KG.open(KG.LAG.byg(id));
  };
  G.prodHent = (id, i) => {
    const st = KG.st, q = bygPlads(id), r = SIM.prodHent(st, id, KG.now(), i); if (!r.ok) return r;
    /* gårdens huse får først deres plads, når Gården er tegnet. Indtil da flyver varerne fra midten af skærmen */
    let c = [KG.LW / 2, KG.H / 2 + 120]; if (q) { setIso(q[0]); c = ISO.iso(q[1], q[2]); } KG.sfx.hoest(); G.farmer.hop = 1;
    const u = r.ud[0]; SIM.sidstGemt = r.gemt; G.sale(u.vare, u.n, r.moenter, c[0], c[1] - 120, true);
    if (!G.said['prod_' + id]) { G.said['prod_' + id] = 1; KG.say(KG.CROPS[u.vare].navn + ' er færdig. Forædlede varer er meget mere værd.'); }
    /* V3.01: mestring. En ny stjerne på huset */
    if (r.stjerne) { const M = KG.MESTRING.siger; FX.pop(c[0], c[1] - 160, '#ffd34a'); KG.say(r.mester + M.dygtigere + ' ' + M.stjerne[r.stjerne - 1]); }
    KG.save(); return r;
  };

  /* 0.2c: med Geminis hegnstykke lægges hegnet som stykker af en halv flise */
  /* v0.29 (Kaspers ønske 12/12): hegnet med store stolper og bjælker tegnes i kode, til Gemini har tegnet det nye hegnstykke (hegn_bjaelke) */
  const nytHegn = () => false;
  function hegn(items, len, dir, gx, gy, bias, snow) {
    /* v0.29b (Kaspers ønske 12/12): stolper og to brede rafter, tegnet i kode. ?hegn=gammelt viser Geminis stakit igen */
    /* v0.31: Geminis hegn med stolper og bjælker (hegn_bjaelke), ét stykke pr. flise. Uden filen tegnes rafterne i kode */
    if (!G.gammeltHegn && KG.DYBDE && !KG.DYBDE.off && KG.DYBDE.har && KG.DYBDE.har('hegn_bjaelke') && !snow) {
      const n = Math.max(1, Math.round(len));
      for (let i = 0; i < n; i++) { const t = i * len / n; items.push({ n: 'hegnbj', p: { dir }, gx: gx + (dir === 'x' ? t : 0), gy: gy + (dir === 'y' ? t : 0), bias }); }
      return;
    }
    if (!G.gammeltHegn) { items.push({ n: 'raft', p: { len, dir, snow }, gx, gy, bias }); return; }
    if (!nytHegn()) { items.push({ n: 'fence', p: { len, dir, snow }, gx, gy, bias }); return; }
    const n = Math.max(1, Math.round(len * 2));
    for (let i = 0; i < n; i++) { const t = i * len / n; items.push({ n: 'hegnstk', p: { dir }, gx: gx + (dir === 'x' ? t : 0), gy: gy + (dir === 'y' ? t : 0), bias }); }
  }
  function fenceBox(items, w, snow) {
    hegn(items, w.w, 'x', w.gx, w.gy, -0.2, snow); hegn(items, w.d, 'y', w.gx, w.gy, -0.2, snow);
    hegn(items, w.w, 'x', w.gx, w.gy + w.d, 0.3, snow); hegn(items, w.d, 'y', w.gx + w.w, w.gy, 0.3, snow);
  }
  /* V3.03: en tilfældig, men fast vej rundt i en fold. Dyret står stille lidt over halvdelen af tiden og går så videre til næste punkt.
     fri: [gx, gy, r] et sted i folden (hytten), som dyret ikke går hen */
  function vandre(fold, i, t, fart, mx, my, fri) {
    const P = 10 / fart, tt = t + i * 3.7, k = Math.floor(tt / P), f = tt / P - k;
    const pt = (n) => { for (let forsoeg = 0; forsoeg < 6; forsoeg++) { const a = Math.sin((n + forsoeg * 17.3) * 12.9898 + i * 78.233) * 43758.5453, b = Math.sin((n + forsoeg * 17.3) * 39.346 + i * 11.135) * 24634.6345;
      const x = mx + (a - Math.floor(a)) * Math.max(0.01, fold.w - 2 * mx), y = my + (b - Math.floor(b)) * Math.max(0.01, fold.d - 2 * my);
      if (!fri || Math.hypot(x - fri[0], y - fri[1]) > fri[2]) return [fold.gx + x, fold.gy + y]; } return [fold.gx + fold.w / 2, fold.gy + fold.d * 0.65]; };
    const A = pt(k), B = pt(k + 1), g = f < 0.55 ? 0 : (f - 0.55) / 0.45, s = g * g * (3 - 2 * g), gaar = g > 0.02 && g < 0.98;
    const sdx = (B[0] - A[0]) - (B[1] - A[1]);
    return { x: A[0] + (B[0] - A[0]) * s, y: A[1] + (B[1] - A[1]) * s, flip: sdx < 0, z: gaar ? Math.abs(Math.sin(t * 8 + i)) * 3 : 0, sy: gaar ? 1 : 1 + Math.sin(t * 2.2 + i) * 0.015 };
  }
  function drawSkovkanten(ctx, t, live) {
    setIso('skovkanten');
    const st = KG.st, now = KG.now(), W = KG.WOODS, items = [], snow = KG.SNE, open = !!st.omraader.skovkanten;
    sideTrees(items, 37, snow);
    [[-2.0, -1.6, 'skov'], [0.2, -2.4, 'skov2'], [2.6, -2.2, 'skov'], [4.4, -3.2, 'skov2'], [6.8, -2.8, 'skov'], [9.0, -2.4, 'skov2'], [11.0, -1.2, 'skov']].forEach((s, i) => items.push({ n: 'tree', p: { kind: s[2], seed: i + 20, snow, fruit: false, blossom: false }, gx: s[0], gy: s[1] }));
    fenceBox(items, W.hoens, snow); fenceBox(items, W.koeer, snow);
    ['grise', 'faar'].forEach((id) => { if (dyrSynlig(id)) fenceBox(items, W[id], snow); });
    items.push({ n: 'coop', p: { snow }, gx: W.hoens.gx + W.hoens.hus[0], gy: W.hoens.gy + W.hoens.hus[1], k: 1.3 });
    /* v0.29b (Kaspers ønske 12/12): grisehytten og fåreshelteret er tilbage, inde bagerst i de større folde */
    /* V3.17 (Kaspers ønske 24/12): køerne har fået deres eget skur (Gemini), og fårenes skur er skiftet og står inde i folden, så det ikke ligner køernes */
    [['grise', 'gris', 0.72, 0.55], ['faar', 'faar', 0.72, 1.0], ['koeer', 'ko', 0.6, 1.3]].forEach(([id, kind, fx, dy]) => { if (dyrSynlig(id) && KG.DYBDE && KG.DYBDE.aktiv('shelter', { kind })) items.push({ n: 'shelter', p: { kind }, gx: W[id].gx + W[id].w * fx, gy: W[id].gy + dy, k: 1 }); });
    /* V3.01 (del C): dyr i trin. Op til 6 køer (3 pr. række) og 5 grise (to rækker) */
    const nh = st.dyr.hoens.n, nk = st.dyr.koeer.n, hue = KG.XMAS;
    /* V3.03 (Kaspers ønske 14/12): dyrene går stille rundt i folden, står og græsser ind imellem, vender sig efter vejen og hopper lidt, når de går */
    const dyrItem = (n, fold, i, fart, mx, my, p, k, fri) => { const v = vandre(fold, i, t, fart, mx, my, fri); items.push({ n, p: Object.assign({ flip: v.flip }, p), gx: v.x, gy: v.y, z: v.z, k, sy: v.sy }); };
    if (!SIM.raevGemt(st, 'hoens', now)) for (let i = 0; i < nh; i++) dyrItem('hen', W.hoens, i, 1.6, 0.45, 0.45, { col: ['brun', 'hvid', 'sort'][i % 3], nisse: hue }, 1.15, [W.hoens.hus[0], W.hoens.hus[1], 1.0]);
    for (let i = 0; i < nk; i++) dyrItem('cow', W.koeer, i, 0.7, 1.0, 0.9, { seed: i + 1, col: i === 2 ? 'brun' : 'sort', nisse: hue }, 1, [W.koeer.w * 0.6, 1.3, 1.75]);
    /* fårene: klippede lige efter fodring, ulden vokser igen */
    { const v = SIM.flokView(st, 'faar', now), klip = v.state === 'spiser' && v.frac < 0.5;
      for (let i = 0; i < st.dyr.faar.n; i++) dyrItem('faar', W.faar, i, 0.9, 0.7, 0.7, { klippet: klip, nisse: hue }, 1.0, [W.faar.w * 0.72, 1.0, 1.15]); }
    for (let i = 0; i < st.dyr.grise.n; i++) dyrItem('gris', W.grise, i, 1.0, 0.6, 0.6, { mudder: i % 2 === 0, nisse: hue }, 0.95, [W.grise.w * 0.72, 0.55, 1.0]);
    bygItems(items, 'skovkanten', t);
    midlerItems(items, 'skovkanten');
    items.push({ n: 'log', p: {}, gx: W.ved[0], gy: W.ved[1], k: 1.2 }, { n: 'mushroom', p: {}, gx: W.ved[0] + 0.8, gy: W.ved[1] + 0.4 }, { n: 'birdhouse', p: {}, gx: -0.6, gy: 0.6 });
    /* 0.2c: blomsterne ligger uden for kofolden (gx 4.6 til 9.6) */
    R.plotItems(items, { gx: 10.2, gy: 1.0, w: 1.4, d: 1.4 }, 0.8, 'blomst', 3, false, t, 43);
    /* V3.10 (Kaspers ønske 20/12): vandhullet ved dyrene er fjernet. Der er kun én sø på gården, den ved husene */
    if (SIM.has(st, 'hotel')) items.push({ n: 'insect_hotel', p: {}, gx: W.hotel[0], gy: W.hotel[1] });
    if (st.omraader.skovkanten) pyntItems(items, 'skovkanten', snow);
    /* v0.29: gårdhunden står vagt ved hønsene (ikke mens den løber efter ræven) */
    if (hundVagt(st)) items.push({ n: 'hund', p: { nisse: KG.XMAS, goer: Math.sin(t * 12) > 0 }, gx: HUNDVAGT[0], gy: HUNDVAGT[1], k: GAEST_K });   // V3.03: kun når ræven er der. Ellers går hunden rundt (gaestItems)
    raevItems(items, 'skovkanten', t);
    if (KG.NATUR_UI) KG.NATUR_UI.items(items, 'skovkanten', t);   // V3.01
    if (open) { R.flyers(items, 'butterfly', 2, 3.5, 6, 2.4, t, 5); gaestItems(items, t); farmerItem(items, t); }
    R.scene(ctx, items);
    if (!live) return;
    if (hundVagt(st)) { const c = ISO.iso(HUNDVAGT[0], HUNDVAGT[1]); KG.Z(c[0] - 50, c[1] - 80, 100, 90, () => { KG.sfx.tap(); KG.say('Gårdhunden. Den står vagt ved hønsene og jager ræven væk.'); }, 'gaardhund'); }
    const bob = Math.sin(t * 3.2) * 5;
    ['hoens', 'koeer', 'grise', 'faar'].forEach((id) => flokUI(ctx, id, bob, now));
    bygUI(ctx, t, 'skovkanten');
    if (KG.NATUR_UI) KG.NATUR_UI.ui(ctx, t, 'skovkanten');   // V3.01
    raevUI(ctx, t, 'skovkanten');   // til sidst, så ræven kan trykkes på, selv om den går forbi en fold
    [['log', W.ved], ['hotel', W.hotel]].forEach(([key, p]) => {
      if (!SIM.vedOpen(st, key)) return;
      const c = ISO.iso(p[0], p[1]), n = SIM.vedBlade(st, key, now), by = c[1] - 110;
      if (n > 0) { small(ctx, c[0], by + bob, 0.8, () => { ui.ready(ctx, 0, 0, 'kloeverblad'); if (n > 1) ui.badge(ctx, 40, -34, n, 22); }); KG.ZC(c[0], by, 64, () => G.claimVed(key), 'ved_' + key); }
      else { small(ctx, c[0], by + 20, 0.7, () => ui.timer(ctx, 0, 0, SIM.clock(SIM.vedLeft(st, key, now)))); KG.Z(c[0] - 70, c[1] - 90, 140, 110, () => KG.say(key === 'log' ? 'Dødt ved. Insekter og svampe bor her. Det giver kløverblade.' : 'Insekthotellet. Vilde bier og biller bor her. Det giver kløverblade.'), 'ved_info_' + key); }
    });
    if (KG.HAENDER_UI) KG.HAENDER_UI.hotelMark(ctx, t, ISO.iso(W.hotel[0], W.hotel[1]));   // V3.01: gæster i insekthotellet
  }

  /* et låst område: tåget, med lås og pris midt på sin del af kortet */
  function lockOverlay(ctx, id) {
    const area = KG.AREA[id], a = W2S(id, 0, 0), b = W2S(id, LWa(id), Ha(id)), z = wcam().z, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    ctx.fillStyle = 'rgba(240,248,240,.5)'; ctx.beginPath(); ctx.roundRect(a[0], a[1], b[0] - a[0], b[1] - a[1], 80 * z); ctx.fill();
    ctx.save(); ctx.translate(x, y); const k = Math.max(0.7, Math.min(1, z)); ctx.scale(k, k);
    ui.lock(ctx, 0, -70, 90);
    ui.pill(ctx, -250, 50, 500, 96, { gold: SIM.afford(KG.st, area.pris) });
    KG.price(ctx, 0, 98, area.pris, 46);
    ui.sign(ctx, 0, -230, area.navn, 46, { rope: false });
    ctx.restore();
    KG.Z(x - 300 * k, y - 180 * k, 600 * k, 350 * k, () => { KG.sfx.tap(); KG.open(KG.LAG.omraade(area)); }, 'laas');
  }
  function farmerItem(items, t) {
    if (G.farmer.area !== G.isoArea) return;
    const f = G.farmer, hop = Math.abs(Math.sin(f.hop * Math.PI)) * 22 + Math.max(0, Math.sin(t * 2.2)) * 3;
    items.push({ n: 'farmer', p: KG.farmer({ flip: f.flip, wave: f.wave > 0 }), gx: f.gx, gy: f.gy, z: hop });
  }
  /* ---------- Gården: stuehuset, laden og den lille sø (v0.9) ---------- */
  const GD = G.GAARDEN = {};
  function drawGaarden(ctx, t, live) {
    setIso('gaarden');
    const st = KG.st, items = [], snow = KG.SNE, KH = 1.5;
    /* alt står på faste pladser på skærmen ved zoom 1, så Gården fylder sin del af kortet */
    const at = (fx, y, w, d) => { const g = atScreen(fx, y); return [g[0] - w / 2, g[1] - d / 2, w, d]; };
    /* 5/12: stuehus og lade lidt mindre og længere fra hinanden (Kaspers ønske) */
    /* v0.29b (Kaspers ønske 12/12): mere luft mellem stuehus, bageri, sø og lade */
    GD.hus = at(-0.56, 440, 3.4 * KH, 1.8 * KH); GD.lade = at(0.53, 400, 2.2 * KH, 2.5 * KH); GD.soe = at(0.06, 1010, 5.4, 3.6);   // V3.14 (Kaspers ønske 22/12): laden, siloen, værkstedet og søen har luft imellem sig (før lappede de over)
    sideTrees(items, 51, snow, [[-1.02, 250], [-1.16, 1080], [1.04, 220]]);
    /* v0.29: farven på stuehuset og laden (pynt for kløverblade) */
    const fv = st.farve || {}, hp = { snow, lit: snow }, lp = { snow, lit: false };
    if (fv.hus) hp.farve = fv.hus; if (fv.lade) lp.farve = fv.lade;
    items.push({ n: 'house', p: hp, gx: GD.hus[0], gy: GD.hus[1], k: KH }, { n: 'barn', p: lp, gx: GD.lade[0], gy: GD.lade[1], k: KH });
    /* v0.29: gårdkatten sidder foran laden. Er der rotter og mus, løber de rundt om laden */
    GD.kat = null; if (katVagt(st)) { const g = atScreen(0.36, 790); GD.kat = g; items.push({ n: 'kat', p: { nisse: KG.XMAS, flip: Math.sin(t * 0.4) > 0.6 }, gx: g[0], gy: g[1], k: GAEST_K }); }   // V3.03: ved laden, når der er rotter. Ellers går katten rundt
    { const pl = SIM.plageAktiv(st); if (pl && pl.id === 'rotter') for (let i = 0; i < 4; i++) { const a = t * (0.9 + i * 0.15) + i * 1.6, g = atScreen(0.46 + Math.cos(a) * 0.16, 780 + Math.sin(a) * 40); items.push({ n: 'rotte', p: { flip: Math.sin(a) < 0, mus: i % 2 === 1 }, gx: g[0], gy: g[1], k: i % 2 ? 0.45 : 0.6 }); } }
    items.push({ n: 'pond', p: { w: GD.soe[2], d: GD.soe[3], snow }, gx: GD.soe[0], gy: GD.soe[1], flat: true });
    /* ænderne svømmer rundt i søen. Tryk på søen, så rapper de */
    if (!snow) for (let i = 0; i < 3; i++) { const a = t * 0.08 + i * 2.1, q = G.rap > 0 ? Math.sin(t * 30) * 0.05 : 0; items.push({ n: 'duck', p: { flip: Math.cos(a) < 0, seed: i, nisse: KG.XMAS }, gx: GD.soe[0] + GD.soe[2] / 2 + Math.cos(a) * GD.soe[2] * 0.2 + q, gy: GD.soe[1] + GD.soe[3] / 2 + Math.sin(a) * GD.soe[3] * 0.18, k: 0.45 }); }
    const put = (n, p, fx, y, k) => { const g = atScreen(fx, y); items.push({ n, p, gx: g[0], gy: g[1], k: k || 1 }); };
    /* siloen ved laden, værkstedet og bageriet (v0.12) */
    { const g = atScreen(0.93, 470); KG.BYG_PLADS.silo = ['gaarden', g[0], g[1], 1.4, false]; }   // v0.32: rykket ind, så den kan ses og trykkes på
    { const g = atScreen(-0.8, 1010); KG.BYG_PLADS.bageri = ['gaarden', g[0], g[1], 1.4]; }
    /* v0.32 (Kaspers ønske 13/12): gårdbutikken står midt på gården mellem huset og laden, så den kan nås */
    { const g = atScreen(0.02, 500); KG.BYG_PLADS.gaardbutik = ['gaarden', g[0], g[1], 1.4]; }
    /* V3.18 (Kaspers ønske 26/12): slagterboden står lige ved siden af gårdbutikken */
    if (KG.BYG.slagterbod) { const g = atScreen(-0.05, 790); KG.BYG_PLADS.slagterbod = ['gaarden', g[0], g[1], 1.15]; }
    /* V3.01 (del D): ugens grøntkasse står mellem stuehuset og gårdbutikken. Den fyldes op, efterhånden som rummene fyldes */
    GD.gk = null;
    if (SIM.gkAaben && SIM.gkAaben(st)) { const g = atScreen(-0.3, 570), gk = SIM.gkTjek(st, KG.now()), r = gk && gk.rum; GD.gk = g;
      items.push({ n: 'groentkasse', p: { fuld: r ? Math.round(r.filter((x) => x.fyldt).length / r.length * 4) / 4 : 0 }, gx: g[0], gy: g[1], k: 0.62 }); }
    { const g = atScreen(0.86, 900); GD.vaerk = [g[0], g[1]]; items.push({ n: 'bygning', p: { kind: 'vaerksted' }, gx: g[0], gy: g[1], k: 1.4 }); }
    bygItems(items, 'gaarden', t);
    put('haybale', {}, 0.33, 975, 1.1); put('haybale', {}, 0.39, 1012, 1.1);   // V3.18: halmballerne er flyttet hen foran laden, så slagterboden kan stå ved gårdbutikken (før -0.14, 640 og -0.08, 680)
    put('tree', { kind: 'skov', seed: 61, snow, fruit: false, blossom: false }, -0.98, 640, 1.1); put('tree', { kind: 'skov2', seed: 62, snow, fruit: false, blossom: false }, 1.12, 690, 1.0);
    put('bush', { seed: 3, snow }, -0.42, 560); put('bush', { seed: 4, snow }, 0.44, 1080);   // V3.10: hegnet ved søen er fjernet
    if (snow) put('snowman', {}, 0.12, 700);
    pyntItems(items, 'gaarden', snow);
    R.flyers(items, 'butterfly', 2, GD.hus[0] + 2, GD.hus[1] + 4, 2.4, t, 9);
    gaestItems(items, t); farmerItem(items, t);
    R.scene(ctx, items);
    if (!live) return;
    /* tryk: stuehuset åbner bogen, laden åbner butikken, søen får ænderne til at rappe */
    const box = (b, h) => { const l = ISO.iso(b[0], b[1] + b[3]), r = ISO.iso(b[0] + b[2], b[1]), f = ISO.iso(b[0] + b[2], b[1] + b[3]), tw = ISO.tw; return [l[0], f[1] - h * tw, r[0] - l[0], h * tw + tw * 0.2]; };
    let q = box(GD.hus, 2.6); KG.Z(q[0], q[1], q[2], q[3], () => { KG.sfx.tap(); KG.say('Stuehuset. Her står bogen med alt, du har lært.'); KG.open(KG.LAG.bog()); }, 'stuehus');
    q = box(GD.lade, 2.8); KG.Z(q[0], q[1], q[2], q[3], () => { KG.sfx.tap(); KG.open(KG.LAG.lade()); }, 'lade');
    /* v0.29: rotter og mus i laden: rød boble over laden. Gårdkatten fortæller om sig selv */
    { const c = G.ladePt(); plageMark(ctx, t, 'l', 'lade', c[0] + 40, c[1] - 330); }
    if (GD.kat) { const c = ISO.iso(GD.kat[0], GD.kat[1]); KG.Z(c[0] - 40, c[1] - 90, 80, 96, () => { KG.sfx.tap(); KG.say('Gårdkatten. Den bor i laden og holder rotter og mus væk.'); }, 'gaardkat'); }
    /* siloen åbner også laden. Er laden fuld, blinker en advarsel */
    /* v0.32: zonen og advarslen passer til Geminis silo (ca. 70 enheder høj) */
    { const s = KG.BYG_PLADS.silo, c = ISO.iso(s[1], s[2]), K = ISO.K * s[3]; KG.mark('silo', c[0], c[1] - 28 * K); KG.Z(c[0] - 22 * K, c[1] - 55 * K, 44 * K, 62 * K, () => G.tapByg('silo'), 'silo');
      const v = SIM.bygView(st, 'silo', KG.now());
      if (v.bygger) small(ctx, c[0], c[1] - 42 * K, 0.8, () => { ui.timer(ctx, 0, 0, SIM.clock(v.left)); KG.putFit(ctx, 'icon', { kind: 'hammer' }, -110, 0, 50, 50); });
      else if (SIM.fri(st) <= 0) { ui.warn(ctx, c[0], c[1] - 42 * K + Math.sin(t * 3.2) * 5, 30); KG.ZC(c[0], c[1] - 42 * K, 60, () => G.tapByg('silo'), 'silo_fuld'); } }
    /* værkstedet: ur, når der bygges, og et gult plus, når der er noget at bygge */
    { const c = ISO.iso(GD.vaerk[0], GD.vaerk[1]), K = ISO.K * 1.4, now = KG.now(), travl = SIM.vaerkTravl(st, now);
      KG.mark('vaerksted', c[0], c[1]);
      KG.Z(c[0] - 40 * K, c[1] - 60 * K, 80 * K, 70 * K, () => G.tapByg('vaerksted'), 'vaerksted');
      if (travl) { const v = SIM.bygView(st, travl, now); small(ctx, c[0], c[1] - 42 * K, 0.8, () => { ui.timer(ctx, 0, 0, SIM.clock(v.left)); KG.putFit(ctx, 'icon', { kind: 'hammer' }, -110, 0, 50, 50); }); }
      else if (KG.MIDLER.some((id) => { const v = SIM.bygView(st, id, now); return !v.laast && v.naeste && SIM.afford(st, v.naeste.pris); })) bobbel(ctx, c[0], c[1] - 70 * K - 20 + Math.sin(t * 3.2) * 5, { icon: 'hammer', gold: true }, () => G.tapByg('vaerksted'), 'vaerk_plus'); }
    bygUI(ctx, t, 'gaarden');
    /* V3.01 (del D): grøntkassen. Boble med en mønt (beskeden om en udløbet kasse), et flueben (klar til at sende) eller en vare, der kan fyldes i */
    if (GD.gk) { const c = ISO.iso(GD.gk[0], GD.gk[1]), K = ISO.K * 0.62, gk = st.gk, by = c[1] - 70 * K - 40 + Math.sin(t * 3.2) * 5, aab = () => { KG.sfx.tap(); KG.open(KG.LAG.groentkasse()); };
      KG.mark('groentkasse', c[0], c[1]); KG.Z(c[0] - 50 * K, c[1] - 50 * K, 100 * K, 60 * K, aab, 'groentkasse');
      if (gk && gk.besked) bobbel(ctx, c[0], by, { kind: 'coin', gold: true }, aab, 'kasse_besked');
      else if (SIM.gkFyldt(st)) bobbel(ctx, c[0], by, { icon: 'check', gold: true }, aab, 'kasse_klar');
      else if (gk && gk.rum) { const i = gk.rum.findIndex((r, j) => SIM.gkKanFylde(st, j)); if (i >= 0) bobbel(ctx, c[0], by, { kind: gk.rum[i].vare, gold: true }, aab, 'kasse_fyld'); } }
    { const c = ISO.iso(GD.soe[0] + GD.soe[2] / 2, GD.soe[1] + GD.soe[3] / 2), w = GD.soe[2] * ISO.tw * 0.8; KG.Z(c[0] - w / 2, c[1] - w / 4, w, w / 2, () => { G.rap = 1.2; KG.sfx.tap(); KG.say('Rap rap!'); if (KG.LAG.soeen && !tut()) KG.open(KG.LAG.soeen()); }, 'soe'); }   // V3.02: søen åbner et vindue med dyrene
    if (KG.OE_UI) KG.OE_UI.gaard(ctx, t);   // V3.01 del F: Ø-skiltet på laden og mærket på gårdbutikken
    /* V3.07 (Kaspers ønske 19/12): billedet Søen med knappen Tag derned (screens/soe.js) */
    if (KG.SOE_UI && KG.SOE_UI.skilt && !tut()) { const g = atScreen(G.SOE_SKILT[0], G.SOE_SKILT[1]), c = ISO.iso(g[0], g[1]); KG.SOE_UI.skilt(ctx, t, c[0], c[1], ISO.K * G.SOE_SKILT[2]); }
  }
  G.SOE_SKILT = [-0.32, 1050, 0.42];   // V3.10: ved siden af søen

  G.gammeltHegn = typeof location !== 'undefined' && /[?&]hegn=gammelt/.test(location.search);
  const DRAW = { marken: drawMarken, frugthaven: drawFrugthaven, skovkanten: drawSkovkanten, gaarden: drawGaarden };
  const HOME = { marken: [2.4, 11.8], frugthaven: [8.6, 5.4], skovkanten: [4.0, 6.6], gaarden: [5.6, 6.6] };
  const drawArea = (ctx, t, i, live) => { DRAW[LIST[i]](ctx, t, live); if (live) { drawKloevere(ctx, t, LIST[i]); gaestZ(ctx, t, LIST[i]); } };

  /* ---------- hele gården som ét kvadratisk kort (v0.9) ----------
     Græsset dækker hele kortet. Engen mellem områderne har stier og lidt pynt.
     De synlige områder tegnes hver på sin plads, og alle tryk virker i dem. */
  function visible() {
    const c = wcam(), out = [], pad = 120;
    LIST.forEach((id, i) => { const a = W2Sw(offX(id) - pad, offY(id) - pad), b = W2Sw(offX(id) + AW(id) + pad, offY(id) + AH(id) + pad); if (b[0] > 0 && a[0] < KG.LW && b[1] > 0 && a[1] < KG.H) out.push(i); });
    return out;
  }
  G.visible = visible;
  /* engens stier: ned gennem hver søjle og på tværs i midten */
  function stier() {
    const L = (id) => offX(id) + AW(id) / 2, mY = (offY('gaarden') + AH('gaarden') + offY('marken')) / 2;
    return [
      [[L('gaarden'), offY('gaarden') + AH('gaarden') - 120], [L('gaarden'), offY('marken') + 80]],
      [[L('skovkanten'), offY('skovkanten') + AH('skovkanten') - 120], [L('skovkanten'), offY('frugthaven') + 80]],
      [[L('gaarden'), mY], [L('skovkanten'), mY]]
    ];
  }
  /* engens pynt i kortets koordinater: få træer, buske, blomster og et hegn ved stien */
  const ENG = (() => {
    const out = [], r = KG.rng(77);
    for (let i = 0; i < 60; i++) {
      const kind = i % 7, k = 0.8 + r() * 0.5;
      out.push({ u: r(), v: r(), n: kind === 0 ? 'tree' : kind === 1 ? 'pine' : kind === 2 || kind === 5 ? 'bush' : kind === 6 ? 'mushroom' : 'blomster', seed: i, k });
    }
    return out;
  })();
  function drawEng(ctx, t) {
    const c = wcam(), qw = QW(), qh = QH(), K = twBase() * c.z / 64, snow = KG.SNE, ST = stier();
    /* græs over hele det synlige: baggrunden lagt som fliser i fuld størrelse, så midten af Marken ved zoom 1 er præcis én flise (hurtigst) */
    { const m = centerOf('marken'), ox = m[0] - KG.LW / 2, oy = m[1] - KG.H / 2, a = S2W(0, 0), b = S2W(KG.LW, KG.H);
      for (let ty = Math.floor((a[1] - oy) / KG.H); oy + ty * KG.H < b[1]; ty++) for (let tx = Math.floor((a[0] - ox) / KG.LW); ox + tx * KG.LW < b[0]; tx++) R.groundTile(ctx, { z: c.z, cx: c.cx - ox - tx * KG.LW, cy: c.cy - oy - ty * KG.H }); }
    /* uden for kortet: lidt mørkere */
    { const p0 = W2Sw(0, 0), p1 = W2Sw(qw, qh); if (p0[0] <= 0 && p0[1] <= 0 && p1[0] >= KG.LW && p1[1] >= KG.H) { /* kortet dækker hele skærmen */ } else { ctx.save(); ctx.fillStyle = 'rgba(30,60,25,.28)'; ctx.beginPath(); ctx.rect(-10, -10, KG.LW + 20, KG.H + 20); ctx.rect(p1[0], p0[1], p0[0] - p1[0], p1[1] - p0[1]); ctx.fill('evenodd'); ctx.restore(); } }
    /* pynten på engen: kun dér, hvor der ikke står et område */
    const list = [];
    for (const e of ENG) {
      const wx = e.u * qw, wy = e.v * qh;
      if (LIST.some((id) => wx > offX(id) - 60 && wx < offX(id) + AW(id) + 60 && wy > offY(id) - 40 && wy < offY(id) + AH(id) + 140)) continue;
      if (false && ST.some((sti) => Math.abs(sti[0][0] - sti[1][0]) < 1 ? Math.abs(wx - sti[0][0]) < 140 && wy > Math.min(sti[0][1], sti[1][1]) - 80 && wy < Math.max(sti[0][1], sti[1][1]) + 80 : Math.abs(wy - sti[0][1]) < 220 && wx > sti[0][0] - 80 && wx < sti[1][0] + 80)) continue;
      const p = W2Sw(wx, wy); if (p[0] < -300 * c.z || p[0] > KG.LW + 300 * c.z || p[1] < -20 || p[1] > KG.H + 420 * c.z) continue;
      list.push([p, e]);
    }
    list.sort((x, y) => x[0][1] - y[0][1]);
    for (const [p, e] of list) {
      if (e.n === 'blomster') { for (let j = 0; j < 5; j++) KG.put(ctx, 'rose', { seed: e.seed + j, snow }, p[0] + (j - 2) * 18 * K, p[1] + (j % 2) * 8 * K, K * 0.6 * e.k); continue; }
      KG.put(ctx, e.n, e.n === 'tree' ? { kind: e.seed % 2 ? 'skov' : 'skov2', seed: e.seed, snow, fruit: false, blossom: false } : { seed: e.seed, snow }, p[0], p[1], K * e.k);
    }
  }
  /* V3.01 del H: græsset og engen tegnes kun igen, når kameraet har flyttet sig. Ellers lægges det gemte billede på i ét stykke.
     I softwaretegning (test_play) var græsset og engen omkring en fjerdedel af tiden pr. billede. Kun for lærreder op til
     4 millioner pixels, så telefoner med meget skarpe skærme ikke bruger dobbelt så meget hukommelse */
  const ENGC = { c: null, key: '' };
  function drawEngGemt(ctx, t) {
    const c = wcam(), cv = ctx.canvas;
    if (typeof document === 'undefined' || !cv || !ctx.getTransform || cv.width * cv.height > 4e6 || KG.pending) { ENGC.key = ''; drawEng(ctx, t); return; }
    const key = [c.z, c.cx, c.cy, KG.LW, KG.H, cv.width, cv.height, G.bump, KG.SNE, KG.bgState(KG.SNE ? 'jord_sne' : 'jord')].join('|');
    if (ENGC.key !== key || !ENGC.c) {
      if (!ENGC.c || ENGC.c.width !== cv.width || ENGC.c.height !== cv.height) { ENGC.c = document.createElement('canvas'); ENGC.c.width = cv.width; ENGC.c.height = cv.height; }
      const g = ENGC.c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(ctx.getTransform()); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = ctx.imageSmoothingQuality;
      drawEng(g, t);
      ENGC.key = KG.pending ? '' : key;   // et billede, der ikke var hentet endnu, tegnes igen næste gang
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ENGC.c, 0, 0); ctx.restore();
  }
  /* zoomet langt ud er kortet til at se på: tryk på et område, så flyver man derhen */
  const UDE = 0.6;
  function drawWorld(ctx, t) {
    const c = wcam(), vis = visible(), ude = c.z < UDE;
    ctx.save(); ctx.translate(-G.bump * 300, 0);
    drawEngGemt(ctx, t);
    for (const i of vis) {
      drawArea(ctx, t, i, !ude);
      if (!ude) continue;
      const id = LIST[i], a = W2S(id, 0, 0), b = W2S(id, LWa(id), Ha(id));
      KG.Z(a[0], a[1], b[0] - a[0], b[1] - a[1], () => { KG.sfx.tap(); G.flyTo(i, 1); }, 'omr_' + id);
    }
    ctx.restore();
  }

  /* ---------- spørgsmål: små kløvere i græsset ----------
     Vidste du-kortene popper ikke op af sig selv. De ligger som små kløvere med et spørgsmålstegn,
     og man trykker på dem, når man har lyst. Højst tre ad gangen. */
  const KLOEVER_PLADS = G.KLOEVER_PLADS = { marken: [[-2.2, 2.4], [-2.4, 5.6], [-2.0, 8.6]], frugthaven: [[-2.0, 1.2], [-2.3, 3.9], [-1.6, 6.6]], skovkanten: [[3.6, 8.6], [6.0, 8.8], [8.4, 8.6]] };
  G.kloeverTap = () => {
    const id = KG.cardQueue[0], c = id && KG.cards().find((x) => x.id === id); if (!c) return;
    KG.cardQueue.shift(); KG.st.kortTid = KG.now(); KG.sfx.blad(); KG.open(KG.LAG.kort(c));
  };
  function drawKloevere(ctx, t, id) {
    /* 0.2c (Kaspers ønske 4/12): højst én kløver ad gangen, og først 5 minutter efter det sidste spørgsmål */
    const pause = window.KG_KORT_PAUSE != null ? window.KG_KORT_PAUSE : 5 * 60e3;
    if (!tut() && KG.now() - (KG.st.kortTid || 0) >= pause) KG.tidKort();
    const n = KG.cardQueue.length && KG.now() - (KG.st.kortTid || 0) >= pause ? 1 : 0;
    if (!n || tut() || (id !== 'marken' && !KG.st.omraader[id])) return;
    setIso(id);
    for (let i = 0; i < n; i++) {
      /* v0.11: større og med en lys ring, så de tydeligt er noget, man kan trykke på */
      const g = KLOEVER_PLADS[id][i], c = ISO.iso(g[0], g[1]), bob = Math.sin(t * 2.6 + i * 1.7) * 8, y = c[1] - 70 + bob, pu = 1 + Math.sin(t * 3 + i) * 0.06;
      ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff8d8'; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 6, 86, 34, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(c[0], y); ctx.rotate(Math.sin(t * 1.8 + i) * 0.12); ctx.scale(pu, pu);
      ctx.fillStyle = 'rgba(255,255,240,.85)'; ctx.beginPath(); ctx.arc(0, 0, 84, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#f6c445'; ctx.stroke();
      KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, 0, 0, 140, 140);
      ctx.restore();
      ui.badge(ctx, c[0] + 64, y - 62, '?', 34);
      KG.ZC(c[0], y, 100, () => G.kloeverTap(), 'kloever' + i);
    }
  }


  /* ---------- v0.24: tryk på opgaven viser vejen (Kaspers ønske 11/12 kl. 18.25) ----------
     Kameraet flyver hen, hvor man kan gøre det, og en hånd peger i 12 sekunder: i gården
     og inde i menuerne (fx på det gule æbletræ i plantemenuen). */
  const zonePre = (names) => {
    const zs = KG.zones();
    for (const n of names) {
      if (Array.isArray(n)) return n;                                                  // et punkt (mærke)
      const pre = n.endsWith('*') ? n.slice(0, -1) : null;
      for (let i = zs.length - 1; i >= 0; i--) {
        const z = zs[i]; if (pre ? !z.name.startsWith(pre) : z.name !== n) continue;
        const x = z.x + z.w / 2 + (z.ox || 0), y = z.y + z.h / 2;
        if (x < 0 || x > KG.LW || y < 0 || y > KG.H) continue;
        return [x, y];
      }
    }
    return null;
  };
  const tomMark = () => { const st = KG.st; for (const d of KG.FIELD.plots) { const p = st.plots[d.id]; if (p.open && !p.crop && G.marks['plot' + d.id]) return G.marks['plot' + d.id]; } return null; };
  function vejFor(m) {
    const id = m.id;
    switch (m.type) {
      case 'marker': return { omr: 'marken', peg: () => ['koebmark*'] };
      case 'striber': return { omr: 'marken', peg: () => ['koebstribe*'] };
      case 'hoest': return { omr: 'marken', peg: () => ['klar*', 'saa_' + id, tomMark()].filter(Boolean) };
      case 'saa': return { omr: 'marken', peg: () => ['saa_' + id, tomMark()].filter(Boolean) };
      case 'afproev': return { omr: 'marken', peg: () => ['saa_*', tomMark()].filter(Boolean) };
      case 'saelg': return { peg: () => ['saelg_alt', 'laden'] };
      case 'trae': return { omr: 'frugthaven', peg: () => ['sort_aeble', 'plant*'] };
      case 'traesort': return { omr: 'frugthaven', peg: () => ['sort_' + id, 'plant*'] };
      case 'sorter': return { omr: 'frugthaven', peg: () => ['sort_*', 'plant*'] };
      case 'pluk': return { omr: 'frugthaven', peg: () => ['pluk*'] };
      case 'busk': case 'buskarter': return { omr: 'frugthaven', peg: () => ['buskart_*', 'buskplads*'] };
      case 'omraade': return { omr: id && LIST.indexOf(id) >= 0 ? id : null, peg: () => [] };
      case 'ting': return { peg: () => ['vare_' + id, 'butik'] };
      case 'dyr': return { omr: flokSted(id)[0], fokus: () => flokPt(id), peg: () => ['koeb_dyr', 'dyr_' + id, 'flere_' + id, 'flok_tap_' + id] };
      case 'fodr': return { omr: flokSted(id)[0], fokus: () => flokPt(id), peg: () => ['giv_mad', 'fodr_' + id, 'flok_tap_' + id] };
      case 'kort': return { peg: () => ['kloever*'] };
      case 'lever': return { peg: () => ['lever_*', 'bestil'] };
      /* v0.35: de nye opgaver om husene, bærrene og gårdbutikken */
      case 'byg': case 'lav': { const q = KG.BYG_PLADS[id]; return { omr: q ? q[0] : null, fokus: id === 'spinderi' && q ? () => { setIso(q[0]); return ISO.iso(q[1], q[2]); } : undefined, peg: () => ['byg_tap_' + id, 'prod_hent*', 'opskrift_*', 'byg_start'] }; }
      case 'pluk_busk': return { omr: 'frugthaven', peg: () => ['buskpluk*', 'pluk*'] };
      case 'butik': return { omr: 'gaarden', peg: () => ['kasse_hent', 'byg_tap_gaardbutik'] };
      default: return null;
    }
  }
  G.visVej = (o) => {
    const v = vejFor(o.maal); if (!v) { G.vej = null; return; }
    G.vej = Object.assign(v, { t: 0, fase: 'fly', opg: KG.st.opg.i });
    const j = v.omr ? LIST.indexOf(v.omr) : -1;
    if (j >= 0 && (j !== G.area || v.fokus)) G.flyTo(j, 1);
  };
  function vejUpdate(dt) {
    const v = G.vej; if (!v) return;
    v.t += dt;
    if (v.t > 12 || KG.st.opg.i !== v.opg || tut() || (KG.GUIDE && KG.GUIDE.active()) || (KG.RUND && KG.RUND.active())) { G.vej = null; return; }
    if (v.fase === 'fly' && !G.fly) {
      v.fase = 'vis';
      /* en fold i kanten: flyv, så folden kommer ind på skærmen */
      const p = v.fokus && v.fokus();
      if (p && (p[0] < 300 || p[0] > KG.LW - 300 || p[1] < 260 || p[1] > KG.H - 300)) G.flyToScreen(p[0], p[1] - 60, 1);
    }
  }
  G.vejTop = (ctx, t) => {
    const v = G.vej; G.vejP = null; if (!v || v.fase !== 'vis' || G.fly || KG.fading) return;
    const p = G.vejP = zonePre(v.peg()); if (p) ui.hand(ctx, p[0] + 10, p[1] + 20, 1, t);
  };

  /* ---------- opgaven øverst til venstre ---------- */
  function drawOpgave(ctx, t) {
    const q = SIM.opgNu(KG.st); if (!q) return;
    const x = 36, y = 196, w = 720, h = 108, done = q.done, pulse = done ? 1 + Math.sin(t * 5) * 0.02 : 1;
    if (G.opgSet !== KG.st.opg.i) { G.opgSet = KG.st.opg.i; if (!KG.top() && KG.time > (G.opgSay || 0)) KG.say('Ny opgave. ' + q.o.tekst + '.'); else G.opgLater = true; }
    if (G.opgLater && !KG.top() && KG.time > (G.opgSay || 0)) { G.opgLater = false; KG.say('Ny opgave. ' + q.o.tekst + '.'); }
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(pulse, pulse); ctx.translate(-x - w / 2, -y - h / 2);
    ui.pill(ctx, x, y, w, h, { gold: done, pressed: KG.down(x, y, w, h) });
    KG.putFit(ctx, 'icon', { kind: done ? 'check' : 'opgave' }, x + 52, y + h / 2, 70, 70);
    const lines = KG.wrap(ctx, q.o.tekst, 32, 470);
    KG.lines(ctx, x + 100, y + h / 2 - (q.n > 1 && !done ? 14 : 0), lines.slice(0, 2), lines.length > 1 ? 27 : 32, 470, { fill: KG.COL.ink, anchor: 'left', weight: 600, lh: 1.05 });
    if (q.n > 1 && !done) {
      const bw = 330, bx = x + 100, byy = y + h - 24;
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
    KG.Z(x, y, w, h, () => { if (done) G.opgHent(); else { KG.sfx.tap(); KG.say(q.o.tekst + '.' + (g.afgroede ? ' Så får du ' + KG.CROPS[g.afgroede].navn.toLowerCase() + '.' : '')); G.visVej(q.o); } }, done ? 'opgave_hent' : 'opgave');
    if (done) ui.hand(ctx, x + w - 40, y + h - 10, 0.7, t);
  }

  KG.screen('gaard', {
    wide: true,
    enter(arg) {
      G.area = Math.max(0, LIST.indexOf((arg && arg.area) || 'marken')); G.slide = null; G.fly = null; G.fling = null; G.soil = []; G.bump = 0; G.said = {}; G.rain = 0;
      farmerHome(areaId()); G.sagtArea = G.area;
      WC.z = 1; WC.tz = null; { const m = fokusOf(areaId()); WC.cx = m[0]; WC.cy = m[1]; }
      KG.countersReset(); FX.clear();
      SIM.tick(KG.st, KG.now());
      /* ?vejr=frost eller #vejr-frost (eller hede, regn, storm) varsler vejret med det samme, så det kan prøves. ?vejr=frost2 spejler mønstret */
      const vq = typeof location !== 'undefined' && /[?&#]vejr[=-](frost|hede|regn|storm)(2?)/.exec(location.search + location.hash);   // også #vejr-frost (forhåndsvisningen kan kun bruge #)
      if (vq && !G.vejrProevet && !SIM.inTut(KG.st)) { G.vejrProevet = 1; SIM.vejrNu(KG.st, vq[1], !!vq[2], 25); }
      /* V3.01: ?haender=1 eller #haender: ukrudt og en snegl kommer med det samme, så de kan prøves */
      if (typeof location !== 'undefined' && /[?&#]haender/.test(location.search + location.hash) && !G.haenderProevet && !SIM.inTut(KG.st)) { G.haenderProevet = 1; SIM.haenderNu(KG.st, KG.now()); SIM.haenderNu(KG.st, KG.now()); }
      /* v0.29: ?raev=1 eller #raev (#raev-and for løbeænderne): ræven kommer med det samme, så den kan prøves */
      const rq = typeof location !== 'undefined' && /[?&#]raev(?:=1|-and|=and)?(?![a-z])/.exec(location.search + location.hash);
      if (rq && !G.raevProevet && !SIM.inTut(KG.st)) { G.raevProevet = 1; SIM.raevNu(KG.st, 60, /and/.test(rq[0]) ? 'loebeaender' : null); }
      G.opgSet = KG.st.opg.i;
      if (KG.TUT && KG.st.tut < KG.STATE.TUT_DONE) KG.TUT.start();
      else KG.say(KG.AREA[areaId()].siger);
    },
    leave() { KG.save(); },
    update(dt) {
      const st = KG.st, ev = SIM.tick(st, KG.now());
      for (const e of ev) { if (e.type === 'lus') { KG.sfx.lus(); if (!st.sete.tip_lus) KG.tip('lus'); else if (!KG.top() && areaId() === 'marken') KG.say(SIM.canCure(st, e.plot, KG.now()) ? 'Bladlus! Tryk på marken, så kommer mariehønsene.' : 'Bladlus! Blomster lokker mariehøns til.'); G.dirty = 1; }
        else if (e.type === 'plage_start') { KG.sfx.lus(); G.dirty = 6; if (!KG.top()) KG.open(KG.LAG.plage()); else KG.say(KG.PLAGER[e.id].siger); }
        else if (e.type === 'plage_loest') { const P = KG.PLAGER[e.id]; KG.sfx.rigtigt(); KG.say(P.loest); if (e.blade) FX.fly('kloeverblad', KG.LW / 2, 160, e.blade, e.blade); G.dirty = 6; }
        else if (e.type === 'plage_tabt') { KG.sfx.laast(); KG.say(KG.PLAGER[e.id].tabt || 'Øv. ' + KG.PLAGER[e.id].navn + ' tog halvdelen af høsten. Næste gang går det bedre.'); G.dirty = 6; }
        else if (e.type === 'plage_afvaerget') { const P = KG.PLAGER[e.id]; KG.sfx.rigtigt(); KG.say(P.navn + ' prøvede at komme ind, men gården var klar. Du får et kløverblad.'); FX.fly('kloeverblad', KG.LW / 2, 160, 1, 1); }
        else if (e.type === 'vejr_varsel') { const V = KG.VEJR[e.id]; KG.sfx.lus(); KG.say(V.varsel + (st.sete.vejr ? '' : ' Ikonerne på frøene viser, hvad afgrøderne tåler.')); st.sete.vejr = 1; G.dirty = 6; }
        else if (e.type === 'vejr_rammer') { const V = KG.VEJR[e.id]; KG.sfx[e.tab ? 'laast' : 'rigtigt'](); KG.say(V.rammer + (e.tab ? ' Nogle afgrøder tålte det ikke. De giver kun det halve.' : e.blade ? ' Alt klarede sig. Du får et kløverblad.' : '') + ' ' + V.fakta); if (e.blade) FX.fly('kloeverblad', KG.LW / 2, 160, e.blade, e.blade); G.dirty = 6; KG.save(); }
        else if (e.type === 'vejr_slut') { if (!KG.top()) KG.say(KG.VEJR[e.id].slut); G.dirty = 6; KG.save(); }
        else if (e.type === 'raev_kommer') { KG.sfx.lus(); G.dirty = 6; if (!st.sete.tip_raev) KG.tip('raev'); else if (!KG.top()) KG.say(KG.RAEV_TXT.kommer); if (!KG.top() && !G.holder && !G.fly) G.raevVis(); }
        else if (e.type === 'raev_afvaerget') { KG.sfx.rigtigt(); KG.say(KG.RAEV_TXT.hund); FX.fly('kloeverblad', KG.LW / 2, 160, e.blade, e.blade); G.raevFlugt = { t0: KG.time, dur: 3.2, maal: e.maal, hund: true }; G.dirty = 6; KG.save(); }
        else if (e.type === 'raev_skraemt') { KG.sfx.laast(); KG.say(KG.RAEV_TXT.skraemt); G.raevFlugt = { t0: KG.time, dur: 3, maal: e.maal, hund: false }; G.dirty = 6; KG.save(); }
        else if (e.type === 'ukrudt_kommer' || e.type === 'snegl_kommer' || e.type === 'haender_ryd') { if (KG.HAENDER_UI) KG.HAENDER_UI.haendelse(e); }
        else if (e.type === 'raev_frem') { if (!KG.top()) KG.say(KG.RAEV_TXT.frem); G.dirty = 6; }
        else if (e.type === 'raev_gik') { G.raevFlugt = { t0: KG.time, dur: 2.4, maal: e.maal, hund: false }; }
        else if (KG.OE_UI && /^oe_/.test(e.type)) KG.OE_UI.ev(e);   // V3.01 del F: Ø-mærket
        else if (e.type === 'bygget') { const B = KG.BYG[e.id]; KG.sfx.koeb(); if (!KG.top()) KG.say(B.bestemt + (B.flertal ? ' er færdige.' : ' er færdig.')); KG.save(); } }
      FX.update(dt);
      st.plots.forEach((p, i) => { if (G.soil[i] == null) G.soil[i] = p.soil; G.soil[i] += (p.soil - G.soil[i]) * Math.min(1, dt * 2.2); });
      const f = G.farmer, dx = f.tx - f.gx, dy = f.ty - f.gy, dist = Math.hypot(dx, dy);
      if (dist > 0.02) { const step = Math.min(dist, dt * 4.5); f.gx += dx / dist * step; f.gy += dy / dist * step; f.flip = (dx - dy) < 0; }
      if (f.hop > 0) f.hop = Math.max(0, f.hop - dt * 2.4);
      if (f.wave > 0) f.wave -= dt;
      if (G.rain > 0) G.rain -= dt;
      if (G.rap > 0) G.rap -= dt;
      if (G.nisseHop > 0) G.nisseHop -= dt;
      if (G.bump) { G.bump *= Math.pow(0.001, dt); if (Math.abs(G.bump) < 0.004) G.bump = 0; }
      G.dirty += dt; if (G.dirty > 6) { G.dirty = 0; KG.save(); }
      const c = wcam();
      if (c !== TUTW) {
        /* pilene: kameraet flyver. Et kast med fingeren: gården glider videre og bremser */
        if (G.fly) { const F = G.fly; F.t = Math.min(1, F.t + dt / 0.55); const e = KG.ease(F.t); c.cx = F.x0 + (F.x1 - F.x0) * e; c.cy = F.y0 + (F.y1 - F.y0) * e; c.z = F.z0 + (F.z1 - F.z0) * e; clampCam(c); if (F.t >= 1) G.fly = null; }
        else if (G.fling && !G.holder) { const v = G.fling, x0 = c.cx, y0 = c.cy; c.cx -= v[0] * dt / c.z; c.cy -= v[1] * dt / c.z; clampCam(c); if (c.cx === x0) v[0] = 0; if (c.cy === y0) v[1] = 0; const k = Math.pow(0.04, dt); v[0] *= k; v[1] *= k; if (Math.hypot(v[0], v[1]) < 30) G.fling = null; }
        /* knapperne zoomer blødt mod et mål */
        if (c.tz != null) { const z = c.z + (c.tz - c.z) * Math.min(1, dt * 9); G.zoomAt(KG.LW / 2, KG.H / 2, z / c.z); if (Math.abs(c.z - c.tz) < 0.005) c.tz = null; }
        /* det område, der fylder midten af skærmen, er det, man er i */
        const a = nearest(c.cx, c.cy);
        if (a !== G.area) { G.area = a; G.areaT = 0; G.gaestSkift(); }   // V3.03: hunden og katten flytter sig
        gaestTick(dt);
        G.areaT = (G.areaT || 0) + dt;
        if (G.sagtArea !== G.area && G.areaT > 0.6 && !G.holder && !G.fly) { G.sagtArea = G.area; if (!KG.top()) KG.say(KG.AREA[areaId()].navn); }
      }
      if (KG.TUT) KG.TUT.update(dt);
      /* Ottos tip: ét ad gangen, når der er ro */
      if (!tut() && !(KG.RUND && KG.RUND.active())) {
        KG.tip('gave'); KG.tip('niveau');
        if (st.niveau >= 2) KG.tip('stribe');
        if (st.niveau >= 2) KG.tip('hele');
        if (KG.cardQueue.length) KG.tip('kloever');
        if (G.sagtArea === G.area && (areaId() === 'frugthaven' || areaId() === 'skovkanten') && st.omraader[areaId()]) KG.tip(areaId());
      }
      if (KG.GUIDE && !tut()) KG.GUIDE.update(dt);
      vejUpdate(dt);
      /* Ottos rundvisning i laden og værkstedet (rundvisning.js) */
      if (KG.RUND && !tut()) KG.RUND.update(dt, !KG.top() && !KG.fading && !G.holder && !G.fly && !G.tipNu && !G.tips.length && !(st._nye && st._nye.length) && !FX.busy);
      if (G.tipNu) { G.tipNu.t += dt; if (G.tipNu.t >= G.tipNu.dur) G.tipNu = null; }
      else if (G.tips.length && !(KG.GUIDE && KG.GUIDE.active()) && !(KG.RUND && KG.RUND.active()) && !KG.top() && !KG.fading && !G.holder && !G.fly) { const x = G.tips.shift(); st.sete['tip_' + x.id] = 1; G.tipNu = Object.assign(x, { t: 0, dur: Math.max(6, x.text.split(' ').length * 0.42) }); KG.say(x.text); }
      /* nyt niveau: vis det, når der er ro */
      if (st._nye && st._nye.length && !KG.top() && !KG.fading && !FX.busy && !G.holder && !G.fly) { const lv = st._nye.shift(); KG.open(KG.LAG.niveau(lv)); if (KG.GUIDE) KG.GUIDE.niveau(lv); }
      /* Ottos daglige gave: vises, når man kommer ind på gården, og når der er ro */
      else if (!tut() && !KG.top() && !KG.fading && !G.holder && !G.fly && (G.gaveTjek = (G.gaveTjek || 0) - dt) <= 0) { G.gaveTjek = 5; if (KG.XMAS && SIM.julIDag(st, KG.now())) KG.open(KG.LAG.julDag()); else if (SIM.dagsgaveNu(st, KG.now())) KG.open(KG.LAG.dagsgave()); }
    },
    draw(ctx, t) {
      G.marks = {};
      const st = KG.st, inTut = tut(), LW = KG.LW;
      drawWorld(ctx, t);
      R.snow(ctx, t);
      if (G.rain > 0) rain(ctx, t);

      /* HUD */
      KG.counters(ctx, 0.016);
      if (!inTut || st.niveau > 1) {
        KG.niveauPille(ctx, 'Alt, du gør på gården, giver erfaring.');   // V3.16: fælles med Søen (common.js)
      }
      const vis = G.area, area = KG.AREA[LIST[vis]], here = areaId();
      KG.soundBtn(ctx, POS.sound[0], POS.sound[1], 56);
      /* v0.26: tandhjul med indstillinger (fuld skærm, genindlæs og det, der før lå under pause) */
      KG.btn(ctx, POS.pause[0], POS.pause[1], 56, 'gear', () => KG.open(KG.LAG.indstil()), 'indstillinger');
      if (!inTut) {
        /* julekalender i december, og en lyskæde med en pære pr. åbnet låge */
        const jl = SIM.julLaager(st, KG.now());
        if (jl) {
          const nk = jl.filter((l) => l.kan).length;
          /* v0.26: ingen julekalenderknap. Dagens gave popper op af sig selv (LAG.julDag) */
          const n = st.jul.aabnet.length;
          if (n) { ctx.save(); ctx.strokeStyle = '#3d5a2a'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = 650 + i * (LW - 1300) / 24, y = 14 + Math.sin(i * 1.3) * 6 + (i % 2) * 10; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
            const cols = ['#ff5a4a', '#ffd34d', '#59c3ff', '#7be07b'];
            for (let i = 0; i < 24; i++) { const x = 650 + (i + 0.5) * (LW - 1300) / 24, y = 26 + Math.sin(i * 1.3) * 6 + (i % 2) * 6, on = i < n; ctx.fillStyle = on ? cols[i % 4] : 'rgba(255,255,255,.25)'; if (on) { ctx.shadowColor = cols[i % 4]; ctx.shadowBlur = 14 + Math.sin(t * 3 + i) * 6; } ctx.beginPath(); ctx.ellipse(x, y, 8, 11, 0, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
            ctx.restore(); }
        }
      }
      if (!inTut) { SIM.bestTjek(st); const nk = st.best.filter((b) => SIM.bestKlar(b, st)).length; KG.btn(ctx, POS.sell[0], POS.sell[1], 66, 'opgave', () => KG.open(KG.LAG.bestil()), 'bestil', { gold: nk > 0, badge: nk || 0 });
        /* laden kan åbnes overalt (v0.13). Gul, når der er overskud at sælge, advarsel når den er fuld */
        const fuld = SIM.fri(st) <= 0;
        KG.btn(ctx, POS.sell[0] - 150, POS.sell[1], 66, 'lade', () => KG.open(KG.LAG.lade()), 'laden', { gold: SIM.overskudI(st) > 0 });
        if (fuld) ui.warn(ctx, POS.sell[0] - 105, POS.sell[1] - 50, 22); }
      const pw = KG.POWER_ORDER.reduce((a, k) => a + (st.power[k] || 0), 0);
      /* v0.26 (Kaspers ønske 11/12): "Dine ting" med din egen landmand på knappen i stedet for en julegave */
      if (!inTut || KG.TUT.show('gave')) { KG.btn(ctx, POS.gave[0], POS.gave[1], 62, 'blank', () => KG.open(KG.LAG.power()), 'gave', { gold: pw > 0 }); KG.putFit(ctx, 'farmer_head', { look: KG.look() }, POS.gave[0], POS.gave[1] + 4, 92, 92); if (pw) ui.badge(ctx, POS.gave[0] + 45, POS.gave[1] - 45, pw, 24); }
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
        drawPlage(ctx, t);
        drawVejr(ctx, t);
        drawRaev(ctx, t);
      }
      if (!inTut) {
        /* zoom: lup med plus og minus */
        const c = wcam(), zt = c.tz != null ? c.tz : c.z;
        KG.btn(ctx, LW - 76, 300, 46, 'zoomind', () => G.zoomTo(zt * 1.4), 'zoom_ind', { disabled: zt >= ZMAX - 0.01, quiet: false });
        KG.btn(ctx, LW - 76, 410, 46, 'zoomud', () => G.zoomTo(zt / 1.4), 'zoom_ud', { disabled: zt <= ZMIN + 0.01 });
      }
      /* lille kort nederst i midten: fire felter som på gården. Tryk på et felt flyver derhen */
      if (!inTut) {
        const mw = 64, mh = 40, g = 8, x0 = LW / 2 - mw - g / 2, y0 = 960;
        ui.pill(ctx, x0 - 14, y0 - 12, 2 * mw + g + 28, 2 * mh + g + 24, {});
        LIST.forEach((id, i) => {
          const q = GRID[id], x = x0 + q[0] * (mw + g), y = y0 + q[1] * (mh + g), on = i === G.area;
          ctx.fillStyle = on ? '#f6c445' : aabent(id) ? '#8cc068' : '#b9c4ae'; ctx.beginPath(); ctx.roundRect(x, y, mw, mh, 10); ctx.fill();
          if (on) { ctx.lineWidth = 4; ctx.strokeStyle = '#fff6e0'; ctx.stroke(); }
          KG.Z(x - 4, y - 4, mw + 8, mh + 8, () => { KG.sfx.tap(); G.flyTo(i, 1); }, 'prik' + i);
        });
      }
      /* V3.07: en lille knap til Søen ved siden af det lille kort (screens/soe.js) */
      if (!inTut && KG.SOE_UI && KG.SOE_UI.genvej) KG.SOE_UI.genvej(ctx, t, LW / 2 + 140, 1004);
      drawDrag(ctx, t);
      if (KG.TUT && inTut) KG.TUT.draw(ctx, t);
      else if (KG.GUIDE && KG.GUIDE.active()) KG.GUIDE.draw(ctx, t);
      else drawTip(ctx, t);
      FX.draw(ctx);
    },
    tapFree(x, y) {
      if (G.fly) return;
      /* et kast, der stadig glider, standses af et tryk */
      if (G.fling) { G.fling = null; return; }
      const st = KG.st, id = LIST[areaAt(x, y)];   // undefined på engen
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
      setIso(G.farmer.area);
      const f = ISO.iso(G.farmer.gx, G.farmer.gy), z = wcam().z;
      if (Math.abs(x - f[0]) < 70 * z && y > f[1] - 200 * z && y < f[1] + 20 * z) { G.farmer.wave = 1.4; G.farmer.hop = 1; KG.sfx.tap(); KG.say('Hej!'); return; }
      /* gå på opdagelse: tryk på græsset, så går landmanden derhen (i et åbent område) */
      if (tut() || !aabent(id)) { FX.pop(x, y, 'rgba(255,246,224,.6)'); return; }
      setIso(id); const g = ISO.inv(x, y); walkTo(g[0], g[1]); FX.pop(x, y, 'rgba(255,246,224,.8)');
    },
    swipe() {},
    /* træk for at høste: pres på en moden mark */
    press(x, y) {
      if (tut() || G.fly) return false;
      G.fling = null;
      const id = G.plotAt(x, y); if (id < 0) return false;
      const st = KG.st, p = st.plots[id];
      if (p.open && p.crop && KG.now() >= p.readyAt) { G.dragStart('hoest'); return true; }
      return false;
    },
    toolMove(x, y) { G.dragMove(x, y); },
    toolEnd() { G.dragEnd(); },
    /* gården er ét stort kort (v0.8): én finger trækker frit rundt, et kast glider videre */
    canDrag() { return !tut() && !G.drag; },
    drag(dx, dy) {
      const c = wcam(); if (c === TUTW) return;
      const now = performance.now();
      c.tz = null; G.fly = null; G.fling = null; G.holder = true;
      c.cx -= dx / c.z; c.cy -= dy / c.z; clampCam(c);
      /* fart til kastet: kun fra én finger, og målt over de sidste par billeder */
      if (now - (G.knibAt || 0) < 250) { G.spor = []; return; }
      (G.spor = (G.spor || []).filter((q) => now - q[2] < 120)).push([dx, dy, now]);
    },
    dragEnd() {
      G.holder = false;
      const sp = (G.spor || []).filter((q) => performance.now() - q[2] < 120); G.spor = [];
      if (sp.length < 2) return;
      const ms = Math.max(16, sp[sp.length - 1][2] - sp[0][2]), vx = sp.reduce((a, q) => a + q[0], 0) / ms * 1000, vy = sp.reduce((a, q) => a + q[1], 0) / ms * 1000;
      if (Math.hypot(vx, vy) > 300) G.fling = [KG.clamp(vx, -4000, 4000), KG.clamp(vy, -4000, 4000)];
    },
    pinch(f, x, y) { G.knibAt = performance.now(); if (!tut()) { wcam().tz = null; G.fly = null; G.zoomAt(x, y, f); } },
    wheel(dy, x, y) { if (!tut()) { wcam().tz = null; G.fly = null; G.zoomAt(x, y, Math.exp(-dy * 0.0015)); } },
    key(k) {
      if (k === 'ArrowLeft') G.go(-1, 0); else if (k === 'ArrowRight') G.go(1, 0); else if (k === 'ArrowUp') G.go(0, -1); else if (k === 'ArrowDown') G.go(0, 1);
      else if (k === 'Escape' || k === 'p') KG.open(KG.LAG.indstil());
      else if (k >= '1' && k <= '4' && areaId() === 'marken') G.tapPlot(+k - 1);
      else if (k === 'b') G.tapStrip(0); else if (k === 'm' && !tut()) KG.go('kort');
      else if ((k === '+' || k === '=') && !tut()) G.zoomTo((WC.tz || WC.z) * 1.4);
      else if (k === '-' && !tut()) G.zoomTo((WC.tz || WC.z) / 1.4);
      else return false;
    }
  });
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

