/* ============================================================
   KLØVERGÅRDEN · rundvisning.js (v0.23)
   Ormen Otto viser laden og værkstedet, første gang de giver mening
   (Kaspers ønske 11/12). Det er ikke en øvebane: spillet kører som
   normalt, og alle tryk virker. Otto taler i en boble, og en hånd
   peger på det næste, man skal trykke på. Et trin er klaret, når man
   har gjort tingen. "Spring over" lukker rundvisningen.

   Laden (første gang man åbner laden eller siloen, Kaspers ønske 11/12 kl. 18.27):
     tryk på en vare, gem et stykke i frøposen eller hos dyret,
     sælg resten i mønten, siloen viser pladsen. Lukker man laden
     undervejs, beder Otto en om at åbne den igen.
   Bestillinger (første gang man åbner dem):
     sedlerne og bjælkerne, lever en fuld seddel, pilen giver en ny.
   Værkstedet (første gang man åbner det, eller fra niveau 2, når
     man har råd til en hjælper): tryk på værkstedet, vælg en hjælper,
     tryk på Byg, slut.

   Gemmes i st.sete.guide_lade og st.sete.guide_vaerk.
   Gården kalder KG.RUND.update(dt). Laden melder 'flyt' og 'saelg'
   med KG.RUND.on(...). Boblen og hånden tegnes øverst (main.js).
   Venter, mens Ottos guider efter et nyt niveau (guide.js) kører, og omvendt.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM;
  const top = () => KG.top();
  const topName = () => (top() ? top().name : '');
  const pt = (name) => (KG.zonePt ? KG.zonePt(name) : null);
  /* første zone, hvis navn starter med pre (fx 'lever_') */
  const ptPre = (pre) => { const zs = KG.zones(); for (let i = zs.length - 1; i >= 0; i--) { const z = zs[i]; if (z.name && z.name.indexOf(pre) === 0) return [z.x + z.w / 2 + (z.ox || 0), z.y + z.h / 2]; } return null; };
  const lade = () => (topName() === 'lade' ? top() : null);
  const harKasse = (id) => { const L = lade(); return !!(L && L.boxes && L.boxes.some((b) => b.id === id)); };
  const ladeVarer = (st) => SIM.ladeVarer(st).filter((v) => SIM.har(st, v) > 0);
  /* den hjælper, Otto peger på: den første, man kan bygge og har råd til */
  const middel = (st) => { const now = KG.now(); return KG.MIDLER.find((id) => { const v = SIM.bygView(st, id, now); return !v.laast && !v.lvl && !v.bygger && v.naeste && SIM.afford(st, v.naeste.pris); }) || null; };
  const ingenMidler = (st) => KG.MIDLER.every((id) => { const b = st.byg[id] || {}; return !b.lvl && !b.doneAt; });

  const TURE = {
    lade: {
      aabner: 'lade', fra: 1,
      trin: [
        { id: 'knap', line: 'Det, du høster, kommer i laden. Tryk på laden.',
          peg: () => pt('laden'), done: () => topName() === 'lade' },
        { id: 'vare', line: 'Her ligger alt, du har. Tryk på en vare.',
          peg: () => { const st = KG.st, v = ladeVarer(st), helst = ['korn', 'kloever', 'kartofler'].find((k) => v.indexOf(k) >= 0) || v[0]; return helst ? pt('vare_' + helst) : null; },
          done: () => !!(lade() && lade().valgt), back: () => (!lade() ? 0 : null) },
        { id: 'gem',
          line: () => (harKasse('saa') ? 'Grøn er til at så igen. Tryk på frøposen, eller træk et stykke derhen.' : 'Orange er til dyrene. Tryk på dyret, eller træk et stykke derhen.'),
          peg: () => (KG.st.sete.lade_traek ? pt(harKasse('saa') ? 'boks_saa' : 'boks_foder') : null),   // første gang viser laden selv en hånd, der trækker
          skip: () => !!lade() && lade().valgt && !harKasse('saa') && !harKasse('foder'),
          done: (G) => G.n.flyt > 0, back: () => (!lade() ? 0 : !lade().valgt ? 1 : null) },
        { id: 'saelg', line: 'Gul er til salg. Tryk på mønten med prisen, så sælger du resten.',
          peg: () => { const L = lade(); return L && L.valgt ? pt('saelg_' + L.valgt) : null; },
          skip: () => { const L = lade(); return !!(L && L.valgt) && SIM.overskud(KG.st, L.valgt) <= 0; },
          done: (G) => G.n.saelg > 0, back: () => (!lade() ? 0 : !lade().valgt ? 1 : null) },
        { id: 'silo', line: 'Siloen viser, hvor meget der er plads til. Bliver den fuld, kan du bygge den større. Det, du gemmer, bruger du selv. Resten giver mønter.',
          peg: () => pt('plads'), videre: true }
      ]
    },
    bestil: {
      aabner: 'bestil', fra: 0,
      trin: [
        { id: 'seddel', line: 'Her hænger bestillingerne. Hver seddel viser, hvad en kunde gerne vil have. Det, du har i laden, tæller med, og bjælken fyldes, når du høster.',
          peg: () => ptPre('bestvare_0_'), videre: true, slutVedLuk: true },
        { id: 'lever', line: 'Den seddel er fuld. Tryk på Lever, så får du mønter og erfaring.',
          peg: () => ptPre('lever_'), skip: () => topName() !== 'bestil' || !ptPre('lever_'), done: (G) => G.n.lever > 0, slutVedLuk: true },
        { id: 'skift', line: 'Kan du ikke lave en seddel, så smid den i skraldespanden. Om ti minutter kommer der en ny.', peg: () => ptPre('afvis_'), videre: true, slutVedLuk: true }
      ]
    },
    vaerk: {
      aabner: 'vaerksted', fra: 1,
      klar: (st) => st.niveau >= 2 && ingenMidler(st) && !!middel(st),
      start: () => { const G = KG.G; if (G && G.flyTo && G.area !== 3) G.flyTo(3, 1); },
      trin: [
        { id: 'hen', line: 'Nu kan du bygge i værkstedet. Tryk på værkstedet med hammeren.',
          peg: () => pt('vaerk_plus') || pt('vaerksted'), done: () => topName() === 'vaerksted' || topName() === 'byg' },
        { id: 'vaelg', line: () => (middel(KG.st) || topName() !== 'vaerksted' ? 'Her bygger du hjælpere, der passer på afgrøderne uden gift. Tryk på en af dem.' : 'Her bygger du hjælpere, der passer på afgrøderne uden gift. De koster mønter. Kom tilbage, når du har råd.'),
          videre: () => !middel(KG.st) && topName() === 'vaerksted',
          peg: () => { const m = middel(KG.st); return m ? pt('middel_' + m) : null; },
          done: () => topName() === 'byg', back: () => (topName() === '' ? 0 : null) },
        { id: 'byg',
          line: () => { const L = top(), st = KG.st; if (!L || L.name !== 'byg') return ''; const v = SIM.bygView(st, L.id, KG.now()); return v.laast ? 'Den kan du først bygge senere. Tryk på pilen og vælg en anden.' : v.naeste && !SIM.afford(st, v.naeste.pris) ? 'Den har du ikke råd til endnu. Vælg en anden.' : 'Tryk på Byg. Det koster mønter og tager lidt tid.'; },
          peg: () => pt('byg_start'),
          done: () => { const L = top(); return !!(L && L.name === 'byg' && SIM.bygView(KG.st, L.id, KG.now()).bygger); },
          back: () => (topName() === 'vaerksted' ? 1 : topName() === '' ? 0 : null) },
        { id: 'slut', line: 'Nu bygger værkstedet. Det bliver færdigt, også mens du er væk. Der bygges én ting ad gangen.', videre: true }
      ]
    }
  };
  const ORDEN = ['vaerk'];                                 // starter af sig selv. Resten starter, når man åbner vinduet

  const G = KG.RUND = { tur: null, i: 0, line: '', age: 0, ro: 0, n: { flyt: 0, saelg: 0, lever: 0 } };
  G.active = () => !!G.tur;
  /* alle Ottos replikker i rundvisningerne, så de kan indtales (tools/test_stemme.cjs) */
  KG.RUND.LINES = [
    'Den kan du først bygge senere. Tryk på pilen og vælg en anden.',
    'Den har du ikke råd til endnu. Vælg en anden.',
    'Den seddel er fuld. Tryk på Lever, så får du mønter og erfaring.',
    'Det, du høster, kommer i laden. Tryk på laden.',
    'Grøn er til at så igen. Tryk på frøposen, eller træk et stykke derhen.',
    'Gul er til salg. Tryk på mønten med prisen, så sælger du resten.',
    'Her bygger du hjælpere, der passer på afgrøderne uden gift. De koster mønter. Kom tilbage, når du har råd.',
    'Her bygger du hjælpere, der passer på afgrøderne uden gift. Tryk på en af dem.',
    'Her hænger bestillingerne. Hver seddel viser, hvad en kunde gerne vil have. Det, du har i laden, tæller med, og bjælken fyldes, når du høster.',
    'Her ligger alt, du har. Tryk på en vare.',
    'Kan du ikke lave en seddel, så smid den i skraldespanden. Om ti minutter kommer der en ny.',
    'Nu bygger værkstedet. Det bliver færdigt, også mens du er væk. Der bygges én ting ad gangen.',
    'Nu kan du bygge i værkstedet. Tryk på værkstedet med hammeren.',
    'Orange er til dyrene. Tryk på dyret, eller træk et stykke derhen.',
    'Siloen viser, hvor meget der er plads til. Bliver den fuld, kan du bygge den større. Det, du gemmer, bruger du selv. Resten giver mønter.',
    'Tryk på Byg. Det koster mønter og tager lidt tid.'
  ];

  const trin = () => (G.tur ? TURE[G.tur].trin[G.i] : null);
  const lineOf = (s) => (typeof s.line === 'function' ? s.line() : s.line) || G.line;
  const sig = (l) => { if (KG.VOICE && KG.VOICE.has(l)) KG.say(l); else { KG.lastSay = l; } };   // stille, hvis der ikke er en lydfil, så laden ikke bliver afbrudt
  function saet(i) {
    G.i = i; G.age = 0; G.n = { flyt: 0, saelg: 0, lever: 0 };
    if (i >= TURE[G.tur].trin.length) { G.slut(); return; }
    const s = trin(); G.line = lineOf(s); sig(G.line);
  }
  G.start = (id, fra) => { G.tur = id; KG.st.sete['guide_' + id] = 'i gang'; if (!fra && TURE[id].start) TURE[id].start(); saet(fra || 0); KG.sfx.aaben && KG.sfx.aaben(); KG.save(); };
  G.slut = () => { if (!G.tur) return; KG.st.sete['guide_' + G.tur] = 1; G.tur = null; G.ro = 0; KG.save(); };
  G.skip = () => { KG.sfx.tap(); G.slut(); };
  G.on = (ev) => { if (G.tur && G.n[ev] != null) G.n[ev]++; };
  G.info = () => (G.tur ? { tur: G.tur, trin: trin().id, line: G.line } : null);

  G.update = (dt, rolig) => {
    const st = KG.st; if (!st || KG.scr !== 'gaard') return;
    if (!G.tur) {
      /* en ny rundvisning starter først, når der har været ro et par sekunder */
      if (window.KG_GUIDE === false) return;              // testene slår den fra (tools/testlib.cjs)
      if (KG.GUIDE && KG.GUIDE.active()) return;           // en guide efter nyt niveau kører
      /* første gang man åbner laden (eller siloen), bestillingerne eller værkstedet */
      const aaben = topName();
      if (aaben) for (const id in TURE) { if (TURE[id].aabner === aaben && st.sete['guide_' + id] !== 1) { G.start(id, TURE[id].fra); return; } }
      G.ro = rolig ? G.ro + dt : 0; if (G.ro < 2.5) return;
      for (const id of ORDEN) {
        const s = st.sete['guide_' + id]; if (s === 1) continue;
        if (TURE[id].klar && TURE[id].klar(st)) { G.start(id); return; }
      }
      return;
    }
    G.age += dt;
    const s = trin();
    if (s.slutVedLuk && !top()) { G.slut(); return; }      // bestillingerne blev lukket
    if (s.skip && s.skip()) { saet(G.i + 1); return; }
    if (s.done && s.done(G)) { KG.sfx.tap(); saet(G.i + 1); return; }
    if (s.back) { const b = s.back(); if (b != null && b < G.i) { saet(b); return; } }
    const l = lineOf(s); if (l !== G.line) { G.line = l; sig(l); }
  };

  /* Otto og boblen. På gården nederst til venstre som Ottos tip. I et vindue øverst til venstre
     uden Otto selv, så vinduets knapper ikke dækkes */
  const vid = (s) => (typeof s.videre === 'function' ? s.videre() : !!s.videre);
  G.videre = () => { KG.sfx.tap(); saet(G.i + 1); };
  G.draw = (ctx, t) => {
    if (!G.tur || KG.fading) return;
    const s = trin(), vindue = !!top(), a = Math.min(1, G.age * 5 + 0.2), N = TURE[G.tur].trin.length;
    const size = vindue ? 34 : 38, bw = vindue ? 560 : 720, lines = KG.wrap(ctx, G.line, size, bw - 70);
    const bh = (vindue ? 36 : 50) + lines.length * (size + 10);
    /* hånden peger på det næste. Ligger det under boblen nederst, flytter boblen op */
    const videre = vid(s), p = s.peg ? s.peg() : null;
    let bx = vindue ? KG.OX + 200 : 520, by = vindue ? 8 : 1040 - bh - 70, otto = !vindue, ottoX = 420, ottoY = 1000, tail = [490, by + bh - 50];
    if (!vindue && p && p[0] > bx - 140 && p[0] < bx + bw + 60 && p[1] > by - 120 && p[1] < 1080) { bx = KG.LW / 2 - bw / 2 + 80; by = 150; ottoX = bx - 110; ottoY = by + bh + 30; tail = [bx + 20, by + bh - 30]; }
    ctx.save(); ctx.globalAlpha = a;
    if (otto) KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, ottoX, ottoY + Math.sin(t * 2.4) * 5, by === 150 ? 170 : 220, { rot: Math.sin(t * 1.7) * 0.03 });
    ui.bubble(ctx, bx, by, bw, bh, lines, otto ? { tail, size } : { size });
    ctx.restore();
    KG.Z(bx, by, bw, bh, () => { if (videre) G.videre(); else sig(G.line); }, 'guide_boble');
    /* prikker: hvor langt er vi (kun på gården) */
    if (!vindue) for (let i = 0; i < N; i++) { ctx.fillStyle = i < G.i ? '#6cc94f' : i === G.i ? '#ffc93c' : 'rgba(255,246,224,.75)'; ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 40 + i * 34, by + (by === 150 ? bh + 26 : -26), i === G.i ? 13 : 10, 0, 7); ctx.fill(); ctx.stroke(); }
    if (videre) KG.btn(ctx, vindue ? bx + bw + 62 : bx + bw - 10, vindue ? by + bh / 2 : by + bh - 6, 50, 'next', () => G.videre(), 'guide_videre', { gold: true });
    else if (vindue) KG.pillBtn(ctx, bx + bw + 20, by, 210, 52, 'Spring over', () => G.skip(), 'guide_spring', { gold: false, size: 24 });
    else KG.pillBtn(ctx, bx + bw - 230, by === 150 ? by + bh + 8 : by - 66, 230, 54, 'Spring over', () => G.skip(), 'guide_spring', { gold: false, size: 26 });
    const h = p || (videre ? pt('guide_videre') : null);
    if (h) ui.hand(ctx, h[0] + 10, h[1] + 20, 1, t);
  };
})();
