/* PixelLearning: sprog (dansk og engelsk)
   Dansk er kilden og staar i siderne. Engelsk er en ordbog i /sprog-en.js fra dansk tekst til engelsk.
   Sproget vaelges med ?lang=en eller ?lang=da, ellers det senest valgte (localStorage pl_sprog), ellers dansk.
   Paa engelsk oversaettes tekst og aria-label, title, alt, placeholder og data-zoom, ogsaa det, scripts saetter ind senere.
   Mangler en tekst i ordbogen, bliver den staaende paa dansk. Lyd og oplaesning oversaettes ikke.
   Test: node tools/test_sprog.cjs */
(function () {
  'use strict';
  var W = window, D = document, KEY = 'pl_sprog';

  var valgt = true;   // falsk, naar gaesten ikke selv har valgt sprog endnu
  function vaelg() {
    var m = /[?&](?:lang|sprog)=(da|en)\b/.exec(location.search);
    if (m) { try { localStorage.setItem(KEY, m[1]); } catch (e) {} return m[1]; }
    try { var s = localStorage.getItem(KEY); if (s === 'da' || s === 'en') return s; } catch (e) {}
    valgt = false;
    return 'da';   // altid dansk uden et valg, saa soegemaskiner og test ser den danske side
  }
  var lang = vaelg(), EN = lang === 'en';
  var ORD = {}, REGLER = [];

  /* Hvilke sprog hvert spil kan spilles paa. Bruges til flagene paa forsiden og paa temasiderne. */
  var SPIL = {
    odderen: ['da'], tandfeen: ['da'], zoo: ['da'], kloevergaarden: ['da'], kenddyrene: ['da', 'en', 'de'], kendbogstaverne: ['da', 'en', 'de'], kendmaskinerne: ['da', 'en', 'de'], skraldehelten: ['da'], majegvaeremed: ['da'], klartiltoget: ['da'], musen: ['da'], jegkanselv: ['da'],
    julefrokost: ['da'], deloitte: ['en'], frb: ['da']
  };
  var NAVN = { da: { da: 'dansk', en: 'engelsk', de: 'tysk' }, en: { da: 'Danish', en: 'English', de: 'German' } };

  /* Pixelflag, 14 x 10 */
  function flag(k) {
    var r = '', x, y, R = function (x, y, w, h, f) { r += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; };
    if (k === 'da') { R(0, 0, 14, 10, '#C8102E'); R(4, 0, 2, 10, '#fff'); R(0, 4, 14, 2, '#fff'); }
    else if (k === 'de') { R(0, 0, 14, 4, '#1b1b1b'); R(0, 3, 14, 4, '#DD0000'); R(0, 7, 14, 3, '#FFCE00'); }
    else {
      R(0, 0, 14, 10, '#1F3A93');
      for (x = 0; x < 14; x++) { y = Math.round(x * 9 / 13); R(x, y, 1, 1, '#fff'); R(13 - x, y, 1, 1, '#fff'); }
      R(0, 3, 14, 4, '#fff'); R(5, 0, 4, 10, '#fff'); R(0, 4, 14, 2, '#C8102E'); R(6, 0, 2, 10, '#C8102E');
    }
    return '<svg class="pl-flag" viewBox="0 0 14 10" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }
  /* Flagene for et spil, fx PL.flag_spil('kenddyrene') */
  function flagSpil(slug) {
    var l = SPIL[slug] || ['da'], n = NAVN[lang];
    return '<span class="pl-flags" translate="no" role="img" aria-label="' + (EN ? 'Languages: ' : 'Sprog: ') +
      l.map(function (k) { return n[k]; }).join(', ') + '">' + l.map(flag).join('') + '</span>';
  }

  /* ---------- oversaettelse ---------- */
  function slaaOp(k) {
    if (Object.prototype.hasOwnProperty.call(ORD, k)) return ORD[k];
    for (var i = 0; i < REGLER.length; i++) {
      var m = REGLER[i][0].exec(k);
      if (m) return REGLER[i][1].apply(null, m);
    }
    return null;
  }
  function tr(s) {
    if (!EN || s == null) return s;
    s = String(s);
    var k = s.replace(/\s+/g, ' ').trim();
    if (!k) return s;
    var v = slaaOp(k);
    if (v == null || v === k) return s;
    return (/^\s/.test(s) ? ' ' : '') + v + (/\s$/.test(s) ? ' ' : '');
  }
  var ATTR = ['aria-label', 'title', 'alt', 'placeholder', 'data-zoom'];
  function spring(el) {   // spring script, style, svg og alt med translate="no" over
    for (; el && el.nodeType === 1; el = el.parentNode) {
      var t = el.nodeName;
      if (t === 'SCRIPT' || t === 'STYLE' || t === 'svg' || t === 'SVG' || t === 'TEXTAREA' || el.getAttribute('translate') === 'no') return true;
    }
    return false;
  }
  var venter = [];
  function aaben(n) {   // den sidste tekst, parseren er i gang med, kan faa mere tekst: vent med den
    if (D.readyState !== 'loading') return false;
    for (; n && n !== D.documentElement; n = n.parentNode) if (n.nextSibling) return false;
    return true;
  }
  function tekst(n, tving) {
    var s = n.nodeValue;
    if (!s || !/\S/.test(s) || spring(n.parentNode)) return;
    if (!tving && aaben(n)) { if (venter.indexOf(n) < 0) venter.push(n); return; }
    var v = tr(s);
    if (v !== s) n.nodeValue = v;
  }
  function attr(el) {
    for (var i = 0; i < ATTR.length; i++) {
      var a = el.getAttribute(ATTR[i]);
      if (a) { var v = tr(a); if (v !== a) el.setAttribute(ATTR[i], v); }
    }
  }
  function dom(rod, tving) {
    if (!EN) return;
    rod = rod || D.documentElement;
    if (rod.nodeType === 3) { tekst(rod, tving); return; }
    if (rod.nodeType !== 1 && rod.nodeType !== 9) return;
    if (rod.nodeType === 1) { if (spring(rod)) return; attr(rod); }
    var w = D.createTreeWalker(rod, 5, { acceptNode: function (n) {   // 5 = elementer og tekst
      if (n.nodeType !== 1) return 1;
      var t = n.nodeName;
      return (t === 'SCRIPT' || t === 'STYLE' || t === 'svg' || t === 'SVG' || t === 'TEXTAREA' || n.getAttribute('translate') === 'no') ? 2 : 1;   // 2 = spring hele grenen over
    } }), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) tekst(n, tving); else attr(n); }
  }
  function alt() {   // hele siden, ogsaa titlen og beskrivelsen
    venter = [];
    dom(D.documentElement, true);
    if (D.title) { var t = tr(D.title); if (t !== D.title) D.title = t; }
    var m = D.querySelector('meta[name="description"]');
    if (m) { var c = tr(m.getAttribute('content')); if (c !== m.getAttribute('content')) m.setAttribute('content', c); }
    var k = D.querySelector('link[rel="canonical"]');   // den engelske side peger paa sig selv
    if (k && !/[?&]lang=en/.test(k.href)) k.setAttribute('href', k.href + (k.href.indexOf('?') < 0 ? '?' : '&') + 'lang=en');
  }

  /* ---------- sprogvaelger og flag paa temasiderne ---------- */
  function skift(til) {
    try { localStorage.setItem(KEY, til); } catch (e) {}
    var q = location.search.replace(/([?&])(?:lang|sprog)=[^&]*&?/g, '$1').replace(/[?&]$/, '');
    if (til === 'en') q += (q ? '&' : '?') + 'lang=en';
    location.href = location.pathname + q + location.hash;
  }
  var CSS = '.pl-flag{display:block;width:28px;height:20px;border-radius:3px}' +
    '.pl-flags{display:inline-flex;gap:4px;align-items:center;vertical-align:middle}' +
    '.pl-sprog{display:inline-flex;gap:6px;align-items:center;flex:none;margin-left:8px}' +
    '.pl-sprog button{border:2px solid transparent;border-radius:7px;background:none;padding:3px;cursor:pointer;opacity:.5;line-height:0;min-width:38px;min-height:30px}' +
    '.pl-sprog button:hover{opacity:1}' +
    '.pl-sprog button[aria-pressed=true]{opacity:1;border-color:#FFC83D;background:rgba(255,255,255,.12)}' +
    '@keyframes pl-vink{0%,100%{transform:none}50%{transform:scale(1.25) rotate(-6deg)}}' +
    '.pl-sprog button.vink{opacity:1;animation:pl-vink .7s ease-in-out 1s 3}' +
    '@media(prefers-reduced-motion:reduce){.pl-sprog button.vink{animation:none}}' +
    '.pl-sprog.fri{position:fixed;right:10px;top:10px;z-index:99;background:#141D42;border-radius:10px;padding:4px}' +
    '.tile .scr .pl-flags{position:absolute;left:8px;bottom:8px;z-index:2;background:rgba(20,29,66,.88);padding:4px 5px;border-radius:7px}' +
    '.tile .scr .pl-flag{width:21px;height:15px;border-radius:2px;image-rendering:pixelated}' +
    '.chip .pl-flag{width:21px;height:15px;border-radius:2px}' +
    'html[lang=en] .tile.soon .scr::after{content:"Soon"}' +
    '@media(max-width:600px){.tile .scr .pl-flags{left:6px;bottom:6px;padding:3px 4px}.tile .scr .pl-flag{width:17px;height:12px}.links .pl-sprog{margin-left:auto}}' +
    /* temasider paa smaa skaerme: kun flaget for det andet sprog, saa menuen bliver paa en linje */
    '@media(max-width:480px){.nav>.wrap{column-gap:8px}.nav>.wrap>.back{padding-left:6px;padding-right:6px}.nav>.wrap>.pl-sprog{margin-left:0}.nav>.wrap>.pl-sprog button{min-width:0;padding:2px}.nav>.wrap>.pl-sprog .pl-flag{width:24px;height:17px}.nav>.wrap>.pl-sprog button[aria-pressed=true]{display:none}.nav>.wrap>.pl-sprog button{opacity:1}}';
  function vaelger() {
    var st = D.createElement('style'); st.textContent = CSS; D.head.appendChild(st);
    var v = D.createElement('span');
    v.className = 'pl-sprog'; v.setAttribute('translate', 'no'); v.setAttribute('role', 'group');
    v.setAttribute('aria-label', 'Sprog / Language');
    v.innerHTML = [['da', 'Dansk'], ['en', 'English']].map(function (s) {
      return '<button type="button" data-pl-sprog="' + s[0] + '" aria-pressed="' + (s[0] === lang) + '" aria-label="' + s[1] + '" title="' + s[1] + '">' + flag(s[0]) + '</button>';
    }).join('');
    v.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b && b.getAttribute('data-pl-sprog') !== lang) skift(b.getAttribute('data-pl-sprog'));
    });
    /* gaester med en browser paa et andet sprog end dansk: det engelske flag vinker tre gange */
    if (!valgt && !/^da\b/i.test(navigator.language || 'da')) v.querySelector('[data-pl-sprog=en]').className = 'vink';
    var sted = D.querySelector('.nav .links, .nav nav') || D.querySelector('.nav .wrap, .nav .nav-in');
    if (sted) sted.appendChild(v); else { v.className += ' fri'; D.body.appendChild(v); }
    /* temasider: et flagmaerke ved siden af de andre maerker, og linket til spillet paa det valgte sprog */
    var m = /^\/([a-z0-9]+)-spil(?:\.html)?\/?$/.exec(location.pathname), chips = D.querySelector('.hero .chips');
    if (m && SPIL[m[1]] && chips && !chips.querySelector('.pl-flags')) {
      var c = D.createElement('span'); c.className = 'chip'; c.innerHTML = flagSpil(m[1]); chips.appendChild(c);
    }
    if (EN) [].forEach.call(D.querySelectorAll('a[href="/kenddyrene/"]'), function (a) { a.setAttribute('href', '/kenddyrene/?sprog=en'); });
  }

  W.PL = {
    lang: lang, en: EN, spil: SPIL, flag: flag, flag_spil: flagSpil, tr: tr, dom: dom, skift: skift,
    v: function (da, en) { return EN ? en : da; },
    ord: function (o, regler) { for (var k in o) ORD[k] = o[k]; if (regler) REGLER = REGLER.concat(regler); },
    _ord: ORD
  };

  if (EN) {
    D.documentElement.lang = 'en';
    D.write('<script src="/sprog-en.js"><\/script>');
    new MutationObserver(function (ms) {
      var i, j, m, n;
      if (venter.length) { var v = venter; venter = []; for (i = 0; i < v.length; i++) if (v[i].parentNode) tekst(v[i]); }
      for (i = 0; i < ms.length; i++) {
        m = ms[i];
        if (m.type === 'characterData') tekst(m.target);
        else if (m.type === 'attributes') { if (!spring(m.target)) attr(m.target); }
        else for (j = 0; j < m.addedNodes.length; j++) { n = m.addedNodes[j]; if (n.nodeType === 1 || n.nodeType === 3) dom(n); }
      }
    }).observe(D.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  function klar() { vaelger(); if (EN) alt(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', klar); else klar();
})();
