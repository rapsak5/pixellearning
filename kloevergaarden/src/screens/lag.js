/* ============================================================
   KLØVERGÅRDEN · screens/lag.js
   Lagene, der lægger sig oven på en skærm: så-menuen, markens
   status, gårdbutikken (sælg), butikken, Vidste du-kort, bogen,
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

  /* ---------- så-menuen: vælg afgrøde med billeder og pris ---------- */
  LAG.saa = (target) => {
    const isStrip = target.type === 'strip';
    const L = {
      name: 'saa', target,
      enter() { KG.say(isStrip ? 'Blomsterstriben. Tryk for at så blomster.' : 'Hvad vil du så?'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), ids = isStrip ? ['blomst'] : KG.CROP_ORDER, n = ids.length;
        const cw = 300, gap = 34, pw = Math.max(980, n * cw + (n - 1) * gap + 120), px = (KG.W - pw) / 2, py = 170 + (1 - s) * 60, ph = 640;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L));
        ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {});
        KG.Z(px, py, pw, ph, () => {}, 'panel');
        title(ctx, KG.W / 2, py + 74, isStrip ? 'Blomsterstribe' : 'Hvad vil du så?', 58);
        if (!isStrip) { const p = st.plots[target.id]; ui.wormbar(ctx, px + pw - 230, py + 76, p.soil, 200); }
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        const x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 150, ch = 400;
        ids.forEach((id, i) => {
          const c = KG.CROPS[id], x = x0 + i * (cw + gap), p = isStrip ? null : st.plots[target.id];
          const can = (tut() || st.moenter >= c.froe) && (!tut() || KG.TUT.allow('crop', id));
          const same = p && p.last === id && id !== 'kloever', boost = p && p.boost && id !== 'kloever';
          ctx.save(); if (!can) ctx.globalAlpha *= 0.45;
          ui.card(ctx, x, cy, cw, ch, { selected: false, green: boost || id === 'kloever' });
          KG.putFit(ctx, 'item', { kind: id }, x + cw / 2, cy + 112, 170, 170);
          ui.text(ctx, x + cw / 2, cy + 232, c.navn, 44, { fill: COL.ink, weight: 600 });
          KG.price(ctx, x + cw / 2, cy + 296, { moenter: c.froe }, 40, { plain: can });
          ui.timer(ctx, x + cw / 2, cy + 354, KG.durLabel(SIM.dur(st, id)));
          ctx.restore();
          if (same) { ui.warn(ctx, x + cw - 34, cy + 36, 30); KG.putFit(ctx, 'item', { kind: 'regnorm' }, x + 46, cy + 40, 56, 56, { alpha: 0.9 }); }
          else if (boost) KG.putFit(ctx, 'icon', { kind: 'star' }, x + cw - 40, cy + 40, 64, 64);
          KG.Z(x, cy, cw, ch, () => {
            if (!can) { KG.sfx.laast(); KG.say(tut() ? KG.TUT.hint() : 'Du har ikke mønter nok til ' + c.navn.toLowerCase() + '.'); return; }
            const r = isStrip ? KG.G.sowStrip(target.id) : KG.G.sow(target.id, id);
            if (r.ok) KG.close(L);
          }, 'saa_' + id);
        });
        if (!isStrip && !tut() && SIM.has(st, 'kompost')) {
          const p = st.plots[target.id], ok = st.kompost > 0 && p.soil < 1;
          KG.pillBtn(ctx, px + 60, py + 40, 250, 72, st.kompost + ' stk.', () => { KG.G.compost(target.id); }, 'kompost', { gold: ok, disabled: !ok, art: { name: 'compost', params: {} }, size: 34 });
        }
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape' && !tut()) KG.close(L); else if (k >= '1' && k <= '4') { const id = (isStrip ? ['blomst'] : KG.CROP_ORDER)[+k - 1]; if (id && (!tut() || KG.TUT.allow('crop', id))) { const r = isStrip ? KG.G.sowStrip(target.id) : KG.G.sow(target.id, id); if (r.ok) KG.close(L); } } }
    };
    return L;
  };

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
        KG.putFit(ctx, 'item', { kind: v.crop }, px + 150, py + 130, 170, 170);
        ui.text(ctx, px + 270, py + 100, c.navn, 60, { fill: COL.ink, anchor: 'left', weight: 700 });
        ui.timer(ctx, px + 380, py + 178, SIM.clock(v.left));
        ui.wormbar(ctx, px + pw - 210, py + 178, p.soil, 240);
        /* hvad kommer der ud af det? */
        const n = SIM.yieldOf(st, p), y = py + 300;
        ui.text(ctx, px + 90, y, 'Høst', 40, { fill: COL.soft, anchor: 'left', weight: 600 });
        for (let i = 0; i < Math.min(n, 8); i++) KG.putFit(ctx, 'item', { kind: v.crop }, px + 250 + i * 74, y, 66, 66);
        const why = p.sick ? 'Bladlus spiser med' : p.traet ? 'Jorden er træt. Halv høst' : p.bonus ? 'Kløveren giver ekstra' : '';
        if (why) ui.text(ctx, px + pw / 2, y + 86, why, 40, { fill: p.bonus && !p.sick && !p.traet ? COL.green : COL.red, weight: 600 });
        let bx = px + 90; const by = py + ph - 150;
        if (p.sick) {
          const ok = SIM.canCure(st, id, now);
          KG.pillBtn(ctx, bx, by, 400, 96, 'Mariehøns', () => { if (KG.G.cure(id).ok) KG.close(L); }, 'mariehoens', { gold: ok, disabled: !ok, art: { name: 'ladybug', params: {} }, size: 42 });
          if (!ok) ui.text(ctx, px + pw / 2, by - 34, 'Så blomster. Så kommer mariehønsene.', 36, { fill: COL.soft, weight: 500 });
          bx += 430;
        }
        if (SIM.has(st, 'kompost')) { const ok = st.kompost > 0 && p.soil < 1; KG.pillBtn(ctx, bx, by, 380, 96, 'Kompost ' + st.kompost, () => { KG.G.compost(id); }, 'kompost', { gold: ok, disabled: !ok, art: { name: 'compost', params: {} }, size: 42 }); }
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- gårdbutikken: sælg lageret ---------- */
  LAG.salg = () => {
    const L = {
      name: 'salg',
      enter() { const v = SIM.stockValue(KG.st); KG.say(v > 0 ? 'Gårdbutikken. Tryk på sælg.' : 'Gårdbutikken. Lageret er tomt. Høst noget først.'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), ids = Object.keys(st.lager), total = SIM.stockValue(st);
        const pw = 1100, ph = 700, px = (KG.W - pw) / 2, py = 190 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, tut() ? null : () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        if (!tut()) closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'stall', {}, px + 130, py + 96, 150, 130);
        title(ctx, KG.W / 2 + 40, py + 90, 'Gårdbutikken', 62);
        if (!ids.length) {
          KG.lines(ctx, KG.W / 2, py + 330, 'Lageret er tomt. Høst noget først.', 46, 800, { fill: COL.soft, weight: 600 });
        } else {
          ids.forEach((id, i) => {
            const y = py + 220 + i * 92, c = KG.CROPS[id], n = st.lager[id];
            KG.putFit(ctx, 'item', { kind: id }, px + 150, y, 76, 76);
            ui.text(ctx, px + 215, y + 2, n + ' ' + c.navn.toLowerCase(), 44, { fill: COL.ink, anchor: 'left', weight: 600 });
            KG.price(ctx, px + pw - 330, y, { moenter: n * c.pris }, 44, { anchor: 'left', plain: true });
          });
        }
        KG.pillBtn(ctx, KG.W / 2 - 260, py + ph - 150, 520, 110, 'Sælg  ' + KG.fmt(total), () => {
          const r = SIM.sell(st); if (!r.ok) return;
          FX.fly('coin', KG.W / 2, py + ph - 100, Math.min(10, Math.max(3, Math.ceil(r.moenter / 8))), r.moenter);
          FX.text(KG.W / 2, py + ph - 200, '+' + KG.fmt(r.moenter), { icon: 'coin', fill: '#ffe27a', size: 64 });
          KG.say('Du fik ' + r.moenter + ' mønter.'); KG.save();
          const wasTut = tut(); if (!wasTut) KG.trigger('foerste_salg');
          KG.close(L); if (wasTut) KG.TUT.on('sell', r);
        }, 'saelg_alt', { gold: total > 0, disabled: total <= 0, art: { name: 'item', params: { kind: 'coin' } }, size: 50 });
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
      name: 'butik', pick: null,
      enter() { KG.say('Butikken. Her køber du ting til gården for mønter og kløverblade.'); KG.trigger('butik'); },
      draw(ctx, t) {
        const st = KG.st, s = KG.slideIn(L, t), items = KG.SHOP, n = items.length;
        const pw = 1640, ph = 860, px = (KG.W - pw) / 2, py = 120 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        title(ctx, KG.W / 2, py + 76, 'Butikken', 62);
        const cw = 284, gap = 24, x0 = (KG.W - (n * cw + (n - 1) * gap)) / 2, cy = py + 140, ch = 430;
        items.forEach((it, i) => {
          const x = x0 + i * (cw + gap), own = SIM.has(st, it.id);
          ui.card(ctx, x, cy, cw, ch, { selected: L.pick === it.id, green: own });
          art(ctx, itemArt(it), x + cw / 2, cy + 140, 200, 210);
          KG.lines(ctx, x + cw / 2, cy + 298, it.kort || it.navn, 36, cw - 30, { fill: COL.ink, weight: 600 });
          if (own) { KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw / 2 - 60, cy + 376, 50, 50); ui.text(ctx, x + cw / 2 + 20, cy + 378, 'Købt', 38, { fill: COL.green, weight: 600 }); }
          else KG.price(ctx, x + cw / 2, cy + 376, it.pris, 40);
          KG.Z(x, cy, cw, ch, () => { KG.sfx.tap(); L.pick = it.id; KG.say(it.siger + (own ? ' Den har du.' : '')); }, 'vare_' + it.id);
        });
        const it = KG.ITEM[L.pick], by = py + ph - 210;
        if (it) {
          const own = SIM.has(st, it.id), ok = !own && SIM.afford(st, it.pris);
          KG.lines(ctx, px + 80, by + 60, it.tekst, 42, 900, { fill: COL.ink, anchor: 'left', weight: 500 });
          if (own && it.type === 'outfit') KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, 'Tag på', () => { KG.go('design', { from: 'gaard', tab: 'outfit' }); }, 'tag_paa', { gold: true, size: 50 });
          else if (!own) KG.pillBtn(ctx, px + pw - 520, by + 14, 440, 110, 'Køb', () => {
            const r = SIM.buy(st, it.id); if (!r.ok) { KG.sfx.laast(); return; }
            KG.sfx.koeb(); FX.pop(px + pw - 300, by + 60, '#ffe27a');
            if (it.type === 'outfit') { const P = KG.parts(); for (const tab of P.tabs) for (const o of tab.options || []) if (o.shop === it.id) KG.sel()[tab.id] = o.id; KG.say('Sådan. ' + (st.navn || 'Landmanden') + ' har fået nyt tøj på.'); }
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
        if (ok) { const n = card.blade || 1; st.blade += n; KG.sfx.rigtigt(); FX.fly('kloeverblad', KG.W / 2, 560, Math.min(6, n), n); KG.say('Rigtigt! ' + card.fakta); }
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
      enter() { const st = KG.st; KG.say(area.siger + (senere ? (area.spilbar === false ? ' Den åbner snart.' : '') : SIM.afford(st, area.pris) ? ' Du har råd. Tryk på lås op.' : ' Du mangler lidt endnu.')); },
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
          KG.price(ctx, px + 360, py + 380, area.pris, 54, { anchor: 'left' });
          const ok = SIM.afford(st, area.pris);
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
})();
