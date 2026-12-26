/* ============================================================
   KLØVERGÅRDEN · core.js
   Fælles grundlag: lærred (1920x1080 logisk, letterbox, skarpt med
   devicePixelRatio), tid, juleflag, gem, lyd, oplæsning, billedcache
   (KG.img), trykzoner, skærmskift og hovedløkke.
   Alt hænger på window.KG. Ingen build, ingen biblioteker.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG = window.KG || {};
  KG.VERSION = '3.18';   // 3.18: flere bistader, sylteri, ismejeri, slagterbod, kød fra dyrene, figentræer, sweater, hytteost, skinke og spegepølse i røgeriet (se README). 3.17: kløverspørgsmålene med flere valg, billeder på alle svar og en læs mere-side med kilde (se README). 3.15: brændebod ved siden af fiskeboden, og friske svampe på fiskebodens hylder (se README). 3.14: skovhugst og brændeplads som områder med små spil, tre rigtige slag i streg på store kævler, malede bøjer, hvidt væk i Søens billeder, hånd på alt, der kan samles, og luft mellem lade, silo og sø (se README). 3.13: spinderiet flyttet ned på engen, så man kan købe køer, backup af gården (send, gem og hent) og flere af Søens billeder i brug (se README). 3.12: Søens billeder fra Gemini og ChatGPT (huse, træer, siv, pil, fisk, dyr, svampe, varer, lærred, fiskestang, svampesti og brændeplads, se README). 3.11: Ottos guide ved Søen, hjælp første gang i hver menu, hånden på næste-pilen og tydeligere portioner i husene (se README). 3.10: én sø på gården med skiltet Tag til søen, og Søen bruger Geminis billeder, hvor de findes (se README). 3.09: Søen som nyt lærred med fiskestang, svampesti og brændespil (se README). 3.08: alle opskrifter åbne, og en stor portion uden nok råvarer laver det, man har råvarer til. 3.07: bestillinger kun på varer, hvor hele kæden kan laves. For lange portioner laver 1 ad gangen. Pæretræer fra niveau 8. 3.06: øvebanen rettet. Så-menuen viser kun kløver og hvede, så kløveren altid kan nås, og Spring over virker altid (se README). 3.05: frugt og bær i gårdbutikken, pæremost, kirsebær- og stikkelsbærsyltetøj (se README). 3.04: rug og havre, rugbrød og havregryn, to pladser fra start i fire huse, 18 æbler pr. hold most, tredje række træer, sælg træer (se README). 3.03: dyrene går rundt, færre sten og plager, billigere udvidelser, ting for materialer, fæld træer, drivhuset flyttet, cache (se README). 3.02: grafikken fra Gemini og ChatGPT, racerne, spinderiet og Søen (se README). 3.01: se README. 0.36b: intet over 6 timer, alt fra 1 time rundet ned til halve timer. 0.36: huse, udvidelser og værkstedet 20 til 30 % billigere og hurtigere, forædling en fjerdedel hurtigere, most det halve, gårdbutikken 5 hylder fra start. 0.35: løbeænderne går roligt rundt, dobbelt så mange opgaver, og de slutter aldrig. 0.34: træer og buske går ud af alder, forædling giver mindst dobbelt værdi, sælg overskud gemmer til bestillinger og huse. 0.33: 100 Vidste du-kort, der bliver sværere, og delsalg i laden (1, 5, 10 eller alle). 0.32: ingen høst uden plads i laden, siloen og gårdbutikken flyttet frem, Gemini-hunde og -katte, intro kun første gang. 0.31: afgrøder lidt hurtigere, salgspriser 40 % lavere, mindre julegaver med gratis pynt. 0.30: v0.29 og v0.29b flettet: gårdbutik, syltehus, udvidede huse, kølerum (v0.29) og gårdkat, ræv og gårdhund, pynt for kløverblade, 42 marker, honning (v0.29b). 0.28: drivhus, 28 marker, længere tider, dyrere kløverblade.
  /* W er designbredden. Skærme, der ikke er brede, tegnes i 1920x1080 og centreres.
     LW er hele den logiske bredde, som følger telefonens format (op til WMAX). */
  const W = 1920, H = 1080, WMAX = 2880;   // v0.22: 2880 (før 2400), så brede telefoner med browserens bjælke også fyldes ud
  const stage = document.getElementById('stage'), cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const qs = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  /* ældre browsere mangler roundRect */
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.max(0, Math.min(typeof r === 'number' ? r : (r && r[0]) || 0, w / 2, h / 2));
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
    };
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  /* lille fast tilfældighed til pynt (ikke til regler) */
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- juleudgave ----------
     Sandt i december. Kan tvinges med ?jul=1 og ?jul=0. */
  KG.XMAS = qs.get('jul') === '1' ? true : qs.get('jul') === '0' ? false : new Date().getMonth() === 11;
  /* v0.11: julen er nissehuer, nisse, julekalender og juletræ, men ingen sne (Kaspers ønske 3/12). ?sne=1 viser sne */
  KG.SNE = qs.get('sne') === '1';

  /* ---------- tid ----------
     KG.now() er spillets ur i millisekunder. ?fart=N lader uret gå N gange hurtigere (til test).
     KG.skip(ms) spoler uret frem. */
  const FART = clamp(parseFloat(qs.get('fart')) || 1, 0.1, 100000);
  const T0 = Date.now();
  let skew = 0;
  KG.FART = FART;
  KG.now = () => Math.round(T0 + (Date.now() - T0) * FART + skew);
  KG.skip = (ms) => { skew += ms; };

  /* ---------- gem (nøgle kloevergaarden_v1, versionsnummer inde i gemmet) ---------- */
  const SAVE_KEY = 'kloevergaarden_v1';
  KG.SAVE_KEY = SAVE_KEY;
  KG.st = null;
  KG.load = () => {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { raw = null; }
    KG.st = KG.STATE.migrate(raw, KG.now());
    return KG.st;
  };
  KG.save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(KG.st)); } catch (e) { /* privat fane: spil videre uden gem */ } };
  KG.reset = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ingen adgang */ } KG.st = KG.STATE.fresh(KG.now()); };
  const muted = () => !!(KG.st && KG.st.mute);

  /* ---------- lyd (laves i kode) ---------- */
  let AC = null;
  KG.audioInit = () => { if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } };
  function beep(f, dur, type, v, slide, delay) {
    if (!AC || muted() || KG.manual) return;
    try {
      if (AC.state === 'suspended') AC.resume();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (delay || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v || 0.06, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.03);
    } catch (e) { /* lyd er pynt */ }
  }
  /* et kort pust af støj: jord og blade */
  function puff(dur, freq, v, delay) {
    if (!AC || muted() || KG.manual) return;
    try {
      const n = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime + (delay || 0);
      src.buffer = buf; fl.type = 'bandpass'; fl.frequency.value = freq; fl.Q.value = 0.8; g.gain.value = v || 0.08;
      src.connect(fl); fl.connect(g); g.connect(AC.destination); src.start(t);
    } catch (e) { /* lyd er pynt */ }
  }
  KG.sfx = {
    tap() { beep(620, 0.07, 'triangle', 0.06, 120); },
    saa() { puff(0.12, 900, 0.09); beep(330, 0.09, 'sine', 0.06, 110, 0.03); beep(440, 0.1, 'sine', 0.05, 110, 0.11); },
    hoest() { puff(0.16, 2200, 0.07); beep(523, 0.08, 'triangle', 0.07); beep(784, 0.12, 'triangle', 0.06, 0, 0.07); },
    moent() { beep(1319, 0.07, 'square', 0.03); beep(1760, 0.16, 'square', 0.03, 0, 0.06); },
    blad() { [784, 988, 1175, 1568].forEach((f, i) => beep(f, 0.16, 'sine', 0.06, 0, i * 0.07)); },
    rigtigt() { [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, 'triangle', 0.07, 0, i * 0.1)); },
    forkert() { beep(330, 0.16, 'sine', 0.06, -60); beep(262, 0.22, 'sine', 0.06, -40, 0.14); },
    laast() { beep(196, 0.09, 'square', 0.035); beep(165, 0.14, 'square', 0.035, 0, 0.09); },
    koeb() { beep(659, 0.09, 'triangle', 0.07); beep(880, 0.09, 'triangle', 0.07, 0, 0.08); beep(1319, 0.2, 'triangle', 0.06, 0, 0.16); },
    aaben() { [392, 523, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, 'triangle', 0.07, 0, i * 0.11)); },
    lus() { beep(240, 0.12, 'sawtooth', 0.03); beep(240, 0.12, 'sawtooth', 0.03, 0, 0.18); },
    bi() { beep(210, 0.25, 'sawtooth', 0.02, 30); }
  };

  /* ---------- oplæsning: kun når enheden har en dansk stemme ---------- */
  let daVoice = null;
  function pickVoice() { try { const v = speechSynthesis.getVoices(); daVoice = v.find((x) => /^da/i.test(x.lang)) || null; } catch (e) { daVoice = null; } }
  try { if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } } catch (e) { /* ingen stemme */ }
  /* færdige lydfiler med Isabella (src/stemme.js og src/stemme-klip.js) */
  try { if (window.Stemme && window.STEMME_KLIP) KG.VOICE = window.Stemme({ base: 'lyd/', klip: window.STEMME_KLIP }); } catch (e) { KG.VOICE = null; }
  KG.voiceOK = () => !!(daVoice || KG.VOICE) && !muted();
  KG.lastSay = '';
  KG.said = [];
  KG.say = (t) => {
    if (!t) return; KG.lastSay = t; KG.said.push(t); if (KG.said.length > 60) KG.said.shift();
    if (!KG.voiceOK() || KG.manual) return;
    if (KG.VOICE) { KG.VOICE.say(t); return; }   /* kun Isabella. Det, der ikke har en fil (fx navne, man selv skriver), læses ikke op */
    if (!daVoice) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = daVoice; u.lang = daVoice.lang; u.rate = 0.92; u.pitch = 1.1; speechSynthesis.speak(u); } catch (e) { /* ingen stemme */ }
  };
  KG.hush = () => { try { speechSynthesis.cancel(); } catch (e) { /* ingen stemme */ } if (KG.VOICE) KG.VOICE.stop(); };
  KG.toggleMute = () => { KG.st.mute = !KG.st.mute; KG.save(); if (KG.st.mute) KG.hush(); else { KG.sfx.tap(); if (KG.lastSay) KG.say(KG.lastSay); } };

  /* ---------- lærred og skalering ----------
     Liggende: 1920x1080 med letterbox. Stående telefon: en skærm, der beder om at vende telefonen. */
  const isTouch = (() => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
  let scale = 1, k = 1, portrait = false, LW = W, LH = H, OX = 0;
  function fit() {
    const vw = innerWidth, vh = innerHeight;
    portrait = isTouch && vh > vw * 1.05;
    /* liggende: bredden følger skærmen, så der ikke er sorte kanter i siderne */
    /* v0.22: bredden afrundes ikke længere, og scenen får præcis skærmens mål, så der ikke er en stribe i kanten */
    LW = portrait ? H : clamp(H * vw / Math.max(1, vh), W, WMAX); LH = portrait ? W : H;
    OX = portrait ? 0 : (LW - W) / 2;
    scale = Math.min(vw / LW, vh / LH);
    stage.style.width = (LW * scale) + 'px'; stage.style.height = (LH * scale) + 'px';
    const nk = clamp(scale * (window.devicePixelRatio || 1), 0.25, 2);
    const cw = Math.round(LW * nk), ch = Math.round(LH * nk);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    k = cw / LW;
  }
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 60)); fit();
  /* v0.22: på Android skjuler fuld skærm browserens bjælke, så spillet når helt ud i kanterne.
     Bedes om ved første tryk (browseren kræver et tryk). iPhone kan ikke, og så sker der ingenting */
  let fsTried = false;
  const askFull = () => {
    if (fsTried || !isTouch || portrait || /[?&]fuld=0/.test(location.search)) return; fsTried = true;
    const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!rq || document.fullscreenElement || document.webkitFullscreenElement) return;
    try { const p = rq.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ikke tilladt */ }
  };
  addEventListener('pointerup', askFull, { passive: true });
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 60));
  document.addEventListener('webkitfullscreenchange', () => setTimeout(fit, 60));
  /* v0.26: fuld skærm og genindlæs fra indstillinger (Kaspers ønske 11/12).
     Fuld skærm skjuler adresselinjen og browserens knapper, som når man ser en video i fuld skærm.
     iPhone kan ikke (Safari tillader det kun for video): så er KG.fuld.kan() falsk */
  KG.fuld = {
    kan() { const el = document.documentElement; return !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (el.requestFullscreen || el.webkitRequestFullscreen)); },
    er() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
    skift() {
      fsTried = true;
      try {
        if (KG.fuld.er()) { const ex = document.exitFullscreen || document.webkitExitFullscreen; if (ex) { const p = ex.call(document); if (p && p.catch) p.catch(() => {}); } return; }
        const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
        if (!rq) return;
        const p = rq.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {});
        /* på tværs, når det kan lade sig gøre (kun Android og kun i fuld skærm) */
        try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* ikke muligt */ }
      } catch (e) { /* ikke tilladt */ }
    }
  };
  KG.genindlaes = () => { try { if (KG.save) KG.save(); } catch (e) { /* gem fejlede */ } setTimeout(() => location.reload(), 120); };
  /* skærmpunkt -> logisk punkt */
  KG.logical = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * LW, y: (e.clientY - r.top) / r.height * LH }; };

  /* ---------- sikre kald til grafikken ----------
     KG.sprite og KG.ui falder tilbage til placeholderen pr. funktion, hvis grafikkens
     udgave mangler eller fejler. KG.fallbacks fortæller, hvad der faldt tilbage. */
  KG.fallbacks = {};
  const noteFallback = (what, e) => { if (!KG.fallbacks[what]) KG.fallbacks[what] = String(e && e.message || e || 'mangler'); };
  const okSprite = (s) => s && typeof s.svg === 'string' && s.svg.indexOf('<svg') >= 0 && s.w > 0 && s.h > 0;
  KG.sprite = (name, params) => {
    const A = KG.ART, P = KG.PH_ART;
    if (A && A !== P && typeof A.sprite === 'function') {
      try { const s = A.sprite(name, params || {}); if (okSprite(s)) return s; noteFallback('sprite ' + name + (params && params.kind ? ' ' + params.kind : ''), 'intet billede'); }
      catch (e) { noteFallback('sprite ' + name, e); }
    }
    return P.sprite(name, params || {});
  };
  KG.ui = {};
  KG.bindUI = () => {
    const P = KG.PH_UI;
    Object.keys(P).forEach((fn) => {
      KG.ui[fn] = function (c) {
        const U = KG.UI, f = U && U !== P ? U[fn] : null;
        if (typeof f === 'function' && !KG.fallbacks['ui ' + fn]) {
          const isCtx = c && typeof c.save === 'function';
          if (isCtx) c.save();
          try { const r = f.apply(U, arguments); if (isCtx) c.restore(); if (fn !== 'measure' || (typeof r === 'number' && isFinite(r))) return r; noteFallback('ui ' + fn, 'intet tal'); }
          catch (e) { if (isCtx) c.restore(); noteFallback('ui ' + fn, e); }
        } else if (typeof f !== 'function' && U !== P) noteFallback('ui ' + fn, 'mangler');
        return P[fn].apply(P, arguments);
      };
    });
  };

  /* ---------- billedcache ----------
     KG.img(name, params, scale) laver KG.ART.sprite(...) om til et billede i præcis den
     opløsning, det skal tegnes i (scale = logiske pixels pr. enhed, ganget med skærmens
     pixelfaktor), så det står skarpt. Returnerer null, mens billedet indlæses.
     Cachen er en LRU med loft over antal billeder og samlet antal pixels. */
  const cache = new Map();
  /* det seneste færdige billede af hver sprite (uanset skala): tegnes strakt, mens den nye skala indlæses,
     så intet blinker væk, når man zoomer (v0.8) */
  const lastOk = new Map();
  let cachePx = 0, useTick = 0, pending = 0;
  const MAX_N = 700, MAX_PX = 36e6;
  function evict() {
    if (cache.size <= MAX_N && cachePx <= MAX_PX) return;
    const list = [...cache.entries()].filter(([, e]) => e.state !== 'load').sort((a, b) => a[1].used - b[1].used);
    for (const [key, e] of list) {
      if (cache.size <= MAX_N * 0.8 && cachePx <= MAX_PX * 0.8) break;
      if (e.used >= useTick - 1) break;                 // rør ikke det, der lige er tegnet
      cachePx -= e.px || 0; cache.delete(key); { const lk = e.name + '|' + pkey(e.params); if (lastOk.get(lk) === e) lastOk.delete(lk); }
    }
  }
  function rasterize(e, sp, px, usedPH) {
    const w = Math.max(1, Math.ceil(sp.w * px)), h = Math.max(1, Math.ceil(sp.h * px));
    /* sæt width og height på rodelementet til målstørrelsen, så browseren tegner vektoren i fuld opløsning */
    const svg = sp.svg.replace(/<svg\b([^>]*)>/, (m, attrs) => '<svg' + attrs.replace(/\s(width|height)\s*=\s*("[^"]*"|'[^']*')/g, '') + ' width="' + w + '" height="' + h + '">');
    const im = new Image();
    let url = null, triedData = false;
    const done = () => { if (url) { try { URL.revokeObjectURL(url); } catch (er) { /* allerede væk */ } url = null; } };
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      try { c.getContext('2d').drawImage(im, 0, 0, w, h); } catch (er) { /* tomt billede */ }
      done(); pending--;
      c.lw = sp.w * e.scale; c.lh = sp.h * e.scale; c.lax = (sp.ax || 0) * e.scale; c.lay = (sp.ay || 0) * e.scale;
      c.naturalWidth = w; c.naturalHeight = h; c.complete = true;
      e.img = c; e.state = 'ok'; e.px = w * h; cachePx += e.px; lastOk.set(e.name + '|' + pkey(e.params), e); evict();
    };
    im.onerror = () => {
      done();
      if (!triedData) { triedData = true; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return; }
      pending--;
      if (!usedPH) { noteFallback('sprite ' + e.name, 'svg kunne ikke læses'); pending++; rasterize(e, KG.PH_ART.sprite(e.name, e.params), px, true); }
      else e.state = 'err';
    };
    try { url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); im.src = url; }
    catch (er) { triedData = true; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  }
  /* Kløvergården-dybde: malede PNG-filer (src/art/dybde.js). Hver fil hentes én gang og tegnes i den størrelse,
     den skal vises i, med en blød skygge under ting, der står på jorden. Mangler filen, tegnes placeholderen. */
  const pngs = {};
  function pngImage(url, cb) {
    let p = pngs[url];
    if (!p) {
      p = pngs[url] = { state: 'load', img: new Image(), cbs: [] };
      p.img.decoding = 'async';
      p.img.onload = () => { p.state = 'ok'; p.cbs.splice(0).forEach((f) => f(p)); };
      p.img.onerror = () => { p.state = 'err'; p.cbs.splice(0).forEach((f) => f(p)); };
      p.img.src = url;
    }
    if (p.state === 'load') p.cbs.push(cb); else cb(p);
  }
  /* v0.29 (Kaspers ønske 12/12): farver på stuehuset og laden. Billedet males om én gang, når det hentes.
     lys: de hvide mure får en ny farve (stuehuset). roed: de røde brædder får en ny farve (laden). [farvetone, mætning, lyshed] */
  const OMFARV = KG.OMFARV = {
    hus_gul: { lys: [44, 0.8, 0.76] }, hus_roed: { lys: [10, 0.55, 0.66] }, hus_blaa: { lys: [206, 0.55, 0.8] },
    lade_blaa: { roed: [212, 0.72, 0.02] }, lade_groen: { roed: [132, 0.5, -0.06] }, lade_sort: { roed: [20, 0.06, -0.3] }
  };
  const rgb2hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const hue2 = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  const hsl2rgb = (h, s, l) => { h /= 360; if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [hue2(p, q, h + 1 / 3) * 255, hue2(p, q, h) * 255, hue2(p, q, h - 1 / 3) * 255]; };
  KG.omfarv = (g, w, h, id) => {
    const M = OMFARV[id]; if (!M) return 0;
    let d, n = 0; try { d = g.getImageData(0, 0, w, h); } catch (e) { return 0; }   // et billede fra en anden adresse kan ikke læses
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 30) continue;
      const c = rgb2hsl(a[i], a[i + 1], a[i + 2]); let o = null;
      if (M.lys && Math.max(a[i], a[i + 1], a[i + 2]) - Math.min(a[i], a[i + 1], a[i + 2]) < 48 && c[2] > 0.7) o = hsl2rgb(M.lys[0], M.lys[1], Math.min(0.96, c[2] * M.lys[2] / 0.9));
      else if (M.roed && c[1] > 0.35 && c[2] > 0.18 && c[2] < 0.82 && (c[0] < 22 || c[0] > 340)) o = hsl2rgb(M.roed[0], c[1] * M.roed[1], Math.max(0.04, Math.min(0.9, c[2] + M.roed[2])));
      if (o) { a[i] = o[0]; a[i + 1] = o[1]; a[i + 2] = o[2]; n++; }
    }
    g.putImageData(d, 0, 0); return n;
  };
  KG.pngInfo = () => { const o = { ok: 0, load: 0, err: 0, fejl: [] }; for (const u in pngs) { o[pngs[u].state]++; if (pngs[u].state === 'err') o.fejl.push(u); } return o; };
  function loadPng(e, sp, px) {
    pngImage(sp.png, (p) => {
      if (p.state !== 'ok') {
        if (KG.DYBDE) KG.DYBDE.fejl[sp.fil] = 1;
        noteFallback('png ' + sp.fil, 'kunne ikke hentes');
        sizes.clear();
        let s2; try { s2 = KG.sprite(e.name, e.params); } catch (er) { s2 = null; }
        if (!okSprite(s2) || s2.png) { pending--; e.state = 'err'; return; }
        rasterize(e, s2, Math.min(e.scale * k, 4096 / Math.max(s2.w, s2.h)), false); return;
      }
      /* billedet beskæres til den synlige del plus skyggen, så de gennemsigtige margener ikke koster tegnetid */
      const W = sp.w * px, H = sp.h * px, fx = W / sp.mw, fy = H / sp.mh, bb = sp.bb;
      const bw = (bb[2] - bb[0]) * fx, sh = sp.skygge ? Math.min(bw * 0.12, (sp.mh - bb[3]) * fy * 0.95 + bw * 0.04) : 0;
      const x0 = Math.max(0, Math.floor(bb[0] * fx - (sp.skygge ? bw * 0.06 : 0) - 2)), x1 = Math.min(Math.ceil(W), Math.ceil(bb[2] * fx + (sp.skygge ? bw * 0.12 : 0) + 2));
      const fl = sp.flip ? (v) => W - v : (v) => v;
      const cx0 = sp.flip ? Math.max(0, Math.floor(fl(x1))) : x0, cx1 = sp.flip ? Math.min(Math.ceil(W), Math.ceil(fl(x0))) : x1;
      const y0 = Math.max(0, Math.floor(bb[1] * fy - 2)), y1 = Math.min(Math.ceil(H), Math.ceil(bb[3] * fy + sh + 2));
      const w = Math.max(1, cx1 - cx0), h = Math.max(1, y1 - y0);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.translate(-cx0, -y0);
      if (sp.skygge) {
        /* blød jordskygge, lidt mod højre, fordi lyset kommer fra øverst til venstre (spejles med figuren) */
        const cx = fl((bb[0] + bb[2]) / 2 * fx + bw * 0.05), cy = bb[3] * fy - Math.min(bw * 0.03, 6 * fy);
        const rx = bw * 0.46, ry = Math.max(1, sh);
        g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
        gr.addColorStop(0, 'rgba(30,45,20,' + (0.32 * sp.skygge) + ')'); gr.addColorStop(0.6, 'rgba(30,45,20,' + (0.16 * sp.skygge) + ')'); gr.addColorStop(1, 'rgba(30,45,20,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
      }
      if (sp.flip) { g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(p.img, 0, 0, W, H); g.restore(); }
      else g.drawImage(p.img, 0, 0, W, H);
      if (sp.farve) KG.omfarv(g, w, h, sp.farve);
      pending--;
      const u = e.scale / px;          // logiske enheder pr. pixel i lærredet
      c.lw = w * u; c.lh = h * u; c.lax = ((sp.ax || 0) * px - cx0) * u; c.lay = ((sp.ay || 0) * px - y0) * u;
      c.naturalWidth = w; c.naturalHeight = h; c.complete = true;
      e.img = c; e.state = 'ok'; e.px = w * h; cachePx += e.px; lastOk.set(e.name + '|' + pkey(e.params), e); evict();
    });
  }
  const pkey = (p) => { if (!p) return ''; const ks = Object.keys(p).sort(); let s = ''; for (const key of ks) { const v = p[key]; s += key + ':' + (v && typeof v === 'object' ? JSON.stringify(v) : v) + ','; } return s; };
  KG.img = (name, params, sc) => {
    sc = sc || 1;
    const key = name + '|' + pkey(params) + '|' + sc.toFixed(3) + '|' + k.toFixed(3);
    let e = cache.get(key);
    if (!e) {
      e = { state: 'load', img: null, used: useTick, name, params: params ? JSON.parse(JSON.stringify(params)) : {}, scale: sc, px: 0 };
      cache.set(key, e); pending++;
      let sp; try { sp = KG.sprite(name, e.params); } catch (er) { sp = null; }
      if (!okSprite(sp)) { pending--; e.state = 'err'; return null; }
      if (sp.png) loadPng(e, sp, Math.min(sc * k, 4096 / Math.max(sp.w, sp.h)));
      else rasterize(e, sp, Math.min(sc * k, 4096 / Math.max(sp.w, sp.h)), false);
    }
    e.used = useTick;
    return e.img;
  };
  /* tegn en sprite med ankeret i (x, y). opt: alpha, flip, rot (radianer om ankeret), sx, sy (stræk om ankeret). Sandt, hvis den blev tegnet */
  /* skalaen rundes til trin på cirka 9 %, så zoom ikke laver et nyt billede for hver lille ændring.
     Billedet strækkes det sidste stykke (højst 4,5 %) */
  const quant = (sc) => Math.pow(2, Math.round(Math.log2(sc) * 8) / 8);
  KG.quant = quant;
  KG.put = (c, name, params, x, y, sc, opt) => {
    let q = quant(sc), f = sc / q, im = KG.img(name, params, q);
    if (!im) { const o = lastOk.get(name + '|' + pkey(params)); if (!o || !o.img || o.state !== 'ok') return false; im = o.img; q = o.scale; f = sc / q; }
    if (opt && (opt.alpha != null || opt.flip || opt.rot || opt.sx != null || opt.sy != null)) {
      c.save(); if (opt.alpha != null) c.globalAlpha *= opt.alpha;
      c.translate(x, y); if (opt.rot) c.rotate(opt.rot); c.scale((opt.flip ? -1 : 1) * (opt.sx == null ? 1 : opt.sx) * f, (opt.sy == null ? 1 : opt.sy) * f);
      c.drawImage(im, -im.lax, -im.lay, im.lw, im.lh); c.restore();
    } else c.drawImage(im, x - im.lax * f, y - im.lay * f, im.lw * f, im.lh * f);
    return true;
  };
  /* tegn en sprite, så den fylder mest muligt i en kasse med midte (cx, cy). Bruges til billeder på kort og knapper */
  KG.putFit = (c, name, params, cx, cy, bw, bh, opt) => {
    if (KG.DYBDE && KG.DYBDE.har && !(opt && opt.verden)) params = Object.assign({}, params, { fyld: 1 });
    const sp = KG.spriteSize(name, params); if (!sp) return false;
    /* malede billeder beskæres til den synlige del, så det er den, der skal fylde kassen */
    const sc = Math.round(Math.min(bw / (sp.vw || sp.w), bh / (sp.vh || sp.h)) * 200) / 200;
    const im = KG.img(name, params, sc); if (!im) return false;
    if (opt && opt.alpha != null) { c.save(); c.globalAlpha *= opt.alpha; c.drawImage(im, cx - im.lw / 2, cy - im.lh / 2, im.lw, im.lh); c.restore(); }
    else c.drawImage(im, cx - im.lw / 2, cy - im.lh / 2, im.lw, im.lh);
    return true;
  };
  /* tegn en sprite med ankeret i (x, y) og en bestemt højde i logiske pixels, uanset hvor stor grafikken har tegnet den */
  KG.putH = (c, name, params, x, y, hgt, opt) => { const sp = KG.spriteSize(name, params); if (!sp) return false; return KG.put(c, name, params, x, y, Math.round(hgt / sp.h * 200) / 200, opt); };
  const sizes = new Map();
  KG.spriteSize = (name, params) => {
    const key = name + '|' + pkey(params); let s = sizes.get(key);
    if (!s) { if (sizes.size > 1500) sizes.clear(); let sp; try { sp = KG.sprite(name, params || {}); } catch (e) { sp = null; } if (!okSprite(sp)) return null; s = { w: sp.w, h: sp.h, ax: sp.ax || 0, ay: sp.ay || 0 }; if (sp.png && sp.bb && sp.mw) { s.vw = (sp.bb[2] - sp.bb[0]) / sp.mw * sp.w; s.vh = (sp.bb[3] - sp.bb[1]) / sp.mh * sp.h; } sizes.set(key, s); }
    return s;
  };
  KG.cacheInfo = () => ({ n: cache.size, px: cachePx, pending, maxN: MAX_N, maxPx: MAX_PX });

  /* baggrunde: KG.bg(name) -> billede eller null (mangler, eller ikke indlæst endnu) */
  const bgs = {};
  KG.bg = (name) => {
    let e = bgs[name];
    if (!e) {
      e = bgs[name] = { img: null, state: 'load' };
      let url = null; try { url = KG.ART && typeof KG.ART.bg === 'function' ? KG.ART.bg(name) : null; } catch (er) { url = null; }
      if (!url) { e.state = 'none'; return null; }
      const im = new Image(); im.onload = () => { e.img = im; e.state = 'ok'; }; im.onerror = () => { e.state = 'none'; noteFallback('bg ' + name, 'kunne ikke hentes'); }; im.src = url;
    }
    return e.img;
  };
  KG.bgState = (name) => { KG.bg(name); return bgs[name].state; };

  /* ---------- trykzoner ----------
     KG.Z(x, y, w, h, fn, navn) under tegning. Den sidst tegnede zone vinder. Navnet bruges af testrobotten. */
  let zones = [];
  /* curOX: hvor meget det, der tegnes lige nu, er skubbet mod højre (0 på brede skærme) */
  KG.curOX = 0;
  KG.Z = (x, y, w, h, fn, name) => { zones.push({ x, y, w, h, fn, name: name || '', ox: KG.curOX }); };
  KG.ZC = (x, y, r, fn, name) => KG.Z(x - r, y - r, r * 2, r * 2, fn, name);
  KG.zones = () => zones;
  KG.ptr = null;                                         // sat af engine/input.js: {x, y} mens en finger er nede
  KG.down = (x, y, w, h) => { const p = KG.ptr; if (!p || p.moved) return false; const px = p.x - KG.curOX; return px >= x && px < x + w && p.y >= y && p.y < y + h; };

  /* ---------- skærme og lag ----------
     KG.screen('navn', {enter(arg), leave(), update(dt), draw(ctx, t), key(k, e), swipe(dir), tapFree(x, y)})
     KG.open(lag) lægger et lag ovenpå (menu, butik, kort, pause). Kun det øverste lag kan trykkes på. */
  const screens = {};
  let scr = 'load', fade = 0, fadeDir = 0, nextScr = null, time = 0, cut = false;
  const layers = [];
  KG.screen = (n, o) => { screens[n] = o; };
  /* V3.01: KG.go(s, arg, { cut: true }) skifter uden at blænde ned (fra indlæsningen til forsiden, der ser ens ud) */
  KG.go = (s, arg, o) => { if (nextScr) return; nextScr = { s, arg }; fadeDir = 1; cut = !!(o && o.cut); if (cut) fade = 1; };
  KG.open = (layer) => { layers.push(layer); layer.t0 = time; layer._saidFoer = KG.said.length; if (layer.enter) layer.enter(); layer._said = KG.said.length; return layer; };   // V3.11: _said husker, om menuen selv talte (menuhjaelp.js)
  KG.close = (layer) => { const i = layer ? layers.indexOf(layer) : layers.length - 1; if (i < 0) return; const l = layers.splice(i, 1)[0]; if (l && l.leave) l.leave(); };
  KG.top = () => layers[layers.length - 1] || null;
  KG.cur = () => KG.top() || screens[scr] || {};
  KG.frameHooks = [];
  function tick(dt) {
    time += dt;
    if (fadeDir) {
      fade += dt * 4 * fadeDir;
      if (fade >= 1 && fadeDir === 1) {
        fade = 1; const old = screens[scr]; if (old && old.leave) old.leave();
        while (layers.length) KG.close();
        scr = nextScr.s; const arg = nextScr.arg; nextScr = null; fadeDir = -1;
        const S = screens[scr]; if (S && S.enter) S.enter(arg);
        if (cut) { fade = 0; fadeDir = 0; cut = false; }
      } else if (fade <= 0) { fade = 0; fadeDir = 0; }
    }
    for (const h of KG.frameHooks) h(dt);
    const S = screens[scr]; if (S && S.update) S.update(dt);
    for (const l of layers) if (l.update) l.update(dt);
  }
  function drawRotate(c, t) {
    c.fillStyle = '#2f7d3a'; c.fillRect(0, 0, LW, LH);
    const cx = LW / 2, cy = LH / 2 - 60, a = Math.sin(t * 2.2) * 0.5 + 0.5, rot = -ease(a) * Math.PI / 2;
    c.save(); c.translate(cx, cy); c.rotate(rot);
    c.fillStyle = '#fff6e0'; c.strokeStyle = '#5a3418'; c.lineWidth = 14; c.beginPath(); c.roundRect(-150, -270, 300, 540, 44); c.fill(); c.stroke();
    c.fillStyle = '#7ec850'; c.beginPath(); c.roundRect(-116, -214, 232, 400, 16); c.fill();
    c.fillStyle = '#5a3418'; c.beginPath(); c.arc(0, 228, 16, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = '#ffd34d'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 400, -0.5, 0.75); c.stroke();
    const ax = cx + Math.cos(0.75) * 400, ay = cy + Math.sin(0.75) * 400;
    c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(ax - 70, ay - 10); c.lineTo(ax + 44, ay - 30); c.lineTo(ax - 14, ay + 70); c.closePath(); c.fill();
    if (KG.ui.text) KG.ui.text(c, cx, LH / 2 + 520, 'Vend telefonen', 84, { fill: '#fff6e0', stroke: '#1f4f26', sw: 14, weight: 700 });
  }
  function render() {
    useTick++;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';   // V3.01 del H: før 'high'. Billederne er gemt i den rigtige størrelse, så forskellen kan ikke ses, men tegningen er hurtigere
    zones = [];
    if (portrait) { drawRotate(ctx, time); return; }
    const S = screens[scr];
    if (S) { KG.curOX = S.wide ? 0 : OX; ctx.save(); ctx.translate(KG.curOX, 0); S.draw(ctx, time); ctx.restore(); }
    for (const l of layers) { zones = []; KG.curOX = l.wide ? 0 : OX; ctx.save(); ctx.translate(KG.curOX, 0); l.draw(ctx, time); ctx.restore(); }
    /* V3.11: menuhjælpen tegnes oven på den øverste menu, og dens knapper hører til menuen (menuhjaelp.js) */
    if (layers.length && KG.MENUHJAELP) { const l = layers[layers.length - 1]; KG.curOX = l.wide ? 0 : OX; ctx.save(); ctx.translate(KG.curOX, 0); KG.MENUHJAELP.draw(ctx, time, l); ctx.restore(); }
    KG.curOX = 0;
    if (KG.topDraw) { ctx.save(); KG.topDraw(ctx, time); ctx.restore(); }
    if (fade > 0 && !cut) { ctx.fillStyle = 'rgba(28,60,30,' + Math.min(1, fade) + ')'; ctx.fillRect(0, 0, LW, LH); }
  }
  KG.tap = (x, y) => {
    if (fadeDir || portrait) return false;
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i], lx = x - z.ox;
      if (lx >= z.x && lx < z.x + z.w && y >= z.y && y < z.y + z.h) { KG.curOX = z.ox; try { z.fn(lx, y); } finally { KG.curOX = 0; } return true; }
    }
    const S = KG.cur(); if (S.tapFree) { const ox = S.wide ? 0 : OX; KG.curOX = ox; try { S.tapFree(x - ox, y); } finally { KG.curOX = 0; } return true; }
    return false;
  };

  /* ---------- hovedløkke ----------
     KG.manual = true stopper den automatiske løkke, så en test selv kan kalde KG.tick(dt) og KG.render(). */
  let last = 0;
  function loop(ts) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; if (!KG.manual) { tick(dt); render(); } requestAnimationFrame(loop); }
  KG.boot = () => { KG.bindUI(); KG.load(); fit(); const S = screens[scr]; if (S && S.enter) S.enter(); requestAnimationFrame(loop); };

  Object.assign(KG, { W, H, cv, ctx, clamp, lerp, ease, rng, isTouch, fit, tick, render, screens });
  Object.defineProperties(KG, {
    scr: { get: () => scr }, time: { get: () => time }, fading: { get: () => !!fadeDir }, portrait: { get: () => portrait },
    k: { get: () => k }, layers: { get: () => layers }, pending: { get: () => pending },
    /* LW: hele bredden. OX: hvor meget de centrerede skærme er skubbet. EL og ER: venstre og højre kant i de centrerede skærmes koordinater */
    LW: { get: () => LW }, LH: { get: () => LH }, OX: { get: () => OX }, EL: { get: () => -OX }, ER: { get: () => W + OX }
  });
})();

