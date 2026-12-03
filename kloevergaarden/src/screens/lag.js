/* ============================================================
   KLØVERGÅRDEN · screens/lag.js
   Lagene, der lægger sig oven på en skærm: så-menuen, markens
   status, butikken, Vidste du-kort, bogen,
   pause, køb af område og et ja/nej-spørgsmål.
   Hvert lag er {draw(ctx, t), key(k), tapFree()} og åbnes med KG.open.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM, FX = KG.FX, COL = KG.COL;
  const LAG = KG.LAG = {};
  const tut = () => KG.TUT && KG.TUT.active();
  const closeBtn = (ctx, x, y, layer, name) => KG.btn(ctx, x, y, 46, 'close', () => KG.close(layer), name || 'luk');
  const title = (ctx, x, y, s, size) => ui.text(ctx, x, y, s, size || 60, { fill: COL.ink, weight: 700 });
  const art = (ctx, a, cx, cy, w, h, o) => (a && a.name ? KG.putFit(ctx, a.name, a.params || {}, cx, cy, w, h, o) : false);

  /* ---------- så-menuen: vælg afgrøde, og derefter sort, med billeder, pris og info ---------- */
  /* hvornår låses en afgrøde op? Kort tekst til kortet og en sætning til oplæsning */
  const unlockTxt = (st, id) => {
    const u = SIM.cropUnlock(st, id), navn = KG.CROPS[id].navn; if (!u) return { kort: 'Låst', say: navn + ' er låst.' };
    return { kort: 'Niveau ' + u.niveau, say: navn + ' får du på niveau ' + u.niveau + '. Du er på niveau ' + st.niveau + '.', u };
  };
  /* v0.13: hvad koster det at så? Egen såsæd fra laden er gratis, købt er dyr */
  const saaKost = (st, id, so) => {
    const c = KG.CROPS[id], egen = !tut() && !!c.saeg && SIM.har(st, SIM.vareOf(id, so)) >= c.saeg;
    const pris = egen ? 0 : tut() || !c.saeg ? SIM.froeOf(id, so) : Math.round(SIM.froeOf(id, so) * KG.REGLER.froeKoeb);
    return { egen, pris, kan: egen || tut() || st.moenter >= pris };
  };
  const sortUdb = (id, so) => Math.max(1, Math.round(KG.CROPS[id].udbytte * (so && so.udbytte || 1)));
  LAG.saa = (target) => {
    const isStrip = target.type === 'strip';
    const L = {
      name: 'saa', target, valg: null, info: null,
      enter() { KG.say(isStrip ? 'Blomsterstriben. Tryk for at så blomster.' : 'Hvad vil du så?'); },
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
      showInfo(id) { L.info = id; KG.say(isStrip ? KG.CROPS.blomst.navn + '. ' + KG.CROPS.blomst.info : KG.CROPS[id].navn + '. ' + KG.CROPS[id].info); },
      draw(ctx, t) { if (L.valg) L.drawSort(ctx, t); else L.drawCrops(ctx, t); },
      drawCrops(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), ids = isStrip ? ['blomst'] : KG.CROP_ORDER, n = ids.length;
        const cw = n > 6 ? 214 : n > 4 ? 280 : 300, gap = n > 6 ? 14 : n > 4 ? 24 : 34, pw = Math.max(980, n * cw + (n - 1) * gap + 120), px = (KG.W - pw) / 2, ch = isStrip ? 400 : 450;
        const ph = 150 + ch + 110, py = Math.max(16, (KG.H - ph) / 2 - 10) + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L));
        ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {});
        KG.Z(px, py, pw, ph, () => {}, 'panel');
        title(ctx, KG.W / 2, py + 74, isStrip ? 'Blomsterstribe' : 'Hvad vil du så?', 58);
        if (!isStrip) { const p = st.plots[target.id]; ui.wormbar(ctx, px + pw - 230, py + 76, p.soil, 200); }
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        const x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 140;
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
            if (L2 && !tut()) ui.text(ctx, x + cw / 2, cy + ch - 40, L2.length + ' sorter', 30, { fill: COL.soft, weight: 600 });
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
        const iy = cy + ch + 56;
        if (!tut()) {
          if (L.info && (isStrip || SIM.cropOpen(st, L.info))) KG.lines(ctx, KG.W / 2, iy, KG.CROPS[L.info].info, 32, pw - 120, { fill: COL.ink, weight: 500, lh: 1.15 });
          else if (L.info) KG.lines(ctx, KG.W / 2, iy, unlockTxt(st, L.info).say, 32, pw - 120, { fill: COL.ink, weight: 500, lh: 1.15 });
          else ui.text(ctx, KG.W / 2, iy, 'Tryk på i for at høre om afgrøden. Træk et frø hen over markerne for at så flere.', 32, { fill: COL.soft, weight: 500 });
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
        const cw = 560, gap = 50, ch = 560, pw = n * cw + (n - 1) * gap + 140, ph = 150 + ch + 60, px = (KG.W - pw) / 2, py = Math.max(16, (KG.H - ph) / 2 - 10);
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
          ctx.save(); if (!can) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x, cy, cw, ch, { selected: so === cur, green: false });
          KG.putFit(ctx, 'item', { kind: vare }, x + cw / 2, cy + 105, 160, 160);
          ui.text(ctx, x + cw / 2, cy + 220, so.navn, 46, { fill: COL.ink, weight: 700 });
          /* tid, høst og pris som billeder */
          ui.timer(ctx, x + cw / 2 - 130, cy + 290, KG.durLabel(SIM.dur(st, id, so.id)));
          KG.putFit(ctx, 'item', { kind: vare }, x + cw / 2 + 70, cy + 290, 54, 54);
          ui.text(ctx, x + cw / 2 + 106, cy + 293, 'x ' + udb, 36, { fill: COL.ink, anchor: 'left', weight: 700 });
          if (sk.egen) { KG.putFit(ctx, 'icon', { kind: 'lade' }, x + cw / 2 - 150, cy + 360, 54, 54); ui.text(ctx, x + cw / 2 + 20, cy + 362, 'Egen såsæd: ' + SIM.har(st, vare), 34, { fill: COL.green, weight: 700 }); }
          else KG.price(ctx, x + cw / 2, cy + 360, { moenter: froe }, 38, { plain: can });
          KG.lines(ctx, x + cw / 2, cy + 455, so.info, 30, cw - 70, { fill: COL.soft, weight: 500, lh: 1.15 });
          ctx.restore();
          if (ny) { ui.badge(ctx, x + cw - 60, cy + 44, 'Ny', 22); KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, x + cw - 60, cy + 104, 50, 50); ui.text(ctx, x + cw - 60, cy + 140, '+' + KG.REGLER.nySort, 24, { fill: COL.ink, weight: 700 }); }
          KG.Z(x, cy, cw, ch, () => L.pickSort(so), 'sort_' + so.id);
          KG.btn(ctx, x + 40, cy + 40, 26, 'info', () => KG.say(so.navn + '. ' + so.info + (ny ? ' Første høst giver et kløverblad.' : '')), 'info_' + so.id, { pad: 12 });
        });
        ctx.restore();
      },
      key(k) {
        if (k === 'Escape' && !tut()) { if (L.valg) L.back(); else KG.close(L); }
        else if (L.valg) { const so = KG.SORTER[L.valg][+k - 1]; if (so) L.pickSort(so); }
        else if (k >= '1' && k <= '5') { const id = (isStrip ? ['blomst'] : KG.CROP_ORDER)[+k - 1]; if (id) L.pick(id); }
      }
    };
    return L;
  };
  /* billigste måde at så afgrøden på lige nu: egen såsæd, ellers den billigste sort */
  const minKost = (st, id) => { const L = KG.SORTER[id] || [null], ks = L.map((so) => saaKost(st, id, so)); return ks.find((k) => k.egen) || ks.sort((a, b) => a.pris - b.pris)[0]; };
  const minDur = (st, id) => { const L = KG.SORTER[id]; return L ? Math.min.apply(null, L.map((so) => SIM.dur(st, id, so.id))) : SIM.dur(st, id); };

  /* ---------- markens status, mens noget vokser ---------- */
  LAG.mark = (id) => {
    const L = {
      name: 'mark', id,
      enter() { const st = KG.st, p = st.plots[id]; if (p.crop) KG.say(KG.CROPS[p.crop].navn + '.' + (p.sick ? ' Der er bladlus.' : '') + (p.traet ? ' Jorden er træt.' : '')); },
      draw(ctx, t) {
        const st = KG.st, p = st.plots[id], now = KG.now(), v = SIM.plotView(st, p, now), s = KG.slideIn(L, t);
        if (!v.crop || v.ready) { KG.close(L); return; }
        const pw = 1000, ph = 600, px = (KG.W - pw) / 2, py = 240 + (1 - s) * 60, c = KG.CROPS[v.crop];
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        const so = KG.SORT[p.sort];
        KG.putFit(ctx, 'item', { kind: so && so.vare ? so.vare : v.crop }, px + 150, py + 130, 170, 170);
        ui.text(ctx, px + 270, py + 100, c.navn, 60, { fill: COL.ink, anchor: 'left', weight: 700 });
        if (so) ui.text(ctx, px + 270 + ui.measure(ctx, c.navn, 60, 700) + 24, py + 106, so.navn, 38, { fill: COL.soft, anchor: 'left', weight: 600 });
        KG.btn(ctx, px + pw - 110, py + 30, 30, 'info', () => KG.say(c.info + (so ? ' ' + so.navn + ': ' + so.info : '')), 'info_mark', { pad: 12 });
        ui.timer(ctx, px + 380, py + 178, SIM.clock(v.left));
        ui.wormbar(ctx, px + pw - 210, py + 178, p.soil, 240);
        /* hvad kommer der ud af det? */
        const n = SIM.yieldOf(st, p, now), y = py + 300, uBier = c.bestoev && !SIM.bestoevet(st, id, now);
        ui.text(ctx, px + 90, y, 'Høst', 40, { fill: COL.soft, anchor: 'left', weight: 600 });
        for (let i = 0; i < Math.min(n, 9); i++) KG.putFit(ctx, 'item', { kind: so && so.vare ? so.vare : v.crop }, px + 250 + i * 74, y, 66, 66);
        const why = p.sick ? 'Bladlus spiser med' : p.traet ? 'Jorden er træt. Halv høst' : uBier ? 'Ingen bier. Halv høst' : p.bonus ? 'Kløveren giver ekstra' : '';
        if (why) ui.text(ctx, px + pw / 2, y + 86, why, 40, { fill: p.bonus && !p.sick && !p.traet && !uBier ? COL.green : COL.red, weight: 600 });
        else KG.lines(ctx, px + pw / 2, y + 86, c.info, 32, pw - 160, { fill: COL.soft, weight: 500, lh: 1.15 });
        let bx = px + 90; const by = py + ph - 150;
        if (p.sick) {
          const ok = SIM.canCure(st, id, now);
          KG.pillBtn(ctx, bx, by, 400, 96, 'Mariehøns', () => { if (KG.G.cure(id).ok) KG.close(L); }, 'mariehoens', { gold: ok, disabled: !ok, art: { name: 'ladybug', params: {} }, size: 42 });
          if (!ok) ui.text(ctx, px + pw / 2, by - 34, 'Så blomster. Så kommer mariehønsene.', 36, { fill: COL.soft, weight: 500 });
          bx += 430;
        }
        if (st.kompost > 0) { const ok = p.soil < 1; KG.pillBtn(ctx, bx, by, 380, 96, 'Kompost ' + st.kompost, () => { KG.G.compost(id); }, 'kompost', { gold: ok, disabled: !ok, art: { name: 'compost', params: {} }, size: 42 }); }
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
        art(ctx, { name: 'plot', params: { w: isStrip ? 2 : 1.6, d: isStrip ? 0.6 : 1.6, soil: 0.8 } }, px + 220, py + 290, 300, 200);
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

  /* ---------- plant et æbletræ: to sorter ---------- */
  LAG.trae = (slot) => {
    const L = {
      name: 'trae', slot,
      enter() { KG.say(tut() ? 'Vælg et æbletræ.' : SIM.treeCount(KG.st) ? 'Vælg en sort. To forskellige sorter giver flere æbler.' : 'Vælg et æbletræ.'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pw = 1080, ph = 700, px = (KG.W - pw) / 2, py = 170 + (1 - s) * 60, pr = SIM.treePris(st);
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 74, 'Plant et æbletræ', 58);
        const have = {}; st.trees.forEach((x) => { if (x.sort) have[x.sort] = (have[x.sort] || 0) + 1; });
        const cw = 400, gap = 60, x0 = (KG.W - (2 * cw + gap)) / 2, cy = py + 140, ch = 440;
        KG.TREE_ORDER.forEach((id, i) => {
          const d = KG.TREES[id], x = x0 + i * (cw + gap), can = (tut() ? KG.TUT.allow('sort', id) : pr && SIM.afford(st, pr));
          const want = !tut() && Object.keys(have).length === 1 && !have[id];
          ctx.save(); if (!can) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x, cy, cw, ch, { selected: want, green: want });
          art(ctx, { name: 'tree', params: { kind: id, fruit: true, seed: 2 + i } }, x + cw / 2, cy + 170, 280, 260);
          ui.text(ctx, x + cw / 2, cy + 320, d.kort, 44, { fill: COL.ink, weight: 600 });
          if (tut()) ui.text(ctx, x + cw / 2, cy + 384, 'Gave fra Otto', 34, { fill: COL.green, weight: 600 });
          else if (pr) KG.price(ctx, x + cw / 2, cy + 384, pr, 40, { plain: can });
          ctx.restore();
          if (want) KG.putFit(ctx, 'bee', {}, x + cw - 50, cy + 50, 70, 60);
          KG.Z(x, cy, cw, ch, () => { if (!can) { KG.sfx.laast(); KG.say(tut() ? KG.TUT.hint() : 'Du har ikke mønter nok.'); return; } const r = KG.G.plant(slot, id); if (r.ok) KG.close(L); }, 'sort_' + id);
          if (!tut()) { KG.btn(ctx, x + 36, cy + 36, 24, 'info', () => KG.say(d.siger + ' ' + d.info), 'info_' + id, { pad: 12 }); if (!st.sorter[id]) ui.badge(ctx, x + cw - 40, cy + ch - 40, 'Ny', 22); }
        });
        ui.text(ctx, KG.W / 2, py + ph - 50, 'Æbletræer skal have blomsterstøv fra en anden sort', 32, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' && !tut()) KG.close(L); }
    };
    return L;
  };
  /* ---------- et æbletræ, der vokser ---------- */
  LAG.traeInfo = (slot) => {
    const L = {
      name: 'traeinfo',
      enter() { const st = KG.st, v = SIM.treeView(st, st.trees[slot], KG.now()); KG.say(v.gen ? 'Æblerne vokser.' : 'Træet vokser. Det giver æbler, når det er stort.'); },
      draw(ctx, t) {
        const st = KG.st, tr = st.trees[slot], now = KG.now(), v = SIM.treeView(st, tr, now), s = KG.slideIn(L, t);
        if (!tr.sort || v.ready) { KG.close(L); return; }
        const pw = 1000, ph = 560, px = (KG.W - pw) / 2, py = 250 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        art(ctx, { name: 'tree', params: { kind: tr.sort, fruit: false, blossom: !!v.blossom, seed: slot } }, px + 190, py + 250, 260, 300);
        ui.text(ctx, px + 360, py + 100, KG.TREES[tr.sort].kort, 56, { fill: COL.ink, anchor: 'left', weight: 700 });
        ui.timer(ctx, px + 470, py + 180, SIM.clock(v.left));
        const n = SIM.pickYield(st, tr), y = py + 290;
        ui.text(ctx, px + 360, y, 'Æbler', 40, { fill: COL.soft, anchor: 'left', weight: 600 });
        for (let i = 0; i < Math.min(n, 12); i++) KG.putFit(ctx, 'item', { kind: 'aeble' }, px + 520 + (i % 6) * 64, y - 30 + Math.floor(i / 6) * 64, 58, 58);
        const sorts = SIM.treeSorts(st), bi = SIM.has(st, 'bistade');
        const why = sorts < 2 ? 'Plant en anden sort. Så får du flere æbler' : !bi ? 'Et bistade giver endnu flere æbler' : 'Fuld bestøvning';
        ui.text(ctx, px + pw / 2 + 120, py + ph - 90, why, 36, { fill: sorts >= 2 && bi ? COL.green : COL.soft, weight: 600 });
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
      enter() { KG.say('Vælg en bærbusk. Prøv forskellige slags.'); },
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
          KG.btn(ctx, x + 36, cy + 36, 24, 'info', () => { L.info = id; KG.say(d.siger + ' ' + d.info); }, 'info_' + id, { pad: 12 });
        });
        const iy = cy + ch + 70;
        if (L.info) KG.lines(ctx, KG.W / 2, iy, KG.BUSKE[L.info].info, 34, pw - 160, { fill: COL.ink, weight: 500 });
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
      enter() { const b = KG.st.buske[slot]; if (b.sort) KG.say(KG.BUSKE[b.sort].siger + ' ' + KG.BUSKE[b.sort].info); },
      draw(ctx, t) {
        const st = KG.st, bu = st.buske[slot], now = KG.now(), v = SIM.buskView(st, bu, now), s = KG.slideIn(L, t);
        if (!bu.sort || v.ready) { KG.close(L); return; }
        const d = KG.BUSKE[bu.sort], pw = 1000, ph = 540, px = (KG.W - pw) / 2, py = 260 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        art(ctx, { name: 'berrybush', params: { kind: bu.sort, stage: v.stage, seed: slot } }, px + 190, py + 230, 260, 260);
        ui.text(ctx, px + 360, py + 100, d.navn, 56, { fill: COL.ink, anchor: 'left', weight: 700 });
        ui.timer(ctx, px + 470, py + 180, SIM.clock(v.left));
        const n = SIM.buskYield(st, bu);
        for (let i = 0; i < Math.min(n, 10); i++) KG.putFit(ctx, 'item', { kind: bu.sort }, px + 380 + (i % 5) * 70, py + 270 + Math.floor(i / 5) * 66, 60, 60);
        KG.lines(ctx, px + pw / 2 + 120, py + ph - 80, SIM.has(st, 'bistade') ? d.info : 'Et bistade giver flere bær.', 32, pw - 300, { fill: COL.soft, weight: 500 });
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
      enter() { const f = KG.st.dyr[id]; KG.say(f.n ? D.siger : D.siger + ' Køb ' + D.en + '.'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), f = st.dyr[id], now = KG.now(), v = SIM.flokView(st, id, now), pw = 1200, ph = 700, px = (KG.W - pw) / 2, py = 170 + (1 - s) * 60;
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
          if (D.giver) { KG.putFit(ctx, 'item', { kind: D.giver }, gx, y, 80, 80); ui.text(ctx, gx + 60, y + 2, '+' + D.antal * f.n, 44, { fill: COL.green, anchor: 'left', weight: 700 }); gx += 220; }
          if (D.goedning) { KG.putFit(ctx, 'compost', {}, gx, y, 80, 70); ui.text(ctx, gx + 60, y + 2, '+' + D.goedning * f.n, 44, { fill: COL.green, anchor: 'left', weight: 700 }); }
          ui.timer(ctx, px + pw - 150, y, v.state === 'spiser' ? SIM.clock(v.left) : KG.durLabel(D.tid * 1000));
        } else KG.lines(ctx, KG.W / 2, y, D.siger, 40, pw - 200, { fill: COL.ink, weight: 500 });
        const by = py + ph - 170;
        if (v.state === 'sulten') {
          { const fp = SIM.foderPris(st, id), ok = st.moenter >= fp; KG.pillBtn(ctx, px + 80, by, 480, 110, fp ? 'Giv mad ' + KG.fmt(fp) : 'Giv mad', () => { if (KG.G.feed(id).ok) KG.close(L); else KG.say('Du har ikke mønter nok.'); }, 'giv_mad', { gold: ok, disabled: !ok, size: 40, art: { name: 'item', params: { kind: fp ? 'coin' : D.foder } } }); }
        } else if (v.state === 'klar') KG.pillBtn(ctx, px + 80, by, 480, 110, id === 'faar' ? 'Klip' : 'Saml', () => { KG.G.collect(id); KG.close(L); }, 'saml', { gold: true, size: 48, art: { name: 'item', params: { kind: D.giver || 'regnorm' } } });
        const pr = SIM.dyrPris(st, id);
        if (pr) {
          const ok = SIM.afford(st, pr);
          KG.pillBtn(ctx, px + pw - 560, by, 480, 110, '', () => {
            const r = SIM.buyDyr(st, id); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler lidt endnu.'); return; }
            KG.sfx.koeb();
            /* det første dyr: foderet gemmes i laden fra nu af */
            SIM.foderResTjek(st, D.foder);
            KG.say(D.en.charAt(0).toUpperCase() + D.en.slice(1) + ' flytter ind.' + (r.n === 1 ? ' Laden gemmer nu ' + KG.CROPS[D.foder].navn.toLowerCase() + ' til foder.' : ''));
            KG.save(); if (r.n === 1) KG.trigger(id === 'hoens' ? 'hoens' : 'aabn_skovkanten');
          }, 'koeb_dyr', { gold: ok, disabled: !ok, art: { name: pic, params: { seed: f.n + 1 } } });
          KG.price(ctx, px + pw - 260, by + 56, pr, 40, {});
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
    const L = {
      name: 'power',
      enter() { KG.say('Dine gaver. Tryk på en for at bruge den.'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), pw = 1400, ph = 660, px = (KG.W - pw) / 2, py = 190 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'gave' }, px + 110, py + 86, 90, 90);
        title(ctx, KG.W / 2, py + 84, 'Dine gaver', 62);
        const cw = 380, gap = 40, x0 = (KG.W - (3 * cw + 2 * gap)) / 2, cy = py + 150, ch = 440;
        KG.POWER_ORDER.forEach((id, i) => {
          const P = KG.POWER[id], n = st.power[id] || 0, x = x0 + i * (cw + gap), ok = n > 0 && (!tut() || KG.TUT.allow('power', id));
          ctx.save(); if (!n) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x, cy, cw, ch, { selected: false, green: n > 0 });
          art(ctx, { name: 'item', params: { kind: id } }, x + cw / 2, cy + 140, 190, 190);
          KG.lines(ctx, x + cw / 2, cy + 280, P.navn, 40, cw - 40, { fill: COL.ink, weight: 600 });
          ui.badge(ctx, x + cw - 50, cy + 50, n, 32);
          ctx.restore();
          if (n) KG.pillBtn(ctx, x + 50, cy + ch - 110, cw - 100, 84, 'Brug', () => {
            if (!ok) { KG.sfx.laast(); return; }
            const r = KG.G.usePower(id); if (r.ok) KG.close(L);
          }, 'brug_' + id, { gold: ok, disabled: !ok, size: 40 });
          KG.Z(x, cy, cw, ch - 130, () => { KG.sfx.tap(); KG.say(P.siger); }, 'gave_' + id);
        });
        ui.text(ctx, KG.W / 2, py + ph - 40, 'Regnskyen virker der, hvor du står', 32, { fill: COL.soft, weight: 500 });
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
      name: 'butik', pick: null, fane: 'ting',
      enter() { KG.say('Butikken. Her køber du ting og pynt til gården for mønter og kløverblade.'); KG.trigger('butik'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t);
        const items = L.fane === 'pynt' ? KG.PYNT.filter((i) => !i.jul || KG.XMAS || SIM.has(st, i.id)) : KG.SHOP.filter((i) => i.type !== 'pynt'), n = items.length;
        const pw = 1760, ph = 880, px = (KG.W - pw) / 2, py = 110 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 76, 'Butikken', 62);
        /* to faner: ting og pynt */
        [['ting', 'Ting'], ['pynt', 'Pynt']].forEach((f, i) => {
          const on = L.fane === f[0], fx = px + 60 + i * 250, fy = py + 30;
          KG.pillBtn(ctx, fx, fy, 230, 84, f[1], () => { L.fane = f[0]; L.pick = null; KG.say(f[0] === 'pynt' ? 'Pynt til gården. Hver ting får sin egen plads.' : 'Ting til gården.'); }, 'fane_' + f[0], { gold: on, size: 40 });
        });
        const cw = 224, gap = 14, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 140, ch = 430;
        items.forEach((it, i) => {
          const x = x0 + i * (cw + gap), power = it.type === 'power', own = !power && SIM.has(st, it.id);
          ui.card(ctx, x, cy, cw, ch, { selected: L.pick === it.id, green: own });
          art(ctx, itemArt(it), x + cw / 2, cy + 130, 170, 190);
          KG.lines(ctx, x + cw / 2, cy + 290, it.kort || it.navn, 32, cw - 24, { fill: COL.ink, weight: 600 });
          if (own) { KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw / 2 - 50, cy + 376, 46, 46); ui.text(ctx, x + cw / 2 + 20, cy + 378, 'Købt', 34, { fill: COL.green, weight: 600 }); }
          else KG.price(ctx, x + cw / 2, cy + 376, it.pris, 34);
          if (power && st.power[it.id]) ui.badge(ctx, x + cw - 36, cy + 36, st.power[it.id], 26);
          KG.Z(x, cy, cw, ch, () => { KG.sfx.tap(); L.pick = it.id; KG.say(it.siger + (own ? ' Den har du.' : '')); }, 'vare_' + it.id);
        });
        const it = KG.ITEM[L.pick], by = py + ph - 210;
        if (it) {
          const power = it.type === 'power', own = !power && SIM.has(st, it.id), ok = !own && SIM.afford(st, it.pris);
          KG.lines(ctx, px + 80, by + 60, it.tekst, 42, 1000, { fill: COL.ink, anchor: 'left', weight: 500 });
          if (own && it.type === 'outfit') KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, 'Tag på', () => { KG.go('design', { from: 'gaard', tab: 'outfit' }); }, 'tag_paa', { gold: true, size: 50 });
          else if (!own) KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, 'Køb', () => {
            const r = SIM.buy(st, it.id); if (!r.ok) { KG.sfx.laast(); return; }
            KG.sfx.koeb(); FX.pop(px + pw - 300, by + 60, '#ffe27a');
            if (it.type === 'outfit') { const P = KG.parts(); for (const tab of P.tabs) for (const o of tab.options || []) if (o.shop === it.id) KG.sel()[tab.id] = o.id; KG.say('Sådan. Din landmand har fået nyt tøj på.'); }
            else if (power) KG.say(it.navn + ' ligger nu i dine gaver.');
            else KG.say(it.navn + ' står nu på gården.');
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

  /* ---------- Vidste du-kort: tre billedsvar, ét rigtigt ---------- */
  LAG.kort = (card, fromBook) => {
    const L = {
      name: 'vidste', card, phase: fromBook ? 'vis' : 'ask', pick: -1, at: 0,
      enter() { KG.say(fromBook ? card.fakta : (card.say || card.q)); if (!fromBook) KG.sfx.blad(); },
      answer(i) {
        if (L.phase !== 'ask') return;
        const st = KG.st, ok = i === card.rigtig; L.pick = i; L.phase = ok ? 'right' : 'wrong'; L.at = KG.time;
        st.kort[card.id] = ok ? 1 : 0;
        if (ok) { const n = card.blade || 1; st.blade += n; SIM.addXP(st, KG.XP.kort); KG.sfx.rigtigt(); FX.fly('kloeverblad', KG.W / 2, 560, Math.min(6, n), n); KG.say('Rigtigt! ' + card.fakta); }
        else { KG.sfx.forkert(); KG.say('Ikke helt. ' + card.fakta); }
        KG.save();
      },
      done() { KG.close(L); if (!fromBook && tut()) KG.TUT.on('cardClosed'); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1560, ph = 900, px = (KG.W - pw) / 2, py = 100 + (1 - s) * 60, n = card.svar.length;
        KG.dim(ctx, 0.55 * s); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.ribbon(ctx, KG.W / 2, py + 6, 'Vidste du?', 50);
        KG.sayBtn(ctx, px + 86, py + 96, 50, L.phase === 'ask' ? (card.say || card.q) : card.fakta, 'laes');
        const top = py + 150;
        if (L.phase === 'ask') KG.lines(ctx, KG.W / 2, top, card.q, 54, pw - 360, { fill: COL.ink, weight: 700 });
        else {
          if (!fromBook) ui.text(ctx, KG.W / 2, top - 44, L.phase === 'right' ? 'Rigtigt!' : 'Ikke helt. Nu ved du det', 46, { fill: L.phase === 'right' ? COL.green : COL.soft, weight: 700 });
          KG.lines(ctx, KG.W / 2, top + (fromBook ? 0 : 50), card.fakta, 44, pw - 360, { fill: COL.ink, weight: 600 });
        }
        const cw = 400, gap = 50, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 280, ch = 400;
        card.svar.forEach((a, i) => {
          const x = x0 + i * (cw + gap), right = i === card.rigtig, shown = L.phase !== 'ask';
          const shake = L.phase === 'wrong' && i === L.pick ? Math.sin((KG.time - L.at) * 40) * Math.max(0, 1 - (KG.time - L.at) * 2.5) * 14 : 0;
          ctx.save(); if (shown && !right) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x + shake, cy, cw, ch, { selected: shown && right, green: shown && right });
          art(ctx, a.art, x + cw / 2 + shake, cy + 160, 260, 240);
          KG.lines(ctx, x + cw / 2 + shake, cy + 334, a.t || '', 40, cw - 30, { fill: COL.ink, weight: 600 });
          ctx.restore();
          if (!shown) KG.Z(x, cy, cw, ch, () => L.answer(i), 'svar' + i);
        });
        if (L.phase !== 'ask') {
          if (card.kilde) ui.text(ctx, px + 90, py + ph - 90, 'Kilde: ' + card.kilde, 32, { fill: COL.soft, anchor: 'left', weight: 500 });
          if (L.phase === 'right' && !fromBook) { KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, KG.W / 2 - 60, py + ph - 92, 70, 70); ui.text(ctx, KG.W / 2 - 10, py + ph - 88, '+' + (card.blade || 1), 54, { fill: COL.green, anchor: 'left', weight: 700 }); }
          else if (L.phase === 'wrong') ui.text(ctx, KG.W / 2, py + ph - 88, 'Kortet ligger i din bog', 36, { fill: COL.soft, weight: 500 });
          KG.btn(ctx, px + pw - 130, py + ph - 100, 76, fromBook ? 'back' : 'check', () => L.done(), 'kort_videre', { gold: true });
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      update(dt) { if (KG.scr !== 'gaard') FX.update(dt); },
      key(k) { if (L.phase === 'ask' && k >= '1' && k <= '3') L.answer(+k - 1); else if (L.phase !== 'ask' && (k === 'Enter' || k === ' ' || k === 'Escape')) L.done(); }
    };
    return L;
  };

  /* ---------- bogen med de kort, man har samlet ---------- */
  LAG.bog = () => {
    const L = {
      name: 'bog', page: 0,
      enter() { const st = KG.st, all = KG.cards().filter(KG.cardOK), n = all.filter((c) => c.id in st.kort).length; KG.say('Din bog. Du har samlet ' + n + ' af ' + all.length + ' kort.'); },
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
            const a = c.svar[c.rigtig]; art(ctx, a.art, x + cw / 2, y + 118, 170, 160);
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

  /* ---------- pause ---------- */
  LAG.pause = () => {
    const L = {
      name: 'pause',
      enter() { KG.hush(); KG.save(); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1180, ph = 600, px = (KG.W - pw) / 2, py = 240 + (1 - s) * 60, inTut = tut();
        KG.dim(ctx, 0.55 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        title(ctx, KG.W / 2, py + 86, 'Pause', 66);
        const items = [['play', 'Spil', () => KG.close(L), 'fortsaet', true]];
        if (!inTut) items.push(['map', 'Kort', () => KG.go('kort'), 'pause_kort']);
        items.push(['book', 'Bog', () => KG.open(LAG.bog()), 'pause_bog']);
        if (!inTut) items.push(['star', 'Figur', () => KG.go('design', { from: 'gaard' }), 'pause_figur']);
        items.push(['home', 'Start', () => KG.go('start'), 'pause_start']);
        const gap = 210, x0 = KG.W / 2 - (items.length - 1) * gap / 2, y = py + 300;
        items.forEach((it, i) => { const r = it[4] ? 96 : 74; KG.btn(ctx, x0 + i * gap, y, r, it[0], it[2], it[3], { gold: !!it[4] }); ui.text(ctx, x0 + i * gap, y + 140, it[1], 40, { fill: COL.ink, weight: 600 }); });
        KG.soundBtn(ctx, px + pw - 90, py + 90, 50);
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' || k === 'p' || k === 'Enter') KG.close(L); }
    };
    return L;
  };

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

  /* ---------- bestillinger: sedler, der fyldes, når man høster ---------- */
  LAG.bestil = () => {
    const L = {
      name: 'bestil',
      enter() { const st = KG.st; SIM.bestTjek(st); const n = st.best.filter((b) => SIM.bestKlar(b, st)).length; KG.say('Bestillinger. Det, der ligger i laden, tæller med på sedlerne.' + (n ? ' En seddel er klar. Tryk på lever.' : '')); },
      lever(i) {
        const st = KG.st, r = SIM.lever(st, i); if (!r.ok) { KG.sfx.laast(); KG.say('Sedlen er ikke fuld endnu.'); return; }
        KG.sfx.koeb(); FX.fly('coin', KG.W / 2, 600, Math.min(10, Math.ceil(r.moenter / 30)), r.moenter);
        FX.text(KG.W / 2, 520, '+' + KG.fmt(r.moenter), { icon: 'coin', fill: '#ffe27a', size: 60 });
        KG.say('Leveret! Du fik ' + KG.fmt(r.moenter) + ' mønter.'); KG.save();
      },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), list = SIM.bestTjek(st), n = list.length;
        const cw = 400, gap = 36, pw = Math.max(1000, n * cw + (n - 1) * gap + 120), ph = 760, px = (KG.W - pw) / 2, py = 150 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'opgave' }, px + 110, py + 80, 90, 90);
        title(ctx, KG.W / 2, py + 84, 'Bestillinger', 62);
        const x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 160, ch = 520;
        list.forEach((b, i) => {
          const x = x0 + i * (cw + gap), klar = SIM.bestKlar(b, st), ks = Object.keys(b.varer);
          ui.card(ctx, x, cy, cw, ch, { selected: klar, green: klar });
          ks.forEach((v, j) => {
            const y = cy + 90 + j * 140, har = SIM.bestHar(st, b, v);
            KG.putFit(ctx, 'item', { kind: v }, x + 100, y, 110, 110);
            ui.text(ctx, x + 175, y - 18, KG.CROPS[v].navn, 32, { fill: COL.ink, anchor: 'left', weight: 600 });
            ui.text(ctx, x + 175, y + 26, har + ' af ' + b.varer[v], 38, { fill: har >= b.varer[v] ? COL.green : COL.ink, anchor: 'left', weight: 700 });
            if (har >= b.varer[v]) KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw - 50, y, 50, 50);
          });
          /* belønningen */
          const ry = cy + ch - 170;
          KG.price(ctx, x + cw / 2 - 50, ry, { moenter: b.moenter }, 40, { plain: true });
          KG.putFit(ctx, 'icon', { kind: 'star' }, x + cw / 2 + 80, ry, 46, 46); ui.text(ctx, x + cw / 2 + 110, ry + 2, '+' + b.xp, 32, { fill: COL.ink, anchor: 'left', weight: 700 });
          if (klar) KG.pillBtn(ctx, x + 40, cy + ch - 110, cw - 80, 86, 'Lever', () => L.lever(i), 'lever_' + i, { gold: true, size: 42, art: { name: 'icon', params: { kind: 'check' } } });
          else KG.btn(ctx, x + cw - 44, cy + 44, 26, 'back', () => { SIM.skiftBest(st, i); KG.sfx.tap(); KG.say('Ny seddel.'); KG.save(); }, 'skift_' + i, { pad: 12 });
        });
        ui.text(ctx, KG.W / 2, py + ph - 50, 'Varerne tages fra laden, når du leverer. Pilen giver en ny seddel.', 30, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ============================================================
     v0.12: laden, husene og værkstedet
     ============================================================ */
  const DYR_ART = KG.DYR_ART = { hoens: 'hen', koeer: 'cow', faar: 'faar', grise: 'gris', loebeaender: 'loebeand' };
  const bar = (ctx, x, y, w, h, f, col) => {
    ctx.save(); ctx.fillStyle = 'rgba(90,52,24,.18)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = col || '#7cc04a'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, f))), h, h / 2); ctx.fill(); ctx.restore();
  };
  const bygArt = (id, ruin) => (id === 'fuglekasser' ? { name: 'bygning', params: { kind: 'fuglekasse', fugl: true } } : id === 'faelder' ? { name: 'bygning', params: { kind: 'faelde' } } : id === 'insektnet' ? { name: 'item', params: { kind: 'kaal' } } : { name: 'bygning', params: ruin ? { kind: id, ruin: true } : { kind: id, lvl: 1 } });
  const durTxt = (s) => (s >= 3600 ? (s % 3600 ? (s / 3600).toFixed(1).replace('.', ',') : s / 3600) + ' t' : Math.round(s / 60) + ' min');
  const sigTid = (s) => (s >= 3600 ? (s / 3600 === 1 ? 'en time' : String(s / 3600).replace('.', ',') + ' timer') : Math.round(s / 60) + ' minutter');

  /* ---------- laden (v0.13): alt, man høster, ligger her. For hver vare vælger man,
     hvor meget der gemmes til at så igen og til foder. Resten kan sælges ---------- */
  LAG.lade = () => {
    const PER = 8;
    const L = {
      name: 'lade', side: 0,
      enter() { KG.say('Laden. Her ligger alt, du høster. Gem noget til at så igen og til dyrene. Resten kan du sælge.'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), plads = SIM.plads(st, now), brugt = SIM.lagerN(st);
        const varer = SIM.ladeVarer(st).filter((v) => SIM.har(st, v) > 0 || SIM.res(st, v).saa || SIM.res(st, v).foder);
        const sider = Math.max(1, Math.ceil(varer.length / (PER * 2))); if (L.side >= sider) L.side = sider - 1;
        const pw = 1840, ph = 1000, px = (KG.W - pw) / 2, py = 40 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'lade' }, px + 90, py + 70, 84, 84);
        title(ctx, px + 380, py + 72, 'Laden', 60);
        /* pladsen i siloen */
        KG.putFit(ctx, 'bygning', { kind: 'silo' }, px + pw - 420, py + 72, 56, 90);
        bar(ctx, px + pw - 380, py + 48, 200, 30, brugt / plads, brugt >= plads ? '#e0703a' : '#7cc04a');
        ui.text(ctx, px + pw - 280, py + 108, brugt + ' / ' + plads, 32, { fill: COL.ink, weight: 700 });
        KG.Z(px + pw - 460, py + 20, 300, 110, () => KG.say('Der er plads til ' + plads + ' ting i laden. Du har ' + brugt + '.'), 'plads');
        /* forklaring med billeder: så, foder, sælg */
        { const fx = KG.W / 2 + 40, fy = py + 72;
          KG.putFit(ctx, 'icon', { kind: 'seed' }, fx - 220, fy, 50, 50); ui.text(ctx, fx - 180, fy + 2, 'så', 32, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.putFit(ctx, 'hen', { col: 'brun' }, fx - 40, fy, 50, 50); ui.text(ctx, fx, fy + 2, 'foder', 32, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.putFit(ctx, 'item', { kind: 'coin' }, fx + 150, fy, 44, 44); ui.text(ctx, fx + 185, fy + 2, 'sælg', 32, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.Z(fx - 260, fy - 40, 520, 80, () => KG.say('Pilene vælger, hvor meget du gemmer til at så igen og til dyrene. Resten kan du sælge.'), 'lade_hjaelp'); }
        if (!varer.length) KG.lines(ctx, KG.W / 2, py + 400, 'Laden er tom. Det, du høster, kommer herind.', 44, pw - 300, { fill: COL.soft, weight: 500 });
        const cw = 210, gap = 12, ch = 340, vis = varer.slice(L.side * PER * 2, (L.side + 1) * PER * 2);
        vis.forEach((v, i) => {
          const r = Math.floor(i / PER), k = i % PER, n = Math.min(PER, vis.length - r * PER), x = (KG.W - (n * cw + (n - 1) * gap)) / 2 + k * (cw + gap), y = py + 150 + r * (ch + 16);
          const C = KG.CROPS[v], har = SIM.har(st, v), rs = SIM.res(st, v), ov = SIM.overskud(st, v), spiser = SIM.foderTil(v).filter((d) => st.dyr[d].n > 0 || G0().dyrSynlig(d)), kanSaa = !!C.saeg || KG.SORTER_VARE[v];
          ui.card(ctx, x, y, cw, ch, { green: ov > 0 });
          KG.putFit(ctx, 'item', { kind: v }, x + 62, y + 58, 84, 84);
          ui.text(ctx, x + 150, y + 60, String(har), 48, { fill: COL.ink, weight: 700 });
          KG.Z(x, y, cw, 110, () => { KG.sfx.tap(); KG.say(C.navn + '. Du har ' + har + '. ' + (ov ? ov + ' kan sælges.' : 'Intet til salg.')); }, 'lager_' + v);
          /* række: gem til såning og til foder, med pile */
          const row = (ry, kind, val, icon, txt) => {
            ctx.fillStyle = 'rgba(90,52,24,.08)'; ctx.beginPath(); ctx.roundRect(x + 10, ry - 32, cw - 20, 64, 32); ctx.fill();
            icon(x + 46, ry);
            KG.btn(ctx, x + 96, ry, 20, 'back', () => { SIM.setRes(st, v, kind, val - 1); KG.sfx.tap(); KG.say(txt(Math.max(0, val - 1))); KG.save(); }, kind + '_ned_' + v, { pad: 8 });
            ui.text(ctx, x + 138, ry + 2, String(val), 34, { fill: COL.ink, weight: 700 });
            KG.btn(ctx, x + 180, ry, 20, 'next', () => { SIM.setRes(st, v, kind, val + 1); KG.sfx.tap(); KG.say(txt(val + 1)); KG.save(); }, kind + '_op_' + v, { pad: 8 });
          };
          let ry = y + 148;
          if (kanSaa) { row(ry, 'saa', rs.saa, (ix, iy) => KG.putFit(ctx, 'icon', { kind: 'seed' }, ix, iy, 46, 46), (n2) => 'Gem ' + n2 + ' ' + C.navn.toLowerCase() + ' til at så igen.'); ry += 74; }
          if (spiser.length) { row(ry, 'foder', rs.foder, (ix, iy) => KG.putFit(ctx, KG.DYR_ART[spiser[0]], { col: 'brun' }, ix, iy, 50, 46), (n2) => 'Gem ' + n2 + ' ' + C.navn.toLowerCase() + ' til dyrene.'); ry += 74; }
          /* sælg overskuddet */
          if (ov > 0) KG.pillBtn(ctx, x + 14, y + ch - 76, cw - 28, 64, KG.fmt(ov * C.pris), () => {
            const res = SIM.saelg(st, v); if (!res.ok) return;
            KG.sfx.koeb(); FX.fly('coin', x + cw / 2, y + ch - 50, Math.min(8, Math.max(2, Math.ceil(res.moenter / 30))), res.moenter);
            KG.say('Du solgte ' + res.n + ' ' + C.navn.toLowerCase() + '.'); KG.save();
          }, 'saelg_' + v, { gold: true, size: 30, art: { name: 'item', params: { kind: 'coin' } } });
          else ui.text(ctx, x + cw / 2, y + ch - 44, 'Alt gemt', 28, { fill: COL.soft, weight: 600 });
        });
        if (sider > 1) {
          KG.btn(ctx, px + 50, py + 150 + ch + 8, 34, 'back', () => { L.side = (L.side + sider - 1) % sider; KG.sfx.tap(); }, 'lade_forrige', { pad: 14 });
          KG.btn(ctx, px + pw - 50, py + 150 + ch + 8, 34, 'next', () => { L.side = (L.side + 1) % sider; KG.sfx.tap(); }, 'lade_naeste', { pad: 14 });
        }
        /* bunden: større silo, sælg alt overskud og butikken */
        const by = py + ph - 128, sv = SIM.bygView(st, 'silo', now), alt = SIM.overskudI(st);
        if (sv.bygger) { KG.putFit(ctx, 'icon', { kind: 'hammer' }, px + 110, by + 50, 60, 60); ui.timer(ctx, px + 260, by + 50, SIM.clock(sv.left));
          KG.pillBtn(ctx, px + 380, by, 300, 100, String(sv.blade), () => { const r = SIM.bygSkynd(st, 'silo', KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.say('Laden er større nu.'); KG.save(); }, 'silo_skynd', { gold: st.blade >= sv.blade, size: 40, art: { name: 'item', params: { kind: 'kloeverblad' } } }); }
        else if (sv.naeste) {
          const ok = SIM.afford(st, sv.naeste.pris);
          KG.pillBtn(ctx, px + 60, by, 400, 100, 'Større', () => {
            const r = SIM.bygStart(st, 'silo', KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler lidt endnu.'); return; }
            KG.sfx.koeb(); KG.say('Laden bliver større. Det tager ' + sigTid(sv.naeste.tid) + '.'); KG.save();
          }, 'silo_op', { gold: ok, disabled: !ok, size: 40, art: { name: 'bygning', params: { kind: 'silo' } } });
          KG.price(ctx, px + 590, by + 50, sv.naeste.pris, 34);
        }
        KG.pillBtn(ctx, KG.W / 2 - 260 + 120, by - 4, 520, 108, alt ? 'Sælg alt ' + KG.fmt(alt) : 'Intet at sælge', () => {
          const r = SIM.saelgOverskud(st); if (!r.ok) { KG.sfx.laast(); KG.say('Der er intet til salg. Det hele er gemt.'); return; }
          KG.sfx.koeb(); FX.fly('coin', KG.W / 2 + 120, by + 40, Math.min(10, Math.ceil(r.moenter / 40)), r.moenter); KG.say('Du solgte overskuddet for ' + KG.fmt(r.moenter) + ' mønter. Såsæd og foder ligger stadig i laden.'); KG.save();
        }, 'saelg_alt', { gold: alt > 0, disabled: !alt, size: 42, art: { name: 'item', params: { kind: 'coin' } } });
        KG.pillBtn(ctx, px + pw - 360, by, 300, 100, 'Butik', () => { KG.close(L); KG.open(LAG.butik()); }, 'til_butik', { size: 40, art: { name: 'icon', params: { kind: 'shop' } } });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
  const G0 = () => KG.G;

  /* ---------- et hus eller et middel: byg, opgrader og forædl ---------- */
  LAG.byg = (id) => {
    const B = KG.BYG[id];
    const L = {
      name: 'byg', id,
      enter() { const b = KG.st.byg[id]; KG.say(B.slidt && !b.lvl && !b.doneAt ? B.slidt : B.siger); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), v = SIM.bygView(st, id, now), ruin = !!B.slidt && !v.lvl;
        const pw = 1500, ph = 820, px = (KG.W - pw) / 2, py = 130 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 80, ruin ? B.gammel : B.navn, 62);
        art(ctx, bygArt(id, ruin), px + 220, py + 300, 260, 260, { alpha: v.lvl || v.bygger || ruin ? 1 : 0.55 });
        KG.Z(px + 80, py + 160, 280, 300, () => KG.say(ruin ? B.slidt : B.siger), 'byg_info');
        const x0 = px + 420, w0 = pw - 500;
        if (v.lvl && v.max > 1) { for (let i = 0; i < v.max; i++) KG.putFit(ctx, 'icon', { kind: 'star' }, px + 150 + i * 70, py + 490, 54, 54, { alpha: i < v.lvl ? 1 : 0.25 }); }
        /* bygger: ur og "gør færdig" */
        if (v.bygger) {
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
            KG.price(ctx, x0 + 640, py + ph - 145, nx.pris, 40);
            KG.putFit(ctx, 'icon', { kind: 'sun' }, x0 + 860, py + ph - 145, 50, 50); ui.text(ctx, x0 + 900, py + ph - 143, durTxt(nx.tid), 40, { fill: COL.ink, weight: 700, anchor: 'left' });
          }
        } else if (B.type !== 'hus') {
          KG.lines(ctx, x0, py + 220, B.siger, 38, w0 - 40, { fill: COL.ink, anchor: 'left', weight: 500 });
          KG.putFit(ctx, 'icon', { kind: 'check' }, x0 + 40, py + ph - 145, 70, 70); ui.text(ctx, x0 + 100, py + ph - 143, 'Færdig', 46, { fill: COL.green, weight: 700, anchor: 'left' });
        } else {
          /* huset er bygget: opskrifterne */
          const pv = SIM.prodView(st, id, now);
          B.opskrift.forEach((o, r) => {
            const y = py + 190 + r * 260, ow = w0 - 40, aktiv = pv.r === r && (pv.state === 'laver' || pv.state === 'faerdig');
            ui.card(ctx, x0 - 20, y, ow + 40, 230, { green: aktiv });
            let x = x0 + 40;
            Object.keys(o.ind).forEach((k) => {
              const har = SIM.har(st, k), ok = har >= o.ind[k];
              KG.putFit(ctx, 'item', { kind: k }, x + 30, y + 80, 90, 90);
              ui.text(ctx, x + 30, y + 160, Math.min(har, 999) + '/' + o.ind[k], 34, { fill: ok ? COL.green : '#c0503a', weight: 700 });
              KG.Z(x - 20, y + 20, 100, 170, () => KG.say(KG.CROPS[k].navn + '. Du har ' + har + ' i laden og skal bruge ' + o.ind[k] + '.'), 'ind_' + r + '_' + k);
              x += 130;
            });
            KG.putFit(ctx, 'icon', { kind: 'next' }, x + 10, y + 90, 60, 60); x += 80;
            Object.keys(o.ud).forEach((k) => { KG.putFit(ctx, 'item', { kind: k }, x + 40, y + 80, 100, 100); ui.text(ctx, x + 40, y + 160, '+' + o.ud[k], 36, { fill: COL.green, weight: 700 }); x += 140; });
            const bx = x0 + ow - 400;
            if (aktiv && pv.state === 'faerdig') KG.pillBtn(ctx, bx, y + 60, 400, 110, 'Hent', () => { KG.close(L); KG.G.prodHent(id); }, 'prod_hent', { gold: true, size: 46, art: { name: 'item', params: { kind: Object.keys(o.ud)[0] } } });
            else if (aktiv) {
              bar(ctx, bx, y + 50, 400, 28, pv.frac); ui.timer(ctx, bx + 120, y + 130, SIM.clock(pv.left));
              KG.pillBtn(ctx, bx + 230, y + 100, 170, 70, String(pv.blade), () => { const res = SIM.prodSkynd(st, id, KG.now()); if (!res.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.save(); }, 'prod_skynd', { gold: st.blade >= pv.blade, size: 34, art: { name: 'item', params: { kind: 'kloeverblad' } } });
            } else {
              const kan = SIM.kanLave(st, id, r) && pv.state === 'klar_til';
              ui.text(ctx, bx - 60, y + 115, durTxt(o.tid), 36, { fill: COL.ink, weight: 700 });
              KG.pillBtn(ctx, bx + 40, y + 60, 360, 110, 'Start', () => {
                const res = SIM.prodStart(st, id, r, KG.now());
                if (!res.ok) { KG.sfx.laast(); KG.say(res.why === 'travl' ? 'Huset er i gang. Vent til det er færdigt.' : 'Du mangler noget i laden. Gem det, når du høster.'); return; }
                KG.sfx.saa(); KG.say('Sådan. Det tager ' + sigTid(o.tid) + '. Kom tilbage senere.'); KG.save();
              }, 'prod_start' + r, { gold: kan, disabled: !kan, size: 46, art: { name: 'icon', params: { kind: 'play' } } });
            }
          });
          ui.text(ctx, KG.W / 2 + 100, py + ph - 46, 'Varerne tages fra laden', 30, { fill: COL.soft, weight: 500 });
        }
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
      enter() { KG.say('Værkstedet. Her bygger du hjælpere, der passer på afgrøderne uden gift. Det tager tid, og der bygges én ting ad gangen.'); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), ids = KG.MIDLER, n = ids.length;
        const pw = 1500, ph = 800, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'hammer' }, px + 100, py + 80, 90, 90);
        title(ctx, KG.W / 2, py + 80, 'Værkstedet', 62);
        const cw = 400, gap = 40, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 160, ch = 560;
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
        if (!r.ok) { KG.sfx.laast(); KG.say(r.why === 'aaben' ? 'Den låge er åbnet.' : 'Den låge må først åbnes den ' + d + '. december.'); return; }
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
        ui.text(ctx, KG.W / 2, py + ph - 46, 'En låge om dagen. Låger, du har sprunget over, kan stadig åbnes.', 30, { fill: COL.soft, weight: 500 });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
})();
