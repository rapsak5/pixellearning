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
    { id: 'regnsky',  type: 'power',  navn: 'Regnsky', pris: { blade: 30 }, art: { name: 'item', params: { kind: 'regnsky' } },
      tekst: 'Alt i et område bliver klar med det samme.', siger: 'Regnsky. Alt, der vokser i et område, bliver klar med det samme.' },
    { id: 'kasse',    type: 'power',  navn: 'Kartoffelkasse', pris: { blade: 2 }, art: { name: 'item', params: { kind: 'kasse' } },
      tekst: 'Ti kartofler lige i laden.', siger: 'Kartoffelkasse. Ti kartofler lige i laden.' },
    { id: 'mariehoens', type: 'power', navn: 'Æske med mariehøns', kort: 'Mariehøns', pris: { blade: 3 }, art: { name: 'ladybug', params: {} },
      tekst: 'Fjerner bladlus på alle marker med det samme.', siger: 'En æske med mariehøns. De spiser bladlusene på alle dine marker.' },
    { id: 'regntoej', type: 'outfit', navn: 'Regntøj', pris: { moenter: 750 }, art: { name: 'item', params: { kind: 'regntoej' } },
      tekst: 'Gult regntøj til din landmand.', siger: 'Regntøj til din landmand.' },
    { id: 'biavler',  type: 'outfit', navn: 'Biavlerdragt', pris: { blade: 10 }, art: { name: 'item', params: { kind: 'biavler' } },
      tekst: 'Hvid dragt med slør.', siger: 'Biavlerdragt til din landmand.' },
    /* pynt (v0.7): giver mønterne et formål og gør gården til ens egen. Hver ting har sin plads på gården */
    /* v0.29 (Kaspers ønske 12/12): blomsterkrukkerne ("blomsterbordet") stod oven på møllen. Nu står de meget mindre oppe i hjørnet til venstre for markerne */
    { id: 'krukker', type: 'pynt', navn: 'Blomsterkrukker', kort: 'Krukker', omraade: 'marken', sted: [-1.3, -1.6], k: 0.55, pris: { moenter: 300 }, art: { name: 'pynt', params: { kind: 'krukker' } },
      tekst: 'Blomster ved marken. Bier og sommerfugle kigger forbi.', siger: 'Blomsterkrukker. Bier og sommerfugle kigger forbi.' },
    { id: 'skraemsel', type: 'pynt', navn: 'Fugleskræmsel', omraade: 'marken', sted: [8.6, -1.5], pris: { moenter: 600 }, art: { name: 'pynt', params: { kind: 'skraemsel' } },
      tekst: 'Står vagt ved marken, så fuglene lader frøene være.', siger: 'Fugleskræmsel. Den står vagt, så fuglene lader frøene være.' },
    { id: 'fuglebad', type: 'pynt', navn: 'Fuglebad', omraade: 'frugthaven', sted: [-1.2, 5.6], pris: { moenter: 900 }, art: { name: 'pynt', params: { kind: 'fuglebad' } },
      tekst: 'Fuglene drikker og bader. Mange fugle spiser larver.', siger: 'Fuglebad. Fuglene drikker og bader her. Mange fugle spiser larver.' },
    { id: 'baenk', type: 'pynt', navn: 'Bænk', omraade: 'skovkanten', sted: [3.4, 7.4], pris: { moenter: 1200 }, art: { name: 'pynt', params: { kind: 'baenk' } },
      tekst: 'Sæt dig og lyt til fuglene i skovkanten.', siger: 'Bænk. Sæt dig og lyt til fuglene.' },
    { id: 'juletrae', type: 'pynt', jul: true, navn: 'Juletræ', omraade: 'marken', sted: [-2.3, 2.9], pris: { moenter: 800 }, art: { name: 'pine', params: { lights: true, seed: 3 } },
      tekst: 'Et juletræ med lys. Står på gården i december.', siger: 'Juletræ med lys. Det står på gården i december.' }
  ];
  KG.ITEM = {};
  KG.SHOP.forEach(function (i) { KG.ITEM[i.id] = i; });
  KG.PYNT = KG.SHOP.filter(function (i) { return i.type === 'pynt'; });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
