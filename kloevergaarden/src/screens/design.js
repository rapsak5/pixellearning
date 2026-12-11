/* ============================================================
   KLØVERGÅRDEN · screens/design.js
   Design din landmand (startskærm C). Generisk ud fra KG.PARTS:
   faner med ikoner, valgkort, farveprikker, terning og navn til figur
   og gård. Navnene har forslag klar, så børn, der ikke kan skrive,
   bare kan trykke videre. Et lille skærmtastatur til dem, der kan.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, R = KG.RENDER, COL = KG.COL;
  const D = { tab: 0, page: 0, from: 'start', first: false, wave: 0, spin: 0 };
  const LABEL = { hud: 'Hud', haar: 'Hår', hat: 'Hat', troeje: 'Trøje', overalls: 'Overalls', stoevler: 'Støvler', outfit: 'Særligt tøj', figur: 'Person', toej: 'Tøj' };
  const NAMES = { navn: ['Alma', 'Karl', 'Ida', 'Noah', 'Freja', 'Malik'], gaard: ['Kløvergården', 'Solgården', 'Bakkegården', 'Engly', 'Bigården'] };
  const MAX = { navn: 10, gaard: 14 };
  const tabs = () => KG.parts().tabs.filter((tb) => tb && tb.id && Array.isArray(tb.options));
  const safe = (fn, fb) => { try { const r = fn(); if (r && r.name) return r; } catch (e) { KG.fallbacks['parts ' + fb] = String(e.message || e); } return null; };
  const tabIcon = (tb) => safe(() => KG.parts().tabIcon(tb.id), 'tabIcon') || { name: 'icon', params: { kind: tb.icon || tb.id } };
  const preview = (tb, o) => safe(() => KG.parts().optionPreview(tb.id, o.id, KG.sel()), 'optionPreview') || { name: 'farmer', params: { look: KG.lookOf(Object.assign({}, KG.sel(), { [tb.id]: o.id })) } };
  function pick(tb, o) {
    const sel = KG.sel();
    if (!KG.optionOpen(o)) { KG.sfx.laast(); KG.say('Det tøj kan du købe i butikken.'); return; }
    const def = KG.selDefault();
    if (sel[tb.id] === o.id && (def[tb.id] == null)) sel[tb.id] = null; else sel[tb.id] = o.id;      // særligt tøj kan tages af igen
    D.wave = 1.2; KG.sfx.tap(); KG.save();
  }
  function dice() {
    const sel = KG.sel(), def = KG.selDefault();
    tabs().forEach((tb) => {
      const open = tb.options.filter(KG.optionOpen);
      if (def[tb.id] == null) { sel[tb.id] = null; return; }
      if (open.length) sel[tb.id] = open[Math.floor(Math.random() * open.length)].id;
      if (Array.isArray(tb.colors) && tb.colors.length) sel[tb.id + 'farve'] = tb.colors[Math.floor(Math.random() * tb.colors.length)].id;
    });
    D.wave = 1.4; D.spin = 1; KG.sfx.blad(); KG.save();
  }
  function done() {
    const st = KG.st;
    if (!st.navn) st.navn = NAMES.navn[0]; if (!st.gaard) st.gaard = NAMES.gaard[0];
    st.figur = true; KG.save();
    if (D.first || st.tut < KG.STATE.TUT_DONE) KG.go('gaard', { area: 'marken' });
    else KG.go(D.from === 'gaard' ? 'gaard' : D.from === 'kort' ? 'kort' : 'start');
  }

  /* ---------- skærmtastatur ---------- */
  const ROWS = ['QWERTYUIOPÅ', 'ASDFGHJKLÆØ', 'ZXCVBNM'];
  const nice = (s) => s.replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
  function keyboard(field) {
    const st = KG.st;
    const L = {
      name: 'tastatur', field, fresh: true,
      enter() { KG.say(field === 'navn' ? 'Hvad skal din landmand hedde? Tryk på et navn, eller skriv selv.' : 'Hvad skal gården hedde? Tryk på et navn, eller skriv selv.'); },
      type(ch) { let v = L.fresh ? '' : st[field]; L.fresh = false; if (v.length >= MAX[field]) { KG.sfx.laast(); return; } if (ch === ' ' && (!v || v.endsWith(' '))) return; v = nice((v + ch.toLowerCase())); st[field] = v; KG.sfx.tap(); },
      del() { L.fresh = false; st[field] = st[field].slice(0, -1); KG.sfx.tap(); },
      ok() { st[field] = st[field].trim(); if (!st[field]) st[field] = NAMES[field][0]; KG.save(); KG.close(L); KG.say(st[field]); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), px = 60, pw = 1800, ph = 700, py = 350 + (1 - s) * 80;
        KG.dim(ctx, 0.35 * s, () => L.ok()); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        /* feltet */
        ui.pill(ctx, px + 50, py + 40, 640, 100, { gold: false });
        ui.text(ctx, px + 90, py + 92, field === 'navn' ? 'Navn:' : 'Gård:', 40, { fill: COL.soft, anchor: 'left', weight: 500 });
        const v = st[field], vx = px + 220;
        ui.text(ctx, vx, py + 92, v, 50, { fill: COL.ink, anchor: 'left', weight: 700 });
        if (Math.sin(t * 6) > 0) { const w = ui.measure(ctx, v, 50, 700); ctx.fillStyle = COL.ink; ctx.fillRect(vx + w + 6, py + 62, 5, 58); }
        /* forslag */
        const sug = NAMES[field].filter((n) => n !== v).slice(0, 3); let sx = px + 730;
        sug.forEach((n, i) => { const w = ui.measure(ctx, n, 40, 600) + 80; KG.pillBtn(ctx, sx, py + 46, w, 88, n, () => { st[field] = n; L.fresh = true; KG.say(n); }, 'forslag' + i, { gold: false, size: 40 }); sx += w + 22; });
        /* taster */
        const kw = 140, kh = 112, gap = 12, x0 = (KG.W - (11 * kw + 10 * gap)) / 2, y0 = py + 190;
        const key = (x, y, w, label, fn, name, icon, gold) => {
          const down = KG.down(x, y, w, kh);
          ui.pill(ctx, x, y, w, kh, { gold: !!gold, pressed: down });
          if (icon) KG.putFit(ctx, 'icon', { kind: icon }, x + w / 2, y + kh / 2 + (down ? 3 : 0), 70, 70); else ui.text(ctx, x + w / 2, y + kh / 2 + 2 + (down ? 3 : 0), label, 54, { fill: COL.ink, weight: 600 });
          KG.Z(x - gap / 2, y - gap / 2, w + gap, kh + gap, fn, name);
        };
        ROWS.forEach((row, r) => { [...row].forEach((ch, i) => key(x0 + i * (kw + gap), y0 + r * (kh + gap), kw, ch, () => L.type(ch), 'tast_' + ch)); });
        const y3 = y0 + 2 * (kh + gap);
        key(x0 + 7 * (kw + gap), y3, kw, '', () => L.type(' '), 'tast_mellemrum');
        ctx.fillStyle = COL.ink; ctx.fillRect(x0 + 7 * (kw + gap) + 36, y3 + kh / 2 + 12, kw - 72, 7);
        key(x0 + 8 * (kw + gap), y3, kw, '', () => L.del(), 'tast_slet', 'back');
        key(x0 + 9 * (kw + gap), y3, kw * 2 + gap, '', () => { KG.sfx.tap(); L.ok(); }, 'tast_ok', 'check', true);
        ctx.globalAlpha = 1;
      },
      key(k, e) {
        if (k === 'Enter' || k === 'Escape') L.ok();
        else if (k === 'Backspace') L.del();
        else if (k.length === 1 && /[a-zA-ZæøåÆØÅ ]/.test(k)) L.type(k.toUpperCase());
        else return false;
      }
    };
    return L;
  }

  KG.screen('design', {
    enter(arg) {
      arg = arg || {}; const st = KG.st;
      D.from = arg.from || 'start'; D.first = !!arg.first || !st.figur; D.page = 0; D.wave = 1.5;
      const ts = tabs(); D.tab = Math.max(0, ts.findIndex((tb) => tb.id === arg.tab)); if (!arg.tab) D.tab = 0;
      KG.sel();
      if (!st.navn) st.navn = NAMES.navn[0]; if (!st.gaard) st.gaard = NAMES.gaard[0];       // forslag klar
      KG.say(D.first ? 'Design din landmand. Tryk på terningen, eller vælg selv. Tryk på den gule knap, når du er klar.' : 'Design din landmand.');
    },
    update(dt) { if (D.wave > 0) D.wave -= dt; if (D.spin > 0) D.spin = Math.max(0, D.spin - dt * 2.5); },
    draw(ctx, t) {
      const st = KG.st, sel = KG.sel(), ts = tabs(); D.tab = KG.clamp(D.tab, 0, ts.length - 1); const tb = ts[D.tab];
      const hasBg = R.bg(ctx, 'lade');
      /* grafikkens lade har sit eget podie. ART.ladeSpot fortæller, hvor fødderne står */
      const spot = hasBg && KG.ART && Array.isArray(KG.ART.ladeSpot) ? KG.ART.ladeSpot : [330, 900];
      ui.text(ctx, 960, 78, 'Design din landmand', 80, { fill: '#ffd34d', stroke: '#6b3a12', sw: 16, weight: 700 });
      if (!D.first) KG.btn(ctx, KG.EL + 92, 84, 56, D.from === 'start' ? 'home' : 'back', done, 'tilbage');
      KG.soundBtn(ctx, KG.ER - 88, 84, 56);
      /* figuren på sit podie */
      if (!hasBg) { ctx.save(); ctx.fillStyle = '#b98a4a'; ctx.beginPath(); ctx.ellipse(330, 905, 250, 56, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e3bd7c'; ctx.beginPath(); ctx.ellipse(330, 890, 250, 56, 0, 0, 7); ctx.fill(); ctx.restore(); }
      KG.putH(ctx, 'farmer', KG.farmer({ wave: D.wave > 0, nisse: false }), spot[0], spot[1] - Math.abs(Math.sin(D.wave * 6)) * (D.wave > 0 ? 14 : 0), 690);
      ctx.save(); ctx.translate(96, 520); ctx.rotate(D.spin * 6.283); ctx.translate(-96, -520); KG.btn(ctx, 96, 520, 64, 'dice', dice, 'terning', { quiet: true }); ctx.restore();

      /* panelet med faner, valg og farver */
      const px = 640, py = 150, pw = 1230, ph = 650;
      ui.panel(ctx, px, py, pw, ph, {});
      const step = Math.min(88, (ph - 60) / ts.length);
      ts.forEach((x, i) => {
        const cy = py + 30 + step / 2 + i * step, on = i === D.tab, ic = tabIcon(x), r = Math.min(40, step / 2 - 4);
        ui.button(ctx, px + 76, cy, r, null, { gold: on, pressed: false });
        KG.putFit(ctx, ic.name, ic.params || {}, px + 76, cy, r * 1.3, r * 1.3);
        KG.ZC(px + 76, cy, step / 2, () => { D.tab = i; D.page = 0; KG.sfx.tap(); KG.say(x.navn || LABEL[x.id] || ''); }, 'fane_' + x.id);
      });
      const hasCol = Array.isArray(tb.colors) && tb.colors.length > 0;
      const gx0 = px + 160, gw = hasCol ? 800 : 1020, cols = hasCol ? 3 : 4, gap = 20, cw = (gw - (cols - 1) * gap) / cols, ch = 252;
      ui.text(ctx, gx0 + gw / 2, py + 58, tb.navn || LABEL[tb.id] || '', 48, { fill: COL.ink, weight: 700 });
      const per = cols * 2, pages = Math.max(1, Math.ceil(tb.options.length / per)); D.page = KG.clamp(D.page, 0, pages - 1);
      tb.options.slice(D.page * per, D.page * per + per).forEach((o, i) => {
        const x = gx0 + (i % cols) * (cw + gap), y = py + 100 + Math.floor(i / cols) * (ch + gap), on = sel[tb.id] === o.id, open = KG.optionOpen(o);
        ui.card(ctx, x, y, cw, ch, { selected: on, green: on });
        const pv = preview(tb, o);
        ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6, y + 6, cw - 12, ch - 12, 22); ctx.clip();
        KG.putFit(ctx, pv.name, pv.params || {}, x + cw / 2, y + ch / 2, cw - 30, ch - 26, { alpha: open ? 1 : 0.45 });
        ctx.restore();
        if (!open) { ui.lock(ctx, x + cw / 2, y + ch / 2, 46); const it = KG.ITEM[o.shop]; if (it) { ui.pill(ctx, x + 20, y + ch - 70, cw - 40, 54, { gold: false }); KG.price(ctx, x + cw / 2, y + ch - 42, it.pris, 30); } }
        KG.Z(x, y, cw, ch, () => pick(tb, o), 'valg_' + o.id);
      });
      if (pages > 1) {
        if (D.page > 0) KG.btn(ctx, gx0 + 40, py + ph - 20, 40, 'back', () => { D.page--; }, 'valg_tilbage');
        if (D.page < pages - 1) KG.btn(ctx, gx0 + gw - 40, py + ph - 20, 40, 'next', () => { D.page++; }, 'valg_frem');
      }
      if (hasCol) {
        ui.text(ctx, px + pw - 130, py + 58, 'Farve', 40, { fill: COL.soft, weight: 600 });
        const rows = Math.ceil(tb.colors.length / 2), sy = Math.min(120, (ph - 150) / rows), r = Math.min(40, sy / 2 - 10);
        tb.colors.forEach((c, i) => {
          const x = px + pw - 180 + (i % 2) * 104, y = py + 110 + sy / 2 + Math.floor(i / 2) * sy;
          const patch = c.patch || {}, first = patch[Object.keys(patch)[0]], color = Array.isArray(first) ? first[0] : first || '#888';
          ui.swatch(ctx, x, y, r, color, { selected: sel[tb.id + 'farve'] === c.id });
          KG.ZC(x, y, Math.min(52, sy / 2), () => { sel[tb.id + 'farve'] = c.id; D.wave = 1; KG.sfx.tap(); KG.save(); }, 'farve_' + c.id);
        });
      }
      /* navne */
      const field = (x, w, label, key, name) => {
        ui.pill(ctx, x, 826, w, 96, { gold: false, pressed: KG.down(x, 826, w, 96) });
        ui.text(ctx, x + 40, 876, label, 38, { fill: COL.soft, anchor: 'left', weight: 500 });
        ui.text(ctx, x + 40 + ui.measure(ctx, label, 38, 500) + 18, 876, st[key], 46, { fill: COL.ink, anchor: 'left', weight: 700 });
        KG.Z(x, 820, w, 108, () => { KG.sfx.tap(); KG.open(keyboard(key)); }, name);
      };
      field(640, 560, 'Navn:', 'navn', 'felt_navn'); field(1230, 640, 'Gård:', 'gaard', 'felt_gaard');
      KG.btn(ctx, 1255, 1000, 70 * (1 + Math.sin(t * 3) * 0.03), 'play', done, 'klar', { gold: true });
      if (D.first && !KG.top() && Math.floor(t / 5) % 2 === 1) ui.hand(ctx, 1275, 1030, 0.9, t);
    },
    key(k) { if (k === 'Enter') done(); else if (k === 'd') dice(); else if (k === 'ArrowDown') { D.tab = (D.tab + 1) % tabs().length; D.page = 0; } else if (k === 'ArrowUp') { D.tab = (D.tab + tabs().length - 1) % tabs().length; D.page = 0; } else return false; }
  });
})();
