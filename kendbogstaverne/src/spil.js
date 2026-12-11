// Kend bogstaverne og tallene: skaerme, motor og minispil. Motoren er Kend Dyrenes (disketter, niveauer, tavle,
// blade, stjerner, indstillinger). Hvert minispil er en funktion, der laver en opgave: { tavle, sig, byg(el), svar }.
(function () {
  var KB = window.KB;
  KB.TEST = /[?&]test=1/.test(location.search);
  var RUNDE = 5, HINT_EFTER = 2;
  var GEM = 'kendbogstaverne_v1', FREM = 'kendbogstaverne_fremskridt';

  function $(id) { return document.getElementById(id); }
  function bland(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function tilf(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function en(a) { return a[Math.floor(Math.random() * a.length)]; }
  function each(nl, f) { Array.prototype.forEach.call(nl, f); }
  KB.bland = bland;

  // ---------- indstillinger ----------
  var ind = { lyd: 1, sprog: 'da', laas: 1, auto: 1, smaa: 1 };
  try { var g = JSON.parse(localStorage.getItem(GEM) || '{}'); ['lyd', 'laas', 'auto', 'smaa'].forEach(function (k) { if (typeof g[k] === 'number') ind[k] = g[k]; }); if (typeof g.sprog === 'string') ind.sprog = g.sprog; } catch (e) {}
  var sp = /[?&]sprog=(da|en|de)/.exec(location.search); if (sp) ind.sprog = sp[1];
  if (!KB.SPROGLISTE.some(function (x) { return x.id === ind.sprog; })) ind.sprog = 'da';
  KB.SPROG = ind.sprog;
  function gem() { try { localStorage.setItem(GEM, JSON.stringify(ind)); } catch (e) {} }
  KB.ind = ind;

  var frem = {};
  try { frem = JSON.parse(localStorage.getItem(FREM) || '{}') || {}; } catch (e) { frem = {}; }
  function klaret(disk) { var f = frem[ind.sprog]; return f && f[disk] ? f[disk] : 0; }
  function saetKlaret(disk, n) {
    var f = frem[ind.sprog] = frem[ind.sprog] || {};
    if ((f[disk] || 0) >= n) return false;
    f[disk] = n; try { localStorage.setItem(FREM, JSON.stringify(frem)); } catch (e) {}
    return true;
  }
  function aaben(disk, n) { return !ind.laas || n === 1 || klaret(disk) >= n - 1; }
  KB.frem = { klaret: klaret, nulstil: function () { frem = {}; try { localStorage.removeItem(FREM); } catch (e) {} } };
  KB.lyd.sluk(!ind.lyd);

  // ---------- tilstand ----------
  var S = KB.S = { status: 'START', disk: null, niveau: 1, nr: 0, rigtige: 0, opg: null, forsoeg: 0, q: 0, tale: 0, pause: false, timer: null, sidste: null };
  function nyQ() { S.q++; clearTimeout(S.timer); }
  function tal(liste, efter) {
    var q = S.q, t = ++S.tale;
    $('tavle').classList.add('taler');
    return KB.lyd.sig(liste.filter(Boolean)).then(function () {
      if (t === S.tale) $('tavle').classList.remove('taler');
      if (q !== S.q || t !== S.tale || S.pause) return;
      if (efter) efter();
    });
  }
  function baggrund(url) {
    var bg = $('bg');
    if (url) { bg.style.backgroundImage = 'url(' + url + ')'; bg.classList.add('billede'); }
    else { bg.style.backgroundImage = ''; bg.classList.remove('billede'); }
  }
  function vis(skaerm) {
    $('app').dataset.skaerm = skaerm;
    $('hjem').hidden = skaerm !== 'hjem'; $('spil').hidden = skaerm !== 'spil';
    $('slut').hidden = true; $('niveauer').hidden = true;
  }
  function maerke(navn) {
    var m = $('maerke');
    if (!navn) { m.hidden = true; return; }
    m.hidden = true; m.src = 'assets/feedback/' + navn + '.svg'; void m.offsetWidth; m.hidden = false;
  }

  // ---------- hjem ----------
  var STJERNE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  function diskSrc(id) { return 'assets/disketter/' + (KB.SPROG === 'da' ? '' : KB.SPROG + '/') + id + '.svg'; }
  function disknavn(id) { return KB.DISKNAVN[KB.SPROG][id]; }
  function stjerner(disk) {
    var n = klaret(disk), h = '';
    for (var i = 1; i <= 3; i++) h += '<span class="stj' + (i <= n ? ' fuld' : '') + '">' + STJERNE + '</span>';
    return '<span class="stjerner" aria-label="' + n + ' af 3">' + h + '</span>';
  }
  function bygHjem() {
    $('disketter').innerHTML = KB.DISKETTER.map(function (id) {
      return '<button class="diskette' + (klaret(id) >= 3 ? ' alt' : '') + '" data-disk="' + id + '" aria-label="' + disknavn(id) + '"><img src="' + diskSrc(id) + '" alt="">' + stjerner(id) + '</button>';
    }).join('');
    var tot = 0; KB.DISKETTER.forEach(function (k) { tot += klaret(k); });
    $('totalstj').hidden = !tot; $('totalstj').innerHTML = '<span class="stj fuld">' + STJERNE + '</span>' + tot;
    each(document.querySelectorAll('.diskette'), function (b) { b.addEventListener('click', function () { vaelgDisk(b.dataset.disk); }); });
  }
  function visHjem(velkomst) {
    nyQ(); KB.lyd.stop();
    S.status = 'HOME'; S.disk = null;
    vis('hjem'); baggrund(KB.baggrund('blomsterengen')); maerke(null); bygHjem();
    tal((velkomst ? [KB.replik('welcome')] : []).concat([KB.replik('choose')]));
  }
  function vaelgDisk(id) {
    if (S.status !== 'HOME') return;
    S.disk = id; visNiveauer();
  }

  // ---------- niveauer ----------
  var NIVIKON = {
    bogstaver: [['A', 'B', 'M'], ['A', 'Q', 'Z'], ['b', 'd', 'p']], tal: [['1', '2', '3'], ['5', '8', '10'], ['12', '17', '20']],
    ord: [['A', 'B', 'E'], ['K', 'O'], ['O', 'S', 'T']], regning: [['1', '+', '2'], ['5', '−', '1'], ['8', '÷', '2']]
  };
  function visNiveauer() {
    nyQ(); KB.lyd.stop(); S.status = 'NIVEAU';
    var h = '', naeste = Math.min(3, klaret(S.disk) + 1);
    for (var n = 1; n <= 3; n++) {
      var aab = aaben(S.disk, n), st = '';
      for (var i = 0; i < n; i++) st += '<span class="stj' + (klaret(S.disk) >= n ? ' fuld' : '') + '">' + STJERNE + '</span>';
      h += '<button class="niveau' + (aab ? '' : ' laast') + (n === naeste && aab ? ' naeste' : '') + '" data-n="' + n + '" aria-label="Niveau ' + n + '">' +
        '<span class="nstj">' + st + '</span><span class="nklodser">' + NIVIKON[S.disk][n - 1].map(function (t) { return KB.klods(t); }).join('') + '</span>' +
        (aab ? '' : '<span class="laas" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke-width="2.6"/></svg></span>') + '</button>';
    }
    $('niveauliste').innerHTML = h;
    $('niveaudisk').src = diskSrc(S.disk);
    $('niveauer').hidden = false;
    each($('niveauliste').children, function (b) { b.addEventListener('click', function () { vaelgNiveau(Number(b.dataset.n)); }); });
    tal([KB.r(disknavn(S.disk) + '.'), KB.replik('choose_level')]);
  }
  function vaelgNiveau(n) {
    if (S.status !== 'NIVEAU') return;
    if (!aaben(S.disk, n)) { var b = $('niveauliste').children[n - 1]; b.classList.remove('ryst'); void b.offsetWidth; b.classList.add('ryst'); return tal([KB.replik('locked')]); }
    S.niveau = n; $('niveauer').hidden = true; startRunde();
  }

  // ---------- runden ----------
  function startRunde() {
    S.nr = 0; S.rigtige = 0; S.sidste = null; S.brugt = {};
    vis('spil'); baggrund(KB.diskBaggrund(S.disk));
    nyOpgave();
  }
  function tegnBlade() {
    var h = ''; for (var i = 0; i < RUNDE; i++) h += '<span class="blad' + (i < S.rigtige ? ' fuld' : '') + '"></span>';
    $('blade').innerHTML = h;
  }
  function nyOpgave() {
    nyQ();
    if (S.nr >= RUNDE) return slut();
    var typer = KB.NIVEAU[S.disk][S.niveau - 1].typer, valg = typer.filter(function (t) { return t !== S.sidste && MINI[t]; });
    var opg = null, forsoeg = 0;
    while (!opg && forsoeg++ < 12) { var t = en(valg.length ? valg : typer); opg = MINI[t](KB.NIVEAU[S.disk][S.niveau - 1], S.niveau); if (opg) opg.type = t; }
    if (!opg) return slut();
    S.sidste = opg.type; S.opg = opg; S.forsoeg = 0; S.status = 'PROMPT';
    var v = $('valg'); v.className = 'valg opg ' + opg.type; v.innerHTML = ''; v.dataset.type = opg.type;
    $('naeste').hidden = true; $('tjek').hidden = !opg.tjek; maerke(null);
    $('tavletekst').textContent = opg.tavle;
    opg.byg(v);
    tegnBlade();
    sigOpgave();
  }
  function sigOpgave(foer) { tal((foer || []).concat(S.opg.sig), function () { if (S.status === 'PROMPT') S.status = 'WAIT'; }); }

  // Kaldes af minispillene
  function rigtig(knap, efter) {
    if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;
    S.status = 'CORRECT'; S.rigtige++; S.nr++;
    $('valg').classList.add('svaret'); $('tjek').hidden = true;
    if (knap) knap.classList.add('rigtig');
    each(document.querySelectorAll('.vink'), function (b) { b.classList.remove('vink'); });
    maerke('rigtigt'); tegnBlade(); KB.klik(true);
    var ros = KB.r(en(KB.t('ros')));
    tal([ros].concat(efter || S.opg.efter || []), function () {
      if (ind.auto) { var q = S.q; S.timer = setTimeout(function () { if (q === S.q && !S.pause) nyOpgave(); }, KB.TEST ? 10 : 500); }
      else { S.status = 'NEXT'; $('naeste').hidden = false; }
    });
  }
  function forkert(knap, egen) {
    if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;
    S.status = 'WRONG'; S.forsoeg++;
    if (knap) { knap.classList.remove('forkert'); void knap.offsetWidth; knap.classList.add('forkert'); if (!S.opg.flere) knap.classList.add('proevet'); }
    maerke('ikke_helt_rigtigt'); KB.klik(false);
    var hint = S.forsoeg >= HINT_EFTER;
    tal([egen || KB.replik(S.forsoeg % 2 ? 'wrong_01' : 'wrong_02')], function () {
      maerke(null);
      if (hint && S.opg.hint) S.opg.hint();
      S.status = 'PROMPT';
      if (S.opg.nulstil) S.opg.nulstil();
      sigOpgave(hint && S.opg.hint ? [KB.replik('hint')] : []);
    });
  }
  // Et delskridt i en opgave med flere tryk (balloner, byg ordet): kun et lille klik
  function delvis(knap) { KB.klik(true); if (knap) { knap.classList.remove('pop'); void knap.offsetWidth; knap.classList.add('pop'); } }
  KB.E = { rigtig: rigtig, forkert: forkert, delvis: delvis };

  function slut() {
    nyQ(); S.status = 'SUMMARY'; maerke(null); $('tjek').hidden = true;
    var ny = S.rigtige > 0 && saetKlaret(S.disk, S.niveau);
    var st = ''; for (var i = 1; i <= 3; i++) st += '<span class="stj' + (i <= klaret(S.disk) ? ' fuld' : '') + (ny && i === S.niveau ? ' ny' : '') + '">' + STJERNE + '</span>';
    $('slutstjerner').innerHTML = st;
    $('videre').hidden = !(S.niveau < 3 && aaben(S.disk, S.niveau + 1));
    $('slut').hidden = false;
    tal([KB.replik(ny ? 'level_done' : 'round_complete')]);
  }

  // ---------- hjaelpere til minispillene ----------
  // Et svar-gitter med knapper. Hver knap: { html, svar (sand/falsk), label }
  function svarKnapper(el, liste, klasse) {
    var d = document.createElement('div'); d.className = 'svar ' + (klasse || ''); d.dataset.n = liste.length;
    d.innerHTML = liste.map(function (s, i) { return '<button class="valgknap" data-i="' + i + '" aria-label="' + (s.label || '') + '">' + s.html + '</button>'; }).join('');
    el.appendChild(d);
    each(d.children, function (b) {
      b.addEventListener('click', function () {
        var s = liste[Number(b.dataset.i)];
        if (s.svar) { if (s.vis) b.insertAdjacentHTML('beforeend', '<span class="navn">' + s.vis + '</span>'); rigtig(b, s.efter); }
        else forkert(b);
      });
    });
    return d;
  }
  function visDel(el, html, klasse) { var d = document.createElement('div'); d.className = 'vis ' + (klasse || ''); d.innerHTML = html; el.appendChild(d); return d; }
  function vinkRigtig() { var b = document.querySelector('.svar [data-rigtig="1"], .svar .valgknap.rigtigsvar'); if (b) b.classList.add('vink'); }
  function billede(id, klasse) { return '<img class="tegning ' + (KB.erNy(id) ? 'ny ' : 'gl ') + (klasse || '') + '" src="' + KB.billede(id) + '" alt="">'; }
  function talKnapper(el, rigtigt, n, min, max) {
    var s = [rigtigt]; var fors = 0;
    while (s.length < n && fors++ < 80) { var x = rigtigt + en([-2, -1, 1, 2, 3, -3]); if (x >= min && x <= max && s.indexOf(x) < 0) s.push(x); }
    for (var y = min; s.length < n && y <= max; y++) if (s.indexOf(y) < 0) s.push(y);
    var liste = bland(s).map(function (x) { return { html: KB.klods(x), svar: x === rigtigt, label: String(x) }; });
    var d = svarKnapper(el, liste, 'tal');
    each(d.children, function (b, i) { if (liste[i].svar) b.classList.add('rigtigsvar'); });
    return d;
  }
  // Ting spredt i en scene. form: raekke, bunker eller spredt. Svarer HTML med absolutte pladser i procent.
  function tingHTML(id, n, form, felt) {
    felt = felt || { x0: 6, x1: 94, y0: 10, y1: 90 };
    var pl = [], src = KB.billede(id), ny = KB.erNy(id);
    if (form === 'raekke') {
      var kol = Math.min(n, 5), rk = Math.ceil(n / kol);
      for (var i = 0; i < n; i++) { var r = Math.floor(i / kol), k = i % kol, iR = Math.min(kol, n - r * kol);
        pl.push([50 + (k - (iR - 1) / 2) * ((felt.x1 - felt.x0) / Math.max(kol, 3)), felt.y0 + (r + 0.5) * (felt.y1 - felt.y0) / Math.max(rk, 1)]); }
    } else if (form === 'bunker') {
      var bunker = Math.ceil(n / 5), i2 = 0;
      for (var b = 0; b < bunker; b++) {
        var bx = felt.x0 + (b + 0.5) * (felt.x1 - felt.x0) / bunker, by = (felt.y0 + felt.y1) / 2, m = Math.min(5, n - i2);
        var mo = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
        for (var j = 0; j < m; j++, i2++) pl.push([bx + mo[j][0] * 7, by + mo[j][1] * 14]);
      }
    } else {
      var fors = 0, min = n > 12 ? 9 : 12;
      while (pl.length < n && fors++ < 3000) {
        var x = felt.x0 + Math.random() * (felt.x1 - felt.x0), y = felt.y0 + Math.random() * (felt.y1 - felt.y0);
        if (pl.every(function (p) { return Math.hypot(p[0] - x, (p[1] - y) * 0.6) > min * (fors > 1500 ? 0.7 : 1); })) pl.push([x, y]);
      }
    }
    var str = n > 12 ? 14 : n > 8 ? 18 : n > 5 ? 22 : n > 3 ? 27 : 32;
    if (form === 'raekke') str = Math.min(str, 92 / Math.min(n, 5) * 0.9);
    return pl.map(function (p) { return '<img class="ting ' + (ny ? 'ny' : 'gl') + '" src="' + src + '" alt="" style="left:' + p[0].toFixed(1) + '%;top:' + p[1].toFixed(1) + '%;--s:' + str + 'cqmin;--r:' + tilf(-12, 12) + 'deg">'; }).join('');
  }

  // ---------- minispil ----------
  var MINI = {};
  function bogstavSaet(cfg, niv) {
    var a = KB.ALFABET[KB.SPROG];
    if (niv === 1) return KB.LETTE[KB.SPROG].slice();
    return a.slice();
  }
  function lignende(maal, n) {
    var grupper = KB.LIGNER.faelles.concat(KB.LIGNER[KB.SPROG] || []), a = KB.ALFABET[KB.SPROG];
    var g = grupper.filter(function (x) { return x.indexOf(maal) > -1; });
    var ud = [maal];
    bland(g).forEach(function (x) { x.split('').forEach(function (c) { if (ud.indexOf(c) < 0 && ud.length < n && (a.indexOf(KB.stort(c)) > -1)) ud.push(c); }); });
    var pulje = /[a-zæøåäöüß]/.test(maal) && maal !== maal.toUpperCase() ? a.map(KB.lille) : a;
    bland(pulje).forEach(function (c) { if (ud.indexOf(c) < 0 && ud.length < n) ud.push(c); });
    return ud;
  }
  function valgAf(maal, pulje, n) { var ud = [maal]; bland(pulje).forEach(function (c) { if (ud.indexOf(c) < 0 && ud.length < n) ud.push(c); }); return bland(ud); }

  // Bogstaver: find bogstavet
  MINI.b_find = function (cfg, niv) {
    var n = cfg.n, maal, valg;
    if (niv === 3) {
      var grupper = KB.LIGNER.faelles.concat(KB.LIGNER[KB.SPROG] || []).filter(function (g) { return g.split('').every(function (c) { return KB.ALFABET[KB.SPROG].indexOf(KB.stort(c)) > -1; }); });
      var gr = en(grupper); maal = en(gr.split('')); valg = bland(lignende(maal, n));
    } else { var s = bogstavSaet(cfg, niv); maal = en(s); valg = valgAf(maal, s, n); }
    var sagt = /[a-zæøåäöüß]/.test(maal) && maal !== KB.stort(maal) ? (KB.SPROG === 'da' ? 'lille ' : KB.SPROG === 'en' ? 'small ' : 'kleines ') + maal : maal;
    var tekst = KB.fyld(KB.t('b_find'), { L: sagt });
    return { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(maal + '.')],
      byg: function (el) { var d = svarKnapper(el, valg.map(function (c) { return { html: KB.klods(c), svar: c === maal, label: c }; }), 'bogstaver'); each(d.children, function (b, i) { if (valg[i] === maal) b.classList.add('rigtigsvar'); }); } };
  };
  // Bogstaver: tryk paa alle balloner med bogstavet
  MINI.b_ballon = function (cfg, niv) {
    var s = bogstavSaet(cfg, niv), maal = en(s), antal = niv === 1 ? 2 : 3, total = niv === 1 ? 6 : niv === 2 ? 8 : 9;
    var andre = valgAf(maal, s, total - antal + 1).filter(function (c) { return c !== maal; }).slice(0, total - antal);
    var smaa = niv === 3 && ind.smaa;
    var liste = bland(Array(antal).fill(maal).concat(andre)).map(function (c, i) { return { c: c, vis: smaa && i % 2 ? KB.lille(c) : c }; });
    var fundet = 0;
    var tekst = KB.fyld(KB.t('b_ballon'), { L: maal });
    return { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), flere: true, efter: [KB.r(maal + '.')],
      hint: function () { each(document.querySelectorAll('.ballon[data-rigtig="1"]:not(.fundet)'), function (b) { b.classList.add('vink'); }); },
      byg: function (el) {
        var d = document.createElement('div'); d.className = 'ballonfelt';
        var kol = Math.ceil(liste.length / 2);
        d.innerHTML = liste.map(function (b, i) {
          var x = ((i % kol) + 0.5) / kol * 100 + tilf(-4, 4), y = (Math.floor(i / kol) === 0 ? 28 : 72) + tilf(-8, 8);
          return '<button class="ballon" data-rigtig="' + (b.c === maal ? 1 : 0) + '" aria-label="' + b.vis + '" style="left:' + x + '%;top:' + y + '%;animation-delay:-' + (i * 0.7).toFixed(1) + 's">' + KB.ballon(b.vis, i) + '</button>';
        }).join('');
        el.appendChild(d);
        each(d.children, function (b) {
          b.addEventListener('click', function () {
            if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;
            if (b.classList.contains('fundet')) return;
            if (b.dataset.rigtig === '1') { b.classList.add('fundet'); b.classList.remove('vink'); fundet++; delvis(b); if (fundet >= antal) rigtig(null); }
            else forkert(b);
          });
        });
      } };
  };
  // Bogstaver og ord: hvilket billede starter med bogstavet?
  MINI.b_start = function (cfg, niv) {
    var ord = KB.ord(); if (ord.length < 4) return null;
    var n = niv === 1 ? 2 : niv === 2 ? 3 : 4;
    if (niv === 1) { var lette = ord.filter(function (o) { return KB.LETTE[KB.SPROG].indexOf(o.b) > -1; }); if (lette.length >= 2) ord = ord.length > 6 ? ord : ord; }
    var maal = en(ord), andre = bland(ord.filter(function (o) { return o.b !== maal.b; })).slice(0, n - 1), valg = bland([maal].concat(andre));
    var tekst = KB.fyld(KB.t('b_start'), { L: maal.b });
    return { tavle: tekst.replace(/\?$/, '?'), sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(cap(maal.vis) + '.')],
      byg: function (el) { var d = svarKnapper(el, valg.map(function (o) { return { html: billede(o.billede), svar: o === maal, label: o.vis, vis: o.vis }; }), 'billeder'); each(d.children, function (b, i) { if (valg[i] === maal) b.classList.add('rigtigsvar'); }); } };
  };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // Bogstaver: stort og lille
  MINI.b_par = function (cfg, niv) {
    var a = KB.ALFABET[KB.SPROG].filter(function (c) { return c !== 'ß'; }), maal, valg, n = niv === 3 ? 4 : 3;
    if (niv === 3) { maal = en(['B', 'D', 'P', 'Q']); valg = bland(['b', 'd', 'p', 'q']).slice(0, n); if (valg.indexOf(KB.lille(maal)) < 0) valg[0] = KB.lille(maal); valg = bland(valg); }
    else { maal = en(a); valg = valgAf(KB.lille(maal), a.map(KB.lille), n); }
    var l = KB.lille(maal), tekst = KB.fyld(KB.t('b_par'), { l: l });
    return { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), hint: vinkRigtig,
      byg: function (el) {
        visDel(el, '<div class="par">' + KB.klods(maal) + '<span class="pil">→</span>' + KB.klods('?', { tom: 1 }) + '</div>');
        var d = svarKnapper(el, valg.map(function (c) { return { html: KB.klods(c), svar: c === l, label: c }; }), 'bogstaver'); each(d.children, function (b, i) { if (valg[i] === l) b.classList.add('rigtigsvar'); });
      } };
  };
  // Bogstaver: hvad mangler i raekken?
  MINI.b_mangler = function (cfg, niv) {
    var a = KB.ALFABET[KB.SPROG], len = niv === 3 ? 4 : 3, start = tilf(0, a.length - len), raekke = a.slice(start, start + len), hul = tilf(1, len - 1);
    var maal = raekke[hul], valg = niv === 3 ? bland(lignende(maal, 4)) : valgAf(maal, a, 3);
    var tekst = KB.t('b_mangler');
    return { tavle: tekst.replace(/\?$/, '?'), sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(maal + '.')],
      byg: function (el) {
        visDel(el, '<div class="raekkevis">' + raekke.map(function (c, i) { return i === hul ? KB.klods('?', { tom: 1 }) : KB.klods(c); }).join('') + '</div>');
        var d = svarKnapper(el, valg.map(function (c) { return { html: KB.klods(c), svar: c === maal, label: c }; }), 'bogstaver'); each(d.children, function (b, i) { if (valg[i] === maal) b.classList.add('rigtigsvar'); });
      } };
  };

  // Tal: hvor mange?
  MINI.t_hvormange = function (cfg, niv) {
    var sc = en(KB.SCENER), id = en(sc.ting), n = tilf(cfg.min, cfg.max);
    var form = niv === 1 ? 'raekke' : niv === 2 ? en(['raekke', 'bunker']) : 'spredt';
    var tekst = KB.fyld(KB.t(sc.id), { pl: KB.ting(id, 2) });
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(KB.talnavn(n) + '.')],
      byg: function (el) {
        var felt = sc.id === 'traeet' ? { x0: 18, x1: 82, y0: 14, y1: 56 } : sc.id === 'kurv' ? { x0: 14, x1: 86, y0: 18, y1: 64 } : sc.id === 'himlen' ? { x0: 6, x1: 94, y0: 8, y1: 80 } : { x0: 6, x1: 94, y0: 30, y1: 90 };
        if (sc.id === 'traeet' && form === 'bunker') form = 'spredt';
        var malettrae = sc.id === 'traeet' && KB.NYEBG && KB.NYEBG.paeretrae, bgid = malettrae ? 'paeretrae' : (sc.id === 'kurv' && KB.NYEBG && KB.NYEBG.bord) ? 'bord' : sc.bg;
        if (malettrae) felt = { x0: 30, x1: 70, y0: 14, y1: 44 };
        var pynt = sc.id === 'traeet' && !malettrae ? '<div class="pynt trae">' + KB.trae() + '</div>' : sc.id === 'kurv' ? '<div class="pynt kurv">' + KB.kurv() + '</div>' : '';
        visDel(el, '<div class="scene sc-' + sc.id + '" style="--bg:url(' + KB.baggrund(bgid) + ')">' + pynt + '<div class="tingfelt">' + tingHTML(id, n, form, felt) + '</div></div>');
        talKnapper(el, n, 3, Math.max(1, cfg.min - 2), cfg.max + 2);
      } };
  };
  // Tal: prikker paa terningen
  MINI.t_terning = function (cfg, niv) {
    var to = niv === 3, a = tilf(1, 6), b = to ? tilf(1, 6) : 0, n = a + b;
    var tekst = KB.t(to ? 'terning2' : 'terning1');
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(KB.talnavn(n) + '.')],
      byg: function (el) { visDel(el, '<div class="terninger">' + KB.terning(a) + (to ? KB.terning(b) : '') + '</div>'); talKnapper(el, n, 3, 1, to ? 12 : 6); } };
  };
  // Tal: find tallet
  MINI.t_find = function (cfg, niv) {
    var lo = niv === 3 ? 10 : niv === 2 ? 0 : 1, hi = niv === 3 ? 20 : niv === 2 ? 10 : 5, n = tilf(lo, hi), k = niv === 1 ? 3 : 4;
    var s = []; for (var i = lo; i <= hi; i++) s.push(i);
    var valg = valgAf(n, s, k), tekst = KB.fyld(KB.t('t_find'), { n: n });
    return { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(KB.talnavn(n) + '.')],
      byg: function (el) { var d = svarKnapper(el, valg.map(function (x) { return { html: KB.klods(x), svar: x === n, label: String(x) }; }), 'tal'); each(d.children, function (b, i) { if (valg[i] === n) b.classList.add('rigtigsvar'); }); } };
  };
  // Tal: find kortet med lige saa mange
  MINI.t_kort = function (cfg, niv) {
    var hi = niv === 3 ? 12 : 9, n = tilf(niv === 3 ? 4 : 1, hi), k = niv === 3 ? 4 : 3;
    var s = []; for (var i = 1; i <= hi; i++) s.push(i);
    var valg = valgAf(n, s.filter(function (x) { return Math.abs(x - n) <= (niv === 3 ? 2 : 4); }), k), tekst = KB.kortTekst(n);
    return { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), hint: vinkRigtig,
      byg: function (el) { visDel(el, '<div class="stortal">' + KB.klods(n) + '</div>'); var d = svarKnapper(el, valg.map(function (x) { return { html: KB.prikkort(x), svar: x === n, label: String(x) }; }), 'kort'); each(d.children, function (b, i) { if (valg[i] === n) b.classList.add('rigtigsvar'); }); } };
  };
  // Tal: hvor er der flest?
  MINI.t_flest = function (cfg, niv) {
    var id = en(['jordbaer', 'appelsin', 'aeble', 'kirsebaer', 'paere', 'stjerne', 'and']), g = niv === 3 ? 3 : 2, tal = [];
    var hi = Math.min(cfg.max, 10), fors = 0;
    if (niv === 1) { var lav = tilf(1, Math.max(1, hi - 3)); tal = bland([lav, tilf(lav + 3, Math.max(lav + 3, hi))]); }
    while (tal.length < g && fors++ < 200) { var x = tilf(1, hi); var ok = tal.every(function (y) { return y !== x && Math.abs(y - x) >= (niv === 1 ? 3 : 1); }); if (ok) tal.push(x); }
    if (tal.length < g) return null;
    if (niv === 3) { var mx = Math.max.apply(null, tal); if (!tal.some(function (y) { return mx - y === 1; })) tal[tal.indexOf(Math.min.apply(null, tal))] = mx - 1; }
    var mx2 = Math.max.apply(null, tal), tekst = KB.fyld(KB.t('t_flest'), { pl: KB.ting(id, 2) });
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(KB.talnavn(mx2) + '.')],
      byg: function (el) { var d = svarKnapper(el, tal.map(function (x) { return { html: '<div class="gruppe">' + tingHTML(id, x, 'spredt', { x0: 14, x1: 86, y0: 14, y1: 86 }) + '</div>', svar: x === mx2, label: String(x) }; }), 'grupper'); each(d.children, function (b, i) { if (tal[i] === mx2) b.classList.add('rigtigsvar'); }); } };
  };
  // Tal: tryk N ting ned i kurven
  MINI.t_tryk = function (cfg, niv) {
    var id = en(['aeble', 'jordbaer', 'appelsin', 'paere']), n = tilf(niv === 1 ? 1 : niv === 2 ? 2 : 5, niv === 1 ? 4 : niv === 2 ? 8 : 12), alle = Math.min(n + tilf(2, 4), 15);
    var tekst = KB.fyld(KB.t('t_tryk'), { n: n, ting: KB.ting(id, n) });
    var opg = { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), tjek: true, flere: true, efter: [KB.r(KB.talnavn(n) + '.')],
      hint: function () { var k = document.querySelector('.kurvfelt'); if (k) k.dataset.vis = n; },
      byg: function (el) {
        var src = KB.billede(id), ny = KB.erNy(id);
        visDel(el, '<div class="bord">' + Array.apply(null, Array(alle)).map(function (_, i) { return '<button class="tingknap" data-i="' + i + '" aria-label="' + KB.ting(id, 1) + '"><img class="ting ' + (ny ? 'ny' : 'gl') + '" src="' + src + '" alt=""></button>'; }).join('') + '</div>' +
          '<div class="kurvfelt">' + KB.kurv() + '<span class="ikurv"></span></div>', 'trykfelt');
        var bord = el.querySelector('.bord'), ik = el.querySelector('.ikurv');
        each(bord.children, function (b) {
          b.addEventListener('click', function () {
            if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;
            if (b.parentNode === bord) { ik.appendChild(b); delvis(b); } else { bord.appendChild(b); KB.klik(false); }
          });
        });
        opg.tjekFn = function () { if (ik.children.length === n) rigtig(el.querySelector('.kurvfelt')); else forkert(el.querySelector('.kurvfelt')); };
        opg.antalIKurv = function () { return ik.children.length; };
      } };
    return opg;
  };

  // Ord: hoer ordet, find billedet
  MINI.o_hoer = function (cfg, niv) {
    var ord = KB.ord(), n = cfg.n; if (ord.length < n) return null;
    var maal = en(ord), valg = bland([maal].concat(bland(ord.filter(function (o) { return o !== maal; })).slice(0, n - 1)));
    return { tavle: maal.hvor, sig: KB.rs(maal.hvor), hint: vinkRigtig, efter: [KB.r(cap(maal.vis) + '.')],
      byg: function (el) { var d = svarKnapper(el, valg.map(function (o) { return { html: billede(o.billede), svar: o === maal, label: o.vis, vis: o.vis }; }), 'billeder'); each(d.children, function (b, i) { if (valg[i] === maal) b.classList.add('rigtigsvar'); }); } };
  };
  // Ord: se billedet, find ordet
  MINI.o_se = function (cfg, niv) {
    var ord = KB.ord(); if (ord.length < 3) return null;
    var maal = en(ord), andre = ord.filter(function (o) { return o !== maal; });
    if (niv === 3) { var ens = andre.filter(function (o) { return o.vis.length && Math.abs(o.vis.length - maal.vis.length) <= 1; }); if (ens.length >= 2) andre = ens; }
    var valg = bland([maal].concat(bland(andre).slice(0, 2))), tekst = KB.t('o_se');
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(cap(maal.vis) + '.')],
      byg: function (el) { visDel(el, '<div class="stortbillede">' + billede(maal.billede) + '</div>'); var d = svarKnapper(el, valg.map(function (o) { return { html: '<span class="ordtekst">' + o.vis + '</span>', svar: o === maal, label: o.vis }; }), 'ord'); each(d.children, function (b, i) { if (valg[i] === maal) b.classList.add('rigtigsvar'); }); } };
  };
  // Ord: foerste bogstav mangler
  MINI.o_forbogstav = function (cfg, niv) {
    var ord = KB.ord().filter(function (o) { return o.vis.length <= 9; }); if (!ord.length) return null;
    var maal = en(ord), n = niv === 1 ? 2 : niv === 2 ? 3 : 4, b = maal.b;
    var valg = niv === 3 ? bland(lignende(b, n)) : valgAf(b, KB.ALFABET[KB.SPROG].filter(function (c) { return c !== 'ß'; }), n);
    var rest = maal.vis.slice(1).toUpperCase(), tekst = KB.t('o_forbogstav');
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(cap(maal.vis) + '.')],
      byg: function (el) {
        visDel(el, '<div class="ordvis">' + billede(maal.billede) + '<div class="ordklodser">' + KB.klods('?', { tom: 1 }) + rest.split('').map(function (c) { return c === ' ' ? '<span class="mellem"></span>' : c === '-' ? '<span class="streg">-</span>' : KB.klods(c, { farve: '#5A4A3A' }); }).join('') + '</div></div>');
        var d = svarKnapper(el, valg.map(function (c) { return { html: KB.klods(c), svar: c === b, label: c }; }), 'bogstaver'); each(d.children, function (x, i) { if (valg[i] === b) x.classList.add('rigtigsvar'); });
      } };
  };
  // Ord: byg ordet med brikker
  MINI.o_byg = function (cfg, niv) {
    var lo = niv === 2 ? 2 : 3, hi = niv === 2 ? 3 : 4;
    var ord = KB.ord().filter(function (o) { return /^[^ -]+$/.test(o.vis) && o.vis.length >= lo && o.vis.length <= hi; }); if (!ord.length) return null;
    var maal = en(ord), bog = maal.vis.toUpperCase().split(''), ekstra = niv === 3 ? [en(KB.ALFABET[KB.SPROG].filter(function (c) { return bog.indexOf(c) < 0 && c !== 'ß'; }))] : [];
    var brikker = bland(bog.concat(ekstra)), pos = 0, tekst = KB.fyld(KB.t('o_byg'), { ord: maal.vis });
    var opg = { tavle: tekst.replace(/\.$/, ''), sig: KB.rs(tekst), flere: true, efter: [KB.r(cap(maal.vis) + '.')],
      hint: function () { var b = [].filter.call(document.querySelectorAll('.brik:not(.lagt)'), function (x) { return x.dataset.c === bog[pos]; })[0]; if (b) b.classList.add('vink'); },
      byg: function (el) {
        visDel(el, '<div class="ordvis">' + billede(maal.billede) + '<div class="ordklodser pladser">' + bog.map(function () { return '<span class="plads">' + KB.klods('?', { tom: 1 }) + '</span>'; }).join('') + '</div></div>');
        var d = document.createElement('div'); d.className = 'svar bogstaver brikker'; d.dataset.n = brikker.length;
        d.innerHTML = brikker.map(function (c, i) { return '<button class="valgknap brik" data-c="' + c + '" aria-label="' + c + '">' + KB.klods(c) + '</button>'; }).join('');
        el.appendChild(d);
        each(d.children, function (b) {
          b.addEventListener('click', function () {
            if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;
            if (b.classList.contains('lagt')) return;
            if (b.dataset.c === bog[pos]) {
              var pl = el.querySelectorAll('.plads')[pos]; pl.innerHTML = KB.klods(bog[pos]); pl.classList.add('fyldt'); b.classList.add('lagt'); b.classList.remove('vink'); pos++; delvis(pl);
              if (pos >= bog.length) rigtig(el.querySelector('.ordvis'));
            } else forkert(b);
          });
        });
      } };
    return opg;
  };

  // Regning: og en til
  MINI.r_plus = function (cfg, niv) {
    var id = en(['jordbaer', 'aeble', 'appelsin', 'kirsebaer', 'paere']), tre = niv === 3 && Math.random() < 0.5, hi = cfg.max;
    var a = tilf(1, hi - (tre ? 2 : 1)), b = tilf(1, Math.min(niv === 1 ? 2 : 4, hi - a - (tre ? 1 : 0))), c = tre ? tilf(1, Math.max(1, Math.min(3, hi - a - b))) : 0;
    var sum = a + b + c, tekst = KB.fyld(KB.t(tre ? 'r_plus3' : 'r_plus'), { a: a, A: KB.ting(id, a), b: b, c: c });
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(KB.talnavn(sum) + '.')],
      byg: function (el) {
        var gr = function (x, k) { return '<div class="gruppe g' + k + '">' + tingHTML(id, x, 'raekke', { x0: 10, x1: 90, y0: 10, y1: 90 }) + '</div>'; };
        visDel(el, '<div class="regnestykke">' + gr(a, 1) + '<span class="tegn">+</span>' + gr(b, 2) + (tre ? '<span class="tegn">+</span>' + gr(c, 3) : '') + '</div>');
        talKnapper(el, sum, 3, 1, hi + 2);
      } };
  };
  // Regning: fuglen spiser
  MINI.r_minus = function (cfg, niv) {
    var id = en(['aeble', 'kirsebaer', 'jordbaer']), a = tilf(3, cfg.max), b = tilf(1, Math.min(3, a - 1)), rest = a - b;
    var tekst = KB.fyld(KB.t('r_minus'), { a: a, A: KB.ting(id, a), b: b });
    return { tavle: tekst, sig: KB.rs(tekst), hint: vinkRigtig, efter: [KB.r(KB.talnavn(rest) + '.')],
      byg: function (el) {
        var d = visDel(el, '<div class="minus"><div class="gruppe">' + tingHTML(id, a, 'raekke', { x0: 8, x1: 92, y0: 20, y1: 90 }) + '</div>' + KB.fugl() + '</div>');
        var t = d.querySelectorAll('.ting');
        setTimeout(function () { for (var i = 0; i < b; i++) t[t.length - 1 - i].classList.add('spist'); d.querySelector('.fuglbillede').classList.add('flyver'); }, KB.TEST ? 0 : 1400);
        talKnapper(el, rest, 3, 0, cfg.max);
      } };
  };
  // Regning: del mellem to tallerkener
  MINI.r_del = function (cfg, niv) {
    var id = en(['kirsebaer', 'jordbaer', 'aeble']), a = 2 * tilf(niv === 2 ? 1 : 2, niv === 2 ? 3 : 5), givet = [0, 0];
    var tekst = KB.fyld(KB.t('r_del'), { a: a, A: KB.ting(id, a) });
    var opg = { tavle: tekst, sig: KB.rs(tekst), flere: true, efter: [KB.replik('ens'), KB.r(KB.talnavn(a / 2) + '.')],
      hint: function () { var t = document.querySelectorAll('.tallerken'); var i = givet[0] <= givet[1] ? 0 : 1; if (t[i]) t[i].classList.add('vink'); },
      nulstil: function () { givet = [0, 0]; if (opg.el) opg.tegn(); },
      byg: function (el) { opg.el = el; opg.tegn(); },
      tegn: function () {
        var el = opg.el; el.innerHTML = '';
        var src = KB.billede(id), ny = KB.erNy(id);
        visDel(el, '<div class="bunke">' + Array.apply(null, Array(a)).map(function () { return '<img class="ting ' + (ny ? 'ny' : 'gl') + '" src="' + src + '" alt="">'; }).join('') + '</div>' +
          '<div class="tallerkener">' + ['#C94F3D', '#3B78B0'].map(function (f, i) { return '<button class="tallerken" data-i="' + i + '" aria-label="' + (i ? 'Blå' : 'Rød') + '">' + KB.tallerken(f) + '<span class="paa"></span></button>'; }).join('') + '</div>', 'delfelt');
        each(el.querySelectorAll('.tallerken'), function (t) {
          t.addEventListener('click', function () {
            if (S.status !== 'WAIT' && S.status !== 'PROMPT') return;
            var bunke = el.querySelector('.bunke'); if (!bunke.children.length) return;
            t.classList.remove('vink');
            t.querySelector('.paa').appendChild(bunke.lastElementChild); givet[Number(t.dataset.i)]++; delvis(t);
            if (!bunke.children.length) { if (givet[0] === givet[1]) rigtig(null); else forkert(null, KB.replik('uens')); }
          });
        });
      } };
    return opg;
  };

  // ---------- niveauer pr. diskette ----------
  KB.NIVEAU = {
    bogstaver: [{ typer: ['b_find', 'b_ballon', 'b_start'], n: 3 }, { typer: ['b_find', 'b_ballon', 'b_start', 'b_par', 'b_mangler'], n: 4 }, { typer: ['b_find', 'b_par', 'b_ballon', 'b_start', 'b_mangler'], n: 4 }],
    tal: [{ typer: ['t_hvormange', 't_terning', 't_tryk', 't_flest', 't_find'], min: 1, max: 5 }, { typer: ['t_hvormange', 't_terning', 't_tryk', 't_flest', 't_kort', 't_find'], min: 1, max: 10 }, { typer: ['t_hvormange', 't_terning', 't_tryk', 't_flest', 't_kort', 't_find'], min: 6, max: 20 }],
    ord: [{ typer: ['o_hoer', 'o_forbogstav'], n: 3 }, { typer: ['o_hoer', 'o_se', 'o_forbogstav', 'o_byg'], n: 4 }, { typer: ['o_hoer', 'o_se', 'o_forbogstav', 'o_byg'], n: 6 }],
    regning: [{ typer: ['r_plus'], max: 5 }, { typer: ['r_plus', 'r_minus', 'r_del'], max: 10 }, { typer: ['r_plus', 'r_minus', 'r_del'], max: 10 }]
  };
  KB.MINI = MINI;

  // ---------- robot (kun til test): loeser den aktuelle opgave ----------
  KB.robot = function () {
    var o = S.opg; if (!o || (S.status !== 'WAIT' && S.status !== 'PROMPT')) return false;
    var r = document.querySelector('.svar .rigtigsvar'); if (r) { r.click(); return true; }
    if (o.type === 'b_ballon') { var b = document.querySelector('.ballon[data-rigtig="1"]:not(.fundet)'); if (b) { b.click(); return true; } }
    if (o.type === 't_tryk') { var n = Number((/\d+/.exec(o.tavle) || [0])[0]); if (o.antalIKurv() < n) { document.querySelector('.bord .tingknap').click(); return true; } $('tjek').click(); return true; }
    if (o.type === 'o_byg') { o.hint(); var v = document.querySelector('.brik.vink'); if (v) { v.click(); return true; } }
    if (o.type === 'r_del') { var t = document.querySelectorAll('.tallerken'), p = document.querySelectorAll('.tallerken .paa'); (p[0].children.length <= p[1].children.length ? t[0] : t[1]).click(); return true; }
    return false;
  };

  // ---------- indstillinger og sprog ----------
  var klikCtx = null;
  KB.klik = function (hoej) {
    if (!ind.lyd || KB.TEST) return;
    try {
      klikCtx = klikCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = klikCtx.createOscillator(), g = klikCtx.createGain(), t = klikCtx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(hoej ? 880 : 300, t); o.frequency.exponentialRampToValueAtTime(hoej ? 1320 : 220, t + .09);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .14);
      o.connect(g); g.connect(klikCtx.destination); o.start(t); o.stop(t + .15);
    } catch (e) {}
  };
  function tegnIndst() {
    each(document.querySelectorAll('.vippe[data-ind]'), function (v) {
      var til = !!ind[v.dataset.ind], r = v.closest('.linje'), sm = r.querySelector('small');
      v.setAttribute('aria-checked', String(til)); r.classList.toggle('slukket', !til);
      if (sm) sm.textContent = til ? sm.dataset.til : sm.dataset.fra;
    });
    var n = KB.LYD ? Object.keys(KB.LYD[KB.SPROG] || {}).length : 0;
    $('lydstatus').textContent = 'Oplæsning: ' + n + ' færdige lydfiler på dette sprog. Resten læses af enhedens egen stemme, hvis den har en.';
    tegnSprog();
  }
  function tegnSprog() {
    each(document.querySelectorAll('[data-sprog]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.sprog === ind.sprog)); });
    document.documentElement.lang = ind.sprog;
    each(document.querySelectorAll('.under'), function (u) { u.textContent = KB.sprog().under; });
  }
  function vaelgSprog(id) {
    if (id === ind.sprog) return;
    KB.klik(true); ind.sprog = id; KB.SPROG = id; gem();
    KB.lyd.stop(); tegnSprog(); bygHjem(); bygStart();
    if (!$('indst').hidden) tegnIndst();
  }
  function aabnIndst() { S.pause = true; clearTimeout(S.timer); KB.lyd.stop(); tegnIndst(); $('indst').hidden = false; }
  function lukIndst() { $('indst').hidden = true; S.pause = false; if (S.status === 'HOME') { bygHjem(); tal([KB.replik('choose')]); } }

  // Startskaermen: klodser rundt om startknappen
  function bygStart() {
    var a = KB.ALFABET[KB.SPROG], ekstra = KB.SPROG === 'da' ? ['Æ', 'Ø', 'Å'] : KB.SPROG === 'de' ? ['Ä', 'Ö', 'ß'] : ['X', 'Y', 'Z'];
    var t = ['A', 'B', 'C', '1', '2', '3'].concat(ekstra);
    $('startklodser').innerHTML = t.map(function (c, i) { return '<span class="sk sk' + i + '">' + KB.klods(c) + '</span>'; }).join('') +
      ['jordbaer', 'aeble', 'stjerne'].map(function (id, i) { return '<img class="st st' + i + ' ' + (KB.erNy(id) ? 'ny' : 'gl') + '" src="' + KB.billede(id) + '" alt="">'; }).join('');
    if (KB.NYE && KB.NYE.startskaerm) { $('start').style.setProperty('--startbg', 'url(assets/billeder/ny/startskaerm.webp)'); $('start').classList.add('malet'); }
  }

  function bind() {
    $('startknap').addEventListener('click', function () { KB.lyd.laasOp(); $('start').hidden = true; visHjem(true); });
    $('hjemknap').addEventListener('click', function () { visHjem(false); });
    $('sluthjem').addEventListener('click', function () { visHjem(false); });
    $('igen').addEventListener('click', function () { $('slut').hidden = true; startRunde(); });
    $('videre').addEventListener('click', function () { $('slut').hidden = true; S.niveau = Math.min(3, S.niveau + 1); startRunde(); });
    $('naeste').addEventListener('click', function () { if (S.status === 'NEXT') nyOpgave(); });
    $('tjek').addEventListener('click', function () { if ((S.status === 'WAIT' || S.status === 'PROMPT') && S.opg && S.opg.tjekFn) S.opg.tjekFn(); });
    $('niveauluk').addEventListener('click', function () { visHjem(false); });
    $('tavle').addEventListener('click', function () { if (S.status === 'WAIT' || S.status === 'PROMPT') { S.status = 'PROMPT'; sigOpgave(); } });
    $('aabn-indst').addEventListener('click', aabnIndst);
    $('lukindst').addEventListener('click', lukIndst);
    each(document.querySelectorAll('[data-sprog]'), function (b) { b.addEventListener('click', function () { vaelgSprog(b.dataset.sprog); }); });
    each(document.querySelectorAll('.vippe[data-ind]'), function (v) {
      v.addEventListener('click', function () { var k = v.dataset.ind; ind[k] = ind[k] ? 0 : 1; gem(); if (k === 'lyd') KB.lyd.sluk(!ind.lyd); KB.klik(!!ind[k]); tegnIndst(); });
    });
    (function () {
      var n = $('nulstil'), t = null;
      function slip() { clearTimeout(t); n.classList.remove('holder'); }
      n.addEventListener('pointerdown', function () { n.classList.add('holder'); t = setTimeout(function () { n.classList.remove('holder'); KB.frem.nulstil(); bygHjem(); KB.klik(false); n.querySelector('.nt').textContent = 'Stjernerne er nulstillet'; }, 1400); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { n.addEventListener(e, slip); });
    })();
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#app')) e.preventDefault(); });
  }

  $('versionsnote').textContent = 'Version ' + KB.VERSION + ' (prototype). Fire disketter med tre niveauer hver: Bogstaver, Tal, Ord og Regning. Dansk, engelsk og tysk.';
  bygHjem(); bind(); tegnSprog(); bygStart(); baggrund(null);
  KB.visHjem = visHjem; KB.vaelgNiveau = vaelgNiveau; KB.vaelgDisk = vaelgDisk; KB.vaelgSprog = vaelgSprog; KB.nyOpgave = nyOpgave;
})();
