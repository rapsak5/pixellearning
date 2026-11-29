/* Kløvergården: figurbyggerens dele (KG.PARTS)
 * Syv faner: hud, hår (med farver), hat, trøje, overalls, støvler og særligt tøj.
 * look(sel) laver valgene om til en look-ordbog til KG.ART.sprite('farmer', {look}).
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};

  function opts(list, key) { return list.map(function (o) { var p = {}; p[key] = o[1]; return { id: o[0], navn: o[2], patch: p }; }); }

  var tabs = [
    { id: 'hud', icon: 'hud', navn: 'Hud', options: [
      { id: 'h1', patch: { skin: ['#ffe3c8', '#f4bd96'] } },
      { id: 'h2', patch: { skin: ['#f6c9a0', '#e2a67a'] } },
      { id: 'h3', patch: { skin: ['#dba26c', '#c08652'] } },
      { id: 'h4', patch: { skin: ['#a8724a', '#8a5a36'] } },
      { id: 'h5', patch: { skin: ['#6a4430', '#523222'] } }
    ] },
    { id: 'haar', icon: 'haar', navn: 'Hår', options: [
      { id: 'kort', navn: 'Kort', patch: { style: 'kort' } },
      { id: 'fletninger', navn: 'Fletninger', patch: { style: 'fletninger' } },
      { id: 'pufler', navn: 'Pufler', patch: { style: 'pufler' } },
      { id: 'langt', navn: 'Langt', patch: { style: 'langt' } },
      { id: 'kroeller', navn: 'Krøller', patch: { style: 'kroeller' } },
      { id: 'skaeg', navn: 'Skæg', patch: { style: 'skaeg' } }
    ], colors: [
      { id: 'c1', patch: { hair: '#2a1d16' } },
      { id: 'c2', patch: { hair: '#5a3a24' } },
      { id: 'c3', patch: { hair: '#7a4a2a' } },
      { id: 'c4', patch: { hair: '#d0702e' } },
      { id: 'c5', patch: { hair: '#f2d27a' } },
      { id: 'c6', patch: { hair: '#dcd8d0' } },
      { id: 'c7', patch: { hair: '#f28ab8' } },
      { id: 'c8', patch: { hair: '#5a86f0' } }
    ] },
    { id: 'hat', icon: 'hat', navn: 'Hat', options: [
      { id: 'ingen', navn: 'Ingen hat', patch: { hat: 'ingen' } },
      { id: 'straahat', navn: 'Stråhat', patch: { hat: 'straahat', hatcol: '#f2c450' } },
      { id: 'kasket', navn: 'Kasket', patch: { hat: 'kasket', hatcol: '#e0453a' } },
      { id: 'sydvest', navn: 'Sydvest', patch: { hat: 'sydvest', hatcol: '#ffcf2e' } }
    ] },
    { id: 'troeje', icon: 'troeje', navn: 'Trøje', options: opts([
      ['roed', '#e0453a', 'Rød'], ['groen', '#5cb646', 'Grøn'], ['gul', '#ffcf2e', 'Gul'],
      ['blaa', '#4a9ae0', 'Blå'], ['lilla', '#9a6ad6', 'Lilla'], ['orange', '#f28a2e', 'Orange']
    ], 'shirt') },
    { id: 'overalls', icon: 'overalls', navn: 'Overalls', options: opts([
      ['blaa', '#4a7fd4', 'Blå'], ['moerkeblaa', '#2e4a7a', 'Mørkeblå'], ['groen', '#5a8a3a', 'Grøn'],
      ['brun', '#9a6a40', 'Brun'], ['roed', '#c8403a', 'Rød'], ['graa', '#7d8794', 'Grå']
    ], 'pants') },
    { id: 'stoevler', icon: 'stoevler', navn: 'Støvler', options: opts([
      ['gule', '#ffcf2e', 'Gule'], ['groenne', '#2f8f4a', 'Grønne'], ['roede', '#d8383c', 'Røde'],
      ['blaa', '#3a7ad8', 'Blå'], ['brune', '#7a4a24', 'Brune'], ['sorte', '#3a3330', 'Sorte']
    ], 'boots') },
    { id: 'outfit', icon: 'stjerne', navn: 'Særligt tøj', options: [
      { id: 'biavler', navn: 'Biavlerdragt', patch: { outfit: 'biavler' }, shop: 'biavler' },
      { id: 'regntoej', navn: 'Regntøj', patch: { outfit: 'regntoej' }, shop: 'regntoej' }
    ] }
  ];

  var defaults = { hud: 'h2', haar: 'kroeller', haarfarve: 'c3', hat: 'ingen', troeje: 'groen', overalls: 'blaa', stoevler: 'gule', outfit: null };

  function find(list, id) { for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i]; return null; }
  function tab(id) { return find(tabs, id); }

  var PARTS = {
    tabs: tabs,
    defaults: defaults,
    // valg -> look til KG.ART.sprite('farmer', {look})
    look: function (sel) {
      sel = sel || {};
      var look = { iris: '#4a8a5a' };
      tabs.forEach(function (t) {
        var o = find(t.options, sel[t.id]);
        if (!o && defaults[t.id] != null) o = find(t.options, defaults[t.id]);
        if (o && o.patch) Object.keys(o.patch).forEach(function (k) { look[k] = o.patch[k]; });
        if (t.colors) {
          var c = find(t.colors, sel[t.id + 'farve']) || find(t.colors, defaults[t.id + 'farve']);
          if (c && c.patch) Object.keys(c.patch).forEach(function (k) { look[k] = c.patch[k]; });
        }
      });
      // øjenfarve følger huden, så figuren ser rolig ud
      var dark = ['h4', 'h5'].indexOf(sel.hud) >= 0;
      look.iris = dark ? '#5a3a22' : (sel.haarfarve === 'c4' || sel.haarfarve === 'c5') ? '#3a8a5a' : '#4a7aa8';
      return look;
    },
    // lille tegning på fanen
    tabIcon: function (id) {
      var t = tab(id);
      return { name: 'tab', params: { kind: t ? (t.icon === 'stjerne' ? 'stjerne' : t.id) : id } };
    },
    // billedet på valgkortet: hovedet til hår, hat og hud, hele figuren til tøj, støvlerne til støvler
    optionPreview: function (tabId, optionId, sel) {
      var s = {}; Object.keys(sel || {}).forEach(function (k) { s[k] = sel[k]; });
      s[tabId] = optionId;
      if (tabId !== 'outfit') s.outfit = null;
      var look = PARTS.look(s);
      if (tabId === 'hud' || tabId === 'haar' || tabId === 'hat') return { name: 'farmer_head', params: { look: look } };
      if (tabId === 'stoevler') { var o = find(tab('stoevler').options, optionId); return { name: 'boots', params: { col: o ? o.patch.boots : look.boots } }; }
      return { name: 'farmer', params: { look: look } };
    }
  };

  KG.PARTS = PARTS;
})();
