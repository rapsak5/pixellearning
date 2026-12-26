/* Kløvergården: grafik (KG.ART)
 * Glat, malet vektorstil. Hver sprite er en hel SVG som tekst.
 * Målestok: en kortflise er 64 bred og 32 høj. iso(gx,gy) = (32*(gx-gy), 16*(gx+gy)).
 * Ingen tegning på canvas her. Motoren laver SVG om til billeder og cacher dem.
 */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var KG = root.KG = root.KG || {};
  var ART = KG.ART = Object.assign({}, KG.ART || {});

  /* ---------- små værktøjer ---------- */
  function f(n) { return Math.round(n * 10) / 10; }
  function stab(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(stab).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + stab(v[k]); }).join(',') + '}';
  }
  function hash(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) {
    var a = hash('s' + String(seed)) || 1;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function rgb(c) {
    c = String(c).replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var n = parseInt(c, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function hex(a) {
    return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; })); }
  function shade(c, t) { return t < 0 ? mix(c, '#1a0f08', -t) : mix(c, '#ffffff', t); }
  function I(x, y, z) { return [32 * (x - y), 16 * (x + y) - (z || 0)]; }
  var D2R = Math.PI / 180;

  /* ---------- SVG-bygger med sporing af omfang ---------- */
  function B(key) {
    this.o = []; this.defs = []; this.pre = 'k' + hash(key).toString(36) + '_'; this.n = 0;
    this.bb = [1e9, 1e9, -1e9, -1e9]; this.m = [1, 0, 0, 1, 0, 0]; this.ms = []; this.gc = {};
  }
  B.prototype.id = function () { return this.pre + (this.n++).toString(36); };
  B.prototype.pt = function (x, y, p) {
    p = p || 0; var m = this.m, bb = this.bb;
    var cs = p ? [[x - p, y - p], [x + p, y - p], [x - p, y + p], [x + p, y + p]] : [[x, y]];
    for (var i = 0; i < cs.length; i++) {
      var X = m[0] * cs[i][0] + m[2] * cs[i][1] + m[4], Y = m[1] * cs[i][0] + m[3] * cs[i][1] + m[5];
      if (X < bb[0]) bb[0] = X; if (Y < bb[1]) bb[1] = Y; if (X > bb[2]) bb[2] = X; if (Y > bb[3]) bb[3] = Y;
    }
  };
  function mul(a, b) {
    return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
      a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  }
  // t: {x,y,rot,s,sx,sy,op}
  B.prototype.push = function (t) {
    t = t || {};
    var x = t.x || 0, y = t.y || 0, r = (t.rot || 0) * D2R, sx = t.sx || t.s || 1, sy = t.sy || t.s || 1;
    var T = mul(mul([1, 0, 0, 1, x, y], [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]), [sx, 0, 0, sy, 0, 0]);
    this.ms.push(this.m); this.m = mul(this.m, T);
    var tr = [];
    if (x || y) tr.push('translate(' + f(x) + ' ' + f(y) + ')');
    if (t.rot) tr.push('rotate(' + f(t.rot) + ')');
    if (sx !== 1 || sy !== 1) tr.push('scale(' + (+sx.toFixed(4)) + ' ' + (+sy.toFixed(4)) + ')');
    this.o.push('<g' + (tr.length ? ' transform="' + tr.join(' ') + '"' : '') + (t.op !== undefined ? ' opacity="' + t.op + '"' : '') +
      (t.clip ? ' clip-path="url(#' + t.clip + ')"' : '') + (t.filt ? ' filter="url(#' + t.filt + ')"' : '') + '>');
  };
  B.prototype.pop = function () { this.m = this.ms.pop(); this.o.push('</g>'); };
  function att(fill, o) {
    o = o || {};
    var s = ' fill="' + (fill || 'none') + '"';
    if (o.s) s += ' stroke="' + o.s + '" stroke-width="' + f(o.w || 1) + '" stroke-linejoin="' + (o.lj || 'round') + '" stroke-linecap="' + (o.lc || 'round') + '"';
    if (o.op !== undefined) s += ' opacity="' + o.op + '"';
    if (o.fo !== undefined) s += ' fill-opacity="' + o.fo + '"';
    if (o.so !== undefined) s += ' stroke-opacity="' + o.so + '"';
    if (o.clip) s += ' clip-path="url(#' + o.clip + ')"';
    if (o.filt) s += ' filter="url(#' + o.filt + ')"';
    if (o.dash) s += ' stroke-dasharray="' + o.dash + '"';
    if (o.rule) s += ' fill-rule="' + o.rule + '"';
    return s;
  }
  function padOf(o) { return o ? (o.s ? (o.w || 1) / 2 : 0) + (o.pad || 0) : 0; }

  function Pa(b) { this.b = b; this.s = ''; this.p = []; }
  Pa.prototype.M = function (x, y) { this.s += 'M' + f(x) + ' ' + f(y); this.p.push(x, y); return this; };
  Pa.prototype.L = function (x, y) { this.s += 'L' + f(x) + ' ' + f(y); this.p.push(x, y); return this; };
  Pa.prototype.Q = function (a, c, x, y) { this.s += 'Q' + f(a) + ' ' + f(c) + ' ' + f(x) + ' ' + f(y); this.p.push(a, c, x, y); return this; };
  Pa.prototype.C = function (a, c, d, e, x, y) { this.s += 'C' + f(a) + ' ' + f(c) + ' ' + f(d) + ' ' + f(e) + ' ' + f(x) + ' ' + f(y); this.p.push(a, c, d, e, x, y); return this; };
  Pa.prototype.Z = function () { this.s += 'Z'; return this; };
  Pa.prototype.poly = function (pts, open) {
    for (var i = 0; i < pts.length; i++) this[i ? 'L' : 'M'](pts[i][0], pts[i][1]);
    if (!open) this.Z(); return this;
  };
  Pa.prototype.smooth = function (pts, open, k) {
    k = k === undefined ? 1 : k; var n = pts.length;
    this.M(pts[0][0], pts[0][1]);
    var last = open ? n - 1 : n;
    for (var i = 0; i < last; i++) {
      var p0 = pts[open ? Math.max(0, i - 1) : (i - 1 + n) % n], p1 = pts[i], p2 = pts[open ? i + 1 : (i + 1) % n],
        p3 = pts[open ? Math.min(n - 1, i + 2) : (i + 2) % n];
      this.C(p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k, p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k, p2[0], p2[1]);
    }
    if (!open) this.Z(); return this;
  };
  // glat kurve gennem punkter, fortsætter fra nuværende punkt (som er pts[0])
  Pa.prototype.smoothTail = function (pts) {
    var n = pts.length;
    for (var i = 0; i < n - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      this.C(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    return this;
  };
  B.prototype.P = function () { return new Pa(this); };
  B.prototype.path = function (pa, fill, o) {
    var pd = padOf(o);
    for (var i = 0; i < pa.p.length; i += 2) this.pt(pa.p[i], pa.p[i + 1], pd);
    this.o.push('<path d="' + pa.s + '"' + att(fill, o) + '/>');
  };
  B.prototype.poly = function (pts, fill, o) { this.path(this.P().poly(pts), fill, o); };
  B.prototype.blob = function (pts, fill, o, k) { this.path(this.P().smooth(pts, false, k), fill, o); };
  B.prototype.line = function (pts, stroke, w, o) {
    o = Object.assign({ s: stroke, w: w }, o || {});
    this.path(this.P().poly(pts, true), 'none', o);
  };
  B.prototype.curve = function (pts, stroke, w, o) {
    o = Object.assign({ s: stroke, w: w }, o || {});
    this.path(this.P().smooth(pts, true), 'none', o);
  };
  B.prototype.circle = function (cx, cy, r, fill, o) {
    this.pt(cx, cy, r + padOf(o));
    this.o.push('<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '"' + att(fill, o) + '/>');
  };
  B.prototype.ell = function (cx, cy, rx, ry, fill, o) {
    var pd = padOf(o);
    if (o && o.rot) {
      var rr = Math.max(rx, ry); this.pt(cx, cy, rr + pd);
      this.o.push('<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" transform="rotate(' + f(o.rot) + ' ' + f(cx) + ' ' + f(cy) + ')"' + att(fill, o) + '/>');
    } else {
      this.pt(cx - rx, cy - ry, pd); this.pt(cx + rx, cy + ry, pd);
      this.o.push('<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '"' + att(fill, o) + '/>');
    }
  };
  B.prototype.rect = function (x, y, w, h, r, fill, o) {
    var pd = padOf(o); this.pt(x, y, pd); this.pt(x + w, y + h, pd);
    this.o.push('<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '"' + (r ? ' rx="' + f(r) + '"' : '') + att(fill, o) + '/>');
  };
  function stopsOf(st) {
    return st.map(function (s, i) {
      if (typeof s === 'string') s = [st.length > 1 ? i / (st.length - 1) : 0, s];
      return '<stop offset="' + f(s[0] * 100) + '%" stop-color="' + s[1] + '"' + (s[2] !== undefined ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('');
  }
  // lineær farveovergang. Retning i objektets egne mål (0..1). Standard: oppefra og ned.
  B.prototype.lin = function (st, x1, y1, x2, y2) {
    var k = 'l' + stab([st, x1, y1, x2, y2]); if (this.gc[k]) return this.gc[k];
    var id = this.id();
    this.defs.push('<linearGradient id="' + id + '" x1="' + (x1 || 0) + '" y1="' + (y1 || 0) + '" x2="' + (x2 === undefined ? 0 : x2) + '" y2="' + (y2 === undefined ? 1 : y2) + '">' + stopsOf(st) + '</linearGradient>');
    return (this.gc[k] = 'url(#' + id + ')');
  };
  // lineær i brugerkoordinater
  B.prototype.linU = function (st, x1, y1, x2, y2) {
    var k = 'u' + stab([st, x1, y1, x2, y2]); if (this.gc[k]) return this.gc[k];
    var id = this.id();
    this.defs.push('<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '">' + stopsOf(st) + '</linearGradient>');
    return (this.gc[k] = 'url(#' + id + ')');
  };
  B.prototype.rad = function (st, cx, cy, r, fx, fy) {
    cx = cx === undefined ? 0.5 : cx; cy = cy === undefined ? 0.5 : cy; r = r === undefined ? 0.5 : r;
    var k = 'r' + stab([st, cx, cy, r, fx, fy]); if (this.gc[k]) return this.gc[k];
    var id = this.id();
    this.defs.push('<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (fx !== undefined ? ' fx="' + fx + '" fy="' + fy + '"' : '') + '>' + stopsOf(st) + '</radialGradient>');
    return (this.gc[k] = 'url(#' + id + ')');
  };
  B.prototype.blur = function (sd) {
    var k = 'b' + sd; if (this.gc[k]) return this.gc[k];
    var id = this.id();
    this.defs.push('<filter id="' + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>');
    return (this.gc[k] = id);
  };
  B.prototype.clip = function (fn) {
    var save = this.o, bb = this.bb.slice(); this.o = [];
    fn(this);
    var c = this.o.join(''); this.o = save; this.bb = bb;
    var id = this.id(); this.defs.push('<clipPath id="' + id + '">' + c + '</clipPath>');
    return id;
  };
  // blød skygge på jorden
  B.prototype.shadow = function (cx, cy, rx, ry, a, col) {
    a = a === undefined ? 0.3 : a; col = col || '#20380c';
    this.ell(cx, cy, rx, ry, this.rad([[0, col, a], [0.55, col, a * 0.7], [1, col, 0]]));
  };
  B.prototype.done = function (opt) {
    opt = opt || {};
    var bb = this.bb, pad = opt.pad === undefined ? 2 : opt.pad;
    if (bb[0] > bb[2]) bb = [0, 0, 1, 1];
    var body = this.o.join('');
    if (opt.flip) { bb = [-bb[2], bb[1], -bb[0], bb[3]]; body = '<g transform="scale(-1 1)">' + body + '</g>'; }
    if (opt.box) bb = opt.box;
    var x0 = Math.floor(bb[0] - pad), y0 = Math.floor(bb[1] - pad), x1 = Math.ceil(bb[2] + pad), y1 = Math.ceil(bb[3] + pad);
    var w = x1 - x0, h = y1 - y0;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + x0 + ' ' + y0 + ' ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' +
      (this.defs.length ? '<defs>' + this.defs.join('') + '</defs>' : '') + body + '</svg>';
    return { svg: svg, w: w, h: h, ax: -x0, ay: -y0 };
  };

  /* ---------- farver ---------- */
  var C = {
    grass: '#7cc242', grassL: '#9ad85a', grassD: '#5a9e2e', grassDD: '#3f7f22',
    leafD: '#2f7a2c', leaf: '#4f9e3c', leafL: '#7cc552', leafLL: '#a8e070',
    trunk: '#7a4a2a', trunkD: '#553119', trunkL: '#9a6438',
    soil: '#7a4a2a', soilD: '#5a3420', soilDD: '#432616', soilL: '#946039', tired: '#a8a39a', tiredD: '#85807a',
    straw: '#f2c450', strawD: '#d89a32', strawL: '#ffe9a0',
    red: '#d8383c', redD: '#a6262c', redL: '#ef5a54',
    cream: '#fdf4e1', brown: '#5b3a1e', brownL: '#8a5a32', ink: '#4a2c17',
    sky: '#bfe3f5', snow: '#ffffff', snowS: '#d6e4f2', snowD: '#a9bfd8',
    gold: '#ffc93c', goldD: '#e59a12', pink: '#f6a7bf', white: '#fffdf7'
  };
  ART.C = C;

  /* ---------- træer og buske ---------- */
  function canopy(b, cx, cy, R, cols, r, opt) {
    opt = opt || {};
    var dark = cols[0], mid = cols[1], light = cols[2];
    var gD = b.rad([[0, shade(dark, 0.1)], [1, shade(dark, -0.25)]], 0.4, 0.35, 0.7);
    var gM = b.rad([[0, shade(mid, 0.18)], [0.6, mid], [1, shade(mid, -0.22)]], 0.38, 0.3, 0.75);
    var gL = b.rad([[0, shade(light, 0.25)], [1, light]], 0.4, 0.35, 0.7);
    var tops = [], i, a, rr, x, y, n;
    var sx = opt.sx || 1, sy = opt.sy || 1;
    // bagerste lag
    n = 8;
    for (i = 0; i < n; i++) {
      a = (i / n) * Math.PI * 2 + r() * 0.4; rr = R * (0.52 + r() * 0.12);
      x = cx + Math.cos(a) * R * 0.5 * sx; y = cy + Math.sin(a) * R * 0.45 * sy;
      b.circle(x, y, rr, gD);
    }
    // midterlag
    b.circle(cx, cy, R * 0.62, gM);
    n = 7;
    for (i = 0; i < n; i++) {
      a = Math.PI + (i / (n - 1)) * Math.PI + (r() - 0.5) * 0.3; rr = R * (0.36 + r() * 0.12);
      x = cx + Math.cos(a) * R * 0.48 * sx; y = cy + Math.sin(a) * R * 0.42 * sy - R * 0.02;
      b.circle(x, y, rr, gM); tops.push([x, y, rr]);
    }
    for (i = 0; i < 3; i++) {
      a = (0.15 + i * 0.35) * Math.PI; rr = R * (0.33 + r() * 0.08);
      b.circle(cx + Math.cos(a) * R * 0.42 * sx, cy + Math.sin(a) * R * 0.3 * sy, rr, gM);
    }
    // lyse toppe mod lyset (oppe til venstre)
    n = 4;
    for (i = 0; i < n; i++) {
      a = Math.PI * (1.05 + i * 0.22) + (r() - 0.5) * 0.2; rr = R * (0.2 + r() * 0.07);
      x = cx + Math.cos(a) * R * 0.45 * sx; y = cy + Math.sin(a) * R * 0.42 * sy + R * 0.04;
      b.circle(x, y, rr, gL, { op: 0.85 }); tops.push([x, y, rr]);
    }
    // små blade som tekstur
    for (i = 0; i < 10; i++) {
      a = r() * Math.PI * 2; var d = Math.sqrt(r()) * R * 0.8;
      x = cx + Math.cos(a) * d * sx; y = cy + Math.sin(a) * d * 0.85 * sy;
      b.ell(x, y, R * 0.07, R * 0.045, shade(mid, 0.3), { op: 0.5, rot: r() * 180 });
    }
    return tops;
  }
  function snowCap(b, x, y, r, k) {
    k = k || 1;
    var p = b.P(), i, a, pts = [];
    for (i = 0; i <= 8; i++) { a = (200 + i * 17.5) * D2R; pts.push([x + Math.cos(a) * (r + 0.6), y + Math.sin(a) * (r + 0.6)]); }
    var yb = y - r * 0.18 * k;
    pts.push([x + r * 0.7, yb + r * 0.05]); pts.push([x + r * 0.35, yb + r * 0.22]); pts.push([x, yb + r * 0.06]);
    pts.push([x - r * 0.38, yb + r * 0.25]); pts.push([x - r * 0.75, yb]);
    b.blob(pts, b.lin([C.snow, C.snowS]), {}, 0.6);
  }
  function blossoms(b, cx, cy, R, r, n, cols) {
    for (var i = 0; i < n; i++) {
      var a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * 0.85;
      var x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8, c = cols[i % cols.length], s = 1.5 + r() * 0.5;
      for (var j = 0; j < 5; j++) { var q = j * 72 * D2R + i; b.circle(x + Math.cos(q) * s, y + Math.sin(q) * s, s * 0.9, c); }
      b.circle(x, y, s * 0.55, '#ffd84a');
    }
  }
  function fruits(b, cx, cy, R, r, n, col) {
    var g = b.rad([[0, shade(col, 0.45)], [0.5, col], [1, shade(col, -0.3)]], 0.35, 0.3, 0.7);
    for (var i = 0; i < n; i++) {
      var a = r() * Math.PI * 2, d = (0.35 + 0.55 * Math.sqrt(r())) * R * 0.8;
      var x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75 + R * 0.08;
      b.circle(x, y + 0.6, 3.6, shade(col, -0.45), { op: 0.35 });
      b.circle(x, y, 3.5, g);
      b.circle(x - 1.1, y - 1.2, 0.9, '#fff', { op: 0.8 });
    }
  }
  function trunk(b, h, w, col) {
    col = col || C.trunk;
    var g = b.lin([shade(col, 0.15), col, shade(col, -0.35)], 0, 0, 1, 0);
    b.path(b.P().M(-w * 1.4, 0).Q(-w * 0.8, -h * 0.15, -w * 0.75, -h * 0.5).L(-w * 0.55, -h).L(w * 0.55, -h).L(w * 0.75, -h * 0.5)
      .Q(w * 0.8, -h * 0.15, w * 1.4, 0).Q(0, 2, -w * 1.4, 0).Z(), g);
    b.path(b.P().M(-w * 0.2, -h * 0.15).Q(-w * 0.35, -h * 0.5, -w * 0.15, -h * 0.85), 'none', { s: shade(col, -0.4), w: 0.8, op: 0.5 });
  }
  function sTree(p) {
    var b = new B('tree' + stab(p)), r = rng('tree' + (p.seed || 0) + (p.kind || ''));
    var kind = p.kind || 'skov', snow = !!p.snow;
    var cfg = {
      aeble: { h: 24, w: 4.2, R: 30, cy: -50, cols: ['#3d8a34', '#5cb246', '#8fd45e'] },
      aeble2: { h: 22, w: 4, R: 28, cy: -47, cols: ['#4a9238', '#6cbe4c', '#a2dc68'] },
      skov: { h: 38, w: 5.5, R: 44, cy: -84, cols: ['#2d6f2b', '#4a9a3a', '#78c255'] },
      skov2: { h: 44, w: 5, R: 38, cy: -88, cols: ['#3a7d2a', '#5aa83c', '#9ccf5a'], sy: 1.25 }
    }[kind] || {};
    if (!cfg.R) cfg = { h: 38, w: 5.5, R: 44, cy: -84, cols: ['#2d6f2b', '#4a9a3a', '#78c255'] };
    var cols = cfg.cols;
    if (snow) cols = cols.map(function (c) { return mix(c, '#3d6a5a', 0.35); });
    b.shadow(6, 1, cfg.R * 0.95, cfg.R * 0.32, 0.32, snow ? '#3a5a8a' : undefined);
    trunk(b, cfg.h + 10, cfg.w);
    var tops = canopy(b, 0, cfg.cy, cfg.R, cols, r, { sy: cfg.sy || 1 });
    if (snow) {
      tops.sort(function (a, c) { return a[1] - c[1]; });
      tops.forEach(function (t) { snowCap(b, t[0], t[1], t[2]); });
    } else if (p.blossom) {
      blossoms(b, 0, cfg.cy, cfg.R, r, 22, kind === 'aeble2' ? ['#ffffff', '#fff4f8'] : ['#f8b6cb', '#ffd3e0', '#ffffff']);
    } else if (p.fruit) {
      fruits(b, 0, cfg.cy, cfg.R, r, 9, kind === 'aeble2' ? '#c8d13a' : '#e23b3b');
    }
    return b.done({ flip: !!p.flip });
  }
  function sPine(p) {
    var b = new B('pine' + stab(p)), r = rng('pine' + (p.seed || 0)), snow = !!p.snow;
    var sc = 0.9 + r() * 0.25;
    b.shadow(5, 1, 30 * sc, 10 * sc, 0.32, snow ? '#3a5a8a' : undefined);
    b.push({ s: sc });
    trunk(b, 18, 4, '#6a3f22');
    var base = snow ? '#2f5f48' : '#2f7a3c', i;
    for (i = 0; i < 4; i++) {
      var w = 34 - i * 7, yb = -12 - i * 19, h = 34 - i * 2;
      var g = b.lin([[0, shade(base, 0.25)], [0.45, base], [1, shade(base, -0.35)]], 0, 0, 1, 0);
      var pa = b.P().M(0, yb - h).Q(-w * 0.35, yb - h * 0.45, -w, yb).Q(-w * 0.66, yb + 5, -w * 0.33, yb + 1).Q(0, yb + 6, w * 0.33, yb + 1)
        .Q(w * 0.66, yb + 5, w, yb).Q(w * 0.35, yb - h * 0.45, 0, yb - h).Z();
      b.path(pa, g);
      b.path(b.P().M(0, yb - h + 3).Q(-w * 0.3, yb - h * 0.4, -w * 0.75, yb - 1).Q(-w * 0.45, yb - 2, -w * 0.2, yb - h * 0.35).Z(), shade(base, 0.35), { op: 0.45 });
      if (snow) {
        b.path(b.P().M(0, yb - h - 0.5).Q(-w * 0.3, yb - h * 0.55, -w * 0.62, yb - h * 0.2).Q(-w * 0.4, yb - h * 0.16, -w * 0.3, yb - h * 0.3)
          .Q(-w * 0.12, yb - h * 0.18, 0, yb - h * 0.34).Q(w * 0.15, yb - h * 0.2, w * 0.3, yb - h * 0.28).Q(w * 0.45, yb - h * 0.15, w * 0.62, yb - h * 0.2)
          .Q(w * 0.3, yb - h * 0.55, 0, yb - h - 0.5).Z(), b.lin([C.snow, C.snowS]));
      }
    }
    if (p.lights) {
      for (i = 0; i < 3; i++) {
        var yb2 = -12 - i * 19, w2 = 30 - i * 7, pts2 = [];
        for (var k = 0; k <= 6; k++) { var t = k / 6; pts2.push([-w2 * 0.85 + w2 * 1.7 * t, yb2 - 6 - t * 9 + Math.sin(t * Math.PI) * 3]); }
        lights(b, pts2, null, 7);
      }
      var sp = [];
      for (i = 0; i < 10; i++) { var a = (-90 + i * 36) * D2R, rr = i % 2 ? 3.2 : 7.5; sp.push([Math.cos(a) * rr, -12 - 3 * 19 - 32 + Math.sin(a) * rr]); }
      b.circle(0, -101, 11, b.rad([[0, '#fff2a0', 0.7], [1, '#ffd84a', 0]]));
      b.poly(sp, b.lin(['#ffe86a', '#f5a914']), { s: '#b8740a', w: 1 });
    }
    b.pop();
    return b.done({ flip: !!p.flip });
  }
  function sBush(p) {
    var b = new B('bush' + stab(p)), r = rng('bush' + (p.seed || 0)), snow = !!p.snow, sick = !!p.sick;
    var cols = sick ? ['#6f7a3a', '#97a04e', '#c4c47a'] : ['#2f7a2c', '#4fa33f', '#86cc5a'];
    if (snow) cols = cols.map(function (c) { return mix(c, '#3d6a5a', 0.35); });
    b.shadow(3, 1, 22, 7, 0.3, snow ? '#3a5a8a' : undefined);
    var tops = [], i;
    var pts = [[-14, -9, 10], [14, -9, 10], [-6, -17, 11], [8, -18, 10], [0, -10, 12], [-16, -4, 7], [16, -4, 7]];
    var gD = b.rad([[0, cols[0]], [1, shade(cols[0], -0.25)]], 0.4, 0.35, 0.7), gM = b.rad([[0, shade(cols[1], 0.2)], [0.7, cols[1]], [1, shade(cols[1], -0.2)]], 0.38, 0.3, 0.75);
    pts.forEach(function (q, j) { b.circle(q[0] + (r() - 0.5) * 2, q[1], q[2], j < 2 ? gD : gM); if (q[1] < -12) tops.push(q); });
    b.circle(-6, -20, 5, cols[2], { op: 0.7 }); b.circle(3, -22, 4, cols[2], { op: 0.6 });
    if (snow) tops.forEach(function (t) { snowCap(b, t[0], t[1], t[2]); });
    else if (sick) for (i = 0; i < 9; i++) b.circle(-16 + r() * 32, -22 + r() * 18, 1.5 + r() * 1.5, '#f4f2e8', { op: 0.75 });
    else if (p.berries !== false && r() < 0.6) for (i = 0; i < 7; i++) { var x = -15 + r() * 30, y = -20 + r() * 14; b.circle(x, y, 2, '#d8343a'); b.circle(x - 0.6, y - 0.6, 0.6, '#fff', { op: 0.8 }); }
    return b.done({ flip: !!p.flip });
  }
  function rose(b, x, y, s, col) {
    var g = b.rad([[0, shade(col, 0.3)], [1, shade(col, -0.2)]], 0.4, 0.35, 0.7);
    b.circle(x, y, s, g);
    b.path(b.P().M(x - s * 0.5, y).Q(x - s * 0.1, y - s * 0.7, x + s * 0.5, y - s * 0.1).Q(x + s * 0.1, y + s * 0.4, x - s * 0.2, y + s * 0.05), 'none', { s: shade(col, -0.35), w: 0.7 });
    b.circle(x, y - s * 0.1, s * 0.3, shade(col, -0.15));
  }
  function sRose(p) {
    var b = new B('rose' + stab(p)), r = rng('rose' + (p.seed || 0)), sick = !!p.sick, snow = !!p.snow;
    var cols = sick ? ['#5f7a4a', '#8ea07a', '#b8c4a8'] : ['#2f6e2e', '#4c983c', '#7cc256'];
    if (snow) cols = cols.map(function (c) { return mix(c, '#3d6a5a', 0.35); });
    b.shadow(2, 1, 17, 5.5, 0.3);
    var gM = b.rad([[0, shade(cols[1], 0.2)], [1, shade(cols[0], -0.1)]], 0.38, 0.3, 0.75);
    [[-9, -8, 8], [9, -8, 8], [0, -15, 10], [-3, -7, 9], [6, -14, 7]].forEach(function (q) { b.circle(q[0], q[1], q[2], gM); });
    for (var i = 0; i < 10; i++) b.ell(-12 + r() * 24, -20 + r() * 16, 2.4, 1.3, cols[2], { op: 0.7, rot: r() * 180 });
    var fl = sick ? 2 : 5;
    for (i = 0; i < fl; i++) rose(b, -10 + r() * 20, -20 + r() * 12, 2.8 + r() * 0.8, sick ? '#d99ab0' : '#e8507a');
    if (sick) for (i = 0; i < 16; i++) b.circle(-13 + r() * 26, -22 + r() * 18, 1 + r() * 2, '#f7f6f0', { op: 0.85 });
    if (snow) [[0, -15, 10], [6, -14, 7], [-9, -8, 8]].forEach(function (t) { snowCap(b, t[0], t[1], t[2]); });
    return b.done({ flip: !!p.flip });
  }

  /* ---------- bygninger ---------- */
  function poly3(b, pts, fill, o) { b.poly(pts.map(function (q) { return I(q[0], q[1], q[2]); }), fill, o); }
  function quadY(b, y, x0, x1, z0, z1, fill, o) { poly3(b, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], fill, o); }
  function quadX(b, x, y0, y1, z0, z1, fill, o) { poly3(b, [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], fill, o); }
  function lerp(a, c, t) { return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; }
  // vindue på væg y=const (vender mod venstre-for) eller x=const
  function winY(b, y, x, z, w, h, lit, frame) {
    frame = frame || '#ffffff';
    var gl = lit ? b.rad([['0', '#fff3b0'], [1, '#ffbf3a']], 0.5, 0.5, 0.7) : b.lin([['0', '#bfe4f7'], [1, '#6aa8d8']]);
    if (lit) poly3(b, [[x - 0.12, y + 0.01, z - 6], [x + w + 0.12, y + 0.01, z - 6], [x + w + 0.12, y + 0.01, z + h + 6], [x - 0.12, y + 0.01, z + h + 6]], '#ffd76a', { op: 0.25 });
    quadY(b, y + 0.01, x - 0.05, x + w + 0.05, z - 2, z + h + 2, frame);
    quadY(b, y + 0.02, x, x + w, z, z + h, gl);
    var m1 = I(x + w / 2, y + 0.02, z), m2 = I(x + w / 2, y + 0.02, z + h), n1 = I(x, y + 0.02, z + h / 2), n2 = I(x + w, y + 0.02, z + h / 2);
    b.line([m1, m2], frame, 1.6); b.line([n1, n2], frame, 1.6);
    if (!lit) { var g1 = I(x + w * 0.15, y + 0.02, z + h * 0.9), g2 = I(x + w * 0.4, y + 0.02, z + h * 0.6); b.line([g1, g2], '#ffffff', 1.2, { op: 0.6 }); }
  }
  function winX(b, x, y, z, w, h, lit, frame) {
    frame = frame || '#ffffff';
    var gl = lit ? b.rad([['0', '#fff3b0'], [1, '#ffbf3a']], 0.5, 0.5, 0.7) : b.lin([['0', '#a9d6ef'], [1, '#5a96c8']]);
    if (lit) poly3(b, [[x + 0.01, y - 0.12, z - 6], [x + 0.01, y + w + 0.12, z - 6], [x + 0.01, y + w + 0.12, z + h + 6], [x + 0.01, y - 0.12, z + h + 6]], '#ffd76a', { op: 0.25 });
    quadX(b, x + 0.01, y - 0.05, y + w + 0.05, z - 2, z + h + 2, frame);
    quadX(b, x + 0.02, y, y + w, z, z + h, gl);
    b.line([I(x + 0.02, y + w / 2, z), I(x + 0.02, y + w / 2, z + h)], frame, 1.6);
    b.line([I(x + 0.02, y, z + h / 2), I(x + 0.02, y + w, z + h / 2)], frame, 1.6);
  }
  function lights(b, pts, r, n) {
    var cols = ['#ff5a5a', '#ffd84a', '#5ad16a', '#5ab0ff', '#ff9a3a'];
    b.curve(pts, '#3a2a1a', 0.8, { op: 0.7 });
    var tot = n || 12;
    for (var i = 0; i < tot; i++) {
      var t = (i + 0.5) / tot, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), u = k - j;
      var q = lerp(pts[j], pts[j + 1], u); q[1] += 2.2;
      var c = cols[i % cols.length];
      b.circle(q[0], q[1], 4.2, b.rad([[0, c, 0.55], [1, c, 0]]));
      b.circle(q[0], q[1], 1.6, shade(c, 0.35));
    }
  }
  // snedrive langs en væg fra (x0,y0) til (x1,y1) i fliser
  function snowBank(b, x0, y0, x1, y1) {
    var n = 12, top = [], bot = [], i, dx = (y1 === y0) ? 0 : 0.1, dy = (y1 === y0) ? 0.1 : 0;
    var rr = rng('bank' + x0 + y0 + x1 + y1);
    for (i = 0; i <= n; i++) {
      var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, hgt = (i === 0 || i === n) ? 0.5 : 1.5 + Math.abs(Math.sin(t * Math.PI * 2.5)) * 5 + rr() * 1.5;
      top.push(I(x, y, hgt)); bot.push(I(x + dx, y + dy, 0));
    }
    var pa = b.P().M(top[0][0], top[0][1]).smoothTail(top);
    bot.reverse(); pa.L(bot[0][0], bot[0][1]).smoothTail(bot).Z();
    b.path(pa, b.lin(['#ffffff', '#d6e3f1']));
  }
  function sHouse(p) {
    var b = new B('house' + stab(p)), W = 3.4, D = 1.8, H = 40, R = 50, oh = 0.18, snow = !!p.snow, lit = !!p.lit;
    var lt = p.lights !== undefined ? !!p.lights : (snow && lit);
    var blur = b.blur(5);
    // skygge
    b.push({ filt: blur, op: 0.35 });
    poly3(b, [[-0.2, D + 0.05, 0], [W + 0.1, D + 0.05, 0], [W + 0.4, D + 0.6, 0], [0.1, D + 0.7, 0], [-0.4, D * 0.6, 0]], snow ? '#3a5a8a' : '#20380c');
    b.pop(); b.pt(I(-0.6, D + 0.8)[0], I(-0.6, D + 0.8)[1], 15); b.pt(I(W + 0.6, D + 0.8)[0], I(W + 0.6, D + 0.8)[1], 15);
    var wall = '#fbf1e0', wallS = '#e8d8bf', tim = '#5a3a22';
    // sokkel
    quadY(b, D, 0, W, -1, 4, '#b9b0a2'); quadX(b, W, 0, D, -1, 4, '#a39a8c');
    // facade (lang side)
    quadY(b, D, 0, W, 4, H, b.linU([[0, '#fffaf0'], [1, wallS]], I(0, D, H)[0], I(0, D, H)[1], I(W, D, 0)[0], I(W, D, 0)[1]));
    // gavl
    poly3(b, [[W, D, 4], [W, 0, 4], [W, 0, H], [W, D / 2, H + R], [W, D, H]], b.lin([[0, '#efe2cc'], [1, '#dccab0']]));
    // bindingsværk
    var tw = 2.2, i, xs = [0.02, 0.62, 1.22, 1.82, 2.42, 3.0, 3.38];
    xs.forEach(function (x) { b.line([I(x, D + 0.005, 4), I(x, D + 0.005, H)], tim, tw); });
    b.line([I(0, D + 0.005, H * 0.52), I(W, D + 0.005, H * 0.52)], tim, tw);
    b.line([I(0, D + 0.005, H - 1), I(W, D + 0.005, H - 1)], tim, tw + 0.6);
    b.line([I(0, D + 0.005, 5), I(W, D + 0.005, 5)], tim, tw);
    b.line([I(0.62, D + 0.005, 5), I(1.22, D + 0.005, H * 0.52)], tim, 1.8);
    b.line([I(3.0, D + 0.005, H * 0.52), I(2.42, D + 0.005, H - 1)], tim, 1.8);
    [0, 0.6, 1.2, 1.8].forEach(function (y) { b.line([I(W + 0.005, y, 4), I(W + 0.005, y, H)], tim, tw); });
    b.line([I(W + 0.005, 0, H * 0.52), I(W + 0.005, D, H * 0.52)], tim, tw);
    b.line([I(W + 0.005, 0, H), I(W + 0.005, D, H)], tim, tw);
    b.line([I(W + 0.005, 0.6, H), I(W + 0.005, D / 2, H + R - 6)], tim, tw);
    b.line([I(W + 0.005, 1.2, H), I(W + 0.005, D / 2, H + R - 6)], tim, tw);
    // vinduer og dør
    [0.12, 1.3, 2.5].forEach(function (x) { winY(b, D, x + 0.08, H * 0.52 + 4, 0.36, 12, lit); });
    winY(b, D, 0.7, 10, 0.4, 11, lit);
    winY(b, D, 2.5, 10, 0.4, 11, lit);
    quadY(b, D + 0.01, 1.86, 2.36, 5, 26, '#ffffff');
    quadY(b, D + 0.015, 1.9, 2.32, 5, 24.5, b.lin(['#3f7fbf', '#2d5f97']));
    b.circle(I(2.26, D + 0.02, 15)[0], I(2.26, D + 0.02, 15)[1], 0.9, C.gold);
    winX(b, W, 0.65, 10, 0.5, 11, lit); winX(b, W, 0.65, H * 0.52 + 4, 0.5, 12, lit);
    // stråtag
    var thA = '#f0c862', thB = '#c48a34';
    var bv = [[W + oh, D / 2, H + R], [W + oh, -oh, H - 5]];
    poly3(b, [[W + oh, D / 2, H + R + 1], [W + oh, -oh, H - 5], [W + oh, -oh, H - 12], [W + oh, D / 2, H + R - 7]], '#a8742c');
    var fr = [[-oh, D + oh, H - 5], [W + oh, D + oh, H - 5], [W + oh, D / 2, H + R], [-oh, D / 2, H + R]];
    var a0 = I(0, D, H + R), a1 = I(0, D + oh, H - 5);
    poly3(b, fr, b.linU([[0, '#ffe08a'], [0.5, thA], [1, thB]], a0[0], I(0, D / 2, H + R)[1], a1[0], a1[1]));
    // stråtekstur
    for (i = 1; i < 6; i++) {
      var t = i / 6, yy = D + oh - (D / 2 + oh) * t, zz = H - 5 + (R + 5) * t;
      b.line([I(-oh, yy, zz), I(W + oh, yy, zz)], '#b77f2c', 1, { op: 0.35 });
    }
    var rr = rng('thatch');
    for (i = 0; i < 70; i++) {
      var x = -oh + rr() * (W + 2 * oh), tt = rr(), y0 = D + oh - (D / 2 + oh) * tt, z0 = H - 5 + (R + 5) * tt;
      var q0 = I(x, y0, z0), q1 = I(x, y0 + 0.08, z0 - 4);
      b.line([q0, q1], rr() < 0.5 ? '#fff0b8' : '#b07a2a', 0.8, { op: 0.55 });
    }
    // tagskæg med tykkelse
    poly3(b, [[-oh, D + oh, H - 5], [W + oh, D + oh, H - 5], [W + oh, D + oh, H - 11], [-oh, D + oh, H - 11]], '#b98235');
    poly3(b, [[W + oh, D + oh, H - 5], [W + oh, D / 2, H + R], [W + oh, D / 2, H + R - 7], [W + oh, D + oh, H - 11]], '#d9a446');
    // mønning
    var m0 = I(-oh - 0.05, D / 2, H + R + 1), m1 = I(W + oh + 0.05, D / 2, H + R + 1);
    b.line([m0, m1], '#8a5a26', 7); b.line([[m0[0], m0[1] - 1.5], [m1[0], m1[1] - 1.5]], '#b07a36', 3.5);
    // skorsten
    var cx0 = 2.35, cy0 = D / 2 - 0.12, cs = 0.24, cz = H + R - 4, ch = 20;
    quadY(b, cy0 + cs, cx0, cx0 + cs, cz, cz + ch, '#c8483a'); quadX(b, cx0 + cs, cy0, cy0 + cs, cz, cz + ch, '#a8382e');
    poly3(b, [[cx0, cy0, cz + ch], [cx0 + cs, cy0, cz + ch], [cx0 + cs, cy0 + cs, cz + ch], [cx0, cy0 + cs, cz + ch]], '#8e2f26');
    for (i = 1; i < 4; i++) b.line([I(cx0, cy0 + cs + 0.005, cz + i * 5), I(cx0 + cs, cy0 + cs + 0.005, cz + i * 5)], '#f0c0a0', 0.6, { op: 0.6 });
    if (snow) {
      var sw = b.lin([C.snow, C.snowS]);
      var pts = [I(-oh, D / 2, H + R + 3), I(W + oh, D / 2, H + R + 3)];
      var lower = [];
      for (i = 0; i <= 14; i++) { var xx = W + oh - (W + 2 * oh) * i / 14, wv = [0, 1, 0.3, 0.8][i % 4]; lower.push(I(xx, D + oh - 0.02 - wv * 0.08, H - 7 + wv * 4)); }
      b.path(b.P().M(pts[0][0], pts[0][1]).L(pts[1][0], pts[1][1]).L(lower[0][0], lower[0][1]).smoothTail(lower).Z(), sw);
      poly3(b, [[W + oh, D / 2, H + R + 3], [W + oh, -oh, H - 3], [W + oh, -oh, H - 6], [W + oh, D / 2, H + R]], '#eef4fb');
      poly3(b, [[cx0, cy0, cz + ch + 3], [cx0 + cs, cy0, cz + ch + 3], [cx0 + cs, cy0 + cs, cz + ch + 3], [cx0, cy0 + cs, cz + ch + 3]], '#fff');
      quadY(b, cy0 + cs, cx0, cx0 + cs, cz + ch, cz + ch + 3, '#fff'); quadX(b, cx0 + cs, cy0, cy0 + cs, cz + ch, cz + ch + 3, '#e3ecf6');
      snowBank(b, 0, D, W, D); snowBank(b, W, D, W, 0);
    }
    if (lt) {
      var e = [];
      for (i = 0; i <= 8; i++) { var x2 = -oh + (W + 2 * oh) * i / 8, q = I(x2, D + oh, H - 11); q[1] += (i % 2) * 4; e.push(q); }
      lights(b, e, rng('hl'), 18);
      var g2 = [];
      for (i = 0; i <= 5; i++) { var tt2 = i / 5, q2 = I(W + oh, D + oh - (D / 2 + oh) * tt2, H - 11 + (R + 4) * tt2); q2[1] += (i % 2) * 3; g2.push(q2); }
      lights(b, g2, rng('hl2'), 8);
    }
    return b.done();
  }
  function sBarn(p) {
    var b = new B('barn' + stab(p)), W = 2.2, D = 2.5, H = 42, R = 44, oh = 0.14, snow = !!p.snow, lit = !!p.lit, i;
    var lt = p.lights !== undefined ? !!p.lights : (snow && lit);
    var blur = b.blur(5);
    b.push({ filt: blur, op: 0.35 });
    poly3(b, [[-0.2, D + 0.05, 0], [W + 0.1, D + 0.05, 0], [W + 0.45, D + 0.6, 0], [0.1, D + 0.7, 0], [-0.4, D * 0.6, 0]], snow ? '#3a5a8a' : '#20380c');
    b.pop(); b.pt(I(-0.6, D + 0.8)[0], I(-0.6, D + 0.8)[1], 15); b.pt(I(W + 0.7, D + 0.8)[0], I(W + 0.7, D + 0.8)[1], 15);
    var red = '#d4363c', redS = '#b42a30';
    quadY(b, D, 0, W, -1, 3, '#9a9088'); quadX(b, W, 0, D, -1, 3, '#878078');
    quadY(b, D, 0, W, 3, H, b.lin([[0, '#e2474a'], [1, redS]]));
    poly3(b, [[W, D, 3], [W, 0, 3], [W, 0, H], [W, D / 2, H + R], [W, D, H]], b.lin([[0, '#d23a3e'], [1, '#a82830']]));
    // brædder
    for (i = 1; i < 11; i++) { var x = W * i / 11; b.line([I(x, D + 0.005, 3), I(x, D + 0.005, H)], '#9e2228', 0.8, { op: 0.5 }); }
    for (i = 1; i < 12; i++) {
      var y = D * i / 12, top = H + R * (1 - Math.abs(y - D / 2) / (D / 2));
      b.line([I(W + 0.005, y, 3), I(W + 0.005, y, top - 1)], '#8e1e24', 0.8, { op: 0.5 });
    }
    // hvide kanter
    var wh = '#fff8ee';
    b.line([I(0, D + 0.01, 3), I(0, D + 0.01, H)], wh, 2.4); b.line([I(W, D + 0.01, 3), I(W, D + 0.01, H)], wh, 2.6);
    b.line([I(W + 0.01, 0, 3), I(W + 0.01, 0, H)], wh, 2.4);
    b.line([I(0, D + 0.01, H - 1), I(W, D + 0.01, H - 1)], wh, 2.2);
    // stor port på gavlen
    var y0 = 0.6, y1 = 1.9, z1 = 30;
    quadX(b, W + 0.01, y0 - 0.06, y1 + 0.06, 3, z1 + 3, wh);
    quadX(b, W + 0.015, y0, y1, 3, z1, b.lin([[0, '#c8343a'], [1, '#9c2228']]));
    b.line([I(W + 0.02, (y0 + y1) / 2, 3), I(W + 0.02, (y0 + y1) / 2, z1)], wh, 2.2);
    [[y0, 3, (y0 + y1) / 2, z1], [y0, z1, (y0 + y1) / 2, 3], [(y0 + y1) / 2, 3, y1, z1], [(y0 + y1) / 2, z1, y1, 3]].forEach(function (q) {
      b.line([I(W + 0.02, q[0], q[1]), I(W + 0.02, q[2], q[3])], wh, 2.2);
    });
    b.line([I(W + 0.02, y0, 16.5), I(W + 0.02, y1, 16.5)], wh, 1.6);
    // høloft
    winX(b, W, D / 2 - 0.22, H + 6, 0.44, 13, lit, wh);
    // vindue på langsiden
    winY(b, D, 0.7, 18, 0.5, 12, lit, wh);
    // tag
    var roofA = '#8e8478', roofB = '#6a6058';
    poly3(b, [[W + oh, D / 2, H + R + 1], [W + oh, -oh, H - 4], [W + oh, -oh, H - 9], [W + oh, D / 2, H + R - 5]], '#5a5048');
    var a0 = I(0, D / 2, H + R), a1 = I(0, D + oh, H - 4);
    poly3(b, [[-oh, D + oh, H - 4], [W + oh, D + oh, H - 4], [W + oh, D / 2, H + R], [-oh, D / 2, H + R]], b.linU([[0, '#a39a8e'], [0.5, roofA], [1, roofB]], a0[0], a0[1], a1[0], a1[1]));
    for (i = 1; i < 9; i++) {
      var t = i / 9, yy = D + oh - (D / 2 + oh) * t, zz = H - 4 + (R + 4) * t;
      b.line([I(-oh, yy, zz), I(W + oh, yy, zz)], '#5e554c', 0.9, { op: 0.45 });
    }
    poly3(b, [[-oh, D + oh, H - 4], [W + oh, D + oh, H - 4], [W + oh, D + oh, H - 8], [-oh, D + oh, H - 8]], '#5a5048');
    poly3(b, [[W + oh, D + oh, H - 4], [W + oh, D / 2, H + R], [W + oh, D / 2, H + R - 4], [W + oh, D + oh, H - 8]], wh);
    poly3(b, [[W + oh, D / 2, H + R], [W + oh, -oh, H - 4], [W + oh, -oh, H - 8], [W + oh, D / 2, H + R - 4]], '#eee4d8');
    var m0 = I(-oh - 0.04, D / 2, H + R + 1), m1 = I(W + oh + 0.04, D / 2, H + R + 1);
    b.line([m0, m1], '#544a42', 5);
    if (snow) {
      var sw = b.lin([C.snow, C.snowS]), lower = [];
      for (i = 0; i <= 10; i++) { var xx = W + oh - (W + 2 * oh) * i / 10, wv = [0, 1, 0.3, 0.8][i % 4]; lower.push(I(xx, D + oh - 0.02 - wv * 0.07, H - 6 + wv * 4)); }
      var t0 = I(-oh, D / 2, H + R + 3), t1 = I(W + oh, D / 2, H + R + 3);
      b.path(b.P().M(t0[0], t0[1]).L(t1[0], t1[1]).L(lower[0][0], lower[0][1]).smoothTail(lower).Z(), sw);
      poly3(b, [[W + oh, D / 2, H + R + 3], [W + oh, -oh, H - 2], [W + oh, -oh, H - 5], [W + oh, D / 2, H + R]], '#eef4fb');
      snowBank(b, 0, D, W, D); snowBank(b, W, D, W, 0);
    }
    if (lt) {
      var e = [];
      for (i = 0; i <= 6; i++) { var q = I(-oh + (W + 2 * oh) * i / 6, D + oh, H - 8); q[1] += (i % 2) * 4; e.push(q); }
      lights(b, e, null, 12);
      var g2 = [];
      for (i = 0; i <= 4; i++) { var q2 = I(W + oh, D + oh - (D / 2 + oh) * i / 4, H - 8 + (R + 4) * i / 4); q2[1] += (i % 2) * 3; g2.push(q2); }
      lights(b, g2, null, 7);
      var g3 = [];
      for (i = 0; i <= 4; i++) { var q3 = I(W + oh, D / 2 - (D / 2 + oh) * i / 4, H + R - 4 - (R + 4) * i / 4); q3[1] += (i % 2) * 3; g3.push(q3); }
      lights(b, g3, null, 7);
    }
    return b.done();
  }

  /* ---------- marken ---------- */
  // farveforløb på tværs af en række mellem gy=a og gy=b (vinkelret på rækken)
  function band(b, a, c, stops) {
    var p0 = I(0, a), d = 28.62 * (c - a);
    return b.linU(stops, p0[0], p0[1], p0[0] - 0.4472 * d, p0[1] + 0.8944 * d);
  }
  function sPlot(p) {
    var w = p.w || 2, d = p.d || 2, soil = p.soil === undefined ? 1 : Math.max(0, Math.min(1, p.soil));
    var b = new B('plot' + stab({ w: w, d: d, s: Math.round(soil * 20) / 20, snow: p.snow }));
    var tired = soil < 0.4, i, j;
    var rich = mix('#8a5432', '#6e3e22', Math.max(0, (soil - 0.4) / 0.6));
    var top = tired ? mix(C.tired, '#9a8a78', soil / 0.4 * 0.5) : rich;
    var T = 8;
    // skygge på græsset
    b.push({ op: 0.28 });
    b.poly([I(0, d, -2), I(w, d, -2), I(w + 0.25, d + 0.15, -T), I(0.2, d + 0.3, -T), I(-0.15, d * 0.5, -2)], '#20380c');
    b.pop();
    // sider
    b.poly([I(0, d, 0), I(w, d, 0), I(w, d, -T), I(0, d, -T)], b.lin([shade(tired ? C.tiredD : C.soilD, 0.05), shade(tired ? C.tiredD : C.soilDD, -0.1)]));
    b.poly([I(w, 0, 0), I(w, d, 0), I(w, d, -T), I(w, 0, -T)], b.lin([shade(tired ? C.tiredD : C.soilDD, 0.05), shade(tired ? C.tiredD : C.soilDD, -0.25)]));
    // top
    var t0 = I(0, 0), t1 = I(w, d);
    b.poly([I(0, 0), I(w, 0), I(w, d), I(0, d)], b.linU([[0, shade(top, 0.12)], [1, shade(top, -0.08)]], t0[0], t0[1], t1[0], t1[1]));
    var r = rng('plot' + w + 'x' + d);
    // rækker (furer langs x): mørk fure og lys vold med bløde kanter, plus jordklumper
    var rows = d * 2;
    for (j = 0; j < rows; j++) {
      var yc = (j + 0.5) / 2;
      b.poly([I(0.04, yc + 0.08), I(w - 0.04, yc + 0.08), I(w - 0.04, yc + 0.26), I(0.04, yc + 0.26)],
        band(b, yc + 0.08, yc + 0.26, [[0, shade(top, -0.3), 0], [0.55, shade(top, -0.38), 0.8], [1, shade(top, -0.3), 0]]));
      b.poly([I(0.04, yc - 0.22), I(w - 0.04, yc - 0.22), I(w - 0.04, yc + 0.08), I(0.04, yc + 0.08)],
        band(b, yc - 0.22, yc + 0.08, [[0, shade(top, 0.2), 0], [0.6, shade(top, 0.2), 0.6], [1, shade(top, 0.1), 0]]));
    }
    for (i = 0; i < w * d * 26; i++) {
      var cy2 = Math.floor(r() * rows) / 2 + 0.05 + r() * 0.15, q2 = I(0.06 + r() * (w - 0.12), cy2), cs2 = 0.8 + r() * 1.6;
      b.ell(q2[0], q2[1] + 0.4, cs2 * 1.1, cs2 * 0.6, shade(top, -0.35), { op: 0.5 });
      b.ell(q2[0], q2[1], cs2, cs2 * 0.6, shade(top, 0.12 + r() * 0.12), { op: 0.85 });
    }
    if (tired) {
      for (i = 0; i < w * d * 3; i++) {
        var x = 0.15 + r() * (w - 0.3), y = 0.15 + r() * (d - 0.3), a = I(x, y), pts = [a];
        for (j = 0; j < 3; j++) { a = [a[0] + (r() - 0.5) * 12, a[1] + (r() - 0.5) * 6]; pts.push(a); }
        b.line(pts, '#5e5a54', 0.9, { op: 0.7 });
      }
    }
    // kant
    b.line([I(0, d), I(w, d), I(w, 0)], shade(tired ? C.tired : top, 0.25), 1.2, { op: 0.7 });
    if (p.snow) {
      var s0 = I(0, 0), s1 = I(w, d);
      b.poly([I(-0.02, -0.02, 1.5), I(w + 0.02, -0.02, 1.5), I(w + 0.02, d + 0.02, 1.5), I(-0.02, d + 0.02, 1.5)], b.linU([[0, '#ffffff'], [1, '#e2ebf5']], s0[0], s0[1], s1[0], s1[1]));
      for (j = 0; j < d * 2; j++) {
        var yy = (j + 0.5) / 2, sl = [];
        for (i = 0; i <= Math.round(w * 4); i++) sl.push(I(0.1 + (w - 0.2) * i / Math.round(w * 4), yy + 0.15, 1.5));
        b.curve(sl, '#c9d8ea', 2.4, { op: 0.7 });
      }
      b.path(b.P().M(I(0, d, 1.5)[0], I(0, d, 1.5)[1]).L(I(w, d, 1.5)[0], I(w, d, 1.5)[1]).L(I(w, 0, 1.5)[0], I(w, 0, 1.5)[1]), 'none', { s: '#ffffff', w: 3 });
    }
    return b.done();
  }

  /* ---------- afgrøder pr. celle (0.5 x 0.5 flise) ---------- */
  function leafShape(b, x, y, len, wid, ang, fill, o) {
    var c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
    function T(u, v) { return [x + u * c - v * s, y + u * s + v * c]; }
    var p0 = T(0, 0), p1 = T(len * 0.4, -wid), p2 = T(len, 0), p3 = T(len * 0.4, wid);
    var pa = b.P().M(p0[0], p0[1]).Q(p1[0], p1[1], p2[0], p2[1]).Q(p3[0], p3[1], p0[0], p0[1]).Z();
    b.path(pa, fill, o);
  }
  function trefoil(b, x, y, s, col, r, flower) {
    var g = b.rad([[0, shade(col, 0.25)], [1, shade(col, -0.15)]], 0.4, 0.35, 0.7);
    [-90, 30, 150].forEach(function (a) {
      var q = (a + (r() - 0.5) * 20) * D2R;
      b.ell(x + Math.cos(q) * s * 0.55, y + Math.sin(q) * s * 0.4, s * 0.55, s * 0.45, g, { rot: a + 90 });
    });
    b.path(b.P().M(x - s * 0.3, y - s * 0.12).Q(x, y + s * 0.15, x + s * 0.3, y - s * 0.12), 'none', { s: shade(col, 0.5), w: 0.6, op: 0.7 });
  }
  function cloverHead(b, x, y, s, col) {
    b.circle(x, y, s, b.rad([[0, shade(col, 0.5)], [0.7, col], [1, shade(col, -0.2)]], 0.4, 0.35, 0.7));
    for (var i = 0; i < 6; i++) { var a = i * 60 * D2R; b.circle(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.5 - s * 0.1, s * 0.22, shade(col, 0.55), { op: 0.8 }); }
  }
  function wheatEar(b, x, y, h, col, ang) {
    var c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
    function T(u, v) { return [x + v * c - u * s, y - u * c - v * s]; }
    for (var i = 0; i < 4; i++) {
      var u = h * 0.15 + i * h * 0.2;
      var l = T(u, -1.4), rr = T(u + h * 0.05, 1.4);
      b.ell(l[0], l[1], 1.2, 2.3, col, { rot: ang - 22 });
      b.ell(rr[0], rr[1], 1.2, 2.3, shade(col, -0.12), { rot: ang + 22 });
      var aw = T(u + h * 0.6, -3.5); b.line([l, aw], shade(col, 0.15), 0.45, { op: 0.8 });
    }
    var tip = T(h, 0); b.ell(tip[0], tip[1], 1.1, 2.2, col, { rot: ang });
  }
  function sCrop(p) {
    var crop = p.crop || 'spire', st = Math.max(0, Math.min(3, p.stage | 0)), sick = !!p.sick;
    var b = new B('crop' + stab(p)), r = rng('c' + crop + (p.seed || 0)), i;
    var green = sick ? '#a8a65a' : '#5cb646', greenD = sick ? '#80783e' : '#3d8a30';
    if (st === 0) {
      b.ell(0, 0.5, 10, 4.5, '#5a3420', { op: 0.85 });
      b.ell(-0.5, -0.3, 8, 3.4, '#7e4c2c');
      for (i = 0; i < 3; i++) b.ell(-4 + i * 4 + (r() - 0.5) * 1.5, -0.6 + (r() - 0.5), 1.3, 0.9, crop === 'kartoffel' ? '#d9b46a' : '#f0d79a');
      return b.done();
    }
    b.shadow(1, 0.5, st === 3 ? 13 : 9, st === 3 ? 5 : 3.5, 0.25);
    if (st === 1 || crop === 'spire') {
      var k = crop === 'spire' ? [0.7, 0.8, 1.1, 1.4][st] : 1;
      b.ell(0, 0.4, 5 * k, 2 * k, '#5a3420', { op: 0.6 });
      var h = 7 * k;
      b.line([[0, 0], [0, -h]], greenD, 1.3 * k);
      if (crop === 'korn') {
        for (i = -1; i <= 1; i++) b.path(b.P().M(i * 1.5, 0).Q(i * 2, -h * 0.6, i * 4 + (r() - 0.5), -h * 1.25), 'none', { s: green, w: 1.4 });
      } else if (crop === 'kloever') {
        trefoil(b, 0, -h, 4.2 * k, green, r);
      } else {
        leafShape(b, 0, -h, 6.5 * k, 2.8 * k, -150, b.lin([shade(green, 0.2), greenD]));
        leafShape(b, 0, -h, 6.5 * k, 2.8 * k, -30, b.lin([shade(green, 0.3), green]));
      }
      if (sick) b.circle(2, -h, 1.4, '#7a5a2a', { op: 0.7 });
      return b.done();
    }
    var big = st === 3;
    if (crop === 'korn') {
      var n = big ? 9 : 7, stalk = sick ? '#9a947c' : (big ? '#d9b44a' : '#6cb046'), ear = sick ? '#cfc8b4' : (big ? '#f2c24a' : '#a8cc5a');
      var H = sick ? 20 : (big ? 34 : 22);
      for (i = 0; i < n; i++) {
        var x = -10 + (i / (n - 1)) * 20 + (r() - 0.5) * 3, y = (r() - 0.5) * 5, hh = H * (0.8 + r() * 0.3), ang = (r() - 0.5) * 18 + (sick ? (r() - 0.5) * 30 : 0);
        var tx = x + Math.sin(ang * D2R) * hh, ty = y - Math.cos(ang * D2R) * hh;
        b.line([[x, y], [(x + tx) / 2, (y + ty) / 2 + 1], [tx, ty]], shade(stalk, -0.15), 1.1);
        leafShape(b, x + (tx - x) * 0.3, y + (ty - y) * 0.3, 6, 1.4, -90 + ang + (i % 2 ? 40 : -40), shade(stalk, -0.05), { op: 0.9 });
        if (big || sick || hh > 12) wheatEar(b, tx, ty + 7, 9, ear, ang);
      }
      return b.done();
    }
    if (crop === 'kloever') {
      var s = big ? 6.2 : 5, cnt = big ? 7 : 5;
      var spots = [[-7, -3], [6, -3], [0, -6], [-3, 1], [4, 1.5], [-9, 1], [9, 0.5]];
      for (i = 0; i < cnt; i++) {
        var q = spots[i], hh2 = big ? 7 + r() * 4 : 4 + r() * 3;
        b.line([[q[0], q[1] + 2], [q[0], q[1] - hh2 + 2]], greenD, 0.9);
        trefoil(b, q[0], q[1] - hh2, s * (0.85 + r() * 0.3), green, r);
      }
      if (big && !sick) {
        var fl = [[-4, -15], [5, -14], [0, -18]];
        for (i = 0; i < 3; i++) { b.line([[fl[i][0], fl[i][1] + 10], [fl[i][0], fl[i][1]]], greenD, 0.9); cloverHead(b, fl[i][0], fl[i][1], 3.6, i === 1 ? '#ffffff' : '#f39ab9'); }
      }
      if (sick) for (i = 0; i < 4; i++) b.circle(-8 + r() * 16, -12 + r() * 10, 1.4, '#7a5a2a', { op: 0.6 });
      return b.done();
    }
    if (crop === 'kartoffel') {
      var R = big ? 11 : 8, cy = big ? -11 : -8;
      var gk = b.rad([[0, shade(green, 0.25)], [1, shade(greenD, -0.1)]], 0.4, 0.35, 0.7);
      var pos = [[-6, 0], [6, 0], [0, -4], [-3, 3], [4, 3]];
      pos.forEach(function (q) { b.line([[q[0] * 0.3, 0], [q[0], cy + q[1]]], greenD, 1); });
      for (i = 0; i < 14; i++) {
        var a = r() * Math.PI * 2, d = Math.sqrt(r()) * R;
        leafShape(b, Math.cos(a) * d * 0.4, cy + Math.sin(a) * d * 0.3, 6 + r() * 2, 3, a / D2R, gk);
      }
      if (big && !sick) for (i = 0; i < 4; i++) {
        var fx = -7 + r() * 14, fy = cy - 6 + r() * 6;
        for (var j = 0; j < 5; j++) { var qa = j * 72 * D2R; b.circle(fx + Math.cos(qa) * 1.4, fy + Math.sin(qa) * 1.4, 1.2, i % 2 ? '#ffffff' : '#d8c4f0'); }
        b.circle(fx, fy, 0.8, '#ffd23a');
      }
      if (big && !sick) { b.ell(-8, 1.5, 3.2, 2.2, '#d9a95e'); b.ell(8, 2, 2.8, 2, '#c99a52'); }
      if (sick) for (i = 0; i < 6; i++) b.circle(-9 + r() * 18, cy - 5 + r() * 10, 1.4 + r(), '#6a4a22', { op: 0.6 });
      return b.done();
    }
    if (crop === 'kaal') {
      var kc = sick ? '#a8b070' : '#7ab89a', kd = sick ? '#7c8448' : '#4a8a72';
      var sz = big ? 1 : 0.75;
      var gL2 = b.lin([shade(kc, 0.2), kd]);
      for (i = 0; i < 7; i++) {
        var aa = -180 + i * 30 + (r() - 0.5) * 10;
        leafShape(b, 0, -2, 12 * sz, 5.5 * sz, aa, gL2, { s: shade(kd, -0.2), w: 0.5 });
      }
      if (big) {
        b.circle(0, -7, 7.5, b.rad([[0, shade(kc, 0.55)], [0.6, shade(kc, 0.25)], [1, kd]], 0.4, 0.35, 0.7), { s: shade(kd, -0.2), w: 0.6 });
        b.path(b.P().M(-5, -9).Q(0, -13, 5, -9), 'none', { s: shade(kc, -0.15), w: 0.8 });
        b.path(b.P().M(-6, -5).Q(-1, -8, 3, -3), 'none', { s: shade(kc, -0.15), w: 0.8 });
        b.circle(-2, -10, 1.5, '#ffffff', { op: 0.35 });
      } else {
        b.circle(0, -5, 4, b.rad([[0, shade(kc, 0.4)], [1, kc]]));
      }
      if (sick) for (i = 0; i < 6; i++) b.circle(-8 + r() * 16, -10 + r() * 8, 0.9 + r(), '#5a4a22', { op: 0.6 });
      return b.done();
    }
    /* v0.13: gulerødder, løg og tomater */
    if (crop === 'gulerod') {
      var gl = sick ? '#a8a65a' : '#4fae3c', gd = sick ? '#80783e' : '#2e7a28';
      for (i = 0; i < 5; i++) {
        var gx = -8 + i * 4 + (r() - 0.5) * 2, gh = (big ? 16 : 11) + r() * 4;
        if (big && !sick) { b.path(b.P().M(gx - 2.4, 0.5).L(gx + 2.4, 0.5).L(gx + 0.8, 3.5).L(gx - 0.8, 3.5).Z(), '#f08a24', { s: '#a8521a', w: 0.5 }); b.ell(gx, 0.4, 2.5, 1, '#f6a040'); }
        for (var f2 = -1; f2 <= 1; f2++) {
          var tx2 = gx + f2 * 3.5, ty2 = -gh + Math.abs(f2) * 3;
          b.line([[gx, 0], [tx2, ty2]], gd, 0.8);
          for (var q2 = 0; q2 < 4; q2++) { var tt = 0.35 + q2 * 0.18; leafShape(b, gx + (tx2 - gx) * tt, ty2 * tt, 3.2, 1.2, f2 * 50 - 90 + (q2 % 2 ? 40 : -40), gl); }
        }
      }
      return b.done();
    }
    if (crop === 'loeg') {
      var lg = sick ? '#a8a65a' : '#6ab84e', ld = sick ? '#80783e' : '#3f8a34';
      for (i = 0; i < 4; i++) {
        var lx = -7 + i * 4.7 + (r() - 0.5) * 1.5, lh = (big ? 14 : 12) + r() * 3;
        if (big) b.ell(lx, -1.5, 3.4, 3, sick ? '#b8a070' : b.rad([[0, '#f6dca0'], [0.7, '#d8a85a'], [1, '#a8782e']], 0.4, 0.3, 0.8), { s: '#8a5a1e', w: 0.5 });
        [-14, 6, 18].forEach(function (ang) { var ex2 = lx + Math.sin(ang * D2R) * lh, ey2 = (big ? -3 : 0) - Math.cos(ang * D2R) * lh; b.path(b.P().M(lx, big ? -3 : 0).Q(lx + (ex2 - lx) * 0.4, ey2 * 0.6, ex2, ey2), 'none', { s: big ? ld : lg, w: 1.6 }); });
      }
      return b.done();
    }
    if (crop === 'tomat') {
      var tg = sick ? '#a8a65a' : '#4c9a38', td = sick ? '#80783e' : '#2e6a24';
      b.line([[-6, 1], [-6, -26]], '#a8783e', 1.6); b.line([[6, 1], [6, -26]], '#a8783e', 1.6);
      for (i = 0; i < 2; i++) {
        var sx2 = i ? 6 : -6;
        b.path(b.P().M(sx2, 0).Q(sx2 - 3, -10, sx2 + 1, -22), 'none', { s: td, w: 1.3 });
        for (var lv = 0; lv < 5; lv++) leafShape(b, sx2 + (lv % 2 ? 1.5 : -1.5), -4 - lv * 4.2, 5.5, 2.6, lv % 2 ? -20 : -160, b.lin([shade(tg, 0.2), td]));
        if (st >= 2 && !sick) [[-2.2, -9], [2.2, -15], [-1.5, -20]].forEach(function (q, j) {
          var red = big && j !== 2; b.circle(sx2 + q[0], q[1], 2.6, red ? b.rad([[0, '#ff7a5a'], [0.7, '#e0302a'], [1, '#a8181a']], 0.35, 0.3, 0.8) : (big ? '#f0a030' : '#8ccf5a'), { s: red ? '#7a1010' : '#4a7a2a', w: 0.4 });
          b.circle(sx2 + q[0] - 0.8, q[1] - 0.9, 0.6, '#ffffff', { op: 0.5 });
        });
      }
      return b.done();
    }
    if (crop === 'blomst') {
      var stems = big ? 8 : 6, cols = ['#e23b3b', '#4a7fe0', '#ffffff', '#ffd23a', '#b48ae6', '#e23b3b', '#4a7fe0', '#ffffff'];
      for (i = 0; i < stems; i++) {
        var sx = -9 + (i / (stems - 1)) * 18 + (r() - 0.5) * 3, sy = (r() - 0.5) * 5, hh3 = (big ? 13 : 9) + r() * 7;
        var ex = sx + (r() - 0.5) * 4, ey = sy - hh3;
        b.line([[sx, sy], [ex, ey]], greenD, 0.9);
        leafShape(b, sx + (ex - sx) * 0.4, sy + (ey - sy) * 0.4, 4.5, 1.4, i % 2 ? -30 : -150, green);
        if (!big || sick) { b.ell(ex, ey, 1.4, 2, sick ? '#9a8a5a' : '#7cbf4a'); continue; }
        var c = cols[(i + Math.floor(r() * 3)) % cols.length];
        if (c === '#4a7fe0') { // kornblomst
          for (var k2 = 0; k2 < 7; k2++) { var a2 = k2 / 7 * Math.PI * 2; b.ell(ex + Math.cos(a2) * 2, ey + Math.sin(a2) * 1.7, 1.5, 1, c, { rot: a2 / D2R }); }
          b.circle(ex, ey, 1, '#2a3f8a');
        } else if (c === '#b48ae6') { // honningurt
          for (var k3 = 0; k3 < 4; k3++) b.circle(ex + (k3 % 2) * 1.2 - 0.6, ey - k3 * 1.4, 1.4, k3 % 2 ? '#c8a4f0' : '#a07ad8');
        } else {
          for (var k4 = 0; k4 < 5; k4++) { var a3 = k4 * 72 * D2R + i; b.circle(ex + Math.cos(a3) * 2, ey + Math.sin(a3) * 1.7, c === '#e23b3b' ? 2 : 1.6, c); }
          b.circle(ex, ey, c === '#e23b3b' ? 1 : 1.1, c === '#e23b3b' ? '#2a1a1a' : '#f0b020');
        }
      }
      return b.done();
    }
    if (crop === 'jordbaer') {
      /* lav plante med tredelte blade. Stadie 2: hvide blomster. Stadie 3: røde bær */
      var jl = sick ? '#a8a65a' : '#4fa63a', jd = sick ? '#80783e' : '#2f7a2a';
      var jg = b.lin([shade(jl, 0.25), jd]);
      for (i = 0; i < 6; i++) { var ja = -170 + i * 32 + (r() - 0.5) * 12; trefoil(b, Math.cos(ja * D2R) * 7, -3 + Math.sin(ja * D2R) * 3.5, 4.2 + r(), jl, r); }
      for (i = 0; i < 3; i++) leafShape(b, 0, -1, 9, 3.5, -150 + i * 60, jg, { s: shade(jd, -0.2), w: 0.4 });
      if (!big && !sick) for (i = 0; i < 3; i++) {
        var bx = -6 + i * 6, by = -10 + (i % 2) * 2;
        for (var m = 0; m < 5; m++) { var ma = m * 72 * D2R; b.circle(bx + Math.cos(ma) * 1.5, by + Math.sin(ma) * 1.3, 1.3, '#ffffff', { s: '#d8d0c0', w: 0.2 }); }
        b.circle(bx, by, 0.8, '#f0c020');
      }
      if (big && !sick) [[-8, -1], [7, -2], [-1, 1.5], [3, -7], [-5, -6]].forEach(function (q) {
        b.path(b.P().M(q[0] - 2.6, q[1] - 2.2).Q(q[0] - 2.8, q[1] + 1.6, q[0], q[1] + 3.6).Q(q[0] + 2.8, q[1] + 1.6, q[0] + 2.6, q[1] - 2.2).Q(q[0], q[1] - 3.4, q[0] - 2.6, q[1] - 2.2).Z(),
          b.rad([[0, '#ff7a6a'], [0.6, '#e2262e'], [1, '#a8141c']], 0.38, 0.3, 0.8), { s: '#7a0a10', w: 0.4 });
        b.circle(q[0] - 0.8, q[1] - 0.6, 0.35, '#ffe27a'); b.circle(q[0] + 0.9, q[1] + 0.6, 0.35, '#ffe27a'); b.circle(q[0], q[1] + 1.8, 0.35, '#ffe27a');
        b.path(b.P().M(q[0] - 2.4, q[1] - 2.4).L(q[0], q[1] - 1.2).L(q[0] + 2.4, q[1] - 2.4).L(q[0], q[1] - 3.6).Z(), '#3e9a2e');
      });
      if (sick) for (i = 0; i < 5; i++) b.circle(-8 + r() * 16, -10 + r() * 8, 1 + r(), '#5a4a22', { op: 0.6 });
      return b.done();
    }
    // ukendt: brug spire
    return sCrop({ crop: 'spire', stage: st, sick: sick, seed: p.seed });
  }

  /* ---------- ting ---------- */
  function sBeehive(p) {
    var b = new B('beehive' + stab(p));
    b.shadow(3, 1, 20, 6.5, 0.32);
    // ben
    b.rect(-11, -10, 3, 10, 1, '#6a4224'); b.rect(8, -10, 3, 10, 1, '#5a361d');
    var boxes = [[-10, '#f8e6a8', '#e6c879'], [-22, '#fff1c2', '#ead28c'], [-34, '#f8e6a8', '#e6c879']];
    boxes.forEach(function (q) {
      b.path(b.P().M(-14, q[0]).L(14, q[0]).L(14, q[0] - 11).L(-14, q[0] - 11).Z(), b.lin([q[1], q[2]], 0, 0, 1, 0), { s: '#b88a40', w: 0.9 });
      b.line([[-14, q[0] - 1], [14, q[0] - 1]], '#c9a058', 0.8, { op: 0.7 });
    });
    b.rect(-6, -13.5, 12, 2.4, 1.2, '#3a2412');
    // tag
    b.path(b.P().M(-17, -45).L(17, -45).L(14, -51).L(-14, -51).Z(), b.lin(['#b0773a', '#7a4a22']));
    b.rect(-17, -46, 34, 2.5, 1, '#6a3e1c');
    if (p.snow) b.path(b.P().M(-17, -51).Q(0, -57, 17, -51).L(17, -48).Q(8, -46, 0, -48).Q(-8, -46, -17, -48).Z(), '#ffffff');
    return b.done({ flip: !!p.flip });
  }
  function sHaybale(p) {
    var b = new B('haybale' + stab(p)), r = rng('hay');
    var W = 0.62, D = 0.34, H = 15;
    b.shadow(I(W / 2, D / 2)[0] - 2, I(W / 2, D / 2)[1] + 3, 26, 8, 0.3);
    b.push({ x: -I(W / 2, D / 2)[0], y: -I(W / 2, D / 2)[1] });
    poly3(b, [[0, 0, H], [W, 0, H], [W, D, H], [0, D, H]], b.lin(['#ffe79a', '#f2c450']));
    quadY(b, D, 0, W, 0, H, b.lin(['#f2c24a', '#d9a03a']));
    quadX(b, W, 0, D, 0, H, b.lin(['#e4ae3e', '#c48a2c']));
    for (var i = 0; i < 24; i++) {
      var x = r() * W, z = r() * H, a = I(x, D + 0.01, z);
      b.line([a, [a[0] + 2 + r() * 2, a[1] - 0.5 + r()]], r() < 0.5 ? '#fff0b0' : '#b9862a', 0.7, { op: 0.7 });
    }
    [0.2, 0.42].forEach(function (x) {
      b.line([I(x, 0, H + 0.2), I(x, D, H + 0.2), I(x, D + 0.01, 0)], '#b4442e', 1.4);
    });
    b.line([I(W + 0.005, 0, H * 0.5), I(W + 0.005, D, H * 0.5)], '#b4442e', 1.2, { op: 0.7 });
    b.pop();
    return b.done({ flip: !!p.flip });
  }
  function sCompost(p) {
    var b = new B('compost' + stab(p)), r = rng('comp');
    b.shadow(2, 2, 26, 8, 0.3);
    var W = 0.7, D = 0.5;
    b.push({ x: -I(W / 2, D / 2)[0], y: -I(W / 2, D / 2)[1] });
    // bagvæg
    quadY(b, 0, 0, W, 0, 10, '#8a5a30'); quadX(b, 0, 0, D, 0, 10, '#7a4e28');
    // bunke
    var m = I(W / 2, D / 2, 0);
    b.path(b.P().M(m[0] - 24, m[1] + 2).Q(m[0] - 12, m[1] - 20, m[0], m[1] - 21).Q(m[0] + 12, m[1] - 20, m[0] + 24, m[1] + 2).Z(), b.rad([['0', '#7a5030'], [1, '#3e2414']], 0.4, 0.2, 0.8));
    var bits = ['#e8503a', '#ffd23a', '#7cc552', '#f29a3a', '#a8d060', '#c8643a'];
    for (var i = 0; i < 16; i++) {
      var x = m[0] - 16 + r() * 32, y = m[1] - 2 - r() * 14 * (1 - Math.abs(x - m[0]) / 26);
      b.ell(x, y, 1.6 + r(), 1.1, bits[i % bits.length], { rot: r() * 180 });
    }
    // forvæg (brædder)
    quadY(b, D, 0, W, 0, 9, b.lin(['#b07a44', '#86562c']));
    quadX(b, W, 0, D, 0, 9, b.lin(['#9a6838', '#704622']));
    b.line([I(0, D + 0.01, 4.5), I(W, D + 0.01, 4.5)], '#6a4020', 0.8);
    b.line([I(W + 0.01, 0, 4.5), I(W + 0.01, D, 4.5)], '#5a361a', 0.8);
    b.pop();
    return b.done({ flip: !!p.flip });
  }
  function sSeedbag(p) {
    var b = new B('seedbag' + stab(p));
    b.shadow(1, 0, 15, 5, 0.3);
    var g = b.lin([[0, '#efd7a4'], [1, '#c8a46a']], 0, 0, 1, 0.4);
    b.path(b.P().M(-12, 0).Q(-15, -14, -10, -24).L(-7, -27).Q(0, -24, 7, -27).L(10, -24).Q(15, -14, 12, 0).Q(0, 3, -12, 0).Z(), g, { s: '#9a7440', w: 1 });
    b.path(b.P().M(-8, -26).Q(0, -33, 8, -26).Q(0, -24, -8, -26).Z(), '#d8b878', { s: '#9a7440', w: 0.9 });
    b.ell(0, -27, 9, 2.4, '#6a4a24'); for (var i = 0; i < 5; i++) b.ell(-5 + i * 2.5, -27.5, 1.2, 0.8, '#f0d070');
    b.line([[-9, -24], [9, -24]], '#b4442e', 1.6);
    // spire tegnet på sækken
    b.line([[0, -6], [0, -14]], '#4f9e3c', 1.4); leafShape(b, 0, -13, 6, 2.6, -150, '#5cb646'); leafShape(b, 0, -13, 6, 2.6, -30, '#7cc552');
    b.ell(0, -5.5, 4, 1.4, '#8a5a30');
    return b.done({ flip: !!p.flip });
  }
  function shroom(b, x, y, s, col) {
    col = col || '#e0453a';
    b.path(b.P().M(x - s * 0.35, y).Q(x - s * 0.4, y - s * 0.6, x - s * 0.25, y - s * 0.75).L(x + s * 0.25, y - s * 0.75).Q(x + s * 0.4, y - s * 0.6, x + s * 0.35, y).Z(), b.lin(['#fffaf0', '#e8dcc8'], 0, 0, 1, 0));
    b.path(b.P().M(x - s, y - s * 0.7).Q(x - s * 0.9, y - s * 1.6, x, y - s * 1.65).Q(x + s * 0.9, y - s * 1.6, x + s, y - s * 0.7).Q(x, y - s * 0.5, x - s, y - s * 0.7).Z(),
      b.rad([[0, shade(col, 0.3)], [1, shade(col, -0.2)]], 0.4, 0.3, 0.8));
    b.circle(x - s * 0.4, y - s * 1.1, s * 0.16, '#fff'); b.circle(x + s * 0.3, y - s * 1.3, s * 0.13, '#fff'); b.circle(x + s * 0.55, y - s * 0.9, s * 0.1, '#fff');
  }
  function sMushroom(p) {
    var b = new B('mushroom' + stab(p));
    b.shadow(0, 0, 10, 3.5, 0.3);
    shroom(b, 0, 0, 9, p.col);
    shroom(b, 8, 1, 5, p.col);
    return b.done({ flip: !!p.flip });
  }
  function sLog(p) {
    var b = new B('log' + stab(p)), r = rng('log');
    b.shadow(0, 2, 42, 10, 0.3);
    var g = b.lin([[0, '#a06c3c'], [0.5, '#7a4a26'], [1, '#55321a']]);
    b.push({ rot: -18 });
    b.rect(-36, -18, 64, 18, 9, g);
    for (var i = 0; i < 6; i++) b.line([[-30 + i * 10, -14 + r() * 3], [-24 + i * 10, -12 + r() * 3]], '#4a2a14', 0.9, { op: 0.6 });
    b.ell(28, -9, 6, 9, '#d9b07a', { s: '#8a5a30', w: 1.2 });
    b.ell(28, -9, 3.5, 5.5, 'none', { s: '#b08050', w: 0.8 }); b.ell(28, -9, 1.2, 2, '#b08050');
    // mos
    b.blob([[-30, -18], [-20, -21], [-8, -19], [2, -21], [10, -18], [4, -15], [-12, -16], [-26, -15]], b.lin(['#9ad85a', '#5aa83c']), {}, 0.8);
    b.pop();
    shroom(b, -14, -16, 5); shroom(b, -6, -19, 4, '#f08a3a'); shroom(b, 4, -22, 3.5);
    return b.done({ flip: !!p.flip });
  }
  function sInsectHotel(p) {
    var b = new B('insect_hotel' + stab(p)), r = rng('ih');
    b.shadow(2, 0, 16, 5, 0.3);
    b.rect(-2.5, -26, 5, 26, 1.5, b.lin(['#8a5a30', '#5a361a'], 0, 0, 1, 0));
    b.rect(-15, -66, 30, 40, 2, b.lin(['#c8945a', '#a06c3c'], 0, 0, 1, 0), { s: '#6a4020', w: 1.4 });
    b.rect(-12, -63, 24, 34, 1, '#7a4a24');
    for (var j = 0; j < 5; j++) for (var i = 0; i < 4; i++) {
      var x = -9 + i * 6, y = -59 + j * 6.6;
      b.circle(x, y, 2.6, (i + j) % 3 === 0 ? '#e8c890' : '#d6a868'); b.circle(x, y, 1.2, '#3a2010');
    }
    b.line([[-12, -46], [12, -46]], '#6a4020', 1.2);
    b.path(b.P().M(-19, -64).L(0, -78).L(19, -64).L(15, -62).L(0, -73).L(-15, -62).Z(), b.lin(['#e04a3a', '#a62a24']));
    if (p.snow) b.path(b.P().M(-19, -64).L(0, -79).L(19, -64).Q(10, -66, 0, -71).Q(-10, -66, -19, -64).Z(), '#fff');
    return b.done({ flip: !!p.flip });
  }
  function crate(b, x, y, col) {
    b.rect(x - 9, y - 7, 18, 7, 1, b.lin(['#c8945a', '#946234']));
    b.line([[x - 9, y - 3.5], [x + 9, y - 3.5]], '#7a4a24', 0.7);
    for (var i = 0; i < 4; i++) b.circle(x - 6 + i * 4, y - 8, 2.4, b.rad([[0, shade(col, 0.4)], [1, col]], 0.4, 0.35, 0.7));
  }
  function sStall(p) {
    var b = new B('stall' + stab(p));
    b.shadow(0, 2, 42, 11, 0.3);
    // stolper
    b.rect(-34, -52, 3.5, 52, 1, '#7a4a24'); b.rect(30.5, -52, 3.5, 52, 1, '#6a3e1c');
    // disk
    b.rect(-36, -24, 72, 22, 2, b.lin(['#c8945a', '#8a5a30']), { s: '#6a4020', w: 1 });
    for (var i = 1; i < 4; i++) b.line([[-36, -24 + i * 5.5], [36, -24 + i * 5.5]], '#7a4a24', 0.6, { op: 0.6 });
    crate(b, -22, -24, '#e23b3b'); crate(b, 0, -24, '#7ab89a'); crate(b, 22, -24, '#d9a95e');
    // markise
    for (i = 0; i < 8; i++) {
      var x0 = -40 + i * 10;
      b.path(b.P().M(x0, -66).L(x0 + 10, -66).L(x0 + 10, -54).Q(x0 + 5, -49, x0, -54).Z(), i % 2 ? '#fff6ea' : '#d8383c', { s: '#9e2228', w: 0.6, so: 0.5 });
    }
    b.path(b.P().M(-42, -66).L(42, -66).L(36, -74).L(-36, -74).Z(), b.lin(['#e04a4a', '#b02a30']));
    // skilt med kløver
    b.rect(-12, -86, 24, 13, 3, '#fdf4e1', { s: '#8a5a32', w: 1.2 });
    var cl = b.lin(['#7cd04a', '#3e9a2e']);
    [[-2.6, -82], [2.6, -82], [-2.6, -77], [2.6, -77]].forEach(function (q) { b.circle(q[0], q[1], 2.8, cl); });
    if (p.snow) b.path(b.P().M(-42, -66).L(-36, -75).L(36, -75).L(42, -66).Q(20, -64, 0, -67).Q(-20, -64, -42, -66).Z(), '#fff');
    return b.done({ flip: !!p.flip });
  }
  function sSnowman(p) {
    var b = new B('snowman' + stab(p));
    b.shadow(2, 1, 20, 6, 0.3, '#3a5a8a');
    var g = b.rad([[0, '#ffffff'], [0.7, '#f2f7fc'], [1, '#c6d6ea']], 0.38, 0.32, 0.75);
    b.circle(0, -14, 15, g); b.circle(0, -38, 11, g); b.circle(0, -56, 8.5, g);
    b.path(b.P().M(-10, -46).Q(0, -42, 10, -46).L(11, -42).Q(0, -38, -11, -42).Z(), '#d8383c');
    b.path(b.P().M(6, -44).L(10, -32).L(6, -32).L(3, -43).Z(), '#b02a30');
    b.circle(-3, -58, 1.3, '#2a1a12'); b.circle(3, -58, 1.3, '#2a1a12');
    b.path(b.P().M(0, -55).L(9, -54).L(0, -53).Z(), '#f08a2a');
    [-40, -34, -28].forEach(function (y, i) { b.circle(0, y + (i === 2 ? 8 : 0) + i * 0, 1.2, '#3a2a1a'); });
    b.line([[-9, -40], [-20, -48], [-23, -53]], '#6a4020', 1.4); b.line([[-20, -48], [-24, -46]], '#6a4020', 1.1);
    b.line([[9, -40], [20, -46], [24, -50]], '#6a4020', 1.4);
    // hue
    b.rect(-7, -74, 14, 12, 1.5, '#2e3e66'); b.rect(-10, -64, 20, 3, 1.5, '#243256'); b.rect(-7, -67, 14, 2.5, 0, '#d8383c');
    return b.done({ flip: !!p.flip });
  }
  /* bærbusk: kind ribs, solbaer, stikkelsbaer, hindbaer. stage 0 lille, 1 halvstor, 2 blomster, 3 bær */
  var BAER = { ribs: ['#e0262e', '#9a1018'], solbaer: ['#3a2048', '#160a20'], stikkelsbaer: ['#b8d870', '#6f9a32'], hindbaer: ['#e8405a', '#a01830'] };
  function berry(b, x, y, kind, s) {
    var c = BAER[kind] || BAER.ribs, g = b.rad([[0, shade(c[0], 0.45)], [0.55, c[0]], [1, c[1]]], 0.35, 0.3, 0.75);
    if (kind === 'hindbaer') {
      b.ell(x, y, s * 1.15, s * 1.4, g, { s: shade(c[1], -0.3), w: 0.3 });
      for (var i = 0; i < 6; i++) b.circle(x + ((i % 3) - 1) * s * 0.6, y + (Math.floor(i / 3) - 0.5) * s * 0.9, s * 0.42, shade(c[0], 0.15), { op: 0.8 });
    } else if (kind === 'stikkelsbaer') {
      b.ell(x, y, s * 1.3, s * 1.5, g, { s: shade(c[1], -0.2), w: 0.4 });
      b.line([[x, y - s * 1.3], [x, y + s * 1.3]], shade(c[1], -0.1), 0.35, { op: 0.6 });
      b.circle(x - s * 0.4, y - s * 0.5, s * 0.35, '#fff', { op: 0.7 });
    } else {
      b.circle(x, y, s, g); b.circle(x - s * 0.35, y - s * 0.35, s * 0.3, '#fff', { op: 0.75 });
    }
  }
  function sBerrybush(p) {
    var kind = p.kind || 'ribs', st = Math.max(0, Math.min(3, p.stage | 0)), snow = !!p.snow;
    var b = new B('berrybush' + stab(p)), r = rng('bb' + kind + (p.seed || 0)), i;
    var k = st === 0 ? 0.55 : st === 1 ? 0.8 : 1;
    var cols = kind === 'stikkelsbaer' ? ['#3a7a34', '#5a9e44', '#9ccf6a'] : kind === 'solbaer' ? ['#2c6a30', '#478c3c', '#7cbc58'] : ['#2f7a2c', '#4fa33f', '#86cc5a'];
    if (snow) cols = cols.map(function (c) { return mix(c, '#3d6a5a', 0.35); });
    b.shadow(2, 1, 20 * k, 6 * k, 0.3, snow ? '#3a5a8a' : undefined);
    var tops;
    if (kind === 'hindbaer') {
      /* hindbær: lange skud med blade */
      for (i = 0; i < 6; i++) { var x = (-12 + i * 5) * k, h = (26 + r() * 10) * k; b.path(b.P().M(x, 0).Q(x + (r() - 0.5) * 6, -h * 0.6, x + (r() - 0.5) * 10, -h), 'none', { s: '#7a5a3a', w: 1.6 * k }); }
      tops = canopy(b, 0, -22 * k, 17 * k, cols, r, { sx: 1.1, sy: 1.25 });
    } else tops = canopy(b, 0, -15 * k, 17 * k, cols, r, { sx: 1.2, sy: 0.95 });
    if (snow) { tops.slice(0, 4).forEach(function (t) { snowCap(b, t[0], t[1], t[2]); }); return b.done(); }
    if (st === 2) blossoms(b, 0, (kind === 'hindbaer' ? -22 : -15) * k, 15 * k, r, 10, ['#ffffff', '#f6e8f0', '#e8f4d8']);
    if (st === 3) {
      var cy = (kind === 'hindbaer' ? -20 : -13) * k;
      if (kind === 'ribs' || kind === 'solbaer') {
        /* klaser, der hænger ned */
        for (i = 0; i < 7; i++) {
          var x0 = -14 + r() * 28, y0 = cy - 8 + r() * 10;
          b.line([[x0, y0 - 3], [x0 + 1, y0 + 6]], '#5a7a2a', 0.5);
          for (var j = 0; j < 4; j++) berry(b, x0 + (j % 2 ? 0.8 : -0.6), y0 + j * 2.1, kind, kind === 'ribs' ? 1.25 : 1.45);
        }
      } else for (i = 0; i < 11; i++) { var a = r() * Math.PI * 2, d = Math.sqrt(r()) * 13; berry(b, Math.cos(a) * d * 1.1, cy + Math.sin(a) * d * 0.8, kind, kind === 'hindbaer' ? 1.6 : 1.7); }
    }
    return b.done();
  }
  function sCoop(p) {
    /* lille hønsehus på pæle med rampe */
    var b = new B('coop' + stab(p)), snow = !!p.snow;
    b.shadow(2, 1, 30, 9, 0.3);
    [[-18, 0], [16, 2], [-12, 6], [20, 8]].forEach(function (q) { b.rect(q[0] - 1.5, q[1] - 12, 3, 12, 1, '#6a4224'); });
    b.path(b.P().M(-24, -12).L(4, 2).L(4, -22).L(-24, -36).Z(), b.lin(['#e05a46', '#b8402f'], 0, 0, 1, 0), { s: '#6a2418', w: 1 });
    b.path(b.P().M(4, 2).L(26, -9).L(26, -33).L(4, -22).Z(), b.lin(['#c8483a', '#9a3226'], 0, 0, 1, 0), { s: '#6a2418', w: 1 });
    for (var i = 1; i < 4; i++) b.line([[-24, -12 - i * 6], [4, 2 - i * 6]], '#8a2a1e', 0.6, { op: 0.5 });
    b.path(b.P().M(-10, -11).L(-2, -7).L(-2, -19).L(-10, -23).Z(), '#3a2414');
    b.path(b.P().M(-28, -35).L(4, -19).L(30, -32).L(-2, -48).Z(), snow ? '#ffffff' : b.lin(['#8a6a4a', '#5a4230']), { s: '#3a2414', w: 1.2 });
    b.path(b.P().M(-6, -7).L(-16, 6).L(-12, 8).L(-2, -5).Z(), '#c8945a', { s: '#7a4a24', w: 0.8 });
    b.circle(15, -20, 3.4, '#fff3c4', { s: '#6a2418', w: 0.8 });
    return b.done();
  }
  function sFence(p) {
    /* v0.29 (Kaspers ønske 12/12): et luftigt hegn med store stolper og to tværgående bjælker, ikke et lavt stakit.
       len fliser, dir 'x' eller 'y'. Anker i startpunktet. Stolperne står cirka 1,2 flise fra hinanden */
    var len = p.len || 2, dir = p.dir || 'x', b = new B('fence' + stab(p)), n = Math.max(1, Math.round(len / 1.2)), i;
    function at(t, z) { return dir === 'x' ? I(t, 0, z) : I(0, t, z); }
    for (i = 0; i <= n; i++) { var a = at(i / n * len, 0); b.ell(a[0], a[1] + 0.8, 5, 1.8, '#20380c', { op: 0.25 }); }
    /* bjælkerne: brede, lidt runde, med lys overkant */
    [8, 17].forEach(function (z) {
      var a = at(0, z), c = at(len, z);
      b.line([a, c], '#6a4224', 4.2); b.line([[a[0], a[1] - 1.2], [c[0], c[1] - 1.2]], '#b88350', 1.6);
      if (p.snow) b.line([[a[0], a[1] - 2.4], [c[0], c[1] - 2.4]], '#ffffff', 1.4);
    });
    for (i = 0; i <= n; i++) {
      var t = i / n * len, q0 = at(t, 0), q1 = at(t, 22);
      b.line([q0, q1], '#5a3418', 6.4, { lc: 'butt' }); b.line([[q0[0] - 1.4, q0[1]], [q1[0] - 1.4, q1[1]]], '#a8743e', 2.4, { lc: 'butt' });
      b.ell(q1[0], q1[1], 3.2, 1.5, '#d8a868', { s: '#5a3418', w: 0.6 });
      if (p.snow) b.ell(q1[0], q1[1] - 1.4, 3.6, 1.8, '#fff');
    }
    return b.done();
  }
  /* v0.29b (Kaspers ønske 12/12): hegn med en stolpe i hvert hjørne og hver halvanden flise,
     og to brede rafter mellem stolperne (i stedet for stakittet). Anker i startpunktet. len fliser, dir 'x' eller 'y' */
  function sRaft(p) {
    var len = p.len || 2, dir = p.dir || 'x', b = new B('raft' + stab(p)), n = Math.max(1, Math.round(len / 1.5)), i, T = 0.07;
    function P3(t, o, z) { return dir === 'x' ? [t, o, z] : [o, t, z]; }
    function pts(arr) { return arr.map(function (q) { var r = P3(q[0], q[1], q[2]); return I(r[0], r[1], r[2]); }); }
    /* skygge på jorden */
    b.poly(pts([[0, 0.05, 0], [len, 0.05, 0], [len, 0.3, 0], [0, 0.3, 0]]), '#20380c', { op: 0.16 });
    /* to brede rafter */
    [[6, 11], [14, 19]].forEach(function (zz) {
      var lys = dir === 'x' ? '#c8935a' : '#b07a44', mork = dir === 'x' ? '#9a6838' : '#8a5a30';
      b.poly(pts([[0, T * 0.4, zz[0]], [len, T * 0.4, zz[0]], [len, T * 0.4, zz[1]], [0, T * 0.4, zz[1]]]), b.linU([[0, lys], [1, mork]], 0, -zz[1], 0, -zz[0]), { s: '#5a3a1e', w: 0.5 });
      b.poly(pts([[0, T * 0.4, zz[1]], [len, T * 0.4, zz[1]], [len, -T * 0.4, zz[1]], [0, -T * 0.4, zz[1]]]), '#e0b07a');
      /* årer i træet */
      var a0 = pts([[0.1, T * 0.4, (zz[0] + zz[1]) / 2]])[0], a1 = pts([[len - 0.1, T * 0.4, (zz[0] + zz[1]) / 2 + 0.6]])[0];
      b.line([a0, a1], '#7a4a24', 0.5, { op: 0.45 });
      if (p.snow) b.poly(pts([[0, T * 0.4, zz[1] + 1.2], [len, T * 0.4, zz[1] + 1.2], [len, -T * 0.4, zz[1] + 1.2], [len, -T * 0.4, zz[1]], [0, -T * 0.4, zz[1]]]), '#fff', { op: 0.95 });
    });
    /* stolper: firkantede, lidt højere end rafterne, med en skrå top */
    for (i = 0; i <= n; i++) {
      var t = i / n * len, H = 22;
      var f1 = pts([[t - T, T, 0], [t + T, T, 0], [t + T, T, H], [t - T, T, H]]), f2 = pts([[t + T, T, 0], [t + T, -T, 0], [t + T, -T, H], [t + T, T, H]]);
      b.ell(f1[0][0] + 2, f1[0][1] + 0.6, 4, 1.4, '#20380c', { op: 0.25 });
      b.poly(dir === 'x' ? f1 : f2, '#8a5a30', { s: '#4a2e16', w: 0.5 });
      b.poly(dir === 'x' ? f2 : f1, '#6a4224', { s: '#4a2e16', w: 0.5 });
      b.poly(pts([[t - T, T, H], [t + T, T, H], [t + T, -T, H + 1.4], [t - T, -T, H + 1.4]]), p.snow ? '#fff' : '#c8945a', { s: '#4a2e16', w: 0.4 });
    }
    return b.done();
  }
  function sVine(p) {
    var b = new B('vine' + stab(p)), r = rng('vine' + (p.seed || 0)), i;
    b.shadow(0, 1, 14, 4, 0.25);
    b.line([[0, 0], [0, -34]], '#7a5a3a', 2.2); b.line([[-12, -26], [12, -26]], '#8a6a48', 1);
    b.path(b.P().M(0, 0).Q(-3, -10, 1, -18).Q(4, -24, 0, -30), 'none', { s: '#6a4224', w: 1.6 });
    var gl = b.rad([[0, '#8cd25e'], [1, '#3e8a30']], 0.4, 0.35, 0.7);
    for (i = 0; i < 9; i++) {
      var x = -10 + r() * 20, y = -36 + r() * 18;
      b.path(b.P().M(x, y + 4).Q(x - 5, y + 1, x - 4, y - 3).Q(x - 2, y - 2, x, y - 5).Q(x + 2, y - 2, x + 4, y - 3).Q(x + 5, y + 1, x, y + 4).Z(), gl);
    }
    if (p.grapes !== false) {
      var gc = p.white ? '#c6d65a' : '#7a3a8a';
      [[-6, -20], [6, -18]].forEach(function (q) {
        for (var j = 0; j < 4; j++) for (var k = 0; k <= 3 - j; k++) {
          var x = q[0] - (3 - j) * 1.3 + k * 2.6, y = q[1] + j * 2.4;
          b.circle(x, y, 1.6, b.rad([[0, shade(gc, 0.4)], [1, gc]], 0.35, 0.3, 0.7));
        }
      });
    }
    return b.done({ flip: !!p.flip });
  }
  function sBirdhouse(p) {
    var b = new B('birdhouse' + stab(p));
    b.shadow(1, 0, 9, 3, 0.3);
    b.rect(-2, -30, 4, 30, 1, '#7a4a24');
    b.rect(-8, -46, 16, 18, 1.5, b.lin(['#c8945a', '#9a6838'], 0, 0, 1, 0));
    b.circle(0, -39, 3, '#3a2010'); b.rect(-1, -33.5, 2, 3, 0.5, '#6a4020');
    b.path(b.P().M(-11, -45).L(0, -54).L(11, -45).L(9, -44).L(0, -51).L(-9, -44).Z(), '#c8423a');
    return b.done({ flip: !!p.flip });
  }
  function sPond(p) {
    var w = p.w || 3, d = p.d || 2, b = new B('pond' + stab(p)), r = rng('pond');
    var pts = [], i;
    b.pt(0, 0);
    for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2, rr = 0.85 + r() * 0.2; pts.push(I(w / 2 + Math.cos(a) * w / 2 * rr, d / 2 + Math.sin(a) * d / 2 * rr)); }
    b.blob(pts.map(function (q) { return [q[0] * 1.06, q[1] * 1.06 + 1]; }), p.snow ? '#e8eef6' : '#d8c48a');
    b.blob(pts, p.snow ? b.lin(['#d6ecfa', '#a8cde8']) : b.lin(['#7cc8ea', '#3a8ec4']));
    if (!p.snow) for (i = 0; i < 4; i++) { var q = I(w * (0.25 + r() * 0.5), d * (0.25 + r() * 0.5)); b.ell(q[0], q[1], 8 + r() * 6, 1.2, '#ffffff', { op: 0.45 }); }
    return b.done();
  }

  /* ---------- dyr ---------- */

  /* nissehue til dyrene i december (v0.11): rød top med hvid kant og kvast. (x, y) er midten af kanten */
  function nisseHue(b, x, y, s, lean) {
    var l = lean || -1;
    b.path(b.P().M(x - 9 * s, y).Q(x - 6 * s, y - 13 * s, x + l * 4 * s, y - 20 * s).Q(x + l * 12 * s, y - 22 * s, x + l * 15 * s, y - 14 * s).Q(x + 4 * s, y - 10 * s, x + 9 * s, y).Z(), b.lin(['#e8383a', '#b81e24']), { s: '#7a1416', w: 0.8 });
    b.rect(x - 10 * s, y - 2.5 * s, 20 * s, 5 * s, 2.5 * s, '#fbf7ef', { s: '#c8c0b4', w: 0.6 });
    b.circle(x + l * 15 * s, y - 14 * s, 3.2 * s, '#fbf7ef', { s: '#c8c0b4', w: 0.6 });
  }
  function sCow(p) {
    var b = new B('cow' + stab(p)), r = rng('cow' + (p.seed || 0)), col = p.col || 'sort';
    var spot = col === 'brun' ? '#8a4a22' : '#2a2422', base = col === 'jersey' ? '#c99a62' : '#ffffff';
    var ol = '#3a2c24', ow = 1.3;
    b.shadow(2, 0, 30, 7, 0.32);
    // ben
    var legs = [[13, '#d8d0c4'], [-13, '#d8d0c4'], [18, base], [-8, base]];
    legs.forEach(function (q, i) {
      b.rect(q[0] - 3, -22, 6, 20, 2.5, i < 2 ? shade(base, -0.15) : base, { s: ol, w: ow });
      b.rect(q[0] - 3.2, -4, 6.4, 4, 1.5, '#4a3a32');
    });
    // hale
    b.path(b.P().M(26, -32).Q(32, -26, 30, -14), 'none', { s: ol, w: 3 }); b.path(b.P().M(26, -32).Q(32, -26, 30, -14), 'none', { s: base, w: 1.6 });
    b.ell(30, -12, 2.4, 3.6, spot);
    // krop
    var gb = b.rad([[0, '#ffffff'], [0.7, base], [1, shade(base, -0.12)]], 0.4, 0.3, 0.8);
    b.ell(3, -28, 25, 14, gb, { s: ol, w: ow });
    var cl = b.clip(function (bb) { bb.ell(3, -28, 25, 14, '#000'); });
    b.push({ clip: cl });
    if (col !== 'jersey') for (var i = 0; i < 4; i++) {
      var sx = -14 + i * 11 + (r() - 0.5) * 6, sy = -32 + (r() - 0.5) * 12, pts = [];
      for (var j = 0; j < 7; j++) { var a = j / 7 * Math.PI * 2, rr = 5 + r() * 3; pts.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.8]); }
      b.blob(pts, spot);
    }
    b.ell(3, -19, 22, 5, '#000', { op: 0.07 });
    b.pop();
    b.ell(12, -15, 5, 3, '#f5a8b4', { s: '#d07888', w: 0.8 });
    // hoved
    b.ell(-31, -39, 4, 2.4, '#f2b8c0', { rot: -25, s: ol, w: 1 }); b.ell(-13, -42, 4, 2.4, '#f2b8c0', { rot: 30, s: ol, w: 1 });
    b.path(b.P().M(-27, -47).Q(-28, -52, -25, -53), 'none', { s: '#f2e2c0', w: 2.2 }); b.path(b.P().M(-17, -48).Q(-16, -53, -19, -54), 'none', { s: '#f2e2c0', w: 2.2 });
    b.ell(-22, -38, 10, 11, b.rad([['0', '#ffffff'], [1, shade(base, -0.08)]], 0.4, 0.3, 0.8), { s: ol, w: ow });
    if (col !== 'jersey') b.blob([[-27, -46], [-22, -48], [-19, -44], [-22, -40], [-27, -41]], spot, {}, 0.7);
    b.ell(-23, -30, 9, 6.2, b.lin(['#ffc4cc', '#f096a6']), { s: '#c07080', w: 1 });
    b.ell(-26, -30, 1.2, 1.6, '#a04a5a'); b.ell(-20, -30, 1.2, 1.6, '#a04a5a');
    b.circle(-26, -39.5, 2, '#1e1612'); b.circle(-18, -39.5, 2, '#1e1612');
    b.circle(-26.6, -40.2, 0.7, '#fff'); b.circle(-18.6, -40.2, 0.7, '#fff');
    if (p.nisse) nisseHue(b, -22, -47, 0.9, 1);
    return b.done({ flip: !!p.flip });
  }
  function sHen(p) {
    var b = new B('hen' + stab(p)), col = p.col || 'brun';
    var base = { brun: '#c8682c', hvid: '#fbf7ef', sort: '#3a3330' }[col] || '#c8682c', ol = shade(base, -0.5);
    b.shadow(1, 0, 12, 3.5, 0.3);
    b.line([[-2, -6], [-3, 0], [-5, 0]], '#e8a030', 1.4); b.line([[3, -6], [3, 0], [1, 0]], '#e8a030', 1.4);
    b.path(b.P().M(8, -14).Q(14, -26, 16, -20).Q(17, -14, 11, -9).Z(), shade(base, -0.15), { s: ol, w: 0.9 });
    b.ell(1, -11, 11, 8, b.rad([[0, shade(base, 0.25)], [1, shade(base, -0.1)]], 0.4, 0.3, 0.8), { s: ol, w: 0.9 });
    b.path(b.P().M(-2, -12).Q(5, -16, 9, -10).Q(4, -7, -2, -12).Z(), shade(base, -0.12), { s: ol, w: 0.6 });
    b.circle(-8, -19, 5.5, b.rad([[0, shade(base, 0.25)], [1, base]], 0.4, 0.3, 0.8), { s: ol, w: 0.9 });
    b.path(b.P().M(-11, -23).Q(-11, -27, -9, -26).Q(-8, -29, -6, -26).Q(-4, -27, -4.5, -23).Z(), '#e0343a');
    b.path(b.P().M(-13, -19).L(-17, -17.5).L(-13, -16).Z(), '#f0b030');
    b.ell(-12, -14, 1.4, 2.2, '#e0343a');
    b.circle(-9, -20, 1.1, '#1e1612'); b.circle(-9.3, -20.4, 0.4, '#fff');
    if (p.nisse) nisseHue(b, -8, -24, 0.5, 1);
    return b.done({ flip: !!p.flip });
  }
  function sBee(p) {
    var b = new B('bee' + stab(p)), ol = '#2a1e10';
    b.ell(-2, -5, 4.5, 3, '#ffffff', { op: 0.85, rot: -25, s: '#b8d4e8', w: 0.5 });
    b.ell(2, -5.5, 4, 2.6, '#ffffff', { op: 0.75, rot: 20, s: '#b8d4e8', w: 0.5 });
    b.ell(0, 0, 7, 5, b.rad([[0, '#ffe066'], [1, '#f0a818']], 0.4, 0.3, 0.8), { s: ol, w: 0.8 });
    var cl = b.clip(function (bb) { bb.ell(0, 0, 7, 5, '#000'); });
    b.push({ clip: cl }); b.rect(-2.5, -6, 2.2, 12, 0, '#2a1e10'); b.rect(1.6, -6, 2.2, 12, 0, '#2a1e10'); b.pop();
    b.path(b.P().M(-7, 0).L(-9.5, 0.5).L(-7, 1.4).Z(), ol);
    b.circle(6.5, -0.5, 3.6, '#2a1e10');
    b.circle(7.6, -1.4, 1, '#fff');
    b.line([[7, -3.5], [8.5, -6.5]], ol, 0.6); b.line([[8, -3], [10.5, -5.2]], ol, 0.6);
    return b.done({ flip: !!p.flip, pad: 1 });
  }
  function sButterfly(p) {
    var b = new B('butterfly' + stab(p)), col = p.col || '#f59a2a';
    var g = b.rad([[0, shade(col, 0.35)], [0.75, col], [1, shade(col, -0.45)]], 0.5, 0.6, 0.8);
    b.path(b.P().M(0, 0).Q(-9, -14, -12, -6).Q(-11, 0, 0, 0).Z(), g, { s: shade(col, -0.5), w: 0.6 });
    b.path(b.P().M(0, 0).Q(-8, 9, -5, 8).Q(-2, 7, 0, 0).Z(), g, { s: shade(col, -0.5), w: 0.6 });
    b.path(b.P().M(0, 0).Q(9, -14, 12, -6).Q(11, 0, 0, 0).Z(), g, { s: shade(col, -0.5), w: 0.6 });
    b.path(b.P().M(0, 0).Q(8, 9, 5, 8).Q(2, 7, 0, 0).Z(), g, { s: shade(col, -0.5), w: 0.6 });
    [[-8, -6], [8, -6], [-4, 5], [4, 5]].forEach(function (q) { b.circle(q[0], q[1], 1.1, '#fff', { op: 0.9 }); });
    b.ell(0, 0, 1.2, 5, '#3a2616');
    b.line([[0, -4], [-2.5, -8]], '#3a2616', 0.5); b.line([[0, -4], [2.5, -8]], '#3a2616', 0.5);
    return b.done({ flip: !!p.flip, pad: 1 });
  }
  function sLadybug(p) {
    var b = new B('ladybug' + stab(p));
    b.circle(5, 0, 2.8, '#1e1612');
    b.ell(0, 0, 5.5, 4.4, b.rad([[0, '#ff7a6a'], [1, '#c8202a']], 0.4, 0.3, 0.8), { s: '#5a1010', w: 0.6 });
    b.line([[-5.5, 0], [5.3, 0]], '#1e1612', 0.6);
    [[-2.5, -2], [-2.5, 2], [1.5, -2.2], [1.5, 2.2], [-4.2, 0.1]].forEach(function (q) { b.circle(q[0], q[1], 1, '#1e1612'); });
    b.circle(5.8, -1, 0.6, '#fff');
    return b.done({ flip: !!p.flip, pad: 1 });
  }

  /* ---------- landmanden ---------- */
  var LOOK0 = { skin: ['#ffd9b8', '#f0b48c'], hair: '#7a4a2a', shirt: '#5cb646', pants: '#4a7fd4', boots: '#ffcf2e', hat: 'ingen', style: 'kroeller', iris: '#4a8a5a' };
  ART.LOOK0 = LOOK0;
  function skinOf(L) { var s = L.skin || LOOK0.skin; return Array.isArray(s) ? s : [s, shade(s, -0.12)]; }
  function hairBack(b, L) {
    var hc = L.hair || LOOK0.hair, st = L.style || 'kort', g = b.rad([[0, shade(hc, 0.25)], [1, shade(hc, -0.2)]], 0.4, 0.3, 0.8), ol = { s: shade(hc, -0.45), w: 1.2 };
    if (st === 'langt') {
      b.path(b.P().M(-23, -94).C(-30, -76, -28, -60, -22, -52).Q(0, -48, 22, -52).C(28, -60, 30, -76, 23, -94).Z(), g, ol);
    } else if (st === 'kroeller') {
      var pts = [];
      for (var i = 0; i <= 12; i++) { var a = (150 + i * 20) * D2R; pts.push([Math.cos(a) * 25, -84 + Math.sin(a) * 25]); }
      pts.forEach(function (q, j) { b.circle(q[0], q[1] + (j === 0 || j === 12 ? 10 : 0), 9.5, g, ol); });
      b.circle(-24, -66, 8, g, ol); b.circle(24, -66, 8, g, ol);
      pts.forEach(function (q) { b.circle(q[0], q[1], 8.2, g); });
    } else if (st === 'pufler') {
      b.circle(-19, -103, 9.5, g, ol); b.circle(19, -103, 9.5, g, ol);
      b.path(b.P().M(-23, -104).Q(-19, -98, -15, -104), 'none', { s: shade(hc, -0.3), w: 0.8 });
      b.path(b.P().M(15, -104).Q(19, -98, 23, -104), 'none', { s: shade(hc, -0.3), w: 0.8 });
    } else if (st === 'fletninger') {
      [-1, 1].forEach(function (s) {
        for (var k = 0; k < 4; k++) b.ell(s * (22 + k * 0.6), -76 + k * 7.5, 4.8, 5.4, g, ol);
        b.rect(s * 24.4 - 3, -50.5, 6, 3, 1.5, '#e0343a');
        b.path(b.P().M(s * 24.4 - 2.5, -47.5).Q(s * 24.4, -42, s * 24.4 + 2.5, -47.5).Z(), g, ol);
      });
    }
  }
  function hairFront(b, L) {
    var hc = L.hair || LOOK0.hair, st = L.style || 'kort', g = b.lin([shade(hc, 0.22), shade(hc, -0.1)]), ol = { s: shade(hc, -0.45), w: 1.2 };
    if (st === 'kort') {
      b.path(b.P().M(-22.5, -84).C(-25, -104, -10, -110, 0, -109).C(12, -110, 25, -102, 22.5, -84).C(19, -92, 13, -96, 7, -94).C(1, -98, -7, -97, -12, -93).C(-17, -93, -20.5, -89, -22.5, -84).Z(), g, ol);
      b.path(b.P().M(-2, -108).C(-4, -115, 3, -119, 6, -115).C(4, -117, 0, -114, 2, -108.5).Z(), g, ol);
    } else if (st === 'skaeg') {
      b.path(b.P().M(-22.5, -80).C(-23, -88, -20, -92, -17, -93).L(-16, -82).Z(), g, ol);
      b.path(b.P().M(22.5, -80).C(23, -88, 20, -92, 17, -93).L(16, -82).Z(), g, ol);
      b.path(b.P().M(-12, -102).Q(0, -106, 12, -102), 'none', { s: shade(hc, 0.1), w: 2, op: 0.6 });
    } else if (st === 'kroeller') {
      var fr = [[-17, -96, 6.5], [-9, -101, 7], [0, -103, 7], [9, -101, 7], [17, -96, 6.5], [-21, -88, 5], [21, -88, 5]];
      fr.forEach(function (q) { b.circle(q[0], q[1], q[2], b.rad([[0, shade(hc, 0.3)], [1, shade(hc, -0.12)]], 0.4, 0.3, 0.8), ol); });
      fr.forEach(function (q) { b.path(b.P().M(q[0] - q[2] * 0.5, q[1] + 1).Q(q[0], q[1] - q[2] * 0.6, q[0] + q[2] * 0.5, q[1] + 1), 'none', { s: shade(hc, -0.3), w: 0.8, op: 0.7 }); });
    } else {
      // midterskilning (langt, fletninger, pufler)
      b.path(b.P().M(-23, -82).C(-25, -102, -10, -109, 0, -108).C(10, -109, 25, -102, 23, -82).C(20, -92, 10, -98, 2, -98).L(0, -95).L(-2, -98).C(-10, -98, -20, -92, -23, -82).Z(), g, ol);
      if (st === 'langt') {
        b.path(b.P().M(-23, -86).C(-25.5, -74, -25, -62, -25.5, -55).Q(-22, -57, -20, -59).C(-21, -68, -21, -78, -21, -88).Z(), g, ol);
        b.path(b.P().M(23, -86).C(25.5, -74, 25, -62, 25.5, -55).Q(22, -57, 20, -59).C(21, -68, 21, -78, 21, -88).Z(), g, ol);
      }
    }
  }
  function face(b, L) {
    var sk = skinOf(L), iris = L.iris || LOOK0.iris, hc = L.hair || LOOK0.hair, ink = '#3a2216';
    // ører
    b.circle(-21.5, -83, 4.6, sk[0], { s: shade(sk[1], -0.35), w: 1.1 }); b.circle(21.5, -83, 4.6, sk[0], { s: shade(sk[1], -0.35), w: 1.1 });
    b.circle(-21.5, -83, 2, sk[1]); b.circle(21.5, -83, 2, sk[1]);
    // hoved
    b.ell(0, -84, 22, 21, b.rad([[0, shade(sk[0], 0.12)], [0.7, sk[0]], [1, sk[1]]], 0.42, 0.35, 0.75), { s: shade(sk[1], -0.35), w: 1.2 });
    // kinder
    b.ell(-13, -76.5, 4.5, 3, '#ff8a8a', { op: 0.45 }); b.ell(13, -76.5, 4.5, 3, '#ff8a8a', { op: 0.45 });
    // øjne
    [-8, 8].forEach(function (x) {
      b.ell(x, -85, 5.4, 6.4, '#ffffff', { s: ink, w: 1 });
      b.circle(x + 0.4, -84.4, 3.9, b.rad([[0, shade(iris, 0.35)], [1, shade(iris, -0.2)]], 0.5, 0.35, 0.7));
      b.circle(x + 0.4, -84.4, 2, '#1a120c');
      b.circle(x + 1.6, -86, 1.2, '#ffffff'); b.circle(x - 0.6, -82.8, 0.6, '#ffffff', { op: 0.8 });
    });
    // bryn
    var bc = (L.style === 'skaeg') ? hc : shade(hc, -0.1);
    b.path(b.P().M(-12, -93).Q(-8, -95.5, -4, -93.5), 'none', { s: bc, w: 1.8 });
    b.path(b.P().M(12, -93).Q(8, -95.5, 4, -93.5), 'none', { s: bc, w: 1.8 });
    // næse
    b.path(b.P().M(-1.5, -79.5).Q(0, -78, 1.5, -79.5), 'none', { s: shade(sk[1], -0.25), w: 1.1 });
    if (L.style === 'skaeg') {
      var g = b.lin([shade(hc, 0.15), shade(hc, -0.15)]);
      b.path(b.P().M(-21.5, -82).C(-22, -66, -12, -57, 0, -56).C(12, -57, 22, -66, 21.5, -82).C(18, -78, 15, -76, 11, -75).Q(0, -78, -11, -75).C(-15, -76, -18, -78, -21.5, -82).Z(), g, { s: shade(hc, -0.45), w: 1.1 });
      b.path(b.P().M(-6, -71).Q(0, -64, 6, -71).Z(), '#9a3a3a', { s: ink, w: 0.9 });
      b.path(b.P().M(-8, -73).Q(-4, -77, 0, -74.5).Q(4, -77, 8, -73).Q(4, -72, 0, -73).Q(-4, -72, -8, -73).Z(), shade(hc, -0.05), { s: shade(hc, -0.45), w: 0.8 });
    } else {
      b.path(b.P().M(-6.5, -73.5).Q(0, -65, 6.5, -73.5).Q(0, -71.5, -6.5, -73.5).Z(), '#b0343a', { s: ink, w: 1 });
      b.path(b.P().M(-3.4, -69.4).Q(0, -71, 3.4, -69.4).Q(0, -67.6, -3.4, -69.4).Z(), '#f07a7a');
    }
  }
  function hatDraw(b, L, nisse) {
    var hat = nisse ? 'nisse' : (L.hat || 'ingen');
    var ol = function (c) { return { s: shade(c, -0.45), w: 1.2 }; };
    if (hat === 'straahat' || hat === 'biavler') {
      var hc = hat === 'biavler' ? '#f4f0e4' : (L.hatcol || '#f2c450');
      var gb = b.rad([[0, shade(hc, 0.3)], [1, shade(hc, -0.15)]], 0.45, 0.35, 0.7);
      b.ell(0, -96, 36, 9.5, gb, ol(hc));
      b.path(b.P().M(-17, -97).C(-18, -112, -12, -117, 0, -117).C(12, -117, 18, -112, 17, -97).Q(0, -94, -17, -97).Z(), b.lin([shade(hc, 0.25), shade(hc, -0.1)]), ol(hc));
      b.path(b.P().M(-17.3, -101).Q(0, -98.5, 17.3, -101).L(17, -97).Q(0, -94, -17, -97).Z(), hat === 'biavler' ? '#d6c9a8' : '#d8383c');
      if (hat === 'straahat') for (var i = 0; i < 5; i++) b.path(b.P().M(-28 + i * 13, -94).Q(-24 + i * 13, -97, -20 + i * 13, -94), 'none', { s: shade(hc, -0.25), w: 0.6, op: 0.6 });
      if (hat === 'biavler') {
        b.path(b.P().M(-30, -94).C(-30, -80, -27, -66, -24, -58).Q(0, -54, 24, -58).C(27, -66, 30, -80, 30, -94).Q(0, -88, -30, -94).Z(), '#2a2a2a', { op: 0.1 });
        for (var k = 0; k < 8; k++) b.line([[-27 + k * 7.7, -91], [-23 + k * 6.6, -57]], '#333', 0.4, { op: 0.22 });
        for (var j = 0; j < 5; j++) b.line([[-29, -86 + j * 7], [29, -86 + j * 7]], '#333', 0.4, { op: 0.2 });
      }
    } else if (hat === 'kasket') {
      var cc = L.hatcol || '#e0453a';
      b.path(b.P().M(-22, -92).C(-23, -108, -11, -112, 0, -112).C(11, -112, 23, -108, 22, -92).Q(0, -96, -22, -92).Z(), b.rad([[0, shade(cc, 0.3)], [1, shade(cc, -0.15)]], 0.4, 0.3, 0.8), ol(cc));
      b.path(b.P().M(-20, -93).Q(0, -97, 20, -93).Q(14, -86, 0, -86).Q(-14, -86, -20, -93).Z(), shade(cc, -0.2), ol(cc));
      b.circle(0, -111.5, 2.4, shade(cc, -0.1), ol(cc));
      b.ell(-8, -103, 5, 3, '#ffffff', { op: 0.25 });
    } else if (hat === 'sydvest') {
      var yc = L.hatcol || '#ffcf2e';
      b.path(b.P().M(-30, -90).Q(-32, -98, -22, -99).Q(0, -102, 22, -99).Q(32, -98, 30, -90).Q(0, -94, -30, -90).Z(), b.lin([shade(yc, 0.15), shade(yc, -0.2)]), ol(yc));
      b.path(b.P().M(-19, -98).C(-20, -112, -10, -117, 0, -117).C(10, -117, 20, -112, 19, -98).Q(0, -96, -19, -98).Z(), b.rad([[0, shade(yc, 0.35)], [1, shade(yc, -0.1)]], 0.4, 0.3, 0.8), ol(yc));
      b.path(b.P().M(-12, -113).Q(0, -108, 12, -113), 'none', { s: shade(yc, -0.3), w: 0.9 });
    } else if (hat === 'nisse') {
      var rc = '#d8283a';
      b.path(b.P().M(-21, -98).C(-20, -116, -8, -126, 6, -126).C(18, -126, 28, -116, 34, -101).L(28, -99).C(26, -104, 23, -106, 21, -103).L(21, -98).Z(), b.lin([[0, '#ef4a52'], [1, '#b01e2c']], 0, 0, 1, 1), ol(rc));
      b.path(b.P().M(-6, -122).Q(8, -122, 18, -112), 'none', { s: '#ff8a8a', w: 2, op: 0.5 });
      b.circle(32, -99, 6.5, b.rad([[0, '#ffffff'], [1, '#dfe6ee']], 0.4, 0.3, 0.8), { s: '#b8c4d0', w: 0.8 });
      b.path(b.P().M(-24, -94).Q(-24, -102, -18, -102).Q(0, -105, 18, -102).Q(24, -102, 24, -94).Q(24, -90, 18, -90).Q(0, -93, -18, -90).Q(-24, -90, -24, -94).Z(), b.lin(['#ffffff', '#dfe6ee']), { s: '#b8c4d0', w: 0.8 });
    }
  }
  function arm(b, pts, shirt, sk, handR, glove) {
    var ol = shade(shirt, -0.45);
    b.curve(pts, ol, 10.4); b.curve(pts, shirt, 8);
    b.curve(pts.slice(0, 2), shade(shirt, 0.15), 3, { op: 0.4 });
    var h = pts[pts.length - 1];
    b.circle(h[0], h[1], handR || 5.6, glove || sk[0], { s: shade(glove || sk[1], -0.35), w: 1.1 });
  }
  function drawFarmer(b, L, o) {
    o = o || {};
    L = Object.assign({}, LOOK0, L || {});
    var sk = skinOf(L), outfit = L.outfit;
    var shirt = L.shirt, pants = L.pants, boots = L.boots, glove = null;
    if (outfit === 'biavler') { shirt = '#f6f4ec'; pants = '#f6f4ec'; glove = '#f0d878'; L.hat = 'biavler'; }
    if (outfit === 'regntoej') { shirt = L.coat || '#ffcf2e'; L.hat = 'sydvest'; L.hatcol = L.coat || '#ffcf2e'; boots = boots || '#2f8f4a'; }
    var olS = shade(shirt, -0.45), olP = shade(pants, -0.45), olB = shade(boots, -0.45);
    var bust = o.bust;
    if (!bust) {
      b.shadow(0, 0, 25, 6.5, 0.32);
      // støvler
      [-1, 1].forEach(function (s) {
        var x = s * 8;
        b.path(b.P().M(x - 6, -16).L(x + 6, -16).L(x + 6.5, -5).Q(x + 9.5 * (s > 0 ? 1 : 0.6), -5, x + 9 * (s > 0 ? 1 : 0.7), -1.5).Q(x + 8, 0.5, x, 0.5).Q(x - 8, 0.5, x - 9 * (s < 0 ? 1 : 0.7), -1.5).Q(x - 9.5 * (s < 0 ? 1 : 0.6), -5, x - 6.5, -5).Z(),
          b.lin([shade(boots, 0.2), shade(boots, -0.12)], 0, 0, 1, 0), { s: olB, w: 1.2 });
        b.path(b.P().M(x - 8.6, -1.5).Q(x, 1.5, x + 8.6, -1.5), 'none', { s: shade(boots, -0.35), w: 1.6 });
        b.rect(x - 4.5, -14, 2.2, 8, 1.1, '#ffffff', { op: 0.3 });
      });
      // ben (overalls)
      var lp = b.lin([shade(pants, 0.15), shade(pants, -0.12)], 0, 0, 1, 0);
      b.path(b.P().M(-14, -40).L(14, -40).L(13.5, -13).L(2, -13).L(1, -24).L(-1, -24).L(-2, -13).L(-13.5, -13).Z(), lp, { s: olP, w: 1.2 });
      if (outfit === 'regntoej') b.path(b.P().M(-14, -40).L(14, -40).L(13.5, -13).L(2, -13).L(1, -24).L(-1, -24).L(-2, -13).L(-13.5, -13).Z(), '#2e4a7a', { s: '#1a2a4a', w: 1.2 });
      b.line([[-7, -13.5], [-7, -30]], shade(pants, -0.2), 0.8, { op: 0.5 });
      b.line([[7, -13.5], [7, -30]], shade(pants, -0.2), 0.8, { op: 0.5 });
    }
    // venstre arm (beskuerens venstre)
    var wave = !!o.wave;
    if (!bust) arm(b, [[-15, -56], [-20, -47], [-22, -37]], shirt, sk, 5.6, glove);
    if (!bust && !wave) arm(b, [[15, -56], [20, -47], [22, -37]], shirt, sk, 5.6, glove);
    // krop
    b.path(b.P().M(-17, -58).Q(-19, -44, -15, -36).L(15, -36).Q(19, -44, 17, -58).Q(0, -64, -17, -58).Z(), b.lin([shade(shirt, 0.15), shade(shirt, -0.1)], 0, 0, 1, 0.3), { s: olS, w: 1.2 });
    if (outfit === 'regntoej') {
      b.path(b.P().M(-17, -58).Q(-20, -40, -17, -26).L(17, -26).Q(20, -40, 17, -58).Q(0, -64, -17, -58).Z(), b.lin([shade(shirt, 0.15), shade(shirt, -0.1)], 0, 0, 1, 0.3), { s: olS, w: 1.2 });
      b.line([[0, -58], [0, -27]], olS, 1);
      [-52, -44, -36].forEach(function (y) { b.rect(1.6, y - 1, 4, 2, 1, '#8a5a20'); });
      b.rect(-14, -36, 9, 6, 1.5, shade(shirt, -0.08), { s: olS, w: 0.8 });
    } else if (outfit === 'biavler') {
      b.line([[0, -58], [0, -36]], '#c8c4b8', 1.2);
      b.rect(-13, -50, 8, 7, 1.5, '#ebe8de', { s: '#c8c4b8', w: 0.8 });
    } else {
      // smække med seler
      b.path(b.P().M(-11.5, -55).L(11.5, -55).L(13, -38).L(-13, -38).Z(), b.lin([shade(pants, 0.15), shade(pants, -0.05)], 0, 0, 1, 0.3), { s: olP, w: 1.1 });
      if (!bust) b.path(b.P().M(-13.6, -39).L(13.6, -39).L(14, -36).L(-14, -36).Z(), b.lin([shade(pants, 0.15), shade(pants, -0.12)], 0, 0, 1, 0));
      b.line([[-9.5, -54], [-13, -61]], pants, 3.4, { s2: 1 }); b.line([[9.5, -54], [13, -61]], pants, 3.4);
      b.rect(-6, -50, 12, 8.5, 2, shade(pants, -0.12), { s: olP, w: 0.8 });
      b.circle(-9, -53, 2.2, '#ffd23a', { s: '#b8860a', w: 0.7 }); b.circle(9, -53, 2.2, '#ffd23a', { s: '#b8860a', w: 0.7 });
    }
    // hoved
    hairBack(b, L);
    if (wave && !bust) arm(b, [[15, -56], [27, -60], [32, -76]], shirt, sk, 6, glove);
    face(b, L);
    if (!(o.nisse || L.hat === 'biavler')) hairFront(b, L);
    else if (L.style === 'skaeg') hairFront(b, L);
    hatDraw(b, L, o.nisse);
  }
  function sFarmer(p) {
    var b = new B('farmer' + stab(p));
    drawFarmer(b, p.look, { wave: !!p.wave, nisse: !!p.nisse });
    return b.done({ flip: !!p.flip });
  }
  // brystbillede til valgkort (hoved og skuldre)
  function sFarmerHead(p) {
    var b = new B('farmer_head' + stab(p));
    b.push({ y: 42 });
    var cl = b.clip(function (bb) { bb.rect(-60, -140, 120, 98, 0, '#000'); });
    b.push({ clip: cl });
    drawFarmer(b, p.look, { bust: true, nisse: !!p.nisse });
    b.pop(); b.pop();
    b.bb[3] = Math.min(b.bb[3], 0);
    return b.done({ pad: 2 });
  }
  function sBoots(p) {
    var b = new B('boots' + stab(p)), boots = p.col || LOOK0.boots, olB = shade(boots, -0.45);
    b.shadow(0, 0, 22, 4, 0.25);
    [-1, 1].forEach(function (s) {
      var x = s * 10;
      b.path(b.P().M(x - 6, -20).L(x + 6, -20).L(x + 6.5, -5).Q(x + 9.5, -5, x + 9, -1.5).Q(x + 8, 0.5, x, 0.5).Q(x - 8, 0.5, x - 9, -1.5).Q(x - 9.5, -5, x - 6.5, -5).Z(),
        b.lin([shade(boots, 0.2), shade(boots, -0.12)], 0, 0, 1, 0), { s: olB, w: 1.2 });
      b.path(b.P().M(x - 8.6, -1.5).Q(x, 1.5, x + 8.6, -1.5), 'none', { s: shade(boots, -0.35), w: 1.6 });
      b.rect(x - 4.5, -18, 2.2, 10, 1.1, '#ffffff', { op: 0.3 });
      b.ell(x, -20, 6, 1.6, shade(boots, -0.3));
    });
    return b.done();
  }
  function sShirt(p) {
    var b = new B('shirt' + stab(p)), c = p.col || LOOK0.shirt, ol = shade(c, -0.45);
    b.path(b.P().M(-10, -30).L(-22, -24).L(-26, -12).L(-18, -9).L(-15, -16).L(-15, 0).L(15, 0).L(15, -16).L(18, -9).L(26, -12).L(22, -24).L(10, -30).Q(0, -24, -10, -30).Z(),
      b.lin([shade(c, 0.2), shade(c, -0.1)], 0, 0, 1, 0.4), { s: ol, w: 1.3 });
    b.path(b.P().M(-10, -30).Q(0, -22, 10, -30), 'none', { s: ol, w: 1.2 });
    return b.done();
  }
  function sOveralls(p) {
    var b = new B('overalls' + stab(p)), c = p.col || LOOK0.pants, ol = shade(c, -0.45);
    var g = b.lin([shade(c, 0.18), shade(c, -0.12)], 0, 0, 1, 0);
    b.line([[-8, -40], [-11, -48]], c, 3.4); b.line([[8, -40], [11, -48]], c, 3.4);
    b.path(b.P().M(-10, -41).L(10, -41).L(11, -26).L(14, -26).L(13.5, 0).L(2, 0).L(1, -12).L(-1, -12).L(-2, 0).L(-13.5, 0).L(-14, -26).L(-11, -26).Z(), g, { s: ol, w: 1.2 });
    b.rect(-5.5, -37, 11, 8, 2, shade(c, -0.12), { s: ol, w: 0.8 });
    b.circle(-7.5, -39, 2, '#ffd23a', { s: '#b8860a', w: 0.6 }); b.circle(7.5, -39, 2, '#ffd23a', { s: '#b8860a', w: 0.6 });
    return b.done();
  }

  /* ---------- Ormen Otto ---------- */
  function sOtto(p) {
    var b = new B('otto' + stab(p)), i;
    var hat = p.hat === true ? 'straahat' : p.hat;
    var body = '#f28da0', bodyD = '#d9607a', ol = '#8a2a44';
    // hul
    b.shadow(0, 2, 40, 9, 0.3);
    b.ell(0, 0, 30, 9, b.rad([['0', '#2a1408'], [1, '#5a3420']]));
    // krop som perler langs en S-kurve
    var pts = [];
    for (i = 0; i <= 26; i++) { var t = i / 26; pts.push([Math.sin(t * Math.PI * 1.25) * 15 - t * 6, -t * 78]); }
    var g = b.rad([[0, '#ffc4ce'], [0.55, body], [1, bodyD]], 0.35, 0.3, 0.75);
    var ocl = b.clip(function (bb) { bb.rect(-60, -200, 120, 204, 0, '#000'); });
    b.push({ clip: ocl });
    for (i = 0; i < pts.length; i++) b.circle(pts[i][0], pts[i][1], 14.6, ol);
    for (i = 0; i < pts.length; i++) {
      b.circle(pts[i][0], pts[i][1], 13.2, g);
      if (i % 3 === 1 && i > 1 && i < 24) b.path(b.P().M(pts[i][0] - 12, pts[i][1] + 2).Q(pts[i][0], pts[i][1] + 6.5, pts[i][0] + 12, pts[i][1] + 2), 'none', { s: bodyD, w: 1.3, op: 0.7 });
    }
    // bælte (klitellum)
    b.pop();
    var cb = pts[9]; b.path(b.P().M(cb[0] - 13.4, cb[1] - 3).Q(cb[0], cb[1] + 4, cb[0] + 13.4, cb[1] - 3).L(cb[0] + 13.4, cb[1] + 3).Q(cb[0], cb[1] + 10, cb[0] - 13.4, cb[1] + 3).Z(), '#f6a4b4', { s: bodyD, w: 0.8 });
    // hoved
    var h = [pts[26][0] - 2, pts[26][1] - 14];
    b.circle(h[0], h[1], 23.5, ol);
    b.circle(h[0], h[1], 22, b.rad([[0, '#ffd0d8'], [0.6, body], [1, bodyD]], 0.38, 0.3, 0.75));
    b.ell(h[0] - 8, h[1] - 12, 7, 4, '#ffffff', { op: 0.3, rot: -25 });
    // ansigt
    [-8, 8].forEach(function (dx) {
      b.ell(h[0] + dx, h[1] - 3, 6.2, 7.4, '#ffffff', { s: '#3a1a22', w: 1.1 });
      b.circle(h[0] + dx + 0.8, h[1] - 2, 4.2, b.rad([[0, '#8a5a3a'], [1, '#3a2214']], 0.5, 0.35, 0.7));
      b.circle(h[0] + dx + 0.8, h[1] - 2, 2.1, '#120a06');
      b.circle(h[0] + dx + 2.2, h[1] - 4, 1.4, '#ffffff');
    });
    b.path(b.P().M(h[0] - 13, h[1] - 13).Q(h[0] - 8, h[1] - 16, h[0] - 4, h[1] - 13), 'none', { s: '#8a2a44', w: 1.6 });
    b.path(b.P().M(h[0] + 13, h[1] - 13).Q(h[0] + 8, h[1] - 16, h[0] + 4, h[1] - 13), 'none', { s: '#8a2a44', w: 1.6 });
    b.ell(h[0] - 14, h[1] + 6, 4.5, 2.8, '#ff6a8a', { op: 0.5 }); b.ell(h[0] + 14, h[1] + 6, 4.5, 2.8, '#ff6a8a', { op: 0.5 });
    b.path(b.P().M(h[0] - 7, h[1] + 7).Q(h[0], h[1] + 16, h[0] + 7, h[1] + 7).Q(h[0], h[1] + 9.5, h[0] - 7, h[1] + 7).Z(), '#8a1a34', { s: '#3a1a22', w: 1 });
    b.path(b.P().M(h[0] - 3.5, h[1] + 11.5).Q(h[0], h[1] + 10, h[0] + 3.5, h[1] + 11.5).Q(h[0], h[1] + 14, h[0] - 3.5, h[1] + 11.5).Z(), '#ff8aa0');
    // hat
    if (hat) {
      b.push({ x: h[0], y: h[1] + 78, s: 0.95 });
      hatDraw(b, { hat: hat === 'nisse' ? 'ingen' : hat, hatcol: p.hatcol }, hat === 'nisse');
      b.pop();
    }
    // jordkant foran
    b.path(b.P().M(-34, 1).Q(-30, -6, -18, -3).Q(-10, 6, 0, 6).Q(10, 6, 18, -3).Q(30, -6, 34, 1).Q(30, 9, 0, 11).Q(-30, 9, -34, 1).Z(), b.lin(['#9a6438', '#6a3e20']));
    for (i = 0; i < 6; i++) b.ell(-24 + i * 10, 6 + (i % 2) * 2, 2.2, 1.3, '#b8844a', { op: 0.8 });
    return b.done({ flip: !!p.flip });
  }

  /* ---------- ikoner (100x100, anker i midten) ---------- */
  var BR = '#5b3a1e', BRL = '#8a5a32';
  function coin(b, x, y, R) {
    b.circle(x, y + R * 0.08, R, '#b8740a');
    b.circle(x, y, R, b.lin(['#ffe27a', '#f5b417']), { s: '#c07a0a', w: R * 0.08 });
    b.circle(x, y, R * 0.74, b.lin(['#f5b417', '#ffd84a']), { s: '#e09a10', w: R * 0.05 });
    for (var i = 0; i < 4; i++) { var a = i * 90 * D2R + Math.PI / 4; b.ell(x + Math.cos(a) * R * 0.25, y + Math.sin(a) * R * 0.25, R * 0.22, R * 0.14, '#ffe68a', { rot: a / D2R, s: '#d08a0a', w: R * 0.035 }); }
    b.circle(x, y, R * 0.12, '#d08a0a');
    b.ell(x - R * 0.42, y - R * 0.45, R * 0.22, R * 0.12, '#fff', { op: 0.7, rot: -40 });
  }
  function heartLeaf(b, x, y, R, ang, fill, o) {
    var c = Math.cos(ang * D2R), sn = Math.sin(ang * D2R);
    function T(u, v) { return [x + u * c - v * sn, y + u * sn + v * c]; }
    var P = [[0, 0], [R * 0.05, -R * 0.3], [R * 0.45, -R * 0.62], [R * 0.78, -R * 0.38], [R * 0.95, -R * 0.2], [R * 0.86, -R * 0.02], [R * 0.7, 0],
      [R * 0.86, R * 0.02], [R * 0.95, R * 0.2], [R * 0.78, R * 0.38], [R * 0.45, R * 0.62], [R * 0.05, R * 0.3], [0, 0]].map(function (q) { return T(q[0], q[1]); });
    var pa = b.P().M(P[0][0], P[0][1]).C(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]).C(P[4][0], P[4][1], P[5][0], P[5][1], P[6][0], P[6][1])
      .C(P[7][0], P[7][1], P[8][0], P[8][1], P[9][0], P[9][1]).C(P[10][0], P[10][1], P[11][0], P[11][1], P[12][0], P[12][1]).Z();
    b.path(pa, fill, o);
    var m0 = T(R * 0.12, 0), m1 = T(R * 0.62, 0);
    b.line([m0, m1], '#d4f5b0', R * 0.045, { op: 0.75 });
  }
  function fourLeaf(b, x, y, R, stem) {
    var g = b.rad([[0, '#a8ea6a'], [0.6, '#5cbc3e'], [1, '#2f8a2a']], 0.3, 0.5, 0.8);
    if (stem !== false) b.path(b.P().M(x, y).Q(x + R * 0.15, y + R * 0.6, x + R * 0.5, y + R * 0.95), 'none', { s: '#2f7a2a', w: R * 0.12 });
    [-135, -45, 45, 135].forEach(function (a) { heartLeaf(b, x, y, R, a, g, { s: '#2a7028', w: R * 0.06 }); });
    b.circle(x, y, R * 0.08, '#3e9a30');
    b.ell(x - R * 0.42, y - R * 0.5, R * 0.12, R * 0.07, '#fff', { op: 0.55, rot: -45 });
  }
  function basket(b, x, y, s) {
    b.path(b.P().M(x - 24 * s, y - 12 * s).Q(x - 24 * s, y - 40 * s, x, y - 40 * s).Q(x + 24 * s, y - 40 * s, x + 24 * s, y - 12 * s), 'none', { s: BR, w: 6 * s });
    b.path(b.P().M(x - 30 * s, y - 14 * s).L(x + 30 * s, y - 14 * s).L(x + 24 * s, y + 16 * s).Q(x, y + 20 * s, x - 24 * s, y + 16 * s).Z(), b.lin(['#c8945a', '#946234']), { s: BR, w: 4 * s });
    for (var i = -2; i <= 2; i++) b.line([[x + i * 9 * s, y - 13 * s], [x + i * 7.5 * s, y + 17 * s]], BR, 1.8 * s, { op: 0.6 });
    b.line([[x - 27 * s, y + 0 * s], [x + 27 * s, y + 0 * s]], BR, 1.8 * s, { op: 0.6 });
    b.rect(x - 32 * s, y - 18 * s, 64 * s, 8 * s, 4 * s, '#b07a44', { s: BR, w: 3.5 * s });
  }
  function pointHand(b, x, y, s, rot) {
    b.push({ x: x, y: y, s: s, rot: rot || 0 });
    var sk = '#ffffff', ol = BR;
    // pegefinger opad, spidsen i (0,0)
    b.path(b.P().M(-6, 2).Q(-6, -6, 0, -6).Q(6, -6, 6, 2).L(6, 26).L(-6, 26).Z(), sk, { s: ol, w: 3.5 });
    b.path(b.P().M(-14, 24).Q(-22, 22, -20, 30).Q(-18, 36, -10, 38).L(-6, 28).Z(), sk, { s: ol, w: 3.5 });
    b.path(b.P().M(-8, 20).L(22, 20).Q(28, 20, 28, 28).L(28, 44).Q(26, 56, 12, 56).L(-2, 56).Q(-12, 56, -14, 44).L(-14, 26).Q(-14, 20, -8, 20).Z(), sk, { s: ol, w: 3.5 });
    [6, 13, 20].forEach(function (xx) { b.line([[xx, 21], [xx, 30]], ol, 2.5); });
    b.rect(-12, 52, 36, 10, 3, '#5cb646', { s: ol, w: 3 });
    b.pop();
  }
  function sIcon(p) {
    var k = p.kind || 'star', b = new B('icon' + stab(p)), i, ol = { s: BR, w: 5 };
    var cream = '#fff8e8';
    switch (k) {
      case 'play':
        b.path(b.P().M(-14, -24).Q(-16, -28, -11, -27).L(24, -4).Q(28, 0, 24, 4).L(-11, 27).Q(-16, 28, -14, 24).Z(), cream, { s: BR, w: 6 });
        break;
      case 'pause':
        b.rect(-19, -24, 13, 48, 5, BR); b.rect(6, -24, 13, 48, 5, BR); break;
      case 'blank': break;   /* v0.26: tom knap, som skærmen selv tegner noget i (fx landmanden) */
      case 'gear': {
        /* v0.26: indstillinger. Tandhjul med otte tænder og hul i midten */
        var gp = b.P(), nT = 8, R1 = 27, R0 = 20;
        for (i = 0; i < nT * 4; i++) { var ga = (i / (nT * 4)) * Math.PI * 2 - Math.PI / (nT * 4), gr = (i % 4 === 1 || i % 4 === 2) ? R1 : R0, gx = Math.cos(ga) * gr, gy = Math.sin(ga) * gr; if (i) gp.L(gx, gy); else gp.M(gx, gy); }
        b.path(gp.Z(), '#5cb646', { s: BR, w: 4.5 });
        b.circle(0, 0, 8, cream, { s: BR, w: 4 });
        break;
      }
      case 'fullscreen': case 'fullscreen_exit': {
        /* v0.26: fuld skærm. Fire hjørner, der peger ud (eller ind, når man er i fuld skærm) */
        var ud = k === 'fullscreen', a1 = 26, a2 = 10;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
          var sx = c[0], sy = c[1];
          if (ud) b.path(b.P().M(sx * a1, sy * a2).L(sx * a1, sy * a1).L(sx * a2, sy * a1), 'none', { s: BR, w: 8 });
          else b.path(b.P().M(sx * 6, sy * 22).L(sx * 6, sy * 6).L(sx * 22, sy * 6), 'none', { s: BR, w: 8 });
        });
        break;
      }
      case 'reload':
        /* v0.26: genindlæs. Pil i en næsten lukket cirkel */
        b.path(b.P().M(19, -15).Q(8, -26, -6, -23).Q(-24, -18, -24, 0).Q(-24, 22, 0, 24).Q(18, 24, 23, 8), 'none', { s: BR, w: 7.5 });
        b.path(b.P().M(8, -27).L(25, -21).L(17, -5).Z(), BR, { s: BR, w: 3 });
        break;
      case 'speaker': case 'mute':
        b.path(b.P().M(-26, -10).L(-14, -10).L(2, -24).L(2, 24).L(-14, 10).L(-26, 10).Z(), BR, { s: BR, w: 4 });
        if (k === 'speaker') {
          b.path(b.P().M(11, -11).Q(17, 0, 11, 11), 'none', { s: BR, w: 5.5 });
          b.path(b.P().M(19, -20).Q(30, 0, 19, 20), 'none', { s: BR, w: 5.5 });
        } else { b.line([[12, -12], [28, 12]], '#d8383c', 6); b.line([[28, -12], [12, 12]], '#d8383c', 6); }
        break;
      case 'map':
        var mp = [[-28, -20], [-10, -26], [10, -20], [28, -26], [28, 22], [10, 28], [-10, 22], [-28, 28]];
        b.poly([mp[0], mp[1], mp[6], mp[7]], '#f4dca0', { s: BR, w: 4 });
        b.poly([mp[1], mp[2], mp[5], mp[6]], '#e6c27a', { s: BR, w: 4 });
        b.poly([mp[2], mp[3], mp[4], mp[5]], '#f4dca0', { s: BR, w: 4 });
        b.path(b.P().M(-20, 10).Q(-12, -6, 0, 2).Q(10, 10, 18, -8), 'none', { s: '#d8383c', w: 3, dash: '5 4' });
        b.circle(18, -10, 4, '#d8383c');
        break;
      case 'home':
        b.path(b.P().M(-28, -2).L(0, -26).L(28, -2), 'none', { s: BR, w: 7 });
        b.path(b.P().M(-19, -6).L(0, -22).L(19, -6).L(19, 24).L(-19, 24).Z(), BR);
        b.rect(-6, 6, 12, 18, 3, cream);
        b.rect(10, -24, 7, 14, 1, BR);
        break;
      case 'shop':
        basket(b, 0, 4, 0.85); break;
      case 'check':
        b.path(b.P().M(-24, 2).L(-8, 18).L(24, -16), 'none', { s: '#1f6a1f', w: 15 });
        b.path(b.P().M(-24, 2).L(-8, 18).L(24, -16), 'none', { s: '#5cc23a', w: 9 });
        break;
      case 'close':
        b.line([[-18, -18], [18, 18]], '#8a1a1a', 15); b.line([[18, -18], [-18, 18]], '#8a1a1a', 15);
        b.line([[-18, -18], [18, 18]], '#e8453a', 9); b.line([[18, -18], [-18, 18]], '#e8453a', 9);
        break;
      case 'dice':
        b.rect(-24, -21, 48, 48, 10, '#3a2412');
        b.rect(-24, -25, 48, 48, 10, b.lin(['#8a5a32', '#5b3a1e']), { s: '#3a2412', w: 3 });
        [[-12, -13], [12, -13], [0, -1], [-12, 11], [12, 11]].forEach(function (q) { b.circle(q[0], q[1], 4.6, '#fff1d4'); });
        break;
      case 'star':
        var sp = [];
        for (i = 0; i < 10; i++) { var a = (-90 + i * 36) * D2R, rr = i % 2 ? 12 : 28; sp.push([Math.cos(a) * rr, Math.sin(a) * rr + 2]); }
        b.blob(sp, b.lin(['#ffe36a', '#f5a914']), { s: '#b8740a', w: 4 }, 0.25);
        b.ell(-6, -8, 5, 3, '#fff', { op: 0.6, rot: -30 });
        break;
      case 'lock':
        b.path(b.P().M(-13, -4).L(-13, -14).Q(-13, -28, 0, -28).Q(13, -28, 13, -14).L(13, -4), 'none', { s: '#7a8288', w: 7 });
        b.path(b.P().M(-13, -4).L(-13, -14).Q(-13, -28, 0, -28).Q(13, -28, 13, -14).L(13, -4), 'none', { s: '#c8d0d6', w: 3 });
        b.rect(-21, -6, 42, 32, 7, b.lin(['#ffd84a', '#e8a012']), { s: '#9a6408', w: 4 });
        b.circle(0, 6, 4.5, '#7a4a08'); b.rect(-2, 6, 4, 10, 2, '#7a4a08');
        break;
      case 'book':
        b.rect(-24, -26, 48, 54, 6, '#2f7a2a', { s: '#1e4a1a', w: 4 });
        b.rect(-20, 18, 44, 8, 2, '#fff8e8', { s: '#1e4a1a', w: 2 });
        b.rect(-24, -26, 48, 46, 6, b.lin(['#5cb646', '#3a8a30']), { s: '#1e4a1a', w: 4 });
        b.rect(-24, -26, 8, 50, 3, '#2a6a24');
        fourLeaf(b, 4, -4, 13, false);
        break;
      case 'back': case 'next':
        b.push({ sx: k === 'back' ? -1 : 1 });
        b.path(b.P().M(-22, -8).L(2, -8).L(2, -22).L(26, 0).L(2, 22).L(2, 8).L(-22, 8).Z(), BR, { s: BR, w: 5 });
        b.pop();
        break;
      case 'sell':
        coin(b, -10, 10, 15); coin(b, 12, 4, 15); coin(b, 0, -12, 15);
        break;
      case 'hammer':
        b.path(b.P().M(-22, 26).L(8, -6).L(14, 0).L(-16, 32).Z(), '#c8945a', { s: BR, w: 4 });
        b.path(b.P().M(-4, -22).L(14, -32).L(32, -14).L(22, -4).L(14, -8).L(4, -12).Z(), '#8a96a0', { s: BR, w: 4 });
        break;
      case 'lade':
        b.path(b.P().M(-26, 28).L(-26, -6).L(0, -28).L(26, -6).L(26, 28).Z(), '#d8443a', { s: BR, w: 4 });
        b.path(b.P().M(-30, -4).L(0, -32).L(30, -4), 'none', { s: BR, w: 5 });
        b.rect(-11, 6, 22, 22, 1, cream, { s: BR, w: 3 }); b.line([[-11, 6], [11, 28]], BR, 3); b.line([[11, 6], [-11, 28]], BR, 3);
        break;
      case 'seed':
        b.push({ y: 28, s: 2 }); sSeedbagInner(b); b.pop();
        break;
      case 'harvest':
        b.circle(-10, -10, 9, b.rad([[0, '#ff8a7a'], [1, '#c8202a']], 0.4, 0.3, 0.8));
        b.circle(8, -12, 10, b.rad([[0, '#c8f0e0'], [1, '#5a9a80']], 0.4, 0.3, 0.8));
        b.path(b.P().M(-2, -16).Q(0, -30, 4, -34), 'none', { s: '#d9a030', w: 3 }); b.ell(5, -33, 3, 5, '#f2c24a', { rot: 20 });
        basket(b, 0, 10, 0.75);
        break;
      case 'hand':
        pointHand(b, 0, -28, 0.95, 0); break;
      case 'kloever': fourLeaf(b, -2, -4, 34); break;
      case 'coin': coin(b, 0, 0, 26); break;
      case 'zoomind': case 'zoomud':
        b.circle(-5, -5, 19, '#e8f4ff', { s: BR, w: 6 });
        b.line([[9, 9], [25, 25]], BR, 9);
        b.line([[-14, -5], [4, -5]], BR, 6);
        if (k === 'zoomind') b.line([[-5, -14], [-5, 4]], BR, 6);
        break;
      case 'info':
        b.circle(0, -17, 6, BR); b.rect(-5, -6, 10, 28, 4, BR);
        break;
      case 'gave':
        b.rect(-24, -8, 48, 32, 4, b.lin(['#ff6a5a', '#c82a30']), { s: BR, w: 4 });
        b.rect(-28, -20, 56, 14, 4, b.lin(['#ff8070', '#d83a3a']), { s: BR, w: 4 });
        b.rect(-5, -20, 10, 44, 1, '#ffd34d', { s: BR, w: 2.5 });
        b.path(b.P().M(0, -20).C(-20, -40, -30, -18, 0, -20).Z(), '#ffd34d', { s: BR, w: 3 });
        b.path(b.P().M(0, -20).C(20, -40, 30, -18, 0, -20).Z(), '#ffd34d', { s: BR, w: 3 });
        break;
      case 'opgave':
        b.rect(-20, -26, 40, 52, 5, '#fff8e8', { s: BR, w: 4 });
        b.rect(-10, -31, 20, 10, 3, '#c8945a', { s: BR, w: 3 });
        for (i = 0; i < 3; i++) { b.line([[-11, -10 + i * 12], [-6, -5 + i * 12], [3, -15 + i * 12]], i === 0 ? '#3f9a45' : '#c8b898', 4); b.line([[6, -8 + i * 12], [13, -8 + i * 12]], '#c8b898', 3.5); }
        break;
      case 'plus':
        b.line([[0, -20], [0, 20]], BR, 11); b.line([[-20, 0], [20, 0]], BR, 11); break;
      case 'rotate':
        b.path(b.P().M(-22, 4).Q(-20, -20, 4, -20).Q(20, -20, 24, -4), 'none', { s: BR, w: 6 });
        b.path(b.P().M(14, -6).L(26, 4).L(32, -10).Z(), BR, { s: BR, w: 3 });
        break;
      case 'worm':
        b.path(b.P().M(-26, 10).Q(-18, -14, -4, 4).Q(8, 20, 20, -2), 'none', { s: '#8a2a44', w: 15 });
        b.path(b.P().M(-26, 10).Q(-18, -14, -4, 4).Q(8, 20, 20, -2), 'none', { s: '#f28da0', w: 11 });
        b.circle(22, -4, 2, '#3a1a22');
        break;
      case 'sun':
        for (i = 0; i < 8; i++) { var aa = i * 45 * D2R; b.line([[Math.cos(aa) * 20, Math.sin(aa) * 20], [Math.cos(aa) * 28, Math.sin(aa) * 28]], '#f5a914', 5); }
        b.circle(0, 0, 15, b.lin(['#ffe36a', '#f5b417']), { s: '#c88a0a', w: 3 });
        break;
      default:
        b.circle(0, 0, 20, BR);
    }
    return b.done({ box: [-40, -40, 40, 40], pad: 10 });
  }
  function sSeedbagInner(b) {
    var g = b.lin([[0, '#efd7a4'], [1, '#c8a46a']], 0, 0, 1, 0.4);
    b.path(b.P().M(-12, 0).Q(-15, -14, -10, -24).L(-7, -27).Q(0, -24, 7, -27).L(10, -24).Q(15, -14, 12, 0).Q(0, 3, -12, 0).Z(), g, { s: BR, w: 2.2 });
    b.ell(0, -27, 9, 2.4, '#6a4a24');
    b.line([[-9, -24], [9, -24]], '#b4442e', 1.8);
    b.line([[0, -6], [0, -14]], '#3a8a2c', 1.6); leafShape(b, 0, -13, 6, 2.6, -150, '#4fa63a'); leafShape(b, 0, -13, 6, 2.6, -30, '#6cc04a');
  }

  /* ---------- varer (64x64, anker i midten) ---------- */
  function sItem(p) {
    var k = p.kind || 'coin', b = new B('item' + stab(p)), i, r = rng('item' + k);
    switch (k) {
      case 'coin': coin(b, 0, 0, 24); break;
      case 'kloeverblad': fourLeaf(b, 0, -3, 24); break;
      case 'kloever':
        b.push({ s: 2.4, y: 6 });
        b.line([[0, 6], [0, -6]], '#3d8a30', 1.2); b.line([[0, 6], [5, -1]], '#3d8a30', 1);
        trefoil(b, 6, -2, 5.5, '#5cb646', r);
        cloverHead(b, -1, -9, 6, '#f39ab9');
        b.pop();
        break;
      case 'ribs': case 'solbaer': case 'stikkelsbaer': case 'hindbaer':
        b.push({ s: 2.2 });
        if (k === 'ribs' || k === 'solbaer') { b.line([[0, -11], [1, 9]], '#5a7a2a', 0.9); for (i = 0; i < 6; i++) berry(b, (i % 2 ? 2.4 : -2.4), -7 + i * 3.4, k, 2.6); }
        else { berry(b, -4, 2, k, 4.2); berry(b, 5, 3, k, 4); berry(b, 0, -5, k, 4.2); }
        b.pop();
        break;
      case 'spelt':
      case 'korn':
        for (i = -3; i <= 3; i++) {
          var ang = i * 9;
          b.line([[i * 1.2, 22], [Math.sin(ang * D2R) * 22, -4]], '#c8962e', 2);
          wheatEar(b, Math.sin(ang * D2R) * 24, 2 - Math.cos(ang * D2R) * 6, 16, '#f2c24a', ang);
        }
        b.rect(-7, 4, 14, 6, 2, '#b4442e');
        break;
      case 'kartoffel':
        [[-10, 6, 12, 9, -10], [10, 7, 11, 8.5, 15], [0, -6, 12, 9.5, 5]].forEach(function (q) {
          b.ell(q[0], q[1], q[2], q[3], b.rad([[0, '#f0cc84'], [0.7, '#d9a95e'], [1, '#a8783a']], 0.4, 0.35, 0.75), { rot: q[4], s: '#8a5a2a', w: 1.2 });
          b.circle(q[0] - 4, q[1] - 2, 0.9, '#8a5a2a'); b.circle(q[0] + 3, q[1] + 2, 0.9, '#8a5a2a');
        });
        break;
      case 'gulerod':
        [[-8, 0, -14], [8, 2, 14]].forEach(function (q) {
          b.push({ x: q[0], y: q[1], rot: q[2] });
          b.path(b.P().M(-6, -12).Q(-7, 6, 0, 26).Q(7, 6, 6, -12).Q(0, -15, -6, -12).Z(), b.lin(['#ffa848', '#e87418'], 0, 0, 1, 0), { s: '#a84e12', w: 1.2 });
          [-4, 3, 9].forEach(function (yy) { b.line([[-4, yy], [-1, yy + 1]], '#b85a18', 1); });
          [-3, 0, 3].forEach(function (xx) { b.path(b.P().M(xx * 0.5, -13).Q(xx * 2, -24, xx * 3.5, -32), 'none', { s: '#3f9a30', w: 2.2 }); });
          b.pop();
        });
        break;
      case 'loeg':
        [[-8, 4, '#d8a24a'], [8, 6, '#a8304a']].forEach(function (q) {
          b.path(b.P().M(q[0], q[1] - 20).Q(q[0] - 15, q[1] - 6, q[0] - 11, q[1] + 8).Q(q[0], q[1] + 16, q[0] + 11, q[1] + 8).Q(q[0] + 15, q[1] - 6, q[0], q[1] - 20).Z(), b.rad([[0, shade(q[2], 0.45)], [0.7, q[2]], [1, shade(q[2], -0.3)]], 0.4, 0.3, 0.8), { s: shade(q[2], -0.5), w: 1.2 });
          b.path(b.P().M(q[0] - 4, q[1] - 12).Q(q[0] - 7, q[1], q[0] - 3, q[1] + 10), 'none', { s: shade(q[2], -0.25), w: 1 });
          b.path(b.P().M(q[0], q[1] - 20).Q(q[0] + 2, q[1] - 26, q[0] - 1, q[1] - 30), 'none', { s: '#8a6a2a', w: 1.8 });
        });
        break;
      case 'tomat':
        [[-9, 6, 12], [9, 8, 11], [0, -6, 12]].forEach(function (q) {
          b.circle(q[0], q[1], q[2], b.rad([[0, '#ff8a6a'], [0.65, '#e0302a'], [1, '#a01818']], 0.38, 0.32, 0.8), { s: '#701010', w: 1.2 });
          b.circle(q[0] - q[2] * 0.35, q[1] - q[2] * 0.35, q[2] * 0.22, '#ffffff', { op: 0.45 });
          for (var m2 = 0; m2 < 5; m2++) { var ma2 = (m2 * 72 - 90) * D2R; leafShape(b, q[0], q[1] - q[2] + 1, 6, 2.2, m2 * 72 - 90, '#3e9a2e'); }
        });
        break;
      case 'kaal':
        for (i = 0; i < 6; i++) leafShape(b, 0, 4, 24, 11, -180 + i * 36, b.lin(['#9ad4b4', '#4a8a72']), { s: '#3a6a5a', w: 1 });
        b.circle(0, -2, 16, b.rad([[0, '#d8f4e4'], [0.6, '#9ad0b4'], [1, '#4a8a72']], 0.4, 0.35, 0.75), { s: '#3a6a5a', w: 1.2 });
        b.path(b.P().M(-11, -6).Q(0, -15, 11, -6), 'none', { s: '#5a9a80', w: 1.4 });
        b.path(b.P().M(-12, 2).Q(-2, -5, 7, 6), 'none', { s: '#5a9a80', w: 1.4 });
        break;
      case 'blomst':
        [[-10, -8, '#e23b3b'], [9, -12, '#4a7fe0'], [0, -18, '#ffffff'], [-2, -2, '#ffd23a']].forEach(function (q, j) {
          b.line([[0, 22], [q[0], q[1]]], '#3d8a30', 2);
          for (var m = 0; m < 6; m++) { var a = m * 60 * D2R; b.ell(q[0] + Math.cos(a) * 4.5, q[1] + Math.sin(a) * 4.5, 4, 2.8, q[2], { rot: m * 60, s: shade(q[2], -0.3), w: 0.6 }); }
          b.circle(q[0], q[1], 2.6, j === 0 ? '#2a1a1a' : '#f0a020');
        });
        b.path(b.P().M(-8, 12).L(8, 12).L(4, 24).L(-4, 24).Z(), '#d8b878', { s: '#8a6a3a', w: 1 });
        break;
      case 'honningkage':
        /* v0.29b: tre honningkager med hvid glasur og et hjerte */
        [[-12, 8], [12, 8], [0, -6]].forEach(function (q, j) {
          b.ell(q[0], q[1] + 3, 13, 5, '#5a2e14');
          b.ell(q[0], q[1], 13, 9, b.rad([[0, '#c8783a'], [1, '#8a4a1e']], 0.4, 0.35, 0.8), { s: '#5a2e14', w: 0.9 });
          b.path(b.P().M(q[0] - 8, q[1]).Q(q[0] - 4, q[1] - 4, q[0], q[1]).Q(q[0] + 4, q[1] + 4, q[0] + 8, q[1]), 'none', { s: '#fff', w: 1.6 });
          if (j === 2) b.path(b.P().M(q[0], q[1] + 3).L(q[0] - 3.4, q[1] - 0.6).Q(q[0] - 3.4, q[1] - 3.6, q[0], q[1] - 1.6).Q(q[0] + 3.4, q[1] - 3.6, q[0] + 3.4, q[1] - 0.6).Z(), '#e0405a');
        });
        break;
      case 'rotte':
        /* v0.29: rotte og mus (plagen i laden) */
        rotte(b, 0, 16, 1.5, '#8a7464'); rotte(b, 6, -8, 0.9, '#a8988a');
        break;
      case 'regnorm':
        b.path(b.P().M(-22, 10).C(-20, -10, -6, -10, -2, 2).C(2, 14, 14, 14, 20, -6), 'none', { s: '#8a2a44', w: 12 });
        b.path(b.P().M(-22, 10).C(-20, -10, -6, -10, -2, 2).C(2, 14, 14, 14, 20, -6), 'none', { s: '#f28da0', w: 9 });
        b.path(b.P().M(-20, 6).C(-18, -6, -8, -6, -4, 2), 'none', { s: '#ffc4ce', w: 2.5, op: 0.8 });
        b.circle(19, -8, 1.8, '#2a1018'); b.circle(23, -5, 1.8, '#2a1018');
        break;
      case 'aeble':
        b.path(b.P().M(0, -14).C(-10, -22, -24, -14, -22, 2).C(-20, 18, -8, 24, 0, 18).C(8, 24, 20, 18, 22, 2).C(24, -14, 10, -22, 0, -14).Z(),
          b.rad([[0, '#ff8a7a'], [0.6, '#e23b3b'], [1, '#a81e24']], 0.38, 0.32, 0.75), { s: '#7a1418', w: 1.4 });
        b.path(b.P().M(0, -14).Q(1, -20, 3, -24), 'none', { s: '#6a4020', w: 2.4 });
        leafShape(b, 3, -21, 12, 4.5, -20, b.lin(['#8ad45a', '#3e9a2e']), { s: '#2a6a20', w: 0.8 });
        b.ell(-11, -6, 4, 6, '#ffffff', { op: 0.45, rot: 20 });
        break;
      case 'honning':
        b.path(b.P().M(-16, -12).L(16, -12).Q(20, -10, 20, -4).L(20, 16).Q(20, 22, 14, 22).L(-14, 22).Q(-20, 22, -20, 16).L(-20, -4).Q(-20, -10, -16, -12).Z(), b.lin(['#ffd04a', '#e08a10']), { s: '#9a5a08', w: 1.4 });
        b.rect(-12, 0, 24, 13, 3, '#fff8e8', { s: '#c89a40', w: 1 });
        b.ell(0, 6.5, 5, 3.6, '#ffc93c', { s: '#c08a20', w: 0.8 });
        b.path(b.P().M(-19, -12).Q(-22, -18, -14, -20).L(14, -20).Q(22, -18, 19, -12).Q(0, -8, -19, -12).Z(), '#d8383c', { s: '#8a1a1a', w: 1.2 });
        for (i = 0; i < 4; i++) b.circle(-12 + i * 8, -15, 1.4, '#ffffff', { op: 0.8 });
        b.ell(-13, 2, 2.4, 7, '#ffffff', { op: 0.35 });
        break;
      case 'aeg':
        b.ell(0, 2, 15, 19, b.rad([[0, '#fffaf0'], [1, '#e8d0b0']], 0.4, 0.3, 0.8), { s: '#b8946a', w: 1.2 }); break;
      case 'maelk':
        b.path(b.P().M(-12, -8).L(-8, -20).L(8, -20).L(12, -8).L(12, 22).L(-12, 22).Z(), '#ffffff', { s: '#8a9aa8', w: 1.4 });
        b.rect(-12, 0, 24, 12, 0, '#5ab0ff'); b.rect(-9, -24, 18, 5, 2, '#3a7ad8');
        break;
      /* v0.12: forædlede varer */
      case 'mel':
        b.path(b.P().M(-16, -12).Q(-20, 4, -16, 22).L(16, 22).Q(20, 4, 16, -12).Q(10, -20, 0, -16).Q(-10, -20, -16, -12).Z(), b.lin(['#f6ecd6', '#d8c4a0']), { s: '#8a6a42', w: 1.4 });
        b.path(b.P().M(-8, -16).Q(0, -24, 8, -16), 'none', { s: '#8a6a42', w: 2 }); b.circle(-6, -20, 2.5, '#8a6a42'); b.circle(6, -20, 2.5, '#8a6a42');
        b.circle(0, 6, 8, '#ffffff', { op: 0.85 }); wheatEar(b, 0, 10, 12, '#e8b84a', 0);
        break;
      case 'syltetoej_jordbaer': case 'syltetoej_hindbaer': case 'syltetoej_solbaer': case 'ribsgele':
        /* v0.29: et glas syltetøj med rødternet låg og en lille etiket med bærret */
        var jc = (KG.CROPS && KG.CROPS[k] && KG.CROPS[k].farve) || '#d8262e';
        b.ell(0, 22, 20, 5, '#000', { op: 0.12 });
        b.path(b.P().M(-17, -10).Q(-19, 18, -14, 21).L(14, 21).Q(19, 18, 17, -10).Z(), b.lin([shade(jc, 0.25), jc, shade(jc, -0.35)], 0, 0, 1, 0), { s: '#3a2a2a', w: 1.2 });
        b.path(b.P().M(-12, -6).Q(-14, 10, -11, 17), 'none', { s: '#ffffff', w: 2.4, op: 0.45 });
        b.rect(-18, -18, 36, 9, 2, '#f6f0e4', { s: '#7a2a20', w: 1 });
        for (i = 0; i < 6; i++) b.rect(-18 + i * 6, -18 + (i % 2) * 4.5, 6, 4.5, 0, '#d8382e', { op: 0.85 });
        b.path(b.P().M(-18, -9).Q(0, -4, 18, -9), 'none', { s: '#7a2a20', w: 1 });
        b.rect(-10, 1, 20, 12, 2, '#fff6e0', { s: '#8a6a40', w: 0.8 });
        if (k === 'ribsgele' || k === 'syltetoej_solbaer') { for (i = 0; i < 4; i++) b.circle(-5 + i * 3.4, 7 + (i % 2), 1.9, k === 'ribsgele' ? '#e0303a' : '#3a1a3a'); }
        else if (k === 'syltetoej_hindbaer') { b.circle(-3, 7, 3, '#c8245a'); b.circle(3, 7, 3, '#d8306a'); }
        else { b.path(b.P().M(-3, 3).Q(-5, 9, 0, 12).Q(5, 9, 3, 3).Z(), '#e2262e'); b.line([[-2, 3], [2, 3]], '#3e9a2e', 1.4); }
        break;
      case 'broed':
        b.ell(0, 14, 24, 6, '#000', { op: 0.12 });
        b.path(b.P().M(-24, 10).Q(-26, -14, 0, -16).Q(26, -14, 24, 10).Z(), b.lin(['#e8a04a', '#b86a26']), { s: '#6a3a14', w: 1.6 });
        [-12, 0, 12].forEach(function (x) { b.path(b.P().M(x - 5, -6).Q(x, -12, x + 5, -4), 'none', { s: '#f8d8a0', w: 2.4 }); });
        break;
      case 'most':
        b.path(b.P().M(-6, -22).L(6, -22).L(6, -12).Q(14, -8, 14, 0).L(14, 22).L(-14, 22).L(-14, 0).Q(-14, -8, -6, -12).Z(), b.lin(['#f2c24a', '#d89a1e'], 0, 0, 1, 0), { s: '#7a5414', w: 1.4 });
        b.rect(-7, -28, 14, 7, 2, '#c84030'); b.rect(-14, 2, 28, 12, 0, '#fff6e0', { s: '#7a5414', w: 0.8 });
        b.circle(0, 8, 4, '#d8382e'); b.line([[0, 4], [1, 2]], '#5a3a14', 1);
        break;
      case 'smoer':
        b.ell(0, 16, 22, 5, '#000', { op: 0.12 });
        b.path(b.P().M(-20, 6).L(-6, -6).L(22, -2).L(22, 10).L(8, 22).L(-20, 18).Z(), '#f6d860', { s: '#a8862a', w: 1.4 });
        b.path(b.P().M(-20, 6).L(-6, -6).L(22, -2).L(8, 10).Z(), '#fff2a0', { s: '#a8862a', w: 1 });
        b.path(b.P().M(8, 10).L(22, -2).L(22, 10).L(8, 22).Z(), '#e8c440');
        break;
      case 'ost':
        b.ell(0, 16, 24, 5, '#000', { op: 0.12 });
        b.path(b.P().M(-22, 14).L(-22, -2).L(20, -14).L(24, 2).L(24, 14).Z(), b.lin(['#ffd650', '#f0b020']), { s: '#9a6a10', w: 1.4 });
        b.path(b.P().M(-22, -2).L(20, -14).L(24, 2).L(-22, 2).Z(), '#ffe680', { s: '#9a6a10', w: 1 });
        [[-10, 8, 3.4], [4, 6, 2.6], [14, 10, 3], [-2, 11, 1.8]].forEach(function (q) { b.circle(q[0], q[1], q[2], '#e0a01a'); });
        break;
      case 'bacon':
        /* v0.28: to skiver bacon */
        b.ell(0, 16, 22, 5, '#000', { op: 0.12 });
        [[-4, -6], [4, 6]].forEach(function (o2) {
          b.path(b.P().M(-22 + o2[0], -2 + o2[1]).Q(-11 + o2[0], -10 + o2[1], 0 + o2[0], -2 + o2[1]).Q(11 + o2[0], 6 + o2[1], 22 + o2[0], -2 + o2[1]).L(22 + o2[0], 6 + o2[1]).Q(11 + o2[0], 14 + o2[1], 0 + o2[0], 6 + o2[1]).Q(-11 + o2[0], -2 + o2[1], -22 + o2[0], 6 + o2[1]).Z(), '#d8564a', { s: '#7a2a20', w: 1.2 });
          b.path(b.P().M(-20 + o2[0], 1 + o2[1]).Q(-11 + o2[0], -6 + o2[1], 0 + o2[0], 1 + o2[1]).Q(11 + o2[0], 9 + o2[1], 20 + o2[0], 1 + o2[1]), 'none', { s: '#fbe0d0', w: 2.2 });
        });
        break;
      case 'uld':
        for (i = 0; i < 9; i++) { var ua = i / 9 * Math.PI * 2; b.circle(Math.cos(ua) * 12, Math.sin(ua) * 10, 9, '#fbf7ef', { s: '#c8c0b0', w: 1 }); }
        b.circle(0, 0, 13, '#ffffff');
        b.path(b.P().M(-8, -2).Q(0, -8, 8, -2).Q(0, 4, -8, -2), 'none', { s: '#d8d0c0', w: 1.4 });
        break;
      case 'regntoej':
        b.push({ y: 30, s: 1.25 });
        var yc = '#ffcf2e', yo = shade(yc, -0.45);
        b.path(b.P().M(-10, -42).L(-22, -36).L(-26, -14).L(-18, -11).L(-15, -24).L(-16, 0).L(16, 0).L(15, -24).L(18, -11).L(26, -14).L(22, -36).L(10, -42).Q(0, -36, -10, -42).Z(),
          b.lin([shade(yc, 0.2), shade(yc, -0.1)], 0, 0, 1, 0.4), { s: yo, w: 1.4 });
        b.path(b.P().M(-10, -42).Q(0, -34, 10, -42).L(7, -46).Q(0, -41, -7, -46).Z(), shade(yc, -0.15), { s: yo, w: 1 });
        b.line([[0, -38], [0, -1]], yo, 1);
        [-32, -22, -12].forEach(function (y) { b.rect(1.6, y - 1.2, 4.5, 2.4, 1.2, '#8a5a20'); });
        b.rect(-13, -14, 8, 6, 1.5, shade(yc, -0.08), { s: yo, w: 0.8 });
        b.pop();
        break;
      case 'biavler':
        b.push({ y: 74, s: 0.82 });
        b.ell(0, -84, 19, 18, '#f6f4ec', { s: '#b8b4a8', w: 1.2 });
        hatDraw(b, { hat: 'biavler' });
        b.pop();
        break;
      case 'jordbaer':
        [[-9, 4, -14], [9, 6, 12], [0, -4, 0]].forEach(function (q) {
          b.push({ x: q[0], y: q[1], rot: q[2] });
          b.path(b.P().M(-11, -8).Q(-13, 8, 0, 18).Q(13, 8, 11, -8).Q(0, -14, -11, -8).Z(), b.rad([[0, '#ff8a7a'], [0.6, '#e2262e'], [1, '#a8141c']], 0.38, 0.3, 0.8), { s: '#7a0a10', w: 1.2 });
          [[-5, -2], [4, -3], [0, 4], [-4, 8], [5, 7], [0, 12]].forEach(function (d) { b.ell(d[0], d[1], 0.9, 1.4, '#ffe27a'); });
          b.path(b.P().M(-10, -9).L(-3, -6).L(0, -12).L(3, -6).L(10, -9).L(4, -13).L(0, -17).L(-4, -13).Z(), '#3e9a2e', { s: '#2a6a20', w: 0.8 });
          b.ell(-5, -3, 2.4, 4, '#ffffff', { op: 0.4, rot: 20 });
          b.pop();
        });
        break;
      case 'bog':
        b.path(b.P().M(-24, -16).Q(-12, -22, 0, -14).L(0, 22).Q(-12, 14, -24, 20).Z(), b.lin(['#5ab04a', '#2f7a2a']), { s: '#1f4f1a', w: 1.4 });
        b.path(b.P().M(24, -16).Q(12, -22, 0, -14).L(0, 22).Q(12, 14, 24, 20).Z(), b.lin(['#6cc04a', '#3e8a30']), { s: '#1f4f1a', w: 1.4 });
        b.path(b.P().M(-20, -12).Q(-10, -17, -2, -11).L(-2, 16).Q(-10, 11, -20, 15).Z(), '#fff8e8');
        b.path(b.P().M(20, -12).Q(10, -17, 2, -11).L(2, 16).Q(10, 11, 20, 15).Z(), '#fff8e8');
        fourLeaf(b, 11, 2, 9);
        break;
      case 'regnsky':
        for (i = 0; i < 5; i++) { var dx = -14 + i * 7; b.path(b.P().M(dx, 8 + (i % 2) * 4).Q(dx - 3, 15 + (i % 2) * 4, dx, 18 + (i % 2) * 4).Q(dx + 3, 15 + (i % 2) * 4, dx, 8 + (i % 2) * 4).Z(), '#3a8ae8', { s: '#1e5aa8', w: 0.8 }); }
        b.path(b.P().M(-22, 4).Q(-28, -6, -18, -10).Q(-16, -22, -4, -18).Q(4, -28, 14, -18).Q(26, -18, 22, -6).Q(28, 2, 18, 4).Z(), b.lin(['#ffffff', '#c8d8e8']), { s: '#5a7a98', w: 1.8 });
        b.ell(-8, -12, 6, 3, '#ffffff', { op: 0.8 });
        break;
      case 'kasse':
        [[-10, -6, 8, 6, -10], [8, -7, 8, 6, 12], [0, -12, 8.5, 6.5, 0], [-3, -3, 7, 5, 5]].forEach(function (q) {
          b.ell(q[0], q[1], q[2], q[3], b.rad([[0, '#f0cc84'], [0.7, '#d9a95e'], [1, '#a8783a']], 0.4, 0.35, 0.75), { rot: q[4], s: '#8a5a2a', w: 1 });
        });
        b.rect(-22, -4, 44, 26, 3, b.lin(['#d8a468', '#9a6634']), { s: '#6a4020', w: 1.6 });
        b.line([[-22, 5], [22, 5]], '#7a4a24', 1.2); b.line([[-22, 13], [22, 13]], '#7a4a24', 1.2);
        b.rect(-6, 2, 12, 8, 2, '#fff6e0', { s: '#8a5a2a', w: 1 });
        break;
      case 'kompost': case 'compost':
        b.push({ s: 1.1, y: 8 }); var cs = sCompost({}); b.pop();
        b.o.push('<g transform="translate(0 8) scale(1.1)">' + cs.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>');
        break;
      default: coin(b, 0, 0, 24);
    }
    return b.done({ box: [-32, -32, 32, 32], pad: 2 });
  }

  /* ---------- faneikoner til figurbyggeren ---------- */
  function sTab(p) {
    var k = p.kind || 'hud', b = new B('tab' + stab(p));
    var L = Object.assign({}, LOOK0, p.look || {});
    switch (k) {
      case 'hud':
        var sk = skinOf(L);
        b.circle(0, 0, 26, b.rad([[0, shade(sk[0], 0.12)], [1, sk[1]]], 0.4, 0.35, 0.75), { s: shade(sk[1], -0.35), w: 2 });
        b.circle(-9, -3, 3, '#3a2216'); b.circle(9, -3, 3, '#3a2216');
        b.path(b.P().M(-8, 8).Q(0, 15, 8, 8), 'none', { s: '#3a2216', w: 2.5 });
        b.ell(-15, 6, 5, 3, '#ff8a8a', { op: 0.5 }); b.ell(15, 6, 5, 3, '#ff8a8a', { op: 0.5 });
        break;
      case 'haar':
        b.push({ y: 84 * 0.9 + 4, s: 0.9 }); hairBack(b, { hair: '#7a4a2a', style: 'kroeller' });
        b.ell(0, -84, 22, 21, '#ffd9b8', { s: '#b07a5a', w: 1.2 }); hairFront(b, { hair: '#7a4a2a', style: 'kroeller' }); b.pop();
        break;
      case 'hat':
        b.push({ y: 92, s: 0.85 }); hatDraw(b, { hat: 'straahat' }); b.pop(); break;
      case 'troeje':
        b.push({ y: 16, s: 1.2 }); var sh = '#5cb646', ol = shade(sh, -0.45);
        b.path(b.P().M(-10, -30).L(-22, -24).L(-26, -12).L(-18, -9).L(-15, -16).L(-15, 0).L(15, 0).L(15, -16).L(18, -9).L(26, -12).L(22, -24).L(10, -30).Q(0, -24, -10, -30).Z(), b.lin([shade(sh, 0.2), shade(sh, -0.1)]), { s: ol, w: 1.5 });
        b.pop(); break;
      case 'overalls':
        b.push({ y: 24, s: 1.1 }); var c = '#4a7fd4';
        b.line([[-8, -40], [-11, -48]], c, 3.4); b.line([[8, -40], [11, -48]], c, 3.4);
        b.path(b.P().M(-10, -41).L(10, -41).L(11, -26).L(14, -26).L(13.5, 0).L(2, 0).L(1, -12).L(-1, -12).L(-2, 0).L(-13.5, 0).L(-14, -26).L(-11, -26).Z(), b.lin([shade(c, 0.18), shade(c, -0.12)], 0, 0, 1, 0), { s: shade(c, -0.45), w: 1.3 });
        b.rect(-5.5, -37, 11, 8, 2, shade(c, -0.12));
        b.pop(); break;
      case 'stoevler':
        b.push({ y: 14, s: 1.6 });
        var bc = '#f2c42e';
        b.path(b.P().M(-8, -20).L(4, -20).L(4.5, -5).Q(13, -5, 13, -1.5).Q(12, 0.5, 4, 0.5).L(-8, 0.5).Q(-9, -2, -8.5, -5).Z(), b.lin([shade(bc, 0.2), shade(bc, -0.12)], 0, 0, 1, 0), { s: shade(bc, -0.45), w: 1.2 });
        b.pop(); break;
      case 'stjerne': case 'outfit':
        b.push({ s: 0.85 }); var sp = [];
        for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * D2R, rr = i % 2 ? 12 : 28; sp.push([Math.cos(a) * rr, Math.sin(a) * rr + 2]); }
        b.blob(sp, b.lin(['#ffe36a', '#f5a914']), { s: '#b8740a', w: 3.5 }, 0.25);
        b.pop(); break;
    }
    return b.done({ box: [-32, -32, 32, 32], pad: 2 });
  }


  /* pynt til gården (v0.7): kind krukker, skraemsel, fuglebad, baenk */
  function sPynt(p) {
    var k = p.kind || 'krukker', b = new B('pynt' + stab(p)), snow = !!p.snow, i;
    if (k === 'krukker') {
      b.shadow(2, 1, 30, 7, 0.3);
      [[-16, 0, 1, '#e0402a'], [14, 2, 0.85, '#f2c450'], [-1, 6, 0.95, '#c060d0']].forEach(function (q) {
        var x = q[0], y = q[1], s = q[2], fl = q[3];
        for (i = 0; i < 5; i++) { var a = -1.2 + i * 0.6; b.line([[x, y - 18 * s], [x + Math.sin(a) * 9 * s, y - (28 + (i % 2) * 6) * s]], '#4a9a34', 1.6); }
        for (i = 0; i < 4; i++) { var cx = x + (i - 1.5) * 5 * s, cy = y - (30 + (i % 2) * 5) * s; [0, 1, 2, 3, 4].forEach(function (j) { var a2 = j / 5 * Math.PI * 2; b.circle(cx + Math.cos(a2) * 2.6 * s, cy + Math.sin(a2) * 2.6 * s, 2.2 * s, fl); }); b.circle(cx, cy, 1.5 * s, '#ffe07a'); }
        b.path(b.P().M(x - 10 * s, y - 18 * s).L(x + 10 * s, y - 18 * s).L(x + 7 * s, y).L(x - 7 * s, y).Z(), b.lin(['#e0885a', '#a8502a'], 0, 0, 1, 0));
        b.rect(x - 11.5 * s, y - 21 * s, 23 * s, 5 * s, 1.5, '#c86a3a');
        if (snow) b.ell(x, y - 21 * s, 11 * s, 2.4 * s, '#fff');
      });
    } else if (k === 'skraemsel') {
      b.shadow(1, 1, 16, 5, 0.3);
      b.rect(-2, -62, 4, 62, 1, '#7a4a24');
      b.rect(-26, -46, 52, 4, 1.5, '#7a4a24');
      for (i = 0; i < 4; i++) { b.line([[-26, -44], [-31 - i, -38 + i * 3]], '#e8c050', 1.6); b.line([[26, -44], [31 + i, -38 + i * 3]], '#e8c050', 1.6); }
      b.path(b.P().M(-14, -50).L(14, -50).L(17, -20).L(-17, -20).Z(), b.lin(['#d84a3a', '#a83028'], 0, 0, 1, 0));
      b.line([[-14, -40], [14, -40]], '#f2d2c0', 1.2); b.line([[-15, -30], [15, -30]], '#f2d2c0', 1.2); b.line([[-4, -50], [-4, -20]], '#f2d2c0', 1.2); b.line([[6, -50], [6, -20]], '#f2d2c0', 1.2);
      b.path(b.P().M(-14, -50).L(-24, -47).L(-24, -43).L(-14, -44).Z(), '#c03a30'); b.path(b.P().M(14, -50).L(24, -47).L(24, -43).L(14, -44).Z(), '#c03a30');
      b.circle(0, -60, 9, b.rad([[0, '#f6e2b0'], [1, '#d8b070']], 0.4, 0.35, 0.7));
      b.circle(-3, -61, 1.2, '#3a2010'); b.circle(3, -61, 1.2, '#3a2010'); b.curve([[-3, -56], [0, -54], [3, -56]], '#7a4a24', 1);
      b.ell(0, -67, 16, 3.2, snow ? '#fff' : '#e8c050'); b.path(b.P().M(-8, -67).Q(-7, -78, 0, -78).Q(7, -78, 8, -67).Z(), snow ? '#f4f8fc' : '#f0cc5a'); b.rect(-8, -70, 16, 2.4, 0, '#d84a3a');
    } else if (k === 'fuglebad') {
      b.shadow(1, 1, 18, 6, 0.3);
      b.path(b.P().M(-5, -26).L(5, -26).L(8, 0).L(-8, 0).Z(), b.lin(['#d8d2c4', '#9a9484'], 0, 0, 1, 0));
      b.ell(0, -28, 20, 6, '#b8b2a4'); b.ell(0, -30, 18, 5, snow ? '#e8f0f8' : '#7cc8ea'); if (!snow) b.ell(-5, -31, 6, 1.2, '#fff', { op: 0.6 });
      b.ell(9, -36, 5, 3.6, '#7a5a3a'); b.circle(13, -40, 3, '#7a5a3a'); b.path(b.P().M(15.5, -40.5).L(19, -39.5).L(15.5, -38.8).Z(), '#f0a030'); b.circle(13.6, -41, 0.7, '#111'); b.ell(8, -35, 3, 2, '#e8c890');
      b.path(b.P().M(4, -36).L(-1, -38).L(5, -34).Z(), '#5a3a22');
    } else if (k === 'baenk') {
      b.shadow(2, 1, 30, 6, 0.3);
      [-20, 18].forEach(function (x) { b.rect(x, -16, 4, 16, 1, '#6a3f22'); });
      b.path(b.P().M(-26, -18).L(26, -18).L(28, -14).L(-24, -14).Z(), b.lin(['#c8945a', '#9a6838']));
      b.rect(-26, -21, 52, 4, 1.5, '#b07a44');
      [-22, 20].forEach(function (x) { b.rect(x, -40, 4, 22, 1, '#6a3f22'); });
      b.rect(-25, -38, 52, 5, 1.5, '#b88450'); b.rect(-25, -30, 52, 5, 1.5, '#a87440');
      if (snow) { b.rect(-26, -23, 52, 3, 1.5, '#fff'); b.rect(-25, -40, 52, 2.6, 1.3, '#fff'); }
    } else if (k === 'stakit') {
      /* v0.29: hvidt stakit, skråt som gården (går ned mod højre) */
      b.shadow(4, 4, 44, 6, 0.22);
      var sp = function (t) { return [-40 + 80 * t, -20 + 40 * t]; };
      for (i = 0; i <= 10; i++) { var q = sp(i / 10); b.path(b.P().M(q[0] - 2.2, q[1]).L(q[0] - 2.2, q[1] - 22).L(q[0], q[1] - 26).L(q[0] + 2.2, q[1] - 22).L(q[0] + 2.2, q[1]).Z(), b.lin(['#ffffff', '#dcd6cc'], 0, 0, 1, 0), { s: '#a8a090', w: 0.6 }); }
      [8, 18].forEach(function (z) { var a0 = sp(0), a1 = sp(1); b.line([[a0[0], a0[1] - z], [a1[0], a1[1] - z]], '#f4f0e8', 2.2, { op: 0.95 }); });
      if (snow) for (i = 0; i <= 10; i++) { var q2 = sp(i / 10); b.ell(q2[0], q2[1] - 25, 2.6, 1.2, '#fff'); }
    } else if (k === 'rosenbue') {
      /* v0.29: hvid bue med klatreroser */
      b.shadow(1, 1, 26, 6, 0.28);
      [-18, 18].forEach(function (x) { b.rect(x - 2, -44, 4, 44, 1, '#f4f0e8', { s: '#a8a090', w: 0.6 }); });
      b.path(b.P().M(-20, -44).Q(-20, -66, 0, -66).Q(20, -66, 20, -44), 'none', { s: '#a8a090', w: 5 });
      b.path(b.P().M(-20, -44).Q(-20, -66, 0, -66).Q(20, -66, 20, -44), 'none', { s: '#f4f0e8', w: 3.6 });
      var rr = rng('rosenbue');
      for (i = 0; i < 26; i++) {
        var t2 = i / 25, a3 = Math.PI * (1 - t2), x3 = t2 < 0.2 ? -19 : t2 > 0.8 ? 19 : Math.cos(a3) * 20, y3 = t2 < 0.2 ? -8 - t2 * 180 : t2 > 0.8 ? -8 - (1 - t2) * 180 : -44 - Math.sin(a3) * 22 + (t2 < 0.5 ? 0 : 0);
        b.ell(x3 + (rr() - 0.5) * 6, y3 + (rr() - 0.5) * 4, 3.4, 2.4, rr() < 0.5 ? '#4a9a34' : '#3a8028', { rot: rr() * 180 });
        if (i % 2 === 0) { b.circle(x3 + (rr() - 0.5) * 5, y3 + (rr() - 0.5) * 4, 2.3, rr() < 0.5 ? '#e0405a' : '#f27a90'); }
      }
      if (snow) b.path(b.P().M(-20, -46).Q(-20, -68, 0, -68).Q(20, -68, 20, -46), 'none', { s: '#fff', w: 2 });
    } else if (k === 'hundehus') {
      /* v0.29: rødt hundehus med navneskilt */
      b.shadow(2, 1, 26, 7, 0.3);
      b.path(b.P().M(-20, 0).L(-20, -22).L(4, -10).L(4, 12).Z(), b.lin(['#c83a34', '#9a2a26']), { s: '#6a1a16', w: 0.8 });
      b.path(b.P().M(4, 12).L(4, -10).L(22, -19).L(22, 3).Z(), b.lin(['#e04a40', '#b8342e']), { s: '#6a1a16', w: 0.8 });
      b.path(b.P().M(8, 6).L(8, -3).Q(13, -9, 18, -6).L(18, 1).Z(), '#3a2016');
      b.path(b.P().M(-23, -21).L(-6, -36).L(8, -10).L(4, -8).Z(), snow ? '#f4f8fc' : '#6a6460', { s: '#3a3430', w: 0.8 });
      b.path(b.P().M(-6, -36).L(25, -21).L(22, -18).L(8, -10).Z(), snow ? '#e4ecf4' : '#857e78', { s: '#3a3430', w: 0.8 });
      b.rect(-15, -15, 12, 5, 1, '#f6e2b0', { s: '#8a6a3a', w: 0.5 });
      b.circle(-1, 9, 3, '#d8d0c0', { s: '#8a8070', w: 0.6 });
    }
    return b.done({ flip: !!p.flip });
  }


  /* and til den lille sø (v0.9): gråand, hannen med grønt hoved */
  function sDuck(p) {
    var b = new B('duck' + stab(p)), hun = (p.seed || 0) % 3 === 2;
    b.ell(0, 2, 22, 5, '#3a8ec4', { op: 0.5 });
    b.path(b.P().M(-20, -4).Q(-22, -18, -4, -18).L(12, -16).Q(20, -14, 18, -4).Q(10, 4, -12, 3).Q(-19, 2, -20, -4).Z(), hun ? b.lin(['#b88a5a', '#8a6038']) : b.lin(['#d8d2c8', '#a8a29a']));
    b.path(b.P().M(-20, -6).L(-28, -12).L(-22, -2).Z(), hun ? '#7a5030' : '#2a2a2a');
    b.path(b.P().M(-8, -14).Q(2, -20, 10, -12).Q(2, -8, -8, -10).Z(), hun ? '#9a7048' : '#8a6a52');
    if (!hun) b.rect(-2, -12, 8, 3, 1.5, '#3060c0');
    b.rect(10, -28, 5, 14, 2.5, hun ? '#a07850' : '#f4f4f0');
    b.circle(14, -32, 8, hun ? '#a07850' : b.lin(['#2a8a4a', '#145a2c']));
    b.path(b.P().M(20, -34).Q(30, -33, 30, -30).Q(26, -28, 20, -29).Z(), '#f0b030');
    b.circle(16, -34, 1.6, '#111');
    if (p.nisse) nisseHue(b, 13, -39, 0.6, -1);
    return b.done({ flip: !!p.flip });
  }


  /* gårdnissen, der løber rundt på gården i december (v0.11). p.step 0..3 giver gang */
  function sNisse(p) {
    var b = new B('nisse' + stab(p)), st = (p.step || 0) % 4, ben = [0, 3, 0, -3][st], ol = '#3a2418';
    b.shadow(0, 1, 12, 3.5, 0.3);
    b.rect(-6 + ben * 0.6, -12, 5, 11, 2, '#3a5a8a', { s: ol, w: 0.8 }); b.rect(1 - ben * 0.6, -12, 5, 11, 2, '#3a5a8a', { s: ol, w: 0.8 });
    b.ell(-3.5 + ben * 0.6, -1, 4.5, 2.4, '#4a2a18'); b.ell(3.5 - ben * 0.6, -1, 4.5, 2.4, '#4a2a18');
    b.path(b.P().M(-10, -11).Q(-11, -30, 0, -31).Q(11, -30, 10, -11).Z(), b.lin(['#7a8a96', '#5a6874']), { s: ol, w: 0.9 });
    b.rect(-10, -14, 20, 3, 1.5, '#4a2a18');
    b.circle(0, -37, 8, '#f6d2b4', { s: ol, w: 0.8 });
    b.path(b.P().M(-7, -35).Q(-6, -24, 0, -22).Q(6, -24, 7, -35).Q(0, -31, -7, -35).Z(), '#fbf7ef', { s: '#c8c0b4', w: 0.6 });
    b.circle(-2.6, -38.5, 1, '#1e1612'); b.circle(2.6, -38.5, 1, '#1e1612'); b.circle(0, -35.6, 1.8, '#f0a090');
    b.ell(-5, -33, 2, 1.2, '#f4a0a0', { op: 0.6 }); b.ell(5, -33, 2, 1.2, '#f4a0a0', { op: 0.6 });
    nisseHue(b, 0, -43, 1.0, 1);
    return b.done({ flip: !!p.flip });
  }


  /* ---------- v0.12: bygninger på Gården, nye dyr ---------- */
  /* et lille hus set skråt: venstre væg wl lang, højre væg wr lang, vægge h høje, saddeltag rh højt.
     o = { wall, wall2, roof, roof2, ol, door, win } */
  function isoHus(b, wl, wr, h, rh, o) {
    var F = [0, 0], L = [-wl, -wl / 2], R = [wr, -wr / 2], Bk = [wr - wl, -(wl + wr) / 2];
    var up = function (q, d) { return [q[0], q[1] - d]; }, mid = function (a, c) { return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; };
    var F1 = up(F, h), L1 = up(L, h), R1 = up(R, h), B1 = up(Bk, h), M1 = up(mid(F1, R1), rh), M2 = up(mid(L1, B1), rh), ol = o.ol || '#4a2c18';
    b.shadow(wr * 0.3 - wl * 0.3, 2, (wl + wr) * 0.62, (wl + wr) * 0.18, 0.3);
    b.poly([F, L, L1, F1], b.lin([o.wall, shade(o.wall, -0.12)], 0, 0, 1, 0), { s: ol, w: 1.1 });
    b.poly([F, R, R1, F1], o.wall2 || shade(o.wall, -0.2), { s: ol, w: 1.1 });
    b.poly([F1, R1, M1], o.wall2 || shade(o.wall, -0.2), { s: ol, w: 1.1 });
    b.poly([R1, B1, M2, M1], o.roof2 || shade(o.roof, -0.25), { s: ol, w: 1.1 });
    b.poly([F1, L1, M2, M1], b.lin([shade(o.roof, 0.12), o.roof]), { s: ol, w: 1.2 });
    if (o.door !== false) { var d0 = 0.32, d1 = 0.62, dh = Math.min(h * 0.72, 22); b.poly([[R[0] * d0, R[1] * d0], [R[0] * d1, R[1] * d1], [R[0] * d1, R[1] * d1 - dh], [R[0] * d0, R[1] * d0 - dh]], o.door || '#5a3a20', { s: ol, w: 0.9 }); }
    if (o.win !== false) { var w0 = 0.3, w1 = 0.6, wy = h * 0.35, wh = h * 0.32; b.poly([[L[0] * w0, L[1] * w0 - wy], [L[0] * w1, L[1] * w1 - wy], [L[0] * w1, L[1] * w1 - wy - wh], [L[0] * w0, L[1] * w0 - wy - wh]], o.win || '#bfe4f6', { s: ol, w: 0.9 }); }
    return { F1: F1, L1: L1, R1: R1, M1: M1, M2: M2 };
  }
  /* slidt: farverne trækkes mod gråbrun */
  function slid(c, f) { return mix(c, '#8a8070', f); }
  /* ukrudt og en løs planke foran et slidt hus */
  function ruinPynt(b, w) {
    b.poly([[-w * 0.5, 6], [w * 0.2, -2], [w * 0.22, 1], [-w * 0.48, 9]], '#8a6a4a', { s: '#4a3420', w: 0.8 });
    [-w * 0.6, -w * 0.1, w * 0.45].forEach(function (x, i) { for (var j = 0; j < 4; j++) b.path(b.P().M(x + j * 2, 2).Q(x + j * 2 + (j - 1.5) * 2, -5, x + j * 2 + (j - 1.5) * 3.5, -9 - (i % 2) * 2), 'none', { s: j % 2 ? '#6a8a3a' : '#7a9a44', w: 1.2 }); });
  }
  function sBygning(p) {
    var k = p.kind || 'vaerksted', b = new B('byg' + stab(p)), q, ruin = !!p.ruin;
    if (k === 'silo') {
      b.shadow(0, 2, 26, 8, 0.3);
      b.path(b.P().M(-18, 0).L(-18, -62).Q(-18, -84, 0, -86).Q(18, -84, 18, -62).L(18, 0).Q(0, 8, -18, 0).Z(), b.lin(['#d8e0e4', '#a8b4bc', '#8a96a0'], 0, 0, 1, 0), { s: '#4a5660', w: 1.3 });
      for (var i = 1; i < 6; i++) b.path(b.P().M(-18, -i * 12).Q(0, -i * 12 + 7, 18, -i * 12), 'none', { s: '#7a8690', w: 1.1 });
      b.path(b.P().M(-18, -62).Q(-18, -84, 0, -86).Q(18, -84, 18, -62).Q(0, -56, -18, -62).Z(), b.lin(['#e8483a', '#b02a22']), { s: '#5a1a14', w: 1.2 });
      b.rect(8, -60, 3, 58, 1, '#5a6670'); for (i = 0; i < 8; i++) b.line([[6, -6 - i * 7], [13, -6 - i * 7]], '#5a6670', 1);
    } else if (k === 'moelle') {
      b.shadow(0, 2, 30, 9, 0.3);
      b.path(b.P().M(-20, 0).L(-13, -58).L(13, -58).L(20, 0).Q(0, 6, -20, 0).Z(), b.lin(ruin ? ['#c8bca4', '#a89a80'] : ['#f4ead8', '#d8c8a8'], 0, 0, 1, 0), { s: '#5a3a20', w: 1.3 });
      b.path(b.P().M(-16, -58).Q(0, -78, 16, -58).Z(), b.lin(ruin ? ['#6a5a4a', '#4a3a2a'] : ['#8a5a34', '#5a3a20']), { s: '#3a2414', w: 1.2 });
      b.path(b.P().M(-5, 0).L(-5, -14).Q(0, -19, 5, -14).L(5, 0).Z(), '#5a3a20'); b.circle(0, -36, 4, ruin ? '#3a3028' : '#bfe4f6', { s: '#5a3a20', w: 0.9 });
      if (ruin) {
        /* revner, plader foran døren og to knækkede vinger */
        b.path(b.P().M(-10, -40).L(-6, -32).L(-9, -24), 'none', { s: '#6a5a4a', w: 1 }); b.path(b.P().M(9, -20).L(5, -12).L(8, -6), 'none', { s: '#6a5a4a', w: 1 });
        b.poly([[-8, -66], [-2, -70], [-1, -64]], '#2a2018');
        b.line([[-7, -12], [7, -4]], '#8a6a4a', 2.4); b.line([[-7, -4], [7, -12]], '#8a6a4a', 2.4);
        b.line([[0, -60], [24, -76]], '#5a3a20', 2.2); b.poly([[6, -64], [22, -75], [26, -69], [10, -58]], '#d8cfc0', { s: '#8a7a6a', w: 0.8 });
        b.line([[0, -60], [-8, -38]], '#5a3a20', 2.2); b.poly([[-2, -54], [-8, -40], [-14, -42], [-7, -56]], '#cfc6b6', { s: '#8a7a6a', w: 0.8 });
        b.circle(0, -60, 3.6, '#3a2414'); ruinPynt(b, 30);
        return b.done({ flip: !!p.flip });
      }
      var rot = ((p.rot || 0) % 6) * 15;
      for (i = 0; i < 4; i++) {
        var a = (rot + i * 90) * Math.PI / 180, cx = 0, cy = -60, ex = cx + Math.cos(a) * 40, ey = cy + Math.sin(a) * 40, nx = -Math.sin(a), ny = Math.cos(a);
        b.line([[cx, cy], [ex, ey]], '#5a3a20', 2.2);
        b.poly([[cx + Math.cos(a) * 10 + nx * 2, cy + Math.sin(a) * 10 + ny * 2], [ex + nx * 2, ey + ny * 2], [ex + nx * 10, ey + ny * 10], [cx + Math.cos(a) * 10 + nx * 8, cy + Math.sin(a) * 10 + ny * 8]], '#fbf7ef', { s: '#8a6a4a', w: 0.8 });
      }
      b.circle(0, -60, 3.6, '#3a2414');
    } else if (k === 'drivhus') {
      /* v0.28: drivhuset. Glasvægge med hvide sprosser, tomatplanter og jordbær indenfor. Ruinen har knuste ruder */
      var gl = ruin ? '#aebcb4' : '#d2f0ec', WL = 36, WR = 30, GH = 24;
      q = isoHus(b, WL, WR, GH, 15, { wall: gl, wall2: shade(gl, -0.1), roof: ruin ? '#bcc6c0' : '#e6fbf8', roof2: ruin ? '#9aa6a0' : '#bfe6e2', ol: '#5a6e68', door: false, win: false });
      var Lp = function (t, z) { return [-WL * t, -WL * t / 2 - z]; }, Rp = function (t, z) { return [WR * t, -WR * t / 2 - z]; };
      if (!ruin) {
        /* planter bag glasset: tomater til venstre, jordbær til højre */
        [0.2, 0.42, 0.64, 0.86].forEach(function (t, j) { var a = Lp(t, 4); b.line([[a[0], a[1]], [a[0], a[1] - 13]], '#3a8a2a', 1.6); b.ell(a[0], a[1] - 12, 4.4, 3.6, '#4aa83a'); b.circle(a[0] - 1.6, a[1] - 7 - (j % 2) * 3, 2.2, '#e23a2a'); b.circle(a[0] + 1.8, a[1] - 4, 1.9, '#f0583a'); });
        [0.25, 0.5, 0.75].forEach(function (t) { var a = Rp(t, 3); b.ell(a[0], a[1] - 3, 4.6, 2.8, '#3e9a32'); b.circle(a[0] + 2, a[1] - 1.6, 1.8, '#e0283a'); b.circle(a[0] - 2.2, a[1] - 1, 1.5, '#e0283a'); });
      }
      /* sprosser */
      for (i = 1; i < 5; i++) { var a1 = Lp(i / 5, 0), a2 = Lp(i / 5, GH); b.line([a1, a2], ruin ? '#8a9690' : '#ffffff', 1.2); }
      for (i = 1; i < 4; i++) { var r1 = Rp(i / 4, 0), r2 = Rp(i / 4, GH); b.line([r1, r2], ruin ? '#8a9690' : '#ffffff', 1.2); }
      b.line([Lp(0, GH * 0.5), Lp(1, GH * 0.5)], ruin ? '#8a9690' : '#ffffff', 1); b.line([Rp(0, GH * 0.5), Rp(1, GH * 0.5)], ruin ? '#8a9690' : '#ffffff', 1);
      /* dør i glas */
      var d0 = Rp(0.38, 0), d1 = Rp(0.62, 0); b.poly([d0, d1, [d1[0], d1[1] - 18], [d0[0], d0[1] - 18]], ruin ? '#8a9690' : '#f4fffd', { s: '#5a6e68', w: 1 });
      if (ruin) {
        /* knuste ruder og ukrudt */
        [[0.3, 8], [0.7, 15], [0.55, 4]].forEach(function (z) { var c0 = Lp(z[0], z[1]); b.poly([[c0[0] - 4, c0[1]], [c0[0] + 1, c0[1] - 5], [c0[0] + 4, c0[1] + 1], [c0[0] - 1, c0[1] + 4]], '#3a4440'); });
        var c1 = Rp(0.8, 14); b.poly([[c1[0] - 3, c1[1]], [c1[0] + 2, c1[1] - 4], [c1[0] + 4, c1[1] + 2]], '#3a4440');
        ruinPynt(b, WL);
      }
    } else if (k === 'faelde') {
      /* feromonfælde: en lille trekantet papfælde på en pind */
      b.shadow(0, 1, 8, 3, 0.25); b.line([[0, 0], [0, -34]], '#7a4a24', 2.2);
      b.poly([[-12, -34], [12, -34], [0, -50]], '#f08a2a', { s: '#8a4a14', w: 1 }); b.poly([[-12, -34], [12, -34], [10, -30], [-10, -30]], '#fbe8c8', { s: '#8a4a14', w: 0.8 });
    } else if (k === 'fuglekasse') {
      b.shadow(0, 1, 8, 3, 0.25); b.rect(-1.5, -34, 3, 34, 1, '#7a4a24');
      b.poly([[-10, -34], [10, -34], [10, -56], [-10, -56]], '#b8844a', { s: '#5a3a20', w: 1 }); b.poly([[-13, -54], [0, -64], [13, -54]], '#6a4a2a', { s: '#3a2414', w: 1 });
      b.circle(0, -46, 3.4, '#2a1a0e'); b.line([[0, -40], [0, -37]], '#5a3a20', 1.6);
      if (p.fugl) { b.circle(6, -60, 4.4, '#f2d24a', { s: '#3a3a2a', w: 0.8 }); b.circle(4, -63, 2.4, '#1e2430'); b.circle(3.4, -62, 1, '#fff'); }
    } else if (k === 'byggeplads') {
      b.shadow(0, 2, 26, 7, 0.25);
      [[-14, 0], [-12, -5], [-10, -10]].forEach(function (q, j) { b.poly([[q[0], q[1]], [q[0] + 30, q[1] - 15], [q[0] + 30, q[1] - 19], [q[0], q[1] - 4]], j % 2 ? '#d8a868' : '#c8945a', { s: '#7a4a24', w: 0.8 }); });
      b.rect(10, -46, 3, 40, 1, '#7a4a24'); b.rect(-2, -54, 28, 16, 3, '#f6c445', { s: '#8a5a10', w: 1 });
      b.line([[2, -46], [22, -46]], '#8a5a10', 1.6);
    } else {
      var C = {
        vaerksted: { wall: '#c8945a', roof: '#7a5a3a', wl: 30, wr: 26, h: 24, rh: 14 },
        mosteri:   { wall: '#8cc068', roof: '#7a4a2a', wl: 30, wr: 28, h: 26, rh: 16 },
        bageri:    { wall: '#f2d48a', roof: '#c8483a', wl: 32, wr: 28, h: 28, rh: 16 },
        mejeri:    { wall: '#f6f4ec', roof: '#3a7ad8', wl: 34, wr: 30, h: 28, rh: 16 },
        syltehus:  { wall: '#f4e2c8', roof: '#b8323a', wl: 28, wr: 24, h: 24, rh: 15 },
        gaardbutik: { wall: '#c8463a', roof: '#4a3a30', wl: 34, wr: 26, h: 24, rh: 14 },
        /* V3.18: sylteriet, ismejeriet og slagterboden (til Gemini har malet dem) */
        sylteri:    { wall: '#efe2c4', roof: '#5f8a3e', wl: 30, wr: 26, h: 25, rh: 15 },
        ismejeri:   { wall: '#fbe2ea', roof: '#4fb6c6', wl: 30, wr: 26, h: 25, rh: 15 },
        slagterbod: { wall: '#f4ece0', roof: '#9a3a32', wl: 30, wr: 24, h: 23, rh: 13 }
      }[k] || { wall: '#c8945a', roof: '#7a5a3a', wl: 30, wr: 26, h: 24, rh: 14 };
      if (ruin) {
        q = isoHus(b, C.wl, C.wr, C.h, C.rh, { wall: slid(C.wall, 0.55), roof: slid(C.roof, 0.6), win: '#3a3028', door: '#3a2a1e' });
        /* huller i taget, brædder for vinduet og en revne */
        var M = function (a2, c2, t2) { return [a2[0] + (c2[0] - a2[0]) * t2, a2[1] + (c2[1] - a2[1]) * t2]; };
        var h1 = M(q.F1, q.M2, 0.35), h2 = M(q.L1, q.M1, 0.55);
        b.poly([[h1[0] - 5, h1[1]], [h1[0] + 2, h1[1] - 4], [h1[0] + 6, h1[1] + 1], [h1[0] - 1, h1[1] + 4]], '#2a2018');
        b.poly([[h2[0] - 4, h2[1] + 1], [h2[0] + 3, h2[1] - 3], [h2[0] + 5, h2[1] + 2], [h2[0] - 2, h2[1] + 4]], '#2a2018');
        var wx = -C.wl * 0.45, wy = C.wl * 0.225 - C.h * 0.5;
        b.line([[wx - 7, wy - 3], [wx + 7, wy - 6]], '#a8845a', 2.2); b.line([[wx - 7, wy + 3], [wx + 7, wy]], '#a8845a', 2.2);
        b.path(b.P().M(C.wr * 0.75, -C.wr * 0.37 - C.h * 0.9).L(C.wr * 0.7, -C.wr * 0.35 - C.h * 0.6).L(C.wr * 0.78, -C.wr * 0.39 - C.h * 0.35), 'none', { s: '#4a3a2a', w: 0.9 });
        ruinPynt(b, C.wl);
        return b.done({ flip: !!p.flip });
      }
      q = isoHus(b, C.wl, C.wr, C.h, C.rh, { wall: C.wall, roof: C.roof });
      if (k === 'bageri') { b.rect(-18, -C.h - 26, 7, 16, 1, '#8a5a3a', { s: '#4a2c18', w: 0.9 }); b.circle(-14, -C.h - 32, 4, '#ffffff', { op: 0.6 }); }
      /* skilt over døren med det, huset laver (v0.13: flyttet ned på væggen) */
      var ex = C.wr * 0.47, ey = -C.wr * 0.235 - Math.min(C.h * 0.72, 22) - 8;
      b.ell(ex, ey, 10, 9, '#fff6e0', { s: '#5a3a20', w: 1.1 });
      if (k === 'mosteri') { b.circle(ex, ey + 1, 5.4, '#d8382e', { s: '#8a1a14', w: 0.6 }); b.line([[ex, ey - 4], [ex + 1, ey - 7]], '#5a3a14', 1.2); leafShape(b, ex + 1, ey - 5, 4, 1.8, -20, '#4a9a30'); }
      else if (k === 'bageri') { b.ell(ex, ey + 1, 7, 4.2, '#d8903a', { s: '#6a3a14', w: 0.8 }); [-3, 0, 3].forEach(function (d) { b.line([[ex + d - 1, ey - 1], [ex + d + 1, ey + 2]], '#f8d8a0', 1); }); }
      else if (k === 'mejeri') { b.rect(ex - 3.5, ey - 6, 7, 12, 1.5, '#ffffff', { s: '#5a6a78', w: 0.9 }); b.rect(ex - 3.5, ey - 1, 7, 3.5, 0, '#5ab0ff'); }
      else if (k === 'syltehus') { b.path(b.P().M(ex - 4, ey - 3).Q(ex - 5, ey + 5, ex - 3, ey + 6).L(ex + 3, ey + 6).Q(ex + 5, ey + 5, ex + 4, ey - 3).Z(), '#d8262e', { s: '#5a1a14', w: 0.6 }); b.rect(ex - 4.5, ey - 6, 9, 3, 0.8, '#f6f0e4', { s: '#7a2a20', w: 0.5 }); }
      else if (k === 'sylteri') {
        /* et glas med grønne agurker på skiltet og to glas på en kasse foran */
        b.rect(ex - 4, ey - 4, 8, 10, 2, '#9ccf6a', { s: '#3a5a20', w: 0.6 }); b.rect(ex - 4.6, ey - 7, 9.2, 3, 0.8, '#f6f0e4', { s: '#6a5a40', w: 0.5 });
        b.ell(ex - 1.2, ey + 1, 1.2, 3, '#4f8a2e'); b.ell(ex + 1.6, ey + 1.4, 1.2, 2.8, '#5a9a34');
        b.rect(-C.wl * 0.62, 3, 13, 6, 1, '#a8743a', { s: '#4a2c18', w: 0.6 });
        [[-C.wl * 0.56, '#8cc85a'], [-C.wl * 0.34, '#f0e6c8']].forEach(function (q2) { b.rect(q2[0] - 2.6, -4, 5.2, 7, 1.4, q2[1], { s: '#4a4a30', w: 0.5 }); b.rect(q2[0] - 3, -5.6, 6, 2, 0.6, '#d8b060', { s: '#6a4a20', w: 0.4 }); });
      }
      else if (k === 'ismejeri') {
        /* en isvaffel på skiltet og en stor is ved døren */
        b.poly([[ex - 3.4, ey - 0.5], [ex + 3.4, ey - 0.5], [ex, ey + 7]], '#e0a85a', { s: '#7a4a20', w: 0.6 });
        b.circle(ex, ey - 2.6, 4, '#ff9ab8', { s: '#b84a6a', w: 0.6 }); b.circle(ex - 1.2, ey - 3.8, 1.1, '#ffffff', { op: 0.7 });
        var ix = -C.wl * 0.5;
        b.poly([[ix - 4, -2], [ix + 4, -2], [ix, 9]], '#e0a85a', { s: '#7a4a20', w: 0.7 });
        b.circle(ix - 2.4, -4.6, 3.6, '#fff4d8', { s: '#b89a5a', w: 0.6 }); b.circle(ix + 2.4, -4.6, 3.6, '#ff9ab8', { s: '#b84a6a', w: 0.6 }); b.circle(ix, -8.4, 3.6, '#c88ad8', { s: '#7a4a8a', w: 0.6 });
      }
      else if (k === 'slagterbod') {
        /* en skinke på skiltet, rød og hvid markise og pølser på en stang */
        b.ell(ex + 0.6, ey + 0.6, 5.4, 4.4, '#e88a8a', { s: '#8a3a3a', w: 0.7, rot: -20 }); b.ell(ex + 1.4, ey + 0.8, 2.6, 2, '#fbd0c8', { rot: -20 }); b.rect(ex - 7, ey - 3.4, 4, 2, 1, '#f6f0e4', { s: '#8a7a60', w: 0.5, rot: -20 });
        var sx2 = -C.wl * 0.5, sy2 = C.wl * 0.25 - C.h * 0.55;
        for (var j3 = 0; j3 < 5; j3++) b.poly([[sx2 - 14 + j3 * 6, sy2 - 10 + j3 * 3], [sx2 - 8 + j3 * 6, sy2 - 7 + j3 * 3], [sx2 - 10 + j3 * 6, sy2 - 1 + j3 * 3], [sx2 - 16 + j3 * 6, sy2 - 4 + j3 * 3]], j3 % 2 ? '#ffffff' : '#c8343a', { s: '#7a1e22', w: 0.4 });
        b.line([[sx2 - 13, sy2 + 3], [sx2 + 11, sy2 + 15]], '#6a4a2a', 1);
        [0, 1, 2].forEach(function (j4) { b.rect(sx2 - 9 + j4 * 7, sy2 + 6 + j4 * 3.5, 2.6, 8, 1.3, '#a8443a', { s: '#5a1e1a', w: 0.5 }); });
      }
      else if (k === 'gaardbutik') {
        /* markise over disken og en lille bænk med kasser foran */
        b.circle(ex, ey, 6, '#f6c445', { s: '#8a5a10', w: 0.8 }); b.line([[ex - 3, ey], [ex + 3, ey]], '#8a5a10', 1);
        var mx2 = -C.wl * 0.5, my2 = C.wl * 0.25 - C.h * 0.55;
        for (var j2 = 0; j2 < 5; j2++) b.poly([[mx2 - 14 + j2 * 6, my2 - 10 + j2 * 3], [mx2 - 8 + j2 * 6, my2 - 7 + j2 * 3], [mx2 - 10 + j2 * 6, my2 - 1 + j2 * 3], [mx2 - 16 + j2 * 6, my2 - 4 + j2 * 3]], j2 % 2 ? '#ffffff' : '#2e8a4a', { s: '#1e5a30', w: 0.4 });
        [[-C.wl * 0.55, 8], [-C.wl * 0.3, 11]].forEach(function (q2) { b.rect(q2[0] - 5, q2[1] - 6, 10, 6, 1, '#a8743a', { s: '#4a2c18', w: 0.6 }); b.circle(q2[0] - 2, q2[1] - 7, 2, '#d8382e'); b.circle(q2[0] + 2, q2[1] - 7, 2, '#f2a030'); });
      }
      else {
        /* værkstedet: en hammer og en sav over kors */
        b.push({ x: ex, y: ey, rot: 40 });
        b.rect(-1, -6, 2, 12, 0.8, '#a8743a', { s: '#5a3a20', w: 0.5 }); b.rect(-4.5, -7.5, 9, 3.2, 0.8, '#8a96a0', { s: '#3a4048', w: 0.5 });
        b.pop();
        b.push({ x: ex, y: ey, rot: -40 });
        b.path(b.P().M(-1.5, -7).L(2.5, -7).L(2.5, 5).L(-1.5, 7).Z(), '#c8d0d8', { s: '#5a6470', w: 0.5 }); b.rect(-2, 5, 5, 3.5, 1, '#a8743a', { s: '#5a3a20', w: 0.5 });
        b.pop();
        /* ved og en huggeblok foran */
        b.ell(-C.wl * 0.25, 6, 5, 2.2, '#8a5a34', { s: '#4a2c18', w: 0.6 }); b.rect(-C.wl * 0.25 - 5, -2, 10, 8, 1.5, '#a8743a', { s: '#4a2c18', w: 0.6 }); b.ell(-C.wl * 0.25, -2, 5, 2.2, '#d8b07a', { s: '#4a2c18', w: 0.6 });
        [[-C.wl * 0.6, 8], [-C.wl * 0.6 + 6, 9], [-C.wl * 0.6 + 3, 5]].forEach(function (q2) { b.ell(q2[0], q2[1], 3.4, 2.6, '#c8945a', { s: '#5a3a20', w: 0.6 }); b.ell(q2[0], q2[1], 1.6, 1.2, '#e8c890'); });
      }
    }
    return b.done({ flip: !!p.flip });
  }
  /* får: tyk uld eller klippet */
  function sFaar(p) {
    var b = new B('faar' + stab(p)), klip = !!p.klippet, ol = '#5a5048';
    b.shadow(1, 0, 20, 5, 0.3);
    [[-10, 0], [8, 0], [-5, 2], [12, 2]].forEach(function (q) { b.rect(q[0] - 2, -12, 4, 13, 1.5, '#2e2824'); });
    if (klip) b.ell(1, -17, 15, 9, b.lin(['#f4eee2', '#d8d0c0']), { s: ol, w: 1 });
    else for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; b.circle(1 + Math.cos(a) * 13, -18 + Math.sin(a) * 8, 6.5, '#fbf7ef', { s: '#c8c0b0', w: 0.8 }); }
    if (!klip) b.ell(1, -18, 14, 8, '#ffffff');
    b.ell(-16, -22, 6, 7.5, '#2e2824', { s: '#1a1612', w: 0.8 }); b.ell(-20, -25, 3.4, 1.6, '#2e2824', { rot: -30 });
    b.circle(-17.5, -24, 1.1, '#fff'); if (!klip) b.circle(-14, -29, 4, '#fbf7ef');
    if (p.nisse) nisseHue(b, -15, -30, 0.55, 1);
    return b.done({ flip: !!p.flip });
  }
  function sGris(p) {
    var b = new B('gris' + stab(p)), ol = '#a85a6a';
    b.shadow(1, 0, 20, 5, 0.3);
    [[-10, 0], [9, 0], [-5, 2], [13, 2]].forEach(function (q) { b.rect(q[0] - 2.4, -10, 4.8, 11, 2, '#f0a8b4', { s: ol, w: 0.8 }); });
    b.ell(1, -16, 17, 11, b.rad([[0, '#ffd0d8'], [1, '#f09aaa']], 0.4, 0.3, 0.8), { s: ol, w: 1 });
    b.path(b.P().M(17, -18).Q(23, -22, 20, -14), 'none', { s: ol, w: 1.4 });
    b.circle(-15, -19, 8, '#f7b4c0', { s: ol, w: 1 });
    b.ell(-21, -17, 4, 3.2, '#f590a2', { s: ol, w: 0.9 }); b.circle(-22, -17.5, 0.8, '#8a3a4a'); b.circle(-20, -17.5, 0.8, '#8a3a4a');
    b.path(b.P().M(-14, -26).L(-10, -31).L(-9, -24).Z(), '#f590a2', { s: ol, w: 0.8 });
    b.circle(-15, -21, 1.1, '#1e1612');
    if (p.mudder) b.ell(6, -10, 7, 3, '#7a5a3a', { op: 0.7 });
    if (p.nisse) nisseHue(b, -14, -27, 0.55, 1);
    return b.done({ flip: !!p.flip });
  }
  /* løbeand: står oprejst som en flaske */
  function sLoebeand(p) {
    var b = new B('loebeand' + stab(p)), brun = (p.seed || 0) % 2 === 1, base = brun ? '#c89a62' : '#fbf7ef', ol = brun ? '#7a5434' : '#a8a090';
    b.shadow(0, 0, 9, 3, 0.3);
    b.line([[-2, -6], [-3, 0]], '#f0a030', 2); b.line([[3, -6], [4, 0]], '#f0a030', 2);
    b.path(b.P().M(-7, -6).Q(-9, -22, -3, -32).L(4, -32).Q(9, -20, 7, -6).Q(0, -2, -7, -6).Z(), b.lin([shade(base, 0.08), shade(base, -0.1)]), { s: ol, w: 0.9 });
    b.circle(0, -36, 5, base, { s: ol, w: 0.9 });
    b.path(b.P().M(-4, -36).L(-11, -35).Q(-11, -33, -4, -33.5).Z(), '#f0b030', { s: '#a86a10', w: 0.6 });
    b.circle(-1.5, -37.5, 0.9, '#1e1612');
    if (p.nisse) nisseHue(b, 1, -40, 0.4, 1);
    return b.done({ flip: !!p.flip });
  }

  /* ---------- v0.29 (Kaspers ønske 12/12): gårdkat, gårdhund, ræv og rotte ----------
     Samme malede stil som hønen og løbeanden. Kan tegnes i Gemini senere (se claude/kloevergaarden-v029.md) */
  var KATFARVE = { roed: ['#ec9a44', '#c0681e', '#fde6c6'], sort: ['#3e383c', '#1e1a1e', '#6a6268'], graa: ['#a4aab2', '#70767e', '#eef1f4'] };
  function sKat(p) {
    /* kat, der sidder ned og kigger lidt til venstre. p.col: roed (standard), sort, graa */
    var b = new B('kat' + stab(p)), C = KATFARVE[p.col] || KATFARVE.roed, base = C[0], ol = shade(base, -0.6);
    b.shadow(2, 0, 13, 3.6, 0.3);
    /* halen ligger rundt om poterne */
    b.path(b.P().M(7, -2).Q(19, -1, 18, -9).Q(17, -15, 12, -15), 'none', { s: ol, w: 5.2 });
    b.path(b.P().M(7, -2).Q(19, -1, 18, -9).Q(17, -15, 12, -15), 'none', { s: base, w: 3.8 });
    /* kroppen */
    b.path(b.P().M(-9, 0).Q(-12, -13, -6, -20).Q(0, -24, 6, -20).Q(12, -12, 10, 0).Z(), b.rad([[0, shade(base, 0.28)], [1, shade(base, -0.06)]], 0.4, 0.3, 0.85), { s: ol, w: 0.9 });
    if (p.col !== 'sort' && p.col !== 'graa') [[2, -17], [6, -12], [7, -6]].forEach(function (q) { b.path(b.P().M(q[0] - 1, q[1]).Q(q[0] + 2, q[1] + 1, q[0] + 4, q[1] - 1), 'none', { s: C[1], w: 1.6 }); });
    b.path(b.P().M(-6, -1).Q(-8, -11, -3, -17).Q(1, -11, 0, -1).Z(), C[2], { op: 0.92 });
    /* forpoter */
    b.ell(-5, -1.2, 3, 1.8, C[2], { s: ol, w: 0.7 }); b.ell(1, -1, 3, 1.8, C[2], { s: ol, w: 0.7 });
    /* hovedet */
    b.path(b.P().M(-10, -30).L(-11, -39).L(-4, -34).Z(), base, { s: ol, w: 0.9 });
    b.path(b.P().M(0, -34).L(5, -39).L(5, -30).Z(), base, { s: ol, w: 0.9 });
    b.path(b.P().M(-9, -31).L(-9.6, -36.6).L(-5.6, -33.6).Z(), '#f3a6b4');
    b.path(b.P().M(1.2, -33.4).L(4, -36.4).L(4, -31).Z(), '#f3a6b4');
    b.ell(-3, -27, 8.6, 7.6, b.rad([[0, shade(base, 0.3)], [1, base]], 0.4, 0.35, 0.8), { s: ol, w: 0.9 });
    if (p.col !== 'sort' && p.col !== 'graa') { b.line([[-4, -34], [-4, -31]], C[1], 1.2); b.line([[-1.4, -34], [-1.8, -31.2]], C[1], 1.2); }
    b.ell(-4, -24, 4.4, 3, C[2]);
    /* øjne, næse og knurhår */
    [[-7, -28], [0.4, -28]].forEach(function (q) { b.ell(q[0], q[1], 2, 2.3, p.col === 'sort' ? '#e8c030' : '#7ac040'); b.ell(q[0], q[1], 0.7, 1.9, '#1e1612'); b.circle(q[0] - 0.6, q[1] - 0.9, 0.5, '#fff'); });
    b.path(b.P().M(-4.8, -25).L(-2.6, -25).L(-3.7, -23.6).Z(), '#e07a8a');
    b.curve([[-6, -22.4], [-3.7, -21.6], [-1.6, -22.4]], ol, 0.6);
    [[-1, -24, 7, -25.4], [-1, -23, 7, -22.2], [-6.4, -24, -13.4, -25.4], [-6.4, -23, -13.4, -22]].forEach(function (q) { b.line([[q[0], q[1]], [q[2], q[3]]], '#fff', 0.45, { op: 0.85 }); });
    if (p.nisse) nisseHue(b, -3, -34, 0.55, 1);
    return b.done({ flip: !!p.flip });
  }
  var HUNDFARVE = { brun: ['#f6efe2', '#b8763a', '#7a4a24'], sort: ['#3a3434', '#2a2424', '#1a1414'], plet: ['#fbf8f2', '#2e2828', '#1a1414'] };
  function sHund(p) {
    /* gårdhund, der står og holder vagt. p.col: brun (hvid med brune plader, standard), sort, plet. p.goer: munden åben */
    var b = new B('hund' + stab(p)), C = HUNDFARVE[p.col] || HUNDFARVE.brun, base = C[0], ol = shade(base === '#3a3434' ? '#3a3434' : '#8a6a4a', -0.45);
    b.shadow(0, 0, 20, 4.5, 0.32);
    /* ben bagved */
    b.rect(-14, -12, 4.2, 12, 2, shade(base, -0.12), { s: ol, w: 0.8 }); b.rect(9, -12, 4.2, 12, 2, shade(base, -0.12), { s: ol, w: 0.8 });
    /* hale op */
    b.path(b.P().M(14, -20).Q(22, -24, 21, -34), 'none', { s: ol, w: 5 }); b.path(b.P().M(14, -20).Q(22, -24, 21, -34), 'none', { s: C[0] === '#fbf8f2' ? '#fbf8f2' : C[1], w: 3.6 });
    /* kroppen */
    b.path(b.P().M(-16, -12).Q(-18, -24, -8, -25).L(12, -25).Q(18, -24, 17, -14).Q(16, -9, 10, -10).L(-10, -10).Q(-15, -9, -16, -12).Z(), b.lin([[0, shade(base, 0.12)], [1, shade(base, -0.08)]]), { s: ol, w: 0.9 });
    if (p.col !== 'sort') {
      var cl = b.clip(function (bb) { bb.path(bb.P().M(-16, -12).Q(-18, -24, -8, -25).L(12, -25).Q(18, -24, 17, -14).Q(16, -9, 10, -10).L(-10, -10).Q(-15, -9, -16, -12).Z(), '#000'); });
      b.push({ clip: cl });
      if (p.col === 'plet') [[-8, -20, 2.6], [0, -15, 2], [6, -21, 2.4], [12, -15, 2], [-3, -23, 1.6], [9, -12, 1.4]].forEach(function (q) { b.circle(q[0], q[1], q[2], C[1]); });
      else { b.ell(4, -22, 8, 6, C[1]); b.ell(14, -16, 4, 5, C[1]); }
      b.pop();
    }
    /* ben foran */
    b.rect(-11, -12, 4.4, 12.4, 2, base, { s: ol, w: 0.8 }); b.rect(5, -12, 4.4, 12.4, 2, base, { s: ol, w: 0.8 });
    /* hoved */
    b.path(b.P().M(-14, -24).Q(-18, -34, -12, -38).Q(-4, -40, -2, -32).Q(-1, -26, -8, -24).Z(), base, { s: ol, w: 0.9 });
    if (p.col === 'brun') b.path(b.P().M(-8, -38.5).Q(-3, -39, -2, -32).Q(-5, -30, -7, -33).Z(), C[1]);
    b.path(b.P().M(-16, -31).Q(-24, -31, -24, -28).Q(-22, -25, -15, -26).Z(), shade(base, 0.04), { s: ol, w: 0.9 });
    b.ell(-23.6, -29.6, 2, 1.5, '#1e1612');
    if (p.goer) { b.path(b.P().M(-22, -26.4).Q(-18, -22, -15, -26).Z(), '#7a2a2a'); b.ell(-19, -24.6, 2, 1.2, '#e86a7a'); }
    else b.curve([[-22.6, -26.2], [-19, -25.4], [-16, -26.4]], ol, 0.7);
    b.circle(-12, -33.6, 1.5, '#1e1612'); b.circle(-12.5, -34.2, 0.5, '#fff');
    /* ører */
    b.path(b.P().M(-9, -38).Q(-3, -38, -3, -30).Q(-7, -31, -9, -38).Z(), p.col === 'plet' ? '#fbf8f2' : C[p.col === 'sort' ? 1 : 2], { s: ol, w: 0.8 });
    if (p.col === 'plet') b.circle(-5.4, -33.4, 1.6, C[1]);
    /* halsbånd */
    b.path(b.P().M(-13, -25.4).Q(-8, -23.4, -3, -27), 'none', { s: '#d8403a', w: 2.2 });
    b.circle(-7.6, -23.4, 1.3, '#f2c440');
    if (p.nisse) nisseHue(b, -9, -39, 0.6, 1);
    return b.done({ flip: !!p.flip });
  }
  function sRaev(p) {
    /* ræven lister. p.loeb: den løber væk (strakt krop) */
    var b = new B('raev' + stab(p)), base = '#e2742a', ol = '#7a3410', loeb = !!p.loeb, y = loeb ? -1 : 0;
    b.shadow(0, 0, 22, 4, 0.3);
    /* ben */
    var ben = loeb ? [[-12, -8, -18, 0], [-6, -8, -2, 0], [7, -8, 3, 0], [12, -8, 18, -1]] : [[-11, -9, -12, 0], [-6, -9, -5, 0], [8, -9, 8, 0], [13, -9, 14, 0]];
    ben.forEach(function (q) { b.line([[q[0], q[1] + y], [q[2], q[3]]], '#3a2016', 2.6); });
    /* halen: stor og busket med hvid spids */
    b.path(b.P().M(14, -14 + y).Q(28, -18 + y, 34, -10 + y).Q(30, -4 + y, 22, -6 + y).Q(17, -8 + y, 14, -10 + y).Z(), b.lin([[0, '#f08a3a'], [1, '#c85a1a']]), { s: ol, w: 0.9 });
    b.path(b.P().M(29, -14.6 + y).Q(35, -12 + y, 34, -10 + y).Q(31, -6.6 + y, 27, -7.4 + y).Q(30, -10 + y, 29, -14.6 + y).Z(), '#fbf6ee');
    /* kroppen, lav og lang, når den lister */
    var kh = loeb ? 0 : 2;
    b.path(b.P().M(-14, -10 + y).Q(-16, -20 + y + kh, -6, -20 + y + kh).L(10, -19 + y + kh).Q(17, -18 + y, 16, -11 + y).Q(15, -7 + y, 8, -8 + y).L(-9, -8 + y).Q(-13, -8 + y, -14, -10 + y).Z(), b.lin([[0, '#ee8a3e'], [1, '#c8601e']]), { s: ol, w: 0.9 });
    b.path(b.P().M(-12, -9 + y).Q(-4, -7 + y, 6, -9 + y).Q(0, -12 + y, -10, -12 + y).Z(), '#fbf2e4', { op: 0.9 });
    /* hovedet med spids snude */
    var hy = loeb ? -20 : -17;
    b.path(b.P().M(-12, hy + 2 + y).Q(-16, hy - 6 + y, -10, hy - 8 + y).Q(-4, hy - 8 + y, -3, hy - 2 + y).Q(-4, hy + 4 + y, -10, hy + 4 + y).Z(), base, { s: ol, w: 0.9 });
    b.path(b.P().M(-14, hy - 2 + y).L(-25, hy + 1 + y).L(-12, hy + 4 + y).Z(), '#fbf2e4', { s: ol, w: 0.8 });
    b.path(b.P().M(-14, hy - 2 + y).L(-25, hy + 1 + y).L(-18, hy - 2 + y).Z(), base);
    b.circle(-24.6, hy + 1 + y, 1.4, '#1e1612');
    b.path(b.P().M(-11, hy - 6 + y).L(-12, hy - 14 + y).L(-7, hy - 8 + y).Z(), base, { s: ol, w: 0.8 });
    b.path(b.P().M(-6.6, hy - 7.6 + y).L(-4.6, hy - 15 + y).L(-3.4, hy - 6 + y).Z(), base, { s: ol, w: 0.8 });
    b.path(b.P().M(-11, hy - 7 + y).L(-11.6, hy - 12 + y).L(-8.6, hy - 8 + y).Z(), '#3a2016');
    b.ell(-14, hy - 2.6 + y, 1.6, 1.1, '#f2c030'); b.ell(-14.2, hy - 2.6 + y, 0.6, 1, '#1e1612');
    return b.done({ flip: !!p.flip });
  }
  function rotte(b, x, y, s, col) {
    /* lille brun rotte med lang hale (ikon og på gården) */
    col = col || '#8a7464';
    var ol = shade(col, -0.55);
    b.push({ x: x, y: y, s: s });
    b.path(b.P().M(9, -3).Q(18, -1, 22, -8).Q(24, -13, 20, -15), 'none', { s: '#e0a0a8', w: 1.4 });
    b.path(b.P().M(-10, -4).Q(-10, -13, 0, -13).Q(10, -13, 11, -4).Q(10, 0, 0, 0).Q(-8, 0, -10, -4).Z(), b.rad([[0, shade(col, 0.3)], [1, col]], 0.4, 0.3, 0.8), { s: ol, w: 0.8 });
    b.path(b.P().M(-8, -9).Q(-16, -8, -18, -4).Q(-14, -2, -8, -3).Z(), col, { s: ol, w: 0.8 });
    b.circle(-18, -4, 1.1, '#e07a8a');
    b.circle(-7, -11, 3.2, shade(col, 0.15), { s: ol, w: 0.7 }); b.circle(-7, -11, 1.8, '#f3a6b4');
    b.circle(-12.6, -7, 0.9, '#1e1612');
    b.line([[-5, -1], [-6, 0.6]], '#e0a0a8', 1.2); b.line([[6, -1], [7, 0.6]], '#e0a0a8', 1.2);
    b.pop();
  }
  function sRotte(p) { var b = new B('rotte' + stab(p)); b.shadow(0, 0, 10, 2.4, 0.25); rotte(b, 0, 0, 1, p.mus ? '#a8988a' : '#8a7464'); return b.done({ flip: !!p.flip }); }

  /* ---------- opslag ---------- */
  var SPR = {
    plot: sPlot, crop: sCrop, tree: sTree, pine: sPine, bush: sBush, rose: sRose,
    house: sHouse, barn: sBarn, beehive: sBeehive, haybale: sHaybale, compost: sCompost, seedbag: sSeedbag,
    log: sLog, insect_hotel: sInsectHotel, stall: sStall, snowman: sSnowman, mushroom: sMushroom,
    cow: sCow, hen: sHen, bee: sBee, butterfly: sButterfly, ladybug: sLadybug,
    farmer: sFarmer, farmer_head: sFarmerHead, boots: sBoots, shirt: sShirt, overalls: sOveralls,
    otto: sOtto, icon: sIcon, item: sItem, tab: sTab,
    fence: sFence, coop: sCoop, berrybush: sBerrybush, vine: sVine, birdhouse: sBirdhouse, pond: sPond, pynt: sPynt, duck: sDuck, nisse: sNisse, bygning: sBygning, faar: sFaar, gris: sGris, loebeand: sLoebeand,
    kat: sKat, hund: sHund, raev: sRaev, rotte: sRotte, raft: sRaft
  };
  ART.names = Object.keys(SPR);
  var cache = {};
  ART.sprite = function (name, params) {
    var fn = SPR[name];
    var key = name + stab(params || {});
    if (cache[key]) return cache[key];
    var out;
    if (!fn) {
      var b = new B('ukendt' + name);
      b.circle(0, -10, 10, '#ff00aa', { op: 0.5 });
      out = b.done();
    } else out = fn(Object.assign({}, params || {}));
    cache[key] = out;
    return out;
  };
  ART.clearCache = function () { cache = {}; };
  // til værktøjerne i tools/art (baggrunde og kontaktark)
  ART._lib = { B: B, rng: rng, shade: shade, mix: mix, iso: I, hash: hash, stab: stab, canopy: canopy, snowCap: snowCap };
  ART.iso = I;

  /* ---------- baggrunde ---------- */
  /* V3.02 (Kaspers ønske 14/12): kort_jul og start_a_jul var Claudes tegninger og er taget ud. Med sne bruges kortet og startbilledet uden sne */
  var BG = { start_a: 1, kort: 1, lade: 1, jord: 1, jord_sne: 1 };
  ART.bgBase = 'assets/bg/';
  ART.bg = function (name) {
    if (!name) return null;
    var n = name;
    if (KG.SNE) {
      if (BG[n + '_jul']) n = n + '_jul';
      else if (n === 'jord') n = 'jord_sne';
    }
    return BG[n] ? ART.bgBase + n + '.jpg?v=306' : null;
  };
  // skærmpositioner i 1920x1080 (se tools/art/README.md)
  ART.mapSpots = { marken: [560, 760], frugthaven: [1340, 650], skovkanten: [1430, 300], soeen: [870, 450] };   // dybde 0.2: Geminis malede kort (bg_kort)
  // lade.jpg har intet podie (motoren tegner det, evt. med KG.UI.podium). Lyset bag figuren står her:
  ART.ladeSpot = [330, 900];
  // startskærm A: her er der roligt til landmanden og logoet
  ART.startSpots = { farmer: [300, 1080], logo: [700, 190] };
})();
