/* ============================================================
   KLØVERGÅRDEN · engine/render.js
   Tegner kortet: baggrund, ting sorteret bagfra og frem, og de små
   bevægelser (bier, sommerfugle, sne, mønter der flyver op til tælleren,
   tal der svæver). Tegner kun. Reglerne ligger i sim/.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ISO = KG.ISO;
  const R = KG.RENDER = {};

  /* ---------- baggrund ----------
     Grafikkens billede, hvis det findes. Ellers en malet nødbaggrund, som laves én gang. */
  const fallbackBg = {};
  function paint(name) {
    const c = document.createElement('canvas'); c.width = 960; c.height = 540;
    const x = c.getContext('2d'), rnd = KG.rng(name.length * 977 + 5);
    if (name === 'lade') {
      x.fillStyle = '#b8402f'; x.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#b03a2a' : '#c04a37'; x.fillRect(i * 60, 0, 58, 300); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(i * 60 + 58, 0, 2, 300); }
      x.fillStyle = '#f3e9d2'; x.fillRect(0, 40, 960, 9);
      const g = x.createLinearGradient(0, 280, 0, 540); g.addColorStop(0, '#d9b25a'); g.addColorStop(1, '#eccb78'); x.fillStyle = g; x.fillRect(0, 280, 960, 260);
      x.strokeStyle = 'rgba(255,240,190,.7)'; x.lineWidth = 1.5;
      for (let i = 0; i < 160; i++) { const px = rnd() * 960, py = 290 + rnd() * 250, a = rnd() * 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 3); x.stroke(); }
      return c;
    }
    const snow = name === 'jord_sne';
    const g = x.createLinearGradient(0, 0, 0, 540);
    if (snow) { g.addColorStop(0, '#e9f3fb'); g.addColorStop(1, '#f8fcff'); } else { g.addColorStop(0, '#5fb548'); g.addColorStop(1, '#79c956'); }
    x.fillStyle = g; x.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 26; i++) { x.fillStyle = snow ? 'rgba(200,222,240,.35)' : 'rgba(110,200,90,.28)'; x.beginPath(); x.ellipse(rnd() * 960, rnd() * 540, 60 + rnd() * 90, 22 + rnd() * 30, 0, 0, 7); x.fill(); }
    if (!snow) {
      x.strokeStyle = 'rgba(40,120,45,.5)'; x.lineWidth = 1.4; x.lineCap = 'round';
      for (let i = 0; i < 230; i++) { const px = rnd() * 960, py = rnd() * 540; x.beginPath(); x.moveTo(px - 3, py); x.lineTo(px - 2, py - 5); x.moveTo(px, py); x.lineTo(px, py - 7); x.moveTo(px + 3, py); x.lineTo(px + 2, py - 5); x.stroke(); }
      for (let i = 0; i < 60; i++) { x.fillStyle = ['#fff', '#ffe27a', '#f6a8cf'][i % 3]; x.beginPath(); x.arc(rnd() * 960, rnd() * 540, 1.6, 0, 7); x.fill(); }
    }
    return c;
  }
  /* billedet i 1920x1080 i midten og spejlet ud i siderne, så bredformat ikke får sorte kanter.
     x0 er, hvor billedet starter (0 på centrerede skærme). Siderne dækker hele den logiske bredde */
  function mirrored(ctx, im, x0) {
    const W = KG.W, H = KG.H, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, sx = iw / W;
    /* 5/12: et bredt billede (som startbilledet i 2546x1080) dækker hele bredden uden spejling */
    if (iw / ih > W / H + 0.05 && H * iw / ih >= KG.LW - 1) { const dw = H * iw / ih; ctx.drawImage(im, x0 + W / 2 - dw / 2 - KG.curOX, 0, dw, H); return; }
    ctx.drawImage(im, x0, 0, W, H);
    const left = x0 + KG.curOX, right = KG.LW - (left + W);
    if (left > 0) { const w = Math.min(left, W); ctx.save(); ctx.translate(x0, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w * sx, ih, 0, 0, w, H); ctx.restore(); if (left > W) { ctx.fillStyle = '#3f9a45'; ctx.fillRect(x0 - left, 0, left - W, H); } }
    if (right > 0) { const w = Math.min(right, W); ctx.save(); ctx.translate(x0 + 2 * W, 0); ctx.scale(-1, 1); ctx.drawImage(im, (W - w) * sx, 0, w * sx, ih, W - w, 0, w, H); ctx.restore(); }
  }
  /* baggrunden sættes sammen én gang pr. bredde og skærmopløsning og tegnes derefter med ét kald */
  const comp = {};
  function composite(src, key) {
    const k = KG.k, LW = KG.LW, H = KG.H, id = key + '|' + LW + '|' + k.toFixed(3);
    let e = comp[key];
    if (e && e.id === id && e.src === src) return e.c;
    const c = document.createElement('canvas'); c.width = Math.round(LW * k); c.height = Math.round(H * k);
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high';
    const save = KG.curOX; KG.curOX = 0; try { mirrored(g, src, (LW - KG.W) / 2); } finally { KG.curOX = save; }
    comp[key] = { id, src, c };
    return c;
  }
  R.bg = (ctx, name, x0) => {
    const im = KG.bg(name);
    const key = name === 'lade' || name === 'jord_sne' ? name : 'jord';
    const src = im || fallbackBg[key] || (fallbackBg[key] = paint(key));
    /* x0 bruges ikke længere: billedet står altid midt på hele bredden */
    ctx.drawImage(composite(src, im ? name : 'ph_' + key), -KG.curOX, 0, KG.LW, KG.H);
    return !!im;
  };
  /* ---------- V3.01: baggrund, der dækker skærmen uden at blive strakt (cover) ----------
     R.bgLoad(name) henter et baggrundsbillede og giver { img, state } ('load', 'ok' eller 'none').
     Kender grafikken navnet (KG.ART.bg), bruges KG.bg. Ellers prøves assets/bg/<navn>.jpg, og mangler
     filen, er svaret bare 'none' (et billede, der kommer senere, fx start_v3, må gerne mangle).
     R.cover(ctx, name, {fx}) tegner billedet i hele bredden: højden er 1080, forholdet bevares, og
     siderne beskæres omkring fokuspunktet fx (0 til 1 af billedets bredde, 0,5 er midten). Er skærmen
     bredere end billedet, spejles det ud i siderne og tones svagt, så der aldrig er sorte striber.
     Giver falsk, hvis billedet ikke er klar. Ændrer ikke R.bg, som de andre skærme bruger. */
  const optBg = {};
  R.bgLoad = (name) => {
    const A = KG.ART;
    let url = null; try { url = A && typeof A.bg === 'function' ? A.bg(name) : null; } catch (e) { url = null; }
    if (url) { const img = KG.bg(name); return { img, state: KG.bgState(name) }; }
    let e = optBg[name];
    if (!e) {
      e = optBg[name] = { img: null, state: 'none' };
      if (A && A !== KG.PH_ART && typeof document !== 'undefined') {
        e.state = 'load';
        const im = new Image(); im.onload = () => { e.img = im; e.state = 'ok'; }; im.onerror = () => { e.state = 'none'; };
        im.src = (A.bgBase || 'assets/bg/') + name + '.jpg';
      }
    }
    return e;
  };
  /* et færdigt billede (eller lærred) under et navn, fx fra en test, der prøver et nyt baggrundsbillede */
  R.bgPut = (name, img) => { optBg[name] = { img, state: img ? 'ok' : 'none' }; };
  function coverPaint(g, im, LW, H, fx) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = H / ih, dw = iw * s;
    const x0 = dw >= LW ? KG.clamp(LW / 2 - fx * dw, LW - dw, 0) : (LW - dw) / 2;
    g.drawImage(im, x0, 0, dw, H);
    if (dw >= LW - 0.5) return;
    const left = x0, right = LW - x0 - dw;
    const side = (w, flipAt, srcX, dx) => { g.save(); g.translate(flipAt, 0); g.scale(-1, 1); g.drawImage(im, srcX, 0, w / s, ih, dx, 0, w, H); g.restore(); };
    if (left > 0) side(Math.min(left, dw), x0, 0, 0);
    if (right > 0) { const w = Math.min(right, dw); side(w, x0 + dw, iw - w / s, -w); }
    /* spejlingen tones mod en let dis ude ved kanten, så den ikke ligner en kopi */
    const tone = (a, b) => { const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, 'rgba(250,244,230,0)'); gr.addColorStop(1, 'rgba(250,244,230,.22)'); g.fillStyle = gr; g.fillRect(Math.min(a, b), 0, Math.abs(b - a), H); };
    if (left > 0) tone(left, 0);
    if (right > 0) tone(LW - right, LW);
    if (left > dw) { g.fillStyle = '#9fc27a'; g.fillRect(0, 0, left - dw, H); }
    if (right > dw) { g.fillStyle = '#9fc27a'; g.fillRect(LW - right + dw, 0, right - dw, H); }
  }
  const coverC = {};
  R.cover = (ctx, name, o) => {
    const b = R.bgLoad(name); if (!b.img) return false;
    const fx = o && o.fx != null ? o.fx : 0.5, k = KG.k, LW = KG.LW, H = KG.H, id = LW + '|' + k.toFixed(3) + '|' + fx;
    let e = coverC[name];
    if (!e || e.id !== id || e.src !== b.img) {
      const c = document.createElement('canvas'); c.width = Math.round(LW * k); c.height = Math.round(H * k);
      const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high';
      coverPaint(g, b.img, LW, H, fx);
      e = coverC[name] = { id, src: b.img, c };
    }
    ctx.drawImage(e.c, -KG.curOX, 0, LW, H);
    return true;
  };
  /* hvor billedets venstre kant og bredde lander på skærmen (hele bredden), til test og layout */
  R.coverBox = (name, fx) => {
    const b = R.bgLoad(name); if (!b.img) return null;
    const im = b.img, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, dw = iw * KG.H / ih, LW = KG.LW;
    fx = fx == null ? 0.5 : fx;
    return { x: dw >= LW ? KG.clamp(LW / 2 - fx * dw, LW - dw, 0) : (LW - dw) / 2, w: dw, h: KG.H, iw, ih };
  };

  /* jorden på brede skærme: billedet i midten af hele bredden */
  R.ground = (ctx) => R.bg(ctx, KG.SNE ? 'jord_sne' : 'jord');
  /* jorden med gårdens kamera: c = {z, cx, cy} (midten af det, man ser, i hele skærmens koordinater ved zoom 1) */
  /* én flise græs med kameraet c, men kun den del, der kan ses (v0.10: et forstørret billede, der mest ligger
     uden for skærmen, var langsomt at tegne i softwaretegning) */
  R.groundTile = (ctx, c) => {
    const name = KG.SNE ? 'jord_sne' : 'jord', im = KG.bg(name), key = name === 'jord_sne' ? name : 'jord';
    const src = composite(im || fallbackBg[key] || (fallbackBg[key] = paint(key)), im ? name : 'ph_' + key);
    const X0 = KG.LW / 2 - c.cx * c.z, Y0 = KG.H / 2 - c.cy * c.z, W = KG.LW * c.z, H = KG.H * c.z;
    const x0 = Math.max(0, X0), y0 = Math.max(0, Y0), x1 = Math.min(KG.LW, X0 + W), y1 = Math.min(KG.H, Y0 + H);
    if (x1 <= x0 || y1 <= y0) return;
    const sx = src.width / W, sy = src.height / H;
    ctx.drawImage(src, (x0 - X0) * sx, (y0 - Y0) * sy, (x1 - x0) * sx, (y1 - y0) * sy, x0, y0, x1 - x0, y1 - y0);
  };
  R.groundCam = (ctx, c) => { ctx.save(); ctx.translate(KG.LW / 2 - c.cx * c.z, KG.H / 2 - c.cy * c.z); ctx.scale(c.z, c.z); R.ground(ctx); ctx.restore(); };

  /* ---------- ting på kortet ----------
     item: {n, p, gx, gy, z, bias, alpha, flip, rot, sx, sy, flat}
     flat = ligger på jorden (marker) og tegnes før alt, der står op. */
  R.scene = (ctx, items) => {
    const K = ISO.K;
    for (const it of items) it._d = (it.flat ? -1000 : 0) + ISO.depth(it.gx, it.gy) + (it.bias || 0);
    items.sort((a, b) => a._d - b._d);
    /* v0.10: ting langt uden for skærmen tegnes ikke (områderne er større end skærmen) */
    const mx = 90 * K, top = -20 * K, bot = KG.H + 200 * K;
    for (const it of items) {
      if (it.n === '__crops') { const c = ISO.iso(it.gx, it.gy); if (c[0] > -mx * 1.5 && c[0] < KG.LW + mx * 1.5 && c[1] > top - 60 * K && c[1] < bot) drawCrops(ctx, it); continue; }
      const p = ISO.iso(it.gx, it.gy, it.z || 0);
      if (!it.flat && (p[0] < -mx || p[0] > KG.LW + mx || p[1] < top || p[1] > bot)) continue;
      if (it.flat && (p[0] < -mx * 3 || p[0] > KG.LW + mx * 3 || p[1] < -mx * 2 || p[1] > KG.H + mx)) continue;
      const opt = (it.alpha != null || it.flip || it.rot || it.sx != null || it.sy != null) ? it : null;
      /* v0.29: et filter (fx gamle, slidte træer) */
      if (it.filter) { ctx.save(); ctx.filter = it.filter; KG.put(ctx, it.n, it.p, p[0], p[1], K * (it.k || 1), opt); ctx.restore(); }
      else KG.put(ctx, it.n, it.p, p[0], p[1], K * (it.k || 1), opt);
    }
  };
  /* en mark med afgrøder i celler på cirka 0.6 x 0.6 flise (def.cell). Afgrøderne på en mark
     tegnes samlet som ét billede, så seksten marker ikke koster flere hundrede tegninger pr. billede */
  const cellsOf = (def, celle) => {
    const cell = celle || def.cell || 0.6, nx = Math.max(1, Math.round(def.w / cell)), ny = Math.max(1, Math.round(def.d / cell)), cw = def.w / nx, cd = def.d / ny, out = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push({ i, j, gx: (i + 0.5) * cw, gy: (j + 0.5) * cd });
    return out;
  };
  /* x (dybde v0): { sort, traet } så den malede grafik kan vise sorten og syg hvede. En sået mark viser mark_saaet */
  R.plotItems = (out, def, soil, crop, stage, sick, t, seed, x) => {
    const pp = { w: def.w, d: def.d, soil: Math.round(soil * 20) / 20 };
    if (crop && stage === 0 && crop !== 'blomst') pp.saaet = 1;
    /* V3.02 (Kaspers ønske 14/12): aflange flader (blomsterstriberne) lægges som flere kvadratiske markflader fra Gemini,
       så ingen jord tegnes i kode */
    const lang = Math.max(def.w, def.d), kort = Math.min(def.w, def.d);
    if (lang > kort * 1.15 && KG.DYBDE && !KG.DYBDE.off && KG.DYBDE.har('mark_tom')) {
      const n = Math.max(1, Math.round(lang / kort)), L = lang / n, ad = def.w >= def.d;
      for (let i = 0; i < n; i++) out.push({ n: 'plot', p: Object.assign({}, pp, { w: ad ? L : def.w, d: ad ? def.d : L }), gx: def.gx + (ad ? i * L : 0), gy: def.gy + (ad ? 0 : i * L), flat: true, bias: (def.gy + (ad ? 0 : i * L)) * 0.01 });
    } else out.push({ n: 'plot', p: pp, gx: def.gx, gy: def.gy, flat: true, bias: def.gy * 0.01 });
    if (!crop) return;
    out.push({ n: '__crops', def, crop, stage, sick: !!sick, seed, sort: (x && x.sort) || null, traet: !!(x && x.traet), gx: def.gx + def.w * 0.5, gy: def.gy + def.d * 0.5, bias: 0 });
  };
  const cropP = (it, s) => { const p = { crop: it.crop, stage: it.stage, sick: it.sick, seed: s }; if (it.sort) p.sort = it.sort; if (it.traet) p.traet = true; return p; };
  const cropCache = new Map();
  function drawCrops(ctx, it) {
    /* V3.01 del A: store planter (artiskok, græskar) har større celler, så der står færre på marken */
    const celle = KG.CROPS && KG.CROPS[it.crop] && KG.CROPS[it.crop].celle;
    const def = it.def, K0 = ISO.K, K = KG.quant(K0), f = K0 / K, k = KG.k, cells = cellsOf(def, celle);
    const key = [it.crop, it.sort || '', it.traet ? 1 : 0, it.stage, it.sick ? 1 : 0, it.seed % 4, def.w, def.d, celle || def.cell || 0.6, K.toFixed(3), k.toFixed(3)].join('|');
    const o = ISO.iso(def.gx, def.gy);
    let c = cropCache.get(key);
    if (!c) {
      const parts = []; let ok = true, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const q of cells) {
        const s = (q.i * 7 + q.j * 13 + it.seed * 5) % 4, im = KG.img('crop', cropP(it, s), K);
        const d = ISO.iso(def.gx + q.gx, def.gy + q.gy); const dx = (d[0] - o[0]) / f, dy = (d[1] - o[1]) / f;
        if (!im) { ok = false; KG.put(ctx, 'crop', cropP(it, s), d[0], d[1], K0); continue; }
        parts.push([im, dx - im.lax, dy - im.lay]);
        x0 = Math.min(x0, dx - im.lax); y0 = Math.min(y0, dy - im.lay); x1 = Math.max(x1, dx - im.lax + im.lw); y1 = Math.max(y1, dy - im.lay + im.lh);
      }
      if (!ok) { if (parts.length) for (const p of parts) ctx.drawImage(p[0], o[0] + p[1] * f, o[1] + p[2] * f, p[0].lw * f, p[0].lh * f); return; }
      c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil((x1 - x0) * k)); c.height = Math.max(1, Math.ceil((y1 - y0) * k));
      const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
      for (const p of parts) g.drawImage(p[0], p[1], p[2], p[0].lw, p[0].lh);
      c.bx = x0; c.by = y0; c.bw = x1 - x0; c.bh = y1 - y0;
      if (cropCache.size > 240) cropCache.delete(cropCache.keys().next().value);
      cropCache.set(key, c);
    }
    ctx.drawImage(c, o[0] + c.bx * f, o[1] + c.by * f, c.bw * f, c.bh * f);
  }
  /* bier og sommerfugle, der flyver i små sløjfer om et punkt på kortet */
  R.flyers = (out, kind, n, gx, gy, rad, t, seed) => {
    for (let i = 0; i < n; i++) {
      const ph = i * 2.4 + seed, sp = 0.5 + (i % 3) * 0.14;
      const a = t * sp + ph, x = gx + Math.cos(a) * rad * (0.6 + 0.4 * Math.sin(a * 0.7 + ph)), y = gy + Math.sin(a * 1.3) * rad * 0.6;
      /* v0.10: bier og sommerfugle er mindre, så de ikke fylder skærmen, når man er tæt på */
      out.push({ n: kind, p: { flip: Math.sin(a) > 0 }, gx: x, gy: y, z: 34 + Math.sin(t * 3 + ph) * 7 + (kind === 'butterfly' ? Math.sin(t * 9 + ph) * 3 : 0), bias: 0.6, k: kind === 'bee' ? 0.55 : 0.75 });
    }
  };

  /* ---------- sne i juleudgaven ---------- */
  R.snow = (ctx, t) => {
    if (!KG.SNE) return;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.translate(-KG.curOX, 0);
    const LW = KG.LW, n = Math.round(70 * LW / KG.W);
    for (let i = 0; i < n; i++) {
      const sp = 40 + (i % 7) * 14, x = (i * 173.3 + Math.sin(t * 0.6 + i) * 40) % LW, y = (i * 97.1 + t * sp) % (KG.H + 40) - 20;
      ctx.beginPath(); ctx.arc((x + LW) % LW, y, 3 + (i % 3) * 1.6, 0, 7); ctx.fill();
    }
    ctx.restore();
  };

  /* ---------- effekter: ting der flyver op til tælleren, tal der svæver ---------- */
  const fx = [];
  const FX = KG.FX = {
    hold: { moenter: 0, blade: 0 },                       // det, der stadig er på vej til tælleren
    target: { coin: [84, 66], kloeverblad: [84, 150] },
    bump: { coin: 0, kloeverblad: 0 },
    /* n ting flyver fra (x, y) til tælleren. amount lægges på tælleren, efterhånden som de lander */
    /* koordinater gives i det, der tegnes lige nu, og gemmes i hele skærmens koordinater */
    fly(kind, x, y, n, amount, to) {
      x += KG.curOX; if (to) to = [to[0] + KG.curOX, to[1]];
      const key = kind === 'coin' ? 'moenter' : kind === 'kloeverblad' ? 'blade' : null;
      n = KG.clamp(n, 1, 12); if (key) FX.hold[key] += amount || 0;
      const tgt = to || FX.target[kind] || FX.target.coin;
      for (let i = 0; i < n; i++) {
        const part = key ? (i === n - 1 ? (amount || 0) - Math.floor((amount || 0) / n) * (n - 1) : Math.floor((amount || 0) / n)) : 0;
        fx.push({ type: 'fly', kind, x0: x + (Math.random() - 0.5) * 60, y0: y + (Math.random() - 0.5) * 40, x1: tgt[0], y1: tgt[1], t: -i * 0.07, dur: 0.75 + Math.random() * 0.2, key, part, lift: 140 + Math.random() * 120 });
      }
    },
    text(x, y, s, o) { x += KG.curOX; fx.push({ type: 'text', x, y, s, t: 0, dur: (o && o.dur) || 1.5, fill: (o && o.fill) || '#fff', size: (o && o.size) || 52, icon: o && o.icon }); },
    pop(x, y, color) { x += KG.curOX; fx.push({ type: 'pop', x, y, t: 0, dur: 0.45, color: color || '#fff' }); },
    clear() { fx.length = 0; FX.hold.moenter = 0; FX.hold.blade = 0; },
    update(dt) {
      for (const k in FX.bump) FX.bump[k] = Math.max(0, FX.bump[k] - dt * 4);
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i]; f.t += dt;
        if (f.t >= f.dur) {
          if (f.type === 'fly') { if (f.key) FX.hold[f.key] = Math.max(0, FX.hold[f.key] - f.part); FX.bump[f.kind] = 1; if (f.kind === 'coin') KG.sfx.moent(); }
          fx.splice(i, 1);
        }
      }
    },
    draw(ctx) {
      ctx.save(); ctx.translate(-KG.curOX, 0);
      for (const f of fx) {
        if (f.t < 0) continue;
        const u = f.t / f.dur;
        if (f.type === 'fly') {
          const e = KG.ease(u), x = KG.lerp(f.x0, f.x1, e), y = KG.lerp(f.y0, f.y1, e) - Math.sin(u * Math.PI) * f.lift;
          KG.putFit(ctx, 'item', { kind: f.kind }, x, y, 64, 64);
        } else if (f.type === 'text') {
          const y = f.y - KG.ease(Math.min(1, u * 1.4)) * 90, a = u > 0.75 ? (1 - u) * 4 : 1;
          ctx.save(); ctx.globalAlpha = a;
          const w = KG.ui.measure(ctx, f.s, f.size, 700);
          if (f.icon) KG.putFit(ctx, 'item', { kind: f.icon }, f.x - w / 2 - 36, y, f.size * 1.1, f.size * 1.1);
          KG.ui.text(ctx, f.x + (f.icon ? 14 : 0), y, f.s, f.size, { fill: f.fill, stroke: '#5a3418', sw: f.size * 0.2, weight: 700 });
          ctx.restore();
        } else if (f.type === 'pop') {
          ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = f.color; ctx.lineWidth = 8 * (1 - u) + 2; ctx.beginPath(); ctx.arc(f.x, f.y, 20 + u * 70, 0, 7); ctx.stroke(); ctx.restore();
        }
      }
      ctx.restore();
    },
    get busy() { return fx.length > 0; }
  };
})();

