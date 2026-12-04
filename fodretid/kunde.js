/* FODRETID I ZOO · kunde.js
   Den eneste fil, der ændres for en kunde. Standard er ingen kunde (hvidmærket).
   navn:         kundens navn, fx 'ZOO'. Vises kun sammen med praesenterer.
   praesenterer: tekst på startskærmen, fx 'ZOO PRÆSENTERER'. null viser ingenting.
                 Er navn sat og praesenterer null, vises '<NAVN> PRÆSENTERER'.
   logo:         sti til kundens logo (PNG eller SVG, gerne gennemsigtig baggrund) eller null. Vises på skiltet over porten, skaleret til højst 36x110 pixels.
   scores:       adressen på topscorerserveren (server/), fx 'https://fodretid-scores.<konto>.workers.dev'. Tom = ingen server og ingen netværkskald.
   farver:       knap (fyld på de gule knapper), knapKant og knapTekst som '#rrggbb'. Udelad dem, så regner spillet selv kant og tekst ud. */
window.KUNDE = {
  navn: null,
  logo: null,
  praesenterer: null,
  scores: '',
  farver: {knap: null, knapKant: null, knapTekst: null}
};
