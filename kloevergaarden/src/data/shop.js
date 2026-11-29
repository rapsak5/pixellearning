/* ============================================================
   KLØVERGÅRDEN · data/shop.js
   Butikken. Alt koster mønter eller kløverblade. Intet koster kroner.
   Kunstgødning og sprøjtemidler findes ikke.
     type 'ting'   stilles på gården og har en virkning
     type 'outfit' kan vælges i figurbyggeren (KG.PARTS ... shop:id)
   ============================================================ */
(function (KG) {
  'use strict';
  KG.SHOP = [
    { id: 'kompost',  type: 'ting',   navn: 'Kompostbunke', pris: { moenter: 120 }, art: { name: 'compost', params: {} },
      tekst: 'Planterester bliver til ny jord.', siger: 'Kompostbunke. Planterester bliver til ny jord. Den løfter en træt mark.' },
    { id: 'stribe2',  type: 'ting',   navn: 'Blomsterfrø til en stribe mere', kort: 'Blomsterfrø', pris: { moenter: 200 }, art: { name: 'item', params: { kind: 'blomst' } },
      tekst: 'En blomsterstribe mere bag markerne.', siger: 'Blomsterfrø. Så får du en blomsterstribe mere bag markerne.' },
    { id: 'bistade',  type: 'ting',   navn: 'Bistade', pris: { moenter: 350, blade: 5 }, art: { name: 'beehive', params: {} },
      tekst: 'Bierne flytter ind. Klar til Frugthaven.', siger: 'Bistade. Bierne flytter ind og er klar til Frugthaven.' },
    { id: 'regntoej', type: 'outfit', navn: 'Regntøj', pris: { moenter: 150 }, art: { name: 'item', params: { kind: 'regntoej' } },
      tekst: 'Gult regntøj til din landmand.', siger: 'Regntøj til din landmand.' },
    { id: 'biavler',  type: 'outfit', navn: 'Biavlerdragt', pris: { blade: 12 }, art: { name: 'item', params: { kind: 'biavler' } },
      tekst: 'Hvid dragt med slør.', siger: 'Biavlerdragt til din landmand.' }
  ];
  KG.ITEM = {};
  KG.SHOP.forEach(function (i) { KG.ITEM[i.id] = i; });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
