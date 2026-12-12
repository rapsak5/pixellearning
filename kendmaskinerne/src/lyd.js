// Kend Dyrene: lyd. En lyd ad gangen. Faerdige lydfiler (Isabella) foerst, ellers telefonens danske stemme
// som nodloesning under udvikling. Mangler begge, gaar spillet videre uden lyd.
(function () {
  var KD = window.KD;
  var el = new Audio();
  el.preload = 'auto';
  var token = 0, timer = null, slukket = false, laastOp = false;
  // Hentede lydfiler ligger i hukommelsen som blob-URL, saa naeste replik starter uden at vente paa netvaerket
  var cache = {}, henter = {};

  function findes(klip) { return !!(KD.LYDFILER && KD.LYDFILER[klip]); }
  function kilde(klip) { return cache[klip] || (KD.LYDMAPPE + klip); }

  // Noedstemme paa det valgte sprog (da, en eller de)
  function danskStemme() {
    try {
      var v = window.speechSynthesis.getVoices(), re = new RegExp('^' + (KD.SPROG || 'da'), 'i');
      for (var i = 0; i < v.length; i++) if (re.test(v[i].lang)) return v[i];
    } catch (e) {}
    return null;
  }

  function stop() {
    token++;
    clearTimeout(timer);
    try { el.onended = el.onerror = null; el.pause(); } catch (e) {}
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
  }

  function vent(ms, min) {
    return new Promise(function (ok) { timer = setTimeout(function () { ok(min === token); }, ms); });
  }

  function nodstemme(tekst, min) {
    return new Promise(function (ok) {
      var faerdig = false;
      function slut() { if (faerdig) return; faerdig = true; clearTimeout(vagt); ok(min === token); }
      var vagt = setTimeout(slut, 6000);
      var st = danskStemme();
      if (!st || KD.TEST) { clearTimeout(vagt); return setTimeout(slut, KD.TEST ? 30 : 700); }
      try {
        var u = new SpeechSynthesisUtterance(tekst);
        u.lang = KD.sprog ? KD.sprog().lang : 'da-DK'; u.voice = st; u.rate = 0.92;
        u.onend = slut; u.onerror = slut;
        window.speechSynthesis.speak(u);
      } catch (e) { slut(); }
    });
  }

  function spilEn(ting, min) {
    if (min !== token) return Promise.resolve(false);
    if (KD.TEST) return vent(20, min);          // robotten venter ikke paa lyd
    if (slukket) return vent(500, min);
    if (!findes(ting.klip)) return nodstemme(ting.tekst, min);
    return new Promise(function (ok) {
      var faerdig = false;
      function slut(godt) {
        if (faerdig) return; faerdig = true; clearTimeout(vagt);
        el.onended = el.onerror = null;
        if (godt || min !== token) return ok(min === token);
        nodstemme(ting.tekst, min).then(ok);
      }
      var vagt = setTimeout(function () { slut(true); }, 12000);
      el.onended = function () { KD.lyd.afspillet++; slut(true); };
      el.onerror = function () { slut(false); };
      el.src = kilde(ting.klip);
      var p;
      try { p = el.play(); } catch (e) { return slut(false); }
      if (p && p.catch) p.catch(function () { slut(false); });
    });
  }

  // Siger en raekke replikker efter hinanden. Svarer true, hvis den fik lov at tale faerdig.
  function sig(liste) {
    stop();
    var min = token;
    var p = Promise.resolve(true);
    liste.forEach(function (ting, i) {
      p = p.then(function (ok) {
        if (!ok) return false;
        return (i ? vent(KD.TEST ? 5 : 180, min) : Promise.resolve(true)).then(function (ok2) { return ok2 ? spilEn(ting, min) : false; });
      });
    });
    return p;
  }

  // Skal kaldes fra et rigtigt tryk, saa telefonen giver lov til lyd
  function laasOp() {
    if (laastOp) return;
    laastOp = true;
    try {
      el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
      var p = el.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
    try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch (e) {}
  }

  // Henter én lydfil ind i hukommelsen. Giver et promise, saa forhaandshentningen kan styre, hvor mange der hentes ad gangen.
  function hentEn(k) {
    if (!k || !findes(k) || cache[k] || henter[k]) return Promise.resolve();
    henter[k] = 1;
    if (!window.fetch || !window.URL || !URL.createObjectURL) { var a = new Audio(); a.preload = 'auto'; a.src = KD.LYDMAPPE + k; return Promise.resolve(); }
    return fetch(KD.LYDMAPPE + k).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { cache[k] = URL.createObjectURL(b); })
      .catch(function () { henter[k] = 0; });
  }
  function hentFrem(liste) {
    liste.forEach(function (ting) { hentEn(ting && ting.klip); });
  }

  KD.lyd = {
    afspillet: 0, sig: sig, stop: stop, laasOp: laasOp, hentFrem: hentFrem, hentEn: hentEn, findes: findes,
    iCache: function (k) { return !!cache[k]; },
    sluk: function (ja) { slukket = !!ja; if (slukket) stop(); },
    erSlukket: function () { return slukket; },
    harIsabella: function () { return !!(KD.LYDFILER && Object.keys(KD.LYDFILER).length); }
  };
})();
