/* ============================================================
   KLØVERGÅRDEN · screens/backup.js  (V3.13, Kaspers ønske 22/12 2026)
   Backup af gården. Gården ligger kun i browseren, så rydder man browserdata, er den væk.
   Her kan man tage en kopi som en lille tekstfil og hente den ind igen, også på en ny telefon.

     Send         telefonens delemenu med filen (mail, sms, drev). Findes den ikke, gemmes filen, og en mail åbnes
     Gem          filen lægges i Overførsler
     Hent         vælg filen. Først vises gården nu og gården i filen, og man holder knappen nede for at skifte
     Fortryd      gården fra før den seneste hentning ligger i FOER_KEY og kan hentes tilbage

   Intet sendes til en server. Filen: { app, format, version, dato, navn, gaard, niveau, moenter, data: hele gemmet }.
   KG.BACKUP har reglerne (pak, laes, indlaes), LAG.backup og LAG.backupHent er vinduerne.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG, ui = KG.ui, LAG = KG.LAG, COL = KG.COL;
  const APP = 'kloevergaarden', FORMAT = 1, MAX = 3e6, HOLD_SEK = 1.2;
  const FOER_KEY = 'kloevergaarden_foer_backup', TID_KEY = 'kloevergaarden_backup_tid';
  const lager = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    fjern(k) { try { localStorage.removeItem(k); } catch (e) { /* ingen adgang */ } }
  };
  const to = (n) => String(n).padStart(2, '0');
  const datoTxt = (ms) => { const d = new Date(ms); return isNaN(d) ? 'ukendt dato' : d.getDate() + '/' + (d.getMonth() + 1) + ' ' + d.getFullYear() + ' kl. ' + to(d.getHours()) + '.' + to(d.getMinutes()); };

  /* ---------- reglerne ---------- */
  const pak = () => {
    KG.save(); const st = KG.st;
    return JSON.stringify({ app: APP, format: FORMAT, version: KG.VERSION, dato: Date.now(), navn: st.navn, gaard: st.gaard, niveau: st.niveau, moenter: st.moenter, data: st });
  };
  const filnavn = () => {
    const d = new Date(), g = (KG.st.gaard || 'gaard').toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'gaard';
    return 'backup-' + g + '-' + d.getFullYear() + '-' + to(d.getMonth() + 1) + '-' + to(d.getDate()) + '.txt';
  };
  /* tekst fra en fil -> { ok, st, info } eller { ok: false, fejl }. Rører ikke gården */
  const laes = (tekst) => {
    let o = null;
    if (typeof tekst !== 'string' || tekst.length > MAX) return { ok: false, fejl: 'Filen er ikke en backup af gården.' };
    try { o = JSON.parse(tekst.replace(/^\uFEFF/, '').trim()); } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || o.app !== APP) return { ok: false, fejl: 'Filen er ikke en backup af gården.' };
    const d = o.data;
    if ((o.format | 0) > FORMAT || (d && (d.v | 0) > KG.STATE.VERSION)) return { ok: false, fejl: 'Backuppen er fra en nyere udgave. Tryk Genindlæs, og prøv igen.' };
    if (!d || typeof d !== 'object' || !((d.v | 0) >= 1) || !Array.isArray(d.plots) || !d.figur || !d.navn) return { ok: false, fejl: 'Filen er gået i stykker og kan ikke hentes.' };
    let st = null; try { st = KG.STATE.migrate(d, KG.now()); } catch (e) { st = null; }
    if (!st || !st.figur) return { ok: false, fejl: 'Filen er gået i stykker og kan ikke hentes.' };
    return { ok: true, st, info: { dato: Number(o.dato) || 0 } };
  };
  const skift = (st) => {
    st.mute = !!KG.st.mute; KG.st = st; KG.save();
    if (KG.countersReset) KG.countersReset();
    if (KG.requeue) KG.requeue();
    while (KG.top()) KG.close();
    KG.go('gaard', { area: 'marken' });
  };
  const indlaes = (st) => { if (KG.st.figur) lager.set(FOER_KEY, JSON.stringify(KG.st)); skift(st); };
  const foer = () => { try { const o = JSON.parse(lager.get(FOER_KEY) || 'null'); return o && o.figur && Array.isArray(o.plots) ? o : null; } catch (e) { return null; } };

  /* ---------- ud og ind af telefonen ---------- */
  const gemt = () => lager.set(TID_KEY, String(Date.now()));
  const hentNed = (tekst, navn) => {
    const u = URL.createObjectURL(new Blob([tekst], { type: 'text/plain;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = navn; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  };
  const gem = (sig) => { hentNed(pak(), filnavn()); gemt(); sig('Filen ligger i Overførsler.', true); };
  const send = (sig) => {
    const tekst = pak(), navn = filnavn(); let fil = null;
    try { fil = new File([tekst], navn, { type: 'text/plain' }); } catch (e) { fil = null; }
    if (fil && navigator.canShare && navigator.share && navigator.canShare({ files: [fil] })) {
      navigator.share({ files: [fil], title: 'Backup af ' + (KG.st.gaard || 'gården') })
        .then(() => { gemt(); sig('Backuppen er sendt videre.', true); })
        .catch((e) => { if (e && e.name === 'AbortError') return; hentNed(tekst, navn); gemt(); sig('Filen ligger i Overførsler. Send den til dig selv.', true); });
      return;
    }
    /* ingen delemenu (fx en computer): en mail kan ikke få filen med af sig selv, så den gemmes, og mailen siger hvad man gør */
    hentNed(tekst, navn); gemt(); sig('Filen er gemt. Vedhæft den i mailen.', true);
    const krop = 'Vedhæft filen ' + navn + ' fra Overførsler, og send mailen til dig selv.\n\nHent gården igen: åbn https://pixellearning.dk/kloevergaarden/, tryk på Backup og så Hent.';
    setTimeout(() => { location.href = 'mailto:?subject=' + encodeURIComponent('Backup af ' + (KG.st.gaard || 'gården')) + '&body=' + encodeURIComponent(krop); }, 400);
  };
  let felt = null;
  const vaelg = (sig) => {
    if (felt) felt.remove();
    felt = document.createElement('input'); felt.type = 'file'; felt.accept = '.txt,.json,text/plain,application/json'; felt.id = 'backupfil';
    felt.style.cssText = 'position:fixed;left:-999px;top:0;opacity:0'; document.body.appendChild(felt);
    felt.addEventListener('change', () => {
      const f = felt.files && felt.files[0]; if (!f) return;
      if (f.size > MAX) { sig('Filen er ikke en backup af gården.', false); return; }
      const r = new FileReader();
      r.onload = () => { const q = laes(String(r.result)); if (q.ok) KG.open(LAG.backupHent(q)); else sig(q.fejl, false); };
      r.onerror = () => sig('Filen kunne ikke læses.', false);
      r.readAsText(f);
    });
    felt.click();
  };

  /* ---------- tegning ---------- */
  const billede = (ctx, fil, x, y, box) => !!(KG.DYBDE && KG.DYBDE.har && KG.DYBDE.har(fil) && KG.UI && KG.UI.bildAt && KG.UI.bildAt(ctx, fil, x, y, box));
  const RESERVE = { ikon_backup: 'lade', ikon_backup_gem: 'lade', ikon_backup_hent: 'reload', ikon_backup_send: 'opgave' };
  const ikon = (ctx, fil, x, y, box) => { if (!billede(ctx, fil, x, y, box)) KG.putFit(ctx, 'icon', { kind: RESERVE[fil] }, x, y, box, box); };
  const knap = (ctx, x, y, r, fil, fn, name) => { KG.btn(ctx, x, y, r, 'blank', fn, name); ikon(ctx, fil, x, y, r * 1.35); };

  LAG.backup = () => {
    const L = {
      name: 'backup', msg: '', godt: true, til: 0,
      enter() { KG.hush(); },
      draw(ctx, t) {
        const sig = (m, godt) => { L.msg = m; L.godt = godt; L.til = KG.time + 8; if (!godt) KG.sfx.laast(); };
        const s = KG.slideIn(L, t), pw = 1440, ph = 800, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60, st = KG.st, har = !!st.figur;
        KG.dim(ctx, 0.55 * s, () => KG.close(L)); ctx.save(); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        const tw = ui.measure(ctx, 'Backup', 62, 700);
        ikon(ctx, 'ikon_backup', KG.W / 2 - tw / 2 - 50, py + 84, 100);
        ui.text(ctx, KG.W / 2 + 30, py + 84, 'Backup', 62, { fill: COL.ink, weight: 700 });
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'backup_luk');
        /* tre store kort */
        const kw = 400, kh = 420, gap = 40, x0 = KG.W / 2 - kw * 1.5 - gap, ky = py + 170;
        [['ikon_backup_send', 'Send', 'Til din mail', () => send(sig), 'backup_send', har],
          ['ikon_backup_gem', 'Gem', 'På telefonen', () => gem(sig), 'backup_gem', har],
          ['ikon_backup_hent', 'Hent', 'Gården tilbage', () => vaelg(sig), 'backup_hent', true]].forEach((k, i) => {
          const x = x0 + i * (kw + gap), ned = k[5] && KG.down(x, ky, kw, kh), dy = ned ? 5 : 0;
          ctx.save(); if (!k[5]) ctx.globalAlpha *= 0.4;
          ctx.fillStyle = 'rgba(90,52,24,.18)'; ctx.beginPath(); ctx.roundRect(x, ky + 10, kw, kh, 40); ctx.fill();
          ctx.fillStyle = ned ? '#ffe9b0' : '#fffaf0'; ctx.strokeStyle = '#c79a5b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, ky + dy, kw, kh, 40); ctx.fill(); ctx.stroke();
          ikon(ctx, k[0], x + kw / 2, ky + 150 + dy, 220);
          ui.text(ctx, x + kw / 2, ky + 306 + dy, k[1], 56, { fill: COL.ink, weight: 700 });
          ui.text(ctx, x + kw / 2, ky + 366 + dy, k[2], 32, { fill: COL.soft, weight: 600, fit: kw - 40 });
          ctx.restore();
          KG.Z(x, ky, kw, kh, () => { if (!k[5]) { KG.sfx.laast(); return; } KG.sfx.tap(); k[3](); }, k[4]);
        });
        /* nederst: besked, ellers hvornår der sidst blev taget backup */
        const by = py + ph - 100, f = foer(), sidst = Number(lager.get(TID_KEY)) || 0, vis = L.til > t;
        const txt = vis ? L.msg : !har ? 'Har du en backup? Tryk på Hent.' : sidst ? 'Seneste backup: ' + datoTxt(sidst) : 'Du har ingen backup endnu';
        ui.text(ctx, f && !vis ? px + 90 : KG.W / 2, by, txt, 38, { fill: vis ? (L.godt ? COL.green : COL.red) : COL.ink, weight: 600, anchor: f && !vis ? 'left' : 'middle', fit: f && !vis ? 800 : pw - 160 });
        if (f && !vis) KG.pillBtn(ctx, px + pw - 470, by - 46, 380, 92, 'Fortryd hent', () => KG.open(LAG.backupHent({ st: KG.STATE.migrate(f, KG.now()), info: { dato: Number(f.last) || 0 }, fortryd: true })), 'backup_fortryd', { gold: false, size: 36 });
        ctx.restore();
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };

  /* gården nu og gården i backuppen ved siden af hinanden. Hold knappen nede, så et barn ikke skifter gård ved et uheld */
  LAG.backupHent = (q) => {
    const L = {
      name: 'backup_hent', h0: 0, faerdig: false,
      enter() { KG.hush(); },
      draw(ctx, t) {
        const s = KG.slideIn(L, t), pw = 1300, ph = 800, px = (KG.W - pw) / 2, py = 140 + (1 - s) * 60, har = !!KG.st.figur;
        KG.dim(ctx, 0.6 * s, () => KG.close(L)); ctx.save(); ctx.globalAlpha = s;
        ui.panel(ctx, px, py, pw, ph, {}); KG.Z(px, py, pw, ph, () => {}, 'panel');
        ui.text(ctx, KG.W / 2, py + 84, q.fortryd ? 'Fortryd hent?' : 'Hent denne gård?', 60, { fill: COL.ink, weight: 700 });
        KG.btn(ctx, px + pw - 30, py + 30, 46, 'close', () => KG.close(L), 'backup_nej');
        const kw = 480, kh = 400, ky = py + 160;
        const kort = (x, st, over, under, ny) => {
          ctx.fillStyle = ny ? '#eef8dd' : '#f3e6cc'; ctx.strokeStyle = ny ? COL.green : '#c79a5b'; ctx.lineWidth = ny ? 8 : 5; ctx.beginPath(); ctx.roundRect(x, ky, kw, kh, 36); ctx.fill(); ctx.stroke();
          ui.text(ctx, x + kw / 2, ky + 48, over, 38, { fill: ny ? COL.green : COL.soft, weight: 700 });
          ui.text(ctx, x + kw / 2, ky + 122, st.gaard || 'Gården', 50, { fill: COL.ink, weight: 700, fit: kw - 50 });
          ui.text(ctx, x + kw / 2, ky + 180, st.navn, 36, { fill: COL.soft, weight: 600, fit: kw - 50 });
          KG.putFit(ctx, 'icon', { kind: 'star' }, x + 90, ky + 262, 70, 70); ui.text(ctx, x + 140, ky + 264, String(st.niveau), 46, { fill: COL.ink, weight: 700, anchor: 'left' });
          KG.putFit(ctx, 'item', { kind: 'coin' }, x + 250, ky + 262, 64, 64); ui.text(ctx, x + 294, ky + 264, KG.fmt(st.moenter), 46, { fill: COL.ink, weight: 700, anchor: 'left', fit: kw - 310 });
          ui.text(ctx, x + kw / 2, ky + 348, under, 32, { fill: COL.soft, weight: 600, fit: kw - 40 });
        };
        const dato = q.info.dato ? datoTxt(q.info.dato) : '';
        if (har) {
          kort(px + 100, KG.st, 'Nu', 'Bliver lagt væk', false); kort(px + pw - 100 - kw, q.st, q.fortryd ? 'Før' : 'Backup', dato, true);
          ctx.fillStyle = COL.green; ctx.beginPath(); ctx.moveTo(KG.W / 2 - 34, ky + kh / 2 - 44); ctx.lineTo(KG.W / 2 + 38, ky + kh / 2); ctx.lineTo(KG.W / 2 - 34, ky + kh / 2 + 44); ctx.closePath(); ctx.fill();
        } else kort(KG.W / 2 - kw / 2, q.st, 'Backup', dato, true);
        const bw = 600, bh = 116, bx = KG.W / 2 - bw / 2, by = py + ph - 170;
        if (!har) KG.pillBtn(ctx, bx, by, bw, bh, 'Hent gården', () => { if (!L.faerdig) { L.faerdig = true; indlaes(q.st); } }, 'backup_ja', { gold: true, size: 48 });
        else {
          const ned = KG.down(bx - 8, by - 8, bw + 16, bh + 20);
          if (ned && !L.h0) { L.h0 = t; KG.sfx.tap(); } if (!ned) L.h0 = 0;
          const f = L.h0 ? Math.min(1, (t - L.h0) / HOLD_SEK) : 0;
          ui.pill(ctx, bx, by, bw, bh, { gold: true, pressed: ned });
          if (f > 0) { ctx.save(); ctx.globalAlpha *= 0.8; ctx.fillStyle = COL.green; ctx.beginPath(); ctx.roundRect(bx + 6, by + 6 + (ned ? 4 : 0), Math.max(bh - 12, (bw - 12) * f), bh - 12, bh / 2 - 6); ctx.fill(); ctx.restore(); }
          ui.text(ctx, KG.W / 2, by + bh / 2 + 2 + (ned ? 4 : 0), f > 0 ? 'Hold...' : 'Hold for at hente', 46, { fill: f > 0.5 ? COL.cream : COL.ink, weight: 700, fit: bw - 40 });
          KG.Z(bx - 8, by - 8, bw + 16, bh + 20, () => {}, 'backup_hold');
          if (f >= 1 && !L.faerdig) { L.faerdig = true; ctx.restore(); indlaes(q.st); return; }
        }
        ctx.restore();
      },
      key(k) { if (k === 'Escape') KG.close(L); }
    };
    return L;
  };
  KG.BACKUP = { pak, laes, indlaes, filnavn, knap, send, gem, vaelg, foer, FOER_KEY, TID_KEY };
})();
