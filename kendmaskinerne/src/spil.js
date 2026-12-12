// Kend maskinerne (motoren fra Kend Dyrene): skaerme og spillogik. En faelles motor for alle disketter. Indholdet ligger i data.js.
(function () {
  var KD = window.KD;
  KD.TEST = /[?&]test=1/.test(location.search);
  var RUNDE = 5;            // opgaver pr. runde, naar der vises 3, 4 eller 6 dyr
  var HINT_EFTER = 2;       // forkerte svar, foer det rigtige dyr vinker
  var GEM = 'kendmaskinerne_v1';
  var FREM = 'kendmaskinerne_fremskridt';   // stjerner pr. sprog, diskette og niveau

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
  // Kend maskinerne: alle maskiner kan spoerges efter. Mangler lydfilen, laeser telefonens stemme replikken op.
  function kanSpoerges(d) { return !!d; }
  KD.kanSpoerges = kanSpoerges;
  // Dyrene paa det valgte niveau (fra v0.7). Uden niveau: alle diskettens dyr.
  function pulje(disk, n) {
    var ids = KD.niveauIds(disk, n || S.niveau || 3);
    return ids.map(function (id) { return dyr(id); }).filter(Boolean);
  }

  // ---------- indstillinger (gemmes kun paa enheden) ----------
  // antal: dyr pr. opgave. finale: til slut staar alle diskettens dyr i scenen, og man finder rundens dyr igen.
  // sprog: da, en eller de. Styrer replikker, lydfiler og tekst paa skaermen.
  // antal: 0 = foelg niveauet (2, 3 eller 4 dyr), ellers fast antal. laas: 1 = et niveau aabner, naar det forrige er klaret.
  // fakta: 1 = "Vidste du det?" en gang imellem efter et rigtigt svar.
  var ind = { lyd: 1, antal: 0, auto: 1, finale: 1, sprog: 'da', laas: 1, fakta: 1 };
  try { var g = JSON.parse(localStorage.getItem(GEM) || '{}'); ['lyd', 'auto', 'finale', 'laas', 'fakta'].forEach(function (k) { if (typeof g[k] === 'number') ind[k] = g[k]; }); if (typeof g.sprog === 'string') ind.sprog = g.sprog; if (g.v === 7 && typeof g.antal === 'number') ind.antal = g.antal; } catch (e) {}
  ind.v = 7;
  if ([0, 3, 4, 6].indexOf(ind.antal) < 0) ind.antal = 0;
  var sp = /[?&]sprog=(da|en|de)/.exec(location.search); if (sp) ind.sprog = sp[1];
  if (!KD.SPROGLISTE.some(function (x) { return x.id === ind.sprog; })) ind.sprog = 'da';
  KD.SPROG = ind.sprog;
  function gem() { try { localStorage.setItem(GEM, JSON.stringify(ind)); } catch (e) {} }

  // ---------- fremskridt: klarede niveauer pr. sprog og diskette (gemmes kun paa enheden) ----------
  var frem = {};
  try { frem = JSON.parse(localStorage.getItem(FREM) || '{}') || {}; } catch (e) { frem = {}; }
  function klaret(disk, sp) { var f = frem[sp || ind.sprog]; return f && f[disk] ? f[disk] : 0; }
  function saetKlaret(disk, n) {
    var f = frem[ind.sprog] = frem[ind.sprog] || {};
    if ((f[disk] || 0) >= n) return false;
    f[disk] = n; try { localStorage.setItem(FREM, JSON.stringify(frem)); } catch (e) {}
    return true;
  }
  function antalKlaret(sp) { var f = frem[sp] || {}, t = 0; Object.keys(f).forEach(function (k) { t += f[k]; }); return t; }
  function aaben(disk, n) { return KD.niveauKlar(disk, n) && (!ind.laas || n === 1 || klaret(disk) >= n - 1); }
  KD.frem = { klaret: klaret, saet: saetKlaret, antal: antalKlaret, nulstil: function () { frem = {}; try { localStorage.removeItem(FREM); } catch (e) {} } };
  KD.lyd.sluk(!ind.lyd);

  // ---------- tilstand ----------
  // status: START, HOME, PROMPT, WAIT, WRONG, CORRECT, NEXT, SUMMARY, LEARN
  var S = KD.S = { status: 'START', tilstand: 'find', diskette: null, niveau: 1, spurgt: [], nr: 0, rigtige: 0, maal: null, valg: [], pladser: [], faktaVist: {},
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
    bg.dataset.scene = levested || '';
    if (levested && KD.maletBaggrund && !KD.maletBaggrund(levested)) { bg.style.backgroundImage = ''; bg.classList.remove('billede'); return; }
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
    $('slut').hidden = true; $('kort').hidden = true; $('niveauer').hidden = true; $('dagens').hidden = true; $('fakta').hidden = true;
    $('leks').hidden = true; $('lekskort').hidden = true;
  }

  // I scenen saettes maerket i den modsatte side af det dyr, der blev trykket paa
  // Mærkerne (rigtigt / ikke helt rigtigt) hentes med det samme, så de vises uden forsinkelse ved første svar
  var MAERKER = ['rigtigt', 'ikke_helt_rigtigt'].map(function (n) { var i = new Image(); i.src = KD.ASSETS + '06_feedback/' + n + '.svg'; return i; });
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
  var STJERNE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  function stjerner(disk) {
    var n = klaret(disk), h = '';
    for (var i = 1; i <= 3; i++) h += '<span class="stj' + (i <= n ? ' fuld' : '') + (KD.niveauKlar(disk, i) ? '' : ' snart') + '">' + STJERNE + '</span>';
    return '<span class="stjerner" aria-label="' + n + ' af 3">' + h + '</span>';
  }
  function bygHjem() {
    var h = '';
    KD.DISKETTER.forEach(function (k) {
      if (!k.aktiv) return;
      var src = KD.ASSETS + '05_floppy_disks/' + (KD.SPROG === 'da' ? '' : KD.SPROG + '/') + k.id + '.svg';   // disketterne har tekst paa sproget
      h += '<button class="diskette' + (klaret(k.id) >= 3 ? ' alt' : '') + '" role="listitem" data-disk="' + k.id + '" aria-label="' + KD.disknavnTekst(k) + '"><img src="' + src + '" alt="">' + stjerner(k.id) + '</button>';
    });
    $('disketter').innerHTML = h;
    var n = KD.DISKETTER.filter(function (k) { return k.aktiv; }).length, hoej = window.innerHeight > window.innerWidth;
    document.documentElement.style.setProperty('--kol', hoej ? Math.min(3, n) : Math.max(3, Math.ceil(n / 2)));
    var tot = 0; KD.DISKETTER.forEach(function (k) { if (k.aktiv) tot += klaret(k.id); });
    $('totalstj').hidden = !tot; $('totalstj').innerHTML = STJERNE.replace('<svg', '<span class="stj fuld"><svg').replace('</svg>', '</svg></span>') + tot;
    Array.prototype.forEach.call(document.querySelectorAll('.diskette'), function (b) {
      b.addEventListener('click', function () { vaelgDiskette(b.dataset.disk); });
    });
    bygDagens(); bygSprogforslag();
  }

  // ---------- dagens dyr: en knap paa forsiden og et kort med lidt mere om dyret ----------
  function bygDagens() {
    var id = KD.dagensDyr && KD.dagensDyr(), d = id && dyr(id), b = $('dagensknap');
    if (!d) { b.hidden = true; return; }
    b.hidden = false; b.dataset.dyr = id;
    $('dagensbillede').src = KD.billede(d.portraet);
    $('dagensbillede').className = KD.nyGrafik(d.portraet) ? 'ny' : 'gl';
    b.setAttribute('aria-label', KD.replik('todays_animal').tekst.replace(/\.$/, '') + ': ' + KD.dnavn(d));
    $('dagenslabel').textContent = KD.replik('todays_animal').tekst.replace(/\.$/, '');
  }
  function visDagens() {
    var id = $('dagensknap').dataset.dyr, d = dyr(id), t = KD.dagensTekst(id);
    if (!d || !t) return;
    nyQ(); KD.lyd.stop();
    $('dagensbillede2').src = KD.billede(d.portraet);
    $('dagensbillede2').className = KD.nyGrafik(d.portraet) ? 'ny' : 'gl';
    $('dagensoverskrift').textContent = KD.replik('todays_animal').tekst.replace(/\.$/, '');
    $('dagensnavn').textContent = KD.dnavn(d);
    $('dagenstekst').textContent = t.tekst;
    $('dagens').hidden = false;
    S.status = 'DAGENS';
    tal([KD.replik('todays_animal'), KD.navn(d), t]);
  }
  function lukDagens() { $('dagens').hidden = true; KD.lyd.stop(); nyQ(); S.status = 'HOME'; }

  // ---------- leksikon: alle dyrene i spillet, sorteret efter diskette, og et kort med fem linjer pr. dyr ----------
  var LEKS_IKON = [
    '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/>',
    '<rect x="2" y="8" width="20" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 8v4M10 8v3M14 8v4M18 8v3" stroke="currentColor" stroke-width="2"/>',
    '<path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.6" fill="#FFF6E5"/>',
    '<rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2"/>',
    '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15z"/><path d="M5 19l8-8" stroke="#FFF6E5" stroke-width="1.6"/>'
  ];
  var leksDisk = 'alle_dyr';
  function leksIds(disk) {
    var ud = [];
    (KD.NIVEAUER[disk] || []).forEach(function (l) { l.forEach(function (id) { if (ud.indexOf(id) < 0 && KD.erAktiv(id) && KD.leksTekst(id)) ud.push(id); }); });
    if (disk === 'alle_dyr') ud.sort(function (a, b) { return KD.dnavn(dyr(a)).localeCompare(KD.dnavn(dyr(b)), KD.SPROG); });
    return ud;
  }
  function tegnLeks() {
    $('leksoverskrift').textContent = { da: 'Lær-bogen', en: 'Machine book', de: 'Maschinenbuch' }[KD.SPROG] || 'Lær-bogen';
    if (!leksIds(leksDisk).length) { var f = KD.DISKETTER.filter(function (k) { return k.aktiv && leksIds(k.id).length; })[0]; if (f) leksDisk = f.id; }   // Kend maskinerne har ingen Alle-diskette
    $('leksfaner').innerHTML = KD.DISKETTER.filter(function (k) { return k.aktiv && leksIds(k.id).length; }).map(function (k) {
      return '<button role="tab" data-ldisk="' + k.id + '" aria-selected="' + (k.id === leksDisk) + '" aria-label="' + KD.disknavnTekst(k) + '"><img src="' + KD.ASSETS + '05_floppy_disks/' + (KD.SPROG === 'da' ? '' : KD.SPROG + '/') + k.id + '.svg" alt=""></button>';
    }).join('');
    $('leksgitter').innerHTML = leksIds(leksDisk).map(function (id) {
      var d = dyr(id);
      return '<button class="leksdyr" data-leks="' + id + '"><img src="' + KD.billede(d.portraet) + '" class="' + (KD.nyGrafik(d.portraet) ? 'ny' : 'gl') + '" alt=""><span>' + KD.dnavn(d) + '</span></button>';
    }).join('');
    $('leksgitter').scrollTop = 0;
    Array.prototype.forEach.call($('leksfaner').children, function (b) { b.addEventListener('click', function () { leksDisk = b.dataset.ldisk; tegnLeks(); tal([KD.disknavn(KD.DISKETTER.filter(function (k) { return k.id === leksDisk; })[0])]); }); });
    Array.prototype.forEach.call($('leksgitter').children, function (b) { b.addEventListener('click', function () { visLeksKort(b.dataset.leks); }); });
  }
  function visLeks() {
    nyQ(); KD.lyd.stop();
    S.status = 'LEKS'; S.leksFra = 'hjem';
    tegnLeks(); $('leks').hidden = false;
    tal([KD.replik('learn')]);
  }
  function leksDisketter(id) {
    return KD.DISKETTER.filter(function (k) {
      return k.aktiv && k.id !== 'alle_dyr' && (KD.NIVEAUER[k.id] || []).some(function (l, i) { return KD.niveauKlar(k.id, i + 1) && l.indexOf(id) >= 0; });
    });
  }
  KD.leksDisketter = leksDisketter;
  function visLeksKort(id, fra) {
    var d = dyr(id), t = KD.leksTekst(id);
    if (!d || !t) return;
    nyQ(); KD.lyd.stop();
    if (fra) S.leksFra = fra;
    $('leksbillede').src = KD.billede(d.portraet);
    $('leksbillede').className = KD.nyGrafik(d.portraet) ? 'ny' : 'gl';
    $('leksnavn').textContent = KD.dnavn(d);
    var f = KD.LEKS_FELTER[KD.SPROG] || KD.LEKS_FELTER.da;
    $('lekslinjer').innerHTML = t.linjer.map(function (l, i) {
      return '<li><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + LEKS_IKON[i] + '</svg><span><b>' + f[i] + '</b>' + l + '</span></li>';
    }).join('');
    // v0.12: de disketter, dyret er med paa (Alle dyr udeladt, den har alle)
    var dk = leksDisketter(id);
    $('leksdisk').innerHTML = dk.length ? '<b>' + ({ da: 'Find den på', en: 'Find it on', de: 'Finde es auf' }[KD.SPROG] || 'Find den på') + '</b><span>' + dk.map(function (k) {
      return '<button data-ldisk="' + k.id + '" aria-label="' + KD.disknavnTekst(k) + '"><img src="' + KD.ASSETS + '05_floppy_disks/' + (KD.SPROG === 'da' ? '' : KD.SPROG + '/') + k.id + '.svg" alt=""></button>';
    }).join('') + '</span>' : '';
    Array.prototype.forEach.call($('leksdisk').querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { nyQ(); tal([KD.disknavn(KD.DISKETTER.filter(function (k) { return k.id === b.dataset.ldisk; })[0])]); });
    });
    $('lekskort').dataset.dyr = id;
    $('lekskort').hidden = false;
    tal([KD.navn(d), t]);
  }
  function lukLeksKort() {
    $('lekskort').hidden = true; KD.lyd.stop(); nyQ();
    if (S.leksFra === 'laer') { S.status = 'LEARN'; return; }
    if ($('leks').hidden) { S.status = 'HOME'; return; }
    S.status = 'LEKS';
  }
  function lukLeks() { $('leks').hidden = true; $('lekskort').hidden = true; KD.lyd.stop(); nyQ(); S.status = 'HOME'; }
  KD.visLeks = visLeks; KD.visLeksKort = visLeksKort;

  // ---------- nyt sprog: naar barnet har klaret mange niveauer paa et sprog, foreslaas et af de andre ----------
  var SPROG_EFTER = 6;
  function bygSprogforslag() {
    var n = antalKlaret(ind.sprog), andre = KD.SPROGLISTE.filter(function (x) { return x.id !== ind.sprog; });
    var vis = n >= SPROG_EFTER && andre.some(function (x) { return antalKlaret(x.id) < SPROG_EFTER; });
    var b = $('sprogforslag');
    b.hidden = !vis;
    if (vis) b.innerHTML = andre.map(function (x) {
      return '<button class="rund flag" data-nytsprog="' + x.id + '" aria-label="' + x.navn + '"><img src="assets/04_buttons/sprog_' + x.id + '.svg" alt=""></button>';
    }).join('');
    Array.prototype.forEach.call(b.querySelectorAll('[data-nytsprog]'), function (k) {
      k.addEventListener('click', function () { vaelgSprog(k.dataset.nytsprog); visHjem(false); });
    });
  }
  function skalForeslaaSprog() {
    var n = antalKlaret(ind.sprog);
    return n >= SPROG_EFTER && n % 3 === 0 && !$('sprogforslag').hidden;
  }

  function visHjem(velkomst) {
    nyQ(); KD.lyd.stop();
    S.status = 'HOME'; S.diskette = null; S.scene = false; S.finale = false;
    vis('hjem'); baggrund('blomsterengen'); maerke(null); bygHjem();
    var foer = velkomst ? [KD.replik('welcome')] : [];
    if (!velkomst && skalForeslaaSprog()) foer.push(KD.replik('try_language'));
    tal(foer.concat([KD.replik('choose_category')]));
  }

  function vaelgDiskette(id) {
    if (S.status !== 'HOME') return;
    var k = KD.DISKETTER.filter(function (x) { return x.id === id && x.aktiv; })[0];
    if (!k) return;
    S.diskette = id; S.tilstand = 'find';
    visNiveauer(k);
  }

  // ---------- vaelg niveau: tre store knapper med 1, 2 og 3 stjerner og nogle af niveauets dyr ----------
  function visNiveauer(k) {
    nyQ(); KD.lyd.stop();
    S.status = 'NIVEAU';
    var h = '', naeste = Math.min(3, klaret(k.id) + 1);
    for (var n = 1; n <= 3; n++) {
      var klar = KD.niveauKlar(k.id, n), aab = aaben(k.id, n), ids = (n === 3 ? KD.niveauIds(k.id, 3) : (KD.NIVEAUER[k.id][n - 1] || []).filter(KD.erAktiv)).slice(0, n === 1 ? 4 : 5);
      var st = ''; for (var i = 0; i < n; i++) st += '<span class="stj' + (klaret(k.id) >= n ? ' fuld' : '') + '">' + STJERNE + '</span>';
      h += '<button class="niveau' + (aab ? '' : ' laast') + (klar ? '' : ' snart') + (n === naeste && aab ? ' naeste' : '') + '" data-n="' + n + '" aria-label="Niveau ' + n + (aab ? '' : ' (låst)') + '">' +
        '<span class="nstj">' + st + '</span>' +
        '<span class="nhoveder">' + ids.map(function (id) { var d = dyr(id); return '<img src="' + KD.billede(d.portraet) + '" class="' + (KD.nyGrafik(d.portraet) ? 'ny' : 'gl') + '" alt="">'; }).join('') + '</span>' +
        '<span class="ntal">' + KD.niveauIds(k.id, n).length + '</span>' +
        (aab ? '' : '<span class="laas" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke-width="2.6"/></svg></span>') +
        '</button>';
    }
    $('niveauliste').innerHTML = h;
    $('niveaudisk').src = KD.ASSETS + '05_floppy_disks/' + (KD.SPROG === 'da' ? '' : KD.SPROG + '/') + k.id + '.svg';
    $('niveauer').hidden = false;
    Array.prototype.forEach.call($('niveauliste').children, function (b) {
      b.addEventListener('click', function () { vaelgNiveau(Number(b.dataset.n)); });
    });
    tal([KD.disknavn(k), KD.replik('choose_level')]);
  }
  function vaelgNiveau(n) {
    if (S.status !== 'NIVEAU') return;
    if (!KD.niveauKlar(S.diskette, n)) return;
    if (!aaben(S.diskette, n)) {
      var b = $('niveauliste').children[n - 1]; b.classList.remove('ryst'); void b.offsetWidth; b.classList.add('ryst');
      return tal([KD.replik('locked')]);
    }
    S.niveau = n; $('niveauer').hidden = true;
    pulje(S.diskette, n).forEach(function (d) { var b = new Image(); b.src = KD.billede(d.hel); });   // hent dyrene i forvejen
    startRunde();
  }
  function antalDyr() { return ind.antal || KD.ANTAL[S.niveau - 1] || 3; }

  // ---------- find dyret ----------
  // Hent alle rundens replikker i forvejen, saa der ikke er pause mellem "rigtigt" og naeste spoergsmaal
  function hentRundensLyd() {
    var l = [];
    pulje(S.diskette).forEach(function (d) { l.push(KD.spoerg(d), KD.rigtigt(d)); var f = KD.fakta && KD.fakta(d.id); if (f) l.push(f); });
    ['wrong_01', 'wrong_02', 'hint', 'finale', 'round_complete', 'did_you_know'].forEach(function (k) { if (KD.REPLIK[k]) l.push(KD.replik(k)); });
    KD.lyd.hentFrem(l);
  }

  function startRunde(foer) {
    hentRundensLyd();
    S.spurgt = []; S.nr = 0; S.rigtige = 0; S.tilstand = 'find';
    vis('spil');
    $('skiftbillede').src = KD.ASSETS + '04_buttons/laer.svg';
    $('skift').setAttribute('aria-label', 'Lær dyrene at kende');
    $('blade').hidden = false;
    S.scene = false; S.finale = false; S.finaleListe = null; S.runde = RUNDE;
    $('spil').classList.remove('scene');
    if (S.niveau >= 3 && finaleScene()) { S.tilstand = 'find'; return startFinale(); }   // niveau 3 er finalen
    nyOpgave(foer);
  }

  function nyOpgave(foer) {
    nyQ();
    if (S.scene) return nySceneOpgave(foer);
    var p = pulje(S.diskette);
    var n = Math.min(antalDyr(), p.length);
    var rest = p.filter(function (d) { return S.spurgt.indexOf(d.id) < 0 && kanSpoerges(d); });
    if (S.nr >= S.runde || !rest.length || n < 2) return slut();
    S.runde = Math.min(RUNDE, S.nr + rest.length);   // faerre opgaver, naar niveauet har faa dyr
    var maal = bland(rest)[0];
    // Find et levested, hvor baade maaldyret og nok andre dyr hoerer hjemme. Ellers neutral baggrund.
    var sted = null, naboer = [];
    bland(maal.levesteder).forEach(function (l) {
      if (!KD.LEVESTEDER[l] || !KD.harBaggrund(l)) return;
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
  function finaleScene() {
    if (S.niveau < 3) return null;   // Kend maskinerne: finalen er niveau 3
    var ids = pulje(S.diskette).map(function (d) { return d.id; });
    var sc = KD.lavScene(S.diskette, ids);
    return sc && sc.dyr.length >= 4 ? sc : null;
  }
  function startFinale() {
    var sc = finaleScene();
    nyQ();
    S.scene = true; S.finale = true;
    $('spil').classList.add('scene');
    S.valg = sc.dyr.map(function (r) { return r[0]; });
    S.pladser = sc.dyr.map(function (r) { return { x: r[1], y: r[2], vend: !!r[3] }; });
    S.levested = sc.baggrund;
    var liste = S.spurgt.filter(function (id) { return S.valg.indexOf(id) > -1; });
    var kan = S.valg.filter(function (id) { return kanSpoerges(dyr(id)); });
    var mange = S.niveau >= 3 ? RUNDE : 3;   // niveau 3: fem maskiner skal findes i scenen
    bland(kan).forEach(function (id) { if (liste.length < Math.min(mange, kan.length) && liste.indexOf(id) < 0) liste.push(id); });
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
  window.addEventListener('resize', function () { if (S.status === 'HOME' || S.status === 'NIVEAU' || S.status === 'DAGENS') { var n = KD.DISKETTER.filter(function (k) { return k.aktiv; }).length; document.documentElement.style.setProperty('--kol', window.innerHeight > window.innerWidth ? Math.min(3, n) : Math.max(3, Math.ceil(n / 2))); } });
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
      var f = visFakta(maal);
      if (f) klip = klip.concat([KD.replik('did_you_know'), f]);
      tal(klip, function () {
        if (ind.auto) { var q = S.q; S.timer = setTimeout(function () { if (q === S.q && !S.pause) { $('fakta').hidden = true; nyOpgave(); } }, KD.TEST ? 10 : (f ? 400 : 120)); }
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

  // "Vidste du det?": en gang imellem efter et rigtigt svar, hoejst en gang pr. dyr pr. besoeg, ikke i finalen
  function visFakta(d) {
    $('fakta').hidden = true;
    if (!ind.fakta || S.scene || !KD.fakta || S.faktaVist[d.id]) return null;
    var f = KD.fakta(d.id);
    if (!f || (!KD.TEST && Math.random() > 0.4) || (KD.TEST && !KD.TEST_FAKTA)) return null;
    S.faktaVist[d.id] = 1;
    $('faktaoverskrift').textContent = KD.replik('did_you_know').tekst;
    $('faktatekst').textContent = f.tekst;
    $('fakta').hidden = false;
    return f;
  }

  function slut() {
    if (!S.finale && ind.finale && S.tilstand === 'find' && finaleScene()) return startFinale();
    nyQ();
    S.status = 'SUMMARY';
    maerke(null); $('fakta').hidden = true;
    var ny = S.tilstand === 'find' && S.rigtige > 0 && saetKlaret(S.diskette, S.niveau);
    var st = ''; for (var i = 1; i <= 3; i++) st += '<span class="stj' + (i <= klaret(S.diskette) ? ' fuld' : '') + (ny && i === S.niveau ? ' ny' : '') + '">' + STJERNE + '</span>';
    $('slutstjerner').innerHTML = st;
    var kanVidere = S.niveau < 3 && aaben(S.diskette, S.niveau + 1);
    $('videre').hidden = !kanVidere;
    $('slut').hidden = false;
    tal(ny ? [KD.replik('level_done')] : [KD.replik('round_complete')]);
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
    $('kortleks').hidden = !KD.leksTekst(id); $('kortleks').dataset.dyr = id;
    $('kort').hidden = false;
    tal([KD.navn(d)]);
  }

  // ---------- indstillinger (virker ogsaa som pause) ----------
  var ANTAL = [0, 3, 4, 6];
  var SMAA = ['mammals/egern', 'mammals/raev', 'birds/roedhals', 'mammals/pindsvin', 'birds/blaamejse', 'mammals/hare'];
  function smaaKort(n, trin) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<i style="background-image:url(' + KD.billede('02_animals/' + SMAA[i] + '_portraet.png') + ')"></i>';
    return trin ? '<span class="trin">' + h + '</span>' : h;
  }
  function tegnAntal() {
    var t = Math.max(0, ANTAL.indexOf(ind.antal)), sk = $('antalskyder');
    sk.value = t; sk.style.setProperty('--p', (t / 3 * 100) + '%');
    Array.prototype.forEach.call(document.querySelectorAll('.mærker button'), function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.trin) === t)); });
    $('antalvis').innerHTML = ind.antal ? smaaKort(ind.antal)
      : smaaKort(2, 1) + '<span class="pil">›</span>' + smaaKort(3, 1) + '<span class="pil">›</span>' + smaaKort(4, 1);
    $('antaltekst').textContent = ind.antal ? ind.antal + ' dyr' : 'Efter niveau: 2, 3 og 4';
    sk.setAttribute('aria-valuetext', $('antaltekst').textContent);
  }
  function tegnIndst() {
    Array.prototype.forEach.call(document.querySelectorAll('.vippe[data-ind]'), function (v) {
      var til = !!ind[v.dataset.ind], r = v.closest('.linje'), sm = r.querySelector('small');
      v.setAttribute('aria-checked', String(til));
      r.classList.toggle('slukket', !til);
      if (sm) sm.textContent = til ? sm.dataset.til : sm.dataset.fra;
    });
    tegnAntal();
    $('lydstatus').textContent = KD.lyd.harIsabella()
      ? 'Oplæsning: ' + KD.sprog().stemme + ' (færdige lydfiler).'
      : 'Oplæsning: enhedens egen stemme, hvis den har en. Lydfilerne mangler.';
    tegnSprog();
  }
  // Lille klik i kode, naar et valg aendres (kun naar lyden er til).
  var klikCtx = null;
  function klik(hoej) {
    if (!ind.lyd) return;
    try {
      klikCtx = klikCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = klikCtx.createOscillator(), g = klikCtx.createGain(), t = klikCtx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(hoej ? 880 : 520, t); o.frequency.exponentialRampToValueAtTime(hoej ? 1320 : 390, t + .09);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .14);
      o.connect(g); g.connect(klikCtx.destination); o.start(t); o.stop(t + .15);
    } catch (e) {}
  }
  KD.klik = klik;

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
    klik(true);
    ind.sprog = id; KD.SPROG = id; gem();
    KD.lyd.stop(); tegnSprog(); bygHjem();
    if (forhaand.sprog) forhaandshent();   // hent det nye sprogs lyd
    if (S.status === 'DAGENS') lukDagens();
    if (!$('indst').hidden) tegnIndst();
  }
  function aabnIndst() { S.pause = true; clearTimeout(S.timer); KD.lyd.stop(); tegnIndst(); $('indst').hidden = false; }
  function lukIndst() {
    $('indst').hidden = true; S.pause = false;
    if (S.status === 'HOME') { bygHjem(); tal([KD.replik('choose_category')]); }
  }

  // ---------- knapper ----------
  function bind() {
    $('startknap').addEventListener('click', function () { KD.lyd.laasOp(); $('start').hidden = true; visHjem(true); });
    $('hjemknap').addEventListener('click', function () { visHjem(false); });
    $('sluthjem').addEventListener('click', function () { visHjem(false); });
    $('igen').addEventListener('click', function () { $('slut').hidden = true; startRunde(); });
    $('naeste').addEventListener('click', function () { if (S.status === 'NEXT') { $('fakta').hidden = true; nyOpgave(); } });
    $('videre').addEventListener('click', function () { $('slut').hidden = true; S.niveau = Math.min(3, S.niveau + 1); startRunde(); });
    $('niveauluk').addEventListener('click', function () { visHjem(false); });
    $('dagensknap').addEventListener('click', function () { if (S.status === 'HOME') visDagens(); });
    $('dagensluk').addEventListener('click', lukDagens);
    $('leksknap').addEventListener('click', function () { if (S.status === 'HOME') visLeks(); });
    $('leksluk').addEventListener('click', lukLeks);
    $('lekstilbage').addEventListener('click', lukLeksKort);
    $('lekslyt').addEventListener('click', function () { var id = $('lekskort').dataset.dyr, d = dyr(id); if (d) { nyQ(); tal([KD.navn(d), KD.leksTekst(id)]); } });
    $('kortleks').addEventListener('click', function () { $('kort').hidden = true; visLeksKort($('kortleks').dataset.dyr, 'laer'); });
    $('dagenslyt').addEventListener('click', function () { var id = $('dagensknap').dataset.dyr, d = dyr(id); if (d) { nyQ(); tal([KD.navn(d), KD.dagensTekst(id)]); } });
    (function () {
      var n = $('nulstil'), t = null;
      function slip() { clearTimeout(t); n.classList.remove('holder'); }
      n.addEventListener('pointerdown', function () {
        n.classList.add('holder');
        t = setTimeout(function () { n.classList.remove('holder'); KD.frem.nulstil(); bygHjem(); klik(false); n.querySelector('.nt').textContent = 'Stjernerne er nulstillet'; }, 1400);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { n.addEventListener(e, slip); });
    })();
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
    Array.prototype.forEach.call(document.querySelectorAll('.vippe[data-ind]'), function (v) {
      v.addEventListener('click', function () {
        var k = v.dataset.ind; ind[k] = ind[k] ? 0 : 1; gem();
        if (k === 'lyd') KD.lyd.sluk(!ind.lyd);
        klik(!!ind[k]); tegnIndst();
      });
    });
    function saetAntal(t) {
      t = Math.max(0, Math.min(3, Number(t) || 0));
      if (ANTAL[t] === ind.antal) return;
      ind.antal = ANTAL[t]; gem(); klik(true); tegnAntal();
    }
    $('antalskyder').addEventListener('input', function () { saetAntal(this.value); });
    Array.prototype.forEach.call(document.querySelectorAll('.mærker button'), function (b) {
      b.addEventListener('click', function () { saetAntal(b.dataset.trin); });
    });
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#app')) e.preventDefault(); });
  }

  // Startskaermen: nogle af spillets dyr rundt om startknappen. Kun aktive dyr med billede kommer med.
  // [id, vend]: vend = spejlvend, saa dyret kigger ind mod knappen.
  // Kend maskinerne: [id, vend, plads]. Plads p1 til p7 staar i style.css.
  var STARTDYR = [['gravko', 0, 'p1'], ['traktor', 0, 'p2'], ['helikopter', 0, 'p3'], ['bus', 1, 'p4'], ['brandbil', 1, 'p5'], ['fly', 1, 'p6'], ['betonbil', 1, 'p7']];
  function bygStartdyr() {
    // Kend maskinerne: med den malede startskaerm fra ChatGPT staar maskinerne allerede i billedet
    var g = KD.GRAFIK && KD.GRAFIK['01_start/startskaerm.png'];
    if (g) { $('start').style.backgroundImage = 'url(' + KD.ASSETS + (g.run || '01_start/startskaerm.png') + ')'; $('start').classList.add('malet'); }   // paa hoejkant skaeres maskinerne ud af billedet, saa der staar de udklippede maskiner
    $('startdyr').innerHTML = STARTDYR.filter(function (r) { return dyr(r[0]); }).map(function (r) {
      var d = dyr(r[0]);
      return '<img class="sd-' + r[2] + (r[1] ? ' vend' : '') + '" src="' + KD.billede(d.hel) + '" alt="" draggable="false">';
    }).join('');
  }

  // Forhaandshentning (12/12): saa snart startskaermen er vist, hentes alle maskiner og al lyd paa det valgte sprog
  // i baggrunden, fire filer ad gangen. Raekkefoelge: helfigurer, spoergsmaal og faelles replikker, portraetter, Laer-bogen.
  // Skifter man sprog, hentes det nye sprogs lyd. Billederne ligger bagefter i browserens cache, lyden i KD.lyd.
  var forhaand = { koe: [], i: 0, aktive: 0, sprog: null, billeder: false, hentet: 0 };
  function lydListe(sp) {
    var pre = sp === 'da' ? '' : sp + '/', alle = Object.keys(KD.LYDFILER || {});
    var mine = alle.filter(function (k) { return sp === 'da' ? !/^(en|de)\//.test(k) : k.indexOf(pre) === 0; });
    var vigtig = function (k) { return /\/lexicon\//.test(k) ? 1 : 0; };
    return mine.sort(function (a, b) { return vigtig(a) - vigtig(b); }).map(function (k) { return { lyd: k }; });
  }
  function billedListe(felt) {
    return KD.DYR.map(function (d) { return d[felt]; }).filter(function (sti) { return sti && KD.GRAFIK && KD.GRAFIK[sti]; })
      .map(function (sti) { return { billede: KD.billede(sti) }; });
  }
  function hentNaeste() {
    while (forhaand.aktive < 4 && forhaand.i < forhaand.koe.length) {
      var t = forhaand.koe[forhaand.i++]; forhaand.aktive++;
      var faerdig = function () { forhaand.aktive--; forhaand.hentet++; setTimeout(hentNaeste, 0); };
      if (t.lyd) KD.lyd.hentEn(t.lyd).then(faerdig, faerdig);
      else { var b = new Image(); b.onload = b.onerror = faerdig; b.src = t.billede; }
    }
  }
  function forhaandshent() {
    var sp = KD.SPROG || 'da';
    if (forhaand.sprog === sp) return;
    var ny = [];
    if (!forhaand.billeder) ny = ny.concat(billedListe('hel'));
    var lyd = lydListe(sp), fast = lyd.filter(function (t) { return !/\/lexicon\//.test(t.lyd); }), leks = lyd.filter(function (t) { return /\/lexicon\//.test(t.lyd); });
    ny = ny.concat(fast);
    if (!forhaand.billeder) ny = ny.concat(billedListe('portraet'));
    ny = ny.concat(leks);
    forhaand.billeder = true; forhaand.sprog = sp;
    forhaand.koe = forhaand.koe.slice(forhaand.i).filter(function (t) { return !t.lyd; }).concat(ny); forhaand.i = 0;   // et gammelt sprogs lyd droppes
    hentNaeste();
  }
  KD.forhaand = forhaand;
  function startForhaand() {
    if (KD.TEST && !/[?&]forhaand=1/.test(location.search)) return;   // testene maaler uden, medmindre de beder om det
    var gaa = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(forhaandshent); };
    if (document.readyState === 'complete') gaa(); else window.addEventListener('load', gaa);
  }

  bygHjem(); bind(); baggrund(null); tegnSprog(); bygStartdyr(); startForhaand();
  KD.dyr = dyr; KD.pulje = pulje; KD.vaelgSprog = vaelgSprog; KD.laegScene = laegScene; KD.startFinale = startFinale;
  KD.vaelgNiveau = vaelgNiveau; KD.visHjem = visHjem; KD.visDagens = visDagens;
})();
