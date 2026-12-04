// Fælles topscorerliste og det fælles tal (alle dyr fodret) til Fodretid i Zoo.
// Cloudflare Worker med D1-databasen fodretid-scores bundet som DB. Tabellerne står i schema.sql.
// Variabler: ALLOWED_ORIGIN (https://pixellearning.dk) og ADMIN_TOKEN (secret, valgfri).
//
// Point kan kun komme ind gennem et løb, som serveren selv har startet og taget tid på:
//   POST /run/start   { pid, level }                                  -> { ok, run }
//   POST /run/finish  { pid, run, score, dyr, stars, name, fig }  -> { ok, best, score, total, name }
// Serveren afviser et løb, der er klaret hurtigere, end banen kan køres, og point eller dyr
// over det, banen kan give (se LIMITS). Kun ét åbent løb pr. spiller ad gangen.
// name er valgfrit (2 til 12 tegn). Et grimt eller for kort navn gemmes ikke, men løbet tæller stadig (name: false i svaret).
// Spillet har ingen navne i dag og sender derfor intet navn.
// fig er den valgte figur (0 til 3), så en liste kan vises med billeder til børn, der ikke læser.
// pid er et tilfældigt id, som spillet selv laver på telefonen. Der gemmes ingen andre oplysninger om barnet.
//
//   GET  /top?level=<bane>&n=10&me=<pid>  -> { level, players: [{ name, fig, score, stars, me }], count }
//        uden level: samlet liste (summen af spillerens bedste point på hver bane)
//   GET  /total                           -> { total }   alle dyr fodret af alle spillere
//   GET  /                                -> { ok, name, db }   db er false, hvis schema.sql ikke er kørt
//
// Admin (kræver header Authorization: Bearer <ADMIN_TOKEN>). Uden ADMIN_TOKEN er admin slået fra.
//   GET  /admin/players                 -> alle spillere med pid, også skjulte
//   POST /admin/hide   { pid, hidden }  -> skjul (hidden: true) eller vis igen (hidden: false)
//   GET  /admin/rejected                -> de seneste afviste løb

const NAME = 'fodretid-scores';
const COUNT = 'dyr';   // feltet med det, der tælles i banen og i det fælles tal
const LEVELS = ['asien1', 'asien2', 'asien3', 'savanne1', 'savanne2', 'savanne3', 'arktis1', 'arktis2', 'arktis3'];
const NAME_MIN = 2;
const NAME_MAX = 12;

// Regnet ud af tools/limits.mjs ud fra banerne i src/levels.js. Robotten (tools/test_play.cjs) ligger under alle grænser.
// max:   højeste point banen kan give (alle dyr fodret, alle poter samlet, fulde potemålere, alle fugle og gæster ringet væk, quiz rigtig) plus 10% luft.
// antal: antal dyr i banen. Flere kan ikke fodres.
// sek:   hvor mange sekunder banen tager. Et løb skal mindst tage 80% af det.
// Øvebanen (asien1) er et script og er sat i hånden med god luft.
const LIMITS = {
  asien1: { max: 1000, antal: 6, sek: 45 },
  asien2: { max: 2000, antal: 9, sek: 84 },
  asien3: { max: 2100, antal: 9, sek: 96 },
  savanne1: { max: 1900, antal: 9, sek: 93 },
  savanne2: { max: 1900, antal: 9, sek: 94 },
  savanne3: { max: 1900, antal: 9, sek: 86 },
  arktis1: { max: 1900, antal: 9, sek: 93 },
  arktis2: { max: 2100, antal: 9, sek: 91 },
  arktis3: { max: 2000, antal: 9, sek: 95 }
}
const MIN_SHARE = 0.8;
const RUN_TTL = 2 * 3600 * 1000;

function minMs(level) { return Math.max(20000, Math.round(LIMITS[level].sek * MIN_SHARE * 1000) - 4000); }

// Grænser mod bots og spam: [antal, sekunder]. Mange børn kan dele ét netværk (venteværelse, børnehave).
const RATE = {
  newPlayerIp: [200, 3600],
  runPid: [40, 600],
  runIp: [800, 600],
  finishPid: [60, 600],
  topIp: [600, 60],
};

// Navne: kun bogstaver, tal og lidt tegn. Grimme ord på dansk og engelsk afvises.
// SUB afvises, hvor som helst de står i navnet. WORD kun som helt ord, så fx "Lasse" og "Pikachu" går igennem.
const ALLOWED = /[^A-Za-z0-9ÆØÅæøåÉé .\-_!']/g;
const SUB = ['fuck', 'fisse', 'kusse', 'luder', 'neger', 'nigger', 'nigga', 'perker', 'hitler', 'nazi', 'cunt', 'whore', 'bitch', 'retard', 'spasser', 'kneppe', 'porno', 'bøsserøv', 'røvhul', 'pikhoved', 'tissemand', 'tissekone', 'lortehoved', 'idiot', 'penis', 'vagina', 'pussy', 'asshole'];
const WORD = ['pik', 'sex', 'lort', 'røv', 'bøsse', 'homo', 'dum', 'dick', 'cock', 'ass', 'shit', 'tis', 'fed', 'kælling', 'bolle', 'pis', 'piss', 'slut', 'gay', 'fag', 'kill', 'die', 'død', 'dræb'];

function cleanName(raw) {
  let s = String(raw || '').normalize('NFC');
  s = s.replace(/[^\u0000-\u007fÆØÅæøåÉé]/g, (ch) => ch.normalize('NFD').replace(/\p{M}/gu, ''));
  return s.replace(ALLOWED, '').replace(/\s{2,}/g, ' ').trim().slice(0, NAME_MAX).trim();
}

function isBlocked(name) {
  const leet = (s) => s.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's');
  const low = leet(name.toLowerCase());
  const flat = low.replace(/[^a-zæøåé]/g, '');
  const words = low.split(/[^a-zæøåé]+/).filter(Boolean);
  return SUB.some((w) => flat.includes(w)) || WORD.some((w) => flat === w || words.includes(w));
}

/** Navnet, som det må stå på listen, eller null. */
function okName(raw) {
  if (typeof raw !== 'string') return null;
  const name = cleanName(raw);
  return name.length >= NAME_MIN && !isBlocked(name) ? name : null;
}

// ---------- HTTP ----------

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
}

function cors(env, request) {
  const list = allowedOrigins(env);
  const origin = request?.headers.get('Origin') || '';
  const allow = !list.length ? '*' : (list.includes(origin) ? origin : list[0]);
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function makeJson(env, request) {
  return (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(env, request) },
  });
}

/** Spillets egne kald kommer fra spillets side. Andre sider må ikke sende på vegne af spillerne. */
function originOk(request, env) {
  const list = allowedOrigins(env);
  if (!list.length) return true;
  return list.includes(request.headers.get('Origin') || '');
}

async function readBody(request) {
  const len = parseInt(request.headers.get('Content-Length') || '0', 10);
  if (len > 4096) return null;
  const text = await request.text();
  if (text.length > 4096) return null;
  try { return JSON.parse(text); } catch (e) { return null; }
}

const validPid = (pid) => typeof pid === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(pid);
const validRun = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{16,40}$/.test(id);

function randomId(bytes = 18) {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** IP-adressen gemmes aldrig. Den bliver til en kort nøgle, der skifter hver dag og kun bruges til at tælle kald. */
async function ipKey(request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'ukendt';
  const day = Math.floor(Date.now() / 86400000);
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${NAME}:${day}:${ip}`));
  return [...new Uint8Array(d)].slice(0, 10).map((x) => x.toString(16).padStart(2, '0')).join('');
}

// ---------- Databasen ----------

// Run states
const OPEN = 0;
const DONE = 1;
const REPLACED = 2;
const REJECTED = 3;

/** Tæller et kald. Returnerer true, hvis grænsen er nået. */
async function limited(env, name, id) {
  const [max, sec] = RATE[name];
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    'INSERT INTO hits (k, w, n, exp) VALUES (?, ?, 1, ?) ON CONFLICT(k, w) DO UPDATE SET n = n + 1 RETURNING n'
  ).bind(`${name}:${id}`, Math.floor(now / sec), now + sec * 2).first();
  return (row?.n || 0) > max;
}

function cleanup(env, ctx) {
  if (Math.random() > 0.02) return;
  const now = Date.now();
  ctx?.waitUntil?.(env.DB.batch([
    env.DB.prepare('DELETE FROM hits WHERE exp < ?').bind(Math.floor(now / 1000)),
    env.DB.prepare('DELETE FROM runs WHERE state IN (?, ?) AND started < ?').bind(OPEN, REPLACED, now - 3 * 86400 * 1000),
    env.DB.prepare('DELETE FROM runs WHERE state IN (?, ?) AND finished < ?').bind(DONE, REJECTED, now - 30 * 86400 * 1000),
  ]).catch(() => null));
}

/** Lægger spillerens bedste point på hver bane sammen og gemmer summen. */
async function recompute(env, pid) {
  const row = await env.DB.prepare('SELECT COALESCE(SUM(score), 0) AS score, COALESCE(SUM(stars), 0) AS stars FROM scores WHERE pid = ?').bind(pid).first();
  const total = row?.score || 0;
  // updated flyttes kun, når pointene stiger, så den der kom først står øverst ved lige point
  await env.DB.prepare(
    'UPDATE players SET score = ?, stars = ?, updated = CASE WHEN ? > score THEN ? ELSE updated END WHERE pid = ?'
  ).bind(total, row?.stars || 0, total, Date.now(), pid).run();
  return total;
}

async function totalNow(env) {
  return (await env.DB.prepare('SELECT n FROM totals WHERE k = ?').bind(COUNT).first())?.n || 0;
}

// ---------- Løb: start og mål ----------

async function runStart(env, request, body, json) {
  const pid = body?.pid;
  const level = body?.level;
  if (!validPid(pid) || !LEVELS.includes(level)) return json({ ok: false, error: 'bad run' }, 400);
  if (await limited(env, 'runPid', pid) || await limited(env, 'runIp', await ipKey(request))) {
    return json({ ok: false, error: 'slow down' }, 429);
  }
  const now = Date.now();
  const old = await env.DB.prepare('SELECT pid FROM players WHERE pid = ?').bind(pid).first();
  if (!old) {
    if (await limited(env, 'newPlayerIp', await ipKey(request))) return json({ ok: false, error: 'slow down' }, 429);
    await env.DB.prepare(
      'INSERT INTO players (pid, name, fig, score, stars, hidden, created, updated) VALUES (?, NULL, 0, 0, 0, 0, ?, ?) ON CONFLICT(pid) DO NOTHING'
    ).bind(pid, now, now).run();
  }
  const id = randomId();
  await env.DB.batch([
    // kun ét åbent løb pr. spiller, så man ikke kan køre alle baner på én gang
    env.DB.prepare('UPDATE runs SET state = ? WHERE pid = ? AND state = ?').bind(REPLACED, pid, OPEN),
    env.DB.prepare('INSERT INTO runs (id, pid, level, started, state) VALUES (?, ?, ?, ?, ?)').bind(id, pid, level, now, OPEN),
  ]);
  return json({ ok: true, run: id });
}

async function runFinish(env, request, body, json) {
  const pid = body?.pid;
  const id = body?.run;
  if (!validPid(pid) || !validRun(id)) return json({ ok: false, error: 'bad run' }, 400);
  if (await limited(env, 'finishPid', pid)) return json({ ok: false, error: 'slow down' }, 429);
  const run = await env.DB.prepare('SELECT * FROM runs WHERE id = ?').bind(id).first();
  if (!run || run.pid !== pid) return json({ ok: false, error: 'bad run' }, 400);
  if (run.state === DONE) return json({ ok: true, dup: true, total: await totalNow(env) });
  if (run.state !== OPEN) return json({ ok: false, error: 'stale' });

  const now = Date.now();
  const elapsed = now - run.started;
  const score = Number(body?.score);
  const antal = Number(body?.[COUNT] ?? 0);
  const stars = Number(body?.stars);
  const lim = LIMITS[run.level];
  const reject = async (note) => {
    await env.DB.prepare('UPDATE runs SET state = ?, score = ?, finished = ?, note = ? WHERE id = ?')
      .bind(REJECTED, Number.isFinite(score) ? Math.round(score) : null, now, note, id).run();
    return json({ ok: false, error: 'rejected' });
  };
  if (elapsed > RUN_TTL) return reject('for gammelt');
  if (elapsed < minMs(run.level)) return reject(`for hurtigt: ${Math.round(elapsed / 1000)} sek.`);
  if (!Number.isInteger(score) || score < 0) return reject('ugyldige point');
  if (!Number.isInteger(antal) || antal < 0) return reject('ugyldigt antal');
  if (!Number.isInteger(stars) || stars < 1 || stars > 3) return reject('ugyldige stjerner');
  if (score > lim.max) return reject(`for mange point: ${score}`);
  if (antal > lim.antal) return reject(`for mange ${COUNT}: ${antal}`);

  // Navnet er valgfrit. Et navn, der ikke kan bruges, gemmes ikke, men løbet tæller.
  const sent = typeof body?.name === 'string' && body.name.trim() !== '';
  const name = sent ? okName(body.name) : null;
  const fig = [0, 1, 2, 3].includes(body?.fig) ? body.fig : null;

  const stmts = [
    env.DB.prepare('UPDATE runs SET state = ?, score = ?, antal = ?, finished = ? WHERE id = ?').bind(DONE, score, antal, now, id),
    env.DB.prepare(
      'INSERT INTO scores (pid, level, score, stars, antal, updated) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(pid, level) DO UPDATE SET updated = CASE WHEN excluded.score > score THEN excluded.updated ELSE updated END, score = MAX(score, excluded.score), stars = MAX(stars, excluded.stars), antal = MAX(antal, excluded.antal)'
    ).bind(pid, run.level, score, stars, antal, now),
    env.DB.prepare('INSERT INTO totals (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n').bind(COUNT, antal),
  ];
  if (name) stmts.push(env.DB.prepare('UPDATE players SET name = ? WHERE pid = ?').bind(name, pid));
  if (fig != null) stmts.push(env.DB.prepare('UPDATE players SET fig = ? WHERE pid = ?').bind(fig, pid));
  await env.DB.batch(stmts);
  const sum = await recompute(env, pid);
  const best = (await env.DB.prepare('SELECT score FROM scores WHERE pid = ? AND level = ?').bind(pid, run.level).first())?.score || 0;
  return json({ ok: true, best, score: sum, total: await totalNow(env), name: sent ? !!name : null });
}

// ---------- Listen og det fælles tal ----------

async function top(env, url, json) {
  const me = url.searchParams.get('me');
  const level = url.searchParams.get('level');
  const n = Math.max(1, Math.min(50, parseInt(url.searchParams.get('n') || '10', 10) || 10));
  if (level && !LEVELS.includes(level)) return json({ ok: false, error: 'bad level' }, 400);
  let list;
  let count;
  if (level) {
    list = (await env.DB.prepare(
      'SELECT p.pid, p.name, p.fig, s.score, s.stars FROM scores s JOIN players p ON p.pid = s.pid WHERE s.level = ? AND p.hidden = 0 AND s.score > 0 ORDER BY s.score DESC, s.updated ASC LIMIT ?'
    ).bind(level, n).all()).results || [];
    count = (await env.DB.prepare('SELECT COUNT(*) AS c FROM scores s JOIN players p ON p.pid = s.pid WHERE s.level = ? AND p.hidden = 0 AND s.score > 0').bind(level).first())?.c || 0;
  } else {
    list = (await env.DB.prepare(
      'SELECT pid, name, fig, score, stars FROM players WHERE hidden = 0 AND score > 0 ORDER BY score DESC, updated ASC LIMIT ?'
    ).bind(n).all()).results || [];
    count = (await env.DB.prepare('SELECT COUNT(*) AS c FROM players WHERE hidden = 0 AND score > 0').first())?.c || 0;
  }
  const players = list.map((p) => ({ name: p.name || '', fig: p.fig, score: p.score, stars: p.stars, me: !!me && p.pid === me }));
  return json({ level: level || null, players, count });
}

// ---------- Admin ----------

function isAdmin(request, env) {
  const token = env.ADMIN_TOKEN || '';
  if (token.length < 16) return false;
  const h = request.headers.get('Authorization') || '';
  const want = `Bearer ${token}`;
  if (h.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= h.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}

async function admin(env, request, url, path, json) {
  if (request.method === 'GET' && path === '/admin/players') {
    const all = (await env.DB.prepare('SELECT pid, name, fig, score, stars, hidden, created, updated FROM players ORDER BY score DESC LIMIT 1000').all()).results || [];
    return json({ players: all });
  }
  if (request.method === 'POST' && path === '/admin/hide') {
    const body = (await readBody(request)) || {};
    if (!validPid(body.pid)) return json({ ok: false, error: 'bad pid' }, 400);
    await env.DB.prepare('UPDATE players SET hidden = ? WHERE pid = ?').bind(body.hidden === false ? 0 : 1, body.pid).run();
    return json({ ok: true });
  }
  if (request.method === 'GET' && path === '/admin/rejected') {
    const rows = (await env.DB.prepare(
      'SELECT r.pid, p.name, r.level, r.score, r.started, r.finished, r.note FROM runs r LEFT JOIN players p ON p.pid = r.pid WHERE r.state = ? ORDER BY r.finished DESC LIMIT 200'
    ).bind(REJECTED).all()).results || [];
    return json({ rejected: rows });
  }
  return json({ ok: false, error: 'not found' }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const json = makeJson(env, request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env, request) });
    try {
      if (path === '/') {
        const db = await env.DB.prepare('SELECT n FROM totals LIMIT 1').first().then(() => true, () => false);
        return json({ ok: true, name: NAME, db });
      }
      cleanup(env, ctx);
      if (path.startsWith('/admin/')) {
        if (!isAdmin(request, env)) return json({ ok: false, error: 'unauthorized' }, 401);
        return await admin(env, request, url, path, json);
      }
      if (request.method === 'GET' && (path === '/top' || path === '/total')) {
        if (await limited(env, 'topIp', await ipKey(request))) return json({ ok: false, error: 'slow down' }, 429);
        if (path === '/total') return json({ total: await totalNow(env) });
        return await top(env, url, json);
      }
      if (request.method === 'POST') {
        if (!originOk(request, env)) return json({ ok: false, error: 'forbidden' }, 403);
        const body = await readBody(request);
        if (!body || typeof body !== 'object') return json({ ok: false, error: 'bad json' }, 400);
        if (path === '/run/start') return await runStart(env, request, body, json);
        if (path === '/run/finish') return await runFinish(env, request, body, json);
      }
      return json({ ok: false, error: 'not found' }, 404);
    } catch (e) {
      return json({ ok: false, error: 'server error' }, 500);
    }
  },
};
