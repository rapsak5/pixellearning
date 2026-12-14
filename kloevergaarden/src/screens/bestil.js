/* ============================================================
   KLØVERGÅRDEN · screens/bestil.js  (V3.01, del D)
   Bestillingstavlen og ugens grøntkasse. Lægges efter screens/lag.js.

   LAG.bestil()       op til 6 sedler i to rækker. Hver seddel har en modtager (portræt og navn),
                      store billeder af varerne, en bjælke pr. vare, belønning og Lever eller
                      skraldespand. En afvist seddel bliver til en ny efter 10 minutter.
   LAG.groentkasse()  kassen med 6 til 9 rum. Tryk på et rum, så fyldes det fra laden.
                      Fyldt kasse: Send. Ugen vises som syv prikker.
   Alle børn kan bruge det uden at læse: billeder, tal, bjælker, ikoner og oplæsning.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM, FX = KG.FX, COL = KG.COL, LAG = KG.LAG;
  const fatBar = (...a) => KG.fatBar(...a);
  const closeBtn = (ctx, x, y, layer) => KG.btn(ctx, x, y, 46, 'close', () => KG.close(layer), 'luk');
  const title = (ctx, x, y, s, size, intro) => {
    ui.text(ctx, x, y, s, size || 60, { fill: COL.ink, weight: 700 });
    if (intro) { const w = Math.max(200, s.length * (size || 60) * 0.56), h = (size || 60) * 1.1; KG.Z(x - w / 2, y - h / 2, w, h, () => { KG.sfx.tap(); KG.say(intro); }, 'titel_intro'); }
  };
  const MD = (id) => KG.MODTAGERE[id] || KG.MODTAGERE.nabo;
  const navn = (v) => KG.CROPS[v].navn;
  const INTRO_B = 'Bestillinger. Det, der ligger i laden, tæller med på sedlerne.';
  const INTRO_K = 'Ugens grøntkasse. Fyld rummene med varer fra laden. En fuld kasse giver mønter og kløverblade.';
  /* seddelbaggrund: Geminis seddel, eller et kort. En klar seddel er grøn */
  const seddel = (ctx, x, y, w, h, klar) => {
    const se = KG.GRAFIK && KG.GRAFIK.filer.ui_seddel, si = se && se.bb ? Math.min(se.bb[2] - se.bb[0], se.bb[3] - se.bb[1]) * 0.14 : 0;
    if (klar || !si || !KG.UI.slice(ctx, 'ui_seddel', x - 6, y - 14, w + 12, h + 20, [si, si * 1.6, si, si], [34, 50, 34, 34])) ui.card(ctx, x, y, w, h, { selected: klar, green: klar });
    else KG.UI.bildAt(ctx, 'ui_naal', x + w / 2, y + 4, 60);
  };
  /* sol-mærket på en vare i sæson */
  const saesonMaerke = (ctx, x, y, s) => KG.putFit(ctx, 'saeson', { kind: 'sol' }, x, y, s, s);
  KG.saesonMaerke = saesonMaerke;

  /* ============ bestillingstavlen ============ */
  LAG.bestil = () => {
    const L = {
      name: 'bestil', vis: {}, sidst: 0,
      enter() {
        const st = KG.st; SIM.bestTjek(st); const n = st.best.filter((b) => SIM.bestKlar(b, st)).length;
        const nu = n ? 'En seddel er klar. Tryk på lever.' : '';
        const intro = KG.intro('best', INTRO_B, 'Bestillinger', nu);
        /* første gang i en ny måned fortæller Otto, hvad der er i sæson (når der ikke er andet at sige) */
        const d = new Date(KG.now()), key = d.getFullYear() + '-' + (d.getMonth() + 1), linje = KG.SAESON_REPLIK && KG.SAESON_REPLIK[d.getMonth() + 1];
        if (!intro && !nu && linje && st.saesonSagt !== key) { st.saesonSagt = key; KG.say(linje); }
        if (st.best.some((b) => b.saeson && Object.keys(b.saeson).length)) KG.trigger('saeson');
      },
      lever(i) {
        const st = KG.st, r = SIM.lever(st, i); if (!r.ok) { KG.sfx.laast(); KG.say('Sedlen er ikke fuld endnu.'); return; }
        KG.sfx.koeb(); FX.fly('coin', KG.W / 2, 600, Math.min(10, Math.ceil(r.moenter / 30)), r.moenter);
        FX.text(KG.W / 2, 520, '+' + KG.fmt(r.moenter), { icon: 'coin', fill: '#ffe27a', size: 60 });
        L.vis = {}; KG.say('Leveret! Du fik ' + KG.fmt(r.moenter) + ' mønter.'); KG.save(); if (KG.RUND) KG.RUND.on('lever');
      },
      afvis(i) {
        const st = KG.st, r = SIM.afvisBest(st, i, KG.now()); if (!r.ok) return;
        L.vis = {}; KG.sfx.tap(); KG.say('Sedlen er smidt ud. Om ti minutter kommer der en ny.'); KG.save();
      },
      ease(key, want, dt) { const v = L.vis[key] == null ? 0 : L.vis[key], n = Math.abs(want - v) < 0.002 ? want : v + (want - v) * Math.min(1, dt * 3); L.vis[key] = n; return n; },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), list = SIM.bestTjek(st, now), vent = (st.bestVent || []).slice().sort((a, b) => a - b), dt = L.sidst ? Math.min(0.05, t - L.sidst) : 0; L.sidst = t;
        const total = list.length + vent.length, rows = total > 3 ? 2 : 1, cols = Math.max(1, Math.ceil(total / rows)), gap = 26;
        const pw = 1740, ph = 950, px = (KG.W - pw) / 2, py = 66 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'opgave' }, px + 100, py + 66, 100, 100);
        title(ctx, KG.W / 2, py + 66, 'Bestillinger', 66, INTRO_B);
        /* knap til ugens grøntkasse */
        if (SIM.gkAaben(st)) { const g = SIM.gkTjek(st, now), klar = SIM.gkFyldt(st) || (g && g.rum && g.rum.some((r, i) => SIM.gkKanFylde(st, i)));
          KG.btn(ctx, px + pw - 170, py + 66, 50, 'kasse', () => { KG.close(L); KG.open(LAG.groentkasse()); }, 'til_kasse', { gold: !!klar }); }
        const cw = Math.min(rows === 1 ? 520 : 540, (pw - 80 - (cols - 1) * gap) / cols), ch = rows === 1 ? 720 : 386;
        const top = py + 140, x0 = (KG.W - (cols * cw + (cols - 1) * gap)) / 2;
        const pos = (k) => [x0 + (k % cols) * (cw + gap), top + Math.floor(k / cols) * (ch + 24)];
        list.forEach((b, i) => { const p = pos(i); L.kort(ctx, t, dt, b, i, p[0], p[1], cw, ch, rows === 2); });
        vent.forEach((v, j) => { const p = pos(list.length + j); L.vent(ctx, t, v - now, j, p[0], p[1], cw, ch); });
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      /* én seddel. c = to rækker (mindre) */
      kort(ctx, t, dt, b, i, x, y, cw, ch, c) {
        const st = KG.st, klar = SIM.bestKlar(b, st), ks = Object.keys(b.varer), M = MD(b.fra);
        seddel(ctx, x, y, cw, ch, klar);
        /* modtageren: portræt og navn. Tryk, så fortæller Otto, hvem det er */
        const pr = c ? 84 : 110, pcx = x + 26 + pr / 2, pcy = y + 22 + pr / 2;
        KG.putFit(ctx, 'modtager', { kind: M.id }, pcx, pcy, pr, pr);
        KG.ZC(pcx, pcy, pr / 2 + 8, () => { KG.sfx.tap(); KG.say(M.siger); }, 'modtager_' + i);
        ui.text(ctx, x + 40 + pr, pcy - (c ? 18 : 24), M.navn, c ? 34 : 40, { fill: COL.ink, anchor: 'left', weight: 700, fit: cw - pr - 70 });
        let sumH = 0, sumN = 0; ks.forEach((v) => { sumH += SIM.bestHar(st, b, v); sumN += b.varer[v]; });
        fatBar(ctx, x + 40 + pr, pcy + (c ? 4 : 8), cw - pr - 74, c ? 32 : 42, L.ease(i + '_alt', sumN ? sumH / sumN : 0, dt));
        if (klar) KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw - 40, y + 34, 52, 52);
        /* varerne */
        const y0 = y + (c ? 160 : 250), rh = c ? (ks.length > 2 ? 62 : 74) : 150, isz = c ? (ks.length > 2 ? 58 : 68) : 118;
        ks.forEach((v, j) => {
          const yy = y0 + j * rh, har = SIM.bestHar(st, b, v), skal = b.varer[v], ok = har >= skal, sae = b.saeson && b.saeson[v];
          const hop = ok ? 1 : 1 + Math.sin(t * 3 + i + j) * 0.03, ix = x + (c ? 66 : 92);
          ctx.save(); ctx.translate(ix, yy - (c ? 4 : 12)); ctx.scale(hop, hop); KG.putFit(ctx, 'item', { kind: v }, 0, 0, isz, isz); ctx.restore();
          if (sae) saesonMaerke(ctx, ix + isz * 0.42, yy - isz * 0.45, c ? 34 : 46);
          if (!c) ui.text(ctx, ix, yy + 62, navn(v) + (KG.SORTER[v] && KG.SORTER[v].filter((so) => !so.vare).length > 1 ? ', alle slags' : ''), 30, { fill: COL.ink, weight: 700, fit: 176 });
          KG.Z(ix - 60, yy - (c ? 34 : 70), 120, c ? 64 : 140, () => { KG.sfx.tap(); KG.say(navn(v) + '. ' + har + ' af ' + skal + '.' + (sae ? ' Den er i sæson, så den giver lidt ekstra.' : '')); }, 'bestvare_' + i + '_' + v);
          const tx = x + (c ? 116 : 180);
          ui.text(ctx, tx, yy - (c ? 2 : 34), har + ' / ' + skal, c ? 36 : 56, { fill: ok ? COL.green : COL.ink, anchor: 'left', weight: 700 });
          const bx = c ? tx + 172 : tx, by = c ? yy - 18 : yy + 10;
          fatBar(ctx, bx, by, x + cw - (c ? 30 : 34) - bx - (ok ? 44 : 0), c ? 30 : 40, L.ease(i + '_' + v, har / skal, dt), { segs: skal });
          if (ok) KG.putFit(ctx, 'icon', { kind: 'check' }, x + cw - 50, by + (c ? 15 : 20), 44, 44);
        });
        /* belønningen og knapperne */
        const ry = y + ch - (c ? 52 : 170), beloen = SIM.bestBeloen(st, b);
        if (c) {
          const w = KG.price(ctx, x + 34, ry, { moenter: beloen }, 42, { plain: true, anchor: 'left' });
          KG.putFit(ctx, 'icon', { kind: 'star' }, x + 64 + w, ry, 46, 46); ui.text(ctx, x + 92 + w, ry + 2, '+' + b.xp, 38, { fill: COL.ink, anchor: 'left', weight: 700 });
          if (klar) KG.pillBtn(ctx, x + cw - 214, ry - 40, 190, 80, 'Lever', () => L.lever(i), 'lever_' + i, { gold: true, size: 40, art: { name: 'icon', params: { kind: 'check' } } });
          else KG.btn(ctx, x + cw - 58, ry, 34, 'skrald', () => L.afvis(i), 'afvis_' + i, { pad: 14 });
        } else {
          KG.price(ctx, x + cw / 2 - 70, ry, { moenter: beloen }, 52, { plain: true });
          KG.putFit(ctx, 'icon', { kind: 'star' }, x + cw / 2 + 85, ry, 60, 60); ui.text(ctx, x + cw / 2 + 122, ry + 2, '+' + b.xp, 46, { fill: COL.ink, anchor: 'left', weight: 700 });
          if (klar) KG.pillBtn(ctx, x + 34, y + ch - 116, cw - 68, 96, 'Lever', () => L.lever(i), 'lever_' + i, { gold: true, size: 48, art: { name: 'icon', params: { kind: 'check' } } });
          else KG.btn(ctx, x + cw / 2, y + ch - 68, 40, 'skrald', () => L.afvis(i), 'afvis_' + i, { pad: 16 });
        }
      },
      /* en plads, hvor en ny seddel er på vej */
      vent(ctx, t, left, j, x, y, cw, ch) {
        ctx.save(); ctx.globalAlpha *= 0.55; ui.card(ctx, x, y, cw, ch, {}); ctx.restore();
        ctx.save(); ctx.globalAlpha *= 0.35; KG.putFit(ctx, 'icon', { kind: 'opgave' }, x + cw / 2, y + ch / 2 - 40, ch * 0.4, ch * 0.4); ctx.restore();
        ui.timer(ctx, x + cw / 2, y + ch / 2 + ch * 0.18, SIM.clock(Math.max(0, left)));
        KG.Z(x, y, cw, ch, () => { KG.sfx.tap(); KG.say('Der kommer en ny seddel om lidt.'); }, 'vent_' + j);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ============ ugens grøntkasse ============ */
  const DAG = 24 * 3600 * 1000;
  LAG.groentkasse = () => {
    const L = {
      name: 'groentkasse', ryst: {},
      enter() {
        const st = KG.st; SIM.gkTjek(st, KG.now());
        const b = SIM.gkBesked(st);
        if (b) { if (b.moenter) FX.fly('coin', KG.W / 2, 560, Math.min(10, Math.ceil(b.moenter / 40)), b.moenter); KG.say('Ugen gik, før kassen var fuld. Du fik mønter for det, du nåede. Her er en ny kasse.'); KG.save(); }
        else KG.intro('gk', INTRO_K, 'Ugens grøntkasse');
        KG.trigger('groentkasse');
      },
      fyld(i) {
        const st = KG.st, g = st.gk, r = g && g.rum && g.rum[i]; if (!r) return;
        if (r.fyldt) { KG.sfx.tap(); KG.say(navn(r.vare) + '. Det rum er fyldt.'); return; }
        const res = SIM.gkFyld(st, i, KG.now());
        if (!res.ok) { KG.sfx.laast(); L.ryst[i] = KG.time; const mangler = res.mangler || 0; KG.say('Du mangler ' + mangler + ' ' + navn(r.vare).toLowerCase() + ' i laden.'); return; }
        KG.sfx.hoest(); FX.pop(L.rumPos[i][0], L.rumPos[i][1], '#fff6e0');
        if (res.alle) KG.say('Kassen er fuld. Tryk på send.');
        KG.save();
      },
      send() {
        const st = KG.st, r = SIM.gkSend(st, KG.now());
        if (!r.ok) { KG.sfx.laast(); KG.say('Fyld alle rummene først.'); return; }
        KG.sfx.koeb(); FX.fly('coin', KG.W / 2, 600, Math.min(12, Math.ceil(r.moenter / 50)), r.moenter); FX.fly('kloeverblad', KG.W / 2 + 80, 600, r.blade, r.blade);
        KG.say('Kassen er sendt. Tak for de gode grøntsager! Om lidt kommer der en ny kasse.'); KG.save();
      },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), g = SIM.gkTjek(st, now) || {};
        const pw = 1640, ph = 940, px = (KG.W - pw) / 2, py = 70 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        closeBtn(ctx, px + pw - 30, py + 30, L);
        KG.putFit(ctx, 'icon', { kind: 'kasse' }, px + 100, py + 66, 96, 96);
        title(ctx, KG.W / 2, py + 66, 'Ugens grøntkasse', 64, INTRO_K);
        KG.btn(ctx, px + 220, py + 66, 46, 'opgave', () => { KG.close(L); KG.open(LAG.bestil()); }, 'til_bestil');
        /* venstre: kassen, ugen og belønningen */
        const lx = px + 300, rum = g.rum, fyldt = rum ? rum.filter((r) => r.fyldt).length : 0;
        KG.putFit(ctx, 'groentkasse', { fuld: rum ? Math.round(fyldt / rum.length * 4) / 4 : 0 }, lx, py + 330, 400, 300);
        if (!rum) {
          ui.text(ctx, lx, py + 560, 'Ny kasse om', 42, { fill: COL.ink, weight: 700 });
          ui.timer(ctx, lx, py + 640, SIM.clock(Math.max(0, (g.naeste || now) - now)));
          KG.Z(lx - 220, py + 160, 440, 520, () => { KG.sfx.tap(); KG.say('Kassen er sendt. Om lidt kommer der en ny kasse.'); }, 'kasse_vent');
        } else {
          /* ugen som syv prikker: en prik pr. dag, der er tilbage */
          const left = Math.max(0, g.frist - now), dage = Math.ceil(left / DAG);
          for (let d = 0; d < 7; d++) { const on = d < dage, cx = lx - 156 + d * 52, cy = py + 560;
            ctx.save(); ctx.fillStyle = on ? '#7cc04a' : 'rgba(90,52,24,.18)'; ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
          ui.text(ctx, lx, py + 618, left >= DAG ? dage + (dage === 1 ? ' dag' : ' dage') : SIM.clock(left), 40, { fill: COL.ink, weight: 700 });
          KG.Z(lx - 200, py + 530, 400, 110, () => { KG.sfx.tap(); KG.say(left >= DAG ? 'Du har ' + dage + (dage === 1 ? ' dag' : ' dage') + ' til at fylde kassen.' : 'Kassen skal fyldes i dag.'); }, 'kasse_uge');
          const b = SIM.gkBeloen(st), w = KG.price(ctx, lx, py + 690, { moenter: b.moenter, blade: b.blade }, 50, { plain: true });
          KG.putFit(ctx, 'icon', { kind: 'star' }, lx + w / 2 + 50, py + 690, 56, 56); ui.text(ctx, lx + w / 2 + 84, py + 692, '+' + b.xp, 44, { fill: COL.ink, anchor: 'left', weight: 700 });
          const ok = SIM.gkFyldt(st);
          KG.pillBtn(ctx, lx - 190, py + ph - 150, 380, 104, 'Send', () => L.send(), 'kasse_send', { gold: ok, disabled: !ok, size: 50, art: { name: 'icon', params: { kind: 'check' } } });
        }
        /* højre: rummene, 3 pr. række */
        L.rumPos = [];
        if (rum) {
          const n = rum.length, cols = 3, rows = Math.ceil(n / cols), tw = 290, th = rows > 2 ? 236 : 300, gx = 26, gy = 22;
          const rx0 = px + 600 + (pw - 640 - (cols * tw + (cols - 1) * gx)) / 2, ry0 = py + 150 + (rows > 2 ? 0 : 40);
          rum.forEach((r, i) => {
            const x = rx0 + (i % cols) * (tw + gx) + (L.ryst[i] && KG.time - L.ryst[i] < 0.4 ? Math.sin((KG.time - L.ryst[i]) * 60) * 8 : 0), y = ry0 + Math.floor(i / cols) * (th + gy);
            const kan = !r.fyldt && SIM.har(st, r.vare) >= r.n, har = Math.min(r.n, SIM.har(st, r.vare));
            L.rumPos[i] = [x + tw / 2, y + th / 2];
            /* trærum: lys kant, når det kan fyldes nu */
            ctx.save();
            ctx.fillStyle = r.fyldt ? '#dcefc0' : '#f6e6c8'; ctx.strokeStyle = kan ? '#f2a00c' : '#9a6a3a'; ctx.lineWidth = kan ? 9 : 6;
            ctx.beginPath(); ctx.roundRect(x, y, tw, th, 26); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = 'rgba(122,74,34,.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 18, y + th - 64); ctx.lineTo(x + tw - 18, y + th - 64); ctx.stroke();
            ctx.restore();
            const hop = kan ? 1 + Math.sin(t * 4 + i) * 0.05 : 1, isz = th * 0.5;
            ctx.save(); ctx.translate(x + tw / 2, y + th * 0.38); ctx.scale(hop, hop); if (!r.fyldt && !kan) ctx.globalAlpha *= 0.75; KG.putFit(ctx, 'item', { kind: r.vare }, 0, 0, isz, isz); ctx.restore();
            if (KG.iSaeson(r.vare, now)) saesonMaerke(ctx, x + tw - 40, y + 38, 44);
            if (r.fyldt) KG.putFit(ctx, 'icon', { kind: 'check' }, x + tw / 2, y + th - 34, 54, 54);
            else ui.text(ctx, x + tw / 2, y + th - 32, har + ' / ' + r.n, 44, { fill: kan ? COL.green : COL.ink, weight: 700 });
            KG.Z(x, y, tw, th, () => L.fyld(i), 'rum_' + i);
          });
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
})();
