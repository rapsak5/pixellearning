/* ============================================================
   TANDFEEN · kunde.js
   Hvidmærket: navn, logo og farver for en kunde står KUN her.
   Standard er ingen kunde. Så viser spillet intet kundenavn.

   Eksempel:
   window.KUNDE = {
     navn: 'TANDPLEJEN',                 // vises i et banner under titlen: navnet på første linje, PRÆSENTERER på anden. STORE bogstaver
     praesenterer: 'PRÆSENTERER',        // ordet på anden linje. null = standard
     logo: 'logo.png',                   // valgfrit: sti til kundens logo (PNG eller SVG, gennemsigtig baggrund). Vises op til 52 pixels højt foran navnet.
                                         // En function(ctx){...}, der tegner højst 24x24 pixels, virker også stadig
                                         // Knapfarven: vælg en lys farve. Knapperne står på en mørk nattehimmel
     farver: { knap:'#7ae8d8', knapKant:'#1a6a60', knapLys:'#c8fff4', knapTekst:'#0c2a30' },
     scores: 'https://tandfeen-scores.<konto>.workers.dev',  // adressen på topscorerserveren (server/). Tom = ingen server og ingen netværkskald
     laasBaner: true                     // valgfrit: banerne låses op i rækkefølge. Standard (fra v1.4) er, at alle ni baner er åbne fra start
   };
   ============================================================ */
window.KUNDE = { navn: null, logo: null, praesenterer: null, farver: {}, scores: '' };
