/* ============================================================
   KLØVERGÅRDEN · data/shop.js
   Butikken. Alt koster mønter, kløverblade eller materialer fra gården (V3.03). Intet koster kroner.
   Kunstgødning og sprøjtemidler findes ikke.
     type 'ting'   stilles på gården og har en virkning
     type 'outfit' kan vælges i figurbyggeren (KG.PARTS ... shop:id)
     type 'power'  en powerup mere i kurven. Kan købes igen og igen
     type 'pynt'   kun for udseendets skyld. Står på sin faste plads (sted eller skaerm) eller maler et hus (farve)
   ============================================================ */
(function (KG) {
  'use strict';
  KG.SHOP = [
    { id: 'kompost',  type: 'ting',   navn: 'Kompostbunke', pris: { moenter: 300 }, art: { name: 'compost', params: {} },
      tekst: 'Planterester bliver til ny jord.', siger: 'Kompostbunke. Planterester bliver til ny jord. Den løfter en træt mark.' },
    { id: 'bistade',  type: 'ting',   navn: 'Bistade', pris: { moenter: 900, blade: 3 }, art: { name: 'beehive', params: {} },
      tekst: 'Fuld høst af æbler og jordbær, og honning.', siger: 'Bistade. Bierne bestøver æbletræerne og jordbærrene, så du får fuld høst. Med biavlerdragten kan du tage honningen.' },
    { id: 'hotel',    type: 'ting',   navn: 'Insekthotel', pris: { mat: { trae: 3, kvas: 3 } },   // V3.03: før 800 mønter
      art: { name: 'insect_hotel', params: {} },
      tekst: 'Bor i Skovkanten. Giver kløverblade.', siger: 'Insekthotel. Vilde bier og biller flytter ind i Skovkanten. Det giver kløverblade.' },
    { id: 'regnsky',  type: 'power',  navn: 'Regnsky', pris: { blade: 30 }, art: { name: 'item', params: { kind: 'regnsky' } },
      tekst: 'Alt i et område bliver klar med det samme.', siger: 'Regnsky. Alt, der vokser i et område, bliver klar med det samme.' },
    { id: 'kasse',    type: 'power',  navn: 'Kartoffelkasse', pris: { blade: 2 }, art: { name: 'item', params: { kind: 'kasse' } },
      tekst: 'Ti kartofler lige i laden.', siger: 'Kartoffelkasse. Ti kartofler lige i laden.' },
    { id: 'mariehoens', type: 'power', navn: 'Æske med mariehøns', kort: 'Mariehøns', pris: { blade: 3 }, art: { name: 'ladybug', params: {} },
      tekst: 'Fjerner bladlus på alle marker med det samme.', siger: 'En æske med mariehøns. De spiser bladlusene på alle dine marker.' },
    /* v0.29 (Kaspers ønske 12/12): gårdkatten holder rotter og mus væk fra laden, gårdhunden står vagt mod ræven */
    { id: 'kat', type: 'ting', navn: 'Gårdkat', pris: { moenter: 600 }, art: { name: 'kat', params: {} },
      tekst: 'Bor i laden og holder rotter og mus væk.', siger: 'Gårdkat. Katten bor i laden og jager rotter og mus, så de ikke spiser af kornet.' },
    { id: 'hund', type: 'ting', navn: 'Gårdhund', pris: { moenter: 1000 }, art: { name: 'hund', params: {} },
      tekst: 'Står vagt ved hønsene, når ræven kommer.', siger: 'Gårdhund. Hunden står vagt ved hønsene og jager ræven væk.' },
    { id: 'regntoej', type: 'outfit', navn: 'Regntøj', pris: { moenter: 750 }, art: { name: 'item', params: { kind: 'regntoej' } },
      tekst: 'Gult regntøj til din landmand.', siger: 'Regntøj til din landmand.' },
    { id: 'biavler',  type: 'outfit', navn: 'Biavlerdragt', pris: { blade: 10 }, art: { name: 'item', params: { kind: 'biavler' } },
      tekst: 'Hvid dragt med slør. Med den kan du tage honning fra bistadet.', siger: 'Biavlerdragt til din landmand. Med den kan du tage honningen fra bistadet uden at blive stukket.' },
    /* pynt (v0.7): giver mønterne et formål og gør gården til ens egen. Hver ting har sin plads på gården */
    /* v0.29 (Kaspers ønske 12/12): blomsterkrukkerne ("blomsterbordet") stod oven på møllen. Nu står de meget mindre oppe i hjørnet til venstre for markerne */
    { id: 'krukker', type: 'pynt', navn: 'Blomsterkrukker', kort: 'Krukker', omraade: 'marken', sted: [-1.3, -1.6], k: 0.55, pris: { moenter: 300 }, art: { name: 'pynt', params: { kind: 'krukker' } },
      tekst: 'Blomster ved marken. Bier og sommerfugle kigger forbi.', siger: 'Blomsterkrukker. Bier og sommerfugle kigger forbi.' },
    { id: 'skraemsel', type: 'pynt', navn: 'Fugleskræmsel', omraade: 'marken', sted: [8.6, -1.5], pris: { mat: { halm: 3, trae: 1 } }, art: { name: 'pynt', params: { kind: 'skraemsel' } },
      tekst: 'Står vagt ved marken, så fuglene lader frøene være.', siger: 'Fugleskræmsel. Den står vagt, så fuglene lader frøene være.' },
    { id: 'fuglebad', type: 'pynt', navn: 'Fuglebad', omraade: 'frugthaven', sted: [-1.2, 5.6], pris: { mat: { sten: 6 } }, art: { name: 'pynt', params: { kind: 'fuglebad' } },
      tekst: 'Fuglene drikker og bader. Mange fugle spiser larver.', siger: 'Fuglebad. Fuglene drikker og bader her. Mange fugle spiser larver.' },
    { id: 'baenk', type: 'pynt', navn: 'Bænk', omraade: 'skovkanten', sted: [10.6, 9.4], pris: { mat: { trae: 4 } }, art: { name: 'pynt', params: { kind: 'baenk' } },
      tekst: 'Sæt dig og lyt til fuglene i skovkanten.', siger: 'Bænk. Sæt dig og lyt til fuglene.' },
    /* V3.03 (Kaspers ønske 14/12): pynt, der kun koster halm, træ og sten fra gården. Fugleskræmslet, fuglebadet og bænken koster nu også kun materialer */
    { id: 'halmballer', type: 'pynt', navn: 'Halmballer', omraade: 'marken', sted: [11.6, -1.9], k: 0.8, pris: { mat: { halm: 4 } }, art: { name: 'pynt', params: { kind: 'halmballer' } },
      tekst: 'Store halmballer ved marken. Musene bor i dem, og tårnfalken holder øje.', siger: 'Halmballer. Halmen fra kornet er rullet sammen. Mus bor i dem, og tårnfalken holder øje.' },
    { id: 'braende', type: 'pynt', navn: 'Brændestabel', omraade: 'skovkanten', sted: [-0.3, 8.6], k: 0.8, pris: { mat: { trae: 5 } }, art: { name: 'pynt', params: { kind: 'braende' } },
      tekst: 'Brænde til vinteren. Biller og edderkopper bor mellem stykkerne.', siger: 'Brændestabel. Brænde til vinteren. Biller og edderkopper bor mellem stykkerne.' },
    { id: 'stenbunke', type: 'pynt', navn: 'Stenbunke', omraade: 'frugthaven', sted: [9.4, 6.8], k: 0.8, pris: { mat: { sten: 8 } }, art: { name: 'pynt', params: { kind: 'stenbunke' } },
      tekst: 'En bunke sten i solen. Firben og biller varmer sig her.', siger: 'Stenbunke. Firben og biller varmer sig på stenene i solen.' },
    { id: 'juletrae', type: 'pynt', jul: true, navn: 'Juletræ', omraade: 'marken', sted: [-2.3, 2.9], pris: { moenter: 800 }, art: { name: 'pine', params: { lights: true, seed: 3 } },
      tekst: 'Et juletræ med lys. Står på gården i december.', siger: 'Juletræ med lys. Det står på gården i december.' },
    /* pynt for kløverblade (v0.29, Kaspers afgørelse 12/12). Kun for udseendets skyld. Ingen rigtige penge.
       skaerm: pladsen på Gården ved zoom 1 (andel af halv bredde, y), som husene. farve: maler stuehuset eller laden */
    { id: 'hus_gul', type: 'pynt', navn: 'Gult stuehus', kort: 'Gult hus', farve: { del: 'hus', til: 'gul' }, pris: { blade: 8 }, art: { name: 'house', params: { farve: 'hus_gul' } },
      tekst: 'Gulkalkede mure på stuehuset.', siger: 'Gult stuehus. Murene bliver kalket gule.' },
    { id: 'hus_roed', type: 'pynt', navn: 'Rødt stuehus', kort: 'Rødt hus', farve: { del: 'hus', til: 'roed' }, pris: { blade: 8 }, art: { name: 'house', params: { farve: 'hus_roed' } },
      tekst: 'Rødkalkede mure på stuehuset.', siger: 'Rødt stuehus. Murene bliver kalket røde.' },
    { id: 'hus_blaa', type: 'pynt', navn: 'Blåt stuehus', kort: 'Blåt hus', farve: { del: 'hus', til: 'blaa' }, pris: { blade: 8 }, art: { name: 'house', params: { farve: 'hus_blaa' } },
      tekst: 'Lyseblå mure på stuehuset.', siger: 'Blåt stuehus. Murene bliver lyseblå.' },
    { id: 'lade_blaa', type: 'pynt', navn: 'Blå lade', farve: { del: 'lade', til: 'blaa' }, pris: { blade: 8 }, art: { name: 'barn', params: { farve: 'lade_blaa' } },
      tekst: 'Laden bliver malet blå.', siger: 'Blå lade. Laden bliver malet blå.' },
    { id: 'lade_groen', type: 'pynt', navn: 'Grøn lade', farve: { del: 'lade', til: 'groen' }, pris: { blade: 8 }, art: { name: 'barn', params: { farve: 'lade_groen' } },
      tekst: 'Laden bliver malet grøn.', siger: 'Grøn lade. Laden bliver malet grøn.' },
    { id: 'lade_sort', type: 'pynt', navn: 'Sort lade', farve: { del: 'lade', til: 'sort' }, pris: { blade: 8 }, art: { name: 'barn', params: { farve: 'lade_sort' } },
      tekst: 'Tjæret sort lade, som de gamle lader.', siger: 'Sort lade. Laden bliver tjæret sort, som de gamle lader.' },
    { id: 'stakit', type: 'pynt', navn: 'Hvidt stakit', kort: 'Stakit', omraade: 'gaarden', skaerm: [-0.5, 850], pris: { blade: 5 }, art: { name: 'pynt', params: { kind: 'stakit' } },
      tekst: 'Et hvidt stakit foran stuehuset.', siger: 'Hvidt stakit. Det står foran stuehuset.' },
    /* V3.01 del H: rosenbuen stod foran gårdbutikken (butikken kom midt på Gården i v0.32). Nu står den mellem stuehuset og butikken */
    { id: 'rosenbue', type: 'pynt', navn: 'Rosenbue', omraade: 'gaarden', skaerm: [-0.2, 500], k: 0.75, pris: { blade: 6 }, art: { name: 'pynt', params: { kind: 'rosenbue' } },
      tekst: 'En bue med roser mellem huset og laden.', siger: 'Rosenbue. Roserne klatrer op ad buen.' },
    { id: 'hundehus', type: 'pynt', navn: 'Hundehus', omraade: 'skovkanten', sted: [4.1, 3.0], pris: { blade: 5 }, art: { name: 'pynt', params: { kind: 'hundehus' } },
      tekst: 'Et rødt hundehus ved hønsene.', siger: 'Hundehus. Her kan gårdhunden sove, når den har holdt vagt.' },
    { id: 'kat_sort', type: 'pynt', navn: 'Sort kat', omraade: 'gaarden', skaerm: [-0.5, 760], pris: { blade: 6 }, art: { name: 'kat', params: { col: 'sort' } },
      tekst: 'En sort kat på gården. Den jager også rotter.', siger: 'Sort kat. Den bor på gården og jager også rotter og mus.' },
    { id: 'kat_graa', type: 'pynt', navn: 'Grå kat', omraade: 'gaarden', skaerm: [-0.3, 800], pris: { blade: 6 }, art: { name: 'kat', params: { col: 'graa' } },
      tekst: 'En grå kat ved søen. Den jager også rotter.', siger: 'Grå kat. Den sidder ved søen og jager også rotter og mus.' },
    { id: 'hund_sort', type: 'pynt', navn: 'Sort hund', omraade: 'gaarden', skaerm: [-0.2, 620], pris: { blade: 8 }, art: { name: 'hund', params: { col: 'sort' } },
      tekst: 'En sort hund på gården. Den holder også vagt.', siger: 'Sort hund. Den løber rundt på gården og holder også vagt mod ræven.' },
    { id: 'hund_plet', type: 'pynt', navn: 'Plettet hund', omraade: 'gaarden', skaerm: [0.22, 930], pris: { blade: 8 }, art: { name: 'hund', params: { col: 'plet' } },
      tekst: 'En hvid hund med sorte pletter. Den holder også vagt.', siger: 'Plettet hund. Den er hvid med sorte pletter og holder også vagt mod ræven.' }
  ];
  KG.ITEM = {};
  KG.SHOP.forEach(function (i) { KG.ITEM[i.id] = i; });
  KG.PYNT = KG.SHOP.filter(function (i) { return i.type === 'pynt'; });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
