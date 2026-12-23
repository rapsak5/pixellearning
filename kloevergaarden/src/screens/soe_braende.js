/* ============================================================
   KLØVERGÅRDEN · screens/soe_braende.js  (V3.08, Kaspers ønske 20/12 2026)
   Brændespillet ved søen: flæk kævler på huggeblokken.
   Øksen glider frem og tilbage over kævlen. Tryk (eller stryg ned), når den er lige over revnen.
   V3.14 (Kaspers ønske 22/12): små kævler flækker på ét slag, mellemstore på to og store på tre RIGTIGE slag i streg i
   den samme revne. Rammer man forbi, starter man forfra på kævlen. Knaster gør revnen sværere at ramme.
   Rammer man ved siden af, sidder øksen fast: tryk igen for at trække den ud.
   Først egne stammer fra laden (4 stykker vådt brænde hver), så dagens vindfælder (1 stykke).
   Lutter perfekte hug på en kævle giver et ekstra stykke. Brændet er vådt og skal tørre i brændeskuret.
   Reglerne ligger i sim/soeen.js (SIM.braendeTur og SIM.braendeSlut).
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG; if (!KG || !KG.SOE || !KG.SOE_UI) return;
  const ui = KG.ui, COL = KG.COL, SIM = KG.SIM, FX = KG.FX, S = KG.SOE, L = KG.SOE_LINES, LAG = KG.LAG, SOE = KG.SOE_UI, SND = KG.SOE_SND;
  const zoneHit = (x, y) => KG.zones().some((z) => z.name && z.name !== 'udenfor' && x - z.ox >= z.x && x - z.ox < z.x + z.w && y >= z.y && y < z.y + z.h);
  const ART = { birk: { bark: '#efece2', streg: '#2a2420', ved: '#f2dcae' }, boeg: { bark: '#9a9488', streg: '#6a665c', ved: '#e8c48a' }, el: { bark: '#5a4a3c', streg: '#3a2e24', ved: '#e8a070' } };
  const B = KG.SOE_B = { aktiv: false, kaevler: [], idx: 0, stykker: [], cur: null, m: 0, dir: 1, fase: 'sigt', t0: 0, perfekte: 0, egne: 0, vind: 0, stak: 0, msg: null, tur: null, tStart: 0 };
  const CX = () => KG.LW / 2, TOP = 770;
  function nyTur() {
    const tur = SIM.braendeTur(KG.st, KG.now()), list = [];
    for (let i = 0; i < tur.n; i++) {
      const arter = Object.keys(ART);
      const n = i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 3 : S.braende.slag[Math.floor(Math.random() * S.braende.slag.length)];
      list.push({ art: arter[Math.floor(Math.random() * arter.length)], slag: n, stor: n >= 3, knast: i >= 3 && Math.random() < 0.35, egen: i < tur.egne });
    }
    Object.assign(B, { aktiv: false, kaevler: list, idx: 0, stykker: [], cur: null, perfekte: 0, egne: 0, vind: 0, stak: 0, msg: null, tur, flyv: [] });
  }
  function naesteKaevle() {
    if (B.idx >= B.kaevler.length) { slutTur(); return; }
    const k = B.kaevler[B.idx]; B.perfLog = true;
    B.stykker = [{ r: [0, 0.68, 0.82, 0.96][k.slag] || 0.8, n: k.slag, ramt: 0 }]; naesteStykke();
  }
  function naesteStykke() {
    const k = B.kaevler[B.idx], p = B.stykker.shift();
    const w = [0, 0.27, 0.27, 0.25][p.n] * (k.knast ? 0.7 : 1) * Math.max(0.65, 1 - B.idx * 0.04);
    B.cur = Object.assign(p, { c: (Math.random() - 0.5) * 0.7, w });
    B.m = Math.random() < 0.5 ? -0.95 : 0.95; B.dir = B.m < 0 ? 1 : -1; B.fase = 'sigt'; B.t0 = KG.time;
    B.spd = 1.0 + B.idx * 0.12;
  }
  const besked = (txt, col) => { B.msg = { txt, col: col || '#fff6e0', t0: KG.time }; };
  function hug() {
    if (!B.aktiv || KG.top()) return;
    if (B.fase === 'fast') { B.fase = 'ud'; B.t0 = KG.time; SND.knaek && SND.knaek(); return; }
    if (B.fase !== 'sigt') return;
    B.fase = 'hug'; B.t0 = KG.time; B.slag = B.m;
  }
  function vurder() {
    const p = B.cur, diff = Math.abs(B.slag - p.c), k = B.kaevler[B.idx];
    if (diff <= p.w) {
      const perf = diff <= p.w * 0.4; if (!perf) B.perfLog = false;
      SND.oekse(); p.ramt++; B.ryst = KG.time;
      if (p.ramt < p.n) { besked(p.ramt + ' af ' + p.n, perf ? '#ffe27a' : '#fff6e0'); B.fase = 'ud'; B.t0 = KG.time; B.spd *= 1.1; return; }
      if (p.n > 1) SND.knaek();
      besked(perf ? L.braendePerfekt : 'Flækket', perf ? '#ffe27a' : '#fff6e0');
      B.flyv.push({ t0: KG.time, r: p.r, art: k.art }); B.fase = 'flyv'; B.t0 = KG.time; B.stak += 1 + p.n;
    } else {
      B.perfLog = false; B.fase = 'fast'; B.t0 = KG.time; KG.sfx.forkert(); besked(p.n > 1 && p.ramt ? 'Forfra. ' + p.n + ' i streg' : 'Øksen sidder fast', '#ffd0a0'); p.ramt = 0;
      if (!KG.st.soe.set.oekseFast) { KG.st.soe.set.oekseFast = 1; KG.say(L.braendeFast); }
    }
  }
  function kaevleFaerdig() {
    const k = B.kaevler[B.idx]; if (k.egen) B.egne++; else B.vind++;
    if (B.perfLog) { B.perfekte++; FX.text(CX() + 260, TOP - 260, '+1', { fill: '#ffe27a' }); }
    B.idx++; naesteKaevle();
  }
  function slutTur() {
    if (!B.aktiv) return; B.aktiv = false;
    const r = SIM.braendeSlut(KG.st, { egne: B.egne, vind: B.vind, perfekte: B.perfekte }, KG.now());
    B.res = r; KG.trigger('soe_flaek'); KG.save(); KG.open(LAG.braendeSlut(r));
  }
  function startTur() { B.aktiv = true; B.tStart = KG.time; naesteKaevle(); KG.say(L.braendeStart); }

  /* ---------- tegninger i kode ---------- */
  const billede = (fil) => (KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI && KG.UI.bild && KG.UI.bild(fil) ? KG.GRAFIK.filer[fil] : null);
  const KB = 330, KT = 0.19;                                  // V3.14: kævlens bredde ved r = 1, og hvor midten af endetræet er i billedet (andel af højden)
  const topAf = (y, r, art) => { const e = billede('braende_kaevle_' + art); return e ? y - KB * r * (e.bb[3] - e.bb[1]) / (e.bb[2] - e.bb[0]) * (1 - KT) + 22 * r : y - 250 * r; };
  const bredde = (r, art) => (billede('braende_kaevle_' + art) ? KB : 300) * r;
  /* Geminis kævle med det grønne felt og revnen, der vokser for hvert rigtigt slag. Ellers tegningen i kode */
  function kaevleTegn(ctx, x, y, r, art, halv, c, w, vis, ramt, n) {
    const fil = (halv ? 'braende_halv_' : 'braende_kaevle_') + art, e = billede(fil);
    if (e) {
      const bw = KB * r * (halv ? 0.8 : 1), bh = bw * (e.bb[3] - e.bb[1]) / (e.bb[2] - e.bb[0]), ty = topAf(y, r, art), ey = bw * 0.235;
      KG.UI.bildAt(ctx, fil, x, y - bh / 2 + 22 * r, Math.max(bw, bh));
      if (!vis) return;
      const cx = x + c * bw / 2, ww = w * bw / 2, kl = Math.sqrt(Math.max(0.1, 1 - c * c)), k = (ramt || 0) / Math.max(1, n || 1);
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, ty, bw / 2 - 6, ey, 0, 0, 7); ctx.clip();
      ctx.fillStyle = 'rgba(120,225,70,.5)'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(cx - ww, ty - ey - 10, ww * 2, ey * 2 + 20, 16); ctx.fill(); ctx.stroke(); ctx.restore();
      /* revnen: smal først, bred og ned ad siden efter hvert slag */
      const b = 5 + k * 20 * r, ned = ey * kl + 20 * r + k * 170 * r;
      ctx.save(); ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.moveTo(cx - 2, ty - ey * kl); ctx.lineTo(cx + b, ty - ey * 0.2); ctx.lineTo(cx + b * 0.8, ty + ey * kl); ctx.lineTo(cx + 3, ty + ned); ctx.lineTo(cx - b * 0.8, ty + ey * kl); ctx.lineTo(cx - b, ty - ey * 0.1); ctx.closePath(); ctx.fill(); ctx.restore();
      return;
    }
    const A = ART[art], bw = 300 * r * (halv ? 0.62 : 1), h = 250 * r, ey = 36 * r;
    ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5;
    ctx.fillStyle = A.bark; ctx.beginPath(); ctx.moveTo(x - bw / 2, y - h); ctx.lineTo(x - bw / 2, y); ctx.ellipse(x, y, bw / 2, ey, 0, Math.PI, 0, true); ctx.lineTo(x + bw / 2, y - h); ctx.fill(); ctx.stroke();
    if (art === 'birk') { ctx.fillStyle = A.streg; for (let i = 0; i < 5; i++) ctx.fillRect(x - bw / 2 + 6 + (i % 2) * bw * 0.3, y - h + 30 + i * h * 0.17, bw * 0.3, 7); }
    else { ctx.strokeStyle = A.streg; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const xx = x - bw / 2 + (i + 0.5) * bw / 6; ctx.beginPath(); ctx.moveTo(xx, y - h + 20); ctx.lineTo(xx + 4, y - 10); ctx.stroke(); } }
    if (halv) { ctx.fillStyle = A.ved; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.rect(x - bw * 0.18, y - h, bw * 0.36, h); ctx.fill(); ctx.stroke(); }
    /* endetræet med årringe */
    ctx.fillStyle = A.ved; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y - h, bw / 2, ey, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,80,30,.45)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x + (halv ? -bw * 0.15 : 0), y - h, bw / 2 * i / 5, ey * i / 5, 0, 0, 7); ctx.stroke(); }
    if (vis) {
      /* her skal øksen ramme: et lysegrønt felt om revnen, der bliver smallere */
      const cx = x + c * bw / 2, ww = w * bw / 2;
      ctx.fillStyle = 'rgba(140,230,90,.45)'; ctx.beginPath(); ctx.ellipse(cx, y - h, ww, ey * 0.9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, y - h - ey * 0.9); ctx.lineTo(cx - 5, y - h - ey * 0.3); ctx.lineTo(cx + 5, y - h + ey * 0.2); ctx.lineTo(cx, y - h + ey * 0.9); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, y - h + ey); ctx.lineTo(cx + 4, y - h + ey + 40 * r); ctx.stroke();
    }
    ctx.restore();
  }
  function knast(ctx, x, y) { ctx.save(); ctx.fillStyle = '#6a3a1a'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 14, 10, 0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function oekse(ctx, x, y, rot) {
    const e = billede('braende_kloevekoelle');
    if (e) { const s = 400; ctx.save(); ctx.translate(x, y + 30); ctx.rotate((rot || 0) - 0.12); KG.UI.bildAt(ctx, 'braende_kloevekoelle', -s * 0.2, -s * 0.47, s); ctx.restore(); return; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5;
    ctx.fillStyle = '#a87a48'; ctx.beginPath(); ctx.roundRect(-11, -260, 22, 250, 10); ctx.fill(); ctx.stroke();
    /* kløvekøllens hoved set forfra: en kile med æggen nederst */
    ctx.fillStyle = '#7a848a'; ctx.beginPath(); ctx.moveTo(-34, -78); ctx.lineTo(34, -78); ctx.lineTo(38, -40); ctx.lineTo(6, 30); ctx.lineTo(-6, 30); ctx.lineTo(-38, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(-6, -70); ctx.lineTo(-2, 20); ctx.lineTo(-6, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8e0e4'; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(14, 6); ctx.lineTo(6, 30); ctx.lineTo(-6, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function blok(ctx, x, y) {
    const e = billede('braende_huggeblok');
    if (e) { const bw = 640, bh = bw * (e.bb[3] - e.bb[1]) / (e.bb[2] - e.bb[0]); ctx.save(); ctx.fillStyle = 'rgba(30,20,10,.3)'; ctx.beginPath(); ctx.ellipse(x, y + bh * 0.72, bw * 0.5, 44, 0, 0, 7); ctx.fill(); ctx.restore(); KG.UI.bildAt(ctx, 'braende_huggeblok', x, y + bh * 0.3, bw); return; }
    ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5;
    ctx.fillStyle = 'rgba(30,20,10,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 170, 260, 40, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.moveTo(x - 220, y); ctx.lineTo(x - 230, y + 160); ctx.ellipse(x, y + 160, 230, 40, 0, Math.PI, 0, true); ctx.lineTo(x + 220, y); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d8b07a'; ctx.beginPath(); ctx.ellipse(x, y, 220, 50, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,70,30,.4)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x, y, 220 * i / 6, 50 * i / 6, 0, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(60,30,10,.5)'; ctx.lineWidth = 3; [[-120, -10, -60, 14], [40, -24, 110, 6], [-20, 20, 30, 34]].forEach((q) => { ctx.beginPath(); ctx.moveTo(x + q[0], y + q[1]); ctx.lineTo(x + q[2], y + q[3]); ctx.stroke(); });
    ctx.restore();
  }
  function scene(ctx, t) {
    const LW = KG.LW, H = KG.H;
    /* V3.12: Geminis brændeplads (lysning, huggeblok og brændeskur), når den findes */
    const bg = KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har('bg_braendeplads') && KG.UI && KG.UI.bild && KG.UI.bild('bg_braendeplads');
    if (bg) { const k = Math.max(LW / bg.naturalWidth, H / bg.naturalHeight); ctx.drawImage(bg, (LW - bg.naturalWidth * k) / 2, (H - bg.naturalHeight * k) / 2, bg.naturalWidth * k, bg.naturalHeight * k); return; }
    let g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#8ecbea'); g.addColorStop(1, '#dcefd0'); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, 560);
    ctx.fillStyle = '#5a8a46'; for (let x = -60; x < LW + 120; x += 120) { ctx.beginPath(); ctx.ellipse(x, 420 + Math.sin(x * 0.03) * 30, 110, 200, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4a7a3a'; for (let x = 0; x < LW + 160; x += 160) { ctx.beginPath(); ctx.ellipse(x + 60, 500, 120, 140, 0, 0, 7); ctx.fill(); }
    g = ctx.createLinearGradient(0, 540, 0, H); g.addColorStop(0, '#8ab858'); g.addColorStop(1, '#6a9a40'); ctx.fillStyle = g; ctx.fillRect(0, 540, LW, H - 540);
    /* brændeskuret bagved */
    KG.put(ctx, 'soe_hus', { id: 'braendeskur' }, LW - 330, 640, 1.05);
    /* flis på jorden */
    const r = KG.rng(9); ctx.fillStyle = '#e8c890'; for (let i = 0; i < 40; i++) { ctx.save(); ctx.translate(LW / 2 + (r() - 0.5) * 900, 900 + r() * 160); ctx.rotate(r() * 6); ctx.fillRect(-12, -3, 24, 6); ctx.restore(); }
  }
  /* stakken af flækket brænde til højre og kævlerne, der venter, til venstre */
  function stakke(ctx) {
    const LW = KG.LW, n = B.stak;
    if (billede('braende_stak')) { if (n) KG.UI.bildAt(ctx, 'braende_stak', LW - 420, 940 - Math.min(n, 24) * 3, 150 + Math.min(n, 24) * 9); }
    else for (let i = 0; i < n; i++) { const row = Math.floor(i / 7), col = i % 7, x = LW - 520 + col * 52 + (row % 2) * 26, y = 1000 - row * 44; ctx.save(); ctx.fillStyle = '#e8c48a'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 24, y + 20); ctx.lineTo(x, y - 22); ctx.lineTo(x + 24, y + 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const rest = B.kaevler.slice(B.idx + 1);
    rest.forEach((k, i) => { const x = 440 + (i % 4) * 90, y = 1010 - Math.floor(i / 4) * 70, A = ART[k.art]; if (billede('braende_kaevle_' + k.art)) { KG.UI.bildAt(ctx, 'braende_kaevle_' + k.art, x, y - 10, 62 + k.slag * 16); return; } ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.fillStyle = A.bark; ctx.beginPath(); ctx.roundRect(x - 40, y - 34, 80, 68, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = A.ved; ctx.beginPath(); ctx.ellipse(x + 40, y, 14, 34, 0, 0, 7); ctx.fill(); ctx.stroke(); if (!k.egen) { ctx.fillStyle = '#5a8a3a'; ctx.beginPath(); ctx.ellipse(x - 10, y - 36, 16, 8, 0.3, 0, 7); ctx.fill(); } ctx.restore(); });
  }
  LAG.braendeStart = () => {
    const tur = B.tur || SIM.braendeTur(KG.st, KG.now());
    const Ls = {
      name: 'braende_start',
      enter() { KG.say(tur.ok ? L.braendeStart : L.braendeIngen); },
      draw(ctx, t) {
        const sl = KG.slideIn(Ls, t), pw = 1300, ph = 740, px = (KG.W - pw) / 2, py = 160 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Flæk brænde', 60, { fill: COL.ink, weight: 700 });
        { const tr = Math.floor(t * 0.9) % 4; kaevleTegn(ctx, px + 300, py + 500, 0.7, 'birk', false, 0.1, 0.3, true, Math.min(tr, 2), 3); ctx.save(); ctx.translate(px + 312, topAf(py + 500, 0.7, 'birk') - 10 - Math.abs(Math.sin(t * 0.9 * Math.PI)) * 50); ctx.scale(0.55, 0.55); oekse(ctx, 0, 0, 0); ctx.restore(); for (let i = 0; i < 3; i++) { ctx.fillStyle = i < tr ? COL.green : 'rgba(90,52,24,.2)'; ctx.beginPath(); ctx.arc(px + 480, py + 290 + i * 56, 20, 0, 7); ctx.fill(); } }
        if (tur.ok) {
          KG.putFit(ctx, 'item', { kind: 'stamme' }, px + 640, py + 230, 90, 90); ui.text(ctx, px + 710, py + 230, tur.egne + ' egne stammer', 38, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.putFit(ctx, 'soe_trae', { art: 'el' }, px + 640, py + 340, 90, 100); ui.text(ctx, px + 710, py + 340, tur.vind + ' vindfælder i dag', 38, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.putFit(ctx, 'item', { kind: 'vaadt_braende' }, px + 640, py + 450, 90, 90); ui.text(ctx, px + 710, py + 450, 'bliver til vådt brænde', 38, { fill: COL.green, weight: 700, anchor: 'left' });
          KG.lines(ctx, KG.W / 2, py + 560, L.braendeStart, 32, pw - 180, { fill: COL.ink, weight: 600 });
          KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 130, 440, 100, 'Start', () => { KG.close(Ls); startTur(); }, 'braende_start', { gold: true, size: 48, art: { name: 'icon', params: { kind: 'play' } } });
        } else {
          KG.lines(ctx, px + 860, py + 330, L.braendeIngen, 38, 680, { fill: COL.ink, weight: 600 });
          KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 130, 440, 100, 'Til søen', () => { KG.close(Ls); KG.go('soe'); }, 'braende_hjem', { gold: true, size: 42, art: { name: 'icon', params: { kind: 'back' } } });
        }
        KG.sayBtn(ctx, px + pw - 90, py + 76, 44, tur.ok ? L.braendeStart : L.braendeIngen, 'braende_laes');
        ctx.globalAlpha = 1;
      },
      key(k) { if ((k === 'Enter' || k === ' ') && tur.ok) { KG.close(Ls); startTur(); } else if (k === 'Escape') { KG.close(Ls); KG.go('soe'); } }
    };
    return Ls;
  };
  LAG.braendeSlut = (r) => {
    const n = r.egne + r.vind, stj = n ? (r.perfekte >= n ? 3 : r.perfekte * 2 >= n ? 2 : 1) : 0;
    const Le = {
      name: 'braende_slut',
      enter() { KG.say('Du flækkede ' + (n === 1 ? 'en kævle.' : n + ' kævler.') + ' ' + L.braendeSlut); },
      draw(ctx, t) {
        const sl = KG.slideIn(Le, t), pw = 1300, ph = 770, px = (KG.W - pw) / 2, py = 145 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Brændet er flækket', 60, { fill: COL.ink, weight: 700 });
        for (let i = 0; i < 3; i++) SOE.ikoner.stjerne(ctx, KG.W / 2 - 130 + i * 130, py + 170, 50, i < stj);
        KG.putFit(ctx, 'item', { kind: 'vaadt_braende' }, KG.W / 2 - 200, py + 320, 130, 130);
        ui.text(ctx, KG.W / 2 - 110, py + 320, '+' + r.ud[0].n + ' vådt brænde', 44, { fill: COL.green, weight: 700, anchor: 'left' });
        if (r.perfekte) ui.text(ctx, KG.W / 2, py + 400, r.perfekte + ' perfekte kævler', 34, { fill: COL.soft, weight: 700 });
        if (r.blade) ui.text(ctx, KG.W / 2, py + 446, '+' + r.blade + ' kløverblad', 34, { fill: COL.green, weight: 700 });
        KG.lines(ctx, KG.W / 2, py + 568, L.braendeSlut, 30, pw - 180, { fill: COL.ink, weight: 600 });
        /* V3.16: hvad det tørre brænde giver i brændeboden */
        if (SOE.prisStk) { ui.text(ctx, KG.W / 2 + 20, py + 498, 'Tørt brænde sælges for', 30, { fill: COL.soft, weight: 700, anchor: 'right' }); SOE.prisStk(ctx, KG.W / 2 + 40, py + 498, KG.SOE_BRAENDEBOD.vare, 30, { anchor: 'left' }); }
        if (SIM.braendeTur(KG.st, KG.now()).ok) KG.pillBtn(ctx, px + 120, py + ph - 130, 460, 100, 'Flæk mere', () => { KG.close(Le); nyTur(); KG.open(LAG.braendeStart()); }, 'braende_igen', { gold: true, size: 42, art: { name: 'icon', params: { kind: 'play' } } });
        KG.pillBtn(ctx, px + pw - 580, py + ph - 130, 460, 100, 'Til søen', () => { KG.close(Le); KG.go('soe'); }, 'braende_hjem', { gold: false, size: 42, art: { name: 'icon', params: { kind: 'back' } } });
        ctx.globalAlpha = 1;
      }
    };
    return Le;
  };
  KG.screen('soe_braende', {
    wide: true,
    enter() { SIM.soeSikr(KG.st, KG.now()); KG.countersReset(); FX.clear(); nyTur(); KG.open(LAG.braendeStart()); },
    leave() { KG.save(); },
    update(dt) {
      FX.update(dt);
      if (!B.aktiv || KG.top()) return;
      if (KG.time - B.tStart > S.braende.tid) { slutTur(); return; }
      if (B.fase === 'sigt') { B.m += B.dir * B.spd * dt; if (B.m > 0.95) { B.m = 0.95; B.dir = -1; } if (B.m < -0.95) { B.m = -0.95; B.dir = 1; } }
      else if (B.fase === 'hug' && KG.time - B.t0 > 0.16) vurder();
      else if (B.fase === 'ud' && KG.time - B.t0 > 0.25) { B.fase = 'sigt'; B.t0 = KG.time; }
      else if (B.fase === 'flyv' && KG.time - B.t0 > 0.45) { if (B.stykker.length) naesteStykke(); else kaevleFaerdig(); }
      if (KG.st._nye && KG.st._nye.length && !KG.top() && !KG.fading) KG.open(LAG.niveau(KG.st._nye.shift()));
    },
    draw(ctx, t) {
      const LW = KG.LW, cx = CX();
      scene(ctx, t); blok(ctx, cx, TOP + 30); stakke(ctx);
      const k = B.kaevler[B.idx], p = B.cur;
      if (B.aktiv && k && p && B.fase !== 'flyv') {
        const rs = B.ryst && KG.time - B.ryst < 0.2 ? Math.sin(KG.time * 80) * 5 : 0;
        kaevleTegn(ctx, cx + rs, TOP + 30, p.r, k.art, false, p.c, p.w, true, p.ramt, p.n);
        const bw = bredde(p.r, k.art), top = topAf(TOP + 30, p.r, k.art);
        if (k.knast) knast(ctx, cx + (p.c > 0 ? p.c - 0.42 : p.c + 0.42) * bw / 2, top + 4);
        /* hvor mange rigtige slag i streg kævlen skal have */
        for (let i = 0; i < p.n; i++) { ctx.save(); ctx.fillStyle = i < p.ramt ? '#7cd04a' : 'rgba(255,246,224,.75)'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + bw / 2 + 70, top + i * 58, 21, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
        if (B.fase === 'sigt') { const ax = cx + B.m * bw / 2; ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, top - 150); ctx.lineTo(ax, top); ctx.stroke(); ctx.restore(); oekse(ctx, ax, top - 170, 0.25); }
        else if (B.fase === 'hug') { const f = Math.min(1, (KG.time - B.t0) / 0.16); oekse(ctx, cx + B.slag * bw / 2, top - 170 + f * 170, 0.25 * (1 - f)); }
        else if (B.fase === 'fast' || B.fase === 'ud') { const f = B.fase === 'ud' ? Math.min(1, (KG.time - B.t0) / 0.25) : 0; oekse(ctx, cx + B.slag * bw / 2, top + 10 - f * 180, Math.sin(KG.time * 20) * 0.05 * (1 - f)); if (B.fase === 'fast') ui.text(ctx, cx, TOP + 230, 'Tryk igen', 54, { fill: '#ffd0a0', stroke: '#3a2414', sw: 10, weight: 800 }); }
      }
      /* stykkerne flyver ud til siderne */
      for (const f of B.flyv) { const a = (KG.time - f.t0) / 0.45; if (a > 1) continue; [-1, 1].forEach((s) => { ctx.save(); ctx.translate(cx + s * (40 + a * 260), TOP + 30 - a * 120 + a * a * 200); ctx.rotate(s * a * 1.2); ctx.scale(s, 1); kaevleTegn(ctx, 0, 0, f.r * 0.9, f.art, true, 0, 0, false); ctx.restore(); }); }
      B.flyv = B.flyv.filter((f) => KG.time - f.t0 < 0.5);
      if (B.aktiv) {
        const f = Math.max(0, 1 - (KG.time - B.tStart) / S.braende.tid); SOE.bar(ctx, LW / 2 - 320, 40, 640, 32, f, f < 0.2 ? '#e05a3a' : '#f6c445'); KG.putFit(ctx, 'icon', { kind: 'sun' }, LW / 2 - 360, 56, 54, 54);
        ui.text(ctx, LW / 2 + 410, 58, (B.idx + 1) + ' / ' + B.kaevler.length, 44, { fill: '#fff6e0', stroke: '#3a5a2a', sw: 10, weight: 700 });
        if (B.idx === 0 && B.fase === 'sigt' && ui.hand) ui.hand(ctx, cx + 160, TOP - 120, 1, t);
      }
      if (B.msg) { const a = KG.time - B.msg.t0; if (a > 1.1) B.msg = null; else ui.text(ctx, cx, 190 - a * 40, B.msg.txt, 70, { fill: B.msg.col, stroke: '#3a2414', sw: 12, weight: 800 }); }
      KG.pillBtn(ctx, 30, 950, 320, 100, 'Til søen', () => { if (B.aktiv) slutTur(); else KG.go('soe'); }, 'til_soeen', { gold: true, size: 38, art: { name: 'icon', params: { kind: 'back' } } });
      KG.sayBtn(ctx, LW - 230, 84, 50, L.braendeStart, 'hjaelp');
      KG.btn(ctx, LW - 88, 84, 50, 'gear', () => KG.open(LAG.indstil()), 'indstillinger');
      KG.counters(ctx, 0.016);
      FX.draw(ctx);
    },
    press(x, y) { if (KG.top() || zoneHit(x, y)) return false; hug(); return true; },
    toolMove() {}, toolEnd() {}, tapFree() {},
    key(k) { if (k === 'Escape') { if (B.aktiv) slutTur(); else KG.go('soe'); } else if (k === ' ' || k === 'Enter') hug(); else return false; }
  });
  /* til testene: sigt lige på revnen eller ved siden af */
  B.test = { nyTur, startTur, slutTur, hug, sigt(paa) { if (B.cur) B.m = paa ? B.cur.c : KG.clamp(B.cur.c + (B.cur.c > 0 ? -0.8 : 0.8), -0.95, 0.95); } };
})();
