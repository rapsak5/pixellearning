/* Kløvergården-dybde 0.2: faste figurer fra ChatGPT (figur_1 til figur_8) i stedet for figurbyggerens dele.
 *
 * Kaspers ønske 4/12: figurerne skal være ChatGPTs og Geminis, og tilpasningen må gerne blive mindre.
 * Figurbyggeren har to faner: otte figurer og tøj (hverdagstøj plus regntøj og biavler fra butikken, v0.24).
 * Valget gemmes som sel.figur. look() giver { fig: 'figur_3' }, og src/art/dybde.js tegner PNG-filen.
 * Findes figurfilerne ikke (fx ?grafik=0), bruges de gamle dele som før.
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  var G = KG.GRAFIK, OLD = KG.PARTS;
  if (!G || !OLD || /[?&]grafik=0/.test(location.search)) return;
  var har = function (n) { var e = G.filer[n]; return !!e && e.s === 'available'; };
  if (!har('figur_1')) return;

  /* v0.24 (Kaspers ønske 11/12): person og tøj er to valg. Tøjet fra butikken kan tages på af alle otte
     og tages af igen med Hverdagstøj, så man bliver den samme person. Billedet hedder figur_<n>_<tøj>.
     Mangler det, bruges den gamle særlige figur (figur_biavler, figur_regntoej). */
  var FIG = [];
  for (var i = 1; i <= 8; i++) if (har('figur_' + i)) FIG.push({ id: 'f' + i, n: i, fil: 'figur_' + i, vinker: har('figur_' + i + '_vinker') ? 'figur_' + i + '_vinker' : null });
  var TOEJ = [{ id: 'hverdag' }];
  if (har('figur_regntoej') || har('figur_1_regntoej')) TOEJ.push({ id: 'regntoej', shop: 'regntoej' });
  if (har('figur_biavler') || har('figur_1_biavler')) TOEJ.push({ id: 'biavler', shop: 'biavler' });
  var find = function (id) { for (var k = 0; k < FIG.length; k++) if (FIG[k].id === id) return FIG[k]; return null; };
  var erToej = function (id) { for (var k = 1; k < TOEJ.length; k++) if (TOEJ[k].id === id) return true; return false; };

  var tabs = [
    { id: 'figur', icon: 'stjerne', options: FIG.map(function (f) { return { id: f.id }; }) },
    { id: 'toej', icon: 'toej', options: TOEJ.map(function (t) { return { id: t.id, shop: t.shop }; }) }
  ];
  var defaults = { figur: 'f1', toej: 'hverdag' };
  /* gamle gem: sel.figur var 'biavler' eller 'regntoej'. Så bliver det figur 1 med det tøj */
  var ret = function (sel) {
    if (sel && erToej(sel.figur)) { sel.toej = sel.figur; sel.figur = defaults.figur; }
    return sel;
  };
  KG.FIG_TOEJ = function (f, t) {
    if (!t || t === 'hverdag') return { fig: f.fil, vinker: f.vinker || null };
    var egen = 'figur_' + f.n + '_' + t;
    if (har(egen)) return { fig: egen, vinker: har(egen + '_vinker') ? egen + '_vinker' : null, toej: t };
    return { fig: 'figur_' + t, vinker: null, toej: t };
  };

  KG.PARTS_OLD = OLD;
  KG.FIGURER = FIG;
  KG.PARTS = {
    tabs: tabs,
    defaults: defaults,
    look: function (sel) {
      sel = ret(sel);
      var f = find(sel && sel.figur) || find(defaults.figur);
      return KG.FIG_TOEJ(f, sel && sel.toej);
    },
    tabIcon: function (tabId) { return tabId === 'toej' ? { name: 'item', params: { kind: 'regntoej' } } : { name: 'icon', params: { kind: 'star' } }; },
    /* figurfanen viser personerne i det tøj, man har på. Tøjfanen viser tøjet på den person, man er */
    optionPreview: function (tabId, optionId, sel) {
      sel = ret(sel || {});
      if (tabId === 'toej') return { name: 'farmer', params: { look: KG.FIG_TOEJ(find(sel.figur) || FIG[0], optionId) } };
      return { name: 'farmer', params: { look: KG.FIG_TOEJ(find(optionId) || FIG[0], sel.toej) } };
    }
  };
})();
