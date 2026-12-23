/* ============================================================
   KLØVERGÅRDEN · screens/common.js
   Fælles byggeklodser til skærmene: knapper med trykzone, tællere,
   tekstombrydning, figurens udseende og køen af Vidste du-kort.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui;
  KG.COL = { ink: '#5a3418', cream: '#fff6e0', gold: '#ffc93c', green: '#3f9a45', red: '#d6453a', soft: '#8a6a48' };
  KG.fmt = (n) => { try { return Math.round(n).toLocaleString('da-DK'); } catch (e) { return String(Math.round(n)); } };

  /* rund knap med ikon. o: gold, disabled, badge, mark (tegner oven på), pad */
  KG.btn = (ctx, x, y, r, icon, fn, name, o) => {
    o = o || {};
    const pad = o.pad == null ? 14 : o.pad, pressed = KG.down(x - r - pad, y - r - pad, (r + pad) * 2, (r + pad) * 2);
    ui.button(ctx, x, y, r, icon, { gold: o.gold !== false && !!o.gold, pressed, disabled: !!o.disabled });
    if (o.badge) ui.badge(ctx, x + r * 0.72, y - r * 0.72, o.badge, Math.max(22, r * 0.36));
    if (fn) KG.ZC(x, y, r + pad, () => { if (o.disabled) { KG.sfx.laast(); return; } if (!o.quiet) KG.sfx.tap(); fn(); }, name);
  };
  /* dybde 0.2: lille, grå og lidt gennemsigtig plus-knap på tomme marker, træpladser, buske og folde (Kaspers ønske 4/12).
     Alle har samme størrelse og farve. Trykzonen er stadig stor */
  KG.plusBtn = (ctx, x, y, fn, name, pad) => {
    const r = 26, pressed = KG.down(x - r - pad, y - r - pad, (r + pad) * 2, (r + pad) * 2);
    ctx.save();
    ctx.globalAlpha *= pressed ? 0.95 : 0.78;
    ctx.fillStyle = 'rgba(70,70,70,.42)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.moveTo(x, y - 11); ctx.lineTo(x, y + 11); ctx.stroke();
    ctx.restore();
    if (fn) KG.ZC(x, y, r + (pad == null ? 20 : pad), () => { KG.sfx.tap(); fn(); }, name);
  };
  /* aflang knap med tekst og evt. et billede til venstre. o: gold, disabled, size, art {name, params} */
  KG.pillBtn = (ctx, x, y, w, h, label, fn, name, o) => {
    o = o || {};
    const pressed = KG.down(x, y, w, h), size = o.size || Math.round(h * 0.42);
    ctx.save(); if (o.disabled) ctx.globalAlpha = 0.5;
    ui.pill(ctx, x, y, w, h, { gold: o.gold !== false, pressed });
    const py = pressed ? 3 : 0, tw = ui.measure(ctx, label, size, 600), iw = o.art ? h * 0.7 : 0, gap = o.art && label ? 14 : 0;
    let cx = x + (w - tw - iw - gap) / 2;
    if (o.art) { KG.putFit(ctx, o.art.name, o.art.params, cx + iw / 2, y + h / 2 + py, iw, iw); cx += iw + gap; }
    if (label) ui.text(ctx, cx, y + h / 2 + py + 2, label, size, { fill: KG.COL.ink, anchor: 'left', weight: 600 });
    ctx.restore();
    if (fn) KG.Z(x - 8, y - 8, w + 16, h + 20, () => { if (o.disabled) { KG.sfx.laast(); return; } if (!o.quiet) KG.sfx.tap(); fn(); }, name);
  };
  /* højttaleren: slår lyd og oplæsning til og fra */
  KG.soundBtn = (ctx, x, y, r) => {
    const off = !!KG.st.mute;
    KG.btn(ctx, x, y, r, 'speaker', () => KG.toggleMute(), 'lyd', { quiet: true });
    if (off) { ctx.save(); ctx.strokeStyle = '#d6453a'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.5); ctx.lineTo(x + r * 0.5, y - r * 0.5); ctx.stroke(); ctx.restore(); }
  };
  /* lille oplæsningsknap, der læser en tekst op igen */
  KG.sayBtn = (ctx, x, y, r, text, name) => { KG.btn(ctx, x, y, r, 'speaker', () => KG.say(text), name || 'laes', { quiet: true }); };

  /* del en tekst i linjer, der kan være i bredden */
  KG.wrap = (ctx, text, size, maxW, weight) => {
    const out = []; let cur = '';
    for (const w of String(text).split(' ')) {
      const tryLine = cur ? cur + ' ' + w : w;
      if (cur && ui.measure(ctx, tryLine, size, weight || 600) > maxW) { out.push(cur); cur = w; } else cur = tryLine;
    }
    if (cur) out.push(cur);
    return out;
  };
  KG.lines = (ctx, x, y, text, size, maxW, o) => {
    o = o || {}; const ls = Array.isArray(text) ? text : KG.wrap(ctx, text, size, maxW, o.weight), lh = size * (o.lh || 1.28);
    const y0 = o.top ? y + lh / 2 : y - (ls.length - 1) * lh / 2;
    ls.forEach((ln, i) => ui.text(ctx, x, y0 + i * lh, ln, size, o));
    return ls.length * lh;
  };

  /* tællerne øverst til venstre. Tallet tæller op, mens mønterne flyver */
  const shown = { moenter: null, blade: null };
  KG.counters = (ctx, dt) => {
    const st = KG.st, FX = KG.FX;
    const want = { moenter: st.moenter - FX.hold.moenter, blade: st.blade - FX.hold.blade };
    for (const k in want) { if (shown[k] == null) shown[k] = want[k]; const d = want[k] - shown[k]; shown[k] = Math.abs(d) < 1 ? want[k] : shown[k] + d * Math.min(1, (dt || 0.016) * 9); }
    const b1 = FX.bump.coin * 6, b2 = FX.bump.kloeverblad * 6;
    const x = 36 - KG.curOX;                           // altid ude ved venstre kant
    ui.counter(ctx, x, 30 - b1, 'coin', KG.fmt(shown.moenter), 250);
    ui.counter(ctx, x, 114 - b2, 'kloever', KG.fmt(shown.blade), 250);
  };
  KG.countersReset = () => { shown.moenter = shown.blade = null; };
  /* niveau og erfaring ved siden af tællerne. V3.16: samme pille på Gården og ved Søen */
  KG.niveauPille = (ctx, sig) => {
    const st = KG.st, ui = KG.ui, SIM = KG.SIM, nf = SIM.niveauInfo(st), hx = 300, hy = 30;
    ui.pill(ctx, hx, hy, 300, 70, { gold: false });
    KG.putFit(ctx, 'icon', { kind: 'star' }, hx + 40, hy + 34, 70, 70);
    ui.text(ctx, hx + 40, hy + 37, String(nf.niveau), 30, { fill: '#fff', stroke: '#9a5a06', sw: 6, weight: 700 });
    if (!(KG.UI.bjaelke && KG.UI.bjaelke(ctx, hx + 80, hy + 20, 204, 30, nf.frac))) {
      ctx.fillStyle = 'rgba(90,52,24,.3)'; ctx.beginPath(); ctx.roundRect(hx + 86, hy + 26, 190, 18, 9); ctx.fill();
      ctx.fillStyle = '#7fb6ff'; ctx.beginPath(); ctx.roundRect(hx + 86, hy + 26, Math.max(18, 190 * nf.frac), 18, 9); ctx.fill();
    }
    KG.Z(hx, hy, 300, 70, () => { KG.sfx.tap(); const nx = KG.NIVEAU[nf.niveau + 1]; KG.say('Niveau ' + nf.niveau + '. ' + (sig || '') + (nx && nx.afgroede ? ' På næste niveau får du ' + KG.CROPS[nx.afgroede].navn.toLowerCase() + '.' : '')); }, 'niveau');
  };

  /* prisen som små mærker: mønter og kløverblade. Rød, hvis der ikke er råd. Returnerer bredden */
  /* V3.01 (del C): en pris kan også have materialer (pris.mat = { sten: 2 }). Ikon og tal, rødt når man mangler.
     o.maxW gør det hele mindre, hvis det ikke kan være der. KG.priceW måler uden at tegne */
  const priceParts = (pris) => {
    const st = KG.st, parts = [];
    if (pris.moenter) parts.push(['coin', pris.moenter, st.moenter >= pris.moenter]);
    if (pris.blade) parts.push(['kloeverblad', pris.blade, st.blade >= pris.blade]);
    if (pris.mat && KG.MAT_ORDER) KG.MAT_ORDER.forEach((k) => { if (pris.mat[k]) parts.push([k, pris.mat[k], ((st.mat && st.mat[k]) || 0) >= pris.mat[k]]); });
    return parts;
  };
  const priceW = (ctx, parts, size) => parts.reduce((a, p) => a + size * 1.15 + ui.measure(ctx, KG.fmt(p[1]), size, 600), 0) + size * 0.7 * (parts.length - 1);
  KG.priceW = (ctx, pris, size) => priceW(ctx, priceParts(pris), size);
  KG.price = (ctx, x, y, pris, size, o) => {
    o = o || {}; const parts = priceParts(pris);
    if (o.maxW && parts.length > 1) { const w0 = priceW(ctx, parts, size); if (w0 > o.maxW) size = Math.max(20, size * o.maxW / w0); }
    const ws = parts.map((p) => size * 1.15 + ui.measure(ctx, KG.fmt(p[1]), size, 600)), gap = size * 0.7;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
    let cx = o.anchor === 'left' ? x : x - total / 2;
    parts.forEach((p, i) => {
      KG.putFit(ctx, 'item', { kind: p[0] }, cx + size * 0.5, y, size, size);
      ui.text(ctx, cx + size * 1.15, y + 2, KG.fmt(p[1]), size, { fill: o.plain || p[2] ? (o.fill || KG.COL.ink) : KG.COL.red, anchor: 'left', weight: 600 });
      cx += ws[i] + gap;
    });
    return total;
  };

  /* V3.16: en salgspris med "pr. stk." efter, ens på Gården og ved Søen. o.n giver også "i alt". Returnerer bredden */
  KG.prisStk = (ctx, x, y, p, size, o) => {
    o = o || {}; const ui = KG.ui, pr = { moenter: p };
    const wp = KG.priceW(ctx, pr, size), sm = Math.round(size * 0.78), t2 = 'pr. stk.' + (o.n ? '  ·  ' + KG.fmt(p * o.n) + ' i alt' : '');
    const w = wp + 12 + ui.measure(ctx, t2, sm, 600), cx = o.anchor === 'left' ? x : x - w / 2;
    KG.price(ctx, cx, y, pr, size, { anchor: 'left', plain: true });
    ui.text(ctx, cx + wp + 12, y + 2, t2, sm, { fill: KG.COL.soft, weight: 600, anchor: 'left' });
    return w;
  };

  /* ---------- figuren ---------- */
  const PARTS = () => (KG.PARTS && Array.isArray(KG.PARTS.tabs) ? KG.PARTS : KG.PH_PARTS);
  KG.parts = PARTS;
  KG.selDefault = () => Object.assign({}, PARTS().defaults || KG.PH_PARTS.defaults);
  KG.sel = () => { if (!KG.st.sel) KG.st.sel = KG.selDefault(); return KG.st.sel; };
  KG.lookOf = (sel) => {
    const P = PARTS();
    try { const l = P.look(sel); if (l && typeof l === 'object') return l; } catch (e) { KG.fallbacks['parts look'] = String(e.message || e); }
    try { return KG.PH_PARTS.look(sel); } catch (e) { return {}; }
  };
  let lookKey = '', lookVal = null;
  KG.look = () => { const key = JSON.stringify(KG.sel()); if (key !== lookKey) { lookKey = key; lookVal = KG.lookOf(KG.sel()); } return lookVal; };
  KG.farmer = (extra) => Object.assign({ look: KG.look(), nisse: KG.XMAS, wave: false, flip: false }, extra || {});
  /* kan valget bruges? (særlige outfits skal købes i butikken først) */
  KG.optionOpen = (opt) => !opt || !opt.shop || KG.SIM.has(KG.st, opt.shop);

  /* ---------- Vidste du-kort ----------
     KG.trigger(id) lægger de kort, der hører til hændelsen, i kø. Kortene popper ikke op: de ligger som små kløvere på gården (gaard.js, drawKloevere), og man trykker på dem, når man har lyst. */
  const queue = [];
  const cards = () => (Array.isArray(KG.CARDS) && KG.CARDS.length ? KG.CARDS : KG.PH_CARDS);
  KG.cards = cards;
  KG.cardOK = (c) => c && c.id && c.q && Array.isArray(c.svar) && c.svar.length >= 2 && c.rigtig >= 0 && c.rigtig < c.svar.length;
  KG.trigger = (id) => {
    const st = KG.st; st.sete[id] = 1;
    for (const c of cards()) if (c.trigger === id && KG.cardOK(c) && !(c.id in st.kort) && queue.indexOf(c.id) < 0) queue.push(c.id);
  };
  KG.requeue = () => { queue.length = 0; const st = KG.st; for (const c of cards()) if (st.sete[c.trigger] && KG.cardOK(c) && !(c.id in st.kort)) queue.push(c.id); };
  KG.cardQueue = queue;
  /* 0.2c: kort med trigger 'tid' kommer af sig selv, ét ad gangen, når køen er tom (gaard.js styrer tempoet) */
  KG.tidKort = () => {
    if (queue.length || window.KG_TIDKORT === false) return;
    const st = KG.st, c = cards().find((x) => x.trigger === 'tid' && KG.cardOK(x) && !(x.id in st.kort));
    if (c) queue.push(c.id);
  };

  /* mørkt slør bag et lag. Tryk udenfor lukker, hvis fn er sat */
  KG.dim = (ctx, a, fn) => { const x0 = -KG.curOX; ctx.fillStyle = 'rgba(30,45,20,' + (a == null ? 0.5 : a) + ')'; ctx.fillRect(x0, 0, KG.LW, KG.H); KG.Z(x0, 0, KG.LW, KG.H, fn || (() => {}), 'udenfor'); };
  /* et lag glider ind: 0 til 1 */
  KG.slideIn = (layer, t) => KG.ease(Math.min(1, (t - layer.t0) / 0.18));
})();
