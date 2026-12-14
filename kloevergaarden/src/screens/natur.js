/* ============================================================
   KLØVERGÅRDEN · screens/natur.js  (V3.01, del C)
   Materialer og naturprojekter på skærmen:
     KG.NATUR_UI.items(items, område, t)  ting på kortet (kaldes fra gaard.js, før scenen tegnes)
     KG.NATUR_UI.ui(ctx, t, område)       bobler og trykzoner (kaldes til sidst i hvert område)
     LAG.natur(id)                        vinduet for et naturprojekt
     Laden får en hylde med materialerne (skuret), og et tryk viser dem store.
   Logikken står i src/sim/materialer.js, tallene i src/data/materialer.js.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, SIM = KG.SIM, FX = KG.FX, COL = KG.COL, ISO = KG.ISO, R = KG.RENDER, LAG = KG.LAG;
  const N = KG.NATUR_UI = {};
  const tut = () => KG.TUT && KG.TUT.active();
  const small = (ctx, x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };
  const bob = (t) => Math.sin(t * 3.2) * 5;
  /* hvor flyver materialerne hen: ladeknappen nederst til højre */
  const ladeMaal = () => (KG.G && KG.G.POS ? KG.G.POS.sell : [KG.LW - 400, 978]);
  N.flyMat = (ud, x, y) => {
    let i = 0;
    for (const k of KG.MAT_ORDER) if (ud && ud[k] > 0) { FX.fly(k, x + i * 30, y, Math.min(4, ud[k]), 0, ladeMaal()); FX.text(x + i * 150, y - 70 - i * 10, '+' + ud[k], { icon: k, fill: '#ffe9b0', size: 44 }); i++; }
  };
  /* et projekt kan ses på kortet, når man har niveauet. Ét niveau før ses det som et skilt med en stjerne */
  const synlig = (st, id) => !tut() && st.niveau + 1 >= KG.NATUR[id].niveau;
  const sted = (id) => KG.NATUR[id].sted;
  const midtAf = (id) => { const N0 = KG.NATUR[id], s = N0.sted, w = N0.str; return [s[1] + w[0] / 2, s[2] + w[1] / 2]; };
  /* skiltet står forrest ved projektets midte */
  const skiltAf = (id) => { const N0 = KG.NATUR[id], s = N0.sted, w = N0.str; return [s[1] + w[0] / 2, s[2] + w[1] + 0.2]; };
  /* den væltede stamme i Skovkanten */
  N.STAMME = [12.2, 5.2];

  /* ---------- ting på kortet ---------- */
  N.items = (items, area, t) => {
    const st = KG.st, now = KG.now(), snow = KG.SNE; if (!st) return;
    SIM.matSikr(st, now);
    KG.NATUR_ORDER.forEach((id) => {
      const P = KG.NATUR[id]; if (P.sted[0] !== area) return;
      if (SIM.naturHar(st, id)) tegn[id](items, P, t, snow);
      else if (synlig(st, id)) { const s = skiltAf(id); items.push({ n: 'natur_skilt', p: { snow }, gx: s[0], gy: s[1], k: 0.95 }); }
    });
    if (area === 'marken') st.matx.sten.forEach((pid) => { const d = KG.FIELD.plots[pid]; if (d && st.plots[pid] && st.plots[pid].open) items.push({ n: 'markSten', p: { seed: pid % 5 }, gx: d.gx + 0.35, gy: d.gy + d.d - 0.3, k: 0.95 }); });
    if (area === 'skovkanten') { const n = SIM.stammeKlar(st, now); for (let i = 0; i < n; i++) items.push({ n: 'stamme', p: { snow, flip: i === 1 }, gx: N.STAMME[0] + i * 0.2, gy: N.STAMME[1] - i * 1.4, k: 0.9 }); }
  };
  const tegn = {
    stendige(items, P, t, snow) {
      const [, gx, gy] = P.sted, n = Math.round(P.str[0] / 1.05);
      for (let i = 0; i < n; i++) items.push({ n: 'stendige', p: { seed: i % 6, snow }, gx: gx + i * 1.05, gy, k: 1 });
      /* firbenet soler sig på stenene og løber lidt frem og tilbage */
      if (!snow) { const u = (Math.sin(t * 0.25) + 1) / 2; items.push({ n: 'firben', p: { flip: Math.cos(t * 0.25) < 0 }, gx: gx + 1.5 + u * (P.str[0] - 3), gy: gy + 0.1, z: 22, bias: 0.2, k: 0.9 }); }
    },
    kvasbunke(items, P, t, snow) {
      const c = midtAf('kvasbunke');
      items.push({ n: 'kvasbunke', p: { snow }, gx: c[0], gy: c[1], k: 1.1 });
      if (!snow) { const a = t * 0.18; items.push({ n: 'pindsvin', p: { flip: Math.cos(a) > 0 }, gx: c[0] + Math.sin(a) * 1.2, gy: c[1] + 1.0 + Math.sin(a * 2) * 0.2, k: 1.1 }); }
    },
    blomstereng(items, P, t, snow) {
      const [, gx, gy] = P.sted, [w, d] = P.str;
      if (snow) { items.push({ n: 'engbund', p: { w, d, snow }, gx, gy, flat: true }); return; }
      /* blomsterne fra blomsterstriben, i tre tætte klumper, så det ligner en eng */
      [[0, 0, 1.6, 1.3], [1.3, 0.3, 1.7, 1.4], [0.5, 1.1, 1.6, 1.3]].forEach((q, i) => { const def = { gx: gx + q[0], gy: gy + q[1], w: q[2], d: q[3] }; items.push({ n: '__crops', def, crop: 'blomst', stage: 3, sick: false, seed: 91 + i, gx: def.gx + def.w / 2, gy: def.gy + def.d / 2, bias: 0 }); });
      R.flyers(items, 'butterfly', 3, gx + w / 2, gy + d / 2, 1.6, t * 0.8, 17); R.flyers(items, 'bee', 2, gx + w / 2, gy + d / 2, 1.2, t, 23);
    },
    laehegn(items, P, t, snow) {
      const [, gx, gy] = P.sted, n = Math.round(P.str[0] / 0.85);
      for (let i = 0; i < n; i++) {
        const x = gx + i * 0.85, y = gy + (i % 2) * 0.25;
        if (i % 3 === 1) items.push({ n: 'bush', p: { seed: 40 + i, snow }, gx: x, gy: y + 0.35, k: 1.15 });
        else items.push({ n: 'tree', p: { kind: i % 2 ? 'skov' : 'skov2', seed: 60 + i, snow, fruit: false, blossom: false }, gx: x, gy: y, k: 0.62 });
      }
      if (!snow) for (let i = 0; i < 3; i++) { const a = t * (0.35 + i * 0.07) + i * 2.1, x = gx + 2 + ((a * 0.6) % (P.str[0] - 4) + P.str[0] - 4) % (P.str[0] - 4); items.push({ n: 'fugl', p: { flyv: true, flip: false, col: ['#c8743a', '#6a8ab8', '#d8b040'][i] }, gx: x, gy: gy + 0.8, z: 70 + Math.sin(a * 3) * 10, bias: 1, k: 0.9 }); }
    },
    vandhul(items, P, t, snow) {
      const [, gx, gy] = P.sted, [w, d] = P.str;
      items.push({ n: 'vandhul', p: { w, d, snow }, gx, gy, flat: true });
      items.push({ n: 'siv', p: { seed: 1, snow }, gx: gx + 0.35, gy: gy + 0.5, k: 1.1 }, { n: 'siv', p: { seed: 2, snow }, gx: gx + w - 0.5, gy: gy + 0.3, k: 1 }, { n: 'siv', p: { seed: 3, snow, flip: true }, gx: gx + 0.25, gy: gy + d - 0.6, k: 0.9 });
      if (!snow) [[0.6, 0.85, 0], [0.3, 0.15, 1], [0.8, 0.55, 2]].forEach((q, i) => {
        const hop = Math.max(0, Math.sin(t * 1.6 + i * 2.2)), z = hop > 0.85 ? (hop - 0.85) * 60 : 0;
        items.push({ n: 'froe', p: { tudse: i === 1, flip: i === 2 }, gx: gx + w * q[0], gy: gy + d * q[1] + (i === 0 ? 0.25 : 0), z, k: 1.1 });
      });
    }
  };

  /* ---------- bobler og trykzoner ---------- */
  N.ui = (ctx, t, area) => {
    const st = KG.st, now = KG.now(), G = KG.G; if (!st || tut()) return;
    KG.NATUR_ORDER.forEach((id) => {
      const P = KG.NATUR[id]; if (P.sted[0] !== area || (!SIM.naturHar(st, id) && !synlig(st, id))) return;
      const v = SIM.naturView(st, id, now);
      if (v.bygget) {
        const m = midtAf(id), c = ISO.iso(m[0], m[1]), r = Math.max(80, P.str[0] * ISO.tw * 0.25);
        KG.mark('natur_' + id, c[0], c[1]);
        KG.Z(c[0] - Math.min(r, 360), c[1] - 120, Math.min(r, 360) * 2, 160, () => KG.open(LAG.natur(id)), 'natur_tap_' + id);
        if (v.klar > 0) { const by = c[1] - 140 + bob(t); small(ctx, c[0], by, 0.85, () => { ui.ready(ctx, 0, 0, 'kloeverblad'); if (v.klar > 1) ui.badge(ctx, 40, -34, v.klar, 22); }); KG.ZC(c[0], c[1] - 140, 64, () => N.hent(id), 'natur_blad_' + id); }
        return;
      }
      const s = skiltAf(id), c = ISO.iso(s[0], s[1]), K = ISO.K * 0.95;
      KG.mark('natur_' + id, c[0], c[1]);
      KG.Z(c[0] - 30 * K, c[1] - 55 * K, 60 * K, 60 * K, () => KG.open(LAG.natur(id)), 'natur_tap_' + id);
      if (v.bygger) small(ctx, c[0], c[1] - 70 * K, 0.8, () => { ui.timer(ctx, 0, 0, SIM.clock(v.left)); KG.putFit(ctx, 'icon', { kind: 'hammer' }, -110, 0, 50, 50); });
      else if (v.laast) { ui.pill(ctx, c[0] - 95, c[1] - 70 * K - 30, 190, 58, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, c[0] - 52, c[1] - 70 * K - 1, 42, 42); ui.text(ctx, c[0] + 20, c[1] - 70 * K, 'Niv. ' + v.niveau, 30, { fill: COL.ink, weight: 700 }); }
      else G.bobbel(ctx, c[0], c[1] - 70 * K - 20 + bob(t), { icon: 'hammer', gold: v.kan }, () => KG.open(LAG.natur(id)), 'natur_' + id + '_byg');
    });
    if (area === 'marken') st.matx.sten.slice().forEach((pid) => {
      const d = KG.FIELD.plots[pid]; if (!d || !st.plots[pid] || !st.plots[pid].open) return;
      const c = ISO.iso(d.gx + 0.35, d.gy + d.d - 0.3);
      small(ctx, c[0], c[1] - 95 + bob(t + pid), 0.62, () => ui.ready(ctx, 0, 0, 'sten'));
      KG.ZC(c[0], c[1] - 95, 46, () => N.sten(pid), 'sten' + pid);
    });
    if (area === 'skovkanten') {
      const n = SIM.stammeKlar(st, now), c = ISO.iso(N.STAMME[0], N.STAMME[1]);
      KG.mark('stamme', c[0], c[1]);
      if (n > 0) { small(ctx, c[0], c[1] - 120 + bob(t), 0.85, () => { ui.ready(ctx, 0, 0, 'trae'); if (n > 1) ui.badge(ctx, 40, -34, n, 22); }); KG.ZC(c[0], c[1] - 120, 64, () => N.stamme(), 'stamme'); KG.Z(c[0] - 90, c[1] - 60, 180, 90, () => N.stamme(), 'stamme_tap'); }
    }
  };
  N.sten = (pid) => {
    const st = KG.st, r = SIM.tagSten(st, pid); if (!r.ok) return r;
    const c = KG.G.plotPt(pid); KG.sfx.hoest(); N.flyMat({ sten: r.n }, c[0], c[1] - 80);
    if (!st.sete.sagt_sten) { st.sete.sagt_sten = 1; KG.say(KG.MAT.sten.siger); }
    KG.save(); return r;
  };
  N.stamme = () => {
    const st = KG.st, r = SIM.tagStamme(st, KG.now()); if (!r.ok) return r;
    KG.G.setIso('skovkanten'); const c = ISO.iso(N.STAMME[0], N.STAMME[1]); KG.sfx.hoest(); FX.pop(c[0], c[1] - 40, '#e6c27a');
    N.flyMat(r.ud, c[0], c[1] - 100);
    if (!st.sete.sagt_trae) { st.sete.sagt_trae = 1; KG.say('En gammel stamme er væltet i stormen. Du saver den op og får træ og kvas.'); }
    KG.save(); return r;
  };
  N.hent = (id) => {
    const st = KG.st, r = SIM.naturHent(st, id, KG.now()); if (!r.ok) return r;
    const P = KG.NATUR[id]; KG.G.setIso(P.sted[0]); const m = midtAf(id), c = ISO.iso(m[0], m[1]);
    KG.sfx.blad(); FX.fly('kloeverblad', c[0], c[1] - 140, r.n, r.n); FX.text(c[0], c[1] - 200, '+' + r.n, { icon: 'kloeverblad', fill: '#b9f2a0' });
    KG.save(); return r;
  };

  /* høst, pluk og fældning giver materialer: vis dem flyve til laden */
  const G = KG.G;
  if (G) {
    const wrap = (name, pt) => { const f = G[name]; if (typeof f !== 'function') return; G[name] = function (i) { const r = f.apply(this, arguments); if (r && r.ok) { const ud = {}; if (r.halm) ud.halm = r.halm; if (r.kvas) ud.kvas = r.kvas; if (r.mat) Object.assign(ud, r.mat); if (Object.keys(ud).length) { const c = pt(i); N.flyMat(ud, c[0], c[1] - 160); } } return r; }; };
    wrap('harvest', (i) => G.plotPt(i)); wrap('pick', (i) => G.treePt(i)); wrap('pickBusk', (i) => G.buskPt(i));
    wrap('faeld', (i) => G.treePt(i)); wrap('beskaer', (i) => G.treePt(i)); wrap('fjernBusk', (i) => G.buskPt(i));
  }

  /* kort og beskeder: det første materiale og et færdigt projekt */
  KG.frameHooks.push(() => {
    const st = KG.st; if (!st || !st.mat || KG.scr !== 'gaard' || tut()) return;
    for (const k of KG.MAT_ORDER) if (st.mat[k] > 0 && !st.sete['mat_' + k]) KG.trigger('mat_' + k);
    for (const id of KG.NATUR_ORDER) if (SIM.naturHar(st, id) && !st.sete['natur_' + id]) {
      KG.trigger('natur_' + id); KG.sfx.koeb();
      if (!KG.top()) KG.say(KG.NATUR[id].faerdig + ' ' + KG.NATUR[id].virker);
      KG.save();
    }
  });

  /* ---------- vinduet for et naturprojekt ---------- */
  const durTxt = (s) => (s >= 3600 ? (s % 3600 ? (s / 3600).toFixed(1).replace('.', ',') : s / 3600) + ' t' : Math.round(s / 60) + ' min');
  const sigTid = (s) => (KG.sigTid ? KG.sigTid(s) : durTxt(s));
  const BILLED = {
    kvasbunke: [['kvasbunke', {}, 0, 0, 1], ['pindsvin', {}, 0.32, 0.3, 0.42]],
    stendige: [['stendige', { seed: 1 }, -0.3, -0.1, 0.5], ['stendige', { seed: 2 }, 0, 0.05, 0.5], ['stendige', { seed: 3 }, 0.3, 0.2, 0.5], ['firben', {}, 0.02, -0.12, 0.45]],
    blomstereng: [['engbund', { w: 3, d: 2.4 }, 0, 0.1, 1], ['crop', { crop: 'blomst', stage: 3, seed: 4 }, -0.15, -0.05, 0.5], ['crop', { crop: 'blomst', stage: 3, seed: 7 }, 0.18, 0, 0.5], ['butterfly', {}, 0.3, -0.35, 0.3]],
    laehegn: [['tree', { kind: 'skov', seed: 3 }, -0.2, -0.05, 0.8], ['bush', { seed: 5 }, 0.15, 0.15, 0.5], ['fugl', { flyv: true }, 0.3, -0.35, 0.28]],
    vandhul: [['vandhul', { w: 2.8, d: 2.2 }, 0, 0.1, 1], ['siv', { seed: 1 }, -0.32, -0.1, 0.45], ['froe', {}, 0.15, 0.12, 0.3]]
  };
  const billede = (ctx, id, cx, cy, s) => { for (const b of BILLED[id]) KG.putFit(ctx, b[0], b[1], cx + b[2] * s, cy + b[3] * s, s * b[4], s * b[4]); };
  const bar = (ctx, x, y, w, h, f) => { ctx.save(); ctx.fillStyle = '#efe2c8'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#7cc04a'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * f), h, h / 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a22'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke(); ctx.restore(); };
  /* hvad mangler man, og hvor får man det */
  N.manglerTxt = (st, krav) => { const m = SIM.matMangler(st, krav), ks = Object.keys(m); if (!ks.length) return ''; return ks.map((k) => KG.MAT[k].siger).join(' '); };
  LAG.natur = (id) => {
    const P = KG.NATUR[id];
    const L = {
      name: 'natur', id,
      enter() { const st = KG.st, v = SIM.naturView(st, id, KG.now()); if (v.bygget) KG.say(P.virker); else KG.intro('natur_' + id, P.siger + ' ' + P.virker, P.navn); },
      draw(ctx, t) {
        const st = KG.st, now = KG.now(), s = KG.slideIn(L, t), v = SIM.naturView(st, id, now), pw = 1300, ph = 720, px = (KG.W - pw) / 2, py = 160 + (1 - s) * 60;
        KG.dim(ctx, 0.45 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'luk');
        ui.text(ctx, KG.W / 2, py + 80, P.navn, 62, { fill: COL.ink, weight: 700 });
        KG.Z(KG.W / 2 - 220, py + 40, 440, 80, () => { KG.sfx.tap(); KG.say(P.siger + ' ' + P.virker); }, 'titel_intro');
        billede(ctx, id, px + 250, py + 320, 380);
        const x0 = px + 500, w0 = pw - 560;
        KG.lines(ctx, x0, py + 190, P.siger, 36, w0, { fill: COL.ink, anchor: 'left', weight: 500 });
        /* det, projektet gør: nyttedyret og en kort sætning */
        KG.putFit(ctx, P.dyr === 'sommerfugl' ? 'butterfly' : P.dyr, P.dyr === 'fugl' ? { flyv: true } : {}, x0 + 50, py + 400, 110, 90);
        KG.lines(ctx, x0 + 110, py + 380, P.virker, 32, w0 - 120, { fill: COL.green, anchor: 'left', weight: 600 });
        KG.Z(x0, py + 340, w0, 120, () => { KG.sfx.tap(); KG.say(P.virker); }, 'natur_virker');
        const by = py + ph - 170;
        if (v.bygget) {
          KG.putFit(ctx, 'icon', { kind: 'check' }, px + 110, by + 55, 70, 70); ui.text(ctx, px + 170, by + 57, 'Færdig', 46, { fill: COL.green, weight: 700, anchor: 'left' });
          if (v.klar > 0) KG.pillBtn(ctx, px + pw - 560, by, 480, 110, 'Hent ' + v.klar, () => { N.hent(id); }, 'natur_hent', { gold: true, size: 44, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          else { KG.putFit(ctx, 'item', { kind: 'kloeverblad' }, px + pw - 470, by + 55, 64, 64); ui.timer(ctx, px + pw - 280, by + 55, SIM.clock(v.bladLeft)); }
        } else if (v.bygger) {
          KG.putFit(ctx, 'icon', { kind: 'hammer' }, px + 110, by - 40, 64, 64); bar(ctx, px + 160, by - 58, 420, 34, v.frac); ui.timer(ctx, px + 720, by - 40, SIM.clock(v.left));
          KG.pillBtn(ctx, px + 80, by + 10, 480, 110, 'Gør færdig', () => { const r = SIM.naturSkynd(st, id, KG.now()); if (!r.ok) { KG.sfx.laast(); KG.say('Du mangler kløverblade.'); return; } KG.sfx.koeb(); KG.save(); }, 'natur_skynd', { gold: st.blade >= v.blade, size: 40, art: { name: 'item', params: { kind: 'kloeverblad' } } });
          ui.text(ctx, px + 600, by + 65, String(v.blade), 46, { fill: COL.ink, weight: 700, anchor: 'left' });
        } else if (v.laast) {
          ui.pill(ctx, px + 80, by, 420, 110, { gold: false }); KG.putFit(ctx, 'icon', { kind: 'star' }, px + 150, by + 55, 70, 70); ui.text(ctx, px + 320, by + 57, 'Niveau ' + v.niveau, 44, { fill: COL.ink, weight: 700 });
          KG.price(ctx, px + 560, by + 57, P.pris, 42, { anchor: 'left', plain: true });
        } else {
          KG.pillBtn(ctx, px + 80, by, 420, 110, 'Byg', () => {
            const r = SIM.naturStart(st, id, KG.now());
            if (!r.ok) { KG.sfx.laast(); const m = N.manglerTxt(st, P.pris.mat); KG.say(m ? 'Du mangler lidt. ' + m : 'Du mangler lidt endnu.'); return; }
            KG.sfx.koeb(); FX.pop(px + 290, by + 55, '#b9f2a0'); KG.say(P.bestemt + ' bliver bygget. Det tager ' + sigTid(P.tid) + '.'); KG.save();
          }, 'natur_byg', { gold: v.kan, disabled: !v.kan, size: 48, art: { name: 'icon', params: { kind: 'hammer' } } });
          KG.price(ctx, px + 540, by + 57, P.pris, 42, { anchor: 'left', maxW: 440 });
          KG.putFit(ctx, 'icon', { kind: 'sun' }, px + pw - 230, by + 55, 50, 50); ui.text(ctx, px + pw - 200, by + 57, durTxt(P.tid), 40, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.Z(px + 530, by, 520, 110, () => { KG.sfx.tap(); const m = N.manglerTxt(st, P.pris.mat); KG.say(m || 'Du har det hele. Tryk på Byg.'); }, 'natur_pris');
        }
        ctx.globalAlpha = 1;
        FX.draw(ctx);
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* ---------- laden: skuret med materialerne ----------
     Materialerne fylder ikke i laden. De står på en lille hylde øverst i ladens vindue (ikon og tal),
     og et tryk på hylden viser dem store med det, de kommer fra */
  const FRA = { halm: ['item', { kind: 'korn' }], kvas: ['tree', { kind: 'aeble', fruit: true }], sten: ['plot', { w: 1.2, d: 1.2, soil: 0.8 }], trae: ['stamme', {}] };
  const lade0 = LAG.lade;
  if (lade0) LAG.lade = () => {
    const L = lade0(), alle0 = L.drawAlle, tilbage0 = L.tilbage;
    L.skur = false;
    L.tilbage = function () { if (L.skur) { L.skur = false; KG.sfx.tap(); return; } return tilbage0.apply(this, arguments); };
    L.drawAlle = function (ctx, t, px, py, pw, ph, now) {
      const st = KG.st; SIM.matSikr(st, now);
      if (L.skur) return drawSkur(ctx, t, px, py, pw, ph);
      alle0.apply(this, arguments);
      /* hylden: højre for de tre farver, venstre for siloen */
      const x = KG.W / 2 + 112, y = py + 20, w = px + pw - 530 - x, h = 128, cw = w / 2, chh = h / 2;
      ctx.save(); ctx.fillStyle = '#e9d3a8'; ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3; ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.moveTo(x + 14, y + chh); ctx.lineTo(x + w - 14, y + chh); ctx.stroke(); ctx.restore();
      KG.MAT_ORDER.forEach((k, i) => { const cx = x + (i % 2) * cw, cy = y + Math.floor(i / 2) * chh, n = st.mat[k] || 0; KG.putFit(ctx, 'item', { kind: k }, cx + 42, cy + chh / 2, 56, 52); ui.text(ctx, cx + 78, cy + chh / 2 + 2, String(n), 42, { fill: n ? COL.ink : COL.soft, weight: 700, anchor: 'left' }); });
      KG.Z(x, y, w, h, () => { L.skur = true; KG.sfx.tap(); KG.intro('skur', 'Skuret. Her ligger halm, kvas, sten og træ. De fylder ikke i laden. Du bruger dem til siloen, husene, nye marker og naturen.', 'Skuret'); }, 'skur');
    };
    function drawSkur(ctx, t, px, py, pw, ph) {
      const st = KG.st;
      KG.btn(ctx, px + 90, py + 80, 50, 'back', () => L.tilbage(), 'tilbage', { pad: 16 });
      ui.text(ctx, KG.W / 2, py + 175, 'Skuret', 56, { fill: COL.ink, weight: 700 });
      const cw = 380, ch = 520, gap = 30, x0 = (KG.W - (4 * cw + 3 * gap)) / 2, y0 = py + 230;
      KG.MAT_ORDER.forEach((k, i) => {
        const x = x0 + i * (cw + gap), M = KG.MAT[k];
        ui.card(ctx, x, y0, cw, ch, { green: st.mat[k] > 0 });
        KG.putFit(ctx, 'item', { kind: k }, x + cw / 2, y0 + 130, 200, 180);
        ui.text(ctx, x + cw / 2, y0 + 270, String(st.mat[k] || 0), 84, { fill: COL.ink, weight: 700, stroke: '#fff', sw: 10 });
        ui.text(ctx, x + cw / 2, y0 + 340, M.navn, 40, { fill: COL.soft, weight: 700 });
        /* hvor kommer det fra: et lille billede med en pil */
        const f = FRA[k]; KG.putFit(ctx, f[0], f[1], x + cw / 2 - 70, y0 + 440, 110, 100); KG.putFit(ctx, 'icon', { kind: 'next' }, x + cw / 2 + 20, y0 + 440, 50, 50); KG.putFit(ctx, 'item', { kind: k }, x + cw / 2 + 95, y0 + 440, 80, 80);
        KG.Z(x, y0, cw, ch, () => { KG.sfx.tap(); KG.say(M.siger); }, 'skur_' + k);
      });
    }
    return L;
  };
})();
