/* ============================================================
   KLØVERGÅRDEN · guide.js (v0.22)
   Ottos små guider efter et nyt niveau. Kaspers ønske 11/12: når man
   når et nyt niveau, skal der være en tutorial til dyrene og til
   Frugthaven.
     niveau 2   Frugthaven (plant to sorter, bier, bærbuske) og høns
     niveau 3   får · niveau 4 løbeænder · niveau 5 køer · niveau 7 grise
   En guide flyver hen til stedet, Otto siger, hvad man skal gøre, og en
   hånd peger. Et trin er klaret, når man har gjort det, eller når man
   trykker på pilen. Trin, der allerede er klaret, springes over.
   Hver guide vises én gang (st.sete.guide_<id>). ?guide=frugthaven,
   ?guide=hoens osv. viser en guide igen til test.
   Alle replikker er faste sætninger, så de kan indtales.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM;
  const LIST = ['marken', 'frugthaven', 'skovkanten', 'gaarden'];
  const DYRTXT = {
    hoens: {
      koeb: 'Her bor hønsene. Tryk på plusset og få din første høne.',
      mad: 'Hønsene spiser hvede. Tryk på boblen og giv dem mad.',
      saml: 'Nu lægger hønsene æg. Når boblen kommer, trykker du og samler æggene. Gem hvede i laden, så de kan spise igen.'
    },
    faar: {
      koeb: 'Nu kan du få får. Tryk på plusset i folden.',
      mad: 'Fårene spiser kløver. Tryk på boblen og giv dem mad.',
      saml: 'Ulden vokser langsomt. Når boblen kommer, klipper du fårene og får uld. Gem kløver i laden, så de kan spise igen.'
    },
    loebeaender: {
      koeb: 'Nu kan du få løbeænder. De bor ved Marken. Tryk på plusset.',
      mad: 'Løbeænderne spiser hvede. Tryk på boblen og giv dem mad.',
      saml: 'Ænderne spiser snegle mellem rækkerne, så kål og jordbær kan gro. Når boblen kommer, samler du æg.'
    },
    koeer: {
      koeb: 'Nu kan du få køer. Tryk på plusset i folden.',
      mad: 'Køerne spiser kløver. Tryk på boblen og giv dem mad.',
      saml: 'Når boblen kommer, samler du mælk. Køerne giver også gødning til jorden. Gem kløver i laden, så de kan spise igen.'
    },
    grise: {
      koeb: 'Nu kan du få grise. Tryk på plusset i folden.',
      mad: 'Grisene spiser kartofler. Tryk på boblen og giv dem mad.',
      saml: 'Grisene roder i jorden og giver gødning. Gødning gør en træt mark glad igen.'
    }
  };
  const FH = {
    plant: 'Det her er Frugthaven. Her planter du æbletræer. Tryk på plusset.',
    sort: 'Plant en anden sort ved siden af. Bierne bærer blomsterstøv fra træ til træ, så to sorter giver flere æbler.',
    bier: 'Bierne her viser, hvor godt træerne bliver bestøvet. Et bistade fra butikken giver fuld høst.',
    busk: 'Du kan også plante bærbuske. Tryk på et lille plus.',
    pluk: 'Når der kommer en boble over træet, trykker du og plukker æblerne.'
  };
  /* V3.11 (Kaspers ønske 20/12): en guide første gang man er ved Søen. Den viser træerne, brændeskuret, siv og pil,
     bådhuset, de tre minispil og vejen hjem. Hvert sted har desuden sin egen boble første gang (menuhjaelp.js) */
  const SOE = {
    velkommen: 'Velkommen ved søen. Her kan du lave en masse, mens du venter på gården.',
    trae: 'Her fælder du træer. Hug, og sav i takt. Træet giver stammer. Birken giver også bark.',
    braende: 'Her flækker du stammerne til brænde. Brændet skal tørre i brændeskuret, før du kan bruge det i røgeriet.',
    siv: 'Høst siv og pil ved bredden. Dem bruger du til at sætte husene i stand.',
    baad: 'Bådhuset er en ruin. Sæt det i stand. Så kan du sætte net og ruser ude i søen.',
    spil: 'Mens du venter, kan du fælde træer, flække brænde, fiske med stangen eller plukke svampe. Tryk på knapperne nederst.',
    hjem: 'Knappen med huset fører dig hjem til gården.'
  };
  /* trinene. peg: zoner, hånden peger på (første, der findes; * er et præfiks). klar: trinet er gjort */
  function steps(id) {
    if (id === 'soeen') {
      return [
        { scr: 'soe', say: SOE.velkommen, knap: true },
        { scr: 'soe', say: SOE.trae, peg: () => ['skovhugst'], klar: (st) => (st.lager.stamme || 0) > 0, knap: true },
        { scr: 'soe', say: SOE.braende, peg: () => ['braendeplads'], knap: true },
        { scr: 'soe', say: SOE.siv, peg: () => ['siv_omr*', 'pil_omr*'], knap: true },
        { scr: 'soe', say: SOE.baad, peg: () => ['hus_baadhus'], knap: true },
        { scr: 'soe', say: SOE.spil, peg: () => ['knap_fisk', 'knap_svamp', 'knap_braende', 'knap_skov'], knap: true },
        { scr: 'soe', say: SOE.hjem, peg: () => ['til_gaarden'], knap: true }
      ];
    }
    if (id === 'frugthaven') {
      const mangler = () => { const st = KG.st, h = {}; st.trees.forEach((t) => { if (t.sort) h[t.sort] = 1; }); return KG.TREE_ORDER.filter((s) => !h[s]); };
      return [
        { omr: 'frugthaven', say: FH.plant, peg: () => ['sort_aeble', 'sort_aeble2', 'plant*'], klar: (st) => SIM.treeCount(st) >= 1 },
        { omr: 'frugthaven', say: FH.sort, peg: () => mangler().map((s) => 'sort_' + s).concat(['plant*']), klar: (st) => SIM.treeSorts(st) >= 2 },
        { omr: 'frugthaven', say: FH.bier, peg: () => ['bestoevning'], knap: true },
        { omr: 'frugthaven', say: FH.busk, peg: () => ['busk_*', 'buskplads*'], klar: (st) => SIM.buskCount(st) >= 1, knap: true },
        { omr: 'frugthaven', say: FH.pluk, peg: () => ['pluk*', 'trae_tap*'], knap: true }
      ];
    }
    const D = KG.DYR[id], tx = DYRTXT[id]; if (!D || !tx) return [];
    const omr = id === 'loebeaender' ? 'marken' : 'skovkanten';
    const fokus = () => KG.G.flokPt(id);
    return [
      { omr, fokus, say: tx.koeb, peg: () => ['koeb_dyr', 'dyr_' + id, 'flok_tap_' + id], klar: (st) => st.dyr[id].n >= 1 },
      { omr, fokus, say: tx.mad, peg: () => ['giv_mad', 'fodr_' + id, 'flok_tap_' + id], klar: (st) => st.dyr[id].n >= 1 && SIM.flokView(st, id, KG.now()).state !== 'sulten' },
      { omr, say: tx.saml, peg: () => ['saml', 'saml_' + id, 'flok_tap_' + id], knap: true }
    ];
  }
  const GU = KG.GUIDE = { kø: [], nu: null, LINES: [].concat(Object.values(FH), Object.values(SOE), ...Object.values(DYRTXT).map((x) => Object.values(x))) };
  const tut = () => KG.TUT && KG.TUT.active();
  GU.active = () => !!GU.nu;
  /* hvilke guider hører til et niveau */
  GU.forNiveau = (lv) => {
    const u = KG.NIVEAU[lv] || {}, ud = [];
    if (lv >= 2) { ud.push('frugthaven'); ud.push('hoens'); }
    if (u.dyr) ud.push(u.dyr);
    return ud;
  };
  GU.queue = (id, force) => {
    const st = KG.st; if (!st || (!force && st.sete['guide_' + id]) || GU.kø.includes(id) || (GU.nu && GU.nu.id === id)) return;
    if (id !== 'frugthaven' && id !== 'soeen' && !KG.DYR[id]) return;
    GU.kø.push(id);
  };
  /* testene slår guiderne fra med window.KG_GUIDE = false (som KG_PLAGER) */
  GU.niveau = (lv) => { if (window.KG_GUIDE === false) return; GU.forNiveau(lv).forEach((id) => GU.queue(id)); };
  /* guiden, der er klaret i forvejen, vises ikke (fx har man allerede høns) */
  const alleredeGjort = (id) => steps(id).every((s) => s.klar && s.klar(KG.st));
  function begin(id) {
    const st = KG.st; st.sete['guide_' + id] = 1;
    if (id === 'frugthaven') st.sete.tip_frugthaven = 1; else if (id !== 'soeen') st.sete.tip_skovkanten = 1;
    if (alleredeGjort(id)) { KG.save(); return; }
    GU.nu = { id, steps: steps(id), i: -1, age: 0 };
    KG.save(); next();
  }
  function next() {
    const g = GU.nu; if (!g) return;
    g.i++;
    while (g.i < g.steps.length && g.steps[g.i].klar && g.steps[g.i].klar(KG.st)) g.i++;
    if (g.i >= g.steps.length) { GU.nu = null; return; }
    g.age = 0; g.flown = false;
    KG.say(g.steps[g.i].say);
  }
  GU.next = () => { KG.sfx.tap(); next(); };
  GU.skip = () => { KG.hush(); GU.nu = null; };
  /* ?guide=id viser en guide igen (test) */
  const qs = (() => { try { return new URLSearchParams(location.search).get('guide'); } catch (e) { return null; } })();
  let qsDone = false;
  GU.update = (dt) => {
    if (tut() || (KG.scr !== 'gaard' && KG.scr !== 'soe')) return;
    /* V3.11: en guide hører til én skærm. Går man derfra, stopper den */
    if (GU.nu && (GU.nu.id === 'soeen') !== (KG.scr === 'soe')) GU.nu = null;
    if (qs && !qsDone) { qsDone = true; qs.split(',').forEach((x) => GU.queue(x, true)); }
    const g = GU.nu;
    if (g) {
      g.age += dt;
      const s = g.steps[g.i], G = KG.G;
      /* kameraet flyver én gang pr. trin hen til stedet, når der er ro */
      if (KG.scr === 'gaard' && !g.flown && !KG.top() && !KG.fading && !G.fly && !G.holder) {
        g.flown = true;
        const p = s.fokus && s.fokus(), j = LIST.indexOf(s.omr);
        if (p && (p[0] < 300 || p[0] > KG.LW - 300 || p[1] < 260 || p[1] > KG.H - 300)) G.flyToScreen(p[0] + KG.LW * 0.15, p[1] - 60, p[1] > KG.H - 300 ? 0.72 : 1);   // lidt til venstre for midten, så det lille kort nederst ikke dækker
        else if (!p && j >= 0 && G.area !== j) G.flyTo(j, 1);
      }
      /* V3.11: ved Søen glider kameraet én gang pr. trin hen til det, Otto peger på, hvis det ligger i kanten */
      if (KG.scr === 'soe' && !g.flown && g.age > 0.55 && !KG.top() && KG.SOE_UI && KG.SOE_UI.kigPaa) {
        g.flown = true; const p = GU.target();
        if (p && (p[0] < 420 || p[0] > KG.LW - 420 || p[1] < 260 || p[1] > KG.H - 300) && !(s.peg && /^(knap_|til_)/.test(s.peg()[0]))) KG.SOE_UI.kigPaa(p[0], p[1]);
      }
      if (s.klar && g.age > 0.4 && s.klar(KG.st) && !KG.FX.busy) { if (!KG.top() || g.age > 1.2) next(); }
      return;
    }
    const G = KG.G;
    if (GU.kø.length && !(KG.RUND && KG.RUND.active()) && !KG.top() && !KG.fading && (KG.scr !== 'gaard' || (!G.holder && !G.fly && !G.tipNu)) && !(KG.st._nye && KG.st._nye.length)) {
      /* den første guide, der kan vises nu. De andre bliver i køen */
      const ok = (id) => (id === 'soeen' ? KG.scr === 'soe' : KG.scr !== 'gaard' ? false : id === 'frugthaven' ? !!KG.st.omraader.frugthaven : KG.st.niveau >= (KG.DYR[id].niveau || 1));
      const j = GU.kø.findIndex(ok);
      if (j >= 0) begin(GU.kø.splice(j, 1)[0]);
    }
  };
  /* Otto og taleboblen nederst til venstre (samme sted som øvebanen) */
  GU.draw = (ctx, t) => {
    const g = GU.nu; if (!g) return;
    const s = g.steps[g.i], a = Math.min(1, g.age * 4);
    const lines = KG.wrap(ctx, s.say, 40, 700), bw = 800, bh = 64 + lines.length * 52;
    /* peger hånden ned bag boblen, flytter Otto og boblen op i midten */
    const p = GU.target(), op = !!p && p[1] > 700 && p[0] < 1300;
    const bx = op ? KG.LW / 2 - 300 : 380, by = op ? 150 : 1040 - bh, ox = bx - 170, oy = op ? by + bh + 40 : 1056;
    ctx.save(); ctx.globalAlpha = a;
    KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, ox, oy + Math.sin(t * 2.4) * 5, op ? 230 : 290, { rot: Math.sin(t * 1.7) * 0.03 });
    ui.bubble(ctx, bx, by, bw, bh, lines, { tail: [bx - 50, by + bh - 60], size: 40 });
    ctx.restore();
    KG.Z(bx, by, bw, bh, () => KG.say(s.say), 'guide_boble');
    /* prikker: hvor langt er guiden */
    for (let i = 0; i < g.steps.length; i++) { ctx.fillStyle = i < g.i ? '#6cc94f' : i === g.i ? '#ffc93c' : 'rgba(255,246,224,.6)'; ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 40 + i * 38, by - 26, i === g.i ? 15 : 11, 0, 7); ctx.fill(); ctx.stroke(); }
    KG.btn(ctx, bx + bw - 20, by + bh - 10, 54, 'next', () => GU.next(), 'guide_videre', { gold: !s.klar || s.knap });
    if (KG.voiceOK()) KG.sayBtn(ctx, bx + bw + 64, by + bh / 2, 44, s.say, 'guide_laes');
    KG.btn(ctx, bx + bw - 20, by - 40, 34, 'close', () => GU.skip(), 'guide_luk');
  };
  /* hånden peger på det, man skal trykke på, også oven på menuer */
  const find = (names) => {
    const zs = KG.zones();
    for (const n of names) {
      const pre = n.endsWith('*') ? n.slice(0, -1) : null;
      /* V3.11: er der flere (fx træerne ved søen), peges der på den, der ligger mest frit af knapperne i kanten */
      let bedst = null, bv = -1e9;
      for (let i = zs.length - 1; i >= 0; i--) {
        const z = zs[i]; if (pre ? !z.name.startsWith(pre) : z.name !== n) continue;
        const x = z.x + z.w / 2 + (z.ox || 0), y = z.y + z.h / 2;
        if (x < 0 || x > KG.LW || y < 0 || y > KG.H) continue;
        if (!pre) return [x, y];
        const v = Math.min(x - 260, KG.LW - 260 - x, y - 200, KG.H - 160 - y);
        if (v > bv) { bv = v; bedst = [x, y]; }
      }
      if (bedst) return bedst;
      /* V3.16: ved Søen kan stedet ligge uden for skærmen (fx skovhugsten). Så peges der på dets plads på lærredet, og kameraet glider derhen */
      if (KG.scr === 'soe' && !pre && KG.SOE_PLADS && KG.SOE_PLADS[n] && KG.SOE_UI && KG.SOE_UI.W2S) { const q = KG.SOE_PLADS[n]; return KG.SOE_UI.W2S(q[0], q[1] - 120); }
    }
    return null;
  };
  GU.target = () => {
    const g = GU.nu; if (!g || KG.fading || (KG.G && KG.G.fly)) return null;
    const s = g.steps[g.i]; if (g.age < 0.5 || !s.peg) return null;
    if (KG.top() && s.scr === 'soe') return null;
    return find(s.peg());
  };
  GU.drawTop = (ctx, t) => { const p = GU.target(); if (p) ui.hand(ctx, p[0] + 10, p[1] + 20, 1, t); };
})();
