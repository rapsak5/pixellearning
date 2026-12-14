/* ============================================================
   KLØVERGÅRDEN · screens/soeen.js (V3.02, Kaspers ønske 14/12)
   Søen: tryk på den lille sø på gården, så åbner et vindue med Geminis
   maleri af søen. Frøen, gedden, guldsmeden, fiskehejren og ænderne
   står i billedet. Tryk på et dyr, så fortæller Otto om det.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG; if (!KG || !KG.LAG) return;
  const ui = KG.ui, COL = KG.COL;
  /* x, y: midten i billedet (0 til 1). s: størrelse i forhold til billedets højde */
  KG.SOE_DYR = [
    { id: 'hejre', navn: 'Fiskehejre', art: 'dyr_hejre', x: 0.17, y: 0.52, s: 0.46, fakta: 'Fiskehejren står musestille i vandkanten. Så snapper den fisk og frøer med sit lange, spidse næb.' },
    { id: 'gedde', navn: 'Gedde', art: 'dyr_gedde', x: 0.52, y: 0.78, s: 0.2, fakta: 'Gedden er en rovfisk. Den står helt stille mellem sivene og kaster sig lynhurtigt efter små fisk.' },
    { id: 'froe', navn: 'Grøn frø', art: 'dyr_froe', x: 0.79, y: 0.72, s: 0.17, fakta: 'Grøn frø. Hannen har en kvækkepose på hver side af hovedet. Når den kvækker, pustes poserne op som balloner.' },
    { id: 'guldsmed', navn: 'Guldsmed', art: 'dyr_guldsmed', x: 0.66, y: 0.3, s: 0.16, flyv: 1, fakta: 'Guldsmeden starter livet som larve nede i vandet. Larven kan leve der i flere år, før den kravler op og får vinger.' },
    { id: 'and', navn: 'Ænder', art: 'dyr_and_soe', x: 0.4, y: 0.6, s: 0.22, fakta: 'Ænderne smører fjerene med fedt fra en kirtel ved halen. Så bliver de ikke våde.' }
  ];
  const tegn = (ctx, fil, cx, cy, h, flip) => {
    const U = KG.UI, im = U && U.bild && U.bild(fil), G = KG.GRAFIK && KG.GRAFIK.filer[fil]; if (!im || !G) return false;
    const b = G.bb || [0, 0, G.w, G.h], k = im.naturalWidth / G.w, bw = (b[2] - b[0]), bh = (b[3] - b[1]), s = h / bh;
    ctx.save(); ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, b[0] * k, b[1] * k, bw * k, bh * k, -bw * s / 2, -bh * s / 2, bw * s, bh * s); ctx.restore(); return true;
  };
  KG.LAG.soeen = () => {
    let valgt = null, valgtT = 0;
    const L = {
      name: 'soeen',
      enter() { KG.say('Søen. Her bor frøer, fisk, guldsmede, fiskehejren og ænderne.'); KG.say('Søen. Tryk på dyrene, så fortæller jeg om dem.'); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1560, ph = 900, px = (KG.W - pw) / 2, py = (KG.H - ph) / 2 + 20 + (1 - s) * 60;
        KG.dim(ctx, 0.5 * s, () => KG.close(L)); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        const ix = px + 40, iy = py + 120, iw = pw - 80, ih = ph - 160;
        ctx.save(); ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 28); ctx.clip();
        const bg = KG.UI && KG.UI.bild && KG.UI.bild('bg_soeen');
        if (bg) { const r = Math.max(iw / bg.naturalWidth, ih / bg.naturalHeight), w = bg.naturalWidth * r, h = bg.naturalHeight * r; ctx.drawImage(bg, ix + (iw - w) / 2, iy + (ih - h) / 2, w, h); }
        else { ctx.fillStyle = '#7fb6c9'; ctx.fillRect(ix, iy, iw, ih); }
        KG.SOE_DYR.forEach((d, i) => {
          const op = d.flyv ? Math.sin(t * 1.3 + i) * 14 : Math.sin(t * 0.9 + i * 1.7) * 4, hop = valgt === d.id && t - valgtT < 0.4 ? Math.sin((t - valgtT) / 0.4 * Math.PI) * 18 : 0;
          const cx = ix + iw * d.x, cy = iy + ih * d.y + op - hop, h = ih * d.s;
          tegn(ctx, d.art, cx, cy, h, d.flip);
          KG.Z(cx - h * 0.6, cy - h * 0.55, h * 1.2, h * 1.1, () => { valgt = d.id; valgtT = t; KG.sfx.tap(); KG.say(d.fakta); }, 'soe_' + d.id);
        });
        ctx.restore();
        ui.text(ctx, px + pw / 2, py + 64, 'Søen', 58, { fill: COL.ink, weight: 700 });
        if (valgt) { const d = KG.SOE_DYR.find((x) => x.id === valgt); ui.text(ctx, px + pw / 2, py + ph - 20, d.navn, 40, { fill: COL.green, weight: 700 }); }
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'luk');
        ctx.globalAlpha = 1;
      },
      key(k) { if (k === 'Escape') KG.close(L); },
      tapFree() { KG.close(L); }
    };
    return L;
  };
})();
