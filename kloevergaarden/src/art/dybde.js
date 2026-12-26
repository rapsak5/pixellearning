/* Kløvergården-dybde: malet grafik (ChatGPT og Gemini) oven på billedbogen (v0 og 0.2)
 *
 * Lægges efter billedbog.js. Pakker KG.ART.sprite ind:
 *  1. Har en tegning en færdig grafikfil (KG.GRAFIK i src/data/grafik.js), returneres en sprite med png-adressen.
 *     core.js (KG.img) tegner så billedet i stedet for SVG'en.
 *  2. Er grafikfilen planlagt, men ikke produceret endnu, returneres en tydelig placeholder: den gamle tegning
 *     falmet og grå, en lyserød stiplet ramme og filnavnet. Når filen kommer, forsvinder placeholderen af sig selv.
 *  3. Tegninger uden planlagt fil (landmanden, knapper, svampe, snemand) er uændrede. Fra 0.2 er varer og mønter malede.
 *
 * Størrelse og placering: billedets synlige del (bb i manifestet) lægges, hvor den gamle tegning stod,
 * og får den gamle tegnings bredde gange f. Grupper, der skal have samme målestok (siloens niveauer,
 * ruin og renoveret hus), bruger en fælles reference. Marker følger det isometriske gitter (2:1).
 * Justér størrelser i JUSTER herunder: f (skala), dx og dy (i flise-enheder, 64 = én flise bred).
 *
 * ?grafik=0 i adressen slår PNG-grafikken fra (så ses billedbogen). ?pladsholdere=0 skjuler placeholder-rammerne.
 */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var KG = root.KG = root.KG || {};
  var A = KG.ART, G = KG.GRAFIK;
  if (!A || !A.sprite || !G) return;
  var prev = A.sprite;
  var q = typeof location !== 'undefined' ? location.search : '';
  var OFF = /[?&]grafik=0/.test(q), NOPH = /[?&]pladsholdere=0/.test(q);

  var D = KG.DYBDE = { fejl: {}, brugt: {}, pladsholder: {}, off: OFF };
  D.url = function (n) { var e = G.filer[n]; if (e && KG.GRAFIK_DATA && KG.GRAFIK_DATA[n]) return KG.GRAFIK_DATA[n]; return e ? G.base + e.dir + '/' + n + '.' + G.ext + '?b=' + (e.b || 0) : null; };   // V3.03: ?b= så en ny udgave af en fil ikke blandes med den gamle i telefonens cache   // GRAFIK_DATA: billeder lagt ind i forhåndsvisningens bundle (artefaktet har højst 512 filer)
  D.har = function (n) { var e = G.filer[n]; return !!e && (e.s === 'available' || e.s === 'provisional') && !D.fejl[n]; };

  /* individuelle justeringer pr. fil. f ganges på bredden, dx og dy flytter (flise-enheder, + er højre og ned) */
  var JUSTER = {
    bygning_stuehus: { f: 0.56, dy: -10 }, ting_fuglekasse: { f: 0.6 }, bygning_silo_1: { f: 0.8 }, bygning_silo_2: { f: 0.8 }, bygning_silo_3: { f: 0.8 }, bygning_silo_4: { f: 0.8 }, bygning_lade: { f: 0.54, dy: -6 }, bygning_vaerksted: { f: 1.0 }, bygning_hoensehus: { f: 0.95 },
    bygning_grisehytte: { f: 1 }, bygning_faareshelter: { f: 1 },
    /* 0.2: hønsene var for små ved siden af koen og bien (Kaspers feedback 4/12) */
    /* 0.2c: quizzen fylder nu sin kasse selv, så hønsene har normal størrelse på gården igen */
    dyr_hoene_brun: { f: 0.6 }, dyr_hoene_hvid: { f: 0.6 }, dyr_hoene_sort: { f: 0.6 }, dyr_hoene_spiser: { f: 0.6 }, jul_hoene: { f: 0.5 },
    dyr_ko_sortbroget: { f: 0.85 }, dyr_ko_roed: { f: 0.85 }, dyr_ko_ligger: { f: 0.85 }, jul_ko: { f: 0.78 }, dyr_gris_1: { f: 0.85 }, dyr_gris_mudder: { f: 0.85 }, jul_gris: { f: 0.8 },
    dyr_kat_roed: { f: 0.72 }, dyr_kat_sort: { f: 0.72 }, dyr_kat_graa: { f: 0.72 }, jul_kat: { f: 0.72 },   // v0.32: kattene lidt mindre end hundene
    hus_moelle: { f: 1.05 }, hus_bageri: { f: 1.0 }, hus_mosteri: { f: 1.0 }, hus_mejeri: { f: 1.0 }, hus_spinderi: { f: 0.95 },
    trae_aeble_roed: { f: 0.86 }, trae_aeble_gul: { f: 0.86 },
    afgroede: { f: 1.15 }
  };
  var J = function (n, k) { var j = JUSTER[n] || (n.indexOf('afgroede_') === 0 ? JUSTER.afgroede : null); return j && j[k] != null ? j[k] : (k === 'f' ? 1 : 0); };

  /* ---------- hvilken fil hører til en tegning? ----------
     Svarer med { filer: [førstevalg, reserve ...], ref, refFil, slags } eller null (tegningen har ingen planlagt fil).
     slags: 'staa' (står på jorden, får skygge), 'flad' (ligger på jorden), 'mark' (markflade), 'afgroede', 'tom' (intet) */
  var BUSK = { ribs: 1, solbaer: 1, stikkelsbaer: 1, hindbaer: 1 };
  var NYHUS = { sylteri: 'syltehus', ismejeri: 'mejeri', slagterbod: 'gaardbutik' };   // V3.18: det hus, de låner billede af, til deres eget er malet
  var HUS = { moelle: 1, bageri: 1, mosteri: 1, mejeri: 1, drivhus: 1, syltehus: 1, gaardbutik: 1, spinderi: 1 };   // v0.31: drivhus og syltehus fra Gemini 13/12
  var SORT = {
    kloever: { hvidkloever: 'hvidkloever', roedkloever: 'roedkloever', _: 'hvidkloever' },
    korn: { vaarhvede: 'hvede', spelt: 'spelt', _: 'hvede' },
    rug: { _: 'rug' }, havre: { _: 'havre' },   // V3.04
    kartoffel: { _: 'kartoffel' },
    gulerod: { nantes: 'gulerod_orange', lillagulerod: 'gulerod_lilla', _: 'gulerod_orange' },
    loeg: { guleloeg: 'loeg_gul', roedloeg: 'loeg_roed', _: 'loeg_gul' },
    kaal: { hvidkaal: 'hvidkaal', groenkaal: 'groenkaal', _: 'hvidkaal' },
    tomat: { cherrytomat: 'cherrytomat', boeftomat: 'boeftomat', _: 'cherrytomat' },
    jordbaer: { tidligjordbaer: 'jordbaer_tidlig', senjordbaer: 'jordbaer_sen', _: 'jordbaer_tidlig' },
    /* V3.02 (14/12): de nye afgrøder fra Gemini. Sorter uden eget billede bruger artens billede */
    salat: { roedsalat: 'salat_roed', _: 'salat' }, porre: { _: 'porre' }, agurk: { _: 'agurk' }, squash: { _: 'squash' },
    selleri: { _: 'selleri' }, asparges: { _: 'asparges' }, artiskok: { violetartiskok: 'artiskok_violet', _: 'artiskok' }, graeskar: { _: 'graeskar' }
  };
  /* V3.02: kun når filen findes. Ellers tegnes den gamle tegning */
  function har1(fil, slags, lille) { return G.filer[fil] && D.har(fil) ? { filer: [fil], slags: slags, lille: !!lille } : null; }
  /* V3.02: tegninger, der lægges på af senere filer (modtagere.js, oemaerke.js). De kalder A.pngFra med deres egen tegning som målestok */
  var SENERE = {
    modtager: function (p) { return 'modtager_' + (p.kind || 'nabo'); },
    saeson: function (p) { return { sol: 'ikon_sol', blad: 'saeson_blad', sne: 'saeson_sne' }[p.kind] || null; },
    groentkasse: function () { return 'ting_groentkasse'; },
    kontrollant: function () { return 'figur_kontrollant'; },
    oe_gift: function () { return 'oe_gift'; },
    oe_maerke: function (p) { return p.graa ? 'oe_maerke_graa' : p.farve && p.farve !== 'roed' ? 'oe_maerke_' + p.farve : 'oe_maerke'; }
  };
  A.pngFra = function (name, p, o) {
    p = p || {}; var f = name === 'icon' ? { skrald: 'ikon_skrald', kasse: 'ikon_kasse' }[p.kind] : SENERE[name] ? SENERE[name](p) : null;
    if (OFF || !f || !G.filer[f] || !D.har(f) || !o) return null;
    var m = { filer: [f], slags: name === 'kontrollant' ? 'staa' : 'ikon' };
    return pngSprite(f, m, name, p, o);
  };
  /* V3.10 (Kaspers ønske 20/12): Søens tegninger skiftes til billeder fra Gemini og ChatGPT.
     Første fil, der findes, bruges. Findes ingen, tegnes Claudes tegning fra art/soeen.js (ingen pladsholder).
     Filnavnene står i projektets claude/kloevergaarden-soeen-billedprompt.md */
  var SOE_HUS = { baadhus: 'hus_baadhus', roegeri: 'hus_roegeri', fiskehandel: 'hus_fiskehandel', braendeskur: 'hus_braendeskur', braendebod: 'hus_braendebod', koekken: 'hus_koekken',
    badebro: 'hus_badebro', redekurv: 'ting_redekurv', flagermus: 'ting_flagermuskasse' };
  var SOE_RUIN = { baadhus: 1, roegeri: 1, fiskehandel: 1 };
  var SOE_SKOV = { birk: 'trae_skov_3', el: 'trae_skov_2', boeg: 'trae_skov_1' };   // indtil Geminis birk, el og bøg findes
  var SOE_DYR = { signalkrebs: ['dyr_signalkrebs'], flodkrebs: ['dyr_flodkrebs'], aal: ['dyr_aal'], mink: ['dyr_mink'], odder: ['dyr_odder'], hejre: ['dyr_fiskehejre_jag', 'dyr_hejre'] };
  function soeFiler(name, p) {
    switch (name) {
      case 'soe_trae': return p.state === 'stub' ? (p.art === 'birk' ? ['trae_stub_birk', 'trae_stub'] : ['trae_stub']) : p.state === 'ung' ? ['trae_ungt'] : ['trae_' + p.art, SOE_SKOV[p.art] || 'trae_skov_1'];
      case 'soe_siv': return p.klar === false ? ['natur_siv_hoestet'] : ['natur_siv_soe', 'natur_siv'];   // V3.12: Søens eget siv, gårdens natur_siv er reserve
      case 'soe_pil': return p.klar === false ? ['natur_pil_skaaret'] : ['natur_pil'];
      case 'soe_hus': case 'bygning': { var id = p.id || p.kind, f = SOE_HUS[id]; if (!f) return null; return p.ruin && SOE_RUIN[id] ? [f + '_ruin'] : [f]; }
      case 'soe_baad': return ['ting_robaad'];
      case 'soe_fisk': return p.art === 'gedde' ? ['fisk_gedde', 'dyr_gedde'] : ['fisk_' + p.art];
      case 'soe_dyr': return SOE_DYR[p.art] || null;
      case 'soe_svamp': return ['svamp_' + p.art];
      case 'soe_affald': return [['affald_flaske', 'affald_pose', 'affald_daase'][(p.k | 0) % 3]];
      case 'item': return ['vare_' + p.kind];
    }
    return null;
  }
  var SOE_BYG = { braendeskur: 1, braendebod: 1, baadhus: 1, roegeri: 1, koekken: 1, fiskehandel: 1, badebro: 1, redekurv: 1, flagermus: 1 };
  function soeVaelg(name, p) {
    if (!(/^soe_/.test(name) || (name === 'item' && KG.SOE_VARER && KG.SOE_VARER.indexOf(p.kind) >= 0) || (name === 'bygning' && SOE_BYG[p.kind]))) return undefined;
    var l = soeFiler(name, p); if (!l) return null;
    for (var i = 0; i < l.length; i++) if (G.filer[l[i]] && D.har(l[i])) return { filer: [l[i]], slags: name === 'item' ? 'ikon' : 'staa', lille: /^soe_(fisk|svamp|affald|dyr)$/.test(name), f: name === 'item' ? 0.9 : 1 };
    return null;
  }

  function vaelg(name, p) {
    var jul = !!p.nisse;
    var sv = soeVaelg(name, p); if (sv !== undefined) return sv;
    switch (name) {
      case 'plot': {
        /* markfladerne er kvadratiske (2:1). Aflange flader (blomsterstriberne) beholder den gamle tegning */
        if (Math.abs((p.w || 1) - (p.d || 1)) > 0.3 * Math.max(p.w || 1, p.d || 1)) return null;   // V3.02: render.js deler striberne i næsten kvadratiske stykker
        var soil = p.soil == null ? 0.6 : p.soil;
        var f = soil < 0.4 ? 'mark_traet' : p.saaet ? 'mark_saaet' : soil >= 0.85 ? 'mark_kompost' : 'mark_tom';
        return { filer: [f, 'mark_tom'], slags: 'mark' };
      }
      case 'insektnet': return { filer: ['mark_insektnet'], slags: 'mark' };
      case 'crop': {
        var st = p.stage | 0;
        if (p.crop === 'blomst') {
          if (st === 0) return D.har('mark_saaet') ? { slags: 'tom' } : null;
          if (st === 1) return { filer: ['afgroede_spire'], ref: { stage: 3 }, refFil: 'afgroede_blomster_1', slags: 'afgroede' };
          var bf = 'afgroede_blomster_' + (1 + ((p.seed | 0) % 3));
          return { filer: [bf], ref: { stage: 3 }, refFil: bf, k: st === 2 ? 0.7 : 1, slags: 'afgroede' };
        }
        /* V3.02: de nye afgrøder har Geminis billeder. Koden i src/art/afgroeder.js er kun reserve og målestok. Sået jord er mark_saaet */
        var m = SORT[p.crop]; if (!m) return st === 0 && KG.CROPS && KG.CROPS[p.crop] && D.har('mark_saaet') ? { slags: 'tom' } : null;
        var base = m[p.sort] || m._;
        if (st === 0) return D.har('mark_saaet') ? { slags: 'tom' } : null;
        var moden = 'afgroede_' + base + '_moden';
        if (base === 'jordbaer_sen' && st === 2) base = 'jordbaer_tidlig';          // der er ingen sen halvvoksen
        if (base === 'artiskok_violet' && st === 2) base = 'artiskok';              // V3.02: der er ingen violet halvvoksen
        var fil = st === 1 ? 'afgroede_spire' : 'afgroede_' + base + (st === 2 ? '_halv' : '_moden');
        if (st >= 2 && p.crop === 'kaal' && p.sick) fil = 'afgroede_kaal_bladlus';
        if (st >= 2 && p.crop === 'korn' && base === 'hvede' && p.traet) fil = 'afgroede_hvede_syg';
        /* alle stadier måles mod den modne plante, så vækststadierne bevarer deres forskel */
        return { filer: [fil], ref: { stage: 3, sick: false }, refFil: moden, slags: 'afgroede' };
      }
      case 'tree': {
        if (p.kind === 'aeble' || p.kind === 'aeble2') {
          var b = p.kind === 'aeble' ? 'trae_aeble_roed' : 'trae_aeble_gul';
          return { filer: [b + (p.fruit ? '_frugt' : p.blossom ? '_blomst' : '')], ref: { fruit: false, blossom: false }, refFil: b, slags: 'staa' };
        }
        /* V3.02: pære- og kirsebærtræer fra Gemini. Anden sort har sin egen frugt, men deler stamme og blomst */
        if (/^(paere|kirsebaer)2?$/.test(p.kind)) {
          var tb = p.kind.indexOf('paere') === 0 ? 'trae_paere' : 'trae_kirsebaer', t2 = /2$/.test(p.kind);
          var tf = p.fruit ? tb + (t2 ? '2_frugt' : '_frugt') : p.blossom ? tb + '_blomst' : tb;
          return { filer: [tf, tb], ref: { fruit: false, blossom: false }, refFil: tb, slags: 'staa' };
        }
        /* V3.18: figentræet. Har det sine egne billeder (trae_figen ...), bruges de. Indtil Gemini har malet dem, står det malede
           pæretræ uden frugt der i stedet, i pæretræets størrelse. Boblen over træet viser stadig figner, når de er modne */
        if (p.kind === 'figen') {
          if (G.filer.trae_figen && D.har('trae_figen')) return { filer: [p.fruit ? 'trae_figen_frugt' : p.blossom ? 'trae_figen_ung' : 'trae_figen', 'trae_figen'], ref: { fruit: false, blossom: false }, refFil: 'trae_figen', slags: 'staa' };
          return { filer: ['trae_paere'], ref: { kind: 'paere', fruit: false, blossom: false }, refFil: 'trae_paere', slags: 'staa' };
        }
        if (KG.TREES && KG.TREES[p.kind]) return null;
        return { filer: [(p.kind === 'skov2' ? 'trae_skov_2' : (p.seed | 0) % 3 === 2 ? 'trae_skov_3' : 'trae_skov_1')], slags: 'staa' };
      }
      case 'pine': return { filer: p.lights ? ['jul_juletrae'] : [(p.seed | 0) % 2 ? 'trae_gran_2' : 'trae_gran_1'], slags: 'staa' };
      case 'bush': return { filer: [(p.seed | 0) % 2 ? 'busk_2' : 'busk_1'], slags: 'staa' };
      case 'berrybush': {
        if (!BUSK[p.kind]) return null;
        return { filer: ['busk_' + p.kind + ((p.stage | 0) === 3 ? '_baer' : '')], refFil: 'busk_' + p.kind, slags: 'staa' };
      }
      case 'rose': return { filer: [p.sick ? 'rose_meldug' : 'rose_rask'], slags: 'staa' };
      case 'vine': return { filer: ['vin_stok'], slags: 'staa' };
      case 'house': return { filer: KG.XMAS && p.snow ? ['jul_stuehus', 'bygning_stuehus'] : ['bygning_stuehus'], slags: 'staa' };
      case 'barn': return { filer: KG.XMAS && p.snow ? ['jul_lade', 'bygning_lade'] : ['bygning_lade'], slags: 'staa' };
      case 'coop': return { filer: ['bygning_hoensehus'], slags: 'staa' };
      case 'shelter': return { filer: [p.kind === 'gris' ? 'bygning_grisehytte' : p.kind === 'ko' ? 'bygning_koskur' : 'bygning_faareshelter'], egen: p.kind === 'ko' ? { w: 116, h: 98, ax: 58, ay: 93 } : { w: 84, h: 70, ax: 42, ay: 66 }, slags: 'staa' };
      case 'bygning': {
        var k = p.kind;
        if (k === 'silo') { var L = Math.max(1, Math.min(4, p.lvl | 0 || 1)); return { filer: ['bygning_silo_' + L], ref: { kind: 'silo', lvl: 4 }, refFil: 'bygning_silo_4', slags: 'staa' }; }
        if (k === 'vaerksted') return { filer: ['bygning_vaerksted'], slags: 'staa' };
        if (HUS[k]) return { filer: ['hus_' + k + (p.ruin ? '_ruin' : '')], ref: { kind: k, lvl: 1 }, refFil: 'hus_' + k, slags: 'staa' };
        /* V3.18: sylteri, ismejeri og slagterbod. Har huset sit eget billede (hus_sylteri ...), bruges det.
           Indtil Gemini har malet dem, står et spejlvendt billede af et beslægtet hus der i stedet (syltehuset, mejeriet, gårdbutikken),
           så de nye huse er malet som resten af gården. Tegningen i art.js er kun målestok */
        if (NYHUS[k]) {
          var hf = 'hus_' + k + (p.ruin ? '_ruin' : '');
          if (G.filer[hf] && D.har(hf)) return { filer: [hf], ref: { kind: k, lvl: 1 }, refFil: G.filer['hus_' + k] && D.har('hus_' + k) ? 'hus_' + k : hf, slags: 'staa' };
          var laan = 'hus_' + NYHUS[k];
          return { filer: [laan + (p.ruin ? '_ruin' : '')], ref: { kind: k, lvl: 1 }, refFil: laan, slags: 'staa', spejl: true };
        }
        if (k === 'fuglekasse') return { filer: ['ting_fuglekasse'], slags: 'staa' };
        if (k === 'faelde') return { filer: ['ting_feromonfaelde'], slags: 'staa' };
        if (k === 'taarnfalk') return { filer: ['plage_taarnfalk'], slags: 'staa' };
        return null;
      }
      case 'byggeplads': {
        var r = p.kind === 'silo' ? { kind: 'silo', lvl: 4 } : { kind: p.kind, lvl: 1 };
        return { filer: ['byggeplads'], refNavn: 'bygning', ref: r, refFil: p.kind === 'silo' ? 'bygning_silo_4' : 'hus_' + (NYHUS[p.kind] && !(G.filer['hus_' + p.kind] && D.har('hus_' + p.kind)) ? NYHUS[p.kind] : p.kind), f: 1.05, slags: 'overlay' };
      }
      case 'beehive': return { filer: ['ting_bistade'], slags: 'staa' };
      case 'insect_hotel': return { filer: ['ting_insekthotel'], slags: 'staa' };
      case 'compost': return { filer: ['ting_kompost'], slags: 'staa' };
      case 'haybale': return { filer: ['ting_hoeballe'], slags: 'staa' };
      case 'seedbag': return { filer: ['ting_froepose'], slags: 'staa' };
      case 'birdhouse': return { filer: ['ting_fuglekasse'], slags: 'staa' };
      case 'log': return { filer: ['stamme_vaeltet'], slags: 'staa' };
      case 'pynt': {
        var PY = { krukker: 'pynt_krukker', skraemsel: 'pynt_fugleskraemsel', fuglebad: 'pynt_fuglebad', baenk: 'pynt_baenk', halmballer: 'ting_hoeballe', braende: 'vare_trae', stenbunke: 'natur_marksten' };   // V3.03: de tre sidste koster kun materialer
        return PY[p.kind] ? { filer: [PY[p.kind]], slags: 'staa' } : null;
      }
      /* dybde 0.2: hegn_stykke er ét stykke hegn, men motoren tegner lange hegn i ét stykke. Den gamle tegning bruges */
      case 'fence': return null;
      /* 0.2c: Geminis hegnstykke. Ét stykke er en halv flise langt. Ankeret er den høje stolpes fod (650, 455 i masteren).
         dir 'y' går ned mod venstre (som billedet), dir 'x' ned mod højre (spejlet) */
      /* v0.31 (Kaspers ønske 12/12): Geminis hegn med stolper og bjælker. Ét stykke er én flise langt og løber ned mod højre (dir 'x').
         Ankeret er den venstre stolpes fod (296, 584 i masteren). dir 'y' er spejlet */
      case 'hegnbj': return { filer: ['hegn_bjaelke'], egen: { w: 40, h: 30, ax: 4, ay: 22 }, anker: [296, 584], skala: 0.0558, spejl: p.dir === 'y', slags: 'hegn' };
      case 'hegnstk': return { filer: ['hegn_stykke'], egen: { w: 20, h: 24, ax: 10, ay: 20 }, anker: [650, 455], skala: 21 / 530, spejl: p.dir === 'x', slags: 'hegn' };
      case 'pond': return { filer: ['soe'], slags: 'flad' };
      case 'duck': return { filer: ['dyr_and_soe'], slags: 'staa', lille: true };
      case 'hen': {
        var hc = { brun: 'dyr_hoene_brun', hvid: 'dyr_hoene_hvid', sort: 'dyr_hoene_sort' }[p.col] || 'dyr_hoene_brun';
        return { filer: jul ? ['jul_hoene', hc] : [hc], slags: 'staa', lille: true };
      }
      case 'cow': { var cf = p.col === 'brun' ? 'dyr_ko_roed' : 'dyr_ko_sortbroget'; return { filer: jul ? ['jul_ko', cf] : [cf], slags: 'staa' }; }
      case 'faar': { var ff = p.klippet ? 'dyr_faar_klippet' : 'dyr_faar_uld'; return { filer: jul ? ['jul_faar', ff] : [ff], slags: 'staa' }; }
      case 'gris': { var gf = p.mudder ? 'dyr_gris_mudder' : 'dyr_gris_1'; return { filer: jul ? ['jul_gris', gf] : [gf], slags: 'staa' }; }
      case 'loebeand': { var lf = (p.seed | 0) % 2 ? 'dyr_loebeand_2' : 'dyr_loebeand_1'; return { filer: jul ? ['jul_loebeand', lf] : [lf], slags: 'staa', lille: true }; }
      /* v0.32 (Kaspers ønske 13/12): gårdkatten og gårdhunden fra Gemini. Julehuen kun på den røde kat og den brune hund */
      case 'kat': { var kf = 'dyr_kat_' + ({ sort: 'sort', graa: 'graa' }[p.col] || 'roed'); return { filer: jul && kf === 'dyr_kat_roed' ? ['jul_kat', kf] : [kf], slags: 'staa', lille: true }; }
      case 'hund': { var hf = 'dyr_hund_' + ({ sort: 'sort', plet: 'plet' }[p.col] || 'brun'); return { filer: p.loeb && hf === 'dyr_hund_brun' && G.filer.dyr_hund_loeb ? ['dyr_hund_loeb', hf] : jul && hf === 'dyr_hund_brun' ? ['jul_hund', hf] : [hf], slags: 'staa', lille: true }; }
      /* v0.34: ræven fra Gemini. Den lister, eller den løber tilbage i skoven */
      case 'raev': if (!G.filer.dyr_raev) return null; return { filer: p.loeb && G.filer.dyr_raev_loeb ? ['dyr_raev_loeb', 'dyr_raev'] : ['dyr_raev'], slags: 'staa', lille: true };   // indtil billederne findes, tegnes den gamle ræv
      case 'froe': return p.tudse ? har1('dyr_tudse', 'staa', true) : { filer: ['dyr_froe'], slags: 'staa', lille: true };   // V3.02: Geminis frø og tudse
      /* V3.02 (Kaspers ønske 14/12): naturen, materialerne og smådyrene fra ChatGPT og Gemini i stedet for Claudes tegninger.
         Mangler en fil, tegnes den gamle tegning (ingen pladsholder), indtil billedet er hentet */
      case 'markSten': return har1('natur_marksten', 'staa');
      case 'stamme': return { filer: ['stamme_vaeltet'], slags: 'staa' };
      case 'stendige': return har1('natur_stendige', 'staa');
      case 'kvasbunke': return har1('natur_kvasbunke', 'staa');
      case 'vandhul': return har1('natur_vandhul', 'staa');
      case 'engbund': return har1('natur_blomstereng', 'staa');
      case 'siv': return har1('natur_siv', 'staa', true);
      case 'natur_skilt': return har1('natur_skilt', 'staa', true);
      case 'pindsvin': return har1('dyr_pindsvin', 'staa', true);
      case 'firben': return har1('dyr_firben', 'staa', true);
      case 'fugl': return G.filer.dyr_fugl ? har1('dyr_fugl', p.flyv ? 'luft' : 'staa', true) : har1('dyr_musvit', p.flyv ? 'luft' : 'staa', true);
      case 'rotte': return har1('dyr_rotte', 'staa', true);
      case 'bee': return { filer: ['dyr_bi_flyver'], slags: 'luft', lille: true };
      case 'butterfly': return { filer: ['dyr_sommerfugl_gul'], slags: 'luft', lille: true };
      case 'ladybug': return { filer: ['dyr_mariehoene'], slags: 'luft', lille: true };
      case 'otto': return { filer: ['otto'], slags: 'staa' };
      case 'nisse': return { filer: [p.step ? 'jul_nisse_loeber' : 'jul_nisse'], slags: 'staa', lille: true };
      case 'farmer': case 'farmer_head': {
        /* dybde 0.2: faste figurer fra ChatGPT (src/data/figurer.js). Hovedet viser hele figuren */
        var L = p.look || {};
        if (!L.fig) return null;
        /* december: figur 1 har sin egen juleudgave med nissehue (Gemini 4/12) */
        if (jul && L.fig === 'figur_1' && D.har('jul_figur_1')) L = { fig: 'jul_figur_1', vinker: 'jul_figur_1' };
        var ff = p.wave && L.vinker ? L.vinker : L.fig;
        return name === 'farmer'
          ? { filer: [ff, L.fig], egen: { w: 58, h: 112, ax: 29, ay: 109 }, fitH: 1, slags: 'staa', lille: true }
          : { filer: [L.fig], egen: { w: 60, h: 60, ax: 30, ay: 56 }, fitH: 1, slags: 'ikon' };
      }
      case 'snowman': return { filer: ['snemand'], slags: 'ikon' };
      case 'mushroom': return { filer: ['svamp'], slags: 'ikon' };
      case 'icon': {
        /* dybde 0.2: Geminis UI-ikoner (batch 14) inde i spillets runde knapper */
        var IC = {
          play: 'ui_play', pause: 'ui_pause', speaker: 'ui_lyd', mute: 'ui_lyd_fra', map: 'ui_kort', home: 'ui_hjem',
          check: 'ui_check', close: 'ui_luk', dice: 'ui_terning', star: 'ikon_stjerne', lock: 'ui_laas', book: 'ui_bog',
          sell: 'ui_saelg', hammer: 'ui_hammer', lade: 'ui_lade', seed: 'ui_froe', harvest: 'ui_segl', hand: 'ui_haand',
          kloever: 'ikon_kloeverblad', kloeverblad: 'ikon_kloeverblad', coin: 'ikon_moent', zoomud: 'ui_zoom_ud',
          info: 'ui_info', gave: 'ui_gave', opgave: 'ui_opgave', plus: 'ui_plus',
          /* 0.2b: nye filer fra Gemini 4/12 aften */
          juletrae: 'jul_juletrae', gave_hverdag: KG.harGrafik && KG.harGrafik('ui_gave_hverdag') ? 'ui_gave_hverdag' : 'ui_gave',
          ur: 'ui_ur', zoomind: 'ui_zoom_ind', shop: 'ui_kurv', basket: 'ui_kurv', next: 'ui_pil', back: 'ui_pil'
        };
        /* v0.26: tandhjul, fuld skærm og genindlæs. Bruger Geminis fil, når den findes, ellers spillets egen tegning */
        var NY = { gear: 'ui_indstillinger', fullscreen: 'ui_fuldskaerm', fullscreen_exit: 'ui_fuldskaerm_ud', reload: 'ui_genindlaes' };
        if (NY[p.kind]) return D.har(NY[p.kind]) ? { filer: [NY[p.kind]], slags: 'ikon', f: 0.82 } : null;
        /* V3.02: kalender og sol fra Gemini (skraldespand og kasse kommer via A.pngFra i modtagere.js) */
        if (p.kind === 'kalender' || p.kind === 'sun') return har1(p.kind === 'sun' ? 'ikon_sol' : 'ikon_kalender', 'ikon');
        if (p.kind === 'back' || p.kind === 'next') return { filer: ['ui_pil'], slags: 'ikon', f: 0.72, spejl: p.kind === 'back' };
        return IC[p.kind] ? { filer: [IC[p.kind]], slags: 'ikon', f: 0.82 } : null;
      }
      case 'item': {
        /* dybde 0.2: varer, mønt, kløverblad og butikkens ting (Gemini, batch 12 og 13) */
        var IT = {
          coin: 'ikon_moent', kloeverblad: 'ikon_kloeverblad', stjerne: 'ikon_stjerne',
          kloever: 'vare_kloever', hvidkloever: 'vare_kloever', roedkloever: 'vare_kloever',
          korn: 'vare_hvede', vaarhvede: 'vare_hvede', spelt: 'vare_spelt',
          rug: 'vare_rug', vinterrug: 'vare_rug', svedjerug: 'vare_rug', havre: 'vare_havre', gulhavre: 'vare_havre', sorthavre: 'vare_havre', rugmel: 'vare_rugmel', havregryn: 'vare_havregryn', rugbroed: 'vare_rugbroed',   // V3.04
          kartoffel: 'vare_kartoffel', nyekartofler: 'vare_kartoffel', vinterkartofler: 'vare_kartoffel',
          gulerod: 'vare_gulerod', nantes: 'vare_gulerod', lillagulerod: 'vare_gulerod_lilla',
          loeg: 'vare_loeg', guleloeg: 'vare_loeg', roedloeg: 'vare_loeg_roed',
          kaal: 'vare_kaal', hvidkaal: 'vare_kaal', groenkaal: 'vare_groenkaal',
          tomat: 'vare_tomat', cherrytomat: 'afgroede_cherrytomat_moden', boeftomat: 'afgroede_boeftomat_moden', mariehoens: 'dyr_mariehoene',
          jordbaer: 'vare_jordbaer', tidligjordbaer: 'vare_jordbaer', senjordbaer: 'vare_jordbaer',
          blomst: 'vare_blomsterfroe', aeble: 'vare_aeble', aeble2: 'vare_aeble_gul',
          ribs: 'vare_ribs', solbaer: 'vare_solbaer', stikkelsbaer: 'vare_stikkelsbaer', hindbaer: 'vare_hindbaer',
          aeg: 'vare_aeg', maelk: 'vare_maelk', uld: 'vare_uld', honning: 'vare_honning', mel: 'vare_mel',
          bacon: 'vare_bacon', syltetoej_jordbaer: 'vare_syltetoej_jordbaer', syltetoej_hindbaer: 'vare_syltetoej_hindbaer', syltetoej_solbaer: 'vare_syltetoej_solbaer', ribsgele: 'vare_ribsgele',   // v0.31
          paeremost: 'vare_paeremost', syltetoej_kirsebaer: 'vare_syltetoej_kirsebaer', syltetoej_stikkelsbaer: 'vare_syltetoej_stikkelsbaer',   // V3.05
          broed: 'vare_broed', most: 'vare_most', smoer: 'vare_smoer', ost: 'vare_ost', kompost: 'vare_goedning', compost: 'vare_goedning',
          /* V3.02: nye varer fra Gemini */
          salat: 'vare_salat', hjertesalat: 'vare_salat', roedsalat: 'vare_salat_roed',
          porre: 'vare_porre', sommerporre: 'vare_porre', vinterporre: 'vare_porre',
          agurk: 'vare_agurk', slangeagurk: 'vare_agurk', sylteagurk: 'vare_sylteagurk',
          squash: 'vare_squash', groensquash: 'vare_squash', gulsquash: 'vare_squash_gul',
          selleri: 'vare_selleri', knoldselleri: 'vare_selleri', bladselleri: 'vare_bladselleri',
          asparges: 'vare_asparges', groenasparges: 'vare_asparges', asparges_hvid: 'vare_asparges_hvid', hvidasparges: 'vare_asparges_hvid',
          artiskok: 'vare_artiskok', groenartiskok: 'vare_artiskok', violetartiskok: 'vare_artiskok_violet',
          graeskar: 'vare_graeskar', halloween: 'vare_graeskar', hokkaido: 'vare_hokkaido',
          paere: 'vare_paere', paere2: 'vare_paere_conference', kirsebaer: 'vare_kirsebaer',
          garn: 'vare_garn', regnsky: 'regnsky', kasse: 'ting_kartoffelkasse', regntoej: 'figur_regntoej', biavler: 'figur_biavler', regnorm: 'dyr_regnorm'
        };
        if (/^plage_/.test(p.kind) || /^vejr_/.test(p.kind)) return { filer: [p.kind], slags: 'ikon' };   /* v0.21 plager, v0.25 vejr */
        /* v0.25: hver sort sit eget billede, når Gemini har tegnet det (Kaspers ønske 11/12) */
        var SB = { hvidkloever: 'vare_hvidkloever', roedkloever: 'vare_roedkloever', nyekartofler: 'vare_nyekartofler', vinterkartofler: 'vare_vinterkartofler',
          cherrytomat: 'vare_cherrytomat', boeftomat: 'vare_boeftomat', tidligjordbaer: 'vare_jordbaer_tidlig', senjordbaer: 'vare_jordbaer_sen' };
        if (SB[p.kind] && KG.harGrafik && KG.harGrafik(SB[p.kind])) return { filer: [SB[p.kind]], slags: 'ikon' };
        if (p.kind === 'snegl') return { filer: ['dyr_snegl'], slags: 'ikon' };
        /* V3.02: materialer (ChatGPT) og småting (Gemini) */
        var MAT = { halm: 'vare_halm', kvas: 'vare_kvas', sten: 'vare_sten', trae: 'vare_trae', honningkage: 'item_honningkage', bog: 'item_bog', rotte: 'dyr_rotte', fisk: 'dyr_gedde' };
        if (MAT[p.kind]) return har1(MAT[p.kind], 'ikon');
        if (KG.V318 && KG.V318.varer.indexOf(p.kind) >= 0) return har1('vare_' + p.kind, 'ikon');   // V3.18: de nye varer, når ChatGPT har tegnet dem
        return IT[p.kind] ? { filer: [IT[p.kind]], slags: 'ikon' } : null;
      }
      default: return null;
    }
  }

  /* ---------- placeholder: den gamle tegning falmet, stiplet ramme og filnavnet ---------- */
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  function pladsholder(o, fil, lille) {
    if (NOPH) return o;
    var w = o.w, h = o.h, sw = Math.max(1, Math.min(w, h) * 0.025);
    var inner = o.svg.replace(/<svg\b/, '<svg x="0" y="0"');
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' +
      '<defs><filter id="ph"><feColorMatrix type="saturate" values="0.15"/></filter></defs>' +
      '<g opacity="0.55" filter="url(#ph)">' + inner + '</g>' +
      '<rect x="' + sw + '" y="' + sw + '" width="' + (w - 2 * sw) + '" height="' + (h - 2 * sw) + '" rx="' + Math.min(w, h) * 0.12 + '" fill="rgba(255,79,168,0.08)" stroke="#ff4fa8" stroke-width="' + sw + '" stroke-dasharray="' + sw * 3 + ' ' + sw * 2 + '"/>';
    if (!lille && w >= 40 && h >= 30) {
      var txt = fil, fs = Math.max(3.5, Math.min(h * 0.11, w * 1.6 / Math.max(8, txt.length), 7.5));
      var tw = txt.length * fs * 0.56 + fs, ty = h - sw * 2 - fs * 0.35;
      s += '<rect x="' + (w / 2 - tw / 2) + '" y="' + (ty - fs * 1.05) + '" width="' + tw + '" height="' + fs * 1.45 + '" rx="' + fs * 0.4 + '" fill="#fff" stroke="#ff4fa8" stroke-width="' + sw * 0.6 + '"/>' +
        '<text x="' + w / 2 + '" y="' + ty + '" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="' + fs + '" fill="#b0106a" text-anchor="middle">' + esc(txt) + '</text>';
    }
    s += '</svg>';
    D.pladsholder[fil] = (D.pladsholder[fil] || 0) + 1;
    return { svg: s, w: w, h: h, ax: o.ax, ay: o.ay, pladsholder: fil };
  }
  var TOM = { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" width="1" height="1"></svg>', w: 1, h: 1, ax: 0.5, ay: 0.5 };

  /* ---------- png-sprite: den synlige del lægges på den gamle tegnings plads ---------- */
  function pngSprite(fil, m, name, p, o) {
    var e = G.filer[fil], bb = e.bb, W = e.w, H = e.h, s, ax, ay;
    if (m.anker) {
      s = m.skala * (e.w / 771) * J(fil, 'f'); ax = m.anker[0] * s; ay = m.anker[1] * s;
    } else     if (m.slags === 'ikon') {
      /* ikoner: den synlige del fylder den gamle tegnings kasse (samme højde eller bredde) og står i midten */
      var iw = bb[2] - bb[0], ih = bb[3] - bb[1], ib = m.egen || o;
      /* fyld: tegnet i en kasse (quiz, knap, lade), så fylder figuren kassen uanset sin størrelse ude på gården */
      s = Math.min(ib.w / iw, ib.h / ih) * (m.fyld ? 0.9 : J(fil, 'f') * (m.f || 1));
      ax = (bb[0] + bb[2]) / 2 * s - (ib.w / 2 - ib.ax);
      ay = (bb[1] + bb[3]) / 2 * s - (ib.h / 2 - ib.ay);
    } else if (m.slags === 'mark') {
      /* markfladen: rombens top ligger i markens hjørne iso(gx, gy), og bredden er (w + d) * 32 enheder */
      var bw = bb[2] - bb[0];
      s = ((p.w || 1) + (p.d || 1)) * 32 / bw * J(fil, 'f');
      ax = (bb[0] + bw / 2) * s; ay = bb[1] * s;
    } else {
      var ref = m.egen ? m.egen : m.ref ? prev(m.refNavn || name, Object.assign({}, p, m.ref)) : o;
      var rf = G.filer[m.refFil || fil] && G.filer[m.refFil || fil].bb ? G.filer[m.refFil || fil] : e;
      var rbw = rf.bb[2] - rf.bb[0];
      s = (m.fitH ? ref.h / (rf.bb[3] - rf.bb[1]) : ref.w / rbw) * J(m.refFil || fil, 'f') * (m.f || 1) * (m.k || 1);
      /* bunden af den synlige del står, hvor den gamle tegnings bund stod, og midten over midten */
      var box = m.egen ? m.egen : o;
      ax = (bb[0] + bb[2]) / 2 * s - (box.w / 2 - box.ax);
      ay = bb[3] * s - (box.h - box.ay);
    }
    ax -= J(fil, 'dx'); ay -= J(fil, 'dy');
    if (p.flip || m.spejl) ax = W * s - ax;                     // spejlet: ankeret spejles med (core.js spejler billedet)
    D.brugt[fil] = 1;
    return {
      svg: (m.egen ? TOM : o).svg, w: W * s, h: H * s, ax: ax, ay: ay,
      png: D.url(fil), fil: fil, bb: bb, mw: W, mh: H,
      skygge: m.slags === 'staa' ? (m.lille ? 0.5 : 1) : m.slags === 'afgroede' ? 0.35 : 0,
      farve: p.farve || null,   /* v0.29: stuehus og lade males om i core.js (KG.omfarv) */
      flip: !!(p.flip || m.spejl)
    };
  }

  var cache = {};
  A.sprite = function (name, params) {
    params = params || {};
    var key = name + '|' + JSON.stringify(params), c = cache[key];
    if (c && !(c.fil && D.fejl[c.fil])) return c;
    var out = lav(name, params);
    cache[key] = out;
    return out;
  };
  function lav(name, p) {
    if (OFF) return name === 'byggeplads' || name === 'shelter' || name === 'insektnet' ? TOM : prev(name, p);
    /* v0.28: møllen hoppede op og ned, mens den malede. Vingernes vinkel (rot) ændrede den gamle tegnings kasse,
       som billedets størrelse og plads måles fra. Billedet står stille, så vinklen fjernes, når huset har en fil */
    if (name === 'bygning' && p.rot && (HUS[p.kind] || NYHUS[p.kind])) p = Object.assign({}, p, { rot: 0 });
    var m = vaelg(name, p);
    if (!m) return name === 'byggeplads' || name === 'shelter' || name === 'insektnet' ? TOM : prev(name, p);
    if (m.slags === 'tom') return TOM;
    if (p.fyld && m.slags !== 'mark' && m.slags !== 'ikon') m = Object.assign({}, m, { slags: 'ikon', fyld: 1 });
    var o = m.egen ? Object.assign({}, m.egen, { svg: TOM.svg }) : (name === 'byggeplads' || name === 'insektnet') ? TOM : prev(name, p);
    for (var i = 0; i < m.filer.length; i++) if (D.har(m.filer[i])) return pngSprite(m.filer[i], m, name, p, o);
    /* ingen fil endnu. Overlays uden fil tegnes slet ikke (motoren har sin egen udgave) */
    if (name === 'byggeplads' || name === 'insektnet' || m.egen) return TOM;
    var fil = m.filer[m.filer.length - 1];
    return pladsholder(o, fil, m.lille);
  }
  /* har en tegning en png lige nu? (bruges af gaard.js til insektnet og byggeplads) */
  D.aktiv = function (name, params) { var s = A.sprite(name, params || {}); return !!(s && s.png); };
  var origClear = A.clearCache;
  A.clearCache = function () { cache = {}; if (origClear) origClear(); };
  A.DYBDE = 0;
})();

