/* ============================================================
   KLØVERGÅRDEN · screens/lag.js
   Lagene, der lægger sig oven på en skærm: så-menuen, markens
   status, butikken, Vidste du-kort, bogen,
   indstillinger (før pause), køb af område og et ja/nej-spørgsmål.
   Hvert lag er {draw(ctx, t), key(k), tapFree()} og åbnes med KG.open.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM, FX = KG.FX, COL = KG.COL;
  const LAG = KG.LAG = {};
  const tut = () => KG.TUT && KG.TUT.active();
  const closeBtn = (ctx, x, y, layer, name) => KG.btn(ctx, x, y, 46, 'close', () => KG.close(layer), name || 'luk');
  /* v0.32 (Kaspers ønske 13/12): introen til et sted (laden, husene, butikken ...) siges kun første gang.
     Derefter kun det, der er nyt lige nu (fx at laden er fuld). Trykker man på overskriften, siges introen igen */
  const INTRO = {};
  KG.intro = (key, tekst, titel, nu) => {
    const st = KG.st; if (titel) INTRO[titel] = tekst + (nu ? ' ' + nu : '');
    if (!st.sete['intro_' + key]) { st.sete['intro_' + key] = 1; KG.say(tekst + (nu ? ' ' + nu : '')); return true; }
    if (nu) KG.say(nu);
    return false;
  };
  const title = (ctx, x, y, s, size) => {
    ui.text(ctx, x, y, s, size || 60, { fill: COL.ink, weight: 700 });
    if (INTRO[s]) { const w = Math.max(200, s.length * (size || 60) * 0.56), h = (size || 60) * 1.1; KG.Z(x - w / 2, y - h / 2, w, h, () => { KG.sfx.tap(); KG.say(INTRO[s]); }, 'titel_intro'); }
  };
  /* v0.33: et svar kan være et stort tal i stedet for et billede (art: { stor: '21' }) */
  const art = (ctx, a, cx, cy, w, h, o) => {
    if (KG.SPM && KG.SPM.er(a)) return KG.SPM.tegn(ctx, a, cx, cy, w, h);
    if (a && a.stor) { const t = String(a.stor), sz = Math.min(h * 0.62, w * 1.7 / Math.max(1.2, t.length)); ui.text(ctx, cx, cy + sz * 0.05, t, sz, { fill: COL.green, weight: 800 }); return true; }
    return a && a.name ? KG.putFit(ctx, a.name, a.params || {}, cx, cy, w, h, o) : false;
  };

  /* ---------- så-menuen: vælg afgrøde, og derefter sort, med billeder, pris og info ---------- */
  /* hvornår låses en afgrøde op? Kort tekst til kortet og en sætning til oplæsning */
  const unlockTxt = (st, id) => {
    const u = SIM.cropUnlock(st, id), navn = KG.CROPS[id].navn;
    /* v0.28: tomater og jordbær kommer med drivhuset */
    if (!u && KG.BYG.drivhus && KG.BYG.drivhus.afgroeder.includes(id)) return { kort: 'Drivhus', say: navn + ' kan du dyrke, når du har renoveret drivhuset. Det kan du fra niveau ' + KG.BYG.drivhus.niveau + '.' };
    if (!u) return { kort: 'Låst', say: navn + ' er låst.' };
    return { kort: 'Niveau ' + u.niveau, say: navn + ' får du på niveau ' + u.niveau + '. Du er på niveau ' + st.niveau + '.', u };
  };
  /* v0.13: hvad koster det at så? Egen såsæd fra laden er gratis, købt er dyr */
  const saaKost = (st, id, so) => {
    const c = KG.CROPS[id], egen = !tut() && !!c.saeg && SIM.har(st, SIM.vareOf(id, so)) >= c.saeg;
    const pris = egen ? 0 : tut() || !c.saeg ? SIM.froeOf(id, so) : Math.round(SIM.froeOf(id, so) * SIM.koebX(c));
    return { egen, pris, kan: egen || tut() || st.moenter >= pris };
  };
  const sortUdb = (id, so) => Math.max(1, Math.round(KG.CROPS[id].udbytte * (so && so.udbytte || 1)));
  /* V3.01 del A (forslag 2): spiltid og rigtig tid side om side. "Gulerødder. En time her. Cirka 3 måneder i virkeligheden." */
  const stort = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : '');
  KG.rigtigSig = (navn, sek, rigtig) => (rigtig ? (navn ? navn + '. ' : '') + stort(sigTid(Math.round(sek))) + ' her. ' + stort(rigtig) + ' i virkeligheden.' : '');
  /* kalenderen og den rigtige tid som en lille linje (venstrestillet fra x) */
  KG.rigtigLinje = (ctx, x, y, rigtig, size, maxW, o) => {
    if (!rigtig) return; o = o || {}; const isz = size * 1.6;
    KG.putFit(ctx, 'icon', { kind: 'kalender' }, x + isz / 2, y, isz, isz);
    ui.text(ctx, x + isz + 10, y + 2, stort(rigtig), size, { fill: o.fill || COL.soft, anchor: 'left', weight: 600, fit: maxW ? maxW - isz - 10 : undefined });
    if (o.say) KG.Z(x - 6, y - isz / 2 - 6, Math.min(maxW || 600, isz + 20 + ui.measure(ctx, stort(rigtig), size, 600)), isz + 12, () => { KG.sfx.tap(); KG.say(o.say); }, o.zone || 'rigtig');
  };
  KG.rigtigMidt = (ctx, cx, y, rigtig, size, maxW, o) => {
    if (!rigtig) return; const isz = size * 1.6, tw = Math.min(maxW ? maxW - isz - 10 : 1e9, ui.measure(ctx, stort(rigtig), size, 600));
    KG.rigtigLinje(ctx, cx - (isz + 10 + tw) / 2, y, rigtig, size, maxW, o);
  };
  /* V3.01 del A: så-menuen har sider, når der er mere end 8 afgrøder. Siden huskes, til spillet lukkes */
  const SAA_PR_SIDE = 8;
  let saaSide = 0;
  LAG.saa = (target) => {
    const isStrip = target.type === 'strip';
    const L = {
      name: 'saa', target, valg: null, info: null,
      enter() { if (tut()) { KG.say(isStrip ? 'Blomsterstriben. Tryk for at så blomster.' : 'Hvad vil du så?'); return; } KG.intro(isStrip ? 'stribe' : 'saa', isStrip ? 'Blomsterstriben. Tryk for at så blomster.' : 'Hvad vil du så?', isStrip ? 'Blomsterstribe' : 'Hvad vil du så?'); },
      pick(id) {
        const st = KG.st, c = KG.CROPS[id], open = tut() || isStrip || SIM.cropOpen(st, id);
        const can = open && (tut() || minKost(st, id).kan) && (!tut() || KG.TUT.allow('crop', id));
        if (!open) { KG.sfx.laast(); L.info = id; KG.say(unlockTxt(st, id).say); return; }
        if (!can) { KG.sfx.laast(); KG.say(tut() ? KG.TUT.hint() : 'Du har ikke mønter nok til ' + c.navn.toLowerCase() + '.'); return; }
        /* i øvebanen og i blomsterstriben sås der med det samme. Ellers vælger man sort bagefter */
        if (tut() || isStrip || !KG.SORTER[id]) { const r = isStrip ? KG.G.sowStrip(target.id) : KG.G.sow(target.id, id); if (r.ok) KG.close(L); return; }
        L.valg = id; L.info = null; L.t0 = KG.time; KG.say(c.navn + '. Vælg en sort.');
      },
      pickSort(so) {
        const st = KG.st, id = L.valg;
        if (!saaKost(st, id, so).kan) { KG.sfx.laast(); KG.say('Du har ikke mønter nok til ' + so.navn.toLowerCase() + '.'); return; }
        st.valg[id] = so.id;
        const r = KG.G.sow(target.id, id); if (r.ok) KG.close(L);
      },
      back() { L.valg = null; L.info = null; KG.say('Hvad vil du så?'); },
      /* træk et frø ud af menuen og hen over markerne (sortskortet eller afgrødens kort) */
      press(x, y) {
        if (tut() || isStrip) return false;
        const st = KG.st, zs = KG.zones();
        for (let i = zs.length - 1; i >= 0; i--) {
          const z = zs[i], lx = x - (z.ox || 0); if (lx < z.x || lx >= z.x + z.w || y < z.y || y >= z.y + z.h) continue;
          let crop = null, so = null;
          if (L.valg && z.name.startsWith('sort_') && KG.SORT[z.name.slice(5)]) { so = KG.SORT[z.name.slice(5)]; crop = so.crop; }
          else if (!L.valg && z.name.startsWith('saa_')) { crop = z.name.slice(4); so = SIM.valgtSort(st, crop); }
          if (!crop || !KG.SORTER[crop] || !SIM.cropOpen(st, crop) || !saaKost(st, crop, so).kan) return false;
          L.trak = { crop, so, i: false }; return true;
        }
        return false;
      },
      toolMove(x, y) {
        const d = L.trak; if (!d) return;
        if (!d.i) {
          d.i = true; const st = KG.st; st.valg[d.crop] = d.so.id;
          KG.G.dragStart('saa', { crop: d.crop, sort: d.so.id });
          if (KG.G.sow(target.id, d.crop).ok) KG.G.drag.n++;
          KG.close(L);
        }
        KG.G.dragMove(x, y);
      },
      toolEnd() { if (L.trak && L.trak.i) KG.G.dragEnd(); L.trak = null; },
      showInfo(id) {
        L.info = id; const c = KG.CROPS[id], st = KG.st, open = isStrip || SIM.cropOpen(st, id);
        const rt = open && !tut() ? KG.rigtigSig(c.navn, minDur(st, id) / 1000, c.rigtig) : '';
        KG.say(rt ? rt + ' ' + c.info + (isStrip ? '' : taalTxt(SIM.taalAfgroede(id))) : isStrip ? c.navn + '. ' + c.info : c.navn + '. ' + c.info + taalTxt(SIM.taalAfgroede(id)));
      },
      sider() { return isStrip || tut() ? 1 : Math.ceil(KG.CROP_ORDER.length / SAA_PR_SIDE); },
      /* V3.06: i øvebanen vises kun kløver og hvede. Før stod alle afgrøder på én lang række, og kløveren lå uden for skærmen */
      ids() { if (isStrip) return ['blomst']; if (tut()) return KG.TUT.menuIds ? KG.TUT.menuIds() : ['kloever', 'korn']; const n = L.sider(), sd = Math.min(saaSide, n - 1); return n > 1 ? KG.CROP_ORDER.slice(sd * SAA_PR_SIDE, sd * SAA_PR_SIDE + SAA_PR_SIDE) : KG.CROP_ORDER; },
      side(d) { const n = L.sider(); if (n < 2) return; saaSide = (Math.min(saaSide, n - 1) + d + n) % n; L.info = null; KG.sfx.tap(); },
      draw(ctx, t) { if (L.valg) L.drawSort(ctx, t); else L.drawCrops(ctx, t); },
      drawCrops(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), ids = L.ids(), n = ids.length, sider = L.sider(), nL = sider > 1 ? SAA_PR_SIDE : n;   /* V3.01: alle sider har samme mål */
        const cw = nL > 6 ? 214 : nL > 4 ? 280 : 300, gap = nL > 6 ? 14 : nL > 4 ? 24 : 34, pw = Math.max(tut() ? 1200 : 980, nL * cw + (nL - 1) * gap + 120), px = (KG.W - pw) / 2, ch = isStrip ? 400 : 450;
        const ph = 150 + ch + (isStrip || tut() ? 110 : 150), py = Math.max(16, (KG.H - ph) / 2 - 10) + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L));
        ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {});
        KG.Z(px, py, pw, ph, () => {}, 'panel');
        title(ctx, KG.W / 2, py + 74, isStrip ? 'Blomsterstribe' : 'Hvad vil du så?', 58);
        if (!isStrip) { const p = st.plots[target.id]; ui.wormbar(ctx, px + pw - 230, py + 76, p.soil, 200); }
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        const x0 = (KG.W - (nL * cw + (nL - 1) * gap)) / 2, cy = py + 140;
        ids.forEach((id, i) => {
          const c = KG.CROPS[id], x = x0 + i * (cw + gap), p = isStrip ? null : st.plots[target.id], L2 = isStrip ? null : KG.SORTER[id];
          const open = tut() || isStrip || SIM.cropOpen(st, id), mk = isStrip ? { egen: false, pris: c.froe, kan: st.moenter >= c.froe } : minKost(st, id), froe = mk.pris;
          const can = open && (tut() || mk.kan) && (!tut() || KG.TUT.allow('crop', id));
          const same = p && p.last === id && id !== 'kloever', boost = p && p.boost && id !== 'kloever';
          ctx.save(); if (!can) ctx.globalAlpha *= open ? 0.45 : 0.55;
          ui.card(ctx, x, cy, cw, ch, { selected: L.info === id, green: open && (boost || id === 'kloever') });
          KG.putFit(ctx, 'item', { kind: id }, x + cw / 2, cy + 100, Math.min(150, cw - 60), 150, open ? null : { alpha: 0.55 });
          ui.text(ctx, x + cw / 2, cy + 206, c.navn, 42, { fill: COL.ink, weight: 600, fit: cw - 24 });
          if (open) {
            const ty = isStrip ? cy + 268 : cy + 280;
            if (mk.egen) { KG.putFit(ctx, 'icon', { kind: 'lade' }, x + cw / 2 - 50, ty, 50, 50); ui.text(ctx, x + cw / 2 + 20, ty + 2, 'Egen', 34, { fill: COL.green, weight: 700 }); }
            else KG.price(ctx, x + cw / 2, ty, { moenter: froe }, 38, { plain: can });
            ui.timer(ctx, x + cw / 2, ty + 58, KG.durLabel(minDur(st, id)));
            /* v0.25: hvad afgrøden tåler af vejr (frost, tørke, regn, storm) */
            if (!isStrip && !tut() && KG.taalIkoner) { const tl = SIM.taalAfgroede(id); if (tl.length) KG.taalIkoner(ctx, tl, x + cw / 2, cy + ch - 46, tl.length > 3 ? 40 : 46); }
          }
          ctx.restore();
          if (!open) {
            /* låst: hvornår kommer den? */
            const ut = unlockTxt(st, id);
            ui.lock(ctx, x + cw / 2, cy + 100, 54);
            ui.pill(ctx, x + 16, cy + 252, cw - 32, 70, { gold: !!(ut.u && ut.u.om <= 1) });
            if (ut.u) KG.putFit(ctx, 'icon', { kind: 'star' }, x + 58, cy + 287, 52, 52);
            ui.text(ctx, x + cw / 2 + (ut.u ? 20 : 0), cy + 289, ut.kort, 32, { fill: COL.ink, weight: 700 });
            if (ut.u) {
              KG.lines(ctx, x + cw / 2, cy + 370, ut.u.om === 1 ? 'Næste niveau' : 'Om ' + ut.u.om + ' niveauer', 28, cw - 40, { fill: COL.soft, weight: 600, lh: 1.1 });
              const nf = SIM.niveauInfo(st), bw = cw - 80, bx = x + 40, by = cy + ch - 30;
              ctx.fillStyle = 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.roundRect(bx, by - 7, bw, 14, 7); ctx.fill();
              ctx.fillStyle = '#7fb6ff'; ctx.beginPath(); ctx.roundRect(bx, by - 7, Math.max(14, bw * nf.frac), 14, 7); ctx.fill();
            }
          } else if (same) { ui.warn(ctx, x + cw - 34, cy + 36, 30); KG.putFit(ctx, 'item', { kind: 'regnorm' }, x + 46, cy + 40, 56, 56, { alpha: 0.9 }); }
          else if (boost) KG.putFit(ctx, 'icon', { kind: 'star' }, x + cw - 40, cy + 40, 64, 64);
          else if (c.bestoev) KG.putFit(ctx, 'bee', {}, x + cw - 44, cy + 44, 60, 50);
          if (open && L2 && !tut() && L2.some((so) => !st.sorter[so.id])) ui.badge(ctx, x + cw - 44, cy + 150, 'Ny', 20);
          KG.Z(x, cy, cw, ch, () => L.pick(id), 'saa_' + id);
          if (!tut()) KG.btn(ctx, x + 34, cy + 34, 24, 'info', () => L.showInfo(id), 'info_' + id, { pad: 12 });
        });
        /* infolinjen under kortene */
        const iy = cy + ch + 56, iw = sider > 1 ? pw - 420 : pw - 120;
        if (!tut()) {
          if (L.info && (isStrip || SIM.cropOpen(st, L.info))) {
            /* V3.01 del A: den rigtige tid med en kalender under teksten */
            KG.lines(ctx, KG.W / 2, iy, KG.CROPS[L.info].info, 32, iw, { fill: COL.ink, weight: 500, lh: 1.15 });
            if (KG.CROPS[L.info].rigtig) KG.rigtigMidt(ctx, KG.W / 2, iy + 62, KG.CROPS[L.info].rigtig + ' i virkeligheden', 30, iw, { fill: COL.green });
          }
          else if (L.info) KG.lines(ctx, KG.W / 2, iy, unlockTxt(st, L.info).say, 32, iw, { fill: COL.ink, weight: 500, lh: 1.15 });
          else ui.text(ctx, KG.W / 2, iy, 'Tryk på i for at høre om afgrøden. Træk et frø hen over markerne for at så flere.', 32, { fill: COL.soft, weight: 500, fit: iw });
          /* V3.01 del A: flere sider. Pilene står i hver side under kortene, og prikkerne viser, hvor man er */
          if (sider > 1) {
            const sd = Math.min(saaSide, sider - 1);
            KG.btn(ctx, px + 130, iy + 20, 46, 'back', () => L.side(-1), 'saaside_tilbage', { quiet: true });
            KG.btn(ctx, px + pw - 130, iy + 20, 54, 'next', () => L.side(1), 'saaside_frem', { quiet: true, gold: true });   // V3.11: guld og større, så den er let at se (en tester fandt ikke porre)
            for (let k = 0; k < sider; k++) { ctx.fillStyle = k === sd ? COL.green : 'rgba(90,52,24,.28)'; ctx.beginPath(); ctx.arc(KG.W / 2 + (k - (sider - 1) / 2) * 34, py + 118, 10, 0, 7); ctx.fill(); }
          }
        }
        if (!isStrip && !tut() && st.kompost > 0) {
          const p = st.plots[target.id], ok = p.soil < 1;
          KG.pillBtn(ctx, px + 60, py + 40, 250, 72, st.kompost + ' stk.', () => { KG.G.compost(target.id); }, 'kompost', { gold: ok, disabled: !ok, art: { name: 'compost', params: {} }, size: 34 });
        }
        ctx.globalAlpha = 1;
      },
      /* trin 2: vælg sort. To store kort side om side */
      drawSort(ctx, t) {
        const st = KG.st, id = L.valg, c = KG.CROPS[id], sorts = KG.SORTER[id], n = sorts.length, cur = SIM.valgtSort(st, id);
        const cw = 560, gap = 50, ch = 650, pw = n * cw + (n - 1) * gap + 140, ph = 150 + ch + 50, px = (KG.W - pw) / 2, py = Math.max(16, (KG.H - ph) / 2 - 10);
        const s = Math.min(1, (KG.time - (L.t0 || 0)) * 6);
        KG.dim(ctx, 0.45, () => KG.close(L));
        ui.panel(ctx, px, py, pw, ph, {});
        KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + 50, py + 70, 40, 'back', () => L.back(), 'sort_tilbage');
        KG.putFit(ctx, 'item', { kind: id }, px + 160, py + 70, 90, 90);
        title(ctx, KG.W / 2, py + 74, c.navn + ': vælg sort', 56);
        closeBtn(ctx, px + pw - 30, py + 30, L);
        const x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 140 + (1 - s) * 40;
        ctx.save(); ctx.globalAlpha = s;
        sorts.forEach((so, i) => {
          const x = x0 + i * (cw + gap), sk = saaKost(st, id, so), froe = sk.pris, can = sk.kan, vare = so.vare || id, udb = sortUdb(id, so), ny = !st.sorter[so.id];
          const img = so.vare || so.id;   /* v0.25: hver sort sit eget billede (de to kålsorter så ens ud) */
          ctx.save(); if (!can) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x, cy, cw, ch, { selected: so === cur, green: false });
          KG.putFit(ctx, 'item', { kind: img }, x + cw / 2, cy + 105, 160, 160);
          ui.text(ctx, x + cw / 2, cy + 220, so.navn, 46, { fill: COL.ink, weight: 700 });
          /* tid, høst og pris som billeder */
          ui.timer(ctx, x + cw / 2 - 130, cy + 290, KG.durLabel(SIM.dur(st, id, so.id)));
          KG.putFit(ctx, 'item', { kind: img }, x + cw / 2 + 70, cy + 290, 54, 54);
          ui.text(ctx, x + cw / 2 + 106, cy + 293, 'x ' + udb, 36, { fill: COL.ink, anchor: 'left', weight: 700 });
          if (sk.egen) { KG.putFit(ctx, 'icon', { kind: 'lade' }, x + cw / 2 - 150, cy + 360, 54, 54); ui.text(ctx, x + cw / 2 + 20, cy + 362, 'Egen såsæd: ' + SIM.har(st, vare), 34, { fill: COL.green, weight: 700 }); }
          else KG.price(ctx, x + cw / 2, cy + 360, { moenter: froe }, 38, { plain: can });
          /* v0.25: vejret, sorten tåler, som ikoner */
          const tl = SIM.taalListe(id, so.id);
          if (tl.length && KG.taalIkoner) KG.taalIkoner(ctx, tl, x + cw / 2, cy + 420, 56, { gap: 12 });
          /* V3.01 del A: den rigtige tid med en kalender */
          const rg = KG.rigtigOf(id, so.id), ry = cy + (tl.length ? 488 : 430);
          if (rg) KG.rigtigMidt(ctx, x + cw / 2, ry, rg, 30, cw - 60, { fill: COL.green });
          KG.lines(ctx, x + cw / 2, ry + 34, so.info, 30, cw - 70, { fill: COL.soft, weight: 500, lh: 1.15, top: true });
          ctx.restore();
          if (ny) { ui.badge(ctx, x + cw - 60, cy + 44, 'Ny', 22); KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, x + cw - 60, cy + 104, 50, 50); ui.text(ctx, x + cw - 60, cy + 140, '+' + KG.REGLER.nySort, 24, { fill: COL.ink, weight: 700 }); }
          KG.Z(x, cy, cw, ch, () => L.pickSort(so), 'sort_' + so.id);
          KG.btn(ctx, x + 40, cy + 40, 26, 'info', () => { const rt = KG.rigtigSig(so.navn, SIM.dur(st, id, so.id) / 1000, KG.rigtigOf(id, so.id)); KG.say((rt ? rt + ' ' : so.navn + '. ') + so.info + taalTxt(SIM.taalListe(id, so.id)) + (ny ? ' Første høst giver et kløverblad.' : '')); }, 'info_' + so.id, { pad: 12 });
        });
        ctx.restore();
      },
      key(k) {
        if (k === 'Escape' && !tut()) { if (L.valg) L.back(); else KG.close(L); }
        else if (L.valg) { const so = KG.SORTER[L.valg][+k - 1]; if (so) L.pickSort(so); }
        else if (k === 'ArrowRight' || k === 'ArrowLeft') L.side(k === 'ArrowRight' ? 1 : -1);
        else if (k >= '1' && k <= '8') { const id = L.ids()[+k - 1]; if (id) L.pick(id); }
      }
    };
    return L;
  };
  /* billigste måde at så afgrøden på lige nu: egen såsæd, ellers den billigste sort */
  /* v0.25: "Tåler frost og storm." */
  const TAALORD = { frost: 'frost', hede: 'tørke', regn: 'meget regn', storm: 'storm' };
  const taalTxt = (l) => { if (!l || !l.length) return ''; const o = l.map((v) => TAALORD[v]); return ' Tåler ' + (o.length > 1 ? o.slice(0, -1).join(', ') + ' og ' + o[o.length - 1] : o[0]) + '.'; };
  const minKost = (st, id) => { const L = KG.SORTER[id] || [null], ks = L.map((so) => saaKost(st, id, so)); return ks.find((k) => k.egen) || ks.sort((a, b) => a.pris - b.pris)[0]; };
  const minDur = (st, id) => { const L = KG.SORTER[id]; return L ? Math.min.apply(null, L.map((so) => SIM.dur(st, id, so.id))) : SIM.dur(st, id); };

  /* ---------- markens status, mens noget vokser ---------- */
  LAG.mark = (id) => {
    const L = {
      lusHjaelp() { const st = KG.st, now = KG.now(), har = SIM.mariehoens(st, now), skal = SIM.lusBehov(st);
        return 'Bladlus! Du har ' + har + ' mariehøns, og der skal ' + skal + ' til. Mariehønsene bor i blomsterstriberne og i insekthotellet. Så blomster i striberne, eller køb et insekthotel i butikken.' + ((st.power.mariehoens || 0) > 0 ? ' Du kan også bruge din æske med mariehøns.' : ''); },
      name: 'mark', id,
      enter() { const st = KG.st, p = st.plots[id], c = p.crop && KG.CROPS[p.crop]; if (p.crop) KG.say(p.sick ? L.lusHjaelp() : c.navn + '.' + (c.flerAar && !p.gen ? ' Det første år venter man. Så bliver planten stærk.' : '') + (p.traet ? ' Jorden er træt.' : '')); },
      draw(ctx, t) {
        const st = KG.st, p = st.plots[id], now = KG.now(), v = SIM.plotView(st, p, now), s = KG.slideIn(L, t);
        if (!v.crop || v.ready) { KG.close(L); return; }
        const pw = 1100, ph = p.sick ? 760 : 600, px = (KG.W - pw) / 2, py = (p.sick ? 160 : 240) + (1 - s) * 60, c = KG.CROPS[v.crop];
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        const so = KG.SORT[p.sort];
        KG.putFit(ctx, 'item', { kind: so ? (so.vare || so.id) : v.crop }, px + 150, py + 130, 170, 170);
        ui.text(ctx, px + 270, py + 100, c.navn, 60, { fill: COL.ink, anchor: 'left', weight: 700 });
        if (so) ui.text(ctx, px + 270 + ui.measure(ctx, c.navn, 60, 700) + 24, py + 106, so.navn, 38, { fill: COL.soft, anchor: 'left', weight: 600 });
        KG.btn(ctx, px + pw - 110, py + 30, 30, 'info', () => KG.say(c.info + (so ? ' ' + so.navn + ': ' + so.info : '')), 'info_mark', { pad: 12 });
        ui.timer(ctx, px + 380, py + 178, SIM.clock(v.left));
        ui.wormbar(ctx, px + pw - 210, py + 178, p.soil, 240);
        /* V3.01 del A: den rigtige tid, og for asparges: hvilket år og hvor mange høster bedet har tilbage */
        if (c.flerAar) {
          const g = p.gen || 0, foerste = !g;
          KG.rigtigLinje(ctx, px + 300, py + 236, foerste ? 'Første år. Ingen høst endnu' : 'Høst ' + (g + 1) + ' af ' + c.hoester, 30, 460, { fill: foerste ? COL.soft : COL.green });
        } else KG.rigtigLinje(ctx, px + 300, py + 236, KG.rigtigOf(v.crop, p.sort), 28, 460, { say: KG.rigtigSig(c.navn, SIM.dur(st, v.crop, p.sort) / 1000, KG.rigtigOf(v.crop, p.sort)), zone: 'rigtig_mark' });
        /* hvad kommer der ud af det? */
        const n = SIM.yieldOf(st, p, now), y = py + 300, uBier = c.bestoev && !SIM.bestoevet(st, id, now);
        ui.text(ctx, px + 90, y, 'Høst', 40, { fill: COL.soft, anchor: 'left', weight: 600 });
        for (let i = 0; i < Math.min(n, 9); i++) KG.putFit(ctx, 'item', { kind: so && so.vare ? so.vare : v.crop }, px + 250 + i * 74, y, 66, 66);
        const why = p.sick ? 'Bladlus spiser med' : p.traet ? 'Jorden er træt. Halv høst' : uBier ? 'Ingen bier. Halv høst' : p.bonus ? 'Kløveren giver ekstra' : '';
        if (why) ui.text(ctx, px + pw / 2, y + 86, why, 40, { fill: p.bonus && !p.sick && !p.traet && !uBier ? COL.green : COL.red, weight: 600 });
        else KG.lines(ctx, px + pw / 2, y + 86, c.info, 32, pw - 160, { fill: COL.soft, weight: 500, lh: 1.15 });
        let bx = px + 90; const by = py + ph - 150;
        if (p.sick) {
          /* v0.26: mariehøns er et antal. Vis, hvor mange man har, hvor mange der skal til, og hvor man får flere */
          const ok = SIM.canCure(st, id, now), har = SIM.mariehoens(st, now), skal = SIM.lusBehov(st);
          KG.pillBtn(ctx, bx, by, 400, 96, 'Mariehøns', () => { const r = KG.G.cure(id); if (r.ok) KG.close(L); else KG.say(L.lusHjaelp()); }, 'mariehoens', { gold: ok, disabled: false, art: { name: 'ladybug', params: {} }, size: 42 });
          /* rækken over knapperne: hvor mange mariehøns man har, og hvor man får flere */
          const hy = by - 80;
          ui.pill(ctx, px + 60, hy - 46, pw - 120, 92, { gold: false });
          KG.putFit(ctx, 'ladybug', {}, px + 110, hy, 60, 54);
          ui.text(ctx, px + 150, hy + 2, har + ' af ' + skal, 40, { fill: har >= skal ? COL.green : COL.red, anchor: 'left', weight: 700 });
          if (!ok) { KG.putFit(ctx, 'item', { kind: 'blomst' }, px + 330, hy, 60, 60); KG.putFit(ctx, 'insect_hotel', {}, px + 400, hy, 60, 60);
            KG.lines(ctx, px + 450, hy, 'Flere mariehøns: så blomster i striberne, og køb et insekthotel', 28, pw - 540, { fill: COL.ink, anchor: 'left', weight: 600, lh: 1.05 }); }
          else ui.text(ctx, px + 330, hy + 2, 'Nok mariehøns. Tryk på knappen', 30, { fill: COL.green, anchor: 'left', weight: 600 });
          if (!ok && (st.power.mariehoens || 0) > 0) { KG.pillBtn(ctx, bx + 430, by, 320, 96, 'Æsken', () => { const r = KG.G.usePower('mariehoens'); if (r.ok) KG.close(L); }, 'aeske_mh', { gold: true, size: 40, art: { name: 'item', params: { kind: 'mariehoens' } } }); bx += 350; }
          bx += 430;
        }
        if (st.kompost > 0) { const ok = p.soil < 1; KG.pillBtn(ctx, bx, by, 380, 96, 'Kompost ' + st.kompost, () => { KG.G.compost(id); }, 'kompost', { gold: ok, disabled: !ok, art: { name: 'compost', params: {} }, size: 42 }); }
        /* V3.01 del A: en flerårig afgrøde kan graves op, så marken kan bruges til noget andet */
        if (c.flerAar && !p.sick) KG.pillBtn(ctx, px + pw - 360, by, 300, 96, 'Grav op', () => { KG.open(LAG.spoerg('Grav aspargesbedet op? Så skal du vente forfra næste gang.', () => { KG.G.graveOp(id); })); }, 'grav_op', { gold: false, size: 40, art: { name: 'icon', params: { kind: 'hammer' } } });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- køb en mark eller en blomsterstribe mere ---------- */
  LAG.koebMark = (kind, id) => {
    const isStrip = kind === 'strip';
    const pris = () => (isStrip ? SIM.stripPrice(KG.st, id) : SIM.plotPrice(KG.st));
    const L = {
      name: 'koebmark',
      enter() { const nv = !isStrip && SIM.plotNiveau(KG.st), ok = !nv && pris() && SIM.afford(KG.st, pris()); KG.say((isStrip ? 'En blomsterstribe mere.' : 'En mark mere.') + (nv ? ' Den kan købes på niveau ' + nv + '.' : ok ? ' Tryk på køb.' : ' Du mangler lidt endnu.')); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pw = 980, ph = 600, px = (KG.W - pw) / 2, py = 230 + (1 - s) * 60, pr = pris();
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 84, isStrip ? 'Ny blomsterstribe' : 'Ny mark', 62);
        art(ctx, { name: 'plot', params: { w: 1.6, d: isStrip ? 1.3 : 1.6, soil: 0.8 } }, px + 220, py + 290, 300, 200);   // V3.02: Geminis markflade (ikke den aflange kodetegning)
        if (isStrip) art(ctx, { name: 'item', params: { kind: 'blomst' } }, px + 220, py + 270, 130, 130);
        const n = SIM.openPlots(st);
        KG.lines(ctx, px + 420, py + 240, isStrip ? 'Flere blomster giver flere kløverblade og flere m² til naturen.' : 'Mark nummer ' + (n + 1) + ' af ' + st.plots.length + '.', 40, pw - 480, { fill: COL.ink, anchor: 'left', weight: 500 });
        const nv = !isStrip && SIM.plotNiveau(st);
        if (nv) { KG.putFit(ctx, 'icon', { kind: 'star' }, px + 450, py + 360, 64, 64); ui.text(ctx, px + 500, py + 362, 'Niveau ' + nv, 50, { fill: COL.ink, anchor: 'left', weight: 700 }); }
        else if (pr) KG.price(ctx, px + 420, py + 360, pr, 52, { anchor: 'left' });
        const ok = !nv && pr && SIM.afford(st, pr);
        KG.pillBtn(ctx, KG.W / 2 - 230, py + ph - 150, 460, 106, 'Køb', () => {
          const r = isStrip ? SIM.buyStrip(st, id) : SIM.buyPlot(st, id); if (!r.ok) { KG.sfx.laast(); return; }
          KG.sfx.koeb(); KG.save(); KG.close(L);
          const c = isStrip ? KG.G.stripPt(id) : KG.G.plotPt(id); FX.pop(c[0] - KG.curOX, c[1], '#ffe27a');
          KG.say(isStrip ? 'Ny blomsterstribe. Så blomster i den.' : 'Ny mark. Tryk på den og så.');
        }, 'koeb', { gold: ok, disabled: !ok, size: 52, art: { name: 'icon', params: { kind: 'shop' } } });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- plant et frugttræ: æbletræer, og fra V3.01 også pæretræer og kirsebærtræer (to sorter af hver) ---------- */
  LAG.trae = (slot) => {
    const L = {
      name: 'trae', slot, info: null,
      enter() { KG.say(tut() ? 'Vælg et æbletræ.' : SIM.treeCount(KG.st) ? 'Vælg et træ. To sorter af samme slags giver mere frugt.' : 'Vælg et frugttræ.'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pr = SIM.treePris(st), alle = !tut();
        /* øvebanen viser kun de to æbletræer som før. Ellers tre slags med to sorter hver */
        const arter = alle ? KG.TRAE_ARTER_ORDER : ['aeble'];
        /* V3.18: figentræet har kun én sort, så kortene tælles, og de er lidt smallere, når der er fire slags */
        const nK = arter.reduce((n, aid) => n + KG.TRAE_ARTER[aid].sorter.length, 0), mange = alle && nK > 6;
        const cw = alle ? (mange ? 222 : 250) : 400, gap = alle ? (mange ? 14 : 18) : 60, agap = alle ? (mange ? 40 : 56) : 0;
        const rowW = nK * cw + (nK - arter.length) * gap + (arter.length - 1) * agap;
        const pw = alle ? Math.max(1080, rowW + 120) : 1080, ph = alle ? 760 : 700, px = (KG.W - pw) / 2, py = (alle ? 140 : 170) + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 74, alle ? 'Plant et frugttræ' : 'Plant et æbletræ', 58);
        const have = {}; st.trees.forEach((x) => { if (x.sort) have[x.sort] = (have[x.sort] || 0) + 1; });
        const ch = alle ? 470 : 440, cy = py + (alle ? 180 : 140);
        let x = (KG.W - rowW) / 2;
        arter.forEach((aid, ai) => {
          const A = KG.TRAE_ARTER[aid], aaben = !alle || SIM.traeAaben(st, A.sorter[0]), nv = SIM.traeNiveau(aid);
          const harArt = A.sorter.filter((id) => have[id]).length;
          if (alle) ui.text(ctx, x + (A.sorter.length > 1 ? cw + gap / 2 : cw / 2), cy - 36, A.navn, mange ? 34 : 38, { fill: aaben ? COL.ink : COL.soft, weight: 700 });
          A.sorter.forEach((id, i) => {
            const d = KG.TREES[id], can = tut() ? KG.TUT.allow('sort', id) : aaben && pr && SIM.afford(st, pr);
            const want = !tut() && aaben && !d.selv && harArt === 1 && !have[id];
            ctx.save(); if (!can) ctx.globalAlpha *= aaben ? 0.45 : 0.5;
            ui.card(ctx, x, cy, cw, ch, { selected: want || L.info === id, green: want });
            art(ctx, { name: 'tree', params: { kind: id, fruit: true, seed: 2 + i } }, x + cw / 2, cy + (alle ? 150 : 170), alle ? 210 : 280, alle ? 220 : 260);
            ui.text(ctx, x + cw / 2, cy + (alle ? 296 : 320), d.kort, alle ? 36 : 44, { fill: COL.ink, weight: 600, fit: cw - 24 });
            if (tut()) ui.text(ctx, x + cw / 2, cy + 384, 'Gave fra Otto', 34, { fill: COL.green, weight: 600 });
            else if (aaben && pr) KG.price(ctx, x + cw / 2, cy + 360, pr, 36, { plain: can });
            if (alle && aaben) KG.putFit(ctx, 'item', { kind: id === 'aeble2' ? 'aeble2' : d.vare }, x + cw / 2, cy + 420, 50, 50);
            ctx.restore();
            if (!aaben) { ui.lock(ctx, x + cw / 2, cy + 150, 50); ui.pill(ctx, x + 20, cy + 336, cw - 40, 64, { gold: st.niveau + 1 >= nv }); KG.putFit(ctx, 'icon', { kind: 'star' }, x + 56, cy + 368, 46, 46); ui.text(ctx, x + cw / 2 + 18, cy + 370, 'Niveau ' + nv, 30, { fill: COL.ink, weight: 700 }); }
            if (want) KG.putFit(ctx, 'bee', {}, x + cw - 46, cy + 46, 62, 54);
            KG.Z(x, cy, cw, ch, () => {
              if (!aaben) { KG.sfx.laast(); L.info = id; KG.say(A.flertal + ' får du på niveau ' + nv + '. Du er på niveau ' + st.niveau + '.'); return; }
              if (!can) { KG.sfx.laast(); KG.say(tut() ? KG.TUT.hint() : 'Du har ikke mønter nok.'); return; }
              const r = KG.G.plant(slot, id); if (r.ok) KG.close(L);
            }, 'sort_' + id);
            if (!tut()) {
              KG.btn(ctx, x + 34, cy + 34, 22, 'info', () => { L.info = id; const rt = KG.rigtigSig('', d.frugt, KG.CROPS[d.vare].rigtig); KG.say(d.siger + ' ' + (rt ? rt + ' ' : '') + d.info); }, 'info_' + id, { pad: 12 });
              if (aaben && !st.sorter[id]) ui.badge(ctx, x + cw - 36, cy + ch - 36, 'Ny', 20);
            }
            x += cw + (i === 0 ? gap : 0);
          });
          x += agap;
        });
        /* nederst: hvad den valgte sort skal bruge, og den rigtige tid */
        const iy = py + ph - 50;
        if (!alle) ui.text(ctx, KG.W / 2, iy, 'Æbletræer skal have blomsterstøv fra en anden sort', 32, { fill: COL.soft, weight: 500 });
        else if (L.info) { const d = KG.TREES[L.info], A = KG.TRAE_ARTER[d.art]; KG.rigtigMidt(ctx, KG.W / 2, iy, KG.CROPS[d.vare].rigtig + '. ' + stort(A.rigtigVokse), 30, pw - 160, { fill: COL.green }); }
        else ui.text(ctx, KG.W / 2, iy, 'To sorter af samme slags og et bistade giver mest frugt', 32, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' && !tut()) KG.close(L); }
    };
    return L;
  };
  /* ---------- et frugttræ, der vokser ---------- */
  /* V3.01 del A: teksterne passer til træets slags. Æbletræerne siger det samme som før (lydfilerne) */
  const traeOrd = (sort) => {
    const A = KG.traeArt(sort), f = KG.CROPS[A.vare].navn;
    return { A, t: A.navn + 'et', f, fl: f.toLowerCase(), fb: A.frugtene, aeble: A.id === 'aeble' };
  };
  /* V3.04 (Kaspers ønske 15/12): sælg træet eller busken. Knappen viser, hvor mange mønter man får. Det første tryk spørger, det andet sælger */
  const saelgKnap = (ctx, L, x, y, penge, strax, hvad, fn, zone) => {
    const sp = L.sikker && KG.time - L.sikker < 6;
    KG.pillBtn(ctx, x, y, 300, 90, (sp ? 'Ja, +' : 'Sælg +') + KG.fmt(penge), () => {
      if (strax || sp) { fn(); KG.close(L); return; }
      L.sikker = KG.time; KG.say('Vil du sælge ' + hvad + '? Du får ' + penge + ' mønter, og så er pladsen fri. Tryk igen for at sælge.');
    }, zone, { art: { name: 'item', params: { kind: 'coin' } }, gold: !!sp, size: 32 });
  };
  LAG.traeInfo = (slot) => {
    const L = {
      name: 'traeinfo',
      enter() { const st = KG.st, v = SIM.treeView(st, st.trees[slot], KG.now()), o = traeOrd(st.trees[slot].sort);
        if (v.ready) return;   // V3.04: laden er fuld. Det har G.pick sagt
        KG.say(v.udtjent ? o.t + ' er blevet for gammelt og er gået ud. Fæld det, så kan du plante et nyt.' : v.doed ? o.t + ' er dødt af kræft. Fæld det, så kan du plante et nyt.' : v.syg ? o.t + ' har kræft. Det giver kun halvt så mange ' + o.fl + ', til du beskærer de syge grene.' : v.gammel ? o.t + ' er blevet gammelt og giver færre ' + o.fl + '. Du kan fælde det og plante et nyt.' : v.gen ? o.fb.charAt(0).toUpperCase() + o.fb.slice(1) + ' vokser.' : 'Træet vokser. Det giver ' + o.fl + ', når det er stort.'); },
      draw(ctx, t) {
        const st = KG.st, tr = st.trees[slot], now = KG.now(), v = SIM.treeView(st, tr, now), s = KG.slideIn(L, t);
        /* V3.04: er laden fuld, bliver vinduet åbent, så man kan sælge træet eller gå i laden */
        const fuld = !!tr.sort && v.ready && !KG.G.pladsTil(SIM.traeVare(tr.sort), SIM.pickYield(st, tr));
        if (!tr.sort || (v.ready && !fuld)) { KG.close(L); return; }
        const pw = 1000, ph = 600, px = (KG.W - pw) / 2, py = 230 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        /* v0.26: dødt træ. Kun fæld */
        if (v.doed) {
          art(ctx, { name: 'log', params: {} }, px + 190, py + 280, 260, 200);
          ui.text(ctx, px + 360, py + 110, 'Træet er dødt', 56, { fill: COL.red, anchor: 'left', weight: 700 });
          KG.lines(ctx, px + 360, py + 230, v.udtjent ? 'Træet er blevet for gammelt. Fæld det, så kan du plante et nyt.' : 'Kræft i grenene. Fæld træet, så kan du plante et nyt.', 38, pw - 420, { fill: COL.ink, anchor: 'left', weight: 500 });
          KG.pillBtn(ctx, KG.W / 2 - 230, py + ph - 150, 460, 110, 'Fæld', () => { KG.G.faeld(slot); KG.close(L); }, 'faeld', { art: { name: 'icon', params: { kind: 'hammer' } } });
          ctx.globalAlpha = 1; return;
        }
        art(ctx, { name: 'tree', params: { kind: tr.sort, fruit: fuld, blossom: !!v.blossom, seed: slot } }, px + 190, py + 250, 260, 300);
        ui.text(ctx, px + 360, py + 100, KG.TREES[tr.sort].kort, 56, { fill: COL.ink, anchor: 'left', weight: 700 });
        /* v0.34: hvor mange høster træet har tilbage */
        ui.text(ctx, px + 360, py + 240, v.tilbage + (v.tilbage === 1 ? ' høst tilbage' : ' høster tilbage'), 34, { fill: v.tilbage <= 3 ? COL.red : COL.soft, anchor: 'left', weight: 600 });
        if (v.syg) ui.text(ctx, px + pw - 90, py + 100, 'Syg', 46, { fill: COL.red, anchor: 'right', weight: 700 });
        else if (v.gammel) ui.text(ctx, px + pw - 90, py + 100, 'Gammel', 46, { fill: COL.soft, anchor: 'right', weight: 700 });
        if (fuld) ui.text(ctx, px + 360, py + 180, 'Laden er fuld', 42, { fill: COL.red, anchor: 'left', weight: 700 });
        else ui.timer(ctx, px + 470, py + 180, SIM.clock(v.left));
        const saelgTrae = () => saelgKnap(ctx, L, px + 40, py + ph - 140, SIM.salgsPris(st, 'trae', slot), v.gammel, 'træet', () => KG.G.faeld(slot), 'faeld');
        if (v.syg && !fuld) {
          saelgTrae();
          const kp = { moenter: KG.REGLER.kraeft.beskaer };
          KG.pillBtn(ctx, px + 360, py + 360, 420, 110, 'Beskær', () => { const r = KG.G.beskaer(slot); if (r.ok) KG.close(L); }, 'beskaer', { art: { name: 'icon', params: { kind: 'harvest' } }, disabled: !SIM.afford(st, kp) });
          KG.price(ctx, px + 820, py + 415, kp, 40, { anchor: 'left' });
          KG.lines(ctx, px + 366, py + ph - 95, 'Kræft. Træet giver halvt, til du beskærer', 32, pw - 390, { fill: COL.red, weight: 600, anchor: 'left' });
          ctx.globalAlpha = 1; return;
        }
        /* V3.03 og V3.04: alle træer kan sælges. Et sundt træ kræver to tryk, så det ikke sker ved et uheld */
        saelgTrae();
        if (fuld) KG.pillBtn(ctx, px + pw - 320, py + ph - 140, 280, 90, 'Laden', () => { KG.close(L); KG.open(LAG.lade()); }, 'til_laden', { art: { name: 'icon', params: { kind: 'lade' } }, size: 36 });
        const n = SIM.pickYield(st, tr), y = py + 320, o = traeOrd(tr.sort);   // V3.03: lidt længere nede, så æblerne ikke dækker "høster tilbage"
        ui.text(ctx, px + 360, y, o.f, 40, { fill: COL.soft, anchor: 'left', weight: 600 });
        for (let i = 0; i < Math.min(n, 12); i++) KG.putFit(ctx, 'item', { kind: o.A.vare }, px + 520 + (i % 6) * 64, y - 30 + Math.floor(i / 6) * 64, 58, 58);
        const pol = SIM.pollination(st, o.A.id), sorts = pol >= KG.REGLER.toSorter ? 2 : 1, bi = SIM.has(st, 'bistade');
        const uafh = !!KG.TREES[v.sort] && !!KG.TREES[v.sort].uafh;   // V3.18: figner sætter frugt uden bier
        const why = fuld ? 'Sælg noget i laden, så kan du plukke' : v.gammel ? 'Gamle træer giver færre ' + o.fl : uafh ? 'Figner sætter frugt helt uden bier' : sorts < 2 ? 'Plant en anden sort. Så får du flere ' + o.fl : !bi ? 'Et bistade giver endnu flere ' + o.fl : 'Fuld bestøvning';
        KG.lines(ctx, px + 366, py + ph - 110, why, 32, fuld ? pw - 700 : pw - 406, { fill: !v.gammel && sorts >= 2 && bi ? COL.green : COL.soft, weight: 600, anchor: 'left' });   // V3.03: Fæld-knappen står nederst til venstre
        if (!v.gammel && !fuld) KG.rigtigLinje(ctx, px + 640, py + 180, KG.CROPS[o.A.vare].rigtig, 26, pw - 700);
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- plant en bærbusk: fire slags ---------- */
  LAG.busk = (slot) => {
    const L = {
      name: 'busk', slot, info: null,
      enter() { KG.intro('busk', 'Vælg en bærbusk. Prøv forskellige slags.', 'Plant en bærbusk'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pw = 1500, ph = 760, px = (KG.W - pw) / 2, py = 150 + (1 - s) * 60, pr = SIM.buskPris(st), ok = pr && SIM.afford(st, pr);
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 74, 'Plant en bærbusk', 58);
        const n = KG.BUSK_ORDER.length, cw = 320, gap = 30, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 140, ch = 420;
        KG.BUSK_ORDER.forEach((id, i) => {
          const d = KG.BUSKE[id], x = x0 + i * (cw + gap);
          ctx.save(); if (!ok) ctx.globalAlpha *= 0.5;
          ui.card(ctx, x, cy, cw, ch, { selected: L.info === id, green: false });
          art(ctx, { name: 'berrybush', params: { kind: id, stage: 3, seed: 1 } }, x + cw / 2, cy + 150, 230, 210);
          ui.text(ctx, x + cw / 2, cy + 296, d.navn, 42, { fill: COL.ink, weight: 600 });
          if (pr) KG.price(ctx, x + cw / 2, cy + 360, pr, 38, { plain: ok });
          ctx.restore();
          if (!st.sorter[id]) ui.badge(ctx, x + cw - 40, cy + 40, 'Ny', 22);
          KG.Z(x, cy, cw, ch, () => { if (!ok) { KG.sfx.laast(); KG.say('Du har ikke mønter nok.'); return; } const r = KG.G.plantBusk(slot, id); if (r.ok) KG.close(L); }, 'buskart_' + id);
          KG.btn(ctx, x + 36, cy + 36, 24, 'info', () => { L.info = id; const rt = KG.rigtigSig('', d.frugt, KG.CROPS[id] && KG.CROPS[id].rigtig); KG.say(d.siger + ' ' + (rt ? rt + ' ' : '') + d.info); }, 'info_' + id, { pad: 12 });
        });
        const iy = cy + ch + 70;
        if (L.info) { KG.lines(ctx, KG.W / 2, iy - 20, KG.BUSKE[L.info].info, 34, pw - 160, { fill: COL.ink, weight: 500 }); KG.rigtigMidt(ctx, KG.W / 2, iy + 36, KG.CROPS[L.info] && KG.CROPS[L.info].rigtig, 30, pw - 160, { fill: COL.green }); }
        else ui.text(ctx, KG.W / 2, iy, 'Bier giver flere bær. Tryk på i for at høre om busken.', 32, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
  LAG.buskInfo = (slot) => {
    const L = {
      name: 'buskinfo',
      enter() { const b = KG.st.buske[slot]; if (b.sort && b.doed) KG.say('Busken er blevet for gammel og er gået ud. Grav den op, så kan du plante en ny.'); else if (b.sort) KG.say(SIM.gammel(b, true) ? 'Busken er blevet gammel og giver færre bær. Du kan grave den op og plante en ny.' : KG.BUSKE[b.sort].siger + ' ' + KG.BUSKE[b.sort].info); },
      draw(ctx, t) {
        const st = KG.st, bu = st.buske[slot], now = KG.now(), v = SIM.buskView(st, bu, now), s = KG.slideIn(L, t);
        if (!bu.sort || v.ready) { KG.close(L); return; }
        const d = KG.BUSKE[bu.sort], pw = 1000, ph = 540, px = (KG.W - pw) / 2, py = 260 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        if (v.doed) {   // v0.34: gået ud af alder
          ctx.save(); ctx.filter = 'grayscale(0.9) sepia(0.6) brightness(0.62)'; art(ctx, { name: 'berrybush', params: { kind: bu.sort, stage: 1, seed: slot } }, px + 190, py + 230, 260, 260); ctx.restore();
          ui.text(ctx, px + 360, py + 110, 'Busken er gået ud', 56, { fill: COL.red, anchor: 'left', weight: 700 });
          KG.lines(ctx, px + 360, py + 230, 'Den er blevet for gammel. Grav den op, så kan du plante en ny.', 38, pw - 420, { fill: COL.ink, anchor: 'left', weight: 500 });
          KG.pillBtn(ctx, KG.W / 2 - 230, py + ph - 150, 460, 110, 'Grav op', () => { KG.G.fjernBusk(slot); KG.close(L); }, 'fjern_busk', { art: { name: 'icon', params: { kind: 'hammer' } } });
          ctx.globalAlpha = 1; return;
        }
        art(ctx, { name: 'berrybush', params: { kind: bu.sort, stage: v.stage, seed: slot } }, px + 190, py + 230, 260, 260);
        ui.text(ctx, px + 360, py + 100, d.navn, 56, { fill: COL.ink, anchor: 'left', weight: 700 });
        ui.text(ctx, px + 590, py + 180, v.tilbage + (v.tilbage === 1 ? ' høst tilbage' : ' høster tilbage'), 32, { fill: v.tilbage <= 3 ? COL.red : COL.soft, anchor: 'left', weight: 600 });
        ui.timer(ctx, px + 470, py + 180, SIM.clock(v.left));
        const n = SIM.buskYield(st, bu);
        for (let i = 0; i < Math.min(n, 10); i++) KG.putFit(ctx, 'item', { kind: bu.sort }, px + 380 + (i % 5) * 70, py + 270 + Math.floor(i / 5) * 66, 60, 60);
        if (v.gammel) {
          ui.text(ctx, px + pw - 90, py + 100, 'Gammel', 46, { fill: COL.soft, anchor: 'right', weight: 700 });
          ui.text(ctx, px + 340, py + ph - 80, 'Gamle buske giver færre bær', 34, { fill: COL.soft, anchor: 'left', weight: 600 });
        } else KG.lines(ctx, px + 340 + (pw - 400) / 2, py + ph - 80, SIM.has(st, 'bistade') ? d.info : 'Et bistade giver flere bær.', 32, pw - 420, { fill: COL.soft, weight: 500 });
        /* V3.03: alle buske kan graves op. En sund busk kræver to tryk */
        saelgKnap(ctx, L, px + 40, py + ph - 140, SIM.salgsPris(st, 'busk', slot), v.gammel, 'busken', () => KG.G.fjernBusk(slot), 'fjern_busk');   // V3.04
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- høns og køer: giv mad, køb flere ---------- */
  LAG.dyr = (id) => {
    const D = KG.DYR[id];
    const L = {
      name: 'dyr', id,
      enter() { const f = KG.st.dyr[id]; if (!f.n) KG.say(D.siger + ' Køb ' + D.en + '.'); else KG.intro('dyr_' + id, D.siger, D.navn); },
      draw(ctx, t) {
        /* V3.18 (Kaspers ønske 26/12): flokken kan give kød i stedet. P er det, der gælder nu, og vinduet er lidt højere, når der er et valg */
        const st = KG.st, s = KG.slideIn(L, t), f = st.dyr[id], now = KG.now(), v = SIM.flokView(st, id, now), harValg = !!D.valg && f.n > 0 && !tut(), P = SIM.dyrP(st, id), pw = 1200, ph = harValg ? 830 : 700, px = (KG.W - pw) / 2, py = (harValg ? 110 : 170) + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 80, D.navn, 62);
        const pic = KG.DYR_ART[id], step = Math.min(id === 'koeer' ? 170 : 150, (pw - 260) / D.max);
        for (let i = 0; i < D.max; i++) KG.putFit(ctx, pic, { seed: i + 1, col: id === 'hoens' ? ['brun', 'hvid', 'sort'][i % 3] : 'sort' }, px + 150 + i * step, py + 210, step - 20, 110, { alpha: i < f.n ? 1 : 0.22 });
        /* hvad spiser de, og hvad giver de */
        const y = py + 360;
        if (f.n) {
          KG.putFit(ctx, 'item', { kind: D.foder }, px + 140, y, 80, 80);
          ui.text(ctx, px + 200, y + 2, SIM.foderNeed(st, id) + ' stk.', 44, { fill: COL.ink, anchor: 'left', weight: 700 });
          { const hl = SIM.har(st, D.foder); KG.putFit(ctx, 'icon', { kind: 'lade' }, px + 150, y + 76, 44, 44); ui.text(ctx, px + 185, y + 78, hl + ' i laden', 30, { fill: hl >= SIM.foderNeed(st, id) ? COL.green : COL.soft, anchor: 'left', weight: 600 }); }
          KG.putFit(ctx, 'icon', { kind: 'next' }, px + 470, y, 60, 60);
          let gx = px + 580;
          if (P.giver) { KG.putFit(ctx, 'item', { kind: P.giver }, gx, y, 80, 80); ui.text(ctx, gx + 60, y + 2, '+' + P.antal * f.n, 44, { fill: COL.green, anchor: 'left', weight: 700 }); KG.Z(gx - 50, y - 50, 200, 100, () => { KG.sfx.tap(); KG.say(KG.CROPS[P.giver].navn + '.'); }, 'dyr_giver'); gx += 220; }
          if (D.goedning) { KG.putFit(ctx, 'compost', {}, gx, y, 80, 70); ui.text(ctx, gx + 60, y + 2, '+' + D.goedning * f.n, 44, { fill: COL.green, anchor: 'left', weight: 700 }); }
          ui.timer(ctx, px + pw - 150, y, v.state === 'spiser' ? SIM.clock(v.left) : KG.durLabel(P.tid * 1000));
          KG.rigtigLinje(ctx, px + 580, y + 80, P.rigtig, 28, pw - 640, { say: KG.rigtigSig(D.navn, P.tid, P.rigtig), zone: 'rigtig_dyr' });   // V3.01 del A: hvor ofte i virkeligheden
          /* V3.18: vælg, hvad flokken giver. To store knapper med billede. Skiftet gælder fra næste fodring */
          if (harValg) {
            const vy = py + 500, bw = 330, x0 = KG.W / 2 - bw - 20, valgt = f.v | 0;
            D.valg.forEach((m, i) => {
              const Pi = SIM.dyrP(st, id, i), on = valgt === i;
              KG.pillBtn(ctx, x0 + i * (bw + 40), vy, bw, 110, m.navn, () => {
                const r = SIM.dyrValg(st, id, i); if (!r.ok) { KG.sfx.laast(); return; }
                KG.sfx.tap(); KG.say(r.senere ? KG.V318.siger.skift : KG.V318.siger.skiftNu + KG.CROPS[Pi.giver].navn.toLowerCase() + '.'); KG.save();
              }, 'dyrvalg' + i, { gold: on, size: 44, art: { name: 'item', params: { kind: Pi.giver } } });
              if (on) KG.putFit(ctx, 'icon', { kind: 'check' }, x0 + i * (bw + 40) + bw - 16, vy + 12, 50, 50);
            });
            if (f.readyAt && (f.pv | 0) !== valgt) ui.text(ctx, KG.W / 2, vy + 138, 'Skifter efter denne omgang', 28, { fill: COL.soft, weight: 600 });
          }
        } else KG.lines(ctx, KG.W / 2, y, D.siger, 40, pw - 200, { fill: COL.ink, weight: 500 });
        const by = py + ph - 170;
        if (v.state === 'sulten') {
          { const fp = SIM.foderPris(st, id), ok = st.moenter >= fp; KG.pillBtn(ctx, px + 80, by, 480, 110, fp ? 'Giv mad ' + KG.fmt(fp) : 'Giv mad', () => { if (KG.G.feed(id).ok) KG.close(L); else KG.say('Du har ikke mønter nok.'); }, 'giv_mad', { gold: ok, disabled: !ok, size: 40, art: { name: 'item', params: { kind: fp ? 'coin' : D.foder } } }); }
        } else if (v.state === 'klar') KG.pillBtn(ctx, px + 80, by, 480, 110, id === 'faar' && !P.i ? 'Klip' : 'Saml', () => { KG.G.collect(id); KG.close(L); }, 'saml', { gold: true, size: 48, art: { name: 'item', params: { kind: P.giver || 'regnorm' } } });
        const pr = SIM.dyrPris(st, id), trinNv = SIM.dyrTrinLaast ? SIM.dyrTrinLaast(st, id) : 0;
        /* V3.01 (del C): flere dyr i næste trin kræver et højere niveau */
        if (pr && trinNv) { ui.pill(ctx, px + pw - 560, by, 480, 110, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, px + pw - 490, by + 55, 64, 64); ui.text(ctx, px + pw - 300, by + 57, 'Niveau ' + trinNv, 44, { fill: COL.ink, weight: 700 }); }
        else if (pr) {
          const ok = SIM.afford(st, pr);
          KG.pillBtn(ctx, px + pw - 560, by, 480, 110, '', () => {
            const r = SIM.buyDyr(st, id); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler lidt endnu.'); return; }
            KG.sfx.koeb(); if (!tut() && KG.trigger) KG.trigger('dyr_' + id);   // V3.02: racekortet kommer med det første dyr
            /* det første dyr: foderet gemmes i laden fra nu af */
            SIM.foderResTjek(st, D.foder);
            KG.say(D.en.charAt(0).toUpperCase() + D.en.slice(1) + ' flytter ind.' + (r.n === 1 ? ' Laden gemmer nu ' + KG.CROPS[D.foder].navn.toLowerCase() + ' til foder.' : ''));
            KG.save(); if (r.n === 1) KG.trigger(id === 'hoens' ? 'hoens' : 'aabn_skovkanten');
          }, 'koeb_dyr', { gold: ok, disabled: !ok, art: { name: pic, params: { seed: f.n + 1 } } });
          KG.price(ctx, px + pw - 215, by + 56, pr, 40, { maxW: 180 });
          ui.text(ctx, px + pw - 320, by + 56, '+', 52, { fill: COL.ink, weight: 700 });
        }
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- powerups: kurven med gaver ---------- */
  LAG.power = () => {
    /* v0.26 (Kaspers ønske 11/12): "Dine ting". Hver hjælper har billede, navn, antal og en kort forklaring,
       så man ved, hvad den gør, før man bruger den. Mangler man en, kan den købes i butikken */
    const L = {
      name: 'power', pick: null,
      enter() { KG.intro('ting', 'Dine ting. Tryk på en for at høre, hvad den gør.', 'Dine ting'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pw = 1600, ph = 780, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'farmer_head', { look: KG.look() }, px + 110, py + 86, 100, 100);
        title(ctx, KG.W / 2, py + 84, 'Dine ting', 62);
        const ids = KG.POWER_ORDER, n = ids.length, cw = 350, gap = 30, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 150, ch = 520;
        ids.forEach((id, i) => {
          const P = KG.POWER[id], k = st.power[id] || 0, x = x0 + i * (cw + gap), ok = k > 0 && (!tut() || KG.TUT.allow('power', id)), it = KG.ITEM[id];
          ctx.save(); if (!k) ctx.globalAlpha *= 0.6;
          ui.card(ctx, x, cy, cw, ch, { selected: L.pick === id, green: k > 0 });
          art(ctx, { name: 'item', params: { kind: id } }, x + cw / 2, cy + 105, 150, 150);
          KG.lines(ctx, x + cw / 2, cy + 215, P.kort || P.navn, 36, cw - 40, { fill: COL.ink, weight: 700 });
          KG.lines(ctx, x + cw / 2, cy + 262, P.tekst, 26, cw - 50, { fill: COL.soft, weight: 600, lh: 1.12, top: true });
          ui.badge(ctx, x + cw - 46, cy + 46, k, 30);
          ctx.restore();
          if (k) KG.pillBtn(ctx, x + 40, cy + ch - 104, cw - 80, 80, 'Brug', () => {
            if (!ok) { KG.sfx.laast(); return; }
            const r = KG.G.usePower(id); if (r.ok) KG.close(L);
          }, 'brug_' + id, { gold: ok, disabled: !ok, size: 38 });
          else if (it && !tut()) { KG.pillBtn(ctx, x + 40, cy + ch - 104, cw - 80, 80, '', () => { KG.close(L); const B = LAG.butik(); B.fane = 'hjaelp'; B.pick = id; KG.open(B); }, 'koeb_' + id, { gold: false, size: 34 }); KG.price(ctx, x + cw / 2, cy + ch - 64, it.pris, 34); }
          KG.Z(x, cy, cw, ch - 120, () => { KG.sfx.tap(); L.pick = id; KG.say(P.siger); }, 'gave_' + id);
        });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' && !tut()) KG.close(L); }
    };
    return L;
  };

  /* ---------- butikken: ting og tøj for mønter og kløverblade ---------- */
  const itemArt = (it) => {
    if (it.type === 'outfit') { const P = KG.parts(); for (const tab of P.tabs) for (const o of tab.options || []) if (o.shop === it.id) { const sel = Object.assign({}, KG.sel()); sel[tab.id] = o.id; return { name: 'farmer', params: { look: KG.lookOf(sel) } }; } }
    return it.art;
  };
  LAG.butik = () => {
    const L = {
      name: 'butik', pick: null, fane: 'ting', side: 0,
      enter() { KG.intro('butik', 'Butikken. Her køber du ting og pynt til gården for mønter og kløverblade.', 'Butikken'); KG.trigger('butik'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t);
        const alle = L.fane === 'pynt' ? KG.PYNT.filter((i) => !i.jul || KG.XMAS || SIM.has(st, i.id)) : L.fane === 'hjaelp' ? KG.SHOP.filter((i) => i.type === 'power') : KG.SHOP.filter((i) => i.type !== 'pynt' && i.type !== 'power');
        /* v0.29: pynten fylder flere sider. Syv kort pr. side, pile til de næste */
        const PER = 7, sider = Math.max(1, Math.ceil(alle.length / PER));
        if (L.pick && L.side === 0 && !L.sideSat) { const j = alle.findIndex((i) => i.id === L.pick); if (j >= 0) L.side = Math.floor(j / PER); }
        L.sideSat = 1; if (L.side >= sider) L.side = sider - 1;
        const items = alle.slice(L.side * PER, L.side * PER + PER), n = items.length;
        const pw = 1760, ph = 880, px = (KG.W - pw) / 2, py = 110 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, px + pw / 2 + 330, py + 76, 'Butikken', 62);
        /* to faner: ting og pynt */
        [['ting', 'Ting'], ['hjaelp', 'Hjælpere'], ['pynt', 'Pynt']].forEach((f, i) => {
          const on = L.fane === f[0], fx = px + 60 + i * 250, fy = py + 30;
          KG.pillBtn(ctx, fx, fy, 230, 84, f[1], () => { L.fane = f[0]; L.pick = null; L.side = 0; KG.say(f[0] === 'pynt' ? 'Pynt til gården. Hver ting får sin egen plads.' : f[0] === 'hjaelp' ? 'Hjælpere. Regnsky, mariehøns og kasser, når du ikke vil vente.' : 'Ting til gården.'); }, 'fane_' + f[0], { gold: on, size: 40 });
        });
        const cw = 224, gap = 14, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 140, ch = 430;
        items.forEach((it, i) => {
          const x = x0 + i * (cw + gap), power = it.type === 'power', own = !power && SIM.has(st, it.id);
          ui.card(ctx, x, cy, cw, ch, { selected: L.pick === it.id, green: own });
          art(ctx, itemArt(it), x + cw / 2, cy + 130, 170, 190);
          if (it.pris.blade && !own) KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, x + 34, cy + 34, 40, 40);
          KG.lines(ctx, x + cw / 2, cy + 290, it.kort || it.navn, 32, cw - 24, { fill: COL.ink, weight: 600 });
          if (own) { KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw / 2 - 50, cy + 376, 46, 46); ui.text(ctx, x + cw / 2 + 20, cy + 378, 'Købt', 34, { fill: COL.green, weight: 600 }); }
          else KG.price(ctx, x + cw / 2, cy + 376, it.pris, 34);
          if (power && st.power[it.id]) ui.badge(ctx, x + cw - 36, cy + 36, st.power[it.id], 26);
          KG.Z(x, cy, cw, ch, () => { KG.sfx.tap(); L.pick = it.id; KG.say(it.siger + (own ? ' Den har du.' : '')); }, 'vare_' + it.id);
        });
        if (sider > 1) {
          /* pile og prikker for siderne */
          if (L.side > 0) KG.btn(ctx, px + 46, cy + ch / 2, 46, 'back', () => { L.side--; KG.sfx.tap(); }, 'side_tilbage');
          if (L.side < sider - 1) KG.btn(ctx, px + pw - 46, cy + ch / 2, 46, 'next', () => { L.side++; KG.sfx.tap(); }, 'side_frem', { gold: true });
          for (let j = 0; j < sider; j++) { ctx.fillStyle = j === L.side ? COL.ink : 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.arc(KG.W / 2 + (j - (sider - 1) / 2) * 34, cy + ch + 26, 10, 0, 7); ctx.fill(); }
        }
        const it = KG.ITEM[L.pick], by = py + ph - 210;
        if (it) {
          const power = it.type === 'power', own = !power && SIM.has(st, it.id), ok = !own && SIM.afford(st, it.pris);
          KG.lines(ctx, px + 80, by + 60, it.tekst, 42, 1000, { fill: COL.ink, anchor: 'left', weight: 500 });
          if (own && it.type === 'outfit') KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, 'Tag på', () => { KG.go('design', { from: 'gaard', tab: 'toej' }); }, 'tag_paa', { gold: true, size: 50 });
          else if (own && it.farve) {
            /* v0.29: en farve, man har, kan males på igen eller tages af */
            const del = it.farve.del, paa = (st.farve || {})[del] === it.id, hvad = del === 'hus' ? 'Stuehuset' : 'Laden';
            KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, paa ? 'Gammel farve' : 'Mal', () => {
              SIM.brugFarve(st, del, paa ? null : it.id); KG.sfx.koeb(); KG.say(paa ? hvad + ' får sin gamle farve igen.' : hvad + ' bliver malet.'); KG.save();
            }, 'mal', { gold: !paa, size: 46 });
          }
          else if (!own) KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, 'Køb', () => {
            const r = SIM.buy(st, it.id); if (!r.ok) { KG.sfx.laast(); return; }
            KG.sfx.koeb(); FX.pop(px + pw - 300, by + 60, '#ffe27a');
            if (it.type === 'outfit') { const P = KG.parts(); for (const tab of P.tabs) for (const o of tab.options || []) if (o.shop === it.id) KG.sel()[tab.id] = o.id; KG.say('Sådan. Din landmand har fået nyt tøj på.'); }
            else if (power) KG.say(it.navn + ' ligger nu i dine ting nederst til venstre.');
            else if (it.farve) KG.say((it.farve.del === 'hus' ? 'Stuehuset' : 'Laden') + ' bliver malet. Du kan skifte farve her i butikken.');
            else KG.say(it.navn + (it.id === 'kat' ? ' bor nu i laden.' : ' står nu på gården.'));
            /* v0.29: Otto forklarer katten og hunden første gang */
            if (KG.KATTE && KG.KATTE.indexOf(it.id) >= 0) KG.tip('kat');
            if (KG.HUNDE && KG.HUNDE.indexOf(it.id) >= 0) KG.tip('hund');
            KG.save();
          }, 'koeb', { gold: ok, disabled: !ok, size: 54, art: { name: 'icon', params: { kind: 'shop' } } });
          if (!own && !ok) ui.text(ctx, px + pw - 300, by + 156, 'Du mangler lidt endnu', 34, { fill: COL.soft, weight: 500 });
        } else ui.text(ctx, KG.W / 2, by + 70, 'Tryk på en ting for at høre om den', 42, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- Vidste du-kort: billedsvar, ét rigtigt. V3.17: læs mere-siden (L.laes), så man kan læse om det, før man svarer ---------- */
  LAG.kort = (card, fromBook) => {
    const L = {
      name: 'vidste', card, phase: fromBook ? 'vis' : 'ask', pick: -1, at: 0, laes: false,
      enter() { KG.say(fromBook ? card.fakta : (card.say || card.q)); if (!fromBook) KG.sfx.blad(); },
      answer(i) {
        if (L.phase !== 'ask' || L.laes) return;
        const st = KG.st, ok = i === card.rigtig; L.pick = i; L.phase = ok ? 'right' : 'wrong'; L.at = KG.time;
        st.kort[card.id] = ok ? 1 : 0;
        if (ok) { const n = card.blade || 1; st.blade += n; SIM.addXP(st, KG.XP.kort); KG.sfx.rigtigt(); FX.fly('kloeverblad', KG.W / 2, 560, Math.min(6, n), n); KG.say('Rigtigt! ' + card.fakta); }
        else { KG.sfx.forkert(); KG.say('Ikke helt. ' + card.fakta); }
        KG.save();
      },
      done() { KG.close(L); if (!fromBook && tut()) KG.TUT.on('cardClosed'); },
      aabnLaes() { L.laes = true; KG.say(card.fakta); },
      lukLaes() { L.laes = false; if (L.phase === 'ask') KG.say(card.say || card.q); else KG.hush(); },
      /* læs mere: billede, tekst, kilden i sin egen ramme og en stor knap tilbage */
      drawLaes(ctx, px, py, pw, ph) {
        ui.ribbon(ctx, KG.W / 2, py + 6, 'Læs mere', 50);
        KG.sayBtn(ctx, px + 86, py + 96, 50, card.fakta, 'laes');
        const B = card.billede || (L.phase !== 'ask' ? card.svar[card.rigtig].art : null) || { name: 'otto', params: {} };
        ui.card(ctx, px + 80, py + 180, 360, 400, {}); art(ctx, B, px + 260, py + 380, 290, 310);
        const tx = px + 500, tw = pw - 580, ty = py + 92; let y = ty;
        y += KG.lines(ctx, tx, y, card.q, 46, tw - 40, { fill: COL.ink, weight: 700, anchor: 'left', top: true }) + 24;
        const krop = card.fakta + (card.mere ? ' ' + card.mere : ''), size = krop.length > 330 ? 36 : 41;
        y += KG.lines(ctx, tx, y, krop, size, tw, { fill: COL.ink, weight: 500, anchor: 'left', top: true, lh: 1.38 }) + 22;
        if (card.citat) KG.lines(ctx, tx, y, '\u201d' + card.citat.tekst + '\u201d ' + card.citat.af, 34, tw, { fill: COL.soft, weight: 500, anchor: 'left', top: true });
        /* kilden */
        const kx = px + 500, ky = py + ph - 246, kw = pw - 580, kh = 192, k = card.link;
        if (k || card.kilde) {
          ctx.save(); ctx.fillStyle = '#eaf4dc'; ctx.strokeStyle = COL.green; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(kx, ky, kw, kh, 28); ctx.fill(); ctx.stroke(); ctx.restore();
          KG.putFit(ctx, 'icon', { kind: 'book' }, kx + 74, ky + kh / 2, 92, 92);
          const lw = kw - 160 - (k ? 280 : 0);
          ui.text(ctx, kx + 146, ky + 44, 'Kilde', 32, { fill: COL.green, weight: 700, anchor: 'left' });
          KG.lines(ctx, kx + 146, ky + (k ? 88 : 104), k ? k.hvem : card.kilde, 38, lw, { fill: COL.ink, weight: 700, anchor: 'left', lh: 1.1 });
          if (k) {
            ui.text(ctx, kx + 146, ky + 150, k.titel, 32, { fill: COL.soft, weight: 500, anchor: 'left', fit: lw });
            KG.pillBtn(ctx, kx + kw - 276, ky + 48, 248, 92, 'Se siden', () => KG.aabnKilde(k.url), 'kilde_link', { gold: false, size: 36 });
          }
        }
        KG.btn(ctx, px + 260, py + ph - 150, 84, 'back', () => L.lukLaes(), 'laes_tilbage', { gold: true });
      },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1560, ph = 900, px = (KG.W - pw) / 2, py = 100 + (1 - s) * 60, n = card.svar.length, jn = card.type === 'janej';
        KG.dim(ctx, 0.55 * s); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        if (L.laes) { L.drawLaes(ctx, px, py, pw, ph); ctx.globalAlpha = 1; FX.draw(ctx); return; }
        ui.ribbon(ctx, KG.W / 2, py + 6, 'Vidste du?', 50);
        KG.sayBtn(ctx, px + 86, py + 96, 50, L.phase === 'ask' ? (card.say || card.q) : card.fakta, 'laes');
        const top = py + 150;
        if (L.phase === 'ask') KG.lines(ctx, KG.W / 2, top, card.q, 54, pw - 360, { fill: COL.ink, weight: 700 });
        else {
          if (!fromBook) ui.text(ctx, KG.W / 2, top - 44, L.phase === 'right' ? 'Rigtigt!' : 'Ikke helt. Nu ved du det', 46, { fill: L.phase === 'right' ? COL.green : COL.soft, weight: 700 });
          KG.lines(ctx, KG.W / 2, top + (fromBook ? 0 : 50), card.fakta, 44, pw - 360, { fill: COL.ink, weight: 600 });
        }
        /* 0.2c: to, tre eller fire svar. V3.17: ja eller nej har billedet af det, kortet handler om, til venstre */
        const cw = n >= 4 ? 330 : n === 2 ? 340 : 400, gap = n >= 4 ? 34 : n === 2 ? 60 : 50, bw = jn && card.billede ? 480 : 0, x0 = (KG.W - (n * cw + (n - 1) * gap + (bw ? bw + 50 : 0))) / 2 + (bw ? bw + 50 : 0), cy = py + 270, ch = 400, aw = n >= 4 ? 250 : 300;
        if (bw) art(ctx, card.billede, x0 - 50 - bw / 2, cy + ch / 2, bw - 50, ch - 20);
        card.svar.forEach((a, i) => {
          const x = x0 + i * (cw + gap), right = i === card.rigtig, shown = L.phase !== 'ask';
          const shake = L.phase === 'wrong' && i === L.pick ? Math.sin((KG.time - L.at) * 40) * Math.max(0, 1 - (KG.time - L.at) * 2.5) * 14 : 0;
          ctx.save(); if (shown && !right) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x + shake, cy, cw, ch, { selected: shown && right, green: shown && right });
          art(ctx, a.art, x + cw / 2 + shake, cy + 160, jn ? 200 : aw, jn ? 200 : 240);
          KG.lines(ctx, x + cw / 2 + shake, cy + 334, a.t || '', 40, cw - 30, { fill: COL.ink, weight: 600 });
          ctx.restore();
          if (!shown) KG.Z(x, cy, cw, ch, () => L.answer(i), 'svar' + i);
        });
        /* læs mere: midt for neden, før man svarer. Bagefter til venstre */
        const bogArt = { name: 'icon', params: { kind: 'book' } };
        if (L.phase === 'ask') { if (!tut()) KG.pillBtn(ctx, KG.W / 2 - 200, py + ph - 176, 400, 108, 'Læs mere', () => L.aabnLaes(), 'laes_mere', { gold: false, size: 46, art: bogArt }); }
        else {
          KG.pillBtn(ctx, px + 80, py + ph - 150, 340, 96, 'Læs mere', () => L.aabnLaes(), 'laes_mere', { gold: false, size: 42, art: bogArt });
          if (L.phase === 'right' && !fromBook) { KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, KG.W / 2 - 60, py + ph - 102, 70, 70); ui.text(ctx, KG.W / 2 - 10, py + ph - 98, '+' + (card.blade || 1), 54, { fill: COL.green, anchor: 'left', weight: 700 }); }
          else if (L.phase === 'wrong') ui.text(ctx, KG.W / 2 + 40, py + ph - 98, 'Kortet ligger i din bog', 36, { fill: COL.soft, weight: 500 });
          KG.btn(ctx, px + pw - 130, py + ph - 100, 76, fromBook ? 'back' : 'check', () => L.done(), 'kort_videre', { gold: true });
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      update(dt) { if (KG.scr !== 'gaard') FX.update(dt); },
      key(k) {
        if (L.laes) { if (k === 'Escape' || k === 'Enter') L.lukLaes(); return; }
        if (L.phase === 'ask' && k >= '1' && k <= String(card.svar.length)) L.answer(+k - 1); else if (L.phase !== 'ask' && (k === 'Enter' || k === ' ' || k === 'Escape')) L.done();
      }
    };
    return L;
  };
  /* kildens side åbner i et nyt vindue, så spillet bliver liggende */
  KG.aabnKilde = (url) => { if (/^https:\/\//.test(url)) window.open(url, '_blank', 'noopener,noreferrer'); };

  /* ---------- bogen med de kort, man har samlet ---------- */
  LAG.bog = () => {
    const L = {
      name: 'bog', page: 0,
      enter() { const st = KG.st, all = KG.cards().filter(KG.cardOK), n = all.filter((c) => c.id in st.kort).length; KG.say('Din bog. Du har samlet ' + n + ' kort.'); },   // V3.01 del H: uden det samlede tal, så replikken passer, også når der kommer flere kort (bogen viser N af alle)
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), all = KG.cards().filter(KG.cardOK), have = all.filter((c) => c.id in st.kort).length;
        const pw = 1640, ph = 880, px = (KG.W - pw) / 2, py = 110 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'book' }, px + 110, py + 84, 84, 84);
        title(ctx, KG.W / 2, py + 80, 'Vidste du-bogen', 60);
        ui.text(ctx, px + pw - 130, py + 84, have + ' af ' + all.length, 40, { fill: COL.soft, anchor: 'right', weight: 600 });
        const per = 10, pages = Math.max(1, Math.ceil(all.length / per)); L.page = KG.clamp(L.page, 0, pages - 1);
        const cw = 270, ch = 300, gap = 30, x0 = (KG.W - (5 * cw + 4 * gap)) / 2, y0 = py + 160;
        all.slice(L.page * per, L.page * per + per).forEach((c, i) => {
          const x = x0 + (i % 5) * (cw + gap), y = y0 + Math.floor(i / 5) * (ch + gap), got = c.id in st.kort;
          ui.card(ctx, x, y, cw, ch, { selected: false, green: got && st.kort[c.id] === 1 });
          if (got) {
            const a = c.svar[c.rigtig]; art(ctx, c.billede || a.art, x + cw / 2, y + 118, 190, 165);
            KG.lines(ctx, x + cw / 2, y + 240, a.t || '', 32, cw - 24, { fill: COL.ink, weight: 600 });
            KG.Z(x, y, cw, ch, () => { KG.sfx.tap(); KG.open(LAG.kort(c, true)); }, 'bogkort_' + c.id);
          } else { ui.text(ctx, x + cw / 2, y + ch / 2, '?', 130, { fill: '#d9c4a0', weight: 700 }); KG.Z(x, y, cw, ch, () => { KG.sfx.laast(); KG.say('Det kort har du ikke fundet endnu.'); }, 'bogtom'); }
        });
        if (pages > 1) {
          if (L.page > 0) KG.btn(ctx, px + 90, py + ph - 80, 50, 'back', () => { L.page--; }, 'bog_tilbage');
          if (L.page < pages - 1) KG.btn(ctx, px + pw - 90, py + ph - 80, 50, 'next', () => { L.page++; }, 'bog_frem');
        }
        if (!have) ui.text(ctx, KG.W / 2, py + ph - 70, 'Kortene dukker op, mens du passer gården', 38, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- indstillinger (v0.26, før pause) ----------
     Kaspers ønske 11/12: tandhjulet øverst til højre i stedet for pauseknappen.
     Øverste række: spil videre, kort, bog, figur og start. Nederste række: fuld skærm, genindlæs og lyd.
     Spillet står stille, mens laget er åbent, som før. */
  LAG.indstil = () => {
    const L = {
      name: 'indstillinger', tip: 0,
      enter() { KG.hush(); KG.save(); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1440, ph = 800, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60, inTut = tut();
        KG.dim(ctx, 0.55 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        const tw = ui.measure(ctx, 'Indstillinger', 62, 700);
        KG.putFit(ctx, 'icon', { kind: 'gear' }, KG.W / 2 - tw / 2 - 40, py + 84, 80, 80);
        title(ctx, KG.W / 2 + 30, py + 84, 'Indstillinger', 62);
        const items = [['play', 'Spil', () => KG.close(L), 'fortsaet', true]];
        if (!inTut) items.push(['map', 'Kort', () => KG.go('kort'), 'pause_kort']);
        items.push(['book', 'Bog', () => KG.open(LAG.bog()), 'pause_bog']);
        if (!inTut) items.push(['star', 'Figur', () => KG.go('design', { from: 'gaard' }), 'pause_figur']);
        items.push(['home', 'Start', () => KG.go('start'), 'pause_start']);
        const gap = 210, x0 = KG.W / 2 - (items.length - 1) * gap / 2, y = py + 270;
        items.forEach((it, i) => { const r = it[4] ? 96 : 74; KG.btn(ctx, x0 + i * gap, y, r, it[0], it[2], it[3], { gold: !!it[4] }); ui.text(ctx, x0 + i * gap, y + 135, it[1], 40, { fill: COL.ink, weight: 600 }); });
        /* skillelinje og nederste række */
        ctx.save(); ctx.strokeStyle = 'rgba(90,52,24,.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 90, py + 470); ctx.lineTo(px + pw - 90, py + 470); ctx.stroke(); ctx.restore();
        const kan = KG.fuld && KG.fuld.kan(), er = kan && KG.fuld.er(), y2 = py + 585, g2 = 330, x2 = KG.W / 2 - g2 * 1.5;   // V3.13: fire knapper, backup er den sidste
        KG.btn(ctx, x2, y2, 70, er ? 'fullscreen_exit' : 'fullscreen', () => {
          if (!kan) { L.tip = t + 5; KG.sfx.laast(); return; }
          KG.fuld.skift();
        }, 'fuldskaerm', { disabled: false });
        if (!kan) { ctx.save(); ctx.globalAlpha *= 0.55; KG.putFit(ctx, 'icon', { kind: 'lock' }, x2 + 54, y2 - 54, 44, 44); ctx.restore(); }
        ui.text(ctx, x2, y2 + 125, er ? 'Luk fuld skærm' : 'Fuld skærm', 40, { fill: kan ? COL.ink : COL.soft, weight: 600 });
        KG.btn(ctx, x2 + g2, y2, 70, 'reload', () => KG.genindlaes(), 'genindlaes');
        ui.text(ctx, x2 + g2, y2 + 125, 'Genindlæs', 40, { fill: COL.ink, weight: 600 });
        KG.soundBtn(ctx, x2 + g2 * 2, y2, 70);
        ui.text(ctx, x2 + g2 * 2, y2 + 125, KG.st.mute ? 'Lyd fra' : 'Lyd til', 40, { fill: COL.ink, weight: 600 });
        KG.BACKUP.knap(ctx, x2 + g2 * 3, y2, 70, 'ikon_backup', () => KG.open(LAG.backup()), 'backup');
        ui.text(ctx, x2 + g2 * 3, y2 + 125, 'Backup', 40, { fill: COL.ink, weight: 600 });
        if (L.tip > t) ui.text(ctx, KG.W / 2, py + ph - 30, 'Fuld skærm virker ikke på iPhone. Læg spillet på hjemmeskærmen i stedet.', 32, { fill: COL.soft, weight: 600 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' || k === 'p' || k === 'Enter') KG.close(L); else if (k === 'f' && KG.fuld && KG.fuld.kan()) KG.fuld.skift(); }
    };
    return L;
  };
  /* det gamle navn virker stadig */
  LAG.pause = LAG.indstil;

  /* ---------- køb af område ---------- */
  LAG.omraade = (area) => {
    const senere = area.senere || area.spilbar === false;
    const L = {
      name: 'omraade', area,
      enter() { const st = KG.st, nv = SIM.niveauFor('omraade', area.id); KG.say(area.siger + (senere ? (area.spilbar === false ? ' Den åbner snart.' : '') : nv && st.niveau < nv ? ' Den kan låses op på niveau ' + nv + '.' : SIM.afford(st, area.pris) ? ' Du har råd. Tryk på lås op.' : ' Du mangler lidt endnu.')); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pw = 1040, ph = 660, px = (KG.W - pw) / 2, py = 210 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 84, area.navn, 64);
        const pic = area.id === 'frugthaven' ? { name: 'tree', params: { kind: 'aeble', fruit: true, seed: 1 } } : area.id === 'skovkanten' ? { name: 'cow', params: {} } : null;
        if (pic) art(ctx, pic, px + 190, py + 290, 230, 240); else ui.lock(ctx, px + 190, py + 290, 90);
        KG.lines(ctx, px + 360, py + 240, area.siger, 42, pw - 440, { fill: COL.ink, anchor: 'left', weight: 500 });
        if (senere) { KG.price(ctx, px + 360, py + 380, area.pris, 50, { anchor: 'left', plain: true }); ui.text(ctx, KG.W / 2, py + ph - 100, area.spilbar === false ? 'Åbner snart' : 'Åbner senere', 46, { fill: COL.soft, weight: 600 }); }
        else {
          if (area.pris.moenter || area.pris.blade) KG.price(ctx, px + 360, py + 380, area.pris, 54, { anchor: 'left' }); else ui.text(ctx, px + 360, py + 380, 'Gratis', 54, { fill: COL.green, anchor: 'left', weight: 700 });
          const nv = SIM.niveauFor('omraade', area.id), mangler = nv && st.niveau < nv, ok = !mangler && SIM.afford(st, area.pris);
          if (nv) { KG.putFit(ctx, 'icon', { kind: 'star' }, px + 700, py + 380, 56, 56); ui.text(ctx, px + 740, py + 382, 'Niveau ' + nv, 44, { fill: mangler ? COL.red : COL.ink, anchor: 'left', weight: 700 }); }
          KG.pillBtn(ctx, KG.W / 2 - 250, py + ph - 160, 500, 110, 'Lås op', () => {
            const r = SIM.buyArea(st, area.id); if (!r.ok) { KG.sfx.laast(); return; }
            KG.sfx.aaben(); KG.save(); KG.say(area.navn + ' er åben!'); if (area.trigger) KG.trigger(area.trigger);
            KG.close(L); KG.go('gaard', { area: area.id });
          }, 'laas_op', { gold: ok, disabled: !ok, size: 54, art: { name: 'icon', params: { kind: 'lock' } } });
        }
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- ja eller nej ---------- */
  LAG.spoerg = (text, yes) => {
    const L = {
      name: 'spoerg',
      enter() { KG.say(text); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 980, ph = 480, px = (KG.W - pw) / 2, py = 300 + (1 - s) * 60;
        KG.dim(ctx, 0.55 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.lines(ctx, KG.W / 2, py + 150, text, 48, pw - 140, { fill: COL.ink, weight: 600 });
        KG.btn(ctx, KG.W / 2 - 150, py + ph - 130, 80, 'close', () => KG.close(L), 'nej');
        KG.btn(ctx, KG.W / 2 + 150, py + ph - 130, 80, 'check', () => { KG.close(L); yes(); }, 'ja', { gold: true });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); else if (k === 'Enter') { KG.close(L); yes(); } }
    };
    return L;
  };

  /* ---------- nyt niveau: hvad er låst op ---------- */
  LAG.niveau = (lv) => {
    const u = KG.NIVEAU[lv] || {}, ting = [];
    if (u.afgroede) ting.push({ art: { name: 'item', params: { kind: u.afgroede } }, txt: KG.CROPS[u.afgroede].navn, say: 'Nu kan du dyrke ' + KG.CROPS[u.afgroede].navn.toLowerCase() + '.' });
    /* V3.01 del A: en ny slags frugttræ i Frugthaven */
    if (u.trae && KG.TRAE_ARTER[u.trae]) { const A = KG.TRAE_ARTER[u.trae]; ting.push({ art: { name: 'tree', params: { kind: A.sorter[0], fruit: true, seed: 2 } }, txt: A.navn, say: 'Nu kan du plante ' + A.flertal.toLowerCase() + ' i Frugthaven.' }); }
    if (u.dyr) ting.push({ art: { name: KG.DYR_ART[u.dyr], params: {} }, txt: KG.DYR[u.dyr].navn, say: 'Nu kan du få ' + KG.DYR[u.dyr].navn.toLowerCase() + '.' });
    (u.byg || []).forEach((b) => { const B = KG.BYG[b]; ting.push({ art: bygArt(b), txt: B.navn, say: B.gammel ? 'Nu kan du renovere ' + B.gammel.toLowerCase() + '.' : 'Nu kan du bygge ' + B.navn.toLowerCase() + '.' }); });
    if (u.marker) ting.push({ art: { name: 'plot', params: { w: 1.6, d: 1.6, soil: 0.8 } }, txt: u.marker + ' marker', say: 'Du kan få ' + u.marker + ' marker.' });
    ting.push({ art: { name: 'item', params: { kind: 'kloeverblad' } }, txt: '+1', say: '' });
    const L = {
      name: 'niveau', lv,
      enter() { KG.sfx.rigtigt(); KG.say('Niveau ' + lv + '! ' + ting.map((x) => x.say).join(' ')); },
      done() { KG.close(L); },
      draw(ctx, t) {
        const n = ting.length, cw = n > 4 ? 230 : 240, gap = n > 4 ? 24 : 40;
        const s = KG.slideIn(L, t), pw = Math.max(1300, n * cw + (n - 1) * gap + 120), ph = 720, px = (KG.W - pw) / 2, py = 170 + (1 - s) * 60;
        KG.dim(ctx, 0.55 * s, () => L.done()); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.ribbon(ctx, KG.W / 2, py + 6, 'Nyt niveau!', 50);
        const pulse = 1 + Math.sin(t * 4) * 0.04;
        KG.putFit(ctx, 'icon', { kind: 'star' }, KG.W / 2, py + 190, 190 * pulse, 190 * pulse);
        ui.text(ctx, KG.W / 2, py + 196, String(lv), 84, { fill: '#fff', stroke: '#9a5a06', sw: 10, weight: 700 });
        const x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 330;
        ting.forEach((x, i) => {
          const cx = x0 + i * (cw + gap);
          ui.card(ctx, cx, cy, cw, 230, { green: i < n - 1 });
          art(ctx, x.art, cx + cw / 2, cy + 90, 150, 130);
          ui.text(ctx, cx + cw / 2, cy + 192, x.txt, 36, { fill: COL.ink, weight: 700, fit: cw - 24 });
        });
        KG.pillBtn(ctx, KG.W / 2 - 220, py + ph - 140, 440, 100, 'Videre', () => L.done(), 'niveau_videre', { gold: true, size: 48, art: { name: 'icon', params: { kind: 'next' } } });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' || k === 'Enter') L.done(); }
    };
    return L;
  };

  /* ---------- Ottos daglige gave (ingen stribe) ---------- */
  const gaveArt = (v) => (v.pynt ? KG.ITEM[v.pynt].art : v.power ? { name: 'item', params: { kind: Object.keys(v.power)[0] } } : v.blade && !v.moenter ? { name: 'item', params: { kind: 'kloeverblad' } } : { name: 'item', params: { kind: 'coin' } });
  const gaveTxt = (v) => { const p = []; if (v.moenter) p.push(KG.fmt(v.moenter) + ' mønter'); if (v.blade) p.push(v.blade + ' kløverblad' + (v.blade > 1 ? 'e' : '')); if (v.power) for (const k in v.power) p.push(v.power[k] + ' ' + KG.POWER[k].navn.toLowerCase()); if (v.pynt) p.unshift(KG.ITEM[v.pynt].navn.toLowerCase() + ' til gården'); return p.join(', '); };
  LAG.dagsgave = () => {
    const g = SIM.dagsgaveNu(KG.st, KG.now());
    const L = {
      name: 'dagsgave', g, taget: null,
      enter() {
        if (!g) { KG.close(L); return; }
        KG.sfx.blad();
        KG.say('Ottos gave til dig. Tak, fordi du kigger forbi gården.');
      },
      tag() {
        if (L.taget) { KG.close(L); return; }
        const st = KG.st, r = SIM.hentDagsgave(st, KG.now()); if (!r.ok) { KG.close(L); return; }
        L.taget = r; KG.sfx.rigtigt();
        if (r.gave.moenter) FX.fly('coin', KG.W / 2, 520, Math.min(10, Math.ceil(r.gave.moenter / 50)), r.gave.moenter);
        if (r.gave.blade) FX.fly('kloeverblad', KG.W / 2, 520, Math.min(8, r.gave.blade), r.gave.blade);
        KG.say('Du fik ' + gaveTxt(r.gave) + '. Kom igen i morgen.'); KG.save();
      },
      draw(ctx, t) {
        if (!g) return;
        const s = KG.slideIn(L, t), pw = 1560, ph = 820, px = (KG.W - pw) / 2, py = 130 + (1 - s) * 60;
        KG.dim(ctx, 0.55 * s, () => L.tag()); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.ribbon(ctx, KG.W / 2, py + 6, 'Ottos gave', 50);
        /* dagens gave stort */
        const v = g.gave, cy = py + 330;
        KG.putFit(ctx, g.dag === 14 ? 'icon' : gaveArt(v).name, g.dag === 14 ? { kind: 'gave' } : gaveArt(v).params, KG.W / 2, cy, 200 * (1 + Math.sin(t * 3) * 0.03), 200);
        KG.lines(ctx, KG.W / 2, cy + 170, gaveTxt(v), 44, pw - 200, { fill: COL.ink, weight: 700 });
        ui.text(ctx, KG.W / 2, cy + 240, 'Én gave hver dag, du kigger forbi', 32, { fill: COL.soft, weight: 600 });
        KG.pillBtn(ctx, KG.W / 2 - 230, py + ph - 130, 460, 100, L.taget ? 'Videre' : 'Tag gaven', () => L.tag(), L.taget ? 'dagsgave_videre' : 'dagsgave_tag', { gold: true, size: 46, art: { name: 'icon', params: { kind: L.taget ? 'next' : 'gave' } } });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape' || k === 'Enter') L.tag(); }
    };
    return L;
  };

  /* ---------- en plage: hvad sker der, hvordan redder man høsten, og hvordan undgår man den næste gang (v0.26) ---------- */
  LAG.plage = () => {
    const L = {
      name: 'plage',
      enter() { const pl = SIM.plageAktiv(KG.st); if (!pl) { KG.close(L); return; } const P = KG.PLAGER[pl.id]; KG.say(P.siger + ' ' + L.status(P) + ' Næste gang: ' + P.forebyg); },
      status(P) {
        const st = KG.st, now = KG.now(), n = SIM.plageBehov(st, P), har = SIM.plageHar(st, P, now), k = P.kur;
        if (k.dyr) return 'Du har ' + har + ' ' + (har === 1 ? KG.DYR[k.dyr].en.replace(/^en /, '') : KG.DYR[k.dyr].navn.toLowerCase()) + ', og der skal ' + n + ' til.';
        if (k.byg) return n > 1 ? KG.BYG[k.byg].bestemt + ' skal være på trin ' + n + '. Du har trin ' + har + '.' : '';
        if (k.ting) return har ? '' : 'Du har ingen ' + (k.ting === 'kat' ? 'kat' : 'hund') + ' endnu.';
        if (k.tryk === 'top') return '';
        return n > 1 ? 'Hvert sted skal have ' + n + ' tryk.' : '';
      },
      draw(ctx, t) {
        const st = KG.st, pl = SIM.plageAktiv(st); if (!pl) { KG.close(L); return; }
        const P = KG.PLAGER[pl.id], now = KG.now(), s = KG.slideIn(L, t), pw = 1500, ph = 820, px = (KG.W - pw) / 2, py = 130 + (1 - s) * 60;
        const n = SIM.plageBehov(st, P), har = SIM.plageHar(st, P, now), k = P.kur, sty = pl.styrke || SIM.plageStyrke(st, P);
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        ctx.fillStyle = '#e2523d'; ctx.beginPath(); ctx.arc(px + 150, py + 150, 100, 0, 7); ctx.fill();
        KG.putFit(ctx, 'item', { kind: P.ikon }, px + 150, py + 150, 150, 150);
        ui.text(ctx, px + 290, py + 110, P.navn, 60, { fill: COL.ink, anchor: 'left', weight: 700 });
        /* styrken som tre prikker */
        for (let i = 0; i < 3; i++) { ctx.fillStyle = i < sty ? '#e2523d' : 'rgba(90,52,24,.2)'; ctx.beginPath(); ctx.arc(px + 310 + i * 50, py + 185, 17, 0, 7); ctx.fill(); }
        ui.text(ctx, px + 470, py + 187, sty === 1 ? 'Lille angreb' : sty === 2 ? 'Stort angreb' : 'Voldsomt angreb', 34, { fill: COL.soft, anchor: 'left', weight: 700 });
        /* red høsten nu */
        const a = KG.G.kurArt(P), ry = py + 300;
        ui.pill(ctx, px + 60, ry - 40, pw - 120, 250, { gold: false });
        KG.putFit(ctx, a.name, a.params, px + 150, ry + 80, 110, 110);
        ui.text(ctx, px + 240, ry + 6, P.lade ? 'Red lageret nu' : 'Red høsten nu', 40, { fill: COL.green, anchor: 'left', weight: 700 });
        KG.lines(ctx, px + 240, ry + 56, P.red + ' ' + L.status(P), 30, pw - 720, { fill: COL.ink, anchor: 'left', weight: 600, top: true, lh: 1.15 });
        if (k.dyr || k.byg || k.ting) {
          const ok = SIM.plageKurOk(st, P, now), lbl = k.byg ? 'Trin ' + har + ' / ' + n : har + ' / ' + n;
          ui.text(ctx, px + pw - 260, ry + 20, lbl, 46, { fill: ok ? COL.green : COL.red, weight: 700 });
          /* v0.29: gårdkatten købes i butikken */
          const aab = () => { KG.close(L); if (k.ting) { const B = LAG.butik(); B.fane = 'ting'; B.pick = k.ting; KG.open(B); } else KG.open(k.dyr ? LAG.dyr(k.dyr) : LAG.byg(k.byg)); };
          if (!ok) KG.pillBtn(ctx, px + pw - 420, ry + 80, 320, 96, k.byg ? 'Byg' : 'Køb', aab, 'plage_kur', { gold: true, size: 44, art: k.ting ? { name: k.ting, params: {} } : k.dyr ? { name: 'duck', params: {} } : { name: 'icon', params: { kind: 'hammer' } } });
        } else KG.pillBtn(ctx, px + pw - 420, ry + 80, 320, 96, 'Vis mig', () => { KG.close(L); KG.G.plageVis(); }, 'plage_vis', { gold: true, size: 44, art: { name: 'icon', params: { kind: 'hand' } } });
        /* næste gang */
        const ny = py + 600;
        KG.putFit(ctx, 'icon', { kind: 'info' }, px + 150, ny + 30, 80, 80);
        ui.text(ctx, px + 240, ny - 10, 'Næste gang', 40, { fill: COL.soft, anchor: 'left', weight: 700 });
        KG.lines(ctx, px + 240, ny + 50, P.forebyg, 32, pw - 340, { fill: COL.ink, anchor: 'left', weight: 500, top: true, lh: 1.15 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' || k === 'Enter') KG.close(L); }
    };
    return L;
  };

  /* ---------- dagens julegave (v0.26, Kaspers ønske 11/12) ----------
     Popper op første gang man kigger forbi gården hver dag i december. Kun dagens låge.
     Hjælpere fra gaven lægges i Dine ting nederst til venstre */
  LAG.julDag = () => {
    const d = SIM.julIDag(KG.st, KG.now());
    const L = {
      name: 'juldag', d, taget: null,
      enter() { if (!d) { KG.close(L); return; } KG.sfx.blad(); KG.say('I dag er det den ' + d + '. december. Her er dagens julegave.'); },
      tag() {
        if (L.taget || !d) { KG.close(L); return; }
        const r = SIM.aabnLaage(KG.st, KG.now(), d); if (!r.ok) { KG.close(L); return; }
        L.taget = r; KG.sfx.rigtigt();
        if (r.gave.moenter) FX.fly('coin', KG.W / 2, 520, Math.min(10, Math.ceil(r.gave.moenter / 50)), r.gave.moenter);
        if (r.gave.blade) FX.fly('kloeverblad', KG.W / 2, 520, Math.min(8, r.gave.blade), r.gave.blade);
        KG.say('Du fik ' + gaveTxt(r.gave) + '.' + (r.gave.power ? ' Den ligger i dine ting nederst til venstre.' : r.gave.pynt ? ' Se den på gården.' : '') + ' Kom igen i morgen.'); KG.save();
      },
      draw(ctx, t) {
        if (!d) return;
        const s = KG.slideIn(L, t), pw = 1400, ph = 800, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60;
        KG.dim(ctx, 0.55 * s, () => L.tag()); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.ribbon(ctx, KG.W / 2, py + 6, d + '. december', 56);
        const v = KG.JULGAVER[d - 1], cy = py + 320;
        if (L.taget) { const ga = gaveArt(v); KG.putFit(ctx, ga.name, ga.params, KG.W / 2, cy, 220, 220); KG.lines(ctx, KG.W / 2, cy + 180, gaveTxt(v), 44, pw - 200, { fill: COL.ink, weight: 700 });
          if (v.power) { const P = KG.POWER[Object.keys(v.power)[0]]; KG.lines(ctx, KG.W / 2, cy + 250, P.tekst, 30, pw - 260, { fill: COL.soft, weight: 600 }); } }
        else { KG.putFit(ctx, 'pine', { lights: true, seed: 3 }, KG.W / 2 - 200, cy + 10, 200, 260); KG.putFit(ctx, 'icon', { kind: 'gave' }, KG.W / 2 + 90, cy + 40 + Math.sin(t * 4) * 6, 200, 200);
          ui.text(ctx, KG.W / 2, cy + 200, 'Dagens julegave', 44, { fill: COL.ink, weight: 700 }); ui.text(ctx, KG.W / 2, cy + 256, 'Én gave hver dag i december. Kom igen i morgen.', 30, { fill: COL.soft, weight: 600 }); }
        KG.pillBtn(ctx, KG.W / 2 - 230, py + ph - 130, 460, 100, L.taget ? 'Videre' : 'Åbn gaven', () => L.tag(), L.taget ? 'jul_videre' : 'jul_aabn', { gold: true, size: 46, art: { name: 'icon', params: { kind: L.taget ? 'next' : 'gave' } } });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape' || k === 'Enter') L.tag(); }
    };
    return L;
  };

  /* ---------- bestillinger (v0.14): store billeder, tal og en bjælke, der fyldes.
     Barnet kan se, hvor langt det er, uden at kunne læse tallene ---------- */
  /* tyk bjælke med en pæn kant. Med segs (2 til 10) deles den i felter, ét pr. vare */
  const fatBar = (ctx, x, y, w, h, f, o) => {
    o = o || {}; f = Math.max(0, Math.min(1, f));
    if (o.c0 !== '#ffb38a' && KG.UI.bjaelke && KG.UI.bjaelke(ctx, x, y, w, h, f)) return;
    ctx.save();
    ctx.fillStyle = '#a8784a'; ctx.beginPath(); ctx.roundRect(x, y + 4, w, h, h / 2); ctx.fill();
    ctx.fillStyle = '#efe2c8'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    if (f > 0.001) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.clip();
      const fw = Math.max(h, w * f), full = f >= 0.999;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      if (full) { g.addColorStop(0, '#8be06a'); g.addColorStop(1, '#3f9a45'); } else { g.addColorStop(0, o.c0 || '#ffe27a'); g.addColorStop(1, o.c1 || '#f2a00c'); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, fw, h, h / 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.roundRect(x + h * 0.3, y + h * 0.14, Math.max(0, fw - h * 0.6), h * 0.24, h * 0.12); ctx.fill();
      ctx.restore();
    }
    if (o.segs > 1 && o.segs <= 10) { ctx.strokeStyle = 'rgba(90,52,24,.35)'; ctx.lineWidth = 4; for (let i = 1; i < o.segs; i++) { const sx = x + w * i / o.segs; ctx.beginPath(); ctx.moveTo(sx, y + 5); ctx.lineTo(sx, y + h - 5); ctx.stroke(); } }
    ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a22'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
    ctx.restore();
  };
  KG.fatBar = fatBar;
  /* V3.01 (del D): bestillingerne og grøntkassen ligger i screens/bestil.js */

  /* ============================================================
     v0.12: laden, husene og værkstedet
     ============================================================ */
  const DYR_ART = KG.DYR_ART = { hoens: 'hen', koeer: 'cow', faar: 'faar', grise: 'gris', loebeaender: 'loebeand' };
  const bar = (ctx, x, y, w, h, f, col) => {
    if (!col && KG.UI.bjaelke && KG.UI.bjaelke(ctx, x - 4, y - 4, w + 8, h + 8, f)) return;
    ctx.save(); ctx.fillStyle = 'rgba(90,52,24,.18)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = col || '#7cc04a'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, f))), h, h / 2); ctx.fill(); ctx.restore();
  };
  const bygArt = (id, ruin) => (id === 'fuglekasser' ? { name: 'bygning', params: { kind: 'fuglekasse', fugl: true } } : id === 'faelder' ? { name: 'bygning', params: { kind: 'faelde' } } : id === 'insektnet' ? { name: 'item', params: { kind: 'kaal' } } : id === 'taarnfalk' ? { name: 'item', params: { kind: 'plage_taarnfalk' } } : id === 'regntag' ? { name: 'item', params: { kind: 'plage_regntag' } } : { name: 'bygning', params: ruin ? { kind: id, ruin: true } : { kind: id, lvl: 1 } });
  const durTxt = (s) => (s >= 3600 ? (s % 3600 ? (s / 3600).toFixed(1).replace('.', ',') : s / 3600) + ' t' : Math.round(s / 60) + ' min');
  /* v0.29: under et minut siges i sekunder, og 1 minut hedder et minut. KG.sigTid bruges også af gaard.js (ræven) */
  const sigTid = KG.sigTid = (s) => {
    if (s < 60) return Math.max(1, Math.round(s)) + ' sekunder';
    if (s < 3600) { const m = Math.round(s / 60); return m === 1 ? 'et minut' : m === 60 ? 'en time' : m + ' minutter'; }
    const t = Math.floor(s / 3600), m = Math.round((s - t * 3600) / 60);
    const tt = t === 1 ? 'en time' : t + ' timer';
    return m === 0 ? tt : m === 60 ? (t + 1) + ' timer' : tt + ' og ' + m + ' minutter';
  };

  /* ---------- laden (v0.14): store billeder og tal. Tryk på en vare, så deles den i tre
     kasser: så (frøpose), foder (dyret) og sælg (mønt). Stykkerne trækkes mellem kasserne,
     eller man trykker på en kasse for at lægge ét stykke i den. Ingen læsning nødvendig ---------- */
  const KASSE = {
    saa: { fill: '#dcefc0', fill2: '#bfe091', edge: '#5f9a2e', say: 'til at så igen', navn: 'Så igen' },
    foder: { fill: '#ffe2bd', fill2: '#ffc98a', edge: '#d27a1c', say: 'til dyrene', navn: 'Foder' },
    saelg: { fill: '#fff3b0', fill2: '#ffe06a', edge: '#c99a06', say: 'til salg', navn: 'Sælg' }
  };
  KG.KASSE = KASSE;
  LAG.lade = () => {
    const PER = 6;
    const spiserAf = (st, v) => SIM.foderTil(v).filter((d) => st.dyr[d].n > 0 || G0().dyrSynlig(d));
    /* hvordan varen er delt lige nu: så + foder + sælg = det, der ligger i laden */
    const fordel = (st, v) => { const har = SIM.har(st, v), r = SIM.res(st, v), saa = Math.min(r.saa, har), foder = Math.min(r.foder, har - saa); return { har, saa, foder, saelg: har - saa - foder }; };
    const kasser = (st, v) => { const C = KG.CROPS[v], f = fordel(st, v), out = []; if (C.saeg || KG.SORTER_VARE[v] || f.saa) out.push('saa'); if (spiserAf(st, v).length || f.foder) out.push('foder'); out.push('saelg'); return out; };
    const kasseIkon = (ctx, st, v, id, cx, cy, sz) => {
      if (id === 'saa') KG.putFit(ctx, 'icon', { kind: 'seed' }, cx, cy, sz, sz);
      else if (id === 'foder') { const d = spiserAf(st, v)[0] || SIM.foderTil(v)[0]; KG.putFit(ctx, d ? KG.DYR_ART[d] : 'hen', { col: 'brun' }, cx, cy, sz * 1.05, sz); }
      else KG.putFit(ctx, 'item', { kind: 'coin' }, cx, cy, sz * 0.9, sz * 0.9);
    };
    const L = {
      name: 'lade', side: 0, valgt: null, boxes: [], fly: [], hop: {}, drag: null, ryst: {},
      enter() { const st = KG.st, sv = SIM.bygView(st, 'silo', KG.now());
        const fuld = SIM.fri(st) <= 0 ? 'Laden er fuld. Sælg noget, eller tryk på Større og byg siloen større. Så er der plads til mere høst.' + (sv.naeste ? '' : ' Siloen er allerede så stor, den kan blive.') : '';
        KG.intro('lade', 'Laden. Her ligger alt, du høster. Gem noget til at så igen og til dyrene. Resten kan du sælge.', 'Laden', fuld); },
      vaelg(v) { L.valgt = v; L.t1 = KG.time; L.fly = []; L.drag = null; KG.sfx.tap(); KG.say(L.brugTxt(v)); },
      /* v0.26 (Kaspers ønske 11/12): sig præcis, hvad varen kan bruges til */
      brugTxt(v) {
        const st = KG.st, C = KG.CROPS[v], ks = kasser(st, v), d = SIM.foderTil(v), p = [];
        p.push(ks.indexOf('saa') >= 0 ? 'kan sås igen' : C.sted === 'mark' ? 'kan ikke sås igen, frø køber du' : 'kan ikke sås');
        if (d.length) p.push('kan gives til ' + d.map((x) => KG.DYR[x].navn.toLowerCase()).join(' og '));
        p.push('kan sælges');
        return C.navn + ' ' + p.join(', ') + '.' + (ks.length > 1 ? ' Træk stykkerne derhen, hvor de skal.' : '');
      },
      tilbage() { L.valgt = null; L.drag = null; L.fly = []; KG.sfx.tap(); },
      /* flyt n stykker fra én kasse til en anden. Så og foder gemmes, resten er til salg */
      flyt(from, to, n) {
        const st = KG.st, v = L.valgt, f = fordel(st, v); n = Math.min(n || 1, f[from]); if (!v || from === to || n <= 0) return 0;
        f[from] -= n; f[to] += n;
        SIM.setRes(st, v, 'saa', f.saa); SIM.setRes(st, v, 'foder', f.foder);
        st.sete.lade_traek = 1; KG.save(); if (KG.RUND) KG.RUND.on('flyt'); return n;
      },
      /* tryk på en kasse: ét stykke ind i den, helst fra salgskassen */
      tapKasse(id) {
        const st = KG.st, v = L.valgt, f = fordel(st, v), ids = kasser(st, v);
        let from = null;
        if (id !== 'saelg' && f.saelg > 0) from = 'saelg';
        else from = ids.filter((k) => k !== id && f[k] > 0).sort((a, b) => f[b] - f[a])[0] || null;
        if (!from) { KG.sfx.laast(); L.ryst[id] = KG.time; return; }
        if (L.flyt(from, id, 1)) { const A = L.box(from), B = L.box(id); L.send(A.x + A.w / 2, A.y + 180, B, 1); KG.sfx.tap(); KG.say(KG.CROPS[v].navn + ' ' + KASSE[id].say + '.'); }
      },
      box(id) { return L.boxes.find((b) => b.id === id); },
      send(x, y, B, n) { if (!B) return; L.fly.push({ x0: x, y0: y, x1: B.x + B.w / 2, y1: B.y + B.h / 2 + 40, t0: KG.time, dur: 0.42, to: B.id, n }); },
      hit(x, y) { return L.boxes.find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) || null; },
      /* træk: tryk på en kasse med stykker. Holder man stille, tager man flere */
      press(x, y) {
        if (!L.valgt) return false;
        const lx = x - KG.OX, b = L.hit(lx, y); if (!b || (b.btn && lx >= b.btn[0] && lx < b.btn[0] + b.btn[2] && y >= b.btn[1] && y < b.btn[1] + b.btn[3])) return false;
        const f = fordel(KG.st, L.valgt); if (f[b.id] <= 0) return false;
        L.drag = { from: b.id, x: lx, y, n: 1, t0: KG.time, max: f[b.id], moved: false }; return true;
      },
      toolMove(x, y) { if (!L.drag) return; if (!L.drag.moved) { L.drag.moved = true; KG.sfx.tap(); } L.drag.x = x - KG.OX; L.drag.y = y; },
      toolEnd(x, y, moved) {
        const d = L.drag; L.drag = null; if (!d || !moved) return;
        const lx = x - KG.OX, b = L.hit(lx, y);
        if (b && b.id !== d.from) { const n = L.flyt(d.from, b.id, d.n); if (n) { L.send(lx, y, b, n); KG.say(n + ' ' + KG.CROPS[L.valgt].navn.toLowerCase() + ' ' + KASSE[b.id].say + '.'); } }
        else { const A = L.box(d.from); if (A) L.send(lx, y, A, 0); }
      },
      update(dt) { if (KG.scr !== 'gaard') FX.update(dt); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), plads = SIM.plads(st, now), brugt = SIM.lagerN(st);
        if (L.valgt && SIM.har(st, L.valgt) <= 0 && !L.fly.length) L.valgt = null;
        const pw = 1840, ph = 1000, px = (KG.W - pw) / 2, py = 40 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        if (L.valgt) KG.btn(ctx, px + 90, py + 80, 50, 'back', () => L.tilbage(), 'tilbage', { pad: 16 });
        else KG.putFit(ctx, 'icon', { kind: 'lade' }, px + 100, py + 80, 110, 110);
        title(ctx, px + 330, py + 80, 'Laden', 70);
        /* pladsen i siloen */
        KG.putFit(ctx, 'bygning', { kind: 'silo' }, px + pw - 470, py + 80, 70, 116);
        fatBar(ctx, px + pw - 420, py + 46, 260, 44, brugt / plads, brugt >= plads ? { c0: '#ffb38a', c1: '#e0703a' } : { c0: '#b6ec8a', c1: '#5fae36' });
        ui.text(ctx, px + pw - 290, py + 122, brugt + ' / ' + plads, 44, { fill: COL.ink, weight: 700 });
        KG.Z(px + pw - 520, py + 20, 380, 130, () => KG.say('Der er plads til ' + plads + ' ting i laden. Du har ' + brugt + '. Forædlede varer ligger i kølerummet og fylder ikke.'), 'plads');
        if (L.valgt) L.drawDel(ctx, t, px, py, pw, ph); else L.drawAlle(ctx, t, px, py, pw, ph, now);
        /* v0.29: gårdkatten bor i laden. Rotter og mus løber rundt, mens plagen er der */
        if (SIM.harKat(st)) { KG.putFit(ctx, 'kat', { nisse: KG.XMAS }, px + 540, py + 92, 100, 110); KG.Z(px + 490, py + 30, 100, 120, () => { KG.sfx.tap(); KG.say('Gårdkatten bor i laden. Den holder rotter og mus væk fra kornet og melet.'); }, 'lade_kat'); }
        { const pl = SIM.plageAktiv(st); if (pl && pl.id === 'rotter') for (let i = 0; i < 3; i++) { const u = ((t * (0.12 + i * 0.03) + i * 0.33) % 1), x = px + 80 + u * (pw - 160); KG.putFit(ctx, 'rotte', { flip: true, mus: i === 1 }, x, py + ph - 40, 90, 46); } }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      /* alle varer: stort billede, tallet og en bjælke i tre farver (så, foder, sælg) */
      drawAlle(ctx, t, px, py, pw, ph, now) {
        const st = KG.st, varer = SIM.ladeVarer(st).filter((v) => SIM.har(st, v) > 0);
        const sider = Math.max(1, Math.ceil(varer.length / (PER * 2))); if (L.side >= sider) L.side = sider - 1;
        /* de tre farver forklaret med billeder */
        { const fx = KG.W / 2 - 110, fy = py + 80;   // V3.01: rykket til venstre, så skurets hylde kan stå til højre
          ['saa', 'foder', 'saelg'].forEach((id, i) => { const cx = fx - 150 + i * 150; ctx.save(); ctx.fillStyle = KASSE[id].fill2; ctx.strokeStyle = KASSE[id].edge; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(cx - 58, fy - 52, 116, 104, 26); ctx.fill(); ctx.stroke(); ctx.restore();
            if (id === 'foder') KG.putFit(ctx, 'hen', { col: 'brun' }, cx, fy, 76, 72); else kasseIkon(ctx, st, null, id, cx, fy, 72);
            /* dybde 0.2: ordet under billedet, så det er tydeligt, hvad kassen er til */
            ui.text(ctx, cx, fy + 74, KASSE[id].navn, 30, { fill: KASSE[id].edge, weight: 700, stroke: '#fff', sw: 6 }); });
          KG.Z(fx - 220, fy - 56, 440, 112, () => KG.say('Tryk på en vare. Så kan du gemme til at så igen, til dyrene, eller sælge.'), 'lade_hjaelp'); }
        if (!varer.length) KG.lines(ctx, KG.W / 2, py + 450, 'Laden er tom. Det, du høster, kommer herind.', 50, pw - 300, { fill: COL.soft, weight: 600 });
        const vis = varer.slice(L.side * PER * 2, (L.side + 1) * PER * 2), en = vis.length <= PER, cw = en ? 282 : 262, gap = 22, ch = en ? 470 : 330, is = en ? 230 : 180;
        vis.forEach((v, i) => {
          const r = Math.floor(i / PER), k = i % PER, n = Math.min(PER, vis.length - r * PER), x = (KG.W - (n * cw + (n - 1) * gap)) / 2 + k * (cw + gap), y = (en ? py + 240 : py + 175) + r * (ch + 22);
          const f = fordel(st, v), tryk = KG.down(x, y, cw, ch);
          ctx.save(); if (tryk) { ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(0.96, 0.96); ctx.translate(-x - cw / 2, -y - ch / 2); }
          ui.card(ctx, x, y, cw, ch, { green: f.saelg > 0 });
          const hop = 1 + Math.sin(t * 2.2 + i * 0.9) * 0.025;
          ctx.save(); ctx.translate(x + cw / 2, y + (en ? 170 : 115)); ctx.scale(hop, hop); KG.putFit(ctx, 'item', { kind: v }, 0, 0, is, is); ctx.restore();
          ui.text(ctx, x + cw / 2, y + ch - 90, String(f.har), en ? 90 : 72, { fill: COL.ink, weight: 700, stroke: '#fff', sw: 10 });
          /* v0.26: små ikoner øverst til venstre for det, varen kan bruges til (frøpose, dyr, mønt) */
          kasser(st, v).filter((id) => id !== 'saelg').forEach((id, j) => { const ix = x + 40, iy = y + 40 + j * 64; ctx.save(); ctx.fillStyle = KASSE[id].fill2; ctx.strokeStyle = KASSE[id].edge; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ix, iy, 28, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); kasseIkon(ctx, st, v, id, ix, iy, 42); });
          /* bjælken: hvor meget der er gemt til så, foder og salg */
          const bx = x + 22, bw = cw - 44, by = y + ch - 48, bh = 30;
          ctx.save(); ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.clip();
          ctx.fillStyle = '#efe2c8'; ctx.fillRect(bx, by, bw, bh);
          let cx = bx; ['saa', 'foder', 'saelg'].forEach((id) => { const w = f.har ? bw * f[id] / f.har : 0; ctx.fillStyle = id === 'saa' ? '#7cc04a' : id === 'foder' ? '#f2a541' : '#ffd23a'; ctx.fillRect(cx, by, w, bh); cx += w; });
          ctx.restore(); ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a22'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.stroke(); ctx.restore();
          if (f.saelg > 0) KG.putFit(ctx, 'item', { kind: 'coin' }, x + cw - 36, y + 36, 54 * (1 + Math.sin(t * 4 + i) * 0.06), 54 * (1 + Math.sin(t * 4 + i) * 0.06));
          ctx.restore();
          KG.Z(x, y, cw, ch, () => L.vaelg(v), 'vare_' + v);
        });
        if (sider > 1) {
          KG.btn(ctx, px + 56, py + 175 + ch + 11, 44, 'back', () => { L.side = (L.side + sider - 1) % sider; KG.sfx.tap(); }, 'lade_forrige', { pad: 14 });
          KG.btn(ctx, px + pw - 56, py + 175 + ch + 11, 44, 'next', () => { L.side = (L.side + 1) % sider; KG.sfx.tap(); }, 'lade_naeste', { pad: 14 });
        }
        /* bunden: større silo, sælg alt overskud og butikken */
        const by = py + ph - 138, sv = SIM.bygView(st, 'silo', now), alt = SIM.overskudI(st);
        if (sv.bygger) { KG.putFit(ctx, 'icon', { kind: 'hammer' }, px + 110, by + 60, 80, 80); ui.timer(ctx, px + 270, by + 60, SIM.clock(sv.left));
          KG.pillBtn(ctx, px + 390, by, 300, 120, String(sv.blade), () => { const r = SIM.bygSkynd(st, 'silo', KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say('Laden er større nu.'); KG.save(); }, 'silo_skynd', { gold: st.blade >= sv.blade, size: 48, art: { name: 'item', params: { kind: 'kloeverblad' } } }); }
        else if (sv.naeste) {
          const ok = SIM.afford(st, sv.naeste.pris);
          /* v0.32: er laden fuld, blinker Større-knappen */
          if (SIM.fri(st) <= 0 && ok) { ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 5); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px + 48, by - 12, 424, 144, 70) : ctx.rect(px + 48, by - 12, 424, 144); ctx.fill(); ctx.restore(); }
          KG.pillBtn(ctx, px + 60, by, 400, 120, 'Større', () => {
            const r = SIM.bygStart(st, 'silo', KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler lidt endnu.'); return; }
            KG.sfx.koeb(); KG.say('Laden bliver større. Det tager ' + sigTid(sv.naeste.tid) + '.'); KG.save();
          }, 'silo_op', { gold: ok, disabled: !ok, size: 48, art: { name: 'bygning', params: { kind: 'silo' } } });
          KG.price(ctx, px + 640, by + 60, sv.naeste.pris, 44, { maxW: 300 });
        }
        KG.pillBtn(ctx, KG.W / 2 - 230 + 110, by - 4, 460, 128, alt ? KG.fmt(alt) : '', () => {
          const r = SIM.saelgOverskud(st); if (!r.ok) { KG.sfx.laast(); KG.say('Der er intet til salg. Det hele er gemt.'); return; }
          KG.sfx.koeb(); FX.fly('coin', KG.W / 2 + 110, by + 40, Math.min(10, Math.ceil(r.moenter / 40)), r.moenter); KG.say('Du solgte overskuddet for ' + KG.fmt(r.moenter) + ' mønter. Såsæd, foder og det, du skal bruge til bestillinger og husene, ligger stadig i laden.'); KG.save();
        }, 'saelg_alt', { gold: alt > 0, disabled: !alt, size: 58, art: { name: 'item', params: { kind: 'coin' } } });
        KG.pillBtn(ctx, px + pw - 380, by, 320, 120, 'Butik', () => { KG.close(L); KG.open(LAG.butik()); }, 'til_butik', { size: 48, art: { name: 'icon', params: { kind: 'shop' } } });
      },
      /* én vare delt i tre kasser */
      drawDel(ctx, t, px, py, pw, ph) {
        const st = KG.st, v = L.valgt, C = KG.CROPS[v], f = fordel(st, v), ids = kasser(st, v), ud = KG.ease(Math.min(1, (t - L.t1) / 0.35));
        /* varen øverst */
        KG.putFit(ctx, 'item', { kind: v }, KG.W / 2 - 70, py + 200, 150, 140);
        ui.text(ctx, KG.W / 2 + 40, py + 204, String(f.har), 84, { fill: COL.ink, weight: 700, anchor: 'left', stroke: '#fff', sw: 10 });
        KG.Z(KG.W / 2 - 160, py + 130, 340, 140, () => KG.say(C.navn + '. Du har ' + f.har + '.'), 'del_vare');
        /* de tre kasser glider ud fra midten */
        const bw = ids.length === 3 ? 520 : 560, gap = 46, bh = 640, x0 = (KG.W - (ids.length * bw + (ids.length - 1) * gap)) / 2, y0 = py + 300;
        const inFly = {}; L.fly.forEach((a) => { inFly[a.to] = (inFly[a.to] || 0) + a.n; });
        const hover = L.drag && L.drag.moved ? L.hit(L.drag.x, L.drag.y) : null;
        L.boxes = [];
        ids.forEach((id, i) => {
          const K = KASSE[id], bx = KG.lerp(KG.W / 2 - bw / 2, x0 + i * (bw + gap), ud), by = y0;
          const B = { id, x: bx, y: by, w: bw, h: bh }; L.boxes.push(B);
          const u = L.hop[id] != null ? t - L.hop[id] : 9, sc = (1 + 0.12 * Math.exp(-6 * u) * Math.sin(u * 20)) * (hover && hover.id === id && id !== L.drag.from ? 1.04 : 1);
          const rz = L.ryst[id] != null ? t - L.ryst[id] : 9, rx = rz < 0.4 ? Math.sin(rz * 50) * 12 * (1 - rz / 0.4) : 0;
          ctx.save(); ctx.translate(bx + bw / 2 + rx, by + bh / 2); ctx.scale(sc, sc); ctx.translate(-bw / 2, -bh / 2);
          /* kassen */
          ctx.fillStyle = K.edge; ctx.beginPath(); ctx.roundRect(0, 8, bw, bh, 44); ctx.fill();
          const g = ctx.createLinearGradient(0, 0, 0, bh); g.addColorStop(0, K.fill); g.addColorStop(1, K.fill2);
          ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(0, 0, bw, bh, 44); ctx.fill();
          ctx.lineWidth = hover && hover.id === id && id !== L.drag.from ? 12 : 7; ctx.strokeStyle = hover && hover.id === id && id !== L.drag.from ? '#ffc22e' : K.edge; ctx.stroke();
          /* ikonet i en hvid cirkel og det store tal */
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(110, 100, 76, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = K.edge; ctx.stroke();
          kasseIkon(ctx, st, v, id, 110, 100, 104);
          ui.text(ctx, bw - 130, 170, K.navn, 36, { fill: K.edge, weight: 700, stroke: '#fff', sw: 8 });
          ui.text(ctx, bw - 130, 104, String(f[id]), 96, { fill: COL.ink, weight: 700, stroke: '#fff', sw: 12 });
          /* stykkerne i kassen */
          const vis = Math.max(0, f[id] - (inFly[id] || 0) - (L.drag && L.drag.from === id && L.drag.moved ? L.drag.n : 0)), cols = 5, sz = 92, gx = (bw - cols * 96) / 2 + 48, gy = 240, maks = id === 'saelg' ? 5 : 15;
          for (let j = 0; j < Math.min(vis, maks); j++) {
            const c = j % cols, r = Math.floor(j / cols), w = Math.sin(t * 3 + j * 1.7) * 0.04;
            ctx.save(); ctx.translate(gx + c * 96, gy + r * 100); ctx.rotate(w); KG.putFit(ctx, 'item', { kind: v }, 0, 0, sz, sz); ctx.restore();
          }
          if (vis > maks) ui.text(ctx, bw / 2, gy + Math.ceil(maks / cols) * 100 - 6, '+' + (vis - maks), 54, { fill: COL.ink, weight: 700 });
          ctx.restore();
          /* trykzone til kassen og sælg-knappen i salgskassen */
          KG.Z(bx, by, bw, bh, () => L.tapKasse(id), 'boks_' + id);
          if (id === 'saelg') {
            /* v0.33 (Kaspers ønske 13/12): sælg 1, 5 eller 10, eller det hele. Så kan man gemme resten til en bestilling */
            const sx = bx + 30, sy = by + bh - 130, sw = bw - 60; B.btn = [sx, sy - 130, sw, 240];
            const saelgN = (n) => {
              const res = SIM.saelg(st, v, n); if (!res.ok) { KG.sfx.laast(); L.ryst.saelg = KG.time; return; }
              KG.sfx.koeb(); FX.fly('coin', bx + bw / 2, sy + 40, Math.min(10, Math.max(2, Math.ceil(res.moenter / 30))), res.moenter);
              KG.say('Du solgte ' + res.n + ' ' + C.navn.toLowerCase() + '.'); KG.save(); if (KG.RUND) KG.RUND.on('saelg');
            };
            const bwN = (sw - 2 * 20) / 3;
            [1, 5, 10].forEach((n, k) => {
              const ok = f.saelg >= n;
              KG.pillBtn(ctx, sx + k * (bwN + 20), sy - 125, bwN, 100, String(n), () => saelgN(n), 'saelg' + n + '_' + v, { gold: ok, disabled: !ok, size: 50 });
            });
            KG.pillBtn(ctx, sx, sy, sw, 110, f.saelg ? 'Alle ' + KG.fmt(Math.round(f.saelg * C.pris * SIM.salgFaktor(KG.st, v))) : '', () => saelgN(), 'saelg_' + v, { gold: f.saelg > 0, disabled: !f.saelg, size: 50, art: { name: 'item', params: { kind: 'coin' } } });
          }
        });
        /* stykker, der flyver ind i en kasse. Kassen hopper, når de lander */
        for (let i = L.fly.length - 1; i >= 0; i--) {
          const a = L.fly[i], u = (t - a.t0) / a.dur;
          if (u >= 1) { L.fly.splice(i, 1); L.hop[a.to] = t; if (a.n) { if (a.to === 'saelg') KG.sfx.moent(); else KG.sfx.saa(); } continue; }
          const e = KG.ease(u), x = KG.lerp(a.x0, a.x1, e), y = KG.lerp(a.y0, a.y1, e) - Math.sin(u * Math.PI) * 120;
          for (let j = 0; j < Math.min(5, Math.max(1, a.n)); j++) KG.putFit(ctx, 'item', { kind: v }, x + j * 14, y - j * 10, 90, 90);
        }
        /* det, fingeren bærer. Holder man stille på en kasse, tager man flere */
        const d = L.drag;
        if (d) {
          if (!d.moved && t - d.t0 > 0.45) { const n = Math.min(d.max, 1 + Math.floor((t - d.t0 - 0.45) / 0.22)); if (n > d.n) { d.n = n; KG.sfx.tap(); } }
          if (d.moved) {
            for (let j = Math.min(5, d.n) - 1; j >= 0; j--) KG.putFit(ctx, 'item', { kind: v }, d.x + j * 14, d.y - 20 - j * 12, 110, 110);
            if (d.n > 1) ui.badge(ctx, d.x + 60, d.y - 80, d.n, 36);
          } else if (d.n > 1) { const B = L.box(d.from); if (B) ui.badge(ctx, B.x + B.w / 2, B.y + 200, d.n, 44); }
        }
        /* første gang: en hånd viser, at man kan trække et stykke fra mønten over i frøposen eller dyret */
        if (!st.sete.lade_traek && !d && !L.fly.length && f.saelg > 0 && ids.length > 1 && ud >= 1) {
          const A = L.box('saelg'), B = L.box(ids[0]), u = ((t - L.t1) % 2.2) / 2.2, e = KG.ease(Math.min(1, Math.max(0, (u - 0.15) / 0.6)));
          const hx = KG.lerp(A.x + A.w / 2, B.x + B.w / 2, e), hy = KG.lerp(A.y + 280, B.y + 280, e) - Math.sin(e * Math.PI) * 140;
          ctx.save(); ctx.globalAlpha *= u > 0.85 ? (1 - u) / 0.15 : 1;
          KG.putFit(ctx, 'item', { kind: v }, hx, hy - 30, 100, 100); ui.hand(ctx, hx + 20, hy + 10, 1.1, 0.3);
          ctx.restore();
        }
      },
      key(k) { if (k === 'Escape') { if (L.valgt) L.tilbage(); else KG.close(L); } }
    };
    return L;
  };
  const G0 = () => KG.G;

  /* ---------- V3.01: mestring og portioner i husets panel ---------- */
  /* tre stjerner og en lille bjælke, der viser, hvor langt der er til den næste */
  const mestStjerner = (ctx, id, x, y) => {
    const st = KG.st, m = SIM.mestView(st, id);
    for (let i = 0; i < 3; i++) KG.putFit(ctx, 'icon', { kind: 'star' }, x + i * 62, y, 56, 56, { alpha: i < m.stjerner ? 1 : 0.22 });
    if (m.naeste != null) bar(ctx, x - 26, y + 38, 176, 14, m.frac);
    KG.Z(x - 34, y - 34, 196, 92, () => KG.say(m.stjerner >= 3 ? KG.MESTRING.siger.alle : KG.MESTRING.siger.info), 'mestring');
  };
  const ORD = { 1: 'én', 2: 'to', 3: 'tre', 5: 'fem' };
  /* knapper med store tal: 1, 2, 3 og 5. Grå med lås, hvis huset ikke er opgraderet til den, eller den tager over 6 timer */
  const portionRad = (ctx, L, id, x0, y) => {
    const st = KG.st, B = KG.BYG[id], har = SIM.portioner(st, id), valgt = SIM.portion(st, id), M = KG.MESTRING.siger;
    /* V3.11 (Kaspers ønske 20/12): før stod den første vare (fx ribssyltetøj) her, så mange troede, at huset kun kunne lave den.
       Nu står der, at tallet gælder hver plads og alle varer i huset, og en lille stak kasser viser "flere ad gangen" */
    ui.text(ctx, x0 + 80, y - 18, 'Antal ad gangen på hver plads. Gælder alle varer.', 26, { fill: COL.soft, weight: 700, anchor: 'left' });
    for (let j = 0; j < 3; j++) KG.putFit(ctx, 'groentkasse', { fuld: 1 }, x0 + 14 + j * 12, y + 70 - j * 22, 58, 50);
    KG.Z(x0 - 20, y, 96, 96, () => KG.say(M.portionInfo || 'Tallene vælger, hvor mange huset laver ad gangen på én plads. Det gælder alle varerne i huset.'), 'portion_info');
    KG.PORTION.forEach((q, i) => {
      const bx = x0 + 80 + i * 122, bw = 110, bh = 96, ejet = har.indexOf(q.n) >= 0, mulig = SIM.portionMulig(st, id, q.n);
      if (!ejet || !mulig) {
        ui.pill(ctx, bx, y, bw, bh, { gold: false }); ctx.save(); ctx.globalAlpha *= 0.45; ui.text(ctx, bx + bw / 2 - 16, y + bh / 2 + 3, q.n + '×', 52, { fill: COL.ink, weight: 700 }); ctx.restore();
        ui.lock(ctx, bx + bw - 26, y + bh - 24, 18);
        KG.Z(bx - 4, y - 6, bw + 8, bh + 12, () => { KG.sfx.laast(); KG.say(ejet ? M.portionLang : M.portionLaast); }, 'portion' + q.n);
        return;
      }
      KG.pillBtn(ctx, bx, y, bw, bh, q.n + '×', () => {
        const r = SIM.vaelgPortion(st, id, q.n); if (!r.ok) { KG.sfx.laast(); return; }
        KG.say('Nu laver huset ' + ORD[q.n] + ' ad gangen. Det gælder alle varerne i huset.'); KG.save();
      }, 'portion' + q.n, { gold: q.n === valgt, size: 54 });
      if (q.n === valgt) KG.putFit(ctx, 'icon', { kind: 'check' }, bx + bw - 14, y + 10, 38, 38);
    });
    /* opgrader til den næste portion */
    const nx = SIM.portionNaeste(st, id), ux = x0 + 80 + 4 * 122 + 10;
    if (!nx) { ui.text(ctx, ux + 190, y + 50, 'Største portion', 36, { fill: COL.green, weight: 700 }); return; }
    const ok = SIM.afford(st, nx.pris) && (!nx.mat || SIM.harMat(st, nx.mat));
    KG.pillBtn(ctx, ux, y, 200, 96, String(nx.n), () => {
      const r = SIM.portionKoeb(st, id, KG.now());
      if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'mat' ? M.mat : 'Du mangler lidt endnu.'); return; }
      KG.sfx.koeb(); FX.pop(ux + 100, y + 48, '#ffe27a'); KG.say(M.opgraderet + ' Nu laver huset ' + ORD[r.valgt] + ' ad gangen.'); KG.save();
    }, 'portion_koeb', { gold: ok, disabled: !ok, size: 50, art: { name: 'icon', params: { kind: 'hammer' } } });
    if (nx.mat) {
      KG.price(ctx, ux + 220, y + 26, nx.pris, 32, { anchor: 'left' });
      let mx = ux + 220; Object.keys(nx.mat).forEach((k) => { const ok2 = SIM.harMat(st, { [k]: nx.mat[k] }); KG.putFit(ctx, 'item', { kind: k }, mx + 18, y + 74, 36, 36); ui.text(ctx, mx + 42, y + 76, String(nx.mat[k]), 32, { fill: ok2 ? COL.ink : COL.red, weight: 600, anchor: 'left' }); mx += 110; });
    } else KG.price(ctx, ux + 220, y + 50, nx.pris, 36, { anchor: 'left' });
  };

  /* ---------- et hus eller et middel: byg, opgrader og forædl ---------- */
  LAG.byg = (id) => {
    const B = KG.BYG[id];
    const L = {
      name: 'byg', id,
      enter() { const b = KG.st.byg[id], ruin = B.slidt && !b.lvl && !b.doneAt; KG.intro('byg_' + id + (ruin ? '_ruin' : ''), ruin ? B.slidt : B.siger, ruin ? B.gammel : B.navn); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), v = SIM.bygView(st, id, now), ruin = !!B.slidt && !v.lvl, husAaben = B.type === 'hus' && v.lvl > 0;
        /* v0.29: et bygget hus har pladser og en udvid-knap, så panelet er højere */
        /* V3.01: portioner og mestring giver en række mere, så panelet er lidt højere */
        const pw = 1500, ph = husAaben ? 990 : 820, px = (KG.W - pw) / 2, py = (husAaben ? 45 : 130) + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 80, ruin ? B.gammel : B.navn, 62);
        art(ctx, bygArt(id, ruin), px + 220, py + 300, 260, 260, { alpha: v.lvl || v.bygger || ruin ? 1 : 0.55 });
        KG.Z(px + 80, py + 160, 280, 300, () => KG.say(ruin ? B.slidt : B.siger), 'byg_info');
        const x0 = px + 420, w0 = pw - 500;
        if (v.lvl && v.max > 1) { for (let i = 0; i < v.max; i++) KG.putFit(ctx, 'icon', { kind: 'star' }, px + 150 + i * 70, py + 490, 54, 54, { alpha: i < v.lvl ? 1 : 0.25 }); }
        /* bygger: ur og "gør færdig" */
        if (v.bygger && !husAaben) {
          KG.putFit(ctx, 'icon', { kind: 'hammer' }, x0 + 50, py + 250, 70, 70);
          ui.text(ctx, x0 + 110, py + 250, ruin ? 'Bliver renoveret' : v.lvl ? 'Bliver bygget større' : 'Bliver bygget', 44, { fill: COL.ink, weight: 700, anchor: 'left' });
          bar(ctx, x0, py + 320, w0 - 80, 34, v.frac); ui.timer(ctx, x0 + (w0 - 80) / 2, py + 400, SIM.clock(v.left));
          KG.pillBtn(ctx, x0, py + ph - 200, 520, 110, 'Gør færdig', () => { const r = SIM.bygSkynd(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say(B.bestemt + (B.flertal ? ' er færdige.' : ' er færdig.')); KG.save(); }, 'skynd', { gold: st.blade >= v.blade, size: 42, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          ui.text(ctx, x0 + 570, py + ph - 145, String(v.blade), 46, { fill: COL.ink, weight: 700, anchor: 'left' });
        } else if (!v.lvl || (B.type !== 'hus' && v.naeste)) {
          /* ikke bygget, eller et middel, der kan blive bedre */
          const nx = v.naeste;
          KG.lines(ctx, x0, py + 220, ruin ? B.slidt : B.siger, 38, w0 - 40, { fill: COL.ink, anchor: 'left', weight: 500 });
          if (v.laast) { ui.pill(ctx, x0, py + ph - 200, 380, 110, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, x0 + 70, py + ph - 145, 70, 70); ui.text(ctx, x0 + 230, py + ph - 143, 'Niveau ' + v.niveau, 44, { fill: COL.ink, weight: 700 }); }
          else if (v.travl) KG.lines(ctx, x0, py + ph - 150, 'Værkstedet bygger ' + KG.BYG[v.travl].navn.toLowerCase() + '. Vent til det er færdigt.', 36, w0 - 40, { fill: COL.soft, anchor: 'left', weight: 600 });
          else {
            const ok = SIM.afford(st, nx.pris);
            KG.pillBtn(ctx, x0, py + ph - 200, 440, 110, ruin ? 'Renovér' : v.lvl ? 'Opgrader' : 'Byg', () => {
              const r = SIM.bygStart(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler lidt endnu.'); return; }
              KG.sfx.koeb(); FX.pop(x0 + 220, py + ph - 150, '#ffe27a'); KG.say(B.bestemt + (ruin ? ' bliver renoveret.' : B.flertal ? ' bliver bygget.' : ' bliver bygget.') + ' Det tager ' + sigTid(nx.tid) + '.'); KG.save();
            }, 'byg_start', { gold: ok, disabled: !ok, size: 48, art: { name: 'icon', params: { kind: 'hammer' } } });
            KG.price(ctx, x0 + 640, py + ph - 145, nx.pris, 40, { maxW: 360 });
            KG.putFit(ctx, 'icon', { kind: 'sun' }, x0 + 860, py + ph - 145, 50, 50); ui.text(ctx, x0 + 900, py + ph - 143, durTxt(nx.tid), 40, { fill: COL.ink, weight: 700, anchor: 'left' });
          }
        } else if (B.type !== 'hus') {
          KG.lines(ctx, x0, py + 220, B.siger, 38, w0 - 40, { fill: COL.ink, anchor: 'left', weight: 500 });
          KG.putFit(ctx, 'icon', { kind: 'check' }, x0 + 40, py + ph - 145, 70, 70); ui.text(ctx, x0 + 100, py + ph - 143, 'Færdig', 46, { fill: COL.green, weight: 700, anchor: 'left' });
        } else {
          /* huset er bygget: opskrifterne til højre, pladserne til venstre og udvid nederst (v0.29) */
          const S = SIM.slots(st, id, now), ledig = S.some((q) => q.state === 'ledig');
          /* V3.05: højst fire opskrifter ad gangen (syltehuset har seks). Pilen til højre viser resten. Vinduet åbner på en side, hvor man kan lave noget */
          const PER = 4, sider = Math.ceil(B.opskrift.length / PER);
          if (L.oside == null) { const j = B.opskrift.findIndex((o, r) => SIM.kanLave(st, id, r)); L.oside = j < 0 ? 0 : Math.floor(j / PER); }
          const fra = L.oside * PER, nO = Math.min(PER, B.opskrift.length);
          if (sider > 1) {
            const ax = px + pw - 48, ay = py + 262 + (ph - 262 - 150) / 2;
            if (L.oside > 0) KG.btn(ctx, ax, ay - 60, 40, 'back', () => { L.oside--; KG.sfx.tap(); }, 'opskrift_tilbage');
            if (L.oside < sider - 1) KG.btn(ctx, ax, ay + 60, 40, 'next', () => { L.oside++; KG.sfx.tap(); }, 'opskrift_frem', { gold: true });
            for (let j = 0; j < sider; j++) { ctx.fillStyle = j === L.oside ? COL.ink : 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.arc(ax + (j - (sider - 1) / 2) * 26, ay, 8, 0, 7); ctx.fill(); }
          }
          /* V3.01: mestringens stjerner øverst til venstre og portionerne over opskrifterne */
          mestStjerner(ctx, id, px + pw - 330, py + 76);
          const nValgt = SIM.portion(st, id);
          portionRad(ctx, L, id, x0, py + 150);
          const top = py + 262, rum = ph - 262 - 150, ch = Math.min(230, Math.floor((rum - (nO - 1) * 16) / nO)), f = ch / 230;
          B.opskrift.forEach((o, r) => {
            if (r < fra || r >= fra + PER) return;
            /* V3.07: er den valgte portion for lang til opskriften, laves den største, der kan nås (mindst én) */
            const n = SIM.portionFor(st, id, r, nValgt), tid = SIM.prodTid(st, id, r, n), forLang = !SIM.portionOk(st, id, r, n);
            const y = top + (r - fra) * (ch + 16), ow = w0 - 40, aktiv = S.some((q) => q.r === r && q.state !== 'ledig');
            ui.card(ctx, x0 - 20, y, ow + 40, ch, { green: aktiv });
            let x = x0 + 40;
            const iy = y + 80 * f, ty = y + ch - 70 * f;
            /* v0.29b: honningkager har fire varer. Så står de tættere */
            const tæt = Object.keys(o.ind).length >= 4, trin = tæt ? 88 : 130, isz = Math.max(60, (tæt ? 72 : 90) * f);
            Object.keys(o.ind).forEach((k) => {
              const har = SIM.har(st, k), brug = o.ind[k] * n, ok = har >= brug;
              KG.putFit(ctx, 'item', { kind: k }, x + 30, iy, isz, isz);
              ui.text(ctx, x + 30, ty, Math.min(har, 999) + '/' + brug, Math.max(28, (tæt ? 30 : 34) * f), { fill: ok ? COL.green : '#c0503a', weight: 700 });
              KG.Z(x - 10, y + 10, trin - 8, ch - 20, () => KG.say(KG.CROPS[k].navn + '. Du har ' + har + ' i laden og skal bruge ' + brug + '.'), 'ind_' + r + '_' + k);
              x += trin;
            });
            if (o.saeg) {
              /* v0.28: drivhuset. Egen såsæd fra laden, ellers købes den */
              const har = SIM.har(st, o.saeg), egen = har >= n;
              KG.putFit(ctx, 'item', { kind: o.saeg }, x + 30, iy, isz, isz);
              if (egen) ui.text(ctx, x + 30, ty, n + '/' + Math.min(har, 999), Math.max(28, 34 * f), { fill: COL.green, weight: 700 });
              else KG.price(ctx, x + 30, ty + 2, { moenter: o.froe * (n - Math.min(har, n)) }, 32);
              KG.Z(x - 20, y + 10, 100, ch - 20, () => KG.say(egen ? 'Du sår med en af dine egne ' + KG.CROPS[o.saeg].navn.toLowerCase() + ' fra laden. Det er gratis.' : 'Du har ingen ' + KG.CROPS[o.saeg].navn.toLowerCase() + ' i laden. Så køber du frø for ' + o.froe + ' mønter.'), 'ind_' + r + '_' + o.saeg);
              x += 130;
            }
            KG.putFit(ctx, 'icon', { kind: 'next' }, x + 10, iy + 10, (tæt ? 48 : 60) * Math.max(0.8, f), (tæt ? 48 : 60) * Math.max(0.8, f)); x += tæt ? 56 : 80;
            Object.keys(o.ud).forEach((k) => { KG.putFit(ctx, 'item', { kind: k }, x + 40, iy, isz + 10, isz + 10); ui.text(ctx, x + 40, ty, '+' + o.ud[k] * n, Math.max(30, 36 * f), { fill: COL.green, weight: 700 }); KG.Z(x - 10, y + 10, 110, ch - 20, () => KG.say(KG.CROPS[k].navn + '.'), 'ud_' + r + '_' + k); x += 140; });
            const bx = x0 + ow - 400, bh = Math.max(84, 110 * f), byy = y + (ch - bh) / 2;
            /* V3.01 del A: agurker i drivhuset kræver, at man har fået agurker (niveau) */
            if (!SIM.opskriftAaben(st, o)) {
              const nv = SIM.opskriftNiveau(o), hv = o.kraeverTrae || o.kraever;
              ui.pill(ctx, bx + 160, byy, 240, bh, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, bx + 205, byy + bh / 2, 46, 46);
              ui.text(ctx, bx + 300, byy + bh / 2 + 2, 'Niveau ' + nv, 32, { fill: COL.ink, weight: 700 });
              KG.Z(bx + 160, byy, 240, bh, () => { KG.sfx.laast(); KG.say(KG.CROPS[hv].navn + ' får du på niveau ' + nv + '.'); }, 'prod_laast' + r);
              return;
            }
            const kan = SIM.kanLave(st, id, r, n) && ledig, tc = forLang ? '#c0503a' : COL.ink;
            if (tæt) ui.text(ctx, bx + 280, y + 26, durTxt(tid), 28, { fill: tc, weight: 700 });
            else { KG.putFit(ctx, 'icon', { kind: 'sun' }, bx + 30, y + ch / 2, 40, 40); ui.text(ctx, bx + 55, y + ch / 2 + 4, durTxt(tid), 32, { fill: tc, weight: 700, anchor: 'left' }); }
            /* V3.01: en portion, der tager over 6 timer, kan ikke startes. Knappen er grå med en lås */
            if (forLang) {
              ui.pill(ctx, bx + 160, byy, 240, bh, { gold: false }); ui.lock(ctx, bx + 280, byy + bh / 2, Math.min(34, bh * 0.36));
              KG.Z(bx + 152, byy - 8, 256, bh + 16, () => { KG.sfx.laast(); KG.say(KG.MESTRING.siger.lang); }, 'prod_start' + r);
              return;
            }
            KG.pillBtn(ctx, bx + 160, byy, 240, bh, n > 1 ? 'Start ' + n + '×' : 'Start', () => {   // V3.11: knappen viser, hvor mange der laves
              const res = SIM.prodStart(st, id, r, KG.now());
              if (!res.ok) { KG.sfx.laast(); KG.say(res.why === 'travl' ? (S.length > 1 ? 'Alle pladser er i gang. Vent, eller udvid huset.' : 'Huset er i gang. Vent til det er færdigt, eller udvid huset.') : res.why === 'lang' ? KG.MESTRING.siger.lang : 'Du mangler noget i laden. Gem det, når du høster.'); return; }
              KG.sfx.saa(); KG.say('Sådan. Det tager ' + sigTid(res.tid || tid) + '. Kom tilbage senere.'); KG.save();
            }, 'prod_start' + r, { gold: kan, disabled: !kan, size: 46, art: { name: 'icon', params: { kind: 'play' } } });
          });
          /* pladserne: én pr. trin */
          const sx = px + 40, sw = 340, sh = 76, sy0 = py + 530;
          S.forEach((q) => {
            const y = sy0 + q.i * (sh + 10), nm = q.i ? String(q.i) : '';
            ui.card(ctx, sx, y, sw, sh, { green: q.state === 'faerdig' });
            if (q.state === 'ledig') { ui.text(ctx, sx + sw / 2, y + sh / 2 + 4, 'Ledig plads', 32, { fill: COL.soft, weight: 600 }); return; }
            const k = Object.keys(q.ud)[0];
            KG.putFit(ctx, 'item', { kind: k }, sx + 44, y + sh / 2, 60, 60);
            if (q.n > 1) ui.badge(ctx, sx + 18, y + 16, q.ud[k], 20);   // V3.01: en stor portion viser antallet
            if (q.state === 'faerdig') { KG.pillBtn(ctx, sx + 100, y + 8, sw - 112, sh - 16, 'Hent', () => { KG.close(L); KG.G.prodHent(id, q.i); }, 'prod_hent' + nm, { gold: true, size: 36 }); return; }
            bar(ctx, sx + 88, y + 14, 130, 18, q.frac); ui.text(ctx, sx + 153, y + 54, SIM.clock(q.left), 28, { fill: COL.ink, weight: 700 });
            KG.pillBtn(ctx, sx + 230, y + 10, 100, sh - 20, String(q.blade), () => { const res = SIM.prodSkynd(st, id, KG.now(), q.i); if (!res.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.save(); }, 'prod_skynd' + nm, { gold: st.blade >= q.blade, size: 28, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          });
          /* udvid: én plads mere. Imens kører pladserne videre */
          const uy = py + ph - 128;
          if (v.bygger) {
            KG.putFit(ctx, 'icon', { kind: 'hammer' }, x0 + 30, uy + 50, 60, 60);
            ui.text(ctx, x0 + 80, uy + 30, 'Bliver udvidet', 36, { fill: COL.ink, weight: 700, anchor: 'left' });
            bar(ctx, x0 + 80, uy + 64, 380, 26, v.frac); ui.text(ctx, x0 + 600, uy + 78, SIM.clock(v.left), 34, { fill: COL.ink, weight: 700 });
            KG.pillBtn(ctx, x0 + 720, uy, 260, 100, String(v.blade), () => { const r = SIM.bygSkynd(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say(B.bestemt + ' er udvidet. Nu er der en plads mere.'); KG.save(); }, 'skynd', { gold: st.blade >= v.blade, size: 40, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          } else if (v.naeste) {
            const nx = v.naeste, ok = SIM.afford(st, nx.pris);
            KG.pillBtn(ctx, x0, uy, 340, 100, 'Udvid', () => {
              const r = SIM.bygStart(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'niveau' ? 'Det kræver et højere niveau.' : 'Du mangler lidt endnu.'); return; }
              KG.sfx.koeb(); KG.say(B.bestemt + ' bliver udvidet med en plads mere. Det tager ' + sigTid(nx.tid) + '.'); KG.save();
            }, 'byg_start', { gold: ok, disabled: !ok, size: 44, art: { name: 'icon', params: { kind: 'hammer' } } });
            ui.text(ctx, x0 + 370, uy + 50, '+1 plads', 34, { fill: COL.ink, weight: 700, anchor: 'left' });
            KG.price(ctx, x0 + 715, uy + 52, nx.pris, 36, { maxW: 300 });
            KG.putFit(ctx, 'icon', { kind: 'sun' }, x0 + 905, uy + 50, 44, 44); ui.text(ctx, x0 + 935, uy + 52, durTxt(nx.tid), 34, { fill: COL.ink, weight: 700, anchor: 'left' });
          } else ui.text(ctx, x0 + 300, uy + 50, 'Fuldt udbygget', 36, { fill: COL.green, weight: 700 });
          /* V3.11: teksten om laden står nu i linjen over tallene (portionRad) */
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- gårdbutikken (v0.29, Kaspers ønske 12/12) ----------
     Hylderne: tryk på en tom hylde og vælg en vare fra laden. Kunderne køber et stk. ad gangen, også mens man er væk.
     Pengene ligger i kassen, til man henter dem. Udvid giver flere hylder */
  /* V3.18 (Kaspers ønske 26/12): slagterboden er gårdbutikkens nabo og bruger samme vindue. hvem er 'slagter' eller intet.
     BU har de samme greb for begge butikker (SIM.BUTIK i sim/udvid.js). To faner øverst skifter mellem dem */
  LAG.gaardbutik = (hvem) => {
    const sl = hvem === 'slagter' && !!(SIM.BUTIK && KG.BYG.slagterbod);
    const BU = SIM.BUTIK ? SIM.BUTIK[sl ? 'slagter' : 'gaard'] : { byg: 'gaardbutik', view: SIM.butikView, kan: SIM.butikKan, stil: SIM.butikStil, tom: SIM.butikTom, hylder: SIM.hylder };
    const bid = BU.byg, B = KG.BYG[bid];
    const L = {
      name: 'gaardbutik', hvem: sl ? 'slagter' : 'gaard', valg: -1, vside: 0,
      enter() { KG.intro('byg_' + bid, B.siger, B.navn); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), v = BU.view(st, now), bv = SIM.bygView(st, bid, now);
        const pw = 1500, ph = 880, px = (KG.W - pw) / 2, py = 100 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 76, L.valg >= 0 ? 'Vælg en vare' : B.navn, 60);
        /* kassen */
        ui.pill(ctx, px + 50, py + 40, 330, 80, { gold: v.kasse > 0 });
        KG.putFit(ctx, 'item', { kind: 'coin' }, px + 100, py + 80, 60, 60);
        ui.text(ctx, px + 140, py + 82, KG.fmt(v.kasse), 40, { fill: COL.ink, weight: 700, anchor: 'left' });
        if (v.kasse > 0) KG.Z(px + 50, py + 40, 330, 80, () => { KG.close(L); KG.G.butikKasse(sl ? 'slagter' : undefined); }, 'kasse_hent');
        else KG.Z(px + 50, py + 40, 330, 80, () => KG.say('Kassen er tom. Når kunderne køber noget, ligger pengene her.'), 'kasse_info');
        if (KG.OE_UI && L.valg < 0) KG.OE_UI.knap(ctx, px + pw - 160, py + 80, L);   // V3.01 del F: Ø-mærket
        /* V3.18: fanerne. Gårdbutikken og slagterboden. Er slagterboden ikke sat i stand, åbner fanen dens eget vindue */
        if (L.valg < 0 && KG.BYG.slagterbod && st.niveau >= (KG.BYG.slagterbod.niveau || 1) && !tut()) {
          const fw = 96, fx = px + pw - 250 - 2 * fw - 12, fy = py + 44, harSl = SIM.bygLvl(st, 'slagterbod', now) > 0;
          [['gaard', 'broed'], ['slagter', 'skinke']].forEach((q, i) => {
            const on = (q[0] === 'slagter') === sl;
            ui.pill(ctx, fx + i * (fw + 12), fy, fw, 72, { gold: on });
            KG.putFit(ctx, 'item', { kind: q[1] }, fx + i * (fw + 12) + fw / 2, fy + 36, 54, 54, { alpha: on || q[0] === 'gaard' || harSl ? 1 : 0.6 });
            if (q[0] === 'slagter' && !harSl) KG.putFit(ctx, 'icon', { kind: 'hammer' }, fx + i * (fw + 12) + fw - 14, fy + 14, 36, 36);
            KG.Z(fx + i * (fw + 12), fy, fw, 72, () => {
              KG.sfx.tap(); if (on) { KG.say(B.navn + '.'); return; }
              KG.close(L);
              if (q[0] === 'slagter' && !harSl) KG.open(LAG.byg('slagterbod')); else KG.open(LAG.gaardbutik(q[0] === 'slagter' ? 'slagter' : undefined));
            }, 'fane_' + q[0]);
          });
        }
        if (L.valg >= 0) {
          /* vælg en vare fra laden */
          const kan = BU.kan(st);
          if (!kan.length) KG.lines(ctx, px + 120, py + 300, sl ? KG.V318.siger.slagterTom : 'Laden har ingen varer til butikken. Pluk frugt og bær, eller lav brød, syltetøj, ost eller most.', 40, pw - 240, { fill: COL.ink, anchor: 'left', weight: 600 });
          /* V3.05: 12 varer pr. side, for nu kan frugt og bær også sælges her. Pilene nederst viser resten */
          const PER = 12, sider = Math.max(1, Math.ceil(kan.length / PER)); if (L.vside >= sider) L.vside = sider - 1;
          kan.slice(L.vside * PER, L.vside * PER + PER).forEach((k, j) => {
            const c = j % 4, r = Math.floor(j / 4), x = px + 60 + c * 350, y = py + 150 + r * 190, stk = Math.min(SIM.hyldePlads(k), SIM.har(st, k));
            ui.card(ctx, x, y, 330, 176, {});
            KG.putFit(ctx, 'item', { kind: k }, x + 76, y + 74, 104, 104);
            ui.badge(ctx, x + 34, y + 32, stk, 26);
            KG.price(ctx, x + 228, y + 48, { moenter: SIM.butikPris(k, st) }, 32, { plain: true });
            ui.text(ctx, x + 228, y + 94, SIM.har(st, k) + ' i laden', 26, { fill: COL.soft, weight: 600 });
            ui.text(ctx, x + 165, y + 148, KG.CROPS[k].navn, KG.CROPS[k].navn.length > 15 ? 26 : 30, { fill: COL.ink, weight: 700 });
            KG.Z(x, y, 330, 176, () => {
              const r2 = BU.stil(st, L.valg, k, null, KG.now());
              if (!r2.ok) { KG.sfx.laast(); return; }
              KG.sfx.saa(); KG.say(KG.CROPS[k].navn + ' står nu på hylden.'); L.valg = -1; KG.save();
            }, 'butik_vare_' + k);
          });
          if (sider > 1) {
            const ax = px + pw - 190, ay = py + ph - 90;
            if (L.vside > 0) KG.btn(ctx, ax - 90, ay, 44, 'back', () => { L.vside--; KG.sfx.tap(); }, 'butik_side_tilbage');
            if (L.vside < sider - 1) KG.btn(ctx, ax + 90, ay, 44, 'next', () => { L.vside++; KG.sfx.tap(); }, 'butik_side_frem', { gold: true });
            for (let j = 0; j < sider; j++) { ctx.fillStyle = j === L.vside ? COL.ink : 'rgba(90,52,24,.25)'; ctx.beginPath(); ctx.arc(ax + (j - (sider - 1) / 2) * 30, ay, 9, 0, 7); ctx.fill(); }
          }
          KG.pillBtn(ctx, px + 60, py + ph - 140, 320, 100, 'Tilbage', () => { L.valg = -1; }, 'butik_tilbage', { size: 40 });
        } else {
          /* hylderne */
          v.hylder.forEach((h, i) => {
            const c = i % 3, r = Math.floor(i / 3), x = px + 60 + c * 465, y = py + 160 + r * 190;
            ui.card(ctx, x, y, 445, 172, { green: !!h.vare });
            if (!h.vare) { KG.plusBtn(ctx, x + 222, y + 70, () => { L.valg = i; KG.sfx.tap(); }, 'hylde' + i, 30); ui.text(ctx, x + 222, y + 145, 'Tom hylde', 30, { fill: COL.soft, weight: 600 }); return; }
            KG.putFit(ctx, 'item', { kind: h.vare }, x + 80, y + 80, 110, 110);
            ui.badge(ctx, x + 36, y + 30, h.n, 28);
            ui.text(ctx, x + 285, y + 48, KG.CROPS[h.vare].navn, KG.CROPS[h.vare].navn.length > 17 ? 23 : 26, { fill: COL.ink, weight: 700 });
            KG.prisStk(ctx, x + 290, y + 92, SIM.butikPris(h.vare, st), 30);   // V3.16: som ved Søen
            bar(ctx, x + 175, y + 118, 230, 20, h.frac); ui.text(ctx, x + 270, y + 158, 'Næste kunde ' + SIM.clock(h.left), 23, { fill: COL.soft, weight: 600 });
            KG.Z(x, y, 300, 172, () => KG.say(KG.CROPS[h.vare].navn + '. ' + h.n + ' stk. på hylden. Kunderne betaler ' + SIM.butikPris(h.vare, st) + ' mønter stykket. Hylden er tom om ' + sigTid(Math.round(h.helt / 1000)) + '.'), 'hylde_info' + i);
            KG.btn(ctx, x + 425, y + 150, 26, 'close', () => { const r2 = BU.tom(st, i, KG.now()); if (r2.ok) { KG.sfx.tap(); KG.say('Varerne er lagt tilbage i laden.'); KG.save(); } }, 'hylde_tom' + i);
          });
          /* flere hylder */
          const uy = py + ph - 130, x0 = px + 60;
          if (bv.bygger) {
            KG.putFit(ctx, 'icon', { kind: 'hammer' }, x0 + 30, uy + 50, 60, 60);
            ui.text(ctx, x0 + 80, uy + 30, 'Bliver udvidet', 36, { fill: COL.ink, weight: 700, anchor: 'left' });
            bar(ctx, x0 + 80, uy + 64, 420, 26, bv.frac); ui.text(ctx, x0 + 640, uy + 78, SIM.clock(bv.left), 34, { fill: COL.ink, weight: 700 });
            KG.pillBtn(ctx, x0 + 760, uy, 260, 100, String(bv.blade), () => { const r = SIM.bygSkynd(st, bid, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say(B.bestemt + ' har fået flere hylder.'); KG.save(); }, 'skynd', { gold: st.blade >= bv.blade, size: 40, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          } else if (bv.naeste) {
            const nx = bv.naeste, ok = SIM.afford(st, nx.pris);
            KG.pillBtn(ctx, x0, uy, 440, 100, 'Udvid', () => {
              const r = SIM.bygStart(st, bid, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler lidt endnu.'); return; }
              KG.sfx.koeb(); KG.say(B.bestemt + ' bliver udvidet med flere hylder. Det tager ' + sigTid(nx.tid) + '.'); KG.save();
            }, 'byg_start', { gold: ok, disabled: !ok, size: 44, art: { name: 'icon', params: { kind: 'hammer' } } });
            ui.text(ctx, x0 + 470, uy + 50, '+' + (nx.hylder - BU.hylder(st, now)) + ' hylder', 34, { fill: COL.ink, weight: 700, anchor: 'left' });
            KG.price(ctx, x0 + 790, uy + 52, nx.pris, 36);
            KG.putFit(ctx, 'icon', { kind: 'sun' }, x0 + 990, uy + 50, 44, 44); ui.text(ctx, x0 + 1025, uy + 52, durTxt(nx.tid), 34, { fill: COL.ink, weight: 700, anchor: 'left' });
          } else ui.text(ctx, KG.W / 2, uy + 50, 'Fuldt udbygget', 36, { fill: COL.green, weight: 700 });
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') { if (L.valg >= 0) L.valg = -1; else KG.close(L); } }
    };
    return L;
  };

  /* ---------- bistaderne (V3.18, Kaspers ønske 26/12): flere bistader giver mere honning ---------- */
  LAG.bistader = () => {
    const BI = KG.BISTADER;
    const L = {
      name: 'bistader',
      enter() { KG.intro('bistader', BI.siger, 'Bistader'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), n = SIM.bistader(st), pr = SIM.bistadePris(st);
        const pw = 1200, ph = 660, px = (KG.W - pw) / 2, py = 190 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 80, 'Bistader', 62);
        const step = (pw - 240) / BI.max;
        for (let i = 0; i < BI.max; i++) KG.putFit(ctx, 'beehive', {}, px + 120 + step / 2 + i * step, py + 250, step - 30, 170, { alpha: i < n ? 1 : 0.22 });
        /* hvad de giver pr. omgang */
        const y = py + 400, H = KG.HONNING;
        KG.putFit(ctx, 'item', { kind: 'honning' }, px + 180, y, 90, 90);
        ui.text(ctx, px + 250, y + 2, '+' + H.portion * n, 48, { fill: COL.green, anchor: 'left', weight: 700 });
        ui.timer(ctx, px + 520, y, KG.durLabel(H.hver * 1000));
        if (pr) { KG.putFit(ctx, 'icon', { kind: 'next' }, px + 720, y, 56, 56); KG.putFit(ctx, 'item', { kind: 'honning' }, px + 830, y, 90, 90, { alpha: 0.75 }); ui.text(ctx, px + 900, y + 2, '+' + H.portion * (n + 1), 48, { fill: COL.soft, anchor: 'left', weight: 700 }); }
        KG.Z(px + 100, y - 60, pw - 200, 120, () => { KG.sfx.tap(); KG.say(BI.siger); }, 'bistader_info');
        const by = py + ph - 150;
        if (pr) {
          const ok = SIM.afford(st, pr);
          KG.pillBtn(ctx, KG.W / 2 - 330, by, 660, 110, '', () => {
            const r = SIM.koebBistade(st); if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'fuld' ? KG.V318.siger.bistadeMax : 'Du mangler lidt endnu.'); return; }
            KG.sfx.koeb(); FX.pop(KG.W / 2, by + 50, '#ffe27a'); KG.say(KG.V318.siger.bistadeKoebt); KG.save();
          }, 'koeb_bistade', { gold: ok, disabled: !ok, art: { name: 'beehive', params: {} } });
          ui.text(ctx, KG.W / 2 - 150, by + 56, '+', 52, { fill: COL.ink, weight: 700 });
          KG.price(ctx, KG.W / 2 + 60, by + 56, pr, 40, { maxW: 330 });
        } else { KG.putFit(ctx, 'icon', { kind: 'check' }, KG.W / 2 - 170, by + 55, 70, 70); ui.text(ctx, KG.W / 2 + 30, by + 57, 'Alle bistader står her', 44, { fill: COL.green, weight: 700 }); }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- værkstedet: økologiske hjælpere ---------- */
  LAG.vaerksted = () => {
    const L = {
      name: 'vaerksted',
      enter() { KG.intro('vaerksted', 'Værkstedet. Her bygger du hjælpere, der passer på afgrøderne uden gift. Det tager tid, og der bygges én ting ad gangen.', 'Værkstedet'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), ids = KG.MIDLER, n = ids.length;
        const pw = 1500, ph = 800, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'hammer' }, px + 100, py + 80, 90, 90);
        title(ctx, KG.W / 2, py + 80, 'Værkstedet', 62);
        const gap = 40, cw = Math.min(400, (pw - 80 - (n - 1) * gap) / n), x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 160, ch = 560;
        ids.forEach((id, i) => {
          const v = SIM.bygView(st, id, now), x = x0 + i * (cw + gap), B = KG.BYG[id];
          ctx.save(); if (v.laast) ctx.globalAlpha *= 0.5;
          ui.card(ctx, x, cy, cw, ch, { green: v.lvl > 0 });
          art(ctx, bygArt(id), x + cw / 2, cy + 150, 200, 220);
          ui.text(ctx, x + cw / 2, cy + 300, B.navn, 40, { fill: COL.ink, weight: 700, fit: cw - 30 });
          if (v.max > 1) for (let j = 0; j < v.max; j++) KG.putFit(ctx, 'icon', { kind: 'star' }, x + cw / 2 + (j - (v.max - 1) / 2) * 60, cy + 360, 46, 46, { alpha: j < v.lvl ? 1 : 0.25 });
          else if (v.lvl) KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw / 2, cy + 360, 54, 54);
          ctx.restore();
          const by = cy + ch - 120;
          if (v.laast) { KG.putFit(ctx, 'icon', { kind: 'star' }, x + cw / 2 - 70, by + 50, 56, 56); ui.text(ctx, x + cw / 2 + 20, by + 52, 'Niv. ' + v.niveau, 40, { fill: COL.ink, weight: 700 }); }
          else if (v.bygger) { ui.timer(ctx, x + cw / 2, by + 50, SIM.clock(v.left)); }
          else if (v.naeste) KG.price(ctx, x + cw / 2, by + 50, v.naeste.pris, 36);
          KG.Z(x, cy, cw, ch, () => { KG.sfx.tap(); KG.open(LAG.byg(id)); }, 'middel_' + id);
        });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- julekalender: 24 låger ---------- */
  LAG.jul = () => {
    const L = {
      name: 'jul',
      enter() { const n = (SIM.julLaager(KG.st, KG.now()) || []).filter((l) => l.kan).length; KG.say('Julekalenderen.' + (n ? ' Tryk på en gylden låge.' : ' Kom igen i morgen.')); },
      aabn(d) {
        const r = SIM.aabnLaage(KG.st, KG.now(), d);
        if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'aaben' ? 'Den låge er åbnet.' : r.why === 'gaaet' ? 'Den dag er gået. Kun dagens låge kan åbnes.' : 'Den låge må først åbnes den ' + d + '. december.'); return; }
        KG.sfx.rigtigt();
        if (r.gave.moenter) FX.fly('coin', KG.W / 2, 560, Math.min(10, Math.ceil(r.gave.moenter / 50)), r.gave.moenter);
        if (r.gave.blade) FX.fly('kloeverblad', KG.W / 2, 560, Math.min(8, r.gave.blade), r.gave.blade);
        if (r.gave.pynt) KG.say('Låge ' + d + '. Du fik ' + gaveTxt(r.gave) + '. Se den på gården.'); else
        KG.say('Låge ' + d + '. Du fik ' + gaveTxt(r.gave) + '.'); KG.save();
      },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), list = SIM.julLaager(st, KG.now()) || [];
        const pw = 1500, ph = 820, px = (KG.W - pw) / 2, py = 130 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        ui.ribbon(ctx, KG.W / 2, py + 6, 'Julekalender', 50);
        const cw = 150, chh = 170, gx = 22, gy = 22, x0 = (KG.W - (8 * cw + 7 * gx)) / 2, y0 = py + 120;
        list.forEach((l, i) => {
          const x = x0 + (i % 8) * (cw + gx), y = y0 + Math.floor(i / 8) * (chh + gy);
          ui.card(ctx, x, y, cw, chh, { selected: l.kan, green: l.aaben });
          if (l.aaben) { const ga = gaveArt(KG.JULGAVER[l.d - 1]); KG.putFit(ctx, ga.name, ga.params, x + cw / 2, y + 70, 80, 80, { alpha: 0.55 }); }
          else if (l.kan) KG.putFit(ctx, 'icon', { kind: 'gave' }, x + cw / 2, y + 70 + Math.sin(t * 4 + i) * 4, 90, 90);
          ui.text(ctx, x + cw / 2, y + chh - 32, String(l.d), l.d === 24 ? 44 : 38, { fill: l.kan ? COL.ink : COL.soft, weight: 700 });
          KG.Z(x, y, cw, chh, () => L.aabn(l.d), 'laage_' + l.d);
        });
        ui.text(ctx, KG.W / 2, py + ph - 46, 'En låge om dagen. Kun dagens låge kan åbnes.', 30, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
})();
