/* FODRETID I ZOO · kunde.js
   Den eneste fil, der ændres for en kunde. Standard er ingen kunde (hvidmærket).
   navn:         kundens navn, fx 'ZOO'. Vises kun sammen med praesenterer.
   praesenterer: tekst på startskærmen, fx 'ZOO PRÆSENTERER'. null viser ingenting.
                 Er navn sat og praesenterer null, vises '<NAVN> PRÆSENTERER'.
   logo:         sti til et lille billede (højst 48 pixels højt) eller null. Vises øverst til venstre på startskærmen.
   farver:       knap (fyld på de gule knapper), knapKant og knapTekst som '#rrggbb'. Udelad dem, så regner spillet selv kant og tekst ud. */
window.KUNDE = {
  navn: null,
  logo: null,
  praesenterer: null,
  farver: {knap: null, knapKant: null, knapTekst: null}
};
