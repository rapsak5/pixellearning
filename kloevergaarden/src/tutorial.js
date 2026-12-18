/* ============================================================
   KLØVERGÅRDEN · tutorial.js
   Øvebanen: Ormen Otto viser kerneloopet i tre trin (v0.7, kortere
   efter Kaspers valg 1/12).
     1 så kløver, høst den og se mønterne flyve op (salg direkte)
     2 så hvede, hvor kløveren stod, og se kløveren give ekstra høst
     3 gaven: Frugthaven og en kurv med regnsky, kasse og bog
   Resten forklarer Otto som små tip første gang, man møder noget nyt
   (KG.tip i screens/gaard.js).
   Sekunder i stedet for minutter (crops.js: oeve). Otto taler i bobler,
   som læses op, og en hånd peger på det, man skal trykke på.
   Gården spørger KG.TUT.allow(...) før hvert tryk og melder tilbage med
   KG.TUT.on(...). Bagefter åbner gårdskortet.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM;
  const DONE = KG.STATE.TUT_DONE, TRIN = 3;
  const T = KG.TUT = { step: 0, sub: '', line: '', wait: 0, running: false, age: 0 };
  const LINES = {
    '1tap': () => 'Hej' + (KG.st.navn ? ' ' + KG.st.navn : '') + '! Jeg er Ormen Otto. Tryk på marken.',
    '1menu': 'Vi starter med kløver. Tryk på kløveren.',
    '1vent': 'Nu vokser kløveren. Kløver giver jorden ny kraft.',
    '1hoest': 'Kløveren er klar! Tryk og høst.',
    '1ros': 'Du fik mønter med det samme! Dem køber du frø for.',
    '2tap': 'Så hvede, hvor kløveren stod. Tryk på marken.',
    '2menu': 'Tryk på hveden.',
    '2vent': 'Kløveren har gjort jorden stærk.',
    '2hoest': 'Hveden er klar. Høst den!',
    '2ros': 'Se! Kløveren gav ekstra hvede.',
    '3slut': 'Sådan passer man en økologisk gård. Du får Frugthaven og en kurv med gaver. Kom med ud og se kortet!'
  };
  function set(step, sub) {
    T.step = step; T.sub = sub; T.age = 0; KG.st.tut = step;
    const l = LINES[step + sub]; T.line = typeof l === 'function' ? l() : (l || T.line);
    if (l) KG.say(T.line.replace(/^Hej [^!]+!/, (m) => (KG.VOICE && KG.VOICE.has(m) ? m : 'Hej!')));
  }
  const crop = () => (T.step === 1 ? 'kloever' : 'korn');
  /* V3.06: så-menuen i øvebanen viser kun de to afgrøder, Otto bruger. Så ligger kløveren altid midt på skærmen */
  T.menuIds = () => ['kloever', 'korn'].filter((id) => KG.CROPS[id]);
  T.active = () => T.running && KG.st.tut < DONE;
  T.start = () => {
    const st = KG.st, now = KG.now();
    /* øvebanen starter altid på en frisk mark */
    st.plots = KG.FIELD.plots.map((p) => KG.STATE.newPlot(p.id, p.id < KG.FIELD.start)); st.strips = KG.FIELD.strips.map((s) => KG.STATE.newStrip(s.id, s.id === 0));
    st.trees = KG.ORCHARD.slots.map((x) => KG.STATE.newTree(x.id)); delete st.omraader.frugthaven;
    st.lager = {}; st.moenter = Math.max(st.moenter, KG.REGLER.startMoenter); st.last = now;
    st.plots[0].soil = 0.45;                                       // så kan Otto vise, at kløver løfter jorden
    T.running = true; KG.G.soil = [];
    set(1, 'tap');
  };
  /* Otto giver Frugthaven og en kurv med gaver. Sker også, hvis øvebanen springes over */
  const gaver = () => { const st = KG.st; st.omraader.frugthaven = true; if (!st.sete.tutgave) { st.sete.tutgave = 1; st.power.regnsky += 2; st.power.kasse += 1; st.power.bog += 1; const L0 = KG.REGLER.lagerStart || {}; for (const k in L0) st.lager[k] = (st.lager[k] || 0) + L0[k]; } };
  T.finish = () => {
    const st = KG.st; T.running = false; gaver(); st.tut = DONE; st.last = KG.now(); SIM.opgStart(st);
    KG.trigger('oevebane6');                                       // det første spørgsmål venter som en lille kløver
    KG.save(); KG.go('kort', { first: true });
  };
  /* V3.06: Spring over virker altid, også når så-menuen eller et andet vindue er åbent. Vinduerne lukkes først */
  T.skip = () => { if (KG.top() && KG.top().name === 'spoerg') return; KG.open(KG.LAG.spoerg('Vil du springe øvebanen over?', () => { KG.hush(); while (KG.top()) KG.close(); T.finish(); })); };
  T.cardOK = () => false;
  T.show = () => false;
  T.hint = () => T.line;
  T.allow = (kind, id) => {
    const s = T.step, sub = T.sub;
    if (kind === 'plot') return id === 0 && (sub === 'tap' || sub === 'menu' || sub === 'vent' || sub === 'hoest');
    if (kind === 'crop') return id === crop();
    return false;
  };
  T.on = (ev) => {
    const s = T.step;
    if (ev === 'menu') { if (T.sub === 'tap') set(s, 'menu'); }
    else if (ev === 'sow') set(s, 'vent');
    else if (ev === 'harvest') { set(s, 'ros'); T.wait = s === 1 ? 3.5 : 4.5; }
  };
  T.next = () => {
    if (T.sub === 'ros') { T.wait = 0; set(T.step + 1, T.step + 1 === TRIN ? 'slut' : 'tap'); if (T.step === TRIN) KG.sfx.aaben(); }
    else if (T.sub === 'slut') T.finish();
  };
  T.update = (dt) => {
    if (!T.active()) return;
    T.age += dt;
    const st = KG.st, now = KG.now(), s = T.step, sub = T.sub;
    if (KG.top() && sub === 'menu' && KG.top().name !== 'saa') return;
    if (sub === 'menu' && !KG.top()) set(s, 'tap');                // menuen blev lukket uden valg
    if (sub === 'vent') { const p = st.plots[0]; if (!p.crop) set(s, 'tap'); else if (now >= p.readyAt) set(s, 'hoest'); }
    if (sub === 'ros' && !KG.top() && !KG.FX.busy) { T.wait -= dt; if (T.wait <= 0) T.next(); }
  };

  /* Otto og taleboblen nederst til venstre */
  T.draw = (ctx, t) => {
    if (!T.active()) return;
    const lines = KG.wrap(ctx, T.line, 42, 700), bw = 800, bh = 64 + lines.length * 54, bx = 380, by = 1040 - bh;
    KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, 210, 1056 + Math.sin(t * 2.4) * 5, 290, { rot: Math.sin(t * 1.7) * 0.03 });
    ui.bubble(ctx, bx, by, bw, bh, lines, { tail: [330, by + bh - 60], size: 42 });
    KG.Z(bx, by, bw, bh, () => { if (T.sub === 'ros' || T.sub === 'slut') { KG.sfx.tap(); T.next(); } else KG.say(T.line); }, 'boble');
    if (KG.voiceOK()) KG.sayBtn(ctx, bx + bw + 64, by + bh / 2, 44, T.line, 'otto_laes');
    /* tre prikker: hvor langt er vi */
    for (let i = 1; i <= TRIN; i++) { ctx.fillStyle = i < T.step ? '#6cc94f' : i === T.step ? '#ffc93c' : 'rgba(255,246,224,.6)'; ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 40 + (i - 1) * 38, by - 26, i === T.step ? 15 : 11, 0, 7); ctx.fill(); ctx.stroke(); }
    if (T.sub === 'ros' || T.sub === 'slut') KG.btn(ctx, bx + bw - 20, by + bh - 10, 54, 'next', () => T.next(), 'tut_videre', { gold: true });
    /* Spring over tegnes i drawTop, så den ligger øverst og altid kan trykkes på */
  };
  /* peg-hånden tegnes øverst, også oven på menuer */
  const zonePt = (name) => { const zs = KG.zones(); for (let i = zs.length - 1; i >= 0; i--) if (zs[i].name === name) return [zs[i].x + zs[i].w / 2 + (zs[i].ox || 0), zs[i].y + zs[i].h / 2]; return null; };
  KG.zonePt = zonePt;
  T.target = () => {
    if (!T.active() || KG.fading) return null;
    const sub = T.sub, top = KG.top(), G = KG.G;
    if (top) return top.name === 'saa' ? zonePt('saa_' + crop()) : null;
    if (sub === 'tap') return G.marks.plot0;
    if (sub === 'hoest') return zonePt('klar0') || G.marks.plot0;
    if (sub === 'ros' || sub === 'slut') return zonePt('tut_videre');
    return null;
  };
  T.drawTop = (ctx, t) => {
    const p = T.target(); if (p) ui.hand(ctx, p[0] + 10, p[1] + 20, 1, t);
    /* lille knap til voksne og til børn, der sidder fast. Ligger oven på alt, undtagen selve spørgsmålet */
    if (T.active() && !KG.fading && !(KG.top() && KG.top().name === 'spoerg')) KG.pillBtn(ctx, KG.LW - 320, 1000, 284, 62, 'Spring over', () => T.skip(), 'spring_over', { gold: false, size: 30 });
  };
})();
