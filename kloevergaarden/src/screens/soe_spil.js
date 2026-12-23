/* ============================================================
   KLØVERGÅRDEN · screens/soe_spil.js  (V3.07, Kaspers ønske 19/12 2026)
   Søens to minispil, som altid kan spilles, mens man venter på resten.

   soe_fisk   Fiskestangen. Kast (træk op og slip), vent på bid (nap er ikke bid),
              tryk ved bid, hal ind (hold nede, slip når fisken trækker, spændingsbjælken
              må ikke stå i rødt), og vælg Behold eller Sæt ud på målebrættet.
              I januar og februar er søen frosset: bor et hul og fisk lodret.
   soe_svamp  Svampestien (V3.08). Man går selv ad en skovsti med tre spor: stryg op og ned,
              tryk for at plukke, giftige svampe får lov at stå, gå uden om grene og sten.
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
  /* V3.13: billederne fra ChatGPT, når de findes. Ellers tegningen i kode */
  const billede = (ctx, fil, x, y, box) => !!(KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, fil, x, y, box));
  const spand = (ctx, x, y, r) => { if (billede(ctx, 'ikon_spand', x, y, r * 2.5)) return; ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.12; ctx.fillStyle = '#8ab0c8'; ctx.beginPath(); ctx.moveTo(x - r * 0.8, y - r * 0.5); ctx.lineTo(x + r * 0.8, y - r * 0.5); ctx.lineTo(x + r * 0.6, y + r * 0.8); ctx.lineTo(x - r * 0.6, y + r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - r * 0.5, r * 0.8, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#4a8ab0'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.5, r * 0.75, r * 0.18, 0, 0, 7); ctx.fill(); ctx.restore(); };
  const boelge = (ctx, x, y, r) => { if (billede(ctx, 'ikon_saet_ud', x, y, r * 2.6)) return; ctx.save(); ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.beginPath(); for (let j = 0; j <= 16; j++) { const xx = x - r + j * r / 8, yy = y - r * 0.2 + i * r * 0.55 + Math.sin(j / 16 * Math.PI * 3) * r * 0.18; if (j) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.fillStyle = '#2a6a9a'; ctx.beginPath(); ctx.moveTo(x + r * 0.2, y - r * 0.95); ctx.lineTo(x + r * 0.2, y - r * 0.45); ctx.lineTo(x - r * 0.2, y - r * 0.7); ctx.closePath(); ctx.fill(); ctx.restore(); };
  const kurvIkon = (ctx, x, y, r) => { if (billede(ctx, 'ikon_svampekurv', x, y, r * 2.5)) return; ctx.save(); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.1; ctx.fillStyle = '#c8a060'; ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.2); ctx.lineTo(x + r, y - r * 0.2); ctx.lineTo(x + r * 0.75, y + r * 0.8); ctx.lineTo(x - r * 0.75, y + r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.8, Math.PI, 0); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - r * 0.9 + i * 0.05 * r, y + r * 0.1 + i * r * 0.22); ctx.lineTo(x + r * 0.9 - i * 0.05 * r, y + r * 0.1 + i * r * 0.22); ctx.stroke(); } ctx.restore(); };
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
    /* V3.10: malet baggrund fra Gemini. bg_fiskeri (udsigten fra broen) når den findes, ellers Geminis maleri af søen,
       beskåret, så vandet fylder den nederste del. Claudes tegning er kun reserve */
    if (!is || (KG.DYBDE && KG.DYBDE.har('bg_fiskeri_is'))) {
      const fil = is ? 'bg_fiskeri_is' : KG.DYBDE && KG.DYBDE.har('bg_fiskeri') ? 'bg_fiskeri' : 'bg_soeen', im = KG.UI && KG.UI.bild && KG.UI.bild(fil);
      if (im) {
        const top = fil === 'bg_soeen' ? 0.3 : 0, sw = im.naturalWidth, sh = im.naturalHeight * (1 - top), k = Math.max(LW / sw, H / sh);
        ctx.drawImage(im, 0, im.naturalHeight * top, sw, sh, (LW - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);
        if (!is) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = vy + 160 + (i * 37) % (H - vy - 260), x = ((i * 233 + t * (14 + i % 5 * 4)) % (LW + 200)) - 100, w = 26 + (y - vy) * 0.08; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 6, x + w, y); ctx.stroke(); } }
        if (is) { const q = flaadPos(0.5); ctx.fillStyle = '#20405a'; ctx.beginPath(); ctx.ellipse(q[0], q[1] + 8, 70, 22, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); }
        return;
      }
    }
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
    const bx = px + 120, bw = pw - 240, by = py + 345, cm = (c) => bx + bw * c / 100;
    ctx.save(); ctx.fillStyle = '#f0d8a8'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(bx - 20, by - 225, bw + 40, 285, 14); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; for (let c = 0; c <= 100; c += 5) { ctx.beginPath(); ctx.moveTo(cm(c), by + 60); ctx.lineTo(cm(c), by + 60 - (c % 10 ? 14 : 26)); ctx.stroke(); if (c % 10 === 0) ui.text(ctx, cm(c), by + 82, String(c), 24, { fill: COL.ink, weight: 600 }); }
    if (Fd.maal) { ctx.strokeStyle = '#d6453a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cm(Fd.maal), by - 225); ctx.lineTo(cm(Fd.maal), by + 60); ctx.stroke(); }
    ctx.restore();
    /* fisken lagt på brættet: hovedet mod 0 */
    /* V3.13: den synlige fisk er præcis så lang som målet og ligger over tallene, også de høje (brasen og karpe) */
    const fl = bw * f.cm / 100, sp = KG.spriteSize('soe_fisk', { art: f.art, fyld: 1 });
    if (sp) { const fh = fl * (sp.vh || sp.h) / (sp.vw || sp.w), sy = Math.min(1, 235 / fh); ctx.save(); ctx.translate(cm(0) + fl / 2, by + 28 - fh * sy / 2); ctx.scale(-1, sy); KG.putFit(ctx, 'soe_fisk', { art: f.art }, 0, 0, fl, fh); ctx.restore(); }
    if (Fd.maal) ui.text(ctx, cm(Fd.maal) + 16, by - 196, 'Mindst ' + Fd.maal + ' cm', 30, { fill: '#d6453a', weight: 700, anchor: 'left', stroke: '#f0d8a8', sw: 8 });
    KG.lines(ctx, KG.LW / 2, py + 500, Fd.fakta, 30, pw - 260, { fill: COL.soft, weight: 600 });
    if (fred) { KG.putFit(ctx, 'icon', { kind: 'kalender' }, px + pw - 170, py + 175, 80, 80); ui.text(ctx, px + pw - 170, py + 235, 'Fredet nu', 28, { fill: '#d6453a', weight: 700 }); }
    /* V3.16: hvad fisken giver hos fiskehandleren, oppe i venstre hjørne */
    if (Fd.vare && KG.CROPS[Fd.vare]) { ui.pill(ctx, px + 40, py + 26, 250, 96, { gold: !fred }); KG.price(ctx, px + 165, py + 60, { moenter: SIM.handelPris(Fd.vare, KG.st) }, 38, { plain: true }); ui.text(ctx, px + 165, py + 102, 'pr. stk.', 24, { fill: COL.ink, weight: 700 }); }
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

  /* ============================================================ svampestien (V3.08) ============================================================
     Kaspers ønske 20/12: svampejagten var for nem og kedelig. Nu går man selv ad en skovsti med tre spor,
     som i de andre spil: stryg op eller ned for at skifte ét spor (eller tryk på det spor, du vil over i),
     tryk for at plukke den svamp, der står foran dig i dit spor. Grene, sten, myretuer og krat skal man uden om.
     Giftige svampe får lov at stå: plukker man en, mister man et hjerte. Stien går hurtigere og hurtigere,
     og nogle svampe gemmer sig under blade. Ingen game over: mister man alle hjerter, går man bare videre. */
  const SV = KG.SOE_SV = { L: 36000, d: 0, lane: 1, ly: 1, items: [], kurv: [], rigtige: 0, giftTap: 0, hjerter: 3, aktiv: false, snuble: 0, t0: 0, res: null };
  const LANE_Y = [700, 835, 975], LANE_K = [0.8, 0.93, 1.07], PX = 380, REACH = [-70, 330];
  const laneY = (l) => LANE_Y[0] + (LANE_Y[2] - LANE_Y[0]) * l / 2, laneK = (l) => LANE_K[0] + (LANE_K[2] - LANE_K[0]) * l / 2;
  const fart = () => 300 + 280 * Math.min(1, SV.d / SV.L);
  const stiLedig = () => SV.items.filter((q) => q.type === 'svamp' && q.state === 'vokser');
  function nyTur() {
    const sti = SIM.svampSti(KG.now(), Math.random, SV.L);
    SV.items = sti.items.map((q) => Object.assign(q, { state: 'vokser', blaest: 0 }));
    SV.d = 0; SV.lane = 1; SV.ly = 1; SV.kurv = []; SV.rigtige = 0; SV.giftTap = 0; SV.hjerter = KG.SOE.sti.hjerter; SV.aktiv = false; SV.snuble = 0; SV.res = null; SV.hint = 0; SV.fx = [];
  }
  function startTur() { SV.aktiv = true; SV.t0 = KG.time; KG.say(L.sti); }
  function slutTur() {
    if (!SV.aktiv) return; SV.aktiv = false;
    const r = SIM.svampSlut(KG.st, { kurv: SV.kurv.slice(), rigtige: SV.rigtige, giftigIKurv: SV.giftTap > 0 }, KG.now());
    SV.res = r; if (SV.kurv.length) KG.trigger('soe_svamp_kurv'); KG.save(); KG.open(LAG.svampSlut(r));
  }
  const fxTxt = (txt, x, y, col) => SV.fx.push({ txt, x, y, col: col || '#fff6e0', t0: KG.time });
  function skift(dir) {
    if (!SV.aktiv) return; const n = KG.clamp(SV.lane + dir, 0, 2); if (n === SV.lane) return;
    SV.lane = n; SND.rasl && Math.random() < 0.5 && SND.rasl();
  }
  /* svampen foran dig i dit spor, som kan nås */
  const iRaekke = () => stiLedig().filter((q) => q.lane === SV.lane && q.d - SV.d >= REACH[0] && q.d - SV.d <= REACH[1]).sort((a, b) => a.d - b.d)[0];
  function pluk() {
    if (!SV.aktiv) return false;
    const q = iRaekke(); if (!q) return false;
    const V = KG.SOE_SVAMPE[q.art], x = PX + q.d - SV.d, y = laneY(q.lane);
    if (q.skjult) { q.skjult = false; q.blaest = KG.time; SND.rasl(); return true; }
    if (V.spis) {
      if (SV.kurv.length >= SIM.kurvPlads(KG.st)) { KG.sfx.laast(); KG.say(L.kurvFuld); return true; }
      q.state = 'kurv'; SV.kurv.push(q.art); SV.rigtige++; KG.sfx.hoest(); fxTxt('+1', x, y - 200, '#c8f0a0');
      if (SV.kurv.length <= 2 || Math.random() < 0.3) KG.say(V.navn + '. ' + L.iKurv);
    } else {
      q.state = 'nej'; SV.giftTap++; SV.hjerter = Math.max(0, SV.hjerter - 1); KG.sfx.forkert(); fxTxt('Giftig!', x, y - 220, '#ffb0a0');
      KG.say(L.giftigKurv + ' ' + V.navn + '. ' + V.kende);
    }
    return true;
  }
  function tryk(x, y) {
    if (!SV.aktiv) return;
    if (pluk()) return;
    /* tryk på et andet spor: gå derover (ét spor ad gangen) */
    if (y != null) { const l = KG.clamp(Math.round((y - LANE_Y[0]) / ((LANE_Y[2] - LANE_Y[0]) / 2)), 0, 2); if (l !== SV.lane) skift(l > SV.lane ? 1 : -1); }
  }
  LAG.svampStart = () => {
    const Ls = {
      name: 'svamp_start',
      enter() { KG.say(L.sti + ' ' + KG.SOE_SVAMP_REGEL); KG.trigger('soe_svampejagt'); },
      draw(ctx, t) {
        const sl = KG.slideIn(Ls, t), pw = 1400, ph = 780, px = (KG.W - pw) / 2, py = 140 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Svampestien', 60, { fill: COL.ink, weight: 700 });
        /* fire billedinstruktioner */
        const cx = (i) => px + 200 + i * 333, iy = py + 270;
        pil(ctx, cx(0), iy - 40, -1, 40); pil(ctx, cx(0), iy + 50, 1, 40);
        KG.putFit(ctx, 'soe_svamp', { art: 'kantarel' }, cx(1), iy, 150, 150); ui.hand && ui.hand(ctx, cx(1) + 40, iy + 40, 1, t);
        KG.putFit(ctx, 'soe_svamp', { art: 'roedflue' }, cx(2), iy, 150, 150); ladStaa(ctx, cx(2) + 50, iy - 60, 30);
        forhindring(ctx, 'gren', cx(3), iy + 60, 0.75); ladStaa(ctx, cx(3) + 60, iy - 50, 30);
        ['Stryg', 'Pluk', 'Lad stå', 'Gå udenom'].forEach((txt, i) => ui.text(ctx, cx(i), iy + 130, txt, 36, { fill: i === 2 || i === 3 ? '#c83a2a' : COL.green, weight: 700 }));
        KG.lines(ctx, KG.W / 2, py + 520, KG.SOE_SVAMP_REGEL, 32, pw - 180, { fill: COL.ink, weight: 600 });
        KG.sayBtn(ctx, px + pw - 90, py + 76, 44, L.sti + ' ' + KG.SOE_SVAMP_REGEL, 'svamp_laes');
        KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 140, 440, 104, 'Start', () => { KG.close(Ls); startTur(); }, 'svamp_start', { gold: true, size: 48, art: { name: 'icon', params: { kind: 'play' } } });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Enter' || k === ' ') { KG.close(Ls); startTur(); } }
    };
    return Ls;
  };
  LAG.svampSlut = (r) => {
    const stjerner = SV.hjerter;
    const Le = {
      name: 'svamp_slut',
      enter() { const n = r.ud[0].n; KG.say(L.svampSlut + ' ' + (n ? 'Du fandt ' + (n === 1 ? 'en spiselig svamp.' : n + ' spiselige svampe.') : '') + (SV.giftTap ? ' Du plukkede en giftig svamp. Den lagde vi tilbage.' : '') + ' ' + KG.SOE_SVAMP_REGEL); },
      draw(ctx, t) {
        const sl = KG.slideIn(Le, t), pw = 1300, ph = 740, px = (KG.W - pw) / 2, py = 160 + (1 - sl) * 60;
        KG.dim(ctx, 0.45 * sl); ctx.globalAlpha = sl;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, 'Turen er slut', 60, { fill: COL.ink, weight: 700 });
        for (let i = 0; i < 3; i++) stjerne(ctx, KG.W / 2 - 130 + i * 130, py + 170, 50, i < stjerner);
        kurvIkon(ctx, KG.W / 2 - 330, py + 300, 60);
        SV.kurv.slice(0, 12).forEach((a, i) => KG.putFit(ctx, 'soe_svamp', { art: a }, KG.W / 2 - 200 + (i % 6) * 90, py + 270 + Math.floor(i / 6) * 90, 86, 86));
        ui.text(ctx, KG.W / 2, py + 440, '+' + r.ud[0].n + ' svampe til laden' + (r.blade ? ', +' + r.blade + ' kløverblad' : ''), 40, { fill: COL.green, weight: 700 });
        /* V3.16: hvad svampene giver hos fiskehandleren */
        if (SOE.prisStk) SOE.prisStk(ctx, KG.W / 2, py + 500, 'svampe', 36, { n: r.ud[0].n });
        KG.lines(ctx, KG.W / 2, py + 566, KG.SOE_SVAMP_REGEL, 28, pw - 180, { fill: COL.ink, weight: 600 });
        KG.pillBtn(ctx, px + 120, py + ph - 130, 460, 100, 'En tur mere', () => { KG.close(Le); nyTur(); KG.open(LAG.svampStart()); }, 'svamp_igen', { gold: true, size: 42, art: { name: 'icon', params: { kind: 'play' } } });
        KG.pillBtn(ctx, px + pw - 580, py + ph - 130, 460, 100, 'Til søen', () => { KG.close(Le); KG.go('soe'); }, 'svamp_hjem', { gold: false, size: 42, art: { name: 'icon', params: { kind: 'back' } } });
        ctx.globalAlpha = 1;
      }
    };
    return Le;
  };
  /* ---------- tegninger i kode ---------- */
  function pil(ctx, x, y, dir, r) { ctx.save(); ctx.fillStyle = '#f6c445'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(x, y + dir * r); ctx.lineTo(x - r * 0.8, y); ctx.lineTo(x - r * 0.3, y); ctx.lineTo(x - r * 0.3, y - dir * r * 0.8); ctx.lineTo(x + r * 0.3, y - dir * r * 0.8); ctx.lineTo(x + r * 0.3, y); ctx.lineTo(x + r * 0.8, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function hjerte(ctx, x, y, r, fuld) { if (fuld && KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har('ikon_hjerte') && KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, 'ikon_hjerte', x, y - r * 0.05, r * 2.3)) return; ctx.save(); ctx.translate(x, y); ctx.fillStyle = fuld ? '#e0443a' : 'rgba(255,255,255,.35)'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.3, 0, -r * 0.7, -r * 1, 0, -r * 0.35); ctx.bezierCurveTo(r * 0.7, -r * 1, r * 1.3, 0, 0, r * 0.9); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function stjerne(ctx, x, y, r, fuld) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = fuld ? '#ffd34d' : 'rgba(120,100,70,.25)'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = r * 0.1; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  SOE.ikoner.hjerte = hjerte; SOE.ikoner.stjerne = stjerne; SOE.ikoner.pil = pil;
  /* V3.12: billeder fra Gemini på svampestien (sti_*, bg_svampesti). Den synlige del (bb) passes ind i w x h med bunden midt på (x, y) */
  const harB = (fil) => KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI && KG.UI.bild ? KG.UI.bild(fil) : null;
  function fod(ctx, fil, x, y, w, h) {
    const im = harB(fil); if (!im) return false;
    const e = KG.GRAFIK.filer[fil], q = im.naturalWidth / e.w, bb = e.bb, bw = bb[2] - bb[0], bh = bb[3] - bb[1], s = Math.min(w / bw, h / bh);
    ctx.drawImage(im, bb[0] * q, bb[1] * q, bw * q, bh * q, x - bw * s / 2, y - bh * s, bw * s, bh * s); return true;
  }
  const STI_FIL = { gren: 'sti_gren', sten: 'sti_sten', myretue: 'sti_myretue', krat: 'sti_krat' };
  function forhindring(ctx, art, x, y, k) {
    if (harB(STI_FIL[art] || 'sti_krat')) { ctx.save(); ctx.fillStyle = 'rgba(40,30,15,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 4 * k, 110 * k, 18 * k, 0, 0, 7); ctx.fill(); fod(ctx, STI_FIL[art] || 'sti_krat', x, y + 8 * k, 240 * k, 150 * k); ctx.restore(); return; }
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(40,30,15,.3)'; ctx.beginPath(); ctx.ellipse(0, 4, 110, 18, 0, 0, 7); ctx.fill();
    if (art === 'gren') {
      ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.roundRect(-110, -38, 220, 40, 20); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = '#5a3a22'; [[-60, -36, -80, -86], [10, -38, 30, -96], [60, -36, 96, -70]].forEach((g) => { ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(g[2], g[3]); ctx.stroke(); });
      ctx.fillStyle = '#e8c890'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(110, -18, 12, 20, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6a9a3e'; [[-80, -92], [30, -102], [96, -74]].forEach((q) => { ctx.beginPath(); ctx.ellipse(q[0], q[1], 16, 9, 0.5, 0, 7); ctx.fill(); ctx.stroke(); });
    } else if (art === 'sten') {
      ctx.fillStyle = '#9a9890'; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-100, -70, -30, -86); ctx.quadraticCurveTo(50, -100, 86, -40); ctx.quadraticCurveTo(100, 0, 80, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-30, -60, 30, 12, -0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#6a9a3e'; ctx.beginPath(); ctx.ellipse(40, -70, 26, 10, 0.2, 0, 7); ctx.fill();
    } else if (art === 'myretue') {
      ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.moveTo(-100, 2); ctx.quadraticCurveTo(-60, -110, 0, -120); ctx.quadraticCurveTo(60, -110, 100, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const a = (i * 37) % 180 - 90, b = -10 - ((i * 53) % 100); ctx.beginPath(); ctx.moveTo(a * 0.9, b); ctx.lineTo(a * 0.9 + 8, b - 4); ctx.stroke(); }
      ctx.fillStyle = '#2a1a10'; for (let i = 0; i < 6; i++) { const q = (KG.time * 40 + i * 30) % 200 - 100; ctx.beginPath(); ctx.arc(q, -8 - Math.abs(q) * 0.2, 4, 0, 7); ctx.fill(); }
    } else {
      ctx.fillStyle = '#3f6e30'; [[-60, -50, 60], [10, -70, 70], [70, -44, 56]].forEach((q) => { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, 7); ctx.fill(); ctx.stroke(); });
      ctx.strokeStyle = '#6a3a2a'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-90 + i * 30, -20); ctx.lineTo(-80 + i * 30, -100 + (i % 2) * 30); ctx.stroke(); }
      ctx.fillStyle = '#2a1a2a'; [[-50, -70], [20, -96], [60, -60], [-10, -40], [86, -80]].forEach((q) => { ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.fill(); });
    }
    ctx.restore();
  }
  function bladbunke(ctx, x, y, k, t) {
    if (fod(ctx, 'sti_bladbunke', x, y + 14 * k, 190 * k, 110 * k)) return;
    const r = KG.rng(Math.round(x * 7 + y)), cols = ['#c86a2a', '#e0a040', '#a8502a', '#d8b050', '#8a6a2a'];
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r() * 70 * k; ctx.save(); ctx.translate(x + Math.cos(a) * d, y - 20 * k + Math.sin(a) * d * 0.45); ctx.rotate(r() * 6.28); ctx.fillStyle = cols[i % 5]; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 22 * k, 11 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20 * k, 0); ctx.lineTo(20 * k, 0); ctx.stroke(); ctx.restore(); }
  }
  function stub(ctx, x, y, k) { if (fod(ctx, 'sti_stub', x, y + 6 * k, 150 * k, 96 * k)) return; ctx.save(); ctx.fillStyle = '#7a5a3a'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x - 60 * k, y - 90 * k, 120 * k, 92 * k, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.ellipse(x, y - 90 * k, 60 * k, 18 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - 90 * k, 30 * k, 8 * k, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  /* skoven: lag, der glider forbi med forskellig fart */
  function skov(ctx, t) {
    const LW = KG.LW, H = KG.H, d = SV.d;
    /* V3.12: Geminis skovsti. Hvert andet stykke spejles, så samlingerne passer */
    const bg = harB('bg_svampesti') || harB('bg_svampeskov');
    if (bg) {
      const bw = bg.naturalWidth * H / bg.naturalHeight, off = d % (bw * 2);
      for (let x = -off, i = 0; x < LW; x += bw, i++) { if (x + bw < 0) continue; if (i % 2) { ctx.save(); ctx.translate(x + bw, 0); ctx.scale(-1, 1); ctx.drawImage(bg, 0, 0, bw + 1, H); ctx.restore(); } else ctx.drawImage(bg, x, 0, bw + 1, H); }
      ctx.fillStyle = 'rgba(230,200,140,.22)'; for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.ellipse(LW / 2, laneY(l) + 6, LW * 0.7, 26 * laneK(l), 0, 0, 7); ctx.fill(); }
      return;
    }
    let g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#9cc8d8'); g.addColorStop(1, '#d8e8c0'); ctx.fillStyle = g; ctx.fillRect(0, 0, LW, 620);
    /* fjerne træer */
    ctx.fillStyle = '#6a8a58'; for (let i = -1; i < LW / 160 + 2; i++) { const x = i * 160 - (d * 0.15) % 160; ctx.beginPath(); ctx.ellipse(x, 300 + (i * 37 % 3) * 20, 110, 230, 0, 0, 7); ctx.fill(); }
    /* mellemste stammer */
    for (let i = -1; i < LW / 300 + 2; i++) {
      const k = Math.floor(d * 0.45 / 300) + i, x = i * 300 - (d * 0.45) % 300, r = KG.rng(k * 13 + 5), w = 50 + r() * 40, birk = r() < 0.35;
      ctx.fillStyle = birk ? '#efece2' : '#6a5038'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.rect(x - w / 2, 0, w, 640); ctx.fill(); ctx.stroke();
      if (birk) { ctx.fillStyle = '#2a2420'; for (let j = 0; j < 6; j++) ctx.fillRect(x - w / 2 + 4, 60 + j * 95 + r() * 30, w * 0.5, 6); }
      ctx.fillStyle = r() < 0.5 ? '#4a7a3a' : '#5e8a40'; ctx.beginPath(); ctx.ellipse(x, 40, 170, 120, 0, 0, 7); ctx.fill();
    }
    /* skovbunden med tre spor */
    g = ctx.createLinearGradient(0, 600, 0, H); g.addColorStop(0, '#6a7a3a'); g.addColorStop(0.25, '#8a6a42'); g.addColorStop(1, '#6a4a2a'); ctx.fillStyle = g; ctx.fillRect(0, 610, LW, H - 610);
    ctx.fillStyle = 'rgba(200,160,100,.35)'; for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.ellipse(LW / 2, laneY(l) + 6, LW * 0.7, 26 * laneK(l), 0, 0, 7); ctx.fill(); }
    /* blade og mos på jorden */
    for (let i = -1; i < LW / 90 + 2; i++) { const k = Math.floor(d / 90) + i, x = i * 90 - d % 90, r = KG.rng(k * 31 + 7), y = 640 + r() * 420;
      if (r() < 0.5) { ctx.fillStyle = ['#c86a2a', '#e0a040', '#a8502a'][Math.floor(r() * 3)]; ctx.beginPath(); ctx.ellipse(x, y, 13, 6, r() * 6, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(90,140,60,.7)'; ctx.beginPath(); ctx.ellipse(x, y, 30 + r() * 30, 9, 0, 0, 7); ctx.fill(); } }
  }
  function figurTegn(ctx, t) {
    const y = laneY(SV.ly), k = laneK(SV.ly), bob = SV.aktiv ? Math.abs(Math.sin(t * 9)) * 10 : 0, sn = SV.snuble > 0;
    ctx.save(); ctx.fillStyle = 'rgba(30,20,10,.3)'; ctx.beginPath(); ctx.ellipse(PX, y + 4, 70 * k, 16 * k, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); if (sn) { ctx.translate(PX, y); ctx.rotate(Math.sin(t * 30) * 0.12); ctx.translate(-PX, -y); }
    const look = KG.farmer({ flip: false });
    if (!KG.putH(ctx, 'farmer', look, PX, y - bob, 300 * k)) { ctx.fillStyle = '#c84a3a'; ctx.fillRect(PX - 30, y - 260 * k, 60, 260 * k); }
    kurvIkon(ctx, PX + 70 * k, y - 110 * k - bob, 34 * k);
    ctx.restore();
  }
  function itemTegn(ctx, q, t) {
    const x = PX + q.d - SV.d, y = laneY(q.lane), k = laneK(q.lane);
    if (x < -260 || x > KG.LW + 260) return;
    if (q.type === 'hind') { forhindring(ctx, q.art, x, y, k * (q.ramt ? 0.95 : 1)); return; }
    if (q.state === 'kurv') return;
    if (KG.SOE_SVAMPE[q.art].paa === 'stamme') stub(ctx, x, y, k);
    const fy = KG.SOE_SVAMPE[q.art].paa === 'stamme' ? y - 84 * k : y;
    const ny = q.lane === SV.lane && q.state === 'vokser' && q.d - SV.d >= REACH[0] && q.d - SV.d <= REACH[1];
    if (ny) { ctx.save(); ctx.strokeStyle = 'rgba(255,240,160,' + (0.6 + Math.sin(t * 8) * 0.3) + ')'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, fy + 4, 90 * k, 26 * k, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    if (q.skjult) { bladbunke(ctx, x, fy, 1.15 * k, t); return; }
    KG.put(ctx, 'soe_svamp', { art: q.art }, x, fy, 1.3 * k, q.state === 'nej' ? { alpha: 0.5 } : undefined);
    if (q.state === 'nej') ladStaa(ctx, x, fy - 190 * k, 30);
    if (q.state === 'forbi_rigtig') { ctx.save(); ctx.strokeStyle = '#3f9a45'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 20, fy - 200 * k); ctx.lineTo(x - 4, fy - 184 * k); ctx.lineTo(x + 24, fy - 218 * k); ctx.stroke(); ctx.restore(); }
    if (q.blaest && KG.time - q.blaest < 0.6) { const a = (KG.time - q.blaest) / 0.6; ctx.save(); ctx.globalAlpha = 1 - a; bladbunke(ctx, x + a * 160, fy - a * 120, 1.1 * k - a * 0.5, t); ctx.restore(); }
  }
  KG.screen('soe_svamp', {
    wide: true,
    enter() { SIM.soeSikr(KG.st, KG.now()); KG.countersReset(); FX.clear(); nyTur(); KG.open(LAG.svampStart()); },
    leave() { KG.save(); },
    update(dt) {
      FX.update(dt);
      SV.ly += (SV.lane - SV.ly) * Math.min(1, dt * 12);
      if (!SV.aktiv || KG.top()) return;
      SV.snuble = Math.max(0, SV.snuble - dt);
      SV.d += fart() * dt * (SV.snuble > 0 ? 0.35 : 1);
      const lane = Math.round(SV.ly);
      for (const q of SV.items) {
        const rel = q.d - SV.d;
        if (q.type === 'hind') {
          if (!q.ramt && Math.abs(rel) < 55 && lane === q.lane) {
            q.ramt = true; SV.hjerter = Math.max(0, SV.hjerter - 1); SV.snuble = 0.7; KG.sfx.forkert(); SND.knaek && SND.knaek();
            if (SV.kurv.length) { SV.kurv.pop(); fxTxt('-1', PX, laneY(lane) - 260, '#ffb0a0'); KG.say(L.stiTabt); } else if (!KG.st.soe.set.hind) { KG.st.soe.set.hind = 1; KG.say(L.stiForhindring); }
          }
          continue;
        }
        if (q.state === 'vokser' && rel < REACH[0]) {
          const V = KG.SOE_SVAMPE[q.art];
          if (!V.spis && q.lane === lane && !q.skjult) { q.state = 'forbi_rigtig'; SV.rigtige++; if (SV.rigtige < 3 || Math.random() < 0.25) KG.say(L.ladStaa); }
          else q.state = 'forbi';
        }
        if (q.state === 'vokser' && q.skjult && q.lane === SV.lane && rel > 0 && rel < REACH[1] && !KG.st.soe.set.stiBlade) { KG.st.soe.set.stiBlade = 1; KG.say(L.stiBlade); }
      }
      if (SV.d >= SV.L) slutTur();
      if (KG.st._nye && KG.st._nye.length && !KG.top() && !KG.fading) KG.open(LAG.niveau(KG.st._nye.shift()));
    },
    draw(ctx, t) {
      const LW = KG.LW;
      skov(ctx, t);
      /* bagfra og frem: spor 0, 1, 2. Figuren tegnes i sit spor */
      const lane = Math.round(SV.ly);
      for (let l = 0; l < 3; l++) {
        SV.items.filter((q) => q.lane === l).forEach((q) => itemTegn(ctx, q, t));
        if (l === lane) figurTegn(ctx, t);
      }
      /* hjælp: vis vejen til den næste svamp, de første par gange */
      if (SV.aktiv && SV.rigtige < 3) {
        const nxt = stiLedig().filter((q) => !q.skjult && KG.SOE_SVAMPE[q.art].spis && q.d - SV.d > 80 && q.d - SV.d < 900).sort((a, b) => a.d - b.d)[0];
        if (nxt && nxt.lane !== SV.lane) pil(ctx, PX + 170, laneY(SV.lane) - 150, nxt.lane < SV.lane ? -1 : 1, 34 + Math.sin(t * 8) * 4);
        const q = iRaekke(); if (q && ui.hand) ui.hand(ctx, PX + q.d - SV.d + 40, laneY(q.lane) - 40, 1, t);
      }
      /* forgrund: bregner */
      ctx.save(); ctx.strokeStyle = '#3e6a2e'; ctx.lineWidth = 7; for (let i = -1; i < LW / 260 + 2; i++) { const x = i * 260 - (SV.d * 1.3) % 260; for (let j = -3; j <= 3; j++) { ctx.beginPath(); ctx.moveTo(x, KG.H + 10); ctx.quadraticCurveTo(x + j * 22, KG.H - 60, x + j * 46, KG.H - 50 - Math.abs(j) * 8); ctx.stroke(); } } ctx.restore();
      /* top: hvor langt på stien, hjerter og kurven */
      const f = Math.min(1, SV.d / SV.L);
      SOE.bar(ctx, LW / 2 - 330, 40, 660, 30, f, '#7cc04a'); kurvIkon(ctx, LW / 2 - 370, 54, 24); KG.putFit(ctx, 'icon', { kind: 'home' }, LW / 2 + 372, 55, 50, 50);
      for (let i = 0; i < 3; i++) hjerte(ctx, 560 + i * 70, 64, 28, i < SV.hjerter);
      const plads = SIM.kurvPlads(KG.st);
      ui.pill(ctx, 380, 950, 300, 100, { gold: false }); kurvIkon(ctx, 450, 995, 36); ui.text(ctx, 560, 1000, SV.kurv.length + '/' + plads, 44, { fill: COL.ink, weight: 700 });
      KG.Z(380, 950, 300, 100, () => KG.say('Kurven. Der er plads til ' + plads + ' svampe.'), 'kurv');
      KG.pillBtn(ctx, 30, 950, 320, 100, 'Til søen', () => { if (SV.aktiv) slutTur(); else KG.go('soe'); }, 'til_soeen', { gold: true, size: 38, art: { name: 'icon', params: { kind: 'back' } } });
      KG.sayBtn(ctx, LW - 230, 84, 50, L.sti + ' ' + KG.SOE_SVAMP_REGEL, 'hjaelp');
      KG.btn(ctx, LW - 88, 84, 50, 'gear', () => KG.open(LAG.indstil()), 'indstillinger');
      SV.fx = SV.fx.filter((m) => KG.time - m.t0 < 1.2); SV.fx.forEach((m) => { const a = KG.time - m.t0; ui.text(ctx, m.x, m.y - a * 80, m.txt, 64, { fill: m.col, stroke: '#3a2414', sw: 10, weight: 800 }); });
      KG.counters(ctx, 0.016);
      FX.draw(ctx);
    },
    press(x, y) { if (KG.top() || zoneHit(x, y)) return false; SV.p0 = [x, y]; return true; },
    toolMove() {},
    toolEnd(x, y) {
      const p = SV.p0; SV.p0 = null; if (!p) return;
      const dx = x - p[0], dy = y - p[1];
      if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 0.8) skift(dy < 0 ? -1 : 1); else tryk(x, y);
    },
    tapFree() {},
    key(k) {
      if (k === 'Escape') { if (SV.aktiv) slutTur(); else KG.go('soe'); }
      else if (k === 'ArrowUp') skift(-1); else if (k === 'ArrowDown') skift(1);
      else if (k === ' ' || k === 'Enter') tryk(null, null);
      else return false;
    }
  });
  SV.test = { nyTur, startTur, slutTur, skift, pluk, tryk };
})();
