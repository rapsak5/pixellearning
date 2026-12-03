// Kend Dyrene: skaerme og spillogik. En faelles motor for alle disketter. Indholdet ligger i data.js.
(function () {
  var KD = window.KD;
  KD.TEST = /[?&]test=1/.test(location.search);
  var RUNDE = 5;            // opgaver pr. runde
  var HINT_EFTER = 2;       // forkerte svar, foer det rigtige dyr vinker
  var GEM = 'kenddyrene_v1';

  function $(id) { return document.getElementById(id); }
  function dyr(id) { for (var i = 0; i < KD.DYR.length; i++) if (KD.DYR[i].id === id) return KD.DYR[i]; return null; }
  function bland(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function tilf(a, b) { return a + Math.random() * (b - a); }
  function pulje(disk) { return KD.DYR.filter(function (d) { return d.disketter.indexOf(disk) > -1; }); }

  // ---------- indstillinger (gemmes kun paa enheden) ----------
  var ind = { lyd: 1, antal: 3, auto: 1 };
  try { var g = JSON.parse(localStorage.getItem(GEM) || '{}'); ['lyd', 'antal', 'auto'].forEach(function (k) { if (typeof g[k] === 'number') ind[k] = g[k]; }); } catch (e) {}
  if ([3, 4, 6].indexOf(ind.antal) < 0) ind.antal = 3;
  function gem() { try { localStorage.setItem(GEM, JSON.stringify(ind)); } catch (e) {} }
  KD.lyd.sluk(!ind.lyd);

  // ---------- tilstand ----------
  // status: START, HOME, PROMPT, WAIT, WRONG, CORRECT, NEXT, SUMMARY, LEARN
  var S = KD.S = { status: 'START', tilstand: 'find', diskette: null, spurgt: [], nr: 0, rigtige: 0, maal: null, valg: [], pladser: [],
    levested: null, forsoeg: 0, q: 0, tale: 0, pause: false, timer: null };
  KD.ind = ind;

  function nyQ() { S.q++; clearTimeout(S.timer); }

  // Al tale gaar herigennem. Tilbagekaldet koerer kun, hvis intet nyt er sket imens.
  function tal(liste, efter) {
    var q = S.q, t = ++S.tale;
    $('tavle').classList.add('taler');
    return KD.lyd.sig(liste).then(function () {
      if (t === S.tale) $('tavle').classList.remove('taler');
      if (q !== S.q || t !== S.tale || S.pause) return;
      if (efter) efter();
    });
  }

  function baggrund(levested) {
    var bg = $('bg');
    if (levested) { bg.style.backgroundImage = 'url(' + KD.ASSETS + '03_backgrounds/' + levested + '.png)'; bg.classList.add('billede'); }
    else { bg.style.backgroundImage = ''; bg.classList.remove('billede'); }
  }

  function vis(skaerm) {
    $('app').dataset.skaerm = skaerm;
    $('hjem').hidden = skaerm !== 'hjem';
    $('spil').hidden = skaerm !== 'spil';
    $('slut').hidden = true; $('kort').hidden = true;
  }

  function maerke(navn) {
    var m = $('maerke');
    if (!navn) { m.hidden = true; return; }
    m.hidden = true; m.src = KD.ASSETS + '06_feedback/' + navn + '.svg'; void m.offsetWidth; m.hidden = false;
  }

  // ---------- hjem ----------
  function bygHjem() {
    var h = '', s = '';
    KD.DISKETTER.forEach(function (k) {
      var src = KD.ASSETS + '05_floppy_disks/' + k.id + '.svg';
      if (k.aktiv) h += '<button class="diskette" role="listitem" data-disk="' + k.id + '" aria-label="' + k.navn + '"><img src="' + src + '" alt=""></button>';
      else s += '<img src="' + src + '" alt="' + k.navn + ', kommer senere">';
    });
    $('disketter').innerHTML = h; $('senere').innerHTML = s;
    Array.prototype.forEach.call(document.querySelectorAll('.diskette'), function (b) {
      b.addEventListener('click', function () { vaelgDiskette(b.dataset.disk); });
    });
  }

  function visHjem(velkomst) {
    nyQ(); KD.lyd.stop();
    S.status = 'HOME'; S.diskette = null;
    vis('hjem'); baggrund('blomsterengen'); maerke(null);
    Array.prototype.forEach.call(document.querySelectorAll('.diskette'), function (b) { b.classList.remove('valgt'); });
    tal(velkomst ? [KD.replik('welcome'), KD.replik('choose_category')] : [KD.replik('choose_category')]);
  }

  function vaelgDiskette(id) {
    if (S.status !== 'HOME') return;
    var k = KD.DISKETTER.filter(function (x) { return x.id === id && x.aktiv; })[0];
    if (!k) return;
    S.diskette = id; S.tilstand = 'find';
    startRunde([KD.disknavn(k)]);
  }

  // ---------- find dyret ----------
  function startRunde(foer) {
    S.spurgt = []; S.nr = 0; S.rigtige = 0; S.tilstand = 'find';
    vis('spil');
    $('skiftbillede').src = KD.ASSETS + '04_buttons/laer.svg';
    $('skift').setAttribute('aria-label', 'Lær dyrene at kende');
    $('blade').hidden = false;
    nyOpgave(foer);
  }

  function nyOpgave(foer) {
    nyQ();
    var p = pulje(S.diskette);
    var n = Math.min(ind.antal, p.length);
    var rest = p.filter(function (d) { return S.spurgt.indexOf(d.id) < 0; });
    if (S.nr >= RUNDE || !rest.length || n < 2) return slut();
    var maal = bland(rest)[0];
    // Find et levested, hvor baade maaldyret og nok andre dyr hoerer hjemme. Ellers neutral baggrund.
    var sted = null, naboer = [];
    bland(maal.levesteder).forEach(function (l) {
      if (!KD.LEVESTEDER[l]) return;
      var liste = p.filter(function (d) { return d.id !== maal.id && d.levesteder.indexOf(l) > -1; });
      if (liste.length > naboer.length) { sted = l; naboer = liste; }
    });
    var andre;
    if (naboer.length >= n - 1) andre = bland(naboer).slice(0, n - 1);
    else { sted = null; andre = bland(p.filter(function (d) { return d.id !== maal.id; })).slice(0, n - 1); }
    S.maal = maal.id; S.levested = sted; S.forsoeg = 0;
    S.valg = bland([maal].concat(andre)).map(function (d) { return d.id; });
    S.pladser = S.valg.map(function () { return { dx: tilf(-4, 4), dy: tilf(-5, 5), rot: tilf(-3, 3) }; });
    tegnOpgave();
    S.status = 'PROMPT';
    KD.lyd.hentFrem([KD.rigtigt(maal)]);
    sigOpgave(foer);
  }

  function tegnOpgave() {
    var v = $('valg'), maal = dyr(S.maal);
    baggrund(S.levested); maerke(null);
    $('naeste').hidden = true;
    $('tavletekst').textContent = 'Find ' + maal.bestemt;
    v.className = 'valg'; v.dataset.n = S.valg.length; v.scrollTop = 0;
    v.innerHTML = S.valg.map(function (id, i) {
      var d = dyr(id), pl = S.pladser[i];
      return '<button class="dyr" data-dyr="' + id + '" aria-label="' + d.navn + '" style="--dx:' + pl.dx.toFixed(1) + '%;--dy:' + pl.dy.toFixed(1) + '%;--rot:' + pl.rot.toFixed(1) + 'deg">' +
        '<img src="' + KD.ASSETS + d.hel + '" alt=""></button>';
    }).join('');
    Array.prototype.forEach.call(v.children, function (b) { b.addEventListener('click', function () { tryk(b.dataset.dyr, b); }); });
    tegnBlade();
  }

  function tegnBlade() {
    var h = '';
    for (var i = 0; i < RUNDE; i++) h += '<span class="blad' + (i < S.rigtige ? ' fuld' : '') + '"></span>';
    $('blade').innerHTML = h;
  }

  function sigOpgave(foer) {
    tal((foer || []).concat([KD.spoerg(dyr(S.maal))]), function () { if (S.status === 'PROMPT') S.status = 'WAIT'; });
  }

  function tryk(id, knap) {
    if (S.tilstand === 'laer') return visKort(id);
    if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;   // et svar ad gangen
    var maal = dyr(S.maal);
    if (id === S.maal) {
      S.status = 'CORRECT'; S.rigtige++; S.nr++; S.spurgt.push(id);
      $('valg').classList.add('svaret');
      Array.prototype.forEach.call($('valg').children, function (b) { b.classList.remove('vink'); });
      knap.classList.add('rigtig');
      knap.insertAdjacentHTML('beforeend', '<span class="navn">' + maal.navn + '</span>');
      maerke('rigtigt'); tegnBlade();
      $('live').textContent = 'Rigtigt. Det er ' + maal.ubestemt + '.';
      var klip = [KD.rigtigt(maal)];
      if (maal.dyrelyd) klip.push({ tekst: '', klip: maal.dyrelyd });
      tal(klip, function () {
        if (ind.auto) { var q = S.q; S.timer = setTimeout(function () { if (q === S.q && !S.pause) nyOpgave(); }, KD.TEST ? 10 : 900); }
        else { S.status = 'NEXT'; $('naeste').hidden = false; }
      });
    } else {
      S.status = 'WRONG'; S.forsoeg++;
      knap.classList.remove('forkert'); void knap.offsetWidth; knap.classList.add('forkert', 'proevet');
      maerke('ikke_helt_rigtigt');
      $('live').textContent = 'Ikke helt rigtigt. Prøv igen.';
      var hint = S.forsoeg >= HINT_EFTER;
      tal([KD.replik(S.forsoeg % 2 ? 'wrong_01' : 'wrong_02')], function () {
        maerke(null);
        if (hint) { var m = document.querySelector('.dyr[data-dyr="' + S.maal + '"]'); if (m) m.classList.add('vink'); }
        S.status = 'PROMPT';
        sigOpgave(hint ? [KD.replik('hint')] : []);
      });
    }
  }

  function slut() {
    nyQ();
    S.status = 'SUMMARY';
    maerke(null); $('slut').hidden = false;
    tal([KD.replik('round_complete')]);
  }

  // ---------- laer dyrene at kende ----------
  function visLaer() {
    nyQ(); KD.lyd.stop();
    S.tilstand = 'laer'; S.status = 'LEARN';
    baggrund(null); maerke(null);
    $('naeste').hidden = true; $('blade').hidden = true;
    $('skiftbillede').src = KD.ASSETS + '04_buttons/find.svg';
    $('skift').setAttribute('aria-label', 'Find dyret');
    $('tavletekst').textContent = 'Tryk på et dyr';
    var v = $('valg');
    v.className = 'valg laer'; delete v.dataset.n; v.scrollTop = 0;
    v.innerHTML = pulje(S.diskette).map(function (d) {
      return '<button class="dyr" data-dyr="' + d.id + '" aria-label="' + d.navn + '"><img src="' + KD.ASSETS + d.hel + '" alt="" loading="lazy"></button>';
    }).join('');
    Array.prototype.forEach.call(v.children, function (b) { b.addEventListener('click', function () { visKort(b.dataset.dyr); }); });
    tal([KD.replik('learn')]);
  }

  function visKort(id) {
    var d = dyr(id);
    $('kortbillede').src = KD.ASSETS + d.portraet;
    $('kortbillede').alt = d.navn;
    $('kortnavn').textContent = d.navn;
    $('kort').hidden = false;
    tal([KD.navn(d)]);
  }

  // ---------- indstillinger (virker ogsaa som pause) ----------
  function tegnIndst() {
    Array.prototype.forEach.call(document.querySelectorAll('.valgknapper'), function (gr) {
      Array.prototype.forEach.call(gr.children, function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.v) === ind[gr.dataset.ind])); });
    });
    $('lydstatus').textContent = KD.lyd.harIsabella()
      ? 'Oplæsning: Isabella (færdige lydfiler).'
      : 'Oplæsning: enhedens egen danske stemme, hvis den har en. Isabella-filerne mangler.';
  }
  function aabnIndst() { S.pause = true; clearTimeout(S.timer); KD.lyd.stop(); tegnIndst(); $('indst').hidden = false; }
  function lukIndst() {
    $('indst').hidden = true; S.pause = false;
    if (S.status === 'HOME') tal([KD.replik('choose_category')]);
  }

  // ---------- knapper ----------
  function bind() {
    $('startknap').addEventListener('click', function () { KD.lyd.laasOp(); $('start').hidden = true; visHjem(true); });
    $('hjemknap').addEventListener('click', function () { visHjem(false); });
    $('sluthjem').addEventListener('click', function () { visHjem(false); });
    $('igen').addEventListener('click', function () { $('slut').hidden = true; startRunde(); });
    $('naeste').addEventListener('click', function () { if (S.status === 'NEXT') nyOpgave(); });
    $('tavle').addEventListener('click', function () {
      if (S.tilstand === 'laer') return tal([KD.replik('learn')]);
      if (S.status === 'WAIT' || S.status === 'PROMPT') { S.status = 'PROMPT'; sigOpgave(); }
    });
    $('skift').addEventListener('click', function () { if (S.tilstand === 'laer') startRunde(); else visLaer(); });
    $('kortknap').addEventListener('click', function () { $('kort').hidden = true; KD.lyd.stop(); });
    $('aabn-indst').addEventListener('click', aabnIndst);
    $('lukindst').addEventListener('click', lukIndst);
    Array.prototype.forEach.call(document.querySelectorAll('.valgknapper button'), function (b) {
      b.addEventListener('click', function () {
        var k = b.parentNode.dataset.ind; ind[k] = Number(b.dataset.v); gem();
        if (k === 'lyd') KD.lyd.sluk(!ind.lyd);
        tegnIndst();
      });
    });
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#app')) e.preventDefault(); });
  }

  bygHjem(); bind(); baggrund(null);
  KD.dyr = dyr; KD.pulje = pulje;
})();
