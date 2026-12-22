/* ============================================================
   KLØVERGÅRDEN · screens/soe_skov.js  (V3.14, Kaspers ønske 22/12 2026)
   Skovhugst ved søen: ét område i stedet for seks træer midt i det hele, og et lille spil i stedet for et tryk.
     1. Hug: øksen glider op og ned langs stammen. Ram det samme grønne felt tre gange, så er forhugget klar.
     2. Sav: træk saven frem og tilbage i takt med kuglen. I takt går det hurtigt. For hurtigt, og saven sætter sig fast.
     3. Træet vælter, stammerne ryger i laden, og der bliver plantet et nyt træ, der er to timer om at vokse.
   Alle hug i det grønne felt og god takt giver en ekstra stamme.
   Reglerne ligger i sim/soeen.js (SIM.skovView og SIM.skovFaeld).
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG; if (!KG || !KG.SOE || !KG.SOE_UI) return;
  const ui = KG.ui, COL = KG.COL, SIM = KG.SIM, FX = KG.FX, L = KG.SOE_LINES, LAG = KG.LAG, SOE = KG.SOE_UI, SND = KG.SOE_SND;
  const zoneHit = (x, y) => KG.zones().some((z) => z.name && z.name !== 'udenfor' && x - z.ox >= z.x && x - z.ox < z.x + z.w && y >= z.y && y < z.y + z.h);
  const BUND = 985, SNIT = 690, HOJ = 1010;                 // træets fod, snittet og hvor meget af stammen man ser
  const HUG_N = 3, FELT = [58, 50, 42], VEJ = 210;           // hug i alt, det grønne felts halve højde, hvor langt øksen glider
  const SAV_VEJ = 190, SAV_PX = 4300, TAKT = 1.5, NAER = 105; // savens udslag, pixels i takt til træet falder, kuglens tid frem og tilbage
  const BARK = { birk: '#efece2', el: '#5a4a3c', boeg: '#9a9488' }, VED = { birk: '#f4dfb0', el: '#e8a070', boeg: '#ecca92' };
  const T = KG.SOE_T = { fase: '', aktiv: false, art: 'birk', i: 0, t0: 0, tr: 0 };
  const CX = () => KG.LW / 2;
  const billede = (fil) => (KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI && KG.UI.bild ? KG.UI.bild(fil) : null);

  function nyt() {
    const v = SIM.skovView(KG.st, KG.now()), i = v.klar[0];
    Object.assign(T, { aktiv: false, i: i == null ? -1 : i, art: i == null ? 'birk' : KG.SOE_TRAER[i].art, view: v, fase: 'vent', hug: 0, forbi: 0, ar: [], m: 0, dir: 1, slag: 0, sav: 0, savX: 0, takt: 0, ialt: 0, fast: 0, holder: false, spaaner: [], msg: null, res: null });
  }
  const besked = (txt, col) => { T.msg = { txt, col: col || '#fff6e0', t0: KG.time }; };
  function start() { T.aktiv = true; T.fase = 'hug'; T.t0 = KG.time; T.m = -0.9; T.dir = 1; KG.say(L.skovHug); }
  function spaan(x, y, n, dir) { for (let j = 0; j < n; j++) T.spaaner.push({ x, y, vx: (dir || (Math.random() < 0.5 ? -1 : 1)) * (120 + Math.random() * 380), vy: -120 - Math.random() * 420, r: Math.random() * 6, t0: KG.time, s: 6 + Math.random() * 12 }); }

  /* ---------- hug ---------- */
  function hug() { if (!T.aktiv || KG.top() || T.fase !== 'hug') return; T.fase = 'slag'; T.t0 = KG.time; T.slag = T.m; }
  function vurder() {
    const y = T.slag * VEJ, hw = halv();
    if (Math.abs(y) <= FELT[T.hug]) {
      T.hug++; SND.oekse(); spaan(CX() + hw, SNIT, 14, 1); T.ryst = KG.time;
      if (T.hug >= HUG_N) { besked('Flot! Nu saven', '#ffe27a'); T.fase = 'skift'; T.t0 = KG.time; KG.say(L.skovSav); return; }
      besked(T.hug + ' af ' + HUG_N, '#ffe27a');
    } else { T.forbi++; T.ar.push(y); if (T.ar.length > 6) T.ar.shift(); KG.sfx.forkert(); spaan(CX() + hw, SNIT + y, 4, 1); besked('Ram det grønne', '#ffd0a0'); }
    T.fase = 'hug'; T.t0 = KG.time;
  }
  /* ---------- sav ---------- */
  const kugle = () => Math.sin((KG.time - T.savT0) / TAKT * Math.PI * 2) * SAV_VEJ;
  function flytSav(x) {
    if (T.fase !== 'sav' || !T.aktiv || KG.top()) return;
    if (T.fast && KG.time < T.fast) { T.gx = x; return; }
    const ny = KG.clamp(T.savX + (x - T.gx), -SAV_VEJ, SAV_VEJ), d = Math.abs(ny - T.savX), nu = KG.time, dt = Math.max(0.008, nu - (T.sidst || nu)); T.gx = x; T.sidst = nu;
    if (!d) return;
    T.fart = T.fart * 0.7 + Math.min(6000, d / dt) * 0.3;
    if (T.fart > 2600) { T.fast = nu + 0.7; T.fart = 0; SND.knaek(); besked('Stille og roligt', '#ffd0a0'); return; }
    const god = Math.abs(ny - kugle()) < NAER;
    T.savX = ny; T.ialt += d; if (god) T.takt += d; T.god = god;
    T.sav = Math.min(1, T.sav + d * (god ? 1 : 0.4) / SAV_PX);
    T.lyd = (T.lyd || 0) + d; if (T.lyd > 150) { T.lyd = 0; SND.sav(god); spaan(CX() - halv() * 0.4, SNIT + 14, 3); }
    if (T.sav >= 1) { T.fase = 'falder'; T.t0 = nu; T.holder = false; T.ramt = false; besked('Pas på! Træet vælter', '#ffe27a'); KG.hush(); KG.say(L.skovVaelt); SND.vaelt(); }
  }
  const taktGod = () => T.ialt > 0 && T.takt / T.ialt;
  function faerdig() {
    if (!T.aktiv) return; T.aktiv = false; T.fase = 'ligger';
    const tg = taktGod(), stj = 1 + (T.forbi === 0 ? 1 : 0) + (tg >= 0.6 ? 1 : 0);
    const r = SIM.skovFaeld(KG.st, T.i, KG.now(), stj === 3); if (!r.ok) { KG.go('soe'); return; }
    T.res = Object.assign(r, { stj }); KG.save(); KG.open(LAG.skovSlut(T.res));
  }

  /* ---------- tegning ---------- */
  const fil = () => 'skov_stamme_' + T.art;
  /* stammens halve bredde ved snittet (måles i billedet: st i manifestet er bredden som andel af den synlige bredde) */
  function maal() { const e = KG.GRAFIK && KG.GRAFIK.filer[fil()]; if (!e || !billede(fil())) return { w: 520, hw: 130, k: 1, dx: 0 }; const bw = e.bb[2] - e.bb[0], bh = e.bb[3] - e.bb[1], s = HOJ / bh, q = e.st || [0.5, 0.5]; return { w: bw * s, hw: bw * s * q[1] / 2, k: s, dx: (0.5 - q[0]) * bw * s }; }
  const halv = () => maal().hw;
  /* hele stammen med midten af snittet i x = 0, y = 0 */
  function stamme(ctx) {
    const im = billede(fil()), M = maal(), y0 = BUND - HOJ - SNIT;
    if (!im) { ctx.fillStyle = BARK[T.art]; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-130, y0 - 1400); ctx.lineTo(130, y0 - 1400); ctx.lineTo(130, BUND - SNIT - 80); ctx.lineTo(220, BUND - SNIT); ctx.lineTo(-220, BUND - SNIT); ctx.lineTo(-130, BUND - SNIT - 80); ctx.closePath(); ctx.fill(); ctx.stroke(); return; }
    const e = KG.GRAFIK.filer[fil()], n = im.naturalWidth / e.w, bb = e.bb, bw = (bb[2] - bb[0]) * n, bh = (bb[3] - bb[1]) * n;
    ctx.drawImage(im, bb[0] * n, bb[1] * n, bw, bh, -M.w / 2 + M.dx, y0, M.w, HOJ);
    /* forlæng op over skærmen: den øverste halvdel spejlet, så man ikke ser enden, når træet vælter */
    const del = 0.5, h = HOJ * del;
    for (let j = 0; j < 3; j++) { ctx.save(); ctx.translate(0, y0 - j * h); if (j % 2 === 0) ctx.scale(1, -1); else ctx.translate(0, -h); ctx.drawImage(im, bb[0] * n, bb[1] * n, bw, bh * del, -M.w / 2 + M.dx, -1, M.w, h + 2); ctx.restore(); }
  }
  /* hakket efter øksen, i højre side */
  function hak(ctx) {
    if (!T.hug) return; const hw = halv(), d = hw * (0.28 + T.hug * 0.2), h = 26 + T.hug * 22;
    ctx.save(); ctx.fillStyle = VED[T.art]; ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(hw + 8, -h); ctx.lineTo(hw - d, 0); ctx.lineTo(hw + 8, h * 0.7); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hw + 2, -h); ctx.lineTo(hw - d, 0); ctx.lineTo(hw + 2, h * 0.7); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,80,30,.4)'; ctx.lineWidth = 3; for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(hw, -h * j / 4); ctx.lineTo(hw - d * (1 - j / 4) * 0.9, -h * j / 9); ctx.stroke(); } ctx.restore();
  }
  function oekse(ctx, x, y, f) {
    const im = billede('braende_kloevekoelle'); ctx.save(); ctx.translate(x + (1 - f) * 150, y); ctx.rotate((1 - f) * 0.75);
    if (im) { const e = KG.GRAFIK.filer.braende_kloevekoelle, n = im.naturalWidth / e.w, bb = e.bb, bw = bb[2] - bb[0], bh = bb[3] - bb[1], s = 470 / Math.max(bw, bh); ctx.rotate(Math.PI * 0.42); ctx.scale(-1, 1); ctx.drawImage(im, bb[0] * n, bb[1] * n, bw * n, bh * n, -bw * s * 0.72, -bh * s * 0.98, bw * s, bh * s); }
    else { ctx.fillStyle = '#a87a48'; ctx.fillRect(40, -10, 300, 22); ctx.fillStyle = '#7a848a'; ctx.fillRect(0, -50, 60, 100); }
    ctx.restore();
  }
  function sav(ctx, x, dyb) {
    const im = billede('skov_sav'), hw = halv();
    const tegn = () => { if (im) KG.UI.bildAt(ctx, 'skov_sav', x, -38, 1080); else { ctx.fillStyle = '#9aa2a6'; ctx.fillRect(x - 480, -30, 960, 60); } };
    tegn();
    /* saven synker ind i træet: stammen tegnes oven på klingen, mere og mere */
    ctx.save(); ctx.globalAlpha *= Math.min(1, dyb * 1.25); ctx.beginPath(); ctx.rect(-hw - 2, -170, hw * 2 + 4, 240); ctx.clip(); stamme(ctx); hak(ctx); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(50,26,10,.9)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-hw, 12); ctx.lineTo(-hw + hw * 2 * Math.max(0.05, dyb), 12); ctx.stroke(); ctx.restore();
  }
  function scene(ctx) {
    const LW = KG.LW, H = KG.H, bg = billede('bg_skovhugst') || billede('bg_svampeskov');
    if (bg) { const k = Math.max(LW / bg.naturalWidth, H / bg.naturalHeight); ctx.drawImage(bg, (LW - bg.naturalWidth * k) / 2, (H - bg.naturalHeight * k) / 2, bg.naturalWidth * k, bg.naturalHeight * k); return; }
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9cc48a'); g.addColorStop(0.7, '#6a9a50'); g.addColorStop(1, '#5a7a38'); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, H);
  }
  function traeet(ctx) {
    const cx = CX(), hw = halv(), r = T.ryst && KG.time - T.ryst < 0.25 ? Math.sin(KG.time * 70) * 5 : 0;
    ctx.save(); ctx.fillStyle = 'rgba(30,24,10,.28)'; ctx.beginPath(); ctx.ellipse(cx, BUND - 14, maal().w * 0.55, 34, 0, 0, 7); ctx.fill(); ctx.restore();
    if (T.fase !== 'falder' && T.fase !== 'ligger') { ctx.save(); ctx.translate(cx + r, SNIT); stamme(ctx); hak(ctx); T.ar.forEach((y) => { ctx.strokeStyle = 'rgba(60,30,10,.75)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hw, y - 5); ctx.lineTo(hw - 34, y + 3); ctx.stroke(); }); ctx.restore(); return; }
    /* stubben bliver stående, og resten vælter mod hakket */
    ctx.save(); ctx.translate(cx, SNIT);
    ctx.save(); ctx.beginPath(); ctx.rect(-900, 12, 1800, 600); ctx.clip(); stamme(ctx); ctx.restore();
    ctx.fillStyle = VED[T.art]; ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 14, hw, hw * 0.2, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,80,30,.45)'; ctx.lineWidth = 2; for (let j = 1; j < 5; j++) { ctx.beginPath(); ctx.ellipse(0, 14, hw * j / 5, hw * 0.2 * j / 5, 0, 0, 7); ctx.stroke(); }
    const f = Math.min(1, (KG.time - T.t0) / 1.5), a = f * f * f * 1.62;
    if (T.fase === 'falder' && f < 1) { ctx.translate(hw * 0.8, 0); ctx.rotate(a); ctx.translate(-hw * 0.8, 0); ctx.beginPath(); ctx.rect(-900, -3000, 1800, 3012); ctx.clip(); stamme(ctx); }
    ctx.restore();
  }

  LAG.skovStart = () => {
    const v = T.view, ok = v.klar.length > 0;
    const Ls = {
      name: 'skov_start',
      enter() { KG.say(ok ? L.skovStart : L.skovIngen); },
      draw(ctx, t) {
        const sl = KG.slideIn(Ls, t), pw = 1400, ph = 760, px = (KG.W - pw) / 2, py = 150 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.save(); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Skovhugst', 60, { fill: COL.ink, weight: 700 });
        if (ok) {
          const cx = (i) => px + 260 + i * 440, iy = py + 280;
          /* tre billeder: hug samme sted, sav i takt, plant et nyt */
          if (!(KG.UI.bildAt && KG.UI.bildAt(ctx, 'braende_kloevekoelle', cx(0) - 20 + Math.sin(t * 4) * 12, iy, 210))) KG.putFit(ctx, 'icon', { kind: 'hammer' }, cx(0), iy, 160, 160);
          for (let i = 0; i < 3; i++) { ctx.fillStyle = COL.green; ctx.beginPath(); ctx.arc(cx(0) - 50 + i * 50, iy + 140, 15, 0, 7); ctx.fill(); }
          if (!(KG.UI.bildAt && KG.UI.bildAt(ctx, 'skov_sav', cx(1) + Math.sin(t * 4.2) * 34, iy, 300))) KG.putFit(ctx, 'item', { kind: 'stamme' }, cx(1), iy, 160, 160);
          ctx.strokeStyle = COL.green; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx(1) - 90, iy + 140); ctx.lineTo(cx(1) + 90, iy + 140); ctx.moveTo(cx(1) - 66, iy + 122); ctx.lineTo(cx(1) - 92, iy + 140); ctx.lineTo(cx(1) - 66, iy + 158); ctx.moveTo(cx(1) + 66, iy + 122); ctx.lineTo(cx(1) + 92, iy + 140); ctx.lineTo(cx(1) + 66, iy + 158); ctx.stroke();
          KG.putFit(ctx, 'item', { kind: 'stamme' }, cx(2), iy, 190, 190);
          ['Hug samme sted', 'Sav i takt', 'Få stammer'].forEach((s, i) => ui.text(ctx, cx(i), iy + 206, s, 36, { fill: COL.ink, weight: 700 }));
          ui.text(ctx, KG.W / 2, py + 562, v.klar.length + (v.klar.length === 1 ? ' træ er klar' : ' træer er klar') + '. I skoven kun sammen med en voksen.', 32, { fill: COL.soft, weight: 600, fit: pw - 160 });
          KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 140, 440, 104, 'Start', () => { KG.close(Ls); start(); }, 'skov_start', { gold: true, size: 48, art: { name: 'icon', params: { kind: 'play' } } });
          KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => { KG.close(Ls); KG.go('soe'); }, 'skov_luk');
        } else {
          KG.putFit(ctx, 'soe_trae', { art: 'boeg' }, px + 330, py + 370, 330, 420);
          KG.lines(ctx, px + 930, py + 300, L.skovIngen, 44, 700, { fill: COL.ink, weight: 600 });
          ui.timer(ctx, px + 930, py + 440, SIM.clock(v.left));
          KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 140, 440, 104, 'Til søen', () => { KG.close(Ls); KG.go('soe'); }, 'skov_hjem', { gold: true, size: 42, art: { name: 'icon', params: { kind: 'back' } } });
        }
        ctx.restore();
      },
      key(k) { if ((k === 'Enter' || k === ' ') && ok) { KG.close(Ls); start(); } else if (k === 'Escape') { KG.close(Ls); KG.go('soe'); } }
    };
    return Ls;
  };
  LAG.skovSlut = (r) => {
    const A = KG.SOE_TRAE_ART[r.art], flere = SIM.skovView(KG.st, KG.now()).klar.length;
    const Le = {
      name: 'skov_slut',
      enter() { KG.say(A.navn + '. ' + L.skovPlantet); },
      draw(ctx, t) {
        const sl = KG.slideIn(Le, t), pw = 1400, ph = 760, px = (KG.W - pw) / 2, py = 150 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.save(); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, A.navn + ' er fældet', 60, { fill: COL.ink, weight: 700 });
        for (let i = 0; i < 3; i++) SOE.ikoner.stjerne(ctx, KG.W / 2 - 130 + i * 130, py + 175, 50, i < r.stj);
        const n = r.ud.length, x0 = KG.W / 2 - (n - 1) * 190;
        r.ud.forEach((u, i) => { KG.putFit(ctx, 'item', { kind: u.vare }, x0 + i * 380 - 60, py + 330, 140, 140); ui.text(ctx, x0 + i * 380 + 30, py + 330, '+' + u.n, 60, { fill: COL.green, weight: 700, anchor: 'left' }); });
        KG.lines(ctx, KG.W / 2, py + 476, L.skovPlantet + ' ' + A.info, 32, pw - 200, { fill: COL.ink, weight: 600 });
        const by = py + ph - 140, kn = [];
        if (flere) kn.push(['Fæld et til', () => { KG.close(Le); nyt(); start(); }, 'skov_igen', true, { name: 'icon', params: { kind: 'play' } }]);
        kn.push(['Flæk brænde', () => { KG.close(Le); KG.go('soe_braende'); }, 'skov_braende', !flere, { name: 'item', params: { kind: 'braende' } }]);
        kn.push(['Til søen', () => { KG.close(Le); KG.go('soe'); }, 'skov_hjem', false, { name: 'icon', params: { kind: 'back' } }]);
        const w = 400, g = 30, bx = KG.W / 2 - (kn.length * w + (kn.length - 1) * g) / 2;
        kn.forEach((k, i) => KG.pillBtn(ctx, bx + i * (w + g), by, w, 100, k[0], k[1], k[2], { gold: k[3], size: 38, art: k[4] }));
        ctx.restore();
      }
    };
    return Le;
  };

  KG.screen('soe_skov', {
    wide: true,
    enter() { SIM.soeSikr(KG.st, KG.now()); KG.countersReset(); FX.clear(); nyt(); KG.open(LAG.skovStart()); },
    leave() { T.aktiv = false; KG.save(); },
    update(dt) {
      FX.update(dt);
      T.spaaner.forEach((s) => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 1300 * dt; s.r += dt * 8; }); T.spaaner = T.spaaner.filter((s) => KG.time - s.t0 < 0.9);
      if (!T.aktiv || KG.top()) return;
      if (T.fase === 'hug') { T.m += T.dir * (0.95 + T.hug * 0.22) * dt; if (T.m > 1) { T.m = 1; T.dir = -1; } if (T.m < -1) { T.m = -1; T.dir = 1; } }
      else if (T.fase === 'slag' && KG.time - T.t0 > 0.17) vurder();
      else if (T.fase === 'skift' && KG.time - T.t0 > 0.9) { T.fase = 'sav'; T.t0 = T.savT0 = KG.time; T.savX = 0; T.fart = 0; }
      else if (T.fase === 'falder') {
        const f = KG.time - T.t0; if (f > 1.45 && !T.ramt) { T.ramt = true; T.ryst = KG.time; SND.vaelt(); spaan(KG.LW * 0.78, 960, 26); FX.pop(KG.LW * 0.8, 930, '#e8d8b0'); }
        if (f > 2.3) faerdig();
      }
    },
    draw(ctx, t) {
      const LW = KG.LW, cx = CX(), hw = halv(), rys = T.ramt && KG.time - T.ryst < 0.35 ? Math.sin(KG.time * 80) * 10 * (1 - (KG.time - T.ryst) / 0.35) : 0;
      ctx.save(); ctx.translate(0, rys); scene(ctx); traeet(ctx);
      if (T.fase === 'hug' || T.fase === 'slag') {
        /* det grønne felt om hugget */
        const h = FELT[Math.min(T.hug, 2)], pu = 0.55 + Math.sin(t * 6) * 0.12;
        ctx.save(); ctx.fillStyle = `rgba(130,230,80,${pu})`; ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(cx + hw - 40, SNIT - h, 76, h * 2, 24); ctx.fill(); ctx.stroke();
        /* banen, øksen glider på */
        ctx.setLineDash([12, 14]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + hw + 78, SNIT - VEJ); ctx.lineTo(cx + hw + 78, SNIT + VEJ); ctx.stroke(); ctx.restore();
        const sl = T.fase === 'slag' ? Math.min(1, (KG.time - T.t0) / 0.15) : 0;
        oekse(ctx, cx + hw + 26 - sl * 40, SNIT + (T.fase === 'slag' ? T.slag : T.m) * VEJ, sl);
        for (let i = 0; i < HUG_N; i++) { ctx.save(); ctx.fillStyle = i < T.hug ? '#7cd04a' : 'rgba(255,246,224,.75)'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx - 70 + i * 70, 170, 24, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
        if (!T.hug && T.fase === 'hug' && ui.hand) ui.hand(ctx, cx - hw - 120, SNIT - 20, 1, t);
      }
      if (T.fase === 'sav') {
        const st = T.fast && KG.time < T.fast;
        ctx.save(); ctx.translate(cx, SNIT); sav(ctx, T.savX + (st ? Math.sin(KG.time * 60) * 5 : 0), T.sav); ctx.restore();
        /* kuglen, man følger */
        const ky = 880, kx = cx + kugle();
        ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(58,36,20,.55)'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(cx - SAV_VEJ, ky); ctx.lineTo(cx + SAV_VEJ, ky); ctx.stroke();
        ctx.fillStyle = T.holder && T.god ? 'rgba(130,230,80,.95)' : 'rgba(255,211,77,.95)'; ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(kx, ky, 34, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + T.savX, ky, 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.fillStyle = 'rgba(46,34,18,.6)'; ctx.beginPath(); ctx.roundRect(cx - 328, 142, 656, 56, 28); ctx.fill(); ctx.restore(); SOE.bar(ctx, cx - 320, 150, 640, 40, T.sav, '#7cc04a');
        ui.text(ctx, cx, 115, 'Træk frem og tilbage. Følg kuglen', 42, { fill: '#fff6e0', stroke: '#2e4a20', sw: 10, weight: 700 });
        if (!T.holder && T.sav < 0.05 && ui.hand) ui.hand(ctx, kx + 10, ky + 10, 1, t);
      }
      for (const s of T.spaaner) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - (KG.time - s.t0) / 0.9); ctx.translate(s.x, s.y); ctx.rotate(s.r); ctx.fillStyle = VED[T.art]; ctx.strokeStyle = 'rgba(74,44,20,.6)'; ctx.lineWidth = 2; ctx.fillRect(-s.s, -s.s / 3, s.s * 2, s.s * 0.66); ctx.strokeRect(-s.s, -s.s / 3, s.s * 2, s.s * 0.66); ctx.restore(); }
      ctx.restore();
      if (T.msg) { const a = KG.time - T.msg.t0; if (a > 1.2) T.msg = null; else ui.text(ctx, cx, 290 - a * 40, T.msg.txt, 66, { fill: T.msg.col, stroke: '#3a2414', sw: 12, weight: 800 }); }
      KG.pillBtn(ctx, 30, 950, 320, 100, 'Til søen', () => { T.aktiv = false; KG.go('soe'); }, 'til_soeen', { gold: true, size: 38, art: { name: 'icon', params: { kind: 'back' } } });
      KG.sayBtn(ctx, LW - 230, 84, 50, T.fase === 'sav' ? L.skovSav : L.skovHug, 'hjaelp');
      KG.btn(ctx, LW - 88, 84, 50, 'gear', () => KG.open(LAG.indstil()), 'indstillinger');
      KG.counters(ctx, 0.016);
      FX.draw(ctx);
    },
    press(x, y) { if (KG.top() || zoneHit(x, y)) return false; if (T.fase === 'sav') { T.holder = true; T.gx = x; T.sidst = KG.time; T.fart = 0; } else hug(); return true; },
    toolMove(x) { if (T.holder) flytSav(x); }, toolEnd() { T.holder = false; }, tapFree() {},
    key(k) { if (k === 'Escape') { T.aktiv = false; KG.go('soe'); } else if (k === ' ' || k === 'Enter') hug(); else if ((k === 'ArrowLeft' || k === 'ArrowRight') && T.fase === 'sav') { T.gx = 0; T.sidst = KG.time - 0.1; flytSav(k === 'ArrowLeft' ? -70 : 70); } else return false; }
  });
  T.test = { nyt, start, hug, flytSav, kugle, sigt(paa) { T.m = paa ? 0 : 0.85; }, faerdig };
})();
