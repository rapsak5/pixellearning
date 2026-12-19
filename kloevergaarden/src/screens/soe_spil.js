/* ============================================================
   KLØVERGÅRDEN · screens/soe_spil.js  (V3.07, Kaspers ønske 19/12 2026)
   Søens to minispil, som altid kan spilles, mens man venter på resten.

   soe_fisk   Fiskestangen. Kast (træk op og slip), vent på bid (nap er ikke bid),
              tryk ved bid, hal ind (hold nede, slip når fisken trækker, spændingsbjælken
              må ikke stå i rødt), og vælg Behold eller Sæt ud på målebrættet.
              I januar og februar er søen frosset: bor et hul og fisk lodret.
   soe_svamp  Svampejagten. Find svampene på skovbunden (nogle ligger under blade),
              tryk på en svamp, og vælg I kurven eller Lad den stå.
   Reglerne (hvad må beholdes, belønning) ligger i sim/soeen.js.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG; if (!KG || !KG.SOE || !KG.SOE_UI) return;
  const ui = KG.ui, COL = KG.COL, SIM = KG.SIM, FX = KG.FX, S = KG.SOE, L = KG.SOE_LINES, LAG = KG.LAG, SOE = KG.SOE_UI, SND = KG.SOE_SND;
  const zoneHit = (x, y) => KG.zones().some((z) => z.name && z.name !== 'udenfor' && x - z.ox >= z.x && x - z.ox < z.x + z.w && y >= z.y && y < z.y + z.h);
  /* en stor knap med et billede tegnet i kode til venstre */
  const storKnap = (ctx, x, y, w, h, label, ikon, fn, name, gold) => {
    const pressed = KG.down(x, y, w, h);
    ui.pill(ctx, x, y, w, h, { gold: gold !== false, pressed });
    ikon(ctx, x + h * 0.62, y + h / 2 + (pressed ? 3 : 0), h * 0.3);
    ui.text(ctx, x + h * 1.15, y + h / 2 + 3 + (pressed ? 3 : 0), label, h * 0.36, { fill: COL.ink, weight: 700, anchor: 'left' });
    KG.Z(x - 8, y - 8, w + 16, h + 16, () => { KG.sfx.tap(); fn(); }, name);
  };
  const spand = (ctx, x, y, r) => { ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.12; ctx.fillStyle = '#8ab0c8'; ctx.beginPath(); ctx.moveTo(x - r * 0.8, y - r * 0.5); ctx.lineTo(x + r * 0.8, y - r * 0.5); ctx.lineTo(x + r * 0.6, y + r * 0.8); ctx.lineTo(x - r * 0.6, y + r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - r * 0.5, r * 0.8, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#4a8ab0'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.5, r * 0.75, r * 0.18, 0, 0, 7); ctx.fill(); ctx.restore(); };
  const boelge = (ctx, x, y, r) => { ctx.save(); ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.beginPath(); for (let j = 0; j <= 16; j++) { const xx = x - r + j * r / 8, yy = y - r * 0.2 + i * r * 0.55 + Math.sin(j / 16 * Math.PI * 3) * r * 0.18; if (j) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.fillStyle = '#2a6a9a'; ctx.beginPath(); ctx.moveTo(x + r * 0.2, y - r * 0.95); ctx.lineTo(x + r * 0.2, y - r * 0.45); ctx.lineTo(x - r * 0.2, y - r * 0.7); ctx.closePath(); ctx.fill(); ctx.restore(); };
  const kurvIkon = (ctx, x, y, r) => { ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.1; ctx.fillStyle = '#c8a060'; ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.2); ctx.lineTo(x + r, y - r * 0.2); ctx.lineTo(x + r * 0.75, y + r * 0.8); ctx.lineTo(x - r * 0.75, y + r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.8, Math.PI, 0); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - r * 0.9 + i * 0.05 * r, y + r * 0.1 + i * r * 0.22); ctx.lineTo(x + r * 0.9 - i * 0.05 * r, y + r * 0.1 + i * r * 0.22); ctx.stroke(); } ctx.restore(); };
  const ladStaa = (ctx, x, y, r) => { ctx.save(); ctx.strokeStyle = '#c83a2a'; ctx.lineWidth = r * 0.24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.moveTo(x + r * 0.6, y - r * 0.6); ctx.lineTo(x - r * 0.6, y + r * 0.6); ctx.stroke(); ctx.restore(); };
  SOE.ikoner = { spand, boelge, kurvIkon, ladStaa };

  /* ============================================================ fiskestangen ============================================================ */
  const F = KG.SOE_F = { fase: 'klar', t0: 0, p: 0.5, drag: null, fisk: null, n: 0, beholdt: 0, msg: null };
  const vand = () => KG.H * 0.36;
  const tip = () => [470, 520];
  const flaadPos = (p) => (F.is ? [KG.LW * 0.56, 760] : [560 + p * (KG.LW - 820), 800 - p * 330]);
  const zoneAf = (p) => (F.is ? 'm' : p < 0.4 ? 'n' : p < 0.72 ? 'm' : 'f');
  const saetFase = (f) => { F.fase = f; F.t0 = KG.time; };
  const besked = (txt, col, dur) => { F.msg = { txt, col: col || '#fff6e0', t0: KG.time, dur: dur || 2.2 }; };
  const nyRunde = () => { saetFase('klar'); F.fisk = null; F.tension = 0; F.dist = 1; F.holding = false; };
  function kast(p) {
    F.p = KG.clamp(p, 0.12, 1); F.zone = zoneAf(F.p); saetFase('kast'); SND.plask && setTimeout(() => SND.plask(), 520);
    const far = F.zone === 'f' ? 1 : 0; F.biteAt = KG.time + 0.7 + 2.4 + Math.random() * 3.6 + far * 0.6;
    F.naps = []; const nn = Math.floor(Math.random() * 3); for (let i = 0; i < nn; i++) F.naps.push(KG.time + 1.4 + Math.random() * (F.biteAt - KG.time - 1.8));
  }
  function hook() {
    const r = SIM.fiskVaelg(F.zone, Math.random(), Math.random(), KG.now());
    F.fisk = r; F.styrke = KG.SOE_FISK[r.art].styrke; F.dist = 1; F.tension = 0.15; F.red = 0; F.pull = false; F.pullT = 0.4; F.holding = true;
    saetFase('hal'); SND.bid(); if (!KG.st.soe.set.hal) { KG.st.soe.set.hal = 1; KG.say(L.hal); }
  }
  function valg(behold) {
    const st = KG.st, f = F.fisk, Fd = KG.SOE_FISK[f.art], r = SIM.fiskValg(st, f, behold, KG.now()); if (!r.ok) return;
    if (r.ny) KG.trigger('soe_fisk_' + f.art);
    if (r.skal && behold) { KG.sfx.forkert(); besked('Sæt den ud', '#ffd0a0', 2.6); KG.say(Fd.navn + (r.skal === 'maal' ? L.forLille : L.fredet)); }
    else if (r.skal) { KG.sfx.rigtigt(); SND.plask(); besked('Rigtigt!', '#c8f0a0'); KG.say(L.udsat + ' ' + (r.skal === 'maal' ? Fd.navn + ' skal være mindst ' + Fd.maal + ' centimeter.' : Fd.navn + ' er fredet lige nu.')); SOE.blad(r.blade, KG.LW / 2, 500); }
    else if (r.fri) { SND.plask(); besked('Den får lov at vokse'); KG.say(L.udsatFri); }
    else { SND.fanget(); F.beholdt++; besked('+' + r.ud[0].n, '#ffe27a'); SOE.sale(r.ud, KG.LW / 2, 560); KG.say(L.behold); }
    F.n++; KG.save(); saetFase('efter');
  }
  /* tegn himmel, skov, vand og bro */
  function scene(ctx, t) {
    const LW = KG.LW, H = KG.H, vy = vand(), is = F.is;
    let g = ctx.createLinearGradient(0, 0, 0, vy); g.addColorStop(0, is ? '#cfe2ee' : '#8ecbea'); g.addColorStop(1, is ? '#eef4f8' : '#d8eef4'); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, vy);
    ctx.fillStyle = is ? '#e8eef0' : '#4a7a3a';
    for (let x = -40; x < LW + 80; x += 70) { const h = 60 + Math.sin(x * 0.07) * 20 + Math.sin(x * 0.019) * 30; ctx.beginPath(); ctx.moveTo(x - 50, vy); ctx.lineTo(x, vy - h); ctx.lineTo(x + 50, vy); ctx.fill(); }
    ctx.fillStyle = is ? '#d8e4e8' : '#3a6a30'; ctx.fillRect(0, vy - 14, LW, 18);
    g = ctx.createLinearGradient(0, vy, 0, H); if (is) { g.addColorStop(0, '#f4fafc'); g.addColorStop(1, '#c8e0ec'); } else { g.addColorStop(0, '#9ad0e4'); g.addColorStop(0.4, '#5aa4c8'); g.addColorStop(1, '#2e7aa4'); }
    ctx.fillStyle = g; ctx.fillRect(0, vy, LW, H - vy);
    if (!is) { ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 4; for (let i = 0; i < 30; i++) { const y = vy + 30 + (i * 37) % (H - vy - 40), x = ((i * 233 + t * (20 + i % 5 * 6)) % (LW + 200)) - 100, w = 30 + (y - vy) * 0.12; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 6, x + w, y); ctx.stroke(); } }
    else { ctx.strokeStyle = 'rgba(120,170,200,.5)'; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { const x = (i * 311) % LW, y = vy + 60 + (i * 97) % (H - vy - 100); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 80, y + 20); ctx.lineTo(x + 140, y + 6); ctx.stroke(); } }
    /* fiskeskygger: der bor forskellige fisk nær, midt ude og langt ude */
    if (!is) { ctx.fillStyle = 'rgba(20,50,70,.18)'; [0.2, 0.56, 0.86].forEach((p, i) => { const q = flaadPos(p), dx = Math.sin(t * 0.5 + i * 2) * 40; ctx.beginPath(); ctx.ellipse(q[0] + dx, q[1] + 30, 34 - i * 6, 10 - i * 2, 0, 0, 7); ctx.fill(); }); }
    /* broen */
    ctx.fillStyle = '#9a7048'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 860); ctx.lineTo(430, 880); ctx.lineTo(470, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 860 + i * 40); ctx.lineTo(430 + i * 7, 880 + i * 40); ctx.stroke(); }
    ctx.fillStyle = '#6a4a2a'; [80, 260, 420].forEach((x) => { ctx.beginPath(); ctx.rect(x, 880, 22, 200); ctx.fill(); ctx.stroke(); });
    if (is) { const q = flaadPos(0.5); ctx.fillStyle = '#20405a'; ctx.beginPath(); ctx.ellipse(q[0], q[1] + 8, 70, 22, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); }
  }
  function figur(ctx, t) {
    const look = KG.farmer({ flip: false });
    if (!KG.putH(ctx, 'farmer', look, 250, 990, 360)) { ctx.fillStyle = '#c84a3a'; ctx.fillRect(220, 760, 60, 230); }
    /* stangen */
    const bue = F.fase === 'hal' ? (F.holding ? 0.25 + F.tension * 0.35 : 0.1) : F.fase === 'klar' && F.drag ? -0.3 * F.dp : 0;
    const tp = tip(), bx = 290, by = 800;
    ctx.save(); ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + tp[0]) / 2 + bue * 60, (by + tp[1]) / 2 - 30 + bue * 80, tp[0], tp[1] + bue * 140); ctx.stroke();
    ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.arc(bx + 18, by - 22, 12, 0, 7); ctx.fill(); ctx.restore();
    return [tp[0], tp[1] + bue * 140];
  }
  function flaad(ctx, t, tp) {
    if (F.fase === 'klar' || F.fase === 'bor') return;
    let q = flaadPos(F.p), y = q[1], under = 0;
    if (F.fase === 'kast') { const f = Math.min(1, (KG.time - F.t0) / 0.6); q = [tp[0] + (q[0] - tp[0]) * f, tp[1] + (q[1] - tp[1]) * f - Math.sin(f * Math.PI) * 260]; y = q[1]; }
    if (F.fase === 'vent') { y += Math.sin(KG.time * 2.4) * 3; for (const n of F.naps) if (KG.time > n && KG.time < n + 0.35) y += Math.sin((KG.time - n) * 30) * 7; }
    if (F.fase === 'bid') { under = 1; y += 16; }
    if (F.fase === 'hal' || F.fase === 'knaek') { const p = F.p * F.dist; q = flaadPos(p); y = q[1]; }
    /* linen */
    ctx.save(); ctx.strokeStyle = 'rgba(40,30,20,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]);
    const stram = F.fase === 'hal' ? F.tension : 0; ctx.quadraticCurveTo((tp[0] + q[0]) / 2, Math.max(tp[1], y) + 80 * (1 - stram), q[0], y); ctx.stroke(); ctx.restore();
    if (F.fase === 'hal') {
      /* fisken plasker */
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { const r = 20 + ((KG.time * 60 + i * 25) % 70); ctx.globalAlpha = 1 - r / 90; ctx.beginPath(); ctx.ellipse(q[0], y + 10, r, r * 0.3, 0, 0, 7); ctx.stroke(); } ctx.restore();
      if (F.pull) KG.put(ctx, 'soe_fisk', { art: F.fisk.art }, q[0] + Math.sin(KG.time * 20) * 8, y - 10, 0.55, { rot: Math.sin(KG.time * 14) * 0.4 });
      return;
    }
    if (F.fase === 'knaek' || F.fase === 'fanget' || F.fase === 'efter') return;
    /* flådet */
    ctx.save(); ctx.translate(q[0], y); if (under) ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e03a2a'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 18, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -34); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q[0], q[1] + 10, 26 + (under ? 20 : 0), 7, 0, 0, 7); ctx.stroke(); ctx.restore();
    if (F.fase === 'bid') { const pu = 1 + Math.sin(KG.time * 18) * 0.1; ui.text(ctx, q[0], q[1] - 110, '!', 150 * pu, { fill: '#ffd34d', stroke: '#9a3a08', sw: 14, weight: 800 }); }
  }
  function spaending(ctx) {
    const x = KG.LW - 150, y0 = 230, h = 520, w = 70;
    ctx.save(); ctx.fillStyle = 'rgba(255,246,224,.9)'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x - 14, y0 - 14, w + 28, h + 28, 24); ctx.fill(); ctx.stroke();
    const zon = [[0, 0.65, '#7cc04a'], [0.65, 0.88, '#f6c445'], [0.88, 1, '#e05a3a']];
    zon.forEach((z) => { ctx.fillStyle = z[2]; ctx.fillRect(x, y0 + h * (1 - z[1]), w, h * (z[1] - z[0])); });
    const ty = y0 + h * (1 - Math.min(1, F.tension)); ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.moveTo(x - 30, ty - 16); ctx.lineTo(x - 2, ty); ctx.lineTo(x - 30, ty + 16); ctx.fill(); ctx.fillRect(x, ty - 4, w, 8);
    ctx.restore();
    /* hvor langt ude fisken er */
    SOE.bar(ctx, KG.LW / 2 - 300, 180, 600, 30, 1 - F.dist, '#4a9ac8');
    ui.text(ctx, KG.LW / 2, 140, F.pull ? 'Den trækker! Slip' : F.holding ? 'Hal ind' : 'Hold nede', 46, { fill: F.pull ? '#ffd0a0' : '#fff6e0', stroke: '#2a5a7a', sw: 10, weight: 700 });
  }
  function maalebraet(ctx, t) {
    const f = F.fisk, Fd = KG.SOE_FISK[f.art], now = KG.now(), fred = SIM.soeFredet(f.art, now);
    const pw = 1400, ph = 760, px = (KG.LW - pw) / 2, py = 150;
    ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
    ui.text(ctx, KG.LW / 2, py + 76, Fd.navn + ', ' + f.cm + ' cm', 58, { fill: COL.ink, weight: 700 });
    KG.Z(px + 300, py + 30, pw - 600, 90, () => KG.say(Fd.navn + '. ' + f.cm + ' centimeter. ' + Fd.fakta), 'fisk_info');
    /* målebrættet: 0 til 100 cm */
    const bx = px + 120, bw = pw - 240, by = py + 300, cm = (c) => bx + bw * c / 100;
    ctx.save(); ctx.fillStyle = '#f0d8a8'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(bx - 20, by - 120, bw + 40, 180, 14); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; for (let c = 0; c <= 100; c += 5) { ctx.beginPath(); ctx.moveTo(cm(c), by + 60); ctx.lineTo(cm(c), by + 60 - (c % 10 ? 14 : 26)); ctx.stroke(); if (c % 10 === 0) ui.text(ctx, cm(c), by + 82, String(c), 24, { fill: COL.ink, weight: 600 }); }
    if (Fd.maal) { ctx.strokeStyle = '#d6453a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cm(Fd.maal), by - 120); ctx.lineTo(cm(Fd.maal), by + 60); ctx.stroke(); ui.text(ctx, cm(Fd.maal), by - 140, 'Mindst ' + Fd.maal + ' cm', 30, { fill: '#d6453a', weight: 700 }); }
    ctx.restore();
    /* fisken lagt på brættet: hovedet mod 0 */
    const fl = bw * f.cm / 100, sp = KG.spriteSize('soe_fisk', { art: f.art }); if (sp) KG.put(ctx, 'soe_fisk', { art: f.art }, cm(0) + fl / 2, by - 30, fl / (sp.w * 0.82), { flip: true });
    KG.lines(ctx, KG.LW / 2, py + 470, Fd.fakta, 30, pw - 260, { fill: COL.soft, weight: 600 });
    if (fred) { KG.putFit(ctx, 'icon', { kind: 'kalender' }, px + pw - 150, py + 140, 80, 80); ui.text(ctx, px + pw - 150, py + 200, 'Fredet nu', 28, { fill: '#d6453a', weight: 700 }); }
    if (F.fase === 'fanget') {
      storKnap(ctx, px + 140, py + ph - 180, 480, 120, 'Behold', spand, () => valg(true), 'behold', true);
      storKnap(ctx, px + pw - 620, py + ph - 180, 480, 120, 'Sæt ud', boelge, () => valg(false), 'saet_ud', true);
    }
  }
  KG.screen('soe_fisk', {
    wide: true,
    enter() {
      const st = KG.st; SIM.soeSikr(st, KG.now()); F.is = SIM.soeIs(KG.now()); F.n = 0; F.beholdt = 0; F.msg = null; nyRunde(); KG.countersReset(); FX.clear();
      if (F.is) { saetFase('bor'); KG.say(L.isHul); } else KG.say(st.soe.set.kast ? L.kast : L.fiskeplads);
      st.soe.set.kast = 1;
    },
    leave() { KG.save(); },
    update(dt) {
      FX.update(dt);
      const now = KG.time;
      if (F.fase === 'kast' && now - F.t0 > 0.65) { saetFase('vent'); SND.plask(); }
      else if (F.fase === 'vent') {
        for (const n of F.naps) if (now > n && now - dt <= n) SND.nap();
        if (now >= F.biteAt) { saetFase('bid'); SND.bid(); KG.say(L.bid); }
      } else if (F.fase === 'bid' && now - F.t0 > 1.05) { saetFase('slap'); KG.sfx.forkert(); besked('Den slap'); KG.say(L.slap); }
      else if (F.fase === 'hal') {
        const s = F.styrke; F.pullT -= dt; if (F.pullT <= 0) { F.pull = !F.pull; F.pullT = F.pull ? 0.5 + Math.random() * 0.9 * s : 0.7 + Math.random() * 1.1; }
        if (F.holding) { F.dist -= dt * (F.pull ? 0.03 : 0.17 / Math.sqrt(s)); F.tension += dt * (F.pull ? 0.95 * s : 0.2 * s); if (Math.random() < dt * 14) SND.hjul(); }
        else { F.tension -= dt * 0.75; if (F.pull) F.dist += dt * 0.05 * s; }
        F.tension = KG.clamp(F.tension, 0, 1.15); F.dist = Math.min(1, F.dist);
        if (F.tension >= 0.88) F.red += dt; else F.red = Math.max(0, F.red - dt * 2);
        if (F.red > 0.6) { saetFase('knaek'); SND.knaek(); besked('Linen knækkede'); KG.say(L.knaek); }
        else if (F.dist <= 0) { saetFase('fanget'); F.msg = null; SND.stort(); const Fd = KG.SOE_FISK[F.fisk.art]; KG.say(Fd.navn + '. ' + F.fisk.cm + ' centimeter. ' + Fd.fakta); }
      } else if ((F.fase === 'slap' || F.fase === 'knaek' || F.fase === 'skraemt') && now - F.t0 > 1.6) nyRunde();
      else if (F.fase === 'efter' && now - F.t0 > 1.4) nyRunde();
      if (F.fase === 'klar' && F.is) saetFase('bor');
      if (KG.st._nye && KG.st._nye.length && !KG.top() && !KG.fading && F.fase !== 'hal') KG.open(LAG.niveau(KG.st._nye.shift()));
    },
    draw(ctx, t) {
      scene(ctx, t);
      const tp = figur(ctx, t); flaad(ctx, t, tp);
      if (F.fase === 'klar' && F.drag) { const q = flaadPos(F.dp); ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.quadraticCurveTo((tp[0] + q[0]) / 2, Math.min(tp[1], q[1]) - 200, q[0], q[1]); ctx.stroke(); ctx.restore(); ctx.save(); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(q[0], q[1], 40, 12, 0, 0, 7); ctx.stroke(); ctx.restore(); }
      if (F.fase === 'klar' && !F.drag && F.n < 2) { const k = (KG.time % 1.6) / 1.6; KG.UI.hand ? ui.hand(ctx, 620 + k * 80, 760 - k * 240, 1, t) : null; ui.text(ctx, KG.LW / 2, 140, 'Træk op og slip', 46, { fill: '#fff6e0', stroke: '#2a5a7a', sw: 10, weight: 700 }); }
      if (F.fase === 'bor') { const q = flaadPos(0.5); ui.text(ctx, KG.LW / 2, 140, 'Tryk for at bore et hul', 46, { fill: '#fff6e0', stroke: '#2a5a7a', sw: 10, weight: 700 }); ui.hand && ui.hand(ctx, q[0] + 40, q[1] + 40, 1, t); }
      if (F.fase === 'vent') ui.text(ctx, KG.LW / 2, 140, 'Vent på bid', 46, { fill: '#fff6e0', stroke: '#2a5a7a', sw: 10, weight: 700 });
      if (F.fase === 'hal') spaending(ctx);
      KG.counters(ctx, 0.016);
      /* spanden med dagens fangst */
      ui.pill(ctx, 300, 30, 200, 76, { gold: false }); spand(ctx, 350, 70, 26); ui.text(ctx, 430, 70, String(F.beholdt), 38, { fill: COL.ink, weight: 700 });
      KG.pillBtn(ctx, 30, 930, 330, 100, 'Til søen', () => KG.go('soe'), 'til_soeen', { gold: true, size: 38, art: { name: 'icon', params: { kind: 'back' } } });
      KG.sayBtn(ctx, KG.LW - 230, 84, 50, F.is ? L.isHul : L.kast + ' ' + L.vent + ' ' + L.hal, 'hjaelp');
      KG.btn(ctx, KG.LW - 88, 84, 50, 'gear', () => KG.open(LAG.indstil()), 'indstillinger');
      if (F.fase === 'fanget' || F.fase === 'efter') { ctx.save(); ctx.fillStyle = 'rgba(30,45,20,.35)'; ctx.fillRect(0, 0, KG.LW, KG.H); ctx.restore(); if (F.fisk) maalebraet(ctx, t); }
      if (F.msg) { const m = F.msg, a = KG.time - m.t0; if (a > m.dur) F.msg = null; else ui.text(ctx, KG.LW / 2, 420 - a * 30, m.txt, 72, { fill: m.col, stroke: '#2a4a5a', sw: 12, weight: 800 }); }
      FX.draw(ctx);
    },
    press(x, y) {
      if (KG.top() || zoneHit(x, y)) return false;
      if (F.fase === 'klar') { F.drag = [x, y]; F.dp = 0.5; return true; }
      if (F.fase === 'bor') { SND.oekse(); F.p = 0.5; F.zone = 'm'; saetFase('kast'); kast(0.5); return false; }
      if (F.fase === 'vent') { saetFase('skraemt'); KG.sfx.forkert(); besked('For tidligt'); KG.say(L.forTidligt); return false; }
      if (F.fase === 'bid') { hook(); return true; }
      if (F.fase === 'hal') { F.holding = true; return true; }
      return false;
    },
    toolMove(x, y) { if (F.fase === 'klar' && F.drag) F.dp = KG.clamp(((F.drag[1] - y) + (x - F.drag[0]) * 0.6) / 650, 0.12, 1); },
    toolEnd(x, y, moved) {
      if (F.fase === 'klar' && F.drag) { const p = moved ? F.dp : 0.5; F.drag = null; kast(p); return; }
      if (F.fase === 'hal') F.holding = false;
    },
    tapFree() {},
    key(k) {
      if (k === 'Escape') { KG.go('soe'); return; }
      if (k === ' ' || k === 'Enter') { if (F.fase === 'klar') kast(0.6); else if (F.fase === 'bor') { F.p = 0.5; kast(0.5); } else if (F.fase === 'bid') hook(); else if (F.fase === 'vent') { saetFase('skraemt'); KG.say(L.forTidligt); } else if (F.fase === 'hal') F.holding = !F.holding; return; }
      if (F.fase === 'fanget' && (k === 'b' || k === 'u')) { valg(k === 'b'); return; }
      return false;
    }
  });
  /* til testene og robotten: hop direkte til en fase */
  F.test = { kast, hook, valg, nyRunde, saetFase };

  /* ============================================================ svampejagten ============================================================ */
  const SV = KG.SOE_SV = { SW: 3000, x: 0, svampe: [], t0: 0, slut: 0, kurv: [], rigtige: 0, giftig: false, kort: null, aktiv: false, tid: 150 };
  const LOG = { x: 1700, y: 830, w: 420 };
  const PYNT = (() => { const r = KG.rng(77), o = []; for (let i = 0; i < 220; i++) o.push([r() * 3000, 480 + r() * 600, r(), Math.floor(r() * 4)]); return o; })();
  const STAMMER = [[180, 1.1], [620, 0.8], [1050, 1.25], [1480, 0.9], [2050, 1.15], [2450, 0.85], [2850, 1.05]];
  function nyTur() {
    const arter = SIM.svampTur(KG.now(), Math.random, 12), r = KG.rng((Date.now() & 0xffff) + 1), list = [];
    let ost = 0;
    arter.forEach((a, i) => {
      let x, y;
      if (KG.SOE_SVAMPE[a].paa === 'stamme') { x = LOG.x - LOG.w / 2 + 40 + (ost++ % 3) * 150; y = LOG.y - 10; }
      else { for (let k = 0; k < 20; k++) { x = 180 + (i + r() * 0.8) * (SV.SW - 360) / arter.length; y = 600 + r() * 380; if (Math.abs(x - LOG.x) > LOG.w / 2 + 60 || y > LOG.y + 80) break; } }
      list.push({ i, art: a, x, y, skjult: KG.SOE_SVAMPE[a].paa !== 'stamme' && r() < 0.42, state: 'vokser', blaest: 0 });
    });
    SV.svampe = list; SV.kurv = []; SV.rigtige = 0; SV.giftig = false; SV.aktiv = false; SV.x = 0; SV.slut = 0; SV.res = null;
  }
  const svampSt = () => ({ tilbage: SV.svampe.filter((s) => s.state === 'vokser').length, plads: SIM.kurvPlads(KG.st) });
  function slutTur() {
    if (!SV.aktiv) return; SV.aktiv = false;
    const r = SIM.svampSlut(KG.st, { kurv: SV.kurv.slice(), rigtige: SV.rigtige, giftigIKurv: SV.giftig }, KG.now());
    SV.res = r; if (SV.kurv.length) KG.trigger('soe_svamp_kurv'); KG.save(); KG.open(LAG.svampSlut(r));
  }
  function vaelg(s, kurv) {
    const V = KG.SOE_SVAMPE[s.art];
    if (kurv && V.spis) { if (SV.kurv.length >= SIM.kurvPlads(KG.st)) { KG.sfx.laast(); KG.say(L.kurvFuld); return; } s.state = 'kurv'; SV.kurv.push(s.art); SV.rigtige++; KG.sfx.hoest(); KG.say(V.navn + '. ' + L.iKurv); }
    else if (!kurv && !V.spis) { s.state = 'staar'; SV.rigtige++; KG.sfx.rigtigt(); KG.say(L.ladStaa + ' ' + V.kende); }
    else if (kurv && !V.spis) { s.state = 'tilbage'; SV.giftig = true; KG.sfx.forkert(); KG.say(L.giftigKurv + ' ' + V.navn + '. ' + V.kende); }
    else { s.state = 'staar_spis'; KG.sfx.tap(); KG.say(L.spiseligStaa + ' ' + V.navn + '. ' + V.kende); }
    const q = svampSt(); if (!q.tilbage || SV.kurv.length >= q.plads) setTimeout(slutTur, 900);
  }
  LAG.svampKort = (s) => {
    const V = KG.SOE_SVAMPE[s.art];
    const Lk = {
      name: 'svamp_kort',
      enter() { KG.say(V.navn + '. I kurven, eller lad den stå?'); },
      draw(ctx, t) {
        const sl = KG.slideIn(Lk, t), pw = 1300, ph = 760, px = (KG.W - pw) / 2, py = 150 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl, () => KG.close(Lk)); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, V.navn, 60, { fill: COL.ink, weight: 700 });
        KG.Z(KG.W / 2 - 300, py + 30, 600, 90, () => KG.say(V.navn + '.'), 'svamp_navn');
        KG.putFit(ctx, 'soe_svamp', { art: s.art }, KG.W / 2, py + 330, 360, 360);
        KG.sayBtn(ctx, px + pw - 90, py + 110, 44, V.navn + '. I kurven, eller lad den stå?', 'svamp_laes');
        const knap = (x, label, ik, fn, name) => storKnap(ctx, x, py + ph - 190, 460, 130, label, ik, () => { KG.close(Lk); fn(); }, name, true);
        knap(px + 120, 'I kurven', kurvIkon, () => vaelg(s, true), 'i_kurven');
        knap(px + pw - 580, 'Lad den stå', ladStaa, () => vaelg(s, false), 'lad_staa');
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(Lk); else if (k === 'k') { KG.close(Lk); vaelg(s, true); } else if (k === 'l') { KG.close(Lk); vaelg(s, false); } }
    };
    return Lk;
  };
  LAG.svampStart = () => {
    const Ls = {
      name: 'svamp_start',
      enter() { KG.say(L.svampStart + ' ' + KG.SOE_SVAMP_REGEL); KG.trigger('soe_svampejagt'); },
      draw(ctx, t) {
        const sl = KG.slideIn(Ls, t), pw = 1300, ph = 720, px = (KG.W - pw) / 2, py = 170 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Svampejagt', 60, { fill: COL.ink, weight: 700 });
        ['kantarel', 'karljohan', 'oestershat', 'roedflue', 'groenflue'].forEach((a, i) => KG.putFit(ctx, 'soe_svamp', { art: a }, px + 210 + i * 220, py + 230, 170, 170));
        kurvIkon(ctx, px + 180, py + 420, 44); ui.text(ctx, px + 250, py + 420, 'Spiselige i kurven', 38, { fill: COL.green, weight: 700, anchor: 'left' });
        ladStaa(ctx, px + 760, py + 420, 40); ui.text(ctx, px + 820, py + 420, 'Giftige får lov at stå', 38, { fill: '#c83a2a', weight: 700, anchor: 'left' });
        KG.lines(ctx, KG.W / 2, py + 510, KG.SOE_SVAMP_REGEL, 32, pw - 160, { fill: COL.ink, weight: 600 });
        KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 140, 440, 104, 'Start', () => { KG.close(Ls); SV.aktiv = true; SV.t0 = KG.time; KG.say(L.svampStart); }, 'svamp_start', { gold: true, size: 48, art: { name: 'icon', params: { kind: 'play' } } });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Enter' || k === ' ') { KG.close(Ls); SV.aktiv = true; SV.t0 = KG.time; } }
    };
    return Ls;
  };
  LAG.svampSlut = (r) => {
    const Le = {
      name: 'svamp_slut',
      enter() { const n = r.ud[0].n; KG.say(L.svampSlut + ' ' + (n ? 'Du fandt ' + (n === 1 ? 'en spiselig svamp.' : n + ' spiselige svampe.') : '') + (SV.giftig ? ' Der kom en giftig svamp i kurven. Den lagde vi tilbage.' : '') + ' ' + KG.SOE_SVAMP_REGEL); },
      draw(ctx, t) {
        const sl = KG.slideIn(Le, t), pw = 1300, ph = 720, px = (KG.W - pw) / 2, py = 170 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Turen er slut', 60, { fill: COL.ink, weight: 700 });
        kurvIkon(ctx, KG.W / 2 - 260, py + 230, 70);
        SV.kurv.slice(0, 12).forEach((a, i) => KG.putFit(ctx, 'soe_svamp', { art: a }, KG.W / 2 - 120 + (i % 6) * 90, py + 190 + Math.floor(i / 6) * 100, 90, 90));
        ui.text(ctx, KG.W / 2, py + 400, '+' + r.ud[0].n + ' svampe til laden', 40, { fill: COL.green, weight: 700 });
        if (r.blade) ui.text(ctx, KG.W / 2, py + 450, '+' + r.blade + ' kløverblad', 36, { fill: COL.green, weight: 700 });
        KG.lines(ctx, KG.W / 2, py + 520, KG.SOE_SVAMP_REGEL, 30, pw - 160, { fill: COL.ink, weight: 600 });
        KG.pillBtn(ctx, px + 120, py + ph - 140, 460, 104, 'En tur mere', () => { KG.close(Le); nyTur(); KG.open(LAG.svampStart()); }, 'svamp_igen', { gold: true, size: 42, art: { name: 'icon', params: { kind: 'play' } } });
        KG.pillBtn(ctx, px + pw - 580, py + ph - 140, 460, 104, 'Til søen', () => { KG.close(Le); KG.go('soe'); }, 'svamp_hjem', { gold: false, size: 42, art: { name: 'icon', params: { kind: 'back' } } });
        if (r.blade) SOE.blad(0, 0, 0);
        ctx.globalAlpha = 1;
      }
    };
    return Le;
  };
  function bladbunke(ctx, x, y, k, t) {
    const r = KG.rng(Math.round(x * 7 + y)), cols = ['#c86a2a', '#e0a040', '#a8502a', '#d8b050', '#8a6a2a'];
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r() * 70 * k; ctx.save(); ctx.translate(x + Math.cos(a) * d, y - 20 * k + Math.sin(a) * d * 0.45); ctx.rotate(r() * 6.28); ctx.fillStyle = cols[i % 5]; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 22 * k, 11 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20 * k, 0); ctx.lineTo(20 * k, 0); ctx.stroke(); ctx.restore(); }
  }
  KG.screen('soe_svamp', {
    wide: true,
    enter() { SIM.soeSikr(KG.st, KG.now()); KG.countersReset(); FX.clear(); nyTur(); KG.open(LAG.svampStart()); },
    leave() { KG.save(); },
    update(dt) {
      FX.update(dt);
      if (SV.aktiv && KG.time - SV.t0 > SV.tid && !KG.top()) slutTur();
      if (SV.fling) { SV.x = KG.clamp(SV.x - SV.fling * dt, 0, SV.SW - KG.LW); SV.fling *= Math.pow(0.05, dt); if (Math.abs(SV.fling) < 30) SV.fling = 0; }
    },
    draw(ctx, t) {
      const LW = KG.LW, H = KG.H, ox = -SV.x;
      /* skoven bagved og skovbunden */
      let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a5a30'); g.addColorStop(0.42, '#5a7a3a'); g.addColorStop(0.48, '#6a5a3a'); g.addColorStop(1, '#8a6a42'); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, H);
      ctx.save(); ctx.translate(ox * 0.5, 0); ctx.fillStyle = 'rgba(30,50,25,.6)'; for (let x = -100; x < SV.SW; x += 90) { ctx.beginPath(); ctx.ellipse(x, 200 + Math.sin(x) * 30, 90, 160, 0, 0, 7); ctx.fill(); } ctx.restore();
      ctx.save(); ctx.translate(ox, 0);
      for (const s of STAMMER) { ctx.fillStyle = '#6a5038'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; const w = 70 * s[1]; ctx.beginPath(); ctx.rect(s[0] - w / 2, 0, w, 520); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(40,25,10,.4)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(s[0] - w / 3 + i * 6, 40 + i * 70); ctx.lineTo(s[0] - w / 3 + i * 6, 100 + i * 70); ctx.stroke(); } ctx.fillStyle = '#5a4a30'; ctx.beginPath(); ctx.ellipse(s[0], 522, w * 0.9, 20, 0, 0, 7); ctx.fill(); }
      for (const q of PYNT) { const x = q[0], y = q[1];
        if (q[3] === 0) { ctx.fillStyle = 'rgba(90,140,60,.85)'; ctx.beginPath(); ctx.ellipse(x, y, 40 + q[2] * 30, 12, 0, 0, 7); ctx.fill(); }
        else if (q[3] === 1) { ctx.strokeStyle = '#4a8a3a'; ctx.lineWidth = 4; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + j * 22, y - 40, x + j * 40, y - 30 - q[2] * 30); ctx.stroke(); } }
        else if (q[3] === 2) { ctx.fillStyle = ['#c86a2a', '#e0a040', '#a8502a'][Math.floor(q[2] * 3)]; ctx.beginPath(); ctx.ellipse(x, y, 12, 6, q[2] * 6, 0, 7); ctx.fill(); }
        else { ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x + 40, y - 8 + q[2] * 16); ctx.stroke(); } }
      /* den væltede stamme med østershatte */
      ctx.fillStyle = '#7a5a3a'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(LOG.x - LOG.w / 2, LOG.y - 40, LOG.w, 80, 40); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.ellipse(LOG.x + LOG.w / 2, LOG.y, 26, 40, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
      /* svampene */
      const items = SV.svampe.slice().sort((a, b) => a.y - b.y);
      for (const s of items) {
        const x = s.x + ox, y = s.y; if (x < -200 || x > LW + 200) continue;
        if (s.state === 'kurv') continue;
        if (s.state !== 'vokser') { KG.put(ctx, 'soe_svamp', { art: s.art }, x, y, 1.5, { alpha: 0.55 }); if (s.state === 'tilbage') ladStaa(ctx, x, y - 230, 26); else { ctx.save(); ctx.strokeStyle = '#3f9a45'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 20, y - 230); ctx.lineTo(x - 4, y - 214); ctx.lineTo(x + 24, y - 248); ctx.stroke(); ctx.restore(); } continue; }
        if (s.skjult) { bladbunke(ctx, x, y, 1.2, t); KG.Z(x - 90, y - 90, 180, 110, () => { s.skjult = false; s.blaest = KG.time; SOE_SND_rasl(); }, 'blade' + s.i); continue; }
        const pu = 1 + Math.sin(t * 2 + s.i) * 0.02;
        KG.put(ctx, 'soe_svamp', { art: s.art }, x, y, 1.5 * pu);
        if (s.blaest && KG.time - s.blaest < 0.6) { const a = (KG.time - s.blaest) / 0.6; ctx.save(); ctx.globalAlpha = 1 - a; bladbunke(ctx, x + a * 160, y - a * 120, 1.2 - a * 0.5, t); ctx.restore(); }
        KG.Z(x - 100, y - 220, 200, 240, () => { if (!SV.aktiv) return; KG.sfx.tap(); KG.open(LAG.svampKort(s)); }, 'svamp' + s.i);
      }
      /* top: tiden og kurven */
      if (SV.aktiv) { const f = 1 - (KG.time - SV.t0) / SV.tid; SOE.bar(ctx, LW / 2 - 320, 40, 640, 34, f, f < 0.2 ? '#e05a3a' : '#f6c445'); KG.putFit(ctx, 'icon', { kind: 'sun' }, LW / 2 - 360, 57, 56, 56); }
      const q = svampSt();
      ui.pill(ctx, 380, 950, 300, 100, { gold: false }); kurvIkon(ctx, 450, 995, 36); ui.text(ctx, 560, 1000, SV.kurv.length + '/' + q.plads, 44, { fill: COL.ink, weight: 700 });
      KG.Z(380, 950, 300, 100, () => KG.say('Kurven. Der er plads til ' + q.plads + ' svampe.'), 'kurv');
      KG.pillBtn(ctx, 30, 950, 320, 100, 'Til søen', () => { if (SV.aktiv) slutTur(); else KG.go('soe'); }, 'til_soeen', { gold: true, size: 38, art: { name: 'icon', params: { kind: 'back' } } });
      KG.sayBtn(ctx, LW - 230, 84, 50, L.svampStart + ' ' + KG.SOE_SVAMP_REGEL, 'hjaelp');
      KG.btn(ctx, LW - 88, 84, 50, 'gear', () => KG.open(LAG.indstil()), 'indstillinger');
      /* pile: der er mere skov til siderne */
      if (SV.x > 10) KG.btn(ctx, 70, 540, 44, 'back', () => { SV.x = Math.max(0, SV.x - LW * 0.6); }, 'skov_venstre');
      if (SV.x < SV.SW - LW - 10) KG.btn(ctx, LW - 70, 540, 44, 'next', () => { SV.x = Math.min(SV.SW - LW, SV.x + LW * 0.6); }, 'skov_hoejre', { gold: true });
      KG.counters(ctx, 0.016);
      FX.draw(ctx);
    },
    canDrag() { return true; },
    drag(dx) { SV.fling = 0; SV.x = KG.clamp(SV.x - dx, 0, Math.max(0, SV.SW - KG.LW)); SV.lastDx = dx; SV.lastT = performance.now(); },
    dragEnd() { if (performance.now() - (SV.lastT || 0) < 80 && Math.abs(SV.lastDx || 0) > 6) SV.fling = SV.lastDx * 50; },
    wheel(dy) { SV.x = KG.clamp(SV.x + dy, 0, Math.max(0, SV.SW - KG.LW)); },
    key(k) { if (k === 'Escape') KG.go('soe'); else if (k === 'ArrowLeft') SV.x = Math.max(0, SV.x - 300); else if (k === 'ArrowRight') SV.x = Math.min(SV.SW - KG.LW, SV.x + 300); else return false; }
  });
  function SOE_SND_rasl() { SND.rasl(); }
  SV.test = { nyTur, vaelg, slutTur };
})();
