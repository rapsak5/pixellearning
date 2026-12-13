/* ============================================================
   KLØVERGÅRDEN · sim/raev.js  (v0.29, Kaspers ønske 12/12)
   Ræven kommer. Den lister ind fra Skovkanten mod hønsene eller
   løbeænderne. Et banner med nedtælling varsler den, som plager
   og vejr.

   Har man en gårdhund, står hunden vagt og jager ræven væk med
   det samme (1 kløverblad). Uden hund: tryk på ræven for at jage
   den (1 til 3 tryk efter niveau, 1 kløverblad). Når uret er nede,
   tager ræven 1 dyr (2 fra niveau 10). Dyrene kan købes igen.

   Ikke i øvebanen og ikke på niveau 1. Venter, mens en plage eller
   vejr er i gang. Uret tæller kun, mens man spiller (som vejret):
   er man væk, venter ræven.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  KG.RAEV_R = {
    niveau: 2,            // ikke på niveau 1
    foerste: 720,         // sekunders spil før den første ræv
    hver: 1500,           // sekunders spil mellem to ræve
    hverSpred: 300,       // plus/minus
    varer: [60, 90],      // så lang tid har man til at jage den (sekunder spil)
    vaek: 60,             // en pause over 60 sek. tæller som væk (uret står stille)
    blad: 1,              // kløverblade, når ræven bliver jaget væk
    tab2: 10              // fra dette niveau tager ræven 2 dyr
  };
  KG.RAEV_MAAL = ['hoens', 'loebeaender'];
  KG.RAEV_TXT = {
    kommer: 'Ræven kommer! Den lister ind fra Skovkanten mod dyrene. Tryk på ræven for at jage den væk.',
    hund: 'Ræven kom, men gårdhunden stod vagt og jagede den væk. Du får et kløverblad.',
    jaget: 'Væk med dig, ræv! Du jagede ræven tilbage i skoven. Du får et kløverblad.',
    fakta: 'Ræven tager gerne høns og ænder, mest i skumringen og om natten. En gårdhund kan holde vagt.'
  };

  SIM.raevAktiv = function (st) { return st.raev && st.raev.maal ? st.raev : null; };
  /* hvor mange tryk skal der til, og hvor mange dyr tager ræven */
  SIM.raevBehov = function (st) { var n = st.niveau || 1; return n >= 12 ? 3 : n >= 6 ? 2 : 1; };
  SIM.raevTab = function (st) { return (st.niveau || 1) >= KG.RAEV_R.tab2 ? 2 : 1; };
  /* hvilke flokke kan ræven gå efter */
  SIM.raevMaal = function (st) { return KG.RAEV_MAAL.filter(function (d) { return st.dyr[d] && st.dyr[d].n > 0; }); };
  var naeste = function (st) { var R = KG.RAEV_R; return (R.hver + (SIM.rand(st) * 2 - 1) * R.hverSpred) * 1000; };

  function start(st) {
    var m = SIM.raevMaal(st); if (!m.length) return null;
    var maal = m[Math.floor(SIM.rand(st) * m.length)];
    st.stat.raeve = (st.stat.raeve || 0) + 1;
    if (SIM.harHund && SIM.harHund(st)) {
      /* hunden står vagt: ræven vender om med det samme */
      st.blade += KG.RAEV_R.blad; st.raevNext = naeste(st);
      st.stat.raeveJaget = (st.stat.raeveJaget || 0) + 1;
      return { type: 'raev_afvaerget', maal: maal, blade: KG.RAEV_R.blad };
    }
    var R = KG.RAEV_R, tot = Math.round(R.varer[0] + (R.varer[1] - R.varer[0]) * SIM.rand(st)) * 1000;
    st.raev = { maal: maal, left: tot, tot: tot, tryk: 0, behov: SIM.raevBehov(st), tab: SIM.raevTab(st) };
    return { type: 'raev_kommer', maal: maal };
  }
  function tager(st) {
    var r = st.raev, f = st.dyr[r.maal], n = Math.min(r.tab, f ? f.n : 0);
    if (f) { f.n -= n; if (!f.n) { f.readyAt = 0; f.fedAt = 0; } }
    st.raev = null; st.raevNext = naeste(st);
    st.stat.raevTog = (st.stat.raevTog || 0) + n;
    return { type: 'raev_tog', maal: r.maal, n: n };
  }

  /* kaldes fra SIM.tick. gap er tiden siden sidste tick */
  SIM.raevTick = function (st, now, gap) {
    if (SIM.inTut(st) || st.niveau < KG.RAEV_R.niveau) return [];
    var R = KG.RAEV_R, ev = [], spiller = gap >= 0 && gap <= R.vaek * 1000;
    if (st.raevNext == null) st.raevNext = R.foerste * 1000;
    var r = SIM.raevAktiv(st);
    if (r) {
      if (!spiller) return ev;   // man var væk: ræven venter
      if (SIM.harHund && SIM.harHund(st)) {
        /* man har købt en hund, mens ræven var på vej */
        st.raev = null; st.blade += R.blad; st.raevNext = naeste(st); st.stat.raeveJaget = (st.stat.raeveJaget || 0) + 1;
        ev.push({ type: 'raev_afvaerget', maal: r.maal, blade: R.blad }); return ev;
      }
      if (!st.dyr[r.maal] || !st.dyr[r.maal].n) { st.raev = null; st.raevNext = naeste(st); ev.push({ type: 'raev_gik', maal: r.maal }); return ev; }
      r.left -= gap;
      if (r.left <= 0) ev.push(tager(st));
      return ev;
    }
    if (!spiller || st.raevFra === false || KG.RAEV_FRA || (typeof window !== 'undefined' && window.KG_RAEV === false)) return ev;
    /* ét problem ad gangen: ræven venter, til plagen og vejret er ovre */
    if ((SIM.plageAktiv && SIM.plageAktiv(st)) || (SIM.vejrAktiv && SIM.vejrAktiv(st))) return ev;
    st.raevNext -= gap;
    if (st.raevNext <= 0) {
      var e = start(st);
      if (e) ev.push(e); else st.raevNext = 60000;
    }
    return ev;
  };

  /* tryk på ræven */
  SIM.raevTryk = function (st) {
    var r = SIM.raevAktiv(st); if (!r) return { ok: false, why: 'ingen' };
    r.tryk++;
    if (r.tryk < r.behov) return { ok: true, jaget: false, mangler: r.behov - r.tryk };
    st.raev = null; st.blade += KG.RAEV_R.blad; st.raevNext = naeste(st);
    st.stat.raeveJaget = (st.stat.raeveJaget || 0) + 1;
    return { ok: true, jaget: true, maal: r.maal, blade: KG.RAEV_R.blad };
  };

  /* til test og ?raev=1: ræven kommer med det samme */
  SIM.raevNu = function (st, sekunder, maal) {
    var m = SIM.raevMaal(st); if (maal && m.indexOf(maal) >= 0) m = [maal];
    if (!m.length) return null;
    st.raevNext = 0;
    var gem = st.raev; st.raev = null;
    var e = start(st);
    if (st.raev && sekunder != null) st.raev.left = st.raev.tot = sekunder * 1000;
    if (st.raev) st.raev.maal = m[0];
    if (!e) st.raev = gem;
    return e;
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
