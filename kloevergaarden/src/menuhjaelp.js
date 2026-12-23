/* ============================================================
   KLØVERGÅRDEN · menuhjaelp.js (V3.11)
   Kaspers ønske 20/12: hver menu skal introduceres. En tester fandt
   ikke porre i såmenuen, fordi hun ikke så pilen til næste side.
     1. Første gang en menu åbner, kommer en lille boble med Otto
        øverst: hvad menuen gør, og en hånd, der peger på det vigtigste.
        Boblen forsvinder, når man trykker OK, eller gør det, hånden
        peger på. Menuen kan bruges imens.
     2. Har menuen en pil til næste side, peger en hånd på pilen med
        ordet "Flere", til man har trykket på den én gang.
   Hver boble vises én gang (st.sete.menu_<nøgle>, st.sete.side_<menu>).
   Testene slår hjælpen fra med window.KG_MENUHJAELP = false.
   Alle replikker er faste sætninger, så de kan indtales.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui;
  const MH = KG.MENUHJAELP = {};
  /* teksterne. peg: zoner, hånden peger på (første, der findes; x* er et præfiks, *x et suffiks) */
  MH.TXT = {
    saa: { say: 'Vælg, hvad du vil så. Tryk på en frøpose. Pilen viser flere slags frø.', peg: ['saaside_frem', 'sort_*'] },
    lade: { say: 'Her er alt, hvad du har høstet. Vælg, hvad du gemmer til foder og såning. Resten kan du sælge.', peg: ['vare_*'] },
    butik: { say: 'Her køber du ting til gården. Fanerne øverst viser flere slags ting.', peg: ['fane_*'] },
    byg_hus: { say: 'Tallene øverst vælger, hvor mange huset laver ad gangen på én plads. Det gælder alle varerne i huset. Tryk Start ud for den vare, du vil lave.', peg: ['portion*', 'prod_start*'], bund: true },
    gaardbutik: { say: 'Sæt dine varer på hylderne. Kunderne køber dem, og du henter pengene i kassen.', peg: ['hylde_tom', 'butik_vare_*', 'kasse_hent'] },
    bestil: { say: 'Her er bestillingerne. Lever varerne, og få mønter og kløverblade.', peg: ['lever', 'bestvare_*'] },
    natur: { say: 'Her bygger du ting, der hjælper naturen. Tryk på en ting for at høre om den.', peg: ['skur_*'] },
    vaerksted: { say: 'Værkstedet laver ting til gården. Vælg en ting, og tryk på hammeren.', peg: ['middel_*'] },
    bog: { say: 'Bogen samler dine Vidste du kort. Pilen viser flere sider.', peg: ['bog_frem', 'bogkort_*'] },
    dyr: { say: 'Her ser du dine dyr. Giv dem mad, og saml det, de giver.', peg: ['sulten', 'klar'] },
    soe_hus: { say: 'Vælg en vare, og tryk Start. Når den er færdig, henter du den her.', peg: ['prod_start*', 'hus_hent_*', 'byg_start'] },
    soe_baad: { say: 'Sæt net og ruser ud i søen. Når de er klar, tømmer du dem her.', peg: ['*_toem', '*_saet'] },
    soe_handel: { say: 'Sæt fisk, svampe og andre varer fra søen på hylderne. Prisen pr. stk. står på hylden. Kunderne køber dem, og du henter pengene i kassen.', peg: ['hylde*', 'handel_kasse'] },
    soe_bod: { say: 'Læg tørt brænde til salg her. Prisen pr. stk. står i det gule mærke. Folk køber det lidt efter lidt, og du henter pengene i kassen.', peg: ['bod_fyld', 'bod_kasse'] }
  };
  MH.FLERE = 'Der er flere. Tryk på pilen.';
  MH.LINES = Object.values(MH.TXT).map((x) => x.say).concat([MH.FLERE]);
  /* pile til næste side i menuerne */
  MH.SIDER = ['saaside_frem', 'side_frem', 'bog_frem', 'lade_naeste', 'opskrift_frem', 'butik_side_frem', 'valg_frem', 'vaelg_side_frem'];
  /* hvilken tekst hører til menuen lige nu */
  MH.noegle = (l) => {
    if (!l || !l.name) return null;
    if (l.name === 'byg') { const B = KG.BYG[l.id], b = KG.st.byg[l.id]; return B && B.type === 'hus' && b && b.lvl > 0 ? 'byg_hus' : null; }
    if (l.name === 'soe_byg') { const b = KG.st.byg[l.id]; return b && b.lvl > 0 && KG.BYG[l.id] && KG.BYG[l.id].opskrift ? 'soe_hus' : null; }
    return MH.TXT[l.name] ? l.name : null;
  };
  const passer = (navn, m) => m.endsWith('*') ? navn.startsWith(m.slice(0, -1)) : m.startsWith('*') ? navn.endsWith(m.slice(1)) : navn === m;
  const findZone = (navne) => {
    const zs = KG.zones();
    for (const n of navne) for (let i = zs.length - 1; i >= 0; i--) { const z = zs[i]; if (z.name && passer(z.name, n) && z.w > 0) return z; }
    return null;
  };
  /* når man trykker på det, hånden peger på, er hjælpen klaret */
  const fang = (z, fn) => { if (!z || z._mh) return; const f = z.fn; z._mh = true; z.fn = (x, y) => { fn(); return f(x, y); }; };
  const midt = (z) => [z.x + z.w / 2, z.y + z.h / 2];
  MH.aktiv = () => window.KG_MENUHJAELP !== false && !!KG.st;
  MH.klar = (key) => { const st = KG.st; if (!st.sete['menu_' + key]) { st.sete['menu_' + key] = 1; KG.save(); } };
  MH.draw = (ctx, t, l) => {
    if (!MH.aktiv() || !l || KG.fading) return;
    const st = KG.st, alder = t - (l.t0 || 0); if (alder < 0.35) return;
    /* talte menuen selv, da den åbnede (KG.open husker det), afbrydes den ikke. Så kan boblen læses op med højttaleren */
    const stille = !(l._said > l._saidFoer) && KG.said.length === l._said;
    const key = MH.noegle(l), vis = key && !st.sete['menu_' + key];
    if (vis) {
      const T = MH.TXT[key];
      if (!l._mhSagt) { l._mhSagt = 1; if (stille) KG.say(T.say); }
      /* alle zoner, hånden kunne pege på, lukker boblen (fx alle tallene i et hus) */
      KG.zones().forEach((q) => { if (q.name && T.peg.some((m) => passer(q.name, m))) fang(q, () => MH.klar(key)); });
      const z = findZone(T.peg);
      if (z) { const p = midt(z); ui.hand(ctx, p[0] + 10, p[1] + 20, 1, t); }
      const a = Math.min(1, (alder - 0.35) * 4), lines = KG.wrap(ctx, T.say, 34, 820), bw = 960, bh = 44 + lines.length * 44;
      const bx = (KG.W - bw) / 2 + 90, by = T.bund ? KG.H - bh - 24 : 18;   // bund: boblen står nederst, så den ikke dækker det, den forklarer
      ctx.save(); ctx.globalAlpha = a;
      KG.putH(ctx, 'otto', { hat: KG.XMAS ? 'nisse' : 'straa' }, bx - 120, Math.min(by + bh + 50, KG.H + 10), 170, { rot: Math.sin(t * 1.7) * 0.03 });
      ui.bubble(ctx, bx, by, bw, bh, lines, { tail: [bx - 30, by + bh - 30], size: 34 });
      ctx.restore();
      KG.Z(bx, by, bw, bh, () => KG.say(T.say), 'menuhjaelp_boble');
      if (KG.voiceOK()) KG.sayBtn(ctx, bx + bw + 50, by + bh / 2, 36, T.say, 'menuhjaelp_laes');
      KG.btn(ctx, bx + bw - 10, by + bh - 4, 40, 'check', () => { KG.sfx.tap(); MH.klar(key); }, 'menuhjaelp_ok', { gold: true });
      return;
    }
    /* pilen til næste side */
    const side = 'side_' + l.name;
    if (st.sete[side]) return;
    const z = findZone(MH.SIDER); if (!z) return;
    fang(z, () => { st.sete[side] = 1; KG.save(); });
    if (!l._mhFlere) { l._mhFlere = 1; if (stille) KG.say(MH.FLERE); }
    const p = midt(z), r = 1 + Math.sin(t * 5) * 0.08;
    ctx.save(); ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 8; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(z.w, z.h) * 0.62 * r, 0, 7); ctx.stroke(); ctx.restore();
    const lx = p[0] > KG.W - 260 ? p[0] - 150 : p[0] + 150;
    ui.pill(ctx, lx - 80, p[1] - 92, 160, 56, { gold: true });
    ui.text(ctx, lx, p[1] - 62, 'Flere', 34, { fill: '#4a2a12', weight: 700 });
    ui.hand(ctx, p[0] + 10, p[1] + 20, 1, t);
  };
})();
