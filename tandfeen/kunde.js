/* ============================================================
   TANDFEEN · kunde.js
   Hvidmærket: navn, logo og farver for en kunde står KUN her.
   Standard er ingen kunde. Så viser spillet intet kundenavn.

   Eksempel:
   window.KUNDE = {
     navn: 'TANDPLEJEN',                 // vises som "<navn> PRÆSENTERER" på startskærmen. STORE bogstaver
     praesenterer: 'PRÆSENTERER',        // ordet efter navnet. null = standard
     logo: null,                         // valgfrit: function(ctx){...} der tegner et logo på højst 24x24 pixels foran navnet
     farver: { knap:'#7ae8d8', knapKant:'#1a6a60', knapLys:'#c8fff4', knapTekst:'#0c2a30' },
     scores: 'https://tandfeen-scores.<konto>.workers.dev'   // adressen på topscorerserveren (server/). Tom = ingen server og ingen netværkskald
   };
   ============================================================ */
window.KUNDE = { navn: null, logo: null, praesenterer: null, farver: {}, scores: '' };
