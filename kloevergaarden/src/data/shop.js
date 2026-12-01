/* ============================================================
   KLØVERGÅRDEN · data/shop.js
   Butikken. Alt koster mønter eller kløverblade. Intet koster kroner.
   Kunstgødning og sprøjtemidler findes ikke.
     type 'ting'   stilles på gården og har en virkning
     type 'outfit' kan vælges i figurbyggeren (KG.PARTS ... shop:id)
     type 'power'  en powerup mere i kurven. Kan købes igen og igen
   ============================================================ */
(function (KG) {
  'use strict';
  KG.SHOP = [
    { id: 'kompost',  type: 'ting',   navn: 'Kompostbunke', pris: { moenter: 300 }, art: { name: 'compost', params: {} },
      tekst: 'Planterester bliver til ny jord.', siger: 'Kompostbunke. Planterester bliver til ny jord. Den løfter en træt mark.' },
    { id: 'bistade',  type: 'ting',   navn: 'Bistade', pris: { moenter: 900, blade: 3 }, art: { name: 'beehive', params: {} },
      tekst: 'Bierne giver fuld høst af æbler og jordbær.', siger: 'Bistade. Bierne bestøver æbletræerne og jordbærrene, så du får fuld høst.' },
    { id: 'hotel',    type: 'ting',   navn: 'Insekthotel', pris: { moenter: 800 }, art: { name: 'insect_hotel', params: {} },
      tekst: 'Bor i Skovkanten. Giver kløverblade.', siger: 'Insekthotel. Vilde bier og biller flytter ind i Skovkanten. Det giver kløverblade.' },
    { id: 'regnsky',  type: 'power',  navn: 'Regnsky', pris: { blade: 3 }, art: { name: 'item', params: { kind: 'regnsky' } },
      tekst: 'Alt i et område bliver klar med det samme.', siger: 'Regnsky. Alt, der vokser i et område, bliver klar med det samme.' },
    { id: 'kasse',    type: 'power',  navn: 'Kartoffelkasse', pris: { blade: 2 }, art: { name: 'item', params: { kind: 'kasse' } },
      tekst: 'Ti kartofler, der sælges med det samme.', siger: 'Kartoffelkasse. Ti kartofler, der sælges med det samme.' },
    { id: 'regntoej', type: 'outfit', navn: 'Regntøj', pris: { moenter: 750 }, art: { name: 'item', params: { kind: 'regntoej' } },
      tekst: 'Gult regntøj til din landmand.', siger: 'Regntøj til din landmand.' },
    { id: 'biavler',  type: 'outfit', navn: 'Biavlerdragt', pris: { blade: 10 }, art: { name: 'item', params: { kind: 'biavler' } },
      tekst: 'Hvid dragt med slør.', siger: 'Biavlerdragt til din landmand.' }
  ];
  KG.ITEM = {};
  KG.SHOP.forEach(function (i) { KG.ITEM[i.id] = i; });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
