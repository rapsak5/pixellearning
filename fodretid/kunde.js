/* FODRETID I ZOO · kunde.js
   Den eneste fil, der ændres for en kunde. Standard er ingen kunde (hvidmærket).
   navn:         kundens navn, fx 'ZOO'. Vises på skiltet over porten: navnet på første linje, PRÆSENTERER på anden.
   praesenterer: egen tekst på skiltet i stedet for '<NAVN>' og 'PRÆSENTERER', fx 'ZOO PRÆSENTERER'. null = standard.
   logo:         sti til kundens logo (PNG eller SVG, gennemsigtig baggrund) eller null. Vises på skiltet foran navnet, op til 52 pixels højt.
   scores:       adressen på topscorerserveren (server/), fx 'https://fodretid-scores.<konto>.workers.dev'. Tom = ingen server og ingen netværkskald.
   farver:       knap (fyld på de gule knapper), knapKant og knapTekst som '#rrggbb'. Udelad dem, så regner spillet selv kant og tekst ud. */
window.KUNDE = {
  navn: null,
  logo: null,
  praesenterer: null,
  scores: '',
  farver: {knap: null, knapKant: null, knapTekst: null}
};
