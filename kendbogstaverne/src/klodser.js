// Kend bogstaverne og tallene: alt, der tegnes i kode. Bogstaver og tal som traeklodser (saa Æ, Ø, Å, Ä, Ö, Ü og ß
// altid er rigtige), terninger, balloner, kurv, tallerkener og enkle reserver til tingene, der skal taelles.
(function () {
  var KB = window.KB;
  var FARVER = ['#C94F3D', '#3B78B0', '#4C8A38', '#C98A12', '#86569F', '#C65F78', '#2E8C86'];
  function farve(t) { var s = 0; for (var i = 0; i < t.length; i++) s += t.charCodeAt(i) * (i + 3); return FARVER[s % FARVER.length]; }
  KB.farve = farve;

  // Traeklods med et tegn (bogstav eller tal). Gradienterne staar en gang i index.html (#kb-defs).
  KB.klods = function (tegn, opt) {
    opt = opt || {};
    var f = opt.farve || farve(String(tegn)), n = String(tegn).length;
    var str = n === 1 ? 64 : n === 2 ? 50 : 38;
    return '<svg class="klods' + (opt.tom ? ' tom' : '') + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<rect x="5" y="9" width="90" height="88" rx="16" fill="#8E6236" opacity=".45"/>' +
      '<rect x="4" y="4" width="92" height="88" rx="16" fill="url(#kb-trae)" stroke="#9C6B3B" stroke-width="2.5"/>' +
      '<rect x="12" y="11" width="76" height="72" rx="11" fill="url(#kb-trae2)"/>' +
      '<path d="M14 30c20-4 50 4 72-2M14 58c24 5 46-5 72 2M18 74c18-3 40 3 66-1" fill="none" stroke="#B07D46" stroke-width="1.3" opacity=".35"/>' +
      (opt.tom ? '<text x="50" y="50" class="kt" fill="#B9915F" font-size="' + str + '">?</text>' :
      '<text x="50" y="50" class="kt" fill="' + f + '" font-size="' + str + '">' + tegn + '</text>') +
      '</svg>';
  };

  // Ballon med et bogstav
  KB.ballon = function (tegn, nr) {
    var f = FARVER[nr % FARVER.length];
    return '<svg class="ballonsvg" viewBox="0 0 100 150" aria-hidden="true">' +
      '<path d="M50 118c-2 8 4 12 0 20s3 10 0 12" fill="none" stroke="#7B6A55" stroke-width="2"/>' +
      '<ellipse cx="50" cy="58" rx="42" ry="52" fill="' + f + '"/>' +
      '<path d="M44 108h12l-6 9z" fill="' + f + '"/>' +
      '<ellipse cx="34" cy="34" rx="9" ry="15" fill="#fff" opacity=".35" transform="rotate(-25 34 34)"/>' +
      '<text x="50" y="62" class="kt" fill="#FFF6E5" font-size="54">' + tegn + '</text></svg>';
  };

  // Terning med 1 til 6 prikker
  var PRIK = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[29, 24], [71, 24], [29, 50], [71, 50], [29, 76], [71, 76]] };
  KB.terning = function (n) {
    return '<svg class="terning" viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="8" width="90" height="88" rx="18" fill="#BDAE92"/>' +
      '<rect x="4" y="4" width="92" height="88" rx="18" fill="#FFFDF6" stroke="#CDBE9E" stroke-width="3"/>' +
      PRIK[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + (p[1] - 2) + '" r="8.5" fill="#2F3A4A"/>'; }).join('') + '</svg>';
  };
  // Kort med n prikker i et fast moenster (bruges i "Find kortet")
  KB.prikkort = function (n) {
    var pos = [];
    var kol = n <= 3 ? n : n <= 4 ? 2 : n <= 6 ? 3 : n <= 9 ? 3 : 4, rk = Math.ceil(n / kol);
    for (var i = 0; i < n; i++) { var r = Math.floor(i / kol), k = i % kol, iRk = Math.min(kol, n - r * kol);
      pos.push([50 + (k - (iRk - 1) / 2) * (80 / Math.max(kol, 2.5)), 50 + (r - (rk - 1) / 2) * (100 / Math.max(rk, 2.5))]); }
    return '<svg class="prikkort" viewBox="0 0 100 130" aria-hidden="true"><rect x="4" y="4" width="92" height="122" rx="14" fill="#FFFDF6" stroke="#D9C9A6" stroke-width="3"/>' +
      pos.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + (p[1] * 1.3 - 0).toFixed(1) + '" r="' + (n > 9 ? 6 : 8.5) + '" fill="#C94F3D"/>'; }).join('') + '</svg>';
  };

  KB.kurv = function () {
    return '<svg class="kurvsvg" viewBox="0 0 200 120" aria-hidden="true" preserveAspectRatio="none">' +
      '<path d="M40 30c0-30 120-30 120 0" fill="none" stroke="#8A5A2B" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M8 34h184l-18 80H26z" fill="#C08A4E" stroke="#8A5A2B" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M14 54h172M18 74h164M22 94h156" stroke="#9C6A35" stroke-width="5"/>' +
      '<path d="M50 34l-4 80M80 34l-2 80M110 34v80M140 34l2 80M168 34l-8 80" stroke="#A8743D" stroke-width="3" opacity=".7"/>' +
      '<rect x="4" y="26" width="192" height="14" rx="7" fill="#D19A5A" stroke="#8A5A2B" stroke-width="4"/></svg>';
  };
  KB.tallerken = function (f) {
    return '<svg class="tallerkensvg" viewBox="0 0 200 120" aria-hidden="true"><ellipse cx="100" cy="66" rx="96" ry="50" fill="#9A8C76" opacity=".35"/>' +
      '<ellipse cx="100" cy="60" rx="96" ry="50" fill="' + f + '"/><ellipse cx="100" cy="60" rx="74" ry="36" fill="#FFFDF6"/>' +
      '<ellipse cx="100" cy="63" rx="64" ry="28" fill="#F2EBDD"/></svg>';
  };
  KB.trae = function () {
    return '<svg class="traesvg" viewBox="0 0 400 300" aria-hidden="true" preserveAspectRatio="none">' +
      '<path d="M185 300c6-60 4-110-8-150h46c-12 40-14 90-8 150z" fill="#7A5232"/>' +
      '<path d="M200 190c-30-20-50-30-70-60M205 180c30-20 50-40 66-70" stroke="#7A5232" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 140c-30-50 10-110 70-110 20-30 90-40 120-10 50-20 120 10 130 60 40 30 30 100-20 115-30 30-90 30-120 10-40 25-110 20-140-10-40 0-60-30-40-55z" fill="#6F9A45"/>' +
      '<path d="M70 120c10-40 50-60 90-60M240 60c40 0 80 20 90 60" stroke="#8DB85E" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/></svg>';
  };
  KB.fugl = function () { return '<img class="fuglbillede" src="' + KB.billede('kd/musvit') + '" alt="">'; };

  // ---------- reserver til tingene (kodetegnet), til Gemini-tegningerne er klar ----------
  function svg(indhold) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + indhold + '</svg>'; }
  KB.KODE = {
    aeble: svg('<path d="M50 30c-14-10-38-6-38 22 0 26 20 42 32 40 4-1 8-3 6-3 2 0 2 2 6 3 12 2 32-14 32-40 0-28-24-32-38-22z" fill="#C8352B"/><path d="M50 30c-6-12-4-20 0-24" stroke="#6A4322" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M53 20c8-10 20-10 26-6-6 8-16 10-26 6z" fill="#5E8C34"/><ellipse cx="32" cy="44" rx="6" ry="11" fill="#fff" opacity=".35" transform="rotate(20 32 44)"/>'),
    jordbaer: svg('<path d="M50 94C28 80 12 58 16 40c4-14 22-18 34-12 12-6 30-2 34 12 4 18-12 40-34 54z" fill="#D8342E"/><g fill="#F6D86A">' +
      [[34, 44], [50, 40], [66, 44], [28, 58], [44, 56], [58, 56], [72, 58], [38, 70], [52, 70], [64, 70], [46, 82], [56, 82]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2" ry="3"/>'; }).join('') +
      '</g><path d="M50 30l-18-8 10 12-16 2 18 4M50 30l18-8-10 12 16 2-18 4M50 30V12" stroke="#4C8A38" stroke-width="5" fill="#5E9A3E" stroke-linejoin="round" stroke-linecap="round"/>'),
    appelsin: svg('<circle cx="50" cy="56" r="38" fill="#EE8A1F"/><circle cx="50" cy="56" r="38" fill="url(#g)" opacity=".5"/><defs><radialGradient id="g" cx=".35" cy=".3"><stop offset="0" stop-color="#FFE2A3"/><stop offset="1" stop-color="#EE8A1F" stop-opacity="0"/></radialGradient></defs><path d="M50 18c2-6 8-10 16-10-2 8-8 12-16 10z" fill="#4C8A38"/><circle cx="50" cy="19" r="3" fill="#6A4322"/><g fill="#C96A10" opacity=".5"><circle cx="30" cy="60" r="1.6"/><circle cx="62" cy="70" r="1.6"/><circle cx="70" cy="46" r="1.6"/><circle cx="44" cy="80" r="1.6"/></g>'),
    paere: svg('<path d="M50 22c-8 0-12 10-12 22 0 8-16 14-16 30 0 14 12 22 28 22s28-8 28-22c0-16-16-22-16-30 0-12-4-22-12-22z" fill="#C9C23C"/><path d="M50 22c-2-8 0-14 4-18" stroke="#6A4322" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 12c8-6 18-4 22 0-8 6-16 6-22 0z" fill="#5E8C34"/><ellipse cx="38" cy="70" rx="5" ry="10" fill="#fff" opacity=".3"/><g fill="#8E8A2E" opacity=".4"><circle cx="58" cy="64" r="1.5"/><circle cx="48" cy="84" r="1.5"/><circle cx="64" cy="80" r="1.5"/></g>'),
    stjerne: svg('<path d="M50 6l12.6 26 28.4 3.6-20.8 19.8 5.2 28.2L50 69.8 24.6 83.6l5.2-28.2L9 35.6l28.4-3.6z" fill="#F6C933" stroke="#D99A1E" stroke-width="4" stroke-linejoin="round"/><path d="M50 18l6 14" stroke="#FFF3B0" stroke-width="4" stroke-linecap="round"/>'),
    and: svg('<ellipse cx="54" cy="66" rx="34" ry="24" fill="#F3CC3A"/><path d="M78 56c10-2 16 4 14 10-6-2-10 0-14-2z" fill="#E8B92C"/><circle cx="34" cy="38" r="18" fill="#F3CC3A"/><path d="M16 40c-10 0-14 4-12 6 4 2 10 2 14-1z" fill="#EE8A1F"/><circle cx="30" cy="34" r="3.4" fill="#2F2A22"/><circle cx="31" cy="33" r="1" fill="#fff"/><path d="M44 62c8 10 22 10 28 2" stroke="#D9A522" stroke-width="4" fill="none" stroke-linecap="round"/>'),
    kirsebaer: svg('<path d="M48 10c-10 20-18 38-22 56M48 10c6 20 14 38 24 52" stroke="#5E7A2E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M48 10c10-6 26-4 30 4-12 6-24 4-30-4z" fill="#5E9A3E"/><circle cx="26" cy="74" r="18" fill="#B3152A"/><circle cx="72" cy="70" r="18" fill="#C21F33"/><circle cx="20" cy="68" r="4" fill="#fff" opacity=".4"/><circle cx="66" cy="64" r="4" fill="#fff" opacity=".4"/>')
  };
  var cache = {};
  KB.kodeBillede = function (id) { return cache[id] || (cache[id] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(KB.KODE[id])); };
})();
