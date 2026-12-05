/* Kløvergården-dybde 0.2: faste figurer fra ChatGPT (figur_1 til figur_8) i stedet for figurbyggerens dele.
 *
 * Kaspers ønske 4/12: figurerne skal være ChatGPTs og Geminis, og tilpasningen må gerne blive mindre.
 * Figurbyggeren har derfor én fane med otte figurer plus to særlige outfits fra butikken (regntøj og biavler).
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

  var FIG = [];
  for (var i = 1; i <= 8; i++) if (har('figur_' + i)) FIG.push({ id: 'f' + i, fil: 'figur_' + i, vinker: har('figur_' + i + '_vinker') ? 'figur_' + i + '_vinker' : null });
  /* 0.2b: figur_2_vinker er lavet om i Gemini 4/12, så den ligner figur_2 */
  if (har('figur_regntoej')) FIG.push({ id: 'regntoej', fil: 'figur_regntoej', shop: 'regntoej' });
  if (har('figur_biavler')) FIG.push({ id: 'biavler', fil: 'figur_biavler', shop: 'biavler' });
  var find = function (id) { for (var k = 0; k < FIG.length; k++) if (FIG[k].id === id) return FIG[k]; return null; };

  var tabs = [{ id: 'figur', icon: 'stjerne', options: FIG.map(function (f) { return { id: f.id, shop: f.shop }; }) }];
  var defaults = { figur: 'f1' };

  KG.PARTS_OLD = OLD;
  KG.FIGURER = FIG;
  KG.PARTS = {
    tabs: tabs,
    defaults: defaults,
    look: function (sel) {
      var f = find(sel && sel.figur) || find(defaults.figur);
      return { fig: f.fil, vinker: f.vinker || null };
    },
    tabIcon: function () { return { name: 'icon', params: { kind: 'star' } }; },
    optionPreview: function (tabId, optionId) {
      var f = find(optionId) || FIG[0];
      return { name: 'farmer', params: { look: { fig: f.fil, vinker: f.vinker || null } } };
    }
  };
})();
