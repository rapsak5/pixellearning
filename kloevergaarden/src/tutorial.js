/* ============================================================
   KLØVERGÅRDEN · tutorial.js
   Øvebanen: Ormen Otto viser motoren i seks trin oven på Marken.
     1 så kløver            4 så hvede efter kløver og se ekstra høst
     2 vent, mens den gror  5 så hvede igen og se ormemåleren falde
     3 høst og sælg         6 så en blomsterstribe, få første kløverblad
                              og første Vidste du-kort (oevebane6)
   Sekunder i stedet for minutter (crops.js: oeve). Otto taler i bobler,
   som læses op, og en hånd peger på det, man skal trykke på.
   Gården spørger KG.TUT.allow(...) før hvert tryk og melder tilbage med
   KG.TUT.on(...). Bagefter åbner gårdskortet.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM;
  const DONE = KG.STATE.TUT_DONE;
  const T = KG.TUT = { step: 0, sub: '', line: '', wait: 0, running: false, age: 0 };
  const LINES = {
    '1tap': () => 'Hej' + (KG.st.navn ? ' ' + KG.st.navn : '') + '! Jeg er Ormen Otto. Tryk på marken.',
    '1menu': 'Vi starter med kløver. Tryk på kløveren.',
    '2vent': 'Nu vokser kløveren. Kløver giver jorden ny kraft.',
    '3hoest': 'Kløveren er klar! Tryk og høst.',
    '3bod': 'Flot! Tryk på mønten og sælg din kløver.',
    '3saelg': 'Tryk på sælg.',
    '3ros': 'Du fik mønter! Dem køber du frø for.',
    '4tap': 'Så hvede, hvor kløveren stod. Tryk på marken.',
    '4menu': 'Tryk på hveden.',
    '4vent': 'Kløveren har gjort jorden stærk.',
    '4hoest': 'Hveden er klar. Høst den!',
    '4ros': 'Se! Kløveren gav ekstra hvede.',
    '5tap': 'Prøv at så hvede en gang til.',
    '5menu': 'Tryk på hveden igen.',
    '5vent': 'Hvede to år i træk. Jorden er træt. Se ormemåleren falde.',
    '5hoest': 'Høst hveden.',
    '5ros': 'Kun det halve. Jorden vil have noget nyt næste gang.',
    '6tap': 'Nu sår vi blomster. Tryk på striben.',
    '6menu': 'Tryk på blomsterne.',
    '6vent': 'Blomster lokker bier og mariehøns til.',
    '6blad': 'Et kløverblad! Tryk og tag det.',
    '6kort': 'Her er dit første kort.',
    '6slut': 'Sådan passer man en økologisk gård. Kom med ud og se kortet!'
  };
  function set(step, sub) {
    T.step = step; T.sub = sub; T.age = 0; KG.st.tut = step;
    const l = LINES[step + sub]; T.line = typeof l === 'function' ? l() : (l || T.line);
    if (l) KG.say(T.line.replace(/^Hej [^!]+!/, (m) => (KG.VOICE && KG.VOICE.has(m) ? m : 'Hej!')));
  }
  const crop = () => (T.step === 1 ? 'kloever' : T.step === 6 ? 'blomst' : 'korn');
  T.active = () => T.running && KG.st.tut < DONE;
  T.start = () => {
    const st = KG.st, now = KG.now();
    /* øvebanen starter altid på en frisk mark */
    st.plots = KG.FIELD.plots.map((p) => KG.STATE.newPlot(p.id)); st.strips = KG.FIELD.strips.map((s) => KG.STATE.newStrip(s.id));
    st.lager = {}; st.moenter = Math.max(st.moenter, KG.REGLER.startMoenter); st.last = now;
    T.running = true; KG.G.soil = [];
    set(1, 'tap');
  };
  T.finish = () => { const st = KG.st; T.running = false; st.tut = DONE; st.last = KG.now(); KG.save(); KG.go('kort', { first: true }); };
  T.skip = () => KG.open(KG.LAG.spoerg('Vil du springe øvebanen over?', () => { KG.hush(); T.finish(); }));
  T.cardOK = () => T.step === 6 && T.sub === 'kort';
  T.show = (what) => (what === 'sell' ? T.step >= 3 : false);
  T.hint = () => T.line;
  T.allow = (kind, id) => {
    const s = T.step, sub = T.sub;
    if (kind === 'plot') return id === 0 && ((s === 1 || s === 4 || s === 5) || (s === 2) || (s === 3 && sub === 'hoest'));
    if (kind === 'strip') return id === 0 && s === 6 && sub !== 'kort' && sub !== 'slut';
    if (kind === 'crop') return id === crop();
    if (kind === 'sell') return s === 3 && (sub === 'bod' || sub === 'saelg');
    return false;
  };
  T.on = (ev, d) => {
    const s = T.step;
    if (ev === 'menu') { if (T.sub === 'tap') set(s, 'menu'); }
    else if (ev === 'sow') { if (s === 1) set(2, 'vent'); else set(s, 'vent'); }
    else if (ev === 'harvest') { if (s === 3) set(3, 'bod'); else if (s === 4 || s === 5) { set(s, 'ros'); T.wait = 4.5; } }
    else if (ev === 'sellOpen') { if (s === 3) set(3, 'saelg'); }
    else if (ev === 'sell') { set(3, 'ros'); T.wait = 3.2; }
    else if (ev === 'sowStrip') set(6, 'vent');
    else if (ev === 'claim') {
      KG.trigger('oevebane6');
      if (KG.cardQueue.length) set(6, 'kort'); else set(6, 'slut');
    } else if (ev === 'cardClosed') set(6, 'slut');
  };
  T.next = () => { if (T.sub === 'ros') { T.wait = 0; set(T.step + 1, 'tap'); } else if (T.sub === 'slut') T.finish(); };
  T.update = (dt) => {
    if (!T.active()) return;
    T.age += dt;
    const st = KG.st, now = KG.now(), s = T.step, sub = T.sub;
    if (KG.top() && sub === 'menu' && KG.top().name !== 'saa') return;
    if (sub === 'menu' && !KG.top()) set(s, 'tap');                 // menuen blev lukket uden valg
    if (sub === 'saelg' && !KG.top()) set(3, 'bod');
    if (sub === 'vent') {
      if (s === 6) { if (SIM.stripBlade(st, st.strips[0], now) > 0) set(6, 'blad'); else if (!st.strips[0].endAt) set(6, 'tap'); }
      else { const p = st.plots[0]; if (!p.crop) set(s === 2 ? 1 : s, 'tap'); else if (now >= p.readyAt) set(s === 2 ? 3 : s, 'hoest'); }
    }
    if (sub === 'ros' && !KG.top() && !KG.FX.busy) { T.wait -= dt; if (T.wait <= 0) set(s + 1, 'tap'); }
    if (sub === 'kort' && !KG.top() && !KG.cardQueue.length && T.age > 1.5) set(6, 'slut');
  };

  /* Otto og taleboblen nederst til venstre */
  T.draw = (ctx, t) => {
    if (!T.active()) return;
    const lines = KG.wrap(ctx, T.line, 42, 700), bw = 800, bh = 64 + lines.length * 54, bx = 380, by = 1040 - bh;
    KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, 210, 1056 + Math.sin(t * 2.4) * 5, 290, { rot: Math.sin(t * 1.7) * 0.03 });
    ui.bubble(ctx, bx, by, bw, bh, lines, { tail: [330, by + bh - 60], size: 42 });
    KG.Z(bx, by, bw, bh, () => { if (T.sub === 'ros' || T.sub === 'slut') { KG.sfx.tap(); T.next(); } else KG.say(T.line); }, 'boble');
    if (KG.voiceOK()) KG.sayBtn(ctx, bx + bw + 64, by + bh / 2, 44, T.line, 'otto_laes');
    /* seks prikker: hvor langt er vi */
    for (let i = 1; i <= 6; i++) { ctx.fillStyle = i < T.step ? '#6cc94f' : i === T.step ? '#ffc93c' : 'rgba(255,246,224,.6)'; ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 40 + (i - 1) * 38, by - 26, i === T.step ? 15 : 11, 0, 7); ctx.fill(); ctx.stroke(); }
    if (T.sub === 'ros' || T.sub === 'slut') KG.btn(ctx, bx + bw - 20, by + bh - 10, 54, 'next', () => T.next(), 'tut_videre', { gold: true });
    /* lille knap til voksne */
    KG.pillBtn(ctx, 1600, 990, 284, 62, 'Spring over', () => T.skip(), 'spring_over', { gold: false, size: 30 });
  };
  /* peg-hånden tegnes øverst, også oven på menuer */
  const zonePt = (name) => { const zs = KG.zones(); for (let i = zs.length - 1; i >= 0; i--) if (zs[i].name === name) return [zs[i].x + zs[i].w / 2, zs[i].y + zs[i].h / 2]; return null; };
  KG.zonePt = zonePt;
  T.target = () => {
    if (!T.active() || KG.fading) return null;
    const s = T.step, sub = T.sub, top = KG.top(), G = KG.G;
    if (top) {
      if (top.name === 'saa') return zonePt('saa_' + crop());
      if (top.name === 'salg') return zonePt('saelg_alt');
      return null;
    }
    if (sub === 'tap') return s === 6 ? G.marks.stribe0 : G.marks.plot0;
    if (sub === 'hoest') return zonePt('klar0') || G.marks.plot0;
    if (sub === 'bod') return zonePt('saelg');
    if (sub === 'blad') return zonePt('blad0');
    if (sub === 'ros' || sub === 'slut') return zonePt('tut_videre');
    return null;
  };
  T.drawTop = (ctx, t) => { const p = T.target(); if (p) ui.hand(ctx, p[0] + 10, p[1] + 20, 1, t); };
})();
