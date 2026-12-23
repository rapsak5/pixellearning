/* ============================================================
   KLØVERGÅRDEN · screens/soe.js  (V3.07, Kaspers ønske 19/12 2026)
   Søen som sit eget lærred: en stor sø i midten med søskov, siv, pil,
   bådhus, brændeskur, røgeri, fiskekøkken, fiskehandel og badebro.
   Træk med én finger, knib med to, lupknapper som på gården.
   Huset nederst til venstre (Til gården) går tilbage.

   Her ligger også:
     KG.SOE_UI.skilt   skiltet "Tag til søen" ved søen på Gården (kaldes fra gaard.js)
     LAG.soeIndgang    vinduet "Tag ned til søen", hvor Søen låses op
     LAG.soeByg        byg eller renovér et af Søens huse (viser også tagrør, pil og stammer i prisen)
     LAG.soeBaad       båden: net og ruser
     LAG.soeHandel     fiskehandleren (som gårdbutikken)
     LAG.soeBod        brændeboden ved siden af fiskeboden (V3.15)
     LAG.soeFangst     det, der var i nettet eller rusen
   Minispillene ligger i screens/soe_spil.js.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG; if (!KG || !KG.SOE || !KG.LAG) return;
  const ui = KG.ui, COL = KG.COL, SIM = KG.SIM, FX = KG.FX, S = KG.SOE, L = KG.SOE_LINES, LAG = KG.LAG;
  const SOE = KG.SOE_UI = {};

  /* ---------- lyd i kode (plask, nap, hjul, økse, rasl) ---------- */
  let AC = null;
  const ac = () => { if (AC) return AC; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } return AC; };
  const tone = (f, dur, type, v, slide, delay) => {
    if ((KG.st && KG.st.mute) || KG.manual) return; const A = ac(); if (!A) return;
    try { if (A.state === 'suspended') A.resume(); const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + (delay || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v || 0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + dur + 0.03); } catch (e) { /* lyd er pynt */ }
  };
  const stoej = (dur, freq, v, delay, q) => {
    if ((KG.st && KG.st.mute) || KG.manual) return; const A = ac(); if (!A) return;
    try { const n = Math.floor(A.sampleRate * dur), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
      const src = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime + (delay || 0);
      src.buffer = buf; fl.type = 'bandpass'; fl.frequency.value = freq; fl.Q.value = q || 0.9; g.gain.value = v || 0.1;
      src.connect(fl); fl.connect(g); g.connect(A.destination); src.start(t); } catch (e) { /* lyd er pynt */ }
  };
  const SND = KG.SOE_SND = {
    plask() { stoej(0.35, 700, 0.14); tone(180, 0.2, 'sine', 0.04, -80, 0.02); },
    stort() { stoej(0.6, 500, 0.2); stoej(0.4, 1400, 0.08, 0.05); },
    nap() { tone(520, 0.05, 'sine', 0.04, -100); },
    bid() { stoej(0.25, 900, 0.16); tone(880, 0.12, 'triangle', 0.06); tone(1320, 0.14, 'triangle', 0.05, 0, 0.08); },
    hjul() { tone(1500 + Math.random() * 300, 0.025, 'square', 0.012); },
    knaek() { stoej(0.12, 3000, 0.2, 0, 3); tone(300, 0.2, 'sawtooth', 0.03, -200); },
    oekse() { stoej(0.08, 1800, 0.22, 0, 2); tone(140, 0.12, 'triangle', 0.05, -40); },
    vaelt() { stoej(0.7, 300, 0.18); },
    sav(god) { stoej(0.13, god ? 1500 : 1100, 0.12, 0, 1.5); },
    rasl() { stoej(0.3, 2600, 0.09, 0, 0.7); },
    fanget() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, 0, i * 0.08)); },
    fugl() { tone(1800, 0.08, 'sine', 0.04, 400); tone(2200, 0.1, 'sine', 0.04, -300, 0.1); }
  };

  /* ---------- fælles små ting ---------- */
  const bar = (ctx, x, y, w, h, f, col) => {
    if (!col && KG.UI.bjaelke && KG.UI.bjaelke(ctx, x - 4, y - 4, w + 8, h + 8, f)) return;
    ctx.save(); ctx.fillStyle = 'rgba(90,52,24,.18)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = col || '#7cc04a'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, f))), h, h / 2); ctx.fill(); ctx.restore();
  };
  SOE.bar = bar;
  /* V3.14: noget, der gror eller er på vej: varens billede i en lille rund brik med en ring om, så man kan se, hvad der kommer */
  const paaVej = (ctx, x, y, a, f) => {
    ctx.save(); ctx.fillStyle = 'rgba(255,250,235,.8)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.globalAlpha *= 0.5; KG.putFit(ctx, a.name, a.params || {}, x, y, 40, 40); ctx.restore();
    ring(ctx, x, y, 33, f);
  };
  const ring = (ctx, x, y, r, f, col) => {
    ctx.save(); ctx.lineWidth = Math.max(4, r * 0.22); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = col || '#7cc04a'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, Math.min(1, f))); ctx.stroke(); ctx.restore();
  };
  SOE.ring = ring;
  /* en boble med et billede over noget, man kan trykke på */
  /* saml (V3.14): en lille hånd på boblen betyder, at man kan samle noget her */
  const boble = (ctx, x, y, a, fn, name, gold, saml) => {
    if (saml) y += Math.sin(KG.time * 3 + x * 0.01) * 6;
    ctx.save(); ctx.fillStyle = gold === false ? 'rgba(255,255,255,.92)' : '#fff3c4'; ctx.strokeStyle = gold === false ? '#8a6a48' : '#e0a020'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 44, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 12, y + 40); ctx.lineTo(x, y + 60); ctx.lineTo(x + 12, y + 40); ctx.fill(); ctx.restore();
    if (a) KG.putFit(ctx, a.name, a.params || {}, x, y, 62, 62);
    if (saml) { ctx.save(); ctx.fillStyle = '#5cb83c'; ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + 38, y + 30, 26, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); if (!(KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, 'ui_haand', x + 39, y + 31, 46))) KG.putFit(ctx, 'icon', { kind: 'hand' }, x + 36, y + 28, 32, 32); }
    if (fn) KG.ZC(x, y, 56, fn, name);
  };
  SOE.boble = boble;
  const durTxt = (s) => (s >= 3600 ? (s % 3600 ? (s / 3600).toFixed(1).replace('.', ',') : s / 3600) + ' t' : Math.max(1, Math.round(s / 60)) + ' min');
  const sigTid = (s) => (KG.sigTid ? KG.sigTid(s) : durTxt(s));
  SOE.durTxt = durTxt;
  /* en pris med Søens varer fra laden (tagrør, pil, stammer). Mønter, kløverblade og materialer tegnes af KG.price */
  const prisMedLager = (ctx, x, y, pris, size) => {
    const base = Object.assign({}, pris); delete base.lager;
    let w = 0; if (base.moenter || base.blade || base.mat) w = KG.price(ctx, x, y, base, size, { anchor: 'left' }) + size * 0.7;
    for (const k in (pris.lager || {})) {
      const har = SIM.har(KG.st, k), ok = har >= pris.lager[k];
      KG.putFit(ctx, 'item', { kind: k }, x + w + size * 0.5, y, size * 1.1, size * 1.1);
      const tx = Math.min(har, 999) + '/' + pris.lager[k]; ui.text(ctx, x + w + size * 1.15, y + 2, tx, size, { fill: ok ? COL.ink : COL.red, anchor: 'left', weight: 600 });
      w += size * 1.15 + ui.measure(ctx, tx, size, 600) + size * 0.7;
    }
    return w;
  };
  SOE.prisMedLager = prisMedLager;
  /* V3.16 (Kaspers ønske 23/12): hvad kunderne betaler for en vare ved Søen, tydeligt: mønten, tallet og "pr. stk."
     o.anchor 'left' eller midt. o.n giver også "i alt" for n stk. Returnerer bredden */
  const prisStk = (ctx, x, y, vare, size, o) => KG.prisStk(ctx, x, y, SIM.handelPris(vare, KG.st), size, o);
  SOE.prisStk = prisStk;
  const nyt = (r) => { if (r && r.nyt) KG.say(''); };
  const sale = (ud, x, y) => {
    (ud || []).forEach((u, i) => { if (!u.n) return; FX.fly(u.vare, x, y - i * 30, Math.min(4, u.n), 0, [KG.LW - 550, 978]); FX.text(x, y - 50 - i * 56, '+' + u.n, { icon: u.vare, size: 44 }); });
  };
  SOE.sale = sale;
  const blad = (n, x, y) => { if (n > 0) { FX.fly('kloeverblad', x, y, n, n); KG.sfx.blad(); } };
  SOE.blad = blad;

  /* ---------- skiltet "Tag til søen" på Gården ---------- */
  /* V3.10 (Kaspers ønske 20/12): et træskilt ved søen på Gården i stedet for Claudes tegnede billede.
     Skiltet er Geminis natur_skilt med teksten skrevet på. Har spillet et eget billede (ui_skilt_soeen), bruges det.
     x, y: skiltets fod på skærmen. K: skala */
  SOE.skilt = (ctx, t, x, y, K) => {
    const st = KG.st, aaben = SIM.soeAaben(st), kan = SIM.soeKanAabne(st), k = Math.max(0.5, Math.min(1.4, K || 1));
    const H = 300 * k, fn = () => { KG.sfx.tap(); if (aaben) KG.go('soe'); else KG.open(LAG.soeIndgang()); };
    const pulse = !aaben && kan ? 1 + Math.sin(t * 4) * 0.03 : 1;
    const bildAt = (fil, cx, cy, box) => !!(KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, fil, cx, cy, box));
    const eget = KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har('ui_skilt_soeen');
    ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse); ctx.translate(-x, -y);
    let tegnet = false, bx = x, by = y - H * 0.72, bw = H * 0.6;
    if (eget && bildAt('ui_skilt_soeen', x, y - H / 2, H)) {
      /* V3.12: Geminis skilt. Teksten står på det øverste bræt i to linjer, og mærket sidder over brættets hjørne */
      tegnet = true; by = y - H * 0.8;
      ui.text(ctx, x, y - H * 0.875, 'Tag til', 28 * k, { fill: '#4a2a12', stroke: '#f6e2b8', sw: 5 * k, weight: 700 });
      ui.text(ctx, x, y - H * 0.775, 'søen', 36 * k, { fill: '#1f5f8a', stroke: '#f6e2b8', sw: 6 * k, weight: 700 });
    }
    if (!tegnet && bildAt('natur_skilt', x, y - H / 2, H)) {
      tegnet = true;
      /* brættet sidder i den øverste tredjedel af Geminis skilt */
      ui.text(ctx, bx, by - H * 0.07, 'Tag til', 34 * k, { fill: '#4a2a12', stroke: '#f6e2b8', sw: 5 * k, weight: 700 });
      ui.text(ctx, bx, by + H * 0.08, 'søen', 44 * k, { fill: '#1f5f8a', stroke: '#f6e2b8', sw: 6 * k, weight: 700 });
    }
    if (!tegnet) ui.sign(ctx, x, y - H * 0.6, 'Tag til søen', 34 * k);
    ctx.restore();
    if (!aaben && !kan) ui.lock(ctx, x + bw * 0.42, by - H * 0.16, 28 * k);
    else { const klar = aaben ? SIM.soeKlar(st, KG.now()) : 0;
      if (klar) ui.badge(ctx, x + bw * 0.48, by - H * 0.16, klar, 22 * k);
      if (!aaben) ui.badge(ctx, x + bw * 0.48, by - H * 0.16, '!', 22 * k); }
    KG.Z(x - bw * 0.55, y - H, bw * 1.1, H, fn, 'soe_skilt');
    KG.mark && KG.mark('soe_skilt', x, by);
  };

  /* en lille rund knap med søen ved siden af gårdens lille kort. Vises, når Søen er åben eller kan låses op */
  SOE.genvej = (ctx, t, x, y) => {
    const st = KG.st, aaben = SIM.soeAaben(st); if (!aaben && !SIM.soeKanAabne(st)) return;
    KG.btn(ctx, x, y, 44, 'blank', () => { if (aaben) KG.go('soe'); else KG.open(LAG.soeIndgang()); }, 'soe_genvej', { gold: !aaben });
    /* V3.10: Geminis sø fra Gården i knappen. Claudes lille tegning er kun reserve */
    if (KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, 'soe', x, y + 2, 66)) { const klar = aaben ? SIM.soeKlar(st, KG.now()) : 0; if (klar) ui.badge(ctx, x + 32, y - 32, klar, 20); return; }
    ctx.save(); ctx.fillStyle = '#4c98c0'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#6a8a3a'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 26 + i * 5, y + 6); ctx.lineTo(x - 22 + i * 5, y - 18); ctx.stroke(); } ctx.restore();
    const klar = aaben ? SIM.soeKlar(st, KG.now()) : 0; if (klar) ui.badge(ctx, x + 32, y - 32, klar, 20);
  };

  /* ---------- vinduet "Tag ned til søen" ---------- */
  LAG.soeIndgang = () => {
    const Lg = {
      name: 'soe_indgang',
      enter() { KG.say(SIM.soeKanAabne(KG.st) || SIM.soeAaben(KG.st) ? L.indgang : L.indgang + ' ' + L.indgangLaast); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(Lg, t), pw = 1180, ph = 700, px = (KG.W - pw) / 2, py = 190 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(Lg)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(Lg), 'luk');
        ui.text(ctx, KG.W / 2, py + 84, 'Tag ned til søen', 62, { fill: COL.ink, weight: 700 });
        /* et lille billede: søen med fisk, svamp og træ */
        const cx = px + 230, cy = py + 330;
        ctx.save(); ctx.fillStyle = '#9fd08a'; ctx.beginPath(); ctx.roundRect(cx - 170, cy - 150, 340, 300, 30); ctx.fill();
        const wg = ctx.createLinearGradient(0, cy - 60, 0, cy + 100); wg.addColorStop(0, '#6ab8d8'); wg.addColorStop(1, '#3a88b0'); ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(cx, cy + 30, 150, 80, 0, 0, 7); ctx.fill(); ctx.restore();
        KG.putFit(ctx, 'soe_trae', { art: 'birk' }, cx - 110, cy - 70, 110, 150);
        KG.putFit(ctx, 'soe_fisk', { art: 'gedde' }, cx + 20, cy + 40, 170, 90);
        KG.putFit(ctx, 'soe_svamp', { art: 'kantarel' }, cx + 110, cy - 70, 80, 90);
        KG.lines(ctx, px + 470, py + 220, L.indgang.replace('Tag ned til søen. ', ''), 40, pw - 520, { fill: COL.ink, anchor: 'left', weight: 500 });
        if (SIM.soeAaben(st)) {
          KG.pillBtn(ctx, KG.W / 2 - 230, py + ph - 160, 460, 110, 'Tag derned', () => { KG.close(Lg); KG.go('soe'); }, 'soe_tag_derned', { gold: true, size: 50, art: { name: 'icon', params: { kind: 'next' } } });
        } else if (st.niveau < S.niveau) {
          ui.pill(ctx, px + 470, py + 420, 420, 100, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, px + 540, py + 470, 70, 70);
          ui.text(ctx, px + 700, py + 472, 'Niveau ' + S.niveau, 46, { fill: COL.ink, weight: 700 });
          KG.price(ctx, px + 470, py + 580, S.pris, 46, { anchor: 'left', plain: true });
          /* kun i forhåndsvisningen (testudgaven som artefakt): spring frem til niveau 12 med lidt at bygge for, så Søen kan prøves med det samme */
          if (KG.FORHAANDSVISNING) KG.pillBtn(ctx, px + 760, py + 540, 380, 90, 'Prøv Søen nu', () => {
            st.niveau = Math.max(st.niveau, 12); st.xp = Math.max(st.xp, SIM.xpFor(st.niveau)); st.moenter += 15000; st.blade += 20;
            ['halm', 'kvas', 'sten', 'trae'].forEach((k) => { st.mat[k] = (st.mat[k] || 0) + 20; }); st.lager.tagroer = (st.lager.tagroer || 0) + 12; st.lager.pil = (st.lager.pil || 0) + 12; st.lager.stamme = (st.lager.stamme || 0) + 6;
            KG.save(); KG.sfx.koeb(); KG.say('Testudgave: niveau 12 og lidt at bygge for.');
          }, 'soe_proev', { gold: false, size: 32 });
        } else {
          KG.price(ctx, px + 470, py + 440, S.pris, 54, { anchor: 'left' });
          const ok = SIM.afford(st, S.pris);
          KG.pillBtn(ctx, KG.W / 2 - 250, py + ph - 160, 500, 110, 'Lås op', () => {
            const r = SIM.soeAabn(st, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say(L.mangler); return; }
            KG.sfx.aaben(); KG.save(); KG.say(L.aaben); KG.trigger('soe_aaben'); KG.close(Lg); KG.go('soe');
          }, 'soe_laas_op', { gold: ok, disabled: !ok, size: 54, art: { name: 'icon', params: { kind: 'lock' } } });
        }
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(Lg); }
    };
    return Lg;
  };
  /* gårdskortet og områdevinduet: Søen har sit eget vindue og sit eget lærred */
  const omraade0 = LAG.omraade;
  LAG.omraade = (area) => (area && area.id === 'soeen' && (SIM.soeAaben(KG.st) || SIM.soeKanAabne(KG.st)) ? LAG.soeIndgang() : omraade0(area));
  const go0 = KG.go;
  KG.go = (s, arg, o) => (s === 'gaard' && arg && arg.area === 'soeen' ? go0('soe', null, o) : go0(s, arg, o));

  /* ---------- byg eller renovér ved søen ---------- */
  LAG.soeByg = (id) => {
    const B = KG.BYG[id];
    const Lb = {
      name: 'soe_byg', id,
      enter() { const b = KG.st.byg[id], ruin = B.slidt && !b.lvl && !b.doneAt; KG.intro('byg_' + id + (ruin ? '_ruin' : ''), ruin ? B.slidt : B.siger, ruin ? B.gammel : B.navn); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(Lb, t), v = SIM.bygView(st, id, now), ruin = !!B.slidt && !v.lvl;
        const pw = 1480, ph = 760, px = (KG.W - pw) / 2, py = 150 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(Lb)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(Lb), 'luk');
        ui.text(ctx, KG.W / 2, py + 80, ruin ? B.gammel : B.navn, 60, { fill: COL.ink, weight: 700 });
        KG.putFit(ctx, 'soe_hus', { id, ruin }, px + 240, py + 330, 360, 300, { alpha: v.lvl || v.bygger || ruin ? 1 : 0.6 });
        KG.Z(px + 60, py + 160, 360, 340, () => KG.say(ruin ? B.slidt : B.siger), 'byg_info');
        if (v.lvl && v.max > 1) for (let i = 0; i < v.max; i++) KG.putFit(ctx, 'icon', { kind: 'star' }, px + 170 + i * 70, py + 540, 54, 54, { alpha: i < v.lvl ? 1 : 0.25 });
        const x0 = px + 470, w0 = pw - 540;
        if (v.bygger) {
          KG.putFit(ctx, 'icon', { kind: 'hammer' }, x0 + 40, py + 250, 70, 70);
          ui.text(ctx, x0 + 100, py + 250, ruin ? 'Bliver istandsat' : v.lvl ? 'Bliver bygget større' : 'Bliver bygget', 44, { fill: COL.ink, weight: 700, anchor: 'left' });
          bar(ctx, x0, py + 320, w0 - 60, 34, v.frac); ui.timer(ctx, x0 + (w0 - 60) / 2, py + 410, SIM.clock(v.left));
          KG.pillBtn(ctx, x0, py + ph - 190, 520, 110, 'Gør færdig', () => { const r = SIM.bygSkynd(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say(B.bestemt + ' er færdig.'); KG.save(); }, 'skynd', { gold: st.blade >= v.blade, size: 42, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          ui.text(ctx, x0 + 570, py + ph - 135, String(v.blade), 46, { fill: COL.ink, weight: 700, anchor: 'left' });
        } else if (v.naeste) {
          const nx = v.naeste, nv = SIM.trinNiveau(st, id);
          KG.lines(ctx, x0, py + 230, ruin ? B.slidt : v.lvl ? B.siger + ' Byg det større.' : B.siger, 38, w0, { fill: COL.ink, anchor: 'left', weight: 500 });
          if (v.lvl && id === 'baadhus') ui.text(ctx, x0, py + 430, 'Næste trin: ' + nx.net + ' net og ' + nx.ruser + ' ruser', 36, { fill: COL.green, weight: 700, anchor: 'left' });
          if (v.lvl && id === 'fiskehandel') ui.text(ctx, x0, py + 430, 'Næste trin: ' + nx.hylder + ' hylder', 36, { fill: COL.green, weight: 700, anchor: 'left' });
          prisMedLager(ctx, x0, py + ph - 270, nx.pris, 40);
          KG.putFit(ctx, 'icon', { kind: 'sun' }, x0 + w0 - 170, py + ph - 270, 50, 50); ui.text(ctx, x0 + w0 - 140, py + ph - 268, durTxt(nx.tid), 40, { fill: COL.ink, weight: 700, anchor: 'left' });
          if (st.niveau < nv) {
            ui.pill(ctx, x0, py + ph - 190, 420, 110, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, x0 + 70, py + ph - 135, 70, 70);
            ui.text(ctx, x0 + 240, py + ph - 133, 'Niveau ' + nv, 44, { fill: COL.ink, weight: 700 });
            KG.Z(x0, py + ph - 190, 420, 110, () => { KG.sfx.laast(); KG.say(L.laast); }, 'byg_laast');
          } else {
            const ok = SIM.afford(st, nx.pris);
            KG.pillBtn(ctx, x0, py + ph - 190, 460, 110, ruin ? 'Istandsæt' : v.lvl ? 'Opgrader' : 'Byg', () => {
              const r = SIM.bygStart(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say(L.mangler); return; }
              KG.sfx.koeb(); FX.pop(x0 + 230, py + ph - 140, '#ffe27a'); KG.say(B.bestemt + (ruin ? ' bliver istandsat.' : ' bliver bygget.') + ' Det tager ' + sigTid(nx.tid) + '.'); KG.save();
            }, 'byg_start', { gold: ok, disabled: !ok, size: 48, art: { name: 'icon', params: { kind: 'hammer' } } });
          }
        } else {
          KG.lines(ctx, x0, py + 230, B.siger, 38, w0, { fill: COL.ink, anchor: 'left', weight: 500 });
          KG.putFit(ctx, 'icon', { kind: 'check' }, x0 + 40, py + ph - 135, 70, 70); ui.text(ctx, x0 + 100, py + ph - 133, 'Fuldt udbygget', 46, { fill: COL.green, weight: 700, anchor: 'left' });
        }
        ctx.globalAlpha = 1; FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(Lb); }
    };
    return Lb;
  };

  /* ---------- det, der var i nettet eller rusen ---------- */
  LAG.soeFangst = (hvad, res) => {
    const arter = {}; (res.arter || []).forEach((a) => { arter[a] = (arter[a] || 0) + 1; });
    const liste = Object.keys(arter);
    const Lf = {
      name: 'soe_fangst', t0: 0,
      enter() {
        const navne = liste.map((a) => KG.SOE_FISK[a].navn.toLowerCase());
        let say = hvad === 'net' ? L.netTomt : L.ruseTom;
        if (hvad === 'net' && navne.length) say += ' ' + navne.join(', ').replace(/, ([^,]*)$/, ' og $1') + '.';
        if (res.slap) say += ' ' + L.smaaFisk;
        if (res.ekstra === 'flodkrebs') say += ' ' + L.flodkrebs;
        if (res.ekstra === 'aal') say += ' ' + L.aal;
        KG.say(say);
      },
      draw(ctx, t) {
        const s = KG.slideIn(Lf, t), pw = 1200, ph = 600, px = (KG.W - pw) / 2, py = 220 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(Lf)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 76, hvad === 'net' ? 'Nettet' : 'Rusen', 58, { fill: COL.ink, weight: 700 });
        const u = res.ud && res.ud[0];
        const kort = [];
        if (hvad === 'net') liste.forEach((a) => kort.push({ art: { name: 'soe_fisk', params: { art: a } }, txt: arter[a] + ' ' + KG.SOE_FISK[a].navn.toLowerCase() }));
        else kort.push({ art: { name: 'soe_dyr', params: { art: 'signalkrebs' } }, txt: (u ? u.n : 0) + ' signalkrebs' });
        if (res.slap) kort.push({ art: { name: 'soe_fisk', params: { art: 'gedde' } }, txt: 'Sluppet fri', fri: true });
        if (res.ekstra) kort.push({ art: { name: 'soe_dyr', params: { art: res.ekstra } }, txt: res.ekstra === 'aal' ? 'Ål sluppet fri' : 'Flodkrebs sat ud', fri: true });
        const n = Math.max(1, kort.length), cw = Math.min(230, (pw - 120 - (n - 1) * 20) / n), x0 = KG.W / 2 - (n * cw + (n - 1) * 20) / 2;
        kort.forEach((k, i) => { const x = x0 + i * (cw + 20); ui.card(ctx, x, py + 140, cw, 250, { green: !k.fri }); KG.putFit(ctx, k.art.name, k.art.params, x + cw / 2, py + 240, cw - 30, 140); ui.text(ctx, x + cw / 2, py + 350, k.txt, 30, { fill: k.fri ? COL.soft : COL.ink, weight: 700, fit: cw - 16 }); });
        KG.pillBtn(ctx, KG.W / 2 - 200, py + ph - 150, 400, 100, 'Videre', () => KG.close(Lf), 'fangst_videre', { gold: true, size: 46, art: { name: 'icon', params: { kind: 'next' } } });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' || k === 'Enter') KG.close(Lf); }
    };
    return Lf;
  };
  /* tøm et net eller en ruse (fra båden eller ude på søen) */
  const toem = (hvad, i, x, y) => {
    const st = KG.st, now = KG.now(), g = st.soe.gaest;
    if (g && g.id === 'mink' && g.maal[0] === hvad && g.maal[1] === i) { jag(x, y); return; }
    const r = hvad === 'net' ? SIM.netToem(st, i, now) : SIM.ruseToem(st, i, now); if (!r.ok) return;
    SND.plask(); KG.sfx.hoest(); sale(r.ud, x, y); blad(r.blade, x, y);
    if (hvad === 'ruse') { KG.trigger('soe_krebs'); if (r.ekstra === 'flodkrebs') KG.trigger('soe_flodkrebs'); }
    KG.open(LAG.soeFangst(hvad, r)); KG.save();
  };
  const saet = (hvad, i) => {
    const st = KG.st, r = hvad === 'net' ? SIM.netSaet(st, i, KG.now()) : SIM.ruseSaet(st, i, KG.now());
    if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'is' ? L.isRuse : L.mangler); return; }
    SND.plask(); KG.say(hvad === 'net' ? L.netSat : L.ruseSat); KG.save();
  };

  /* ---------- båden: net og ruser ---------- */
  LAG.soeBaad = () => {
    const Lb = {
      name: 'soe_baad',
      enter() { KG.trigger('soe_baad'); KG.intro('soe_baad', KG.BYG.baadhus.siger, 'Båden'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(Lb, t), pw = 1560, ph = 960, px = (KG.W - pw) / 2, py = 60 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(Lb)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(Lb), 'luk');
        ui.text(ctx, KG.W / 2, py + 76, 'Båden', 60, { fill: COL.ink, weight: 700 });
        KG.putFit(ctx, 'soe_baad', {}, px + 150, py + 80, 200, 80);
        const rad = (hvad, n, max, y0) => {
          ui.text(ctx, px + 60, y0 - 34, hvad === 'net' ? 'Net' : 'Ruser', 40, { fill: COL.ink, weight: 700, anchor: 'left' });
          const cw = 228, gap = 18;
          for (let i = 0; i < max; i++) {
            const x = px + 60 + i * (cw + gap), y = y0, aab = i < n;
            const v = aab ? (hvad === 'net' ? SIM.netView(st, i, now) : SIM.ruseView(st, i, now)) : null;
            ui.card(ctx, x, y, cw, 250, { green: v && v.state === 'klar' });
            if (!aab) { ui.lock(ctx, x + cw / 2, y + 125, 40); KG.Z(x, y, cw, 250, () => { KG.sfx.laast(); KG.say('Byg bådhuset større, så får du flere.'); }, hvad + '_laast' + i); continue; }
            if (hvad === 'net') drawNet(ctx, x + cw / 2, y + 90, 0.9); else drawRuse(ctx, x + cw / 2, y + 90, 0.9);
            if (v.state === 'hjemme') {
              if (v.is) { ui.text(ctx, x + cw / 2, y + 200, 'Hviler', 34, { fill: COL.soft, weight: 700 }); KG.Z(x, y, cw, 250, () => KG.say(L.isRuse), hvad + '_is' + i); }
              else KG.pillBtn(ctx, x + 18, y + 168, cw - 36, 66, 'Sæt ud', () => saet(hvad, i), hvad + '_saet' + i, { gold: true, size: 32 });
            } else if (v.state === 'ude') { bar(ctx, x + 24, y + 176, cw - 48, 22, v.frac); ui.text(ctx, x + cw / 2, y + 226, SIM.clock(v.left), 30, { fill: COL.ink, weight: 700 }); }
            else KG.pillBtn(ctx, x + 18, y + 168, cw - 36, 66, 'Tøm', () => toem(hvad, i, x + cw / 2, y + 100), hvad + '_toem' + i, { gold: true, size: 34 });
          }
        };
        rad('net', SIM.antalNet(st, now), 3, py + 210);
        rad('ruse', SIM.antalRuser(st, now), 6, py + 540);
        const bv = SIM.bygView(st, 'baadhus', now);
        if (bv.naeste && !bv.bygger) KG.pillBtn(ctx, px + pw - 470, py + ph - 110, 420, 84, 'Byg større', () => { KG.close(Lb); KG.open(LAG.soeByg('baadhus')); }, 'baad_stoerre', { gold: false, size: 36, art: { name: 'icon', params: { kind: 'hammer' } } });
        else if (bv.bygger) { KG.putFit(ctx, 'icon', { kind: 'hammer' }, px + pw - 430, py + ph - 68, 50, 50); ui.text(ctx, px + pw - 390, py + ph - 66, SIM.clock(bv.left), 34, { fill: COL.ink, weight: 700, anchor: 'left' }); KG.Z(px + pw - 470, py + ph - 110, 420, 84, () => { KG.close(Lb); KG.open(LAG.soeByg('baadhus')); }, 'baad_stoerre'); }
        ctx.globalAlpha = 1; FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(Lb); }
    };
    return Lb;
  };
  /* nettet og rusen tegnet i kode */
  function drawNet(ctx, x, y, k) {
    if (ikonB(ctx, 'ting_net', x, y, 150 * k)) return;   // V3.13: Geminis net
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(240,240,230,.6)'; ctx.beginPath(); ctx.moveTo(-70, -40); ctx.quadraticCurveTo(0, -60, 70, -40); ctx.lineTo(60, 50); ctx.quadraticCurveTo(0, 64, -60, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.5; for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 12, -50); ctx.lineTo(i * 11, 55); ctx.stroke(); } for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.moveTo(-66, -36 + j * 13); ctx.lineTo(64, -36 + j * 13); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#f08a30'; ctx.beginPath(); ctx.arc(-56 + i * 28, -46, 7, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  function drawRuse(ctx, x, y, k) {
    if (ikonB(ctx, 'ting_ruse', x, y, 150 * k)) return;   // V3.13: Geminis ruse
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(200,170,110,.55)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-50 + i * 32, 0, 14, 40 - i * 7, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-50, -40); ctx.lineTo(56, -19); ctx.moveTo(-50, 40); ctx.lineTo(56, 19); ctx.stroke();
    ctx.fillStyle = '#e04a2a'; ctx.beginPath(); ctx.arc(-70, -46, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  SOE.drawNet = drawNet; SOE.drawRuse = drawRuse;

  /* ---------- fiskehandleren ----------
     V3.16 (Kaspers ønske 23/12): bygget op som gårdbutikken. Samme vindue, samme hylder med pris pr. stk.,
     samme varevalg med pris og antal i laden, og Udvid nederst med pris og tid */
  const HW = 1500, HH = 880, hPos = (s) => [(KG.W - HW) / 2, 100 + (1 - s) * 60];
  const titel = (ctx, py, txt) => ui.text(ctx, KG.W / 2, py + 76, txt, 60, { fill: COL.ink, weight: 700 });
  const kassePille = (ctx, px, py, kasse, fn, name) => {
    ui.pill(ctx, px + 50, py + 40, 330, 80, { gold: kasse > 0 }); KG.putFit(ctx, 'item', { kind: 'coin' }, px + 100, py + 80, 60, 60);
    ui.text(ctx, px + 140, py + 82, KG.fmt(kasse), 40, { fill: COL.ink, weight: 700, anchor: 'left' });
    KG.Z(px + 50, py + 40, 330, 80, fn, name);
  };
  SOE.kassePille = kassePille;
  LAG.soeVaelgVare = (i) => {
    const PER = 12;
    const Lv = {
      name: 'soe_vaelg', side: 0, enter() { KG.say('Vælg en vare til hylden. Prisen er det, kunderne betaler for hvert stykke.'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(Lv, t), varer = SIM.handelKan(st), [px, py] = hPos(1);
        KG.dim(ctx, 0.2 * s, () => KG.close(Lv)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, HW, HH, {}); KG.Z(px, py, HW, HH, () => {}, 'panel');
        KG.btn(ctx, px + HW - 30, py + 30, 46, 'close', () => KG.close(Lv), 'luk');
        titel(ctx, py, 'Vælg en vare');
        if (!varer.length) KG.lines(ctx, px + 120, py + 300, 'Du har ingen varer fra søen i laden endnu. Fisk, sæt net og ruser, find svampe, eller lav noget i røgeriet.', 40, HW - 240, { fill: COL.ink, anchor: 'left', weight: 600 });
        const sider = Math.max(1, Math.ceil(varer.length / PER)); if (Lv.side >= sider) Lv.side = sider - 1;
        varer.slice(Lv.side * PER, Lv.side * PER + PER).forEach((k, j) => {
          const c = j % 4, r = Math.floor(j / 4), x = px + 60 + c * 350, y = py + 150 + r * 190, stk = Math.min(SIM.handelPlads(k), SIM.har(st, k));
          ui.card(ctx, x, y, 330, 176, {});
          KG.putFit(ctx, 'item', { kind: k }, x + 76, y + 74, 104, 104);
          ui.badge(ctx, x + 34, y + 32, stk, 26);
          KG.price(ctx, x + 228, y + 48, { moenter: SIM.handelPris(k, st) }, 32, { plain: true });
          ui.text(ctx, x + 228, y + 94, SIM.har(st, k) + ' i laden', 26, { fill: COL.soft, weight: 600 });
          ui.text(ctx, x + 165, y + 148, KG.CROPS[k].navn, KG.CROPS[k].navn.length > 15 ? 26 : 30, { fill: COL.ink, weight: 700, fit: 310 });
          KG.Z(x, y, 330, 176, () => { const r2 = SIM.handelStil(st, i, k, SIM.handelPlads(k), KG.now()); if (!r2.ok) { KG.sfx.laast(); return; } KG.sfx.koeb(); KG.say(k === 'svampe' ? L.svampeSalg : KG.CROPS[k].navn + ' står på hylden. Kunderne betaler ' + SIM.handelPris(k, st) + ' mønter stykket.'); KG.save(); KG.close(Lv); }, 'vare_' + k);
        });
        if (sider > 1) {
          const ax = px + HW - 190, ay = py + HH - 90;
          if (Lv.side > 0) KG.btn(ctx, ax - 90, ay, 44, 'back', () => { Lv.side--; KG.sfx.tap(); }, 'vaelg_side_tilbage');
          if (Lv.side < sider - 1) KG.btn(ctx, ax + 90, ay, 44, 'next', () => { Lv.side++; KG.sfx.tap(); }, 'vaelg_side_frem', { gold: true });
          for (let j = 0; j < sider; j++) { ctx.fillStyle = j === Lv.side ? COL.ink : 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.arc(ax + (j - (sider - 1) / 2) * 30, ay, 9, 0, 7); ctx.fill(); }
        }
        KG.pillBtn(ctx, px + 60, py + HH - 140, 320, 100, 'Tilbage', () => KG.close(Lv), 'vaelg_tilbage', { size: 40 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(Lv); }
    };
    return Lv;
  };
  LAG.soeHandel = () => {
    const Lh = {
      name: 'soe_handel',
      enter() { KG.intro('soe_handel', KG.BYG.fiskehandel.siger, 'Fiskehandleren'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(Lh, t), v = SIM.handelView(st, now), [px, py] = hPos(s);
        KG.dim(ctx, 0.45 * s, () => KG.close(Lh)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, HW, HH, {}); KG.Z(px, py, HW, HH, () => {}, 'panel');
        KG.btn(ctx, px + HW - 30, py + 30, 46, 'close', () => KG.close(Lh), 'luk');
        titel(ctx, py, 'Fiskehandleren');
        kassePille(ctx, px, py, v.kasse, () => { const r = SIM.handelKasse(st, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Kassen er tom. Når kunderne køber noget, ligger pengene her.'); return; } KG.sfx.moent(); FX.fly('coin', px + 100, py + 80, 8, r.moenter); KG.say(L.kasse); KG.save(); }, 'handel_kasse');
        v.hylder.forEach((h) => {
          const i = h.i, c = i % 3, r = Math.floor(i / 3), x = px + 60 + c * 465, y = py + 160 + r * 190;
          ui.card(ctx, x, y, 445, 172, { green: !!h.vare });
          if (!h.vare) { KG.plusBtn(ctx, x + 222, y + 70, () => { KG.sfx.tap(); KG.open(LAG.soeVaelgVare(i)); }, 'hylde' + i, 30); ui.text(ctx, x + 222, y + 145, 'Tom hylde', 30, { fill: COL.soft, weight: 600 }); return; }
          KG.putFit(ctx, 'item', { kind: h.vare }, x + 80, y + 80, 110, 110);
          ui.badge(ctx, x + 36, y + 30, h.n, 28);
          const nv = KG.CROPS[h.vare].navn;
          ui.text(ctx, x + 285, y + 48, nv, nv.length > 17 ? 23 : 26, { fill: COL.ink, weight: 700, fit: 250 });
          prisStk(ctx, x + 290, y + 92, h.vare, 30);
          bar(ctx, x + 175, y + 118, 230, 20, h.frac); ui.text(ctx, x + 270, y + 158, 'Næste kunde ' + SIM.clock(h.left), 23, { fill: COL.soft, weight: 600 });
          KG.Z(x, y, 300, 172, () => KG.say(nv + '. ' + h.n + ' stk. på hylden. Kunderne betaler ' + SIM.handelPris(h.vare, st) + ' mønter stykket. I alt ' + SIM.handelPris(h.vare, st) * h.n + ' mønter.'), 'hylde_info' + i);
          KG.btn(ctx, x + 425, y + 150, 26, 'close', () => { const r2 = SIM.handelTom(st, i, KG.now()); if (r2.ok) { KG.sfx.tap(); KG.say('Varerne er lagt tilbage i laden.'); KG.save(); } }, 'hylde_tom' + i);
        });
        /* flere hylder, som i gårdbutikken */
        const bv = SIM.bygView(st, 'fiskehandel', now), uy = py + HH - 130, x0 = px + 60;
        if (bv.bygger) {
          KG.putFit(ctx, 'icon', { kind: 'hammer' }, x0 + 30, uy + 50, 60, 60);
          ui.text(ctx, x0 + 80, uy + 30, 'Bliver udvidet', 36, { fill: COL.ink, weight: 700, anchor: 'left' });
          bar(ctx, x0 + 80, uy + 64, 420, 26, bv.frac); ui.text(ctx, x0 + 640, uy + 78, SIM.clock(bv.left), 34, { fill: COL.ink, weight: 700 });
          KG.pillBtn(ctx, x0 + 760, uy, 260, 100, String(bv.blade), () => { const r = SIM.bygSkynd(st, 'fiskehandel', KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say('Fiskehandleren har fået flere hylder.'); KG.save(); }, 'skynd', { gold: st.blade >= bv.blade, size: 40, art: { name: 'item', params: { kind: 'kloeverblad' } } });
        } else if (bv.naeste) {
          const nx = bv.naeste, nv = SIM.trinNiveau(st, 'fiskehandel'), ok = SIM.afford(st, nx.pris);
          if (st.niveau < nv) {
            ui.pill(ctx, x0, uy, 440, 100, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, x0 + 64, uy + 50, 64, 64);
            ui.text(ctx, x0 + 250, uy + 52, 'Niveau ' + nv, 40, { fill: COL.ink, weight: 700 });
            KG.Z(x0, uy, 440, 100, () => { KG.sfx.laast(); KG.say(L.laast); }, 'handel_udvid');
          } else KG.pillBtn(ctx, x0, uy, 440, 100, 'Udvid', () => {
            const r = SIM.bygStart(st, 'fiskehandel', KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say(L.mangler); return; }
            KG.sfx.koeb(); KG.say('Fiskehandleren bliver udvidet med flere hylder. Det tager ' + sigTid(nx.tid) + '.'); KG.save();
          }, 'handel_udvid', { gold: ok, disabled: !ok, size: 44, art: { name: 'icon', params: { kind: 'hammer' } } });
          ui.text(ctx, x0 + 470, uy + 50, '+' + (nx.hylder - v.hylder.length) + ' hylder', 34, { fill: COL.ink, weight: 700, anchor: 'left' });
          prisMedLager(ctx, x0 + 700, uy + 52, nx.pris, 36);
          KG.putFit(ctx, 'icon', { kind: 'sun' }, x0 + 1150, uy + 50, 44, 44); ui.text(ctx, x0 + 1185, uy + 52, durTxt(nx.tid), 34, { fill: COL.ink, weight: 700, anchor: 'left' });
        } else ui.text(ctx, KG.W / 2, uy + 50, 'Fuldt udbygget', 36, { fill: COL.green, weight: 700 });
        ctx.globalAlpha = 1; FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(Lh); }
    };
    return Lh;
  };

  /* ---------- brændeboden (V3.15, Kaspers ønske 22/12) ----------
     V3.16: samme vindue som fiskehandleren og gårdbutikken, og prisen pr. stk. står tydeligt */
  const bodHent = (x, y) => { const st = KG.st, r = SIM.bodKasse(st, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say(L.bodTom); return; } KG.sfx.moent(); FX.fly('coin', x, y, 8, r.moenter); KG.say(L.bodKasse); KG.save(); };
  LAG.soeBod = () => {
    const BB = KG.SOE_BRAENDEBOD;
    const Lo = {
      name: 'soe_bod',
      enter() { KG.intro('soe_bod', BB.siger, 'Brændeboden'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(Lo, t), v = SIM.bodView(st, now), [px, py] = hPos(s), pw = HW, ph = HH;
        KG.dim(ctx, 0.45 * s, () => KG.close(Lo)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(Lo), 'luk');
        titel(ctx, py, BB.navn);
        kassePille(ctx, px, py, v.kasse, () => bodHent(px + 100, py + 80), 'bod_kasse');
        KG.putFit(ctx, 'soe_hus', { id: 'braendebod' }, px + 330, py + 420, 480, 430);
        KG.Z(px + 90, py + 200, 480, 440, () => KG.say(BB.siger + ' Folk betaler ' + v.pris + ' mønter for hvert stykke.'), 'bod_info');
        /* hvor meget der ligger til salg */
        const x0 = px + 660, w0 = pw - 740;
        ui.card(ctx, x0 - 20, py + 160, w0 + 40, 300, { green: v.n > 0 });
        KG.putFit(ctx, 'item', { kind: BB.vare }, x0 + 70, py + 240, 110, 110);
        ui.text(ctx, x0 + 150, py + 230, v.n + ' / ' + v.plads, 56, { fill: COL.ink, weight: 700, anchor: 'left' });
        ui.text(ctx, x0 + 150, py + 286, 'stk. til salg', 28, { fill: COL.soft, weight: 600, anchor: 'left' });
        /* prisen: stor og tydelig til højre */
        ui.pill(ctx, x0 + w0 - 260, py + 190, 260, 110, { gold: true });
        KG.price(ctx, x0 + w0 - 130, py + 232, { moenter: v.pris }, 44, { plain: true });
        ui.text(ctx, x0 + w0 - 130, py + 278, 'pr. stk.', 26, { fill: COL.ink, weight: 700 });
        bar(ctx, x0, py + 340, w0, 30, v.frac);
        ui.text(ctx, x0, py + 418, v.n ? 'Næste kunde ' + SIM.clock(v.left) + '  ·  ' + KG.fmt(v.n * v.pris) + ' i alt' : 'Tom. Læg brænde til salg', 30, { fill: COL.soft, weight: 600, anchor: 'left' });
        if (v.n) KG.btn(ctx, x0 + w0, py + 410, 26, 'close', () => { const r = SIM.bodTag(st, KG.now()); if (r.ok) { KG.sfx.tap(); KG.say('Brændet er lagt tilbage i laden.'); KG.save(); } }, 'bod_tag');
        KG.putFit(ctx, 'item', { kind: BB.vare }, x0 + 24, py + 520, 50, 50);
        ui.text(ctx, x0 + 60, py + 522, 'I laden: ' + v.har + (v.har ? '  (' + KG.fmt(v.har * v.pris) + ' mønter)' : ''), 34, { fill: COL.ink, weight: 700, anchor: 'left' });
        const laeg = (n) => { const r = SIM.bodLaeg(st, n, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'fuld' ? L.bodFuld : r.why === 'vaadt' ? L.bodVaadt : L.bodIngen); return; } SND.oekse(); FX.pop(px + 330, py + 480, '#ffe27a'); FX.text(px + 330, py + 380, '+' + r.n, { icon: BB.vare, size: 44 }); KG.say(L.bodLagt); KG.save(); };
        const by = py + ph - 140;
        if (v.har || v.n >= v.plads) {
          KG.pillBtn(ctx, x0, by, 230, 100, '+' + BB.bundt, () => laeg(BB.bundt), 'bod_laeg', { gold: v.kan > 0, disabled: !v.kan, size: 46 });
          KG.pillBtn(ctx, x0 + 260, by, w0 - 260, 100, 'Fyld op', () => laeg(v.plads), 'bod_fyld', { gold: v.kan > 0, disabled: !v.kan, size: 46, art: { name: 'item', params: { kind: BB.vare } } });
        } else if (v.vaadt && SIM.bygLvl(st, 'braendeskur', now)) KG.pillBtn(ctx, x0, by, w0, 100, 'Tør dit brænde', () => { KG.close(Lo); KG.say(L.bodVaadt); KG.open(LAG.byg('braendeskur')); }, 'bod_toer', { gold: true, size: 44, art: { name: 'item', params: { kind: 'vaadt_braende' } } });
        else KG.pillBtn(ctx, x0, by, w0, 100, 'Flæk brænde', () => { KG.close(Lo); KG.go('soe_braende'); }, 'bod_flaek', { gold: true, size: 44, art: { name: 'item', params: { kind: 'stamme' } } });
        ctx.globalAlpha = 1; FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(Lo); }
    };
    return Lo;
  };

  /* ---------- lærredet ---------- */
  const CAM = { z: S.zstart, cx: 1250, cy: 1050, tz: null };
  /* V3.11: skub kameraet, så et punkt på skærmen (sx, sy) kommer lidt over midten (bruges af Ottos guide) */
  SOE.kigPaa = (sx, sy) => { CAM.tc = [CAM.cx + (sx - KG.LW / 2) / CAM.z, CAM.cy + (sy - KG.H * 0.42) / CAM.z]; };
  const SO = { fling: null, spor: [], holder: false, knibAt: 0, odder: null, said: {}, dirty: 0, sjov: [] };
  KG.SOE_CAM = CAM; KG.SOE_G = SO;
  const zmin = () => Math.max(S.zmin, Math.min(KG.LW / S.W, KG.H / S.H) * 1.02);
  const clampCam = () => {
    CAM.z = KG.clamp(CAM.z, zmin(), S.zmax);
    const hw = KG.LW / (2 * CAM.z), hh = KG.H / (2 * CAM.z);
    CAM.cx = hw * 2 >= S.W ? S.W / 2 : KG.clamp(CAM.cx, hw, S.W - hw);
    CAM.cy = hh * 2 >= S.H ? S.H / 2 : KG.clamp(CAM.cy, hh, S.H - hh);
  };
  /* V3.12: ChatGPTs ikoner på knapperne, når de findes */
  const ikonB = (ctx, fil, x, y, box) => !!(KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, fil, x, y, box));
  const W2S = (x, y) => [(x - CAM.cx) * CAM.z + KG.LW / 2, (y - CAM.cy) * CAM.z + KG.H / 2];
  SOE.W2S = W2S;   // V3.16: Ottos guide finder steder uden for skærmen
  const zoomAt = (sx, sy, f) => { const wx = (sx - KG.LW / 2) / CAM.z + CAM.cx, wy = (sy - KG.H / 2) / CAM.z + CAM.cy; CAM.z = KG.clamp(CAM.z * f, zmin(), S.zmax); CAM.cx = wx - (sx - KG.LW / 2) / CAM.z; CAM.cy = wy - (sy - KG.H / 2) / CAM.z; clampCam(); };
  SO.W2S = W2S;

  /* søens bred: en lidt bulet ellipse (fast) */
  const BRED = (() => { const out = [], E = S.soe, n = 72; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = 1 + Math.sin(a * 3 + 0.7) * 0.05 + Math.sin(a * 5 + 2.1) * 0.03; out.push([E.cx + Math.cos(a) * E.rx * b, E.cy + Math.sin(a) * E.ry * b]); } return out; })();
  const bredPath = (ctx, ud) => { ctx.beginPath(); BRED.forEach((p, i) => { const x = S.soe.cx + (p[0] - S.soe.cx) * (1 + ud / S.soe.rx), y = S.soe.cy + (p[1] - S.soe.cy) * (1 + ud / S.soe.ry); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); };
  /* et punkt på søen: vinkel a og hvor langt ude (0 midten, 1 bredden) */
  const iSoe = (a, r) => [S.soe.cx + Math.cos(a) * S.soe.rx * r, S.soe.cy + Math.sin(a) * S.soe.ry * r];
  const NET_POS = [iSoe(-2.4, 0.45), iSoe(0.3, 0.35), iSoe(2.2, 0.5)];
  const RUSE_POS = [iSoe(-2.0, 0.82), iSoe(-1.0, 0.8), iSoe(-0.2, 0.84), iSoe(0.9, 0.8), iSoe(2.6, 0.84), iSoe(1.8, 0.84)];
  const AAKANDE = (() => { const r = KG.rng(53), o = []; for (let i = 0; i < 14; i++) { const p = iSoe(r() * 6.28, 0.6 + r() * 0.3); o.push([p[0], p[1], 18 + r() * 14, r() * 6.28, r() < 0.3]); } return o; })();
  const TOTTER = (() => { const r = KG.rng(91), o = []; for (let i = 0; i < 260; i++) o.push([r() * S.W, r() * S.H, r()]); return o; })();
  /* pynt: træer i kanten af skoven og siv langs bredden, som ikke kan bruges */
  const PYNT = (() => { const r = KG.rng(17), o = [];
    for (let i = 0; i < 26; i++) { const x = 60 + i * 130 + r() * 60; if (x > 1500 && x < 2000) continue; o.push({ n: r() < 0.45 ? 'pine' : 'soe_trae', p: r() < 0.45 ? { seed: i } : { art: ['birk', 'el', 'boeg'][i % 3] }, x, y: 90 + r() * 60, k: 0.7 + r() * 0.25 }); }
    /* V3.14: pyntesivene er fjernet. De lignede dem, man kan samle (lærredet har selv malede siv) */
    return o; })();
  const STI = [[180, 1820], [420, 1560], [820, 1500], [1200, 1600], [1750, 1700], [2300, 1600], [2560, 1500], [2900, 1300], [3000, 1120]];

  function drawGround(ctx, t) {
    const st = KG.st, is = SIM.soeIs(KG.now()), snow = KG.SNE;
    ctx.save(); ctx.translate(KG.LW / 2, KG.H / 2); ctx.scale(CAM.z, CAM.z); ctx.translate(-CAM.cx, -CAM.cy);
    /* V3.10: Geminis malede lærred (bg_soeen_laerred, om vinteren _is), når det findes. Søen skal ligge, hvor S.soe siger */
    { const fil = is || snow ? 'bg_soeen_laerred_is' : 'bg_soeen_laerred', im = KG.DYBDE && KG.DYBDE.har(fil) && KG.UI && KG.UI.bild && KG.UI.bild(fil);
      if (im) {
        /* V3.12: søens plads i billedet står i manifestet (soe: [cx, cy, rx, ry] som andele af billedet). Billedet skaleres, så dens sø
           falder oven i S.soe (højst 12 % skævt), og spejles ud til kanterne, så der ingen samlinger er */
        const e = KG.GRAFIK.filer[fil], c = e.soe || [0.5, 0.516, 0.288, 0.247], iw = im.naturalWidth, ih = im.naturalHeight;
        let sx = S.soe.rx / (c[2] * iw), sy = S.soe.ry / (c[3] * ih); const kk = Math.sqrt(sx * sy);
        sx = Math.min(kk * 1.12, Math.max(kk / 1.12, sx)); sy = Math.min(kk * 1.12, Math.max(kk / 1.12, sy));
        const w = iw * sx, h = ih * sy, x0 = S.soe.cx - c[0] * w, y0 = S.soe.cy - c[1] * h;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
          const x = x0 + i * w, y = y0 + j * h; if (x > S.W + 400 || x + w < -400 || y > S.H + 400 || y + h < -400) continue;
          ctx.save(); ctx.translate(x + (i & 1 ? w : 0), y + (j & 1 ? h : 0)); ctx.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); ctx.drawImage(im, 0, 0, w + 1, h + 1); ctx.restore();
        }
        ctx.restore(); return;
      } }
    /* græs */
    const g = ctx.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, snow || is ? '#dfe8d8' : '#6fa850'); g.addColorStop(0.25, snow || is ? '#e8efe2' : '#8cc068'); g.addColorStop(1, snow || is ? '#eef3ea' : '#9ccc72');
    ctx.fillStyle = g; ctx.fillRect(-400, -400, S.W + 800, S.H + 800);
    /* V3.10: Geminis græs fra gården (assets/bg/jord.jpg) i stedet for Claudes grønne flade */
    const jord = KG.bg && KG.bg(snow || is ? 'jord_sne' : 'jord'), medJord = !!(jord && jord.width);
    if (medJord) { const bw = 1700, bh = bw * jord.height / jord.width; for (let y = -400; y < S.H + 400; y += bh) for (let x = -400; x < S.W + 400; x += bw) ctx.drawImage(jord, x, y, bw + 2, bh + 2); }
    ctx.strokeStyle = snow || is ? 'rgba(150,170,150,.35)' : 'rgba(60,110,40,.35)'; ctx.lineWidth = 3;
    if (!medJord) for (const q of TOTTER) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - 4, q[1] - 12 - q[2] * 8); ctx.moveTo(q[0] + 5, q[1]); ctx.lineTo(q[0] + 8, q[1] - 10 - q[2] * 6); ctx.stroke(); }
    /* skovbunden øverst */
    ctx.fillStyle = snow || is ? '#d8e0d0' : medJord ? 'rgba(50,90,30,.35)' : '#5a8a40'; ctx.beginPath(); ctx.moveTo(-400, -400); ctx.lineTo(S.W + 400, -400); ctx.lineTo(S.W + 400, 140);
    for (let x = S.W; x >= 0; x -= 120) ctx.lineTo(x, 200 + Math.sin(x * 0.01) * 40 + Math.sin(x * 0.033) * 20); ctx.lineTo(-400, 200); ctx.closePath(); ctx.fill();
    /* stien til gården */
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const sti = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); STI.forEach((p, i) => { if (i) { const q = STI[i - 1]; ctx.quadraticCurveTo(q[0], q[1], (q[0] + p[0]) / 2, (q[1] + p[1]) / 2); } else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); };
    sti(92, 'rgba(90,70,40,.35)'); sti(80, snow || is ? '#efe8dc' : '#d8c08a'); sti(30, snow || is ? 'rgba(255,255,255,.4)' : 'rgba(255,240,200,.35)');
    /* bredden og vandet */
    bredPath(ctx, 70); ctx.fillStyle = snow || is ? '#d8d4c4' : '#b8a070'; ctx.fill();
    bredPath(ctx, 34); ctx.fillStyle = snow || is ? '#c8d8dc' : '#8a9a58'; ctx.fill();
    bredPath(ctx, 0);
    const E = S.soe, wg = ctx.createRadialGradient(E.cx - 120, E.cy - 60, 60, E.cx, E.cy, E.rx);
    if (is) { wg.addColorStop(0, '#f2fbff'); wg.addColorStop(1, '#bcdcea'); } else { wg.addColorStop(0, '#78c0dc'); wg.addColorStop(0.7, '#4c98c0'); wg.addColorStop(1, '#3a82a8'); }
    ctx.fillStyle = wg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = is ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.35)'; ctx.stroke();
    if (is) { ctx.strokeStyle = 'rgba(120,170,200,.6)'; ctx.lineWidth = 3; const r = KG.rng(5); for (let i = 0; i < 18; i++) { const p = iSoe(r() * 6.28, r() * 0.85); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 60 * (r() - 0.5), p[1] + 30 * (r() - 0.5)); ctx.lineTo(p[0] + 120 * (r() - 0.5), p[1] + 50 * (r() - 0.5)); ctx.stroke(); } }
    else {
      /* bølger og åkander */
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 4;
      for (let i = 0; i < 28; i++) { const a = i * 2.39, r0 = 0.15 + (i % 7) * 0.11, p = iSoe(a, r0), dx = Math.sin(t * 0.6 + i) * 14; ctx.beginPath(); ctx.arc(p[0] + dx, p[1], 22, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
      for (const q of AAKANDE) { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(q[3]); ctx.fillStyle = '#5a9a40'; ctx.strokeStyle = '#2e5a24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, q[2], 0.3, Math.PI * 2 - 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (q[4]) { ctx.fillStyle = '#fff6f8'; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.ellipse(Math.cos(j) * 6, Math.sin(j) * 6, 8, 4, j, 0, 7); ctx.fill(); } ctx.fillStyle = '#f6d040'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill(); }
        ctx.restore(); }
    }
    ctx.restore();
  }

  /* hvad står hvor på skærmen lige nu (til test og vis-vejen) */
  const mark = (n, x, y) => { SO.marks[n] = [x, y]; };

  function drawWorld(ctx, t) {
    const st = KG.st, now = KG.now(), z = CAM.z, is = SIM.soeIs(now), items = [], snow = KG.SNE || is;
    SO.marks = {};
    drawGround(ctx, t);
    const put = (n, p, x, y, k, extra) => items.push(Object.assign({ n, p, x, y, k: k || 1 }, extra || {}));
    PYNT.forEach((q) => { if (q.siv && is) return; put(q.n, Object.assign({ snow }, q.p), q.x, q.y, q.n === 'pine' ? q.k * 1.6 : q.k); });
    /* V3.14 (Kaspers ønske 22/12): ét område til at fælde træer og ét ved brændeskuret til at flække brænde. Begge åbner et lille spil */
    { const q = KG.SOE_PLADS.skovhugst, v = SIM.skovView(st, now); put('_sted', { fil: 'sted_skovhugst', b: 400, reserve: ['item', { kind: 'stamme' }] }, q[0], q[1], 1, { ui: (sx, sy) => {
      const fn = () => { KG.sfx.tap(); KG.go('soe_skov'); };
      ui.sign(ctx, sx, sy - 300 * z - 24, 'Fæld træer', Math.max(28, 38 * Math.min(1.2, z / 0.62)), { rope: false });
      if (v.klar.length) { boble(ctx, sx + 200 * z + 60, sy - 130 * z - 40, { name: 'item', params: { kind: 'stamme' } }, fn, 'skov_klar', true, true); if (v.klar.length > 1) ui.badge(ctx, sx + 200 * z + 98, sy - 130 * z - 76, v.klar.length, 20); }
      else paaVej(ctx, sx + 200 * z + 60, sy - 130 * z - 40, { name: 'item', params: { kind: 'stamme' } }, v.frac);
      KG.Z(sx - 210 * z, sy - 350 * z - 40, 420 * z, 370 * z + 40, fn, 'skovhugst'); mark('skovhugst', sx, sy - 120 * z); } }); }
    { const q = KG.SOE_PLADS.braendeplads, tur = SIM.braendeTur(st, now); put('_sted', { fil: 'sted_braendeplads', b: 360, reserve: ['item', { kind: 'braende' }] }, q[0], q[1], 1, { ui: (sx, sy) => {
      const fn = () => { KG.sfx.tap(); KG.go('soe_braende'); };
      ui.sign(ctx, sx, sy - 270 * z - 24, 'Flæk brænde', Math.max(28, 38 * Math.min(1.2, z / 0.62)), { rope: false });
      if (tur.ok) boble(ctx, sx + 190 * z + 60, sy - 110 * z - 36, { name: 'item', params: { kind: 'vaadt_braende' } }, fn, 'braende_klar', true, true);
      KG.Z(sx - 190 * z, sy - 320 * z - 40, 380 * z, 340 * z + 40, fn, 'braendeplads'); mark('braendeplads', sx, sy - 100 * z); } }); }
    /* siv og pil */
    KG.SOE_SIV.forEach((q, i) => { const v = SIM.sivView(st, i, now); if (is) return; put('soe_siv', { klar: v.klar }, q.x, q.y, 1.1, { ui: (sx, sy) => {
      const fn = () => tapSiv(i, sx, sy); if (v.klar) boble(ctx, sx, sy - 190 * z - 30, { name: 'item', params: { kind: 'tagroer' } }, fn, 'siv' + i, true, true); else paaVej(ctx, sx, sy - 100 * z, { name: 'item', params: { kind: 'tagroer' } }, v.frac);
      KG.Z(sx - 110 * z, sy - 160 * z, 220 * z, 170 * z, fn, 'siv_omr' + i); mark('siv' + i, sx, sy - 90 * z); } }); });
    KG.SOE_PIL.forEach((q, i) => { const v = SIM.pilView(st, i, now); put('soe_pil', { klar: v.klar }, q.x, q.y, 1.1, { ui: (sx, sy) => {
      const fn = () => tapPil(i, sx, sy); if (v.klar) boble(ctx, sx, sy - 230 * z - 30, { name: 'item', params: { kind: 'pil' } }, fn, 'pil' + i, true, true); else paaVej(ctx, sx, sy - 120 * z, { name: 'item', params: { kind: 'pil' } }, v.frac);
      KG.Z(sx - 100 * z, sy - 200 * z, 200 * z, 210 * z, fn, 'pil_omr' + i); mark('pil' + i, sx, sy - 100 * z); } }); });
    /* husene */
    KG.SOE_BYG.forEach((id) => {
      const B = KG.BYG[id], q = KG.SOE_PLADS[id], v = SIM.bygView(st, id, now), ruin = !!B.slidt && !v.lvl, laast = st.niveau < (B.niveau || 1);
      const k = id === 'redekurv' || id === 'flagermus' ? 0.9 : 1;
      put('soe_hus', { id, ruin, roeg: id === 'roegeri' && v.lvl > 0 && SIM.prodView(st, id, now).state === 'laver' }, q[0], q[1], k, { alpha: !v.lvl && !v.bygger && !ruin ? 0.45 : 1, ui: (sx, sy) => husUI(ctx, t, id, B, v, sx, sy, z, laast) });
    });
    /* V3.15: brændeboden ved siden af fiskeboden. Den kommer, når fiskeboden er sat i stand */
    { const v = SIM.bodView(st, now); if (v.aaben) { const q = KG.SOE_PLADS.braendebod; put('soe_hus', { id: 'braendebod' }, q[0], q[1], 0.75, { ui: (sx, sy) => {
      const fn = () => { KG.sfx.tap(); KG.open(LAG.soeBod()); }, by = sy - 215 * z - 100;
      ui.sign(ctx, sx, sy - 215 * z - 22, 'Brænde', Math.max(26, 34 * Math.min(1.2, z / 0.62)), { rope: false });
      KG.Z(sx - 120 * z, sy - 215 * z - 50, 240 * z, 215 * z + 60, fn, 'braendebod'); mark('braendebod', sx, sy - 90 * z);
      if (v.kasse > 0) boble(ctx, sx, by, { name: 'item', params: { kind: 'coin' } }, () => bodHent(sx, by), 'bod_kasse_boble');
      else if (!v.n && v.har) boble(ctx, sx, by, { name: 'item', params: { kind: 'braende' } }, fn, 'bod_tom', false);
      if (v.n) ui.badge(ctx, sx + 110 * z, sy - 30 * z, v.n, 22); } }); } }
    /* båden ved bådhuset, og fiskepladsen på broen */
    if (SIM.bygLvl(st, 'baadhus', now)) { const q = KG.SOE_PLADS.baadhus; put('soe_baad', {}, q[0] + 240, q[1] + 70 + Math.sin(t * 1.3) * 3, 1); }
    { const q = KG.SOE_PLADS.fiskeplads; put('soe_hus', { id: 'badebro' }, q[0], q[1], 0.9, { ui: (sx, sy) => {
      const fn = () => { KG.sfx.tap(); KG.go('soe_fisk'); };
      ui.sign(ctx, sx, sy - 150 * z - 20, 'Fisk', Math.max(30, 40 * Math.min(1.2, z / 0.62)), { rope: false });
      KG.putFit(ctx, 'soe_fisk', { art: 'aborre' }, sx + 120 * Math.min(1, z / 0.62) + 30, sy - 150 * z - 20, 110, 60);
      KG.Z(sx - 160 * z - 40, sy - 200 * z - 60, 320 * z + 80, 260 * z + 60, fn, 'fiskeplads'); mark('fiskeplads', sx, sy - 120 * z); } }); }
    { const q = KG.SOE_PLADS.svampeskov; put('soe_svamp', { art: 'roedflue' }, q[0] - 60, q[1] + 60, 0.7); put('soe_svamp', { art: 'kantarel' }, q[0] + 40, q[1] + 70, 0.7);
      put('soe_svamp', { art: 'karljohan' }, q[0] + 110, q[1] + 50, 0.6, { ui: (sx, sy) => {
        const fn = () => { KG.sfx.tap(); KG.go('soe_svamp'); };
        ui.sign(ctx, sx - 110 * z, sy - 120 * z - 30, 'Svampe', Math.max(28, 38 * Math.min(1.2, z / 0.62)), { rope: false });
        KG.Z(sx - 300 * z - 60, sy - 180 * z - 70, 400 * z + 120, 260 * z + 80, fn, 'svampeskov'); mark('svampeskov', sx - 110 * z, sy - 80 * z); } }); }
    /* net og ruser ude i søen */
    const g0 = st.soe.gaest;
    for (let i = 0; i < SIM.antalNet(st, now); i++) { const v = SIM.netView(st, i, now); if (v.state === 'hjemme') continue; const p = NET_POS[i]; put('_boeje', { net: 1, v, i }, p[0], p[1], 1); }
    for (let i = 0; i < SIM.antalRuser(st, now); i++) { const v = SIM.ruseView(st, i, now); if (v.state === 'hjemme') continue; const p = RUSE_POS[i]; put('_boeje', { net: 0, v, i }, p[0], p[1], 1); }
    /* affald, der driver ind */
    (st.soe.affaldNu || []).forEach((a, i) => { const p = iSoe(a.v * 6.28, 0.9); put('soe_affald', { k: a.k }, p[0], p[1] + Math.sin(t * 1.5 + i) * 4, 0.8, { ui: (sx, sy) => { boble(ctx, sx, sy - 90 * z - 40, { name: 'soe_affald', params: { k: a.k } }, () => tapAffald(i, sx, sy), 'affald_boble' + i, true, true); KG.ZC(sx, sy - 10, 60, () => tapAffald(i, sx, sy), 'affald' + i); mark('affald' + i, sx, sy); } }); });
    /* gæsterne: hejren ved broen, minken ved fangsten */
    if (g0) {
      let p = null;
      if (g0.id === 'hejre') { const q = KG.SOE_PLADS.fiskeplads; p = [q[0] + 150, q[1] - 10]; }
      else { const L0 = g0.maal[0] === 'net' ? NET_POS : RUSE_POS, q = L0[g0.maal[1]]; p = [q[0] + 50, q[1] + 10]; }
      put('soe_dyr', { art: g0.id }, p[0], p[1], g0.id === 'hejre' ? 1 : 0.9, { ui: (sx, sy) => { ring(ctx, sx, sy - (g0.id === 'hejre' ? 270 : 110) * z - 30, 26, g0.til / S.plage.frist, '#e05a3a'); ui.warn(ctx, sx + 40, sy - (g0.id === 'hejre' ? 270 : 110) * z - 30, 22); KG.ZC(sx, sy - 80 * z, 110 * Math.max(0.7, z), () => jag(sx, sy), 'gaest'); mark('gaest', sx, sy - 80 * z); } });
    }
    /* odderen svømmer forbi */
    if (SO.odder) { const o = SO.odder, f = (KG.time - o.t0) / 16; if (f > 1) SO.odder = null; else { const p = iSoe(o.a0 + f * 2.2, 0.55); put('soe_dyr', { art: 'odder' }, p[0], p[1] + Math.sin(KG.time * 3) * 4, 0.9, { ui: (sx, sy) => { KG.ZC(sx, sy - 30, 90, () => tapOdder(sx, sy), 'odder'); mark('odder', sx, sy); } }); } }
    /* ænder (pynt) */
    if (!is) for (let i = 0; i < 3; i++) { const p = iSoe(t * 0.05 + i * 2.1, 0.3 + i * 0.12); put('duck', { flip: Math.cos(t * 0.05 + i * 2.1) < 0, seed: i, nisse: KG.XMAS }, p[0], p[1], 0.7, { farm: 1 }); }
    /* tegn sorteret efter y */
    items.sort((a, b) => a.y - b.y);
    const uis = [];
    for (const it of items) {
      const p = W2S(it.x, it.y); if (p[0] < -500 || p[0] > KG.LW + 500 || p[1] < -200 || p[1] > KG.H + 600) continue;
      if (it.n === '_boeje') { boeje(ctx, t, it.p, p[0], p[1], z); continue; }
      if (it.n === '_sted') { const b = it.p.b * z; if (!(KG.UI.bildAt && KG.UI.bildAt(ctx, it.p.fil, p[0], p[1] - b * 0.33, b))) KG.putFit(ctx, it.p.reserve[0], it.p.reserve[1], p[0], p[1] - 80 * z, 160 * z, 160 * z); uis.push([it.ui, p]); continue; }
      const sc = it.farm ? z * 1.4 : it.n === 'pine' ? z * it.k : z * it.k;
      if (it.rot) { KG.put(ctx, it.n, it.p, p[0], p[1], sc, { rot: it.rot }); }
      else KG.put(ctx, it.n, it.p, p[0], p[1], sc, it.alpha != null && it.alpha < 1 ? { alpha: it.alpha } : undefined);
      if (it.ui) uis.push([it.ui, p]);
    }
    for (const u of uis) u[0](u[1][0], u[1][1]);
    /* stien hjem */
    { const p = W2S(KG.SOE_PLADS.gaarden[0], KG.SOE_PLADS.gaarden[1]); ui.sign(ctx, p[0] + 80, p[1] - 140 * z, 'Gården', 36, { rope: false }); KG.Z(p[0] - 40, p[1] - 140 * z - 60, 240, 120, hjem, 'sti_hjem'); }
    /* Vidste du: en kløver ved stien */
    const pause = window.KG_KORT_PAUSE != null ? window.KG_KORT_PAUSE : 5 * 60e3;
    if (KG.cardQueue.length && KG.now() - (st.kortTid || 0) >= pause) {
      const p = W2S(1250, 1560), bob = Math.sin(t * 2.6) * 8;
      ctx.save(); ctx.translate(p[0], p[1] - 60 + bob); ctx.fillStyle = 'rgba(255,255,240,.85)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#f6c445'; ctx.stroke(); KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, 0, 0, 110, 110); ctx.restore();
      ui.badge(ctx, p[0] + 54, p[1] - 112 + bob, '?', 30); KG.ZC(p[0], p[1] - 60, 90, () => { if (KG.G && KG.G.kloeverTap) KG.G.kloeverTap(); }, 'kloever0');
    }
  }
  /* bøjen for et net (orange) eller flådet for en ruse (rødt) */
  function boeje(ctx, t, q, x, y, z) {
    const v = q.v, k = Math.max(0.7, z * 1.3), b = Math.sin(t * 2 + q.i) * 4 * k;
    /* V3.14: malede bøjer fra ChatGPT. Den nederste del ligger under vandet, og bøjen vipper lidt */
    const fil = q.net ? 'ting_boeje_net' : 'ting_boeje_ruse', e = KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI.bild(fil) && KG.GRAFIK.filer[fil];
    if (e) {
      const hh = (q.net ? 118 : 96) * k, vl = q.net ? 0.74 : 0.7;      // højden og hvor vandlinjen går
      ctx.save(); ctx.fillStyle = 'rgba(20,60,80,.28)'; ctx.beginPath(); ctx.ellipse(x, y + 5 * k, (q.net ? 40 : 24) * k, 10 * k, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.rect(x - 200 * k, y - 300 * k, 400 * k, 300 * k + 3 * k); ctx.ellipse(x, y + 3 * k, (q.net ? 30 : 17) * k, 7 * k, 0, 0, Math.PI); ctx.clip();
      ctx.translate(x, y + b); ctx.rotate(Math.sin(t * 1.6 + q.i) * 0.07); KG.UI.bildAt(ctx, fil, 0, hh * (0.5 - vl), hh); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 5 * k, ((q.net ? 40 : 25) + Math.sin(t * 2 + q.i) * 3) * k, 10 * k, 0, 0.15, Math.PI - 0.15); ctx.stroke(); ctx.restore();
    } else {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 6 * k, 28 * k, 9 * k, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = q.net ? '#f08a30' : '#e04a2a'; ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 6 * k + b, 16 * k, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 20 * k + b); ctx.lineTo(x, y - 52 * k + b); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - 52 * k + b); ctx.lineTo(x + 22 * k, y - 45 * k + b); ctx.lineTo(x, y - 38 * k + b); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const hvad = q.net ? 'net' : 'ruse', name = hvad + '_boeje' + q.i;
    if (v.state === 'klar') boble(ctx, x, y - 110 * k, q.net ? { name: 'soe_fisk', params: { art: 'aborre' } } : { name: 'soe_dyr', params: { art: 'signalkrebs' } }, () => toem(hvad, q.i, x, y - 60), name, true, true);
    else { paaVej(ctx, x, y - (q.net ? 132 : 112) * k, q.net ? { name: 'soe_fisk', params: { art: 'aborre' } } : { name: 'soe_dyr', params: { art: 'signalkrebs' } }, v.frac); KG.ZC(x, y - 30, 60, () => KG.say((hvad === 'net' ? 'Nettet' : 'Rusen') + ' er ude. Der er ' + sigTid((v.left || 0) / 1000) + ' tilbage.'), name); }
    mark(name, x, y - 60);
  }
  /* knapperne og boblerne over et hus */
  function husUI(ctx, t, id, B, v, sx, sy, z, laast) {
    const st = KG.st, now = KG.now(), h = id === 'redekurv' || id === 'flagermus' ? 170 * z : id === 'badebro' ? 120 * z : 270 * z;
    const tap = () => tapHus(id);
    KG.Z(sx - 150 * z, sy - h, 300 * z, h + 10, tap, 'hus_' + id); mark('hus_' + id, sx, sy - h / 2);
    if (laast && !v.lvl) { ui.lock(ctx, sx, sy - h / 2, 30); ui.pill(ctx, sx - 90, sy - h / 2 + 34, 180, 50, { gold: false }); ui.text(ctx, sx, sy - h / 2 + 60, 'Niveau ' + (B.niveau || 1), 26, { fill: COL.ink, weight: 700 }); return; }
    const by = sy - h - 40;
    if (v.bygger) { ui.timer(ctx, sx, by, SIM.clock(v.left)); KG.putFit(ctx, 'icon', { kind: 'hammer' }, sx - 110, by, 44, 44); return; }
    if (!v.lvl) { boble(ctx, sx, by, { name: 'icon', params: { kind: 'hammer' } }, tap, 'hus_byg_' + id, SIM.afford(st, v.naeste.pris)); return; }
    if (B.type === 'hus') {
      const pv = SIM.prodView(st, id, now);
      if (pv.state === 'faerdig') { const k = Object.keys(pv.ud)[0]; boble(ctx, sx, by, { name: 'item', params: { kind: k } }, () => hent(id, sx, sy - h / 2), 'hus_hent_' + id, true, true); }
      else if (pv.state === 'laver') { const o = B.opskrift[(pv.laver && pv.laver.r) || pv.r || 0]; paaVej(ctx, sx, by, { name: 'item', params: { kind: Object.keys(pv.ud || o.ud)[0] } }, pv.frac); }
      else if (B.opskrift.some((o, r) => SIM.kanLave(st, id, r))) boble(ctx, sx, by, { name: 'icon', params: { kind: 'play' } }, tap, 'hus_start_' + id, false);
    } else if (id === 'baadhus') {
      let klar = 0, hjemme = 0;
      for (let i = 0; i < SIM.antalNet(st, now); i++) { const s0 = SIM.netView(st, i, now).state; if (s0 === 'klar') klar++; if (s0 === 'hjemme') hjemme++; }
      for (let i = 0; i < SIM.antalRuser(st, now); i++) { const w = SIM.ruseView(st, i, now); if (w.state === 'klar') klar++; if (w.state === 'hjemme' && !w.is) hjemme++; }
      if (klar) boble(ctx, sx, by, { name: 'soe_fisk', params: { art: 'aborre' } }, tap, 'baad_klar', true, true);
      else if (hjemme) boble(ctx, sx, by, { name: 'soe_baad', params: {} }, tap, 'baad_saet', false);
    } else if (id === 'fiskehandel') {
      const hv = SIM.handelView(st, now);
      if (hv.kasse > 0) boble(ctx, sx, by, { name: 'item', params: { kind: 'coin' } }, () => { const r = SIM.handelKasse(st, KG.now()); if (r.ok) { KG.sfx.moent(); FX.fly('coin', sx, by, 8, r.moenter); KG.say(L.kasse); KG.save(); } }, 'handel_kasse_boble');
      else if (hv.hylder.some((x) => !x.vare) && SIM.handelKan(st).length) boble(ctx, sx, by, { name: 'icon', params: { kind: 'shop' } }, tap, 'handel_tom', false);
    } else if (id === 'badebro') {
      if (SIM.soeBadKan(st, now)) boble(ctx, sx, by, { name: 'item', params: { kind: 'kloeverblad' } }, tap, 'bad');
    } else if (B.type === 'soenatur') {
      const nv = SIM.soeNaturView(st, id, now);
      if (nv.klar) boble(ctx, sx, by, { name: 'item', params: { kind: 'kloeverblad' } }, tap, 'natur_' + id, true, true); else paaVej(ctx, sx, by, { name: 'item', params: { kind: 'kloeverblad' } }, nv.frac);
    }
  }

  /* ---------- tryk ---------- */
  function tapHus(id) {
    const st = KG.st, now = KG.now(), B = KG.BYG[id], v = SIM.bygView(st, id, now);
    KG.sfx.tap();
    if (!v.lvl) { KG.open(LAG.soeByg(id)); return; }
    if (B.type === 'hus') { if (id === 'roegeri') KG.trigger('soe_roegeri'); if (id === 'braendeskur') KG.trigger('soe_braende'); KG.open(LAG.byg(id)); return; }
    if (id === 'baadhus') { KG.open(LAG.soeBaad()); return; }
    if (id === 'fiskehandel') { KG.open(LAG.soeHandel()); return; }
    if (id === 'badebro') {
      const r = SIM.soeBad(st, now); if (!r.ok) { KG.say(r.why === 'badet' ? L.badIgen : B.siger); return; }
      SND.stort(); const p = W2S(KG.SOE_PLADS.badebro[0], KG.SOE_PLADS.badebro[1]); blad(r.blade, p[0], p[1] - 100); FX.pop(p[0], p[1] - 40, '#bfe6ff');
      KG.say(r.vinter ? L.vinterbad : L.bad + ' ' + L.badVoksen); KG.save(); return;
    }
    if (B.type === 'soenatur') {
      if (id === 'flagermus') KG.trigger('soe_flagermus');
      const r = SIM.soeNaturHent(st, id, now), p = W2S(KG.SOE_PLADS[id][0], KG.SOE_PLADS[id][1]);
      if (r.ok) { blad(1, p[0], p[1] - 120); KG.say(L.blade); KG.save(); } else KG.say(B.siger);
    }
  }
  function hent(id, x, y) { if (KG.G && KG.G.prodHent) { const r = KG.G.prodHent(id); if (r && r.ok) SND.fanget(); } }
  function tapSiv(i, sx, sy) {
    const st = KG.st, now = KG.now(), v = SIM.sivView(st, i, now);
    if (!v.klar) { KG.say(L.sivVokser); return; }
    const r = SIM.soeSiv(st, i, now); if (!r.ok) return; SND.rasl(); sale(r.ud, sx, sy - 120); KG.trigger('soe_siv'); KG.say(L.siv); KG.save();
  }
  function tapPil(i, sx, sy) {
    const st = KG.st, now = KG.now(), v = SIM.pilView(st, i, now);
    if (!v.klar) { KG.say(L.pilVokser); return; }
    const r = SIM.soePil(st, i, now); if (!r.ok) return; SND.rasl(); sale(r.ud, sx, sy - 140); KG.say(L.pil); KG.save();
  }
  function tapAffald(i, sx, sy) { const r = SIM.soeAffald(KG.st, i, KG.now()); if (!r.ok) return; SND.plask(); FX.pop(sx, sy, '#bfe6ff'); blad(r.blade, sx, sy); KG.say(r.blade ? KG.SOE_GAEST.affald.blad : KG.SOE_GAEST.affald.samlet); KG.save(); }
  function jag(sx, sy) { const r = SIM.soeJag(KG.st, KG.now()); if (!r.ok) return; SND.fugl(); FX.pop(sx, sy - 60, '#fff'); KG.say(KG.SOE_GAEST[r.id].vaek); if (r.id === 'mink') KG.trigger('soe_mink'); KG.save(); }
  function tapOdder(sx, sy) { const r = SIM.soeOdder(KG.st, KG.now()); SND.plask(); blad(r.blade, sx, sy); KG.say(KG.SOE_GAEST.odder.hej); KG.trigger('soe_odder'); SO.odder = null; KG.save(); }
  function hjem() { KG.sfx.tap(); KG.say(L.hjem); KG.go('gaard', { area: 'gaarden' }); }
  SO.tap = { hus: tapHus, siv: tapSiv, pil: tapPil, toem, saet, jag, hjem };

  KG.screen('soe', {
    wide: true,
    enter() {
      const st = KG.st; SIM.soeSikr(st, KG.now());
      if (!SIM.soeAaben(st)) { KG.go('gaard', { area: 'gaarden' }); return; }
      KG.countersReset(); FX.clear(); SO.fling = null; SO.odder = null; CAM.tz = null;
      if (!SO.var) { CAM.z = S.zstart; CAM.cx = 1250; CAM.cy = 1050; SO.var = 1; }
      clampCam(); st.soe.besoeg++;
      KG.say(st.soe.besoeg === 1 ? L.aaben : L.ankomst);
      KG.trigger('soe_aaben');
      /* V3.11: Ottos guide første gang ved søen (guide.js). Testene slår den fra med KG_GUIDE = false */
      if (KG.GUIDE && window.KG_GUIDE !== false) KG.GUIDE.queue('soeen');
    },
    leave() { KG.save(); },
    update(dt) {
      const st = KG.st, now = KG.now();
      for (const e of SIM.bygTjek(st, now)) { const B = KG.BYG[e.id]; KG.sfx.koeb(); if (!KG.top()) KG.say(B.bestemt + ' er færdig.'); KG.save(); }
      for (const e of SIM.soeTick(st, now, dt)) {
        if (e.type === 'gaest_kommer') { KG.sfx.lus(); if (!KG.top()) KG.say(KG.SOE_GAEST[e.id].kommer); }
        else if (e.type === 'gaest_tog') { KG.sfx.laast(); KG.say(KG.SOE_GAEST[e.id].tog); KG.save(); }
        else if (e.type === 'odder' && !SO.odder) SO.odder = { t0: KG.time, a0: Math.random() * 6.28 };
      }
      if (KG.GUIDE) KG.GUIDE.update(dt);
      FX.update(dt);
      if (SO.fling && !SO.holder) { const v = SO.fling, x0 = CAM.cx, y0 = CAM.cy; CAM.cx -= v[0] * dt / CAM.z; CAM.cy -= v[1] * dt / CAM.z; clampCam(); if (CAM.cx === x0) v[0] = 0; if (CAM.cy === y0) v[1] = 0; const k = Math.pow(0.04, dt); v[0] *= k; v[1] *= k; if (Math.hypot(v[0], v[1]) < 30) SO.fling = null; }
      if (CAM.tz != null) { const z = CAM.z + (CAM.tz - CAM.z) * Math.min(1, dt * 9); zoomAt(KG.LW / 2, KG.H / 2, z / CAM.z); if (Math.abs(CAM.z - CAM.tz) < 0.005) CAM.tz = null; }
      /* V3.11: Ottos guide kan glide kameraet hen til det, han peger på (SOE.kigPaa) */
      if (CAM.tc && !SO.holder) { const f = Math.min(1, dt * 5); CAM.cx += (CAM.tc[0] - CAM.cx) * f; CAM.cy += (CAM.tc[1] - CAM.cy) * f; clampCam(); if (Math.hypot(CAM.tc[0] - CAM.cx, CAM.tc[1] - CAM.cy) < 4) CAM.tc = null; } else if (SO.holder) CAM.tc = null;
      SO.dirty += dt; if (SO.dirty > 6) { SO.dirty = 0; KG.save(); }
      /* nyt niveau: vis det, når der er ro */
      if (st._nye && st._nye.length && !KG.top() && !KG.fading && !FX.busy && !SO.holder) KG.open(LAG.niveau(st._nye.shift()));
    },
    draw(ctx, t) {
      const st = KG.st, LW = KG.LW;
      clampCam();
      drawWorld(ctx, t);
      KG.counters(ctx, 0.016);
      KG.niveauPille(ctx, 'Alt, du gør ved søen og på gården, giver erfaring.');   // V3.16: som på gården
      KG.soundBtn(ctx, LW - 230, 84, 56);
      KG.btn(ctx, LW - 88, 84, 56, 'gear', () => KG.open(LAG.indstil()), 'indstillinger');
      KG.btn(ctx, LW - 76, 300, 46, 'zoomind', () => { CAM.tz = KG.clamp((CAM.tz || CAM.z) * 1.4, zmin(), S.zmax); }, 'zoom_ind', { disabled: CAM.z >= S.zmax - 0.01 });
      KG.btn(ctx, LW - 76, 410, 46, 'zoomud', () => { CAM.tz = KG.clamp((CAM.tz || CAM.z) / 1.4, zmin(), S.zmax); }, 'zoom_ud', { disabled: CAM.z <= zmin() + 0.01 });
      /* til gården: stor knap med huset nederst til venstre */
      KG.pillBtn(ctx, 30, 930, 330, 100, 'Til gården', hjem, 'til_gaarden', { gold: true, size: 38, art: { name: 'icon', params: { kind: 'home' } } });
      KG.btn(ctx, LW - 550, 978, 66, 'lade', () => KG.open(LAG.lade()), 'laden', { gold: false });
      KG.btn(ctx, LW - 850, 978, 66, 'blank', () => { KG.sfx.tap(); KG.go('soe_skov'); }, 'knap_skov', { gold: true }); if (!ikonB(ctx, 'skov_sav', LW - 850, 978, 104)) KG.putFit(ctx, 'item', { kind: 'stamme' }, LW - 850, 978, 80, 80);
      KG.btn(ctx, LW - 700, 978, 66, 'blank', () => { KG.sfx.tap(); KG.go('soe_braende'); }, 'knap_braende', { gold: true }); if (!ikonB(ctx, 'ikon_oekse', LW - 700, 978, 92)) KG.putFit(ctx, 'item', { kind: 'braende' }, LW - 700, 978, 80, 80);
      KG.btn(ctx, LW - 400, 978, 66, 'blank', () => { KG.sfx.tap(); KG.go('soe_fisk'); }, 'knap_fisk', { gold: true }); if (!ikonB(ctx, 'ikon_fiskestang', LW - 400, 978, 92)) KG.putFit(ctx, 'soe_fisk', { art: 'aborre' }, LW - 400, 978, 96, 60);
      KG.btn(ctx, LW - 244, 978, 66, 'blank', () => { KG.sfx.tap(); KG.go('soe_svamp'); }, 'knap_svamp', { gold: true }); if (!ikonB(ctx, 'ikon_svampekurv', LW - 244, 978, 92)) KG.putFit(ctx, 'soe_svamp', { art: 'kantarel' }, LW - 244, 978, 70, 80);
      KG.btn(ctx, LW - 88, 978, 66, 'map', () => KG.go('kort'), 'kort');
      FX.draw(ctx);
      if (KG.GUIDE && KG.GUIDE.active()) KG.GUIDE.draw(ctx, t);
    },
    tapFree() { if (SO.fling) SO.fling = null; },
    canDrag() { return true; },
    drag(dx, dy) {
      const nowp = performance.now(); CAM.tz = null; SO.fling = null; SO.holder = true;
      CAM.cx -= dx / CAM.z; CAM.cy -= dy / CAM.z; clampCam();
      if (nowp - SO.knibAt < 250) { SO.spor = []; return; }
      (SO.spor = SO.spor.filter((q) => nowp - q[2] < 120)).push([dx, dy, nowp]);
    },
    dragEnd() {
      SO.holder = false; const sp = SO.spor.filter((q) => performance.now() - q[2] < 120); SO.spor = [];
      if (sp.length < 2) return;
      const ms = Math.max(16, sp[sp.length - 1][2] - sp[0][2]), vx = sp.reduce((a, q) => a + q[0], 0) / ms * 1000, vy = sp.reduce((a, q) => a + q[1], 0) / ms * 1000;
      if (Math.hypot(vx, vy) > 300) SO.fling = [KG.clamp(vx, -4000, 4000), KG.clamp(vy, -4000, 4000)];
    },
    pinch(f, x, y) { SO.knibAt = performance.now(); CAM.tz = null; zoomAt(x, y, f); },
    wheel(dy, x, y) { CAM.tz = null; zoomAt(x, y, Math.exp(-dy * 0.0015)); },
    key(k) {
      if (k === 'Escape' || k === 'h') hjem();
      else if (k === 'f') KG.go('soe_fisk'); else if (k === 's') KG.go('soe_svamp');
      else if (k === '+' || k === '=') CAM.tz = KG.clamp((CAM.tz || CAM.z) * 1.4, zmin(), S.zmax);
      else if (k === '-') CAM.tz = KG.clamp((CAM.tz || CAM.z) / 1.4, zmin(), S.zmax);
      else if (k === 'ArrowLeft') { CAM.cx -= 200 / CAM.z; clampCam(); } else if (k === 'ArrowRight') { CAM.cx += 200 / CAM.z; clampCam(); }
      else if (k === 'ArrowUp') { CAM.cy -= 200 / CAM.z; clampCam(); } else if (k === 'ArrowDown') { CAM.cy += 200 / CAM.z; clampCam(); }
      else return false;
    }
  });
  /* til testene: flyv kameraet hen til et sted på lærredet */
  SO.kig = (x, y, z) => { if (z) CAM.z = z; CAM.cx = x; CAM.cy = y; clampCam(); };
})();
