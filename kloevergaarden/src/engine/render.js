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
  R.bg = (ctx, name) => {
    const im = KG.bg(name);
    if (im) { ctx.drawImage(im, 0, 0, KG.W, KG.H); return true; }
    const key = name === 'lade' || name === 'jord_sne' ? name : 'jord';
    const c = fallbackBg[key] || (fallbackBg[key] = paint(key));
    ctx.drawImage(c, 0, 0, KG.W, KG.H);
    return false;
  };
  R.ground = (ctx) => R.bg(ctx, KG.XMAS ? 'jord_sne' : 'jord');

  /* ---------- ting på kortet ----------
     item: {n, p, gx, gy, z, bias, alpha, flip, rot, sx, sy, flat}
     flat = ligger på jorden (marker) og tegnes før alt, der står op. */
  R.scene = (ctx, items) => {
    const K = ISO.K;
    for (const it of items) it._d = (it.flat ? -1000 : 0) + ISO.depth(it.gx, it.gy) + (it.bias || 0);
    items.sort((a, b) => a._d - b._d);
    for (const it of items) {
      const p = ISO.iso(it.gx, it.gy, it.z || 0);
      const opt = (it.alpha != null || it.flip || it.rot || it.sx != null || it.sy != null) ? it : null;
      KG.put(ctx, it.n, it.p, p[0], p[1], K * (it.k || 1), opt);
    }
  };
  /* en mark med afgrøder i celler på 0.5 x 0.5 flise. view kommer fra SIM.plotView eller stripView */
  R.plotItems = (out, def, soil, crop, stage, sick, t, seed) => {
    out.push({ n: 'plot', p: { w: def.w, d: def.d, soil: Math.round(soil * 20) / 20 }, gx: def.gx, gy: def.gy, flat: true, bias: def.gy * 0.01 });
    if (!crop) return;
    const nx = Math.max(1, Math.round(def.w * 2)), ny = Math.max(1, Math.round(def.d * 2)), cw = def.w / nx, cd = def.d / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const s = (i * 7 + j * 13 + seed * 5) % 4, ph = i * 0.9 + j * 1.7 + seed;
      const it = { n: 'crop', p: { crop, stage, sick: !!sick, seed: s }, gx: def.gx + (i + 0.5) * cw, gy: def.gy + (j + 0.5) * cd };
      if (stage >= 2) it.rot = Math.sin(t * 1.5 + ph) * 0.035;          // afgrøderne svajer let
      out.push(it);
    }
  };
  /* bier og sommerfugle, der flyver i små sløjfer om et punkt på kortet */
  R.flyers = (out, kind, n, gx, gy, rad, t, seed) => {
    for (let i = 0; i < n; i++) {
      const ph = i * 2.4 + seed, sp = 0.5 + (i % 3) * 0.14;
      const a = t * sp + ph, x = gx + Math.cos(a) * rad * (0.6 + 0.4 * Math.sin(a * 0.7 + ph)), y = gy + Math.sin(a * 1.3) * rad * 0.6;
      out.push({ n: kind, p: { flip: Math.sin(a) > 0 }, gx: x, gy: y, z: 34 + Math.sin(t * 3 + ph) * 7 + (kind === 'butterfly' ? Math.sin(t * 9 + ph) * 3 : 0), bias: 0.6 });
    }
  };

  /* ---------- sne i juleudgaven ---------- */
  R.snow = (ctx, t) => {
    if (!KG.XMAS) return;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 70; i++) {
      const sp = 40 + (i % 7) * 14, x = (i * 173.3 + Math.sin(t * 0.6 + i) * 40) % KG.W, y = (i * 97.1 + t * sp) % (KG.H + 40) - 20;
      ctx.beginPath(); ctx.arc((x + KG.W) % KG.W, y, 3 + (i % 3) * 1.6, 0, 7); ctx.fill();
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
    fly(kind, x, y, n, amount, to) {
      const key = kind === 'coin' ? 'moenter' : kind === 'kloeverblad' ? 'blade' : null;
      n = KG.clamp(n, 1, 12); if (key) FX.hold[key] += amount || 0;
      const tgt = to || FX.target[kind] || FX.target.coin;
      for (let i = 0; i < n; i++) {
        const part = key ? (i === n - 1 ? (amount || 0) - Math.floor((amount || 0) / n) * (n - 1) : Math.floor((amount || 0) / n)) : 0;
        fx.push({ type: 'fly', kind, x0: x + (Math.random() - 0.5) * 60, y0: y + (Math.random() - 0.5) * 40, x1: tgt[0], y1: tgt[1], t: -i * 0.07, dur: 0.75 + Math.random() * 0.2, key, part, lift: 140 + Math.random() * 120 });
      }
    },
    text(x, y, s, o) { fx.push({ type: 'text', x, y, s, t: 0, dur: (o && o.dur) || 1.5, fill: (o && o.fill) || '#fff', size: (o && o.size) || 52, icon: o && o.icon }); },
    pop(x, y, color) { fx.push({ type: 'pop', x, y, t: 0, dur: 0.45, color: color || '#fff' }); },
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
    },
    get busy() { return fx.length > 0; }
  };
})();
