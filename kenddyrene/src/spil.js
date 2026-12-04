// Kend Dyrene: skaerme og spillogik. En faelles motor for alle disketter. Indholdet ligger i data.js.
(function () {
  var KD = window.KD;
  KD.TEST = /[?&]test=1/.test(location.search);
  var RUNDE = 5;            // opgaver pr. runde, naar der vises 3, 4 eller 6 dyr
  var HINT_EFTER = 2;       // forkerte svar, foer det rigtige dyr vinker
  var GEM = 'kenddyrene_v1';

  function $(id) { return document.getElementById(id); }
  function dyr(id) { for (var i = 0; i < KD.DYR.length; i++) if (KD.DYR[i].id === id) return KD.DYR[i]; return null; }
  function bland(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function tilf(a, b) { return a + Math.random() * (b - a); }
  // <img> til et dyr: WebP til visning, PNG som reserve. Nye tegninger har selv deres cremefarvede kant.
  function img(sti, ekstra) {
    var g = KD.GRAFIK && KD.GRAFIK[sti], ny = KD.nyGrafik(sti);
    return '<img src="' + KD.billede(sti) + '"' + (g && g.run ? ' data-png="' + KD.ASSETS + sti + '" onerror="if(this.dataset.png){this.src=this.dataset.png;this.removeAttribute(\'data-png\')}"' : '') +
      ' class="' + (ny ? 'ny' : 'gl') + '" alt=""' + (ekstra || '') + '>';
  }
  // Et dyr kan spoerges efter, naar Isabella har sagt spoergsmaalet ("Find krondyret"). Dyr uden lyd (fx nye arter)
  // vises stadig i opgaverne, i finalen og i Laer, men er aldrig det dyr, barnet skal finde.
  function kanSpoerges(d) {
    if (!KD.lyd.harIsabella()) return true;
    return !!KD.LYDFILER[KD.spoerg(d).klip];
  }
  KD.kanSpoerges = kanSpoerges;
  function pulje(disk) { return KD.DYR.filter(function (d) { return d.disketter.indexOf(disk) > -1; }); }

  // ---------- indstillinger (gemmes kun paa enheden) ----------
  // antal: dyr pr. opgave. finale: til slut staar alle diskettens dyr i scenen, og man finder rundens dyr igen.
  // sprog: da, en eller de. Styrer replikker, lydfiler og tekst paa skaermen.
  var ind = { lyd: 1, antal: 3, auto: 1, finale: 1, sprog: 'da' };
  try { var g = JSON.parse(localStorage.getItem(GEM) || '{}'); ['lyd', 'antal', 'auto', 'finale'].forEach(function (k) { if (typeof g[k] === 'number') ind[k] = g[k]; }); if (typeof g.sprog === 'string') ind.sprog = g.sprog; } catch (e) {}
  if ([3, 4, 6].indexOf(ind.antal) < 0) ind.antal = 3;
  var sp = /[?&]sprog=(da|en|de)/.exec(location.search); if (sp) ind.sprog = sp[1];
  if (!KD.SPROGLISTE.some(function (x) { return x.id === ind.sprog; })) ind.sprog = 'da';
  KD.SPROG = ind.sprog;
  function gem() { try { localStorage.setItem(GEM, JSON.stringify(ind)); } catch (e) {} }
  KD.lyd.sluk(!ind.lyd);

  // ---------- tilstand ----------
  // status: START, HOME, PROMPT, WAIT, WRONG, CORRECT, NEXT, SUMMARY, LEARN
  var S = KD.S = { status: 'START', tilstand: 'find', diskette: null, spurgt: [], nr: 0, rigtige: 0, maal: null, valg: [], pladser: [],
    levested: null, forsoeg: 0, q: 0, tale: 0, pause: false, timer: null, scene: false, finale: false, finaleListe: null, runde: RUNDE };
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
    if (levested) {
      var g = KD.GRAFIK && KD.GRAFIK['03_backgrounds/' + levested + '.png'];   // v0.2-baggrunde har en WebP til visning
      bg.style.backgroundImage = 'url(' + KD.ASSETS + (g && g.run ? g.run : '03_backgrounds/' + levested + '.png') + ')'; bg.classList.add('billede');
    }
    else { bg.style.backgroundImage = ''; bg.classList.remove('billede'); }
  }

  function vis(skaerm) {
    $('app').dataset.skaerm = skaerm;
    $('hjem').hidden = skaerm !== 'hjem';
    $('spil').hidden = skaerm !== 'spil';
    $('slut').hidden = true; $('kort').hidden = true;
  }

  // I scenen saettes maerket i den modsatte side af det dyr, der blev trykket paa
  function maerke(navn, knap) {
    var m = $('maerke');
    if (!navn) { m.hidden = true; return; }
    if (knap && S.scene) {
      var r = knap.getBoundingClientRect(), tilV = r.left + r.width / 2 > window.innerWidth / 2;
      m.classList.toggle('tilvenstre', tilV); m.classList.toggle('tilhoejre', !tilV);
    }
    m.hidden = true; m.src = KD.ASSETS + '06_feedback/' + navn + '.svg'; void m.offsetWidth; m.hidden = false;
  }

  // ---------- hjem ----------
  function bygHjem() {
    var h = '', s = '';
    KD.DISKETTER.forEach(function (k) {
      var src = KD.ASSETS + '05_floppy_disks/' + (KD.SPROG === 'da' ? '' : KD.SPROG + '/') + k.id + '.svg';   // disketterne har tekst paa sproget
      if (k.aktiv) h += '<button class="diskette" role="listitem" data-disk="' + k.id + '" aria-label="' + KD.disknavnTekst(k) + '"><img src="' + src + '" alt=""></button>';
      else s += '<img src="' + src + '" alt="' + KD.disknavnTekst(k) + '">';
    });
    $('disketter').innerHTML = h; $('senere').innerHTML = s;
    Array.prototype.forEach.call(document.querySelectorAll('.diskette'), function (b) {
      b.addEventListener('click', function () { vaelgDiskette(b.dataset.disk); });
    });
  }

  function visHjem(velkomst) {
    nyQ(); KD.lyd.stop();
    S.status = 'HOME'; S.diskette = null; S.scene = false; S.finale = false;
    vis('hjem'); baggrund('blomsterengen'); maerke(null);
    Array.prototype.forEach.call(document.querySelectorAll('.diskette'), function (b) { b.classList.remove('valgt'); });
    tal(velkomst ? [KD.replik('welcome'), KD.replik('choose_category')] : [KD.replik('choose_category')]);
  }

  function vaelgDiskette(id) {
    if (S.status !== 'HOME') return;
    var k = KD.DISKETTER.filter(function (x) { return x.id === id && x.aktiv; })[0];
    if (!k) return;
    S.diskette = id; S.tilstand = 'find';
    pulje(id).forEach(function (d) { var b = new Image(); b.src = KD.billede(d.hel); });   // hent diskettens dyr i forvejen
    startRunde([KD.disknavn(k)]);
  }

  // ---------- find dyret ----------
  function startRunde(foer) {
    S.spurgt = []; S.nr = 0; S.rigtige = 0; S.tilstand = 'find';
    vis('spil');
    $('skiftbillede').src = KD.ASSETS + '04_buttons/laer.svg';
    $('skift').setAttribute('aria-label', 'Lær dyrene at kende');
    $('blade').hidden = false;
    S.scene = false; S.finale = false; S.finaleListe = null; S.runde = RUNDE;
    $('spil').classList.remove('scene');
    nyOpgave(foer);
  }

  function nyOpgave(foer) {
    nyQ();
    if (S.scene) return nySceneOpgave(foer);
    var p = pulje(S.diskette);
    var n = Math.min(ind.antal, p.length);
    var rest = p.filter(function (d) { return S.spurgt.indexOf(d.id) < 0 && kanSpoerges(d); });
    if (S.nr >= S.runde || !rest.length || n < 2) return slut();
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

  // ---------- finalen: alle diskettens dyr i en naturscene ----------
  // Rundens dyr spoerges igen. Er der faerre end tre af dem i scenen, fyldes op med andre dyr fra scenen.
  function startFinale() {
    var sc = KD.SCENER[S.diskette];
    nyQ();
    S.scene = true; S.finale = true;
    $('spil').classList.add('scene');
    S.valg = sc.dyr.map(function (r) { return r[0]; });
    S.pladser = sc.dyr.map(function (r) { return { x: r[1], y: r[2], vend: !!r[3] }; });
    S.levested = sc.baggrund;
    var liste = S.spurgt.filter(function (id) { return S.valg.indexOf(id) > -1; });
    var kan = S.valg.filter(function (id) { return kanSpoerges(dyr(id)); });
    bland(kan).forEach(function (id) { if (liste.length < Math.min(3, kan.length) && liste.indexOf(id) < 0) liste.push(id); });
    S.finaleListe = bland(liste);
    S.spurgt = []; S.nr = 0; S.rigtige = 0; S.runde = S.finaleListe.length;
    tegnBlade();        // bladene fylder i hoejden, saa de skal vaere der, foer scenen maales
    tegnScene();
    $('live').textContent = KD.replik('finale').tekst;
    nySceneOpgave([KD.replik('finale')]);
  }

  function nySceneOpgave(foer) {
    var rest = (S.finaleListe || S.valg).filter(function (id) { return S.spurgt.indexOf(id) < 0; });
    if (!rest.length) return slut();
    S.maal = bland(rest)[0]; S.forsoeg = 0;
    var v = $('valg');
    v.classList.remove('svaret'); maerke(null); $('naeste').hidden = true;
    Array.prototype.forEach.call(v.children, function (b) {
      b.classList.remove('rigtig', 'forkert', 'proevet', 'vink');
      var n = b.querySelector('.navn'); if (n) n.remove();
      b.classList.toggle('fundet', S.spurgt.indexOf(b.dataset.dyr) > -1);
    });
    $('tavletekst').textContent = KD.tavle(dyr(S.maal));
    tegnBlade();
    laegScene();        // tavlen kan have faaet en linje mere, saa scenen maales igen med det samme
    S.status = 'PROMPT';
    KD.lyd.hentFrem([KD.rigtigt(dyr(S.maal))]);
    sigOpgave(foer);
  }

  function tegnScene() {
    var v = $('valg');
    baggrund(S.levested); maerke(null);
    v.className = 'valg scene'; delete v.dataset.n; v.scrollTop = 0;
    v.innerHTML = S.valg.map(function (id, i) {
      var d = dyr(id);
      return '<button class="dyr' + (S.pladser[i].vend ? ' vend' : '') + '" data-dyr="' + id + '" aria-label="' + KD.dnavn(d) + '">' + img(d.hel) + '</button>';
    }).join('');
    Array.prototype.forEach.call(v.children, function (b) { b.addEventListener('click', function () { tryk(b.dataset.dyr, b); }); });
    laegScene();
  }

  // Regner pladser og stoerrelser ud i pixels. Paa tvaers bruges scenens egne pladser, paa hoejkant et gitter.
  var FAKTOR = { kaempe: 1.5, stor: 1.3, mellem: 1, lille: 0.84, mini: 0.74 };
  function laegScene() {
    var v = $('valg');
    if (!S.scene || !v.classList.contains('scene')) return;
    var W = v.clientWidth, H = v.clientHeight, n = S.valg.length, hoej = H > W * 1.05;
    var kol = n <= 4 ? 2 : 3, raekker = Math.ceil(n / kol);
    var B = hoej ? Math.min(W / kol, H / raekker) * 0.8 : (n <= 4 ? Math.min(H * 0.46, W * 0.2) : Math.min(H * 0.33, W * 0.125));
    Array.prototype.forEach.call(v.children, function (b, i) {
      var d = dyr(S.valg[i]), pl = S.pladser[i];
      var x = pl.x, y = pl.y, st = B * (hoej ? Math.min(FAKTOR[d.str], 1.05) : FAKTOR[d.str]);
      if (hoej) { x = ((i % kol) + 0.5) / kol * 100; y = (Math.floor(i / kol) + 0.96) / raekker * 100; }
      st = Math.max(64, Math.round(st));
      var left = Math.min(Math.max(0, x / 100 * W - st / 2), W - st), top = Math.min(Math.max(0, y / 100 * H - st), H - st);
      b.style.width = b.style.height = st + 'px';
      b.style.left = Math.round(left) + 'px'; b.style.top = Math.round(top) + 'px';
      b.style.zIndex = String(10 + Math.round(y));
    });
  }
  window.addEventListener('resize', laegScene);
  if (window.ResizeObserver) new ResizeObserver(laegScene).observe($('valg'));

  function tegnOpgave() {
    var v = $('valg'), maal = dyr(S.maal);
    baggrund(S.levested); maerke(null);
    $('naeste').hidden = true;
    $('tavletekst').textContent = KD.tavle(maal);
    v.className = 'valg'; v.dataset.n = S.valg.length; v.scrollTop = 0;
    v.innerHTML = S.valg.map(function (id, i) {
      var d = dyr(id), pl = S.pladser[i];
      return '<button class="dyr" data-dyr="' + id + '" aria-label="' + KD.dnavn(d) + '" style="--dx:' + pl.dx.toFixed(1) + '%;--dy:' + pl.dy.toFixed(1) + '%;--rot:' + pl.rot.toFixed(1) + 'deg">' +
        img(d.hel) + '</button>';
    }).join('');
    Array.prototype.forEach.call(v.children, function (b) { b.addEventListener('click', function () { tryk(b.dataset.dyr, b); }); });
    tegnBlade();
  }

  function tegnBlade() {
    var h = '';
    for (var i = 0; i < S.runde; i++) h += '<span class="blad' + (i < S.rigtige ? ' fuld' : '') + '"></span>';
    $('blade').innerHTML = h;
  }

  function sigOpgave(foer) {
    tal((foer || []).concat([KD.spoerg(dyr(S.maal))]), function () { if (S.status === 'PROMPT') S.status = 'WAIT'; });
  }

  function tryk(id, knap) {
    if (S.tilstand === 'laer') return visKort(id);
    if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;   // et svar ad gangen
    if (S.scene && id !== S.maal && S.spurgt.indexOf(id) > -1) return;   // allerede fundet
    var maal = dyr(S.maal);
    if (id === S.maal) {
      S.status = 'CORRECT'; S.rigtige++; S.nr++; S.spurgt.push(id);
      $('valg').classList.add('svaret');
      Array.prototype.forEach.call($('valg').children, function (b) { b.classList.remove('vink'); });
      knap.classList.add('rigtig');
      knap.insertAdjacentHTML('beforeend', '<span class="navn">' + KD.dnavn(maal) + '</span>');
      if (S.scene && knap.offsetTop + knap.offsetHeight / 2 > $('valg').clientHeight / 2) knap.lastChild.classList.add('op');   // navnet over dyret, saa det ikke skaeres af
      maerke('rigtigt', knap); tegnBlade();
      $('live').textContent = KD.rigtigt(maal).tekst;
      var klip = [KD.rigtigt(maal)];
      if (maal.dyrelyd) klip.push({ tekst: '', klip: maal.dyrelyd });
      tal(klip, function () {
        if (ind.auto) { var q = S.q; S.timer = setTimeout(function () { if (q === S.q && !S.pause) nyOpgave(); }, KD.TEST ? 10 : 900); }
        else { S.status = 'NEXT'; $('naeste').hidden = false; }
      });
    } else {
      S.status = 'WRONG'; S.forsoeg++;
      knap.classList.remove('forkert'); void knap.offsetWidth; knap.classList.add('forkert', 'proevet');
      maerke('ikke_helt_rigtigt', knap);
      $('live').textContent = KD.replik('wrong_01').tekst;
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
    if (!S.finale && ind.finale && S.tilstand === 'find' && KD.SCENER[S.diskette]) return startFinale();
    nyQ();
    S.status = 'SUMMARY';
    maerke(null); $('slut').hidden = false;
    tal([KD.replik('round_complete')]);
  }

  // ---------- laer dyrene at kende ----------
  function visLaer() {
    nyQ(); KD.lyd.stop();
    S.scene = false; S.finale = false; $('spil').classList.remove('scene');
    S.tilstand = 'laer'; S.status = 'LEARN';
    baggrund(null); maerke(null);
    $('naeste').hidden = true; $('blade').hidden = true;
    $('skiftbillede').src = KD.ASSETS + '04_buttons/find.svg';
    $('skift').setAttribute('aria-label', 'Find dyret');
    $('tavletekst').textContent = KD.replik('learn').tekst.replace(/\.$/, '');
    var v = $('valg');
    v.className = 'valg laer'; delete v.dataset.n; v.scrollTop = 0;
    v.innerHTML = pulje(S.diskette).map(function (d) {
      return '<button class="dyr" data-dyr="' + d.id + '" aria-label="' + KD.dnavn(d) + '">' + img(d.hel, ' loading="lazy"') + '</button>';
    }).join('');
    Array.prototype.forEach.call(v.children, function (b) { b.addEventListener('click', function () { visKort(b.dataset.dyr); }); });
    tal([KD.replik('learn')]);
  }

  function visKort(id) {
    var d = dyr(id);
    var kb = $('kortbillede'), g = KD.GRAFIK && KD.GRAFIK[d.portraet];
    kb.onerror = g && g.run ? function () { kb.onerror = null; kb.src = KD.ASSETS + d.portraet; } : null;
    kb.src = KD.billede(d.portraet);
    kb.className = KD.nyGrafik(d.portraet) ? 'ny' : 'gl';
    $('kortbillede').alt = KD.dnavn(d);
    $('kortnavn').textContent = KD.dnavn(d);
    $('kort').hidden = false;
    tal([KD.navn(d)]);
  }

  // ---------- indstillinger (virker ogsaa som pause) ----------
  function tegnIndst() {
    Array.prototype.forEach.call(document.querySelectorAll('.valgknapper[data-ind]'), function (gr) {
      Array.prototype.forEach.call(gr.children, function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.v) === ind[gr.dataset.ind])); });
    });
    $('lydstatus').textContent = KD.lyd.harIsabella()
      ? 'Oplæsning: ' + KD.sprog().stemme + ' (færdige lydfiler).'
      : 'Oplæsning: enhedens egen stemme, hvis den har en. Lydfilerne mangler.';
    tegnSprog();
  }

  // ---------- sprog: flag paa startskaermen og i indstillingerne ----------
  function tegnSprog() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sprog]'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.sprog === ind.sprog));
    });
    document.documentElement.lang = ind.sprog;
    Array.prototype.forEach.call(document.querySelectorAll('.under'), function (u) { u.textContent = KD.sprog().under; });
  }
  function vaelgSprog(id) {
    if (id === ind.sprog) return;
    ind.sprog = id; KD.SPROG = id; gem();
    KD.lyd.stop(); tegnSprog(); bygHjem();
    if (!$('indst').hidden) tegnIndst();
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
    Array.prototype.forEach.call(document.querySelectorAll('[data-sprog]'), function (b) {
      b.addEventListener('click', function () { vaelgSprog(b.dataset.sprog); });
    });
    $('lukindst').addEventListener('click', lukIndst);
    Array.prototype.forEach.call(document.querySelectorAll('.valgknapper[data-ind] button'), function (b) {
      b.addEventListener('click', function () {
        var k = b.parentNode.dataset.ind; ind[k] = Number(b.dataset.v); gem();
        if (k === 'lyd') KD.lyd.sluk(!ind.lyd);
        tegnIndst();
      });
    });
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#app')) e.preventDefault(); });
  }

  // Startskaermen: nogle af spillets dyr rundt om startknappen. Kun aktive dyr med billede kommer med.
  // [id, vend]: vend = spejlvend, saa dyret kigger ind mod knappen.
  var STARTDYR = [['graevling', 0], ['raev', 0], ['musvit', 0], ['egern', 1], ['pindsvin', 1], ['blaamejse', 1], ['hare', 1]];
  function bygStartdyr() {
    $('startdyr').innerHTML = STARTDYR.filter(function (r) { return dyr(r[0]); }).map(function (r) {
      var d = dyr(r[0]);
      return '<img class="sd-' + d.id + (r[1] ? ' vend' : '') + '" src="' + KD.billede(d.hel) + '" alt="" draggable="false">';
    }).join('');
  }

  bygHjem(); bind(); baggrund(null); tegnSprog(); bygStartdyr();
  KD.dyr = dyr; KD.pulje = pulje; KD.vaelgSprog = vaelgSprog; KD.laegScene = laegScene; KD.startFinale = startFinale;
})();
