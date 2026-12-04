// Tester serveren uden Cloudflare: workeren køres direkte i Node med en lille D1-attrap oven på node:sqlite.
// Tabellerne oprettes fra server/schema.sql, så filen også bliver prøvet.
// Kør: node tools/test_server.mjs
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../server/worker.js';

const ORIGIN = 'https://pixellearning.dk';
const FELT = 'dyr';   // det, der tælles i banen
const BANE = 'asien2', BANE2 = 'asien3';   // to almindelige baner
const OK = { score: 1500, antal: 9, sek: 82 };   // som robotten på BANE (tools/test_play.cjs) fra v1.2: 9 dyr og 30 poter
const FOR_MANGE = { score: 2100, antal: 10 };      // lige over LIMITS for BANE
const NAVNE = { grim: 1200, grim2: 1100, kort: 1000, lang: 900, uden: 800, lasse: 1400 }, GRIM_ANTAL = 8;   // point til spillerne i navnetesten (under OK.score)

const db = new DatabaseSync(':memory:');
function stmt(sql, args = []) {
  const run = () => {
    const s = db.prepare(sql);
    const isRead = /^\s*(SELECT|WITH)/i.test(sql) || /RETURNING/i.test(sql);
    if (isRead) return { results: s.all(...args) };
    s.run(...args);
    return { results: [] };
  };
  return {
    bind: (...a) => stmt(sql, a.map((v) => (v === undefined ? null : v))),
    first: async () => run().results[0] ?? null,
    all: async () => run(),
    run: async () => run(),
    _run: run,
  };
}
const env = { DB: { prepare: (sql) => stmt(sql), batch: async (list) => list.map((s) => s._run()) }, ALLOWED_ORIGIN: ORIGIN, ADMIN_TOKEN: 'test-token-1234567890' };

let now = 1_800_000_000_000;
Date.now = () => now;
let failed = 0, antalTjek = 0;
const check = (name, ok, extra = '') => { antalTjek++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
const raw = (method, path, body, headers = {}) => worker.fetch(new Request(`https://x.test${path}`, {
  method, headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4', ...headers },
  body: body ? JSON.stringify(body) : undefined,
}), env, {});
const call = async (method, path, body, headers) => { const res = await raw(method, path, body, headers); return { status: res.status, data: await res.json().catch(() => null), res }; };
const play = async (pid, level, o = {}, secs = OK.sek) => {
  const a = await call('POST', '/run/start', { pid, level });
  now += secs * 1000;
  return call('POST', '/run/finish', { pid, run: a.data.run, score: o.score ?? OK.score, [FELT]: o.antal ?? OK.antal, stars: o.stars ?? 3, name: o.name, fig: o.fig });
};

let r = await call('GET', '/');
check('uden tabeller siger serveren db: false', r.data.ok && r.data.db === false);
r = await call('GET', '/total');
check('uden tabeller svarer serveren med en fejl og ikke et tal', r.status === 500 && r.data.total === undefined);
db.exec(fs.readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8'));
r = await call('GET', '/');
check('schema.sql opretter tabellerne', r.data.db === true && /-scores$/.test(r.data.name));
r = await call('GET', '/total');
check('det fælles tal starter på 0', r.status === 200 && r.data.total === 0);

// start og afslut
r = await call('POST', '/run/start', { pid: 'spiller-maja-01', level: BANE });
check('start giver et løb', r.data.ok && typeof r.data.run === 'string' && r.data.run.length >= 16);
const run1 = r.data.run;
now += OK.sek * 1000;
r = await call('POST', '/run/finish', { pid: 'spiller-maja-01', run: run1, score: OK.score, [FELT]: OK.antal, stars: 3, name: 'MAJA', fig: 2 });
check('afslut gemmer point og lægger til det fælles tal', r.data.ok && r.data.best === OK.score && r.data.score === OK.score && r.data.total === OK.antal && r.data.name === true, JSON.stringify(r.data));
r = await call('POST', '/run/finish', { pid: 'spiller-maja-01', run: run1, score: OK.score, [FELT]: OK.antal, stars: 3 });
check('samme løb kan ikke tælle to gange', r.data.ok && r.data.dup === true && r.data.total === OK.antal);
r = await call('POST', '/run/start', { pid: 'spiller-maja-01', level: 'findes-ikke' });
check('ukendt bane afvises', r.status === 400);
r = await call('POST', '/run/finish', { pid: 'spiller-maja-01', run: 'opfundet-loeb-id-0001', score: 100, [FELT]: 1, stars: 1 });
check('løb, serveren ikke har startet, afvises', r.status === 400);
r = await call('POST', '/run/finish', { pid: 'spiller-erik-01', run: run1, score: 100, [FELT]: 1, stars: 1 });
check('en anden spillers løb afvises', r.status === 400);

// grænserne
r = await play('spiller-maja-01', BANE, {}, 30);
check('for hurtigt løb afvises', r.data.ok === false && r.data.error === 'rejected');
r = await play('spiller-maja-01', BANE, { score: FOR_MANGE.score });
check('for mange point afvises', r.data.error === 'rejected');
r = await play('spiller-maja-01', BANE, { antal: FOR_MANGE.antal });
check('for stort antal afvises', r.data.error === 'rejected');
r = await play('spiller-maja-01', BANE, { stars: 4 });
check('ugyldige stjerner afvises', r.data.error === 'rejected');
r = await play('spiller-maja-01', BANE, { score: 12.5 });
check('point, der ikke er et helt tal, afvises', r.data.error === 'rejected');
r = await play('spiller-maja-01', BANE, {}, 3 * 3600);
check('for gammelt løb afvises', r.data.error === 'rejected');
r = await call('GET', '/total');
check('afviste løb tæller ikke i det fælles tal', r.data.total === OK.antal, String(r.data.total));
{
  const a = await call('POST', '/run/start', { pid: 'spiller-maja-01', level: BANE });
  const b = await call('POST', '/run/start', { pid: 'spiller-maja-01', level: BANE2 });
  now += OK.sek * 1000;
  r = await call('POST', '/run/finish', { pid: 'spiller-maja-01', run: a.data.run, score: 500, [FELT]: 5, stars: 1 });
  check('kun ét åbent løb pr. spiller', r.data.ok === false && r.data.error === 'stale');
  r = await call('POST', '/run/finish', { pid: 'spiller-maja-01', run: b.data.run, score: 500, [FELT]: 5, stars: 2 });
  check('det nyeste løb gælder', r.data.ok && r.data.score === OK.score + 500 && r.data.total === OK.antal + 5, JSON.stringify(r.data));
}
r = await play('spiller-maja-01', BANE, { score: 1000, antal: 6, stars: 1 });
check('bedste point pr. bane gemmes, og alt tæller i det fælles tal', r.data.ok && r.data.best === OK.score && r.data.total === OK.antal + 11, JSON.stringify(r.data));

// navne
r = await play('spiller-grim-01', BANE, { score: NAVNE.grim, antal: GRIM_ANTAL, name: 'FUCK' });
check('grimt navn afvises, men løbet tæller', r.data.ok && r.data.name === false && r.data.total === OK.antal + 11 + GRIM_ANTAL, JSON.stringify(r.data));
r = await play('spiller-grim-02', BANE, { score: NAVNE.grim2, antal: 0, name: 'P1K' });
check('grimt navn med tal i stedet for bogstaver afvises', r.data.ok && r.data.name === false);
r = await play('spiller-kort-01', BANE, { score: NAVNE.kort, antal: 0, name: 'A' });
check('navn på ét tegn afvises', r.data.ok && r.data.name === false);
r = await play('spiller-lang-01', BANE, { score: NAVNE.lang, antal: 0, name: 'ABCDEFGHIJKLMNOPQ' });
check('langt navn klippes til 12 tegn', r.data.ok && r.data.name === true);
r = await play('spiller-uden-01', BANE, { score: NAVNE.uden, antal: 0 });
check('løb uden navn godkendes', r.data.ok && r.data.name === null);
r = await play('spiller-lasse-1', BANE, { score: NAVNE.lasse, antal: 0, name: 'LASSE', fig: 1 });
check('almindeligt navn med et grimt ord indeni går igennem', r.data.ok && r.data.name === true);

// lister
r = await call('GET', `/top?level=${BANE}&me=spiller-lasse-1`);
let t = r.data;
check('topliste pr. bane er sorteret', t.level === BANE && t.players[0].name === 'MAJA' && t.players[0].score === OK.score && t.players[1].name === 'LASSE' && t.players[1].me === true && t.players[0].me === false && t.count === 7, t.players.map((p) => `${p.name}:${p.score}`).join(' '));
check('grimme og for korte navne står ikke på listen', !/FUCK|P1K/.test(JSON.stringify(t)) && t.players.filter((p) => p.name === '').length === 4);
check('langt navn er klippet', t.players.some((p) => p.name === 'ABCDEFGHIJKL'));
check('figuren følger med', t.players[0].fig === 2 && t.players[1].fig === 1);
r = await call('GET', '/top?n=3');
t = r.data;
check('samlet topliste lægger banerne sammen', t.level === null && t.players.length === 3 && t.players[0].name === 'MAJA' && t.players[0].score === OK.score + 500 && t.players[0].stars === 5 && t.count === 7, JSON.stringify(t.players[0]));
check('ingen pid sendes ud', !JSON.stringify(t).includes('spiller-'));
r = await call('GET', '/top?level=findes-ikke');
check('topliste for ukendt bane afvises', r.status === 400);
r = await call('GET', '/total');
check('det fælles tal er summen af alle godkendte løb', r.data.total === OK.antal + 11 + GRIM_ANTAL, String(r.data.total));

// CORS og adgang
r = await call('POST', '/run/start', { pid: 'spiller-maja-01', level: BANE }, { Origin: 'https://ond.example' });
check('fremmed side kan ikke starte løb', r.status === 403);
r = await call('GET', '/total', null, { Origin: 'https://ond.example' });
check('CORS: fremmed side får ikke sin egen adresse tilbage', r.res.headers.get('Access-Control-Allow-Origin') === ORIGIN);
r = await call('GET', '/total');
check('CORS: spillets side er tilladt', r.res.headers.get('Access-Control-Allow-Origin') === ORIGIN && r.res.headers.get('Vary') === 'Origin');
{
  const res = await raw('OPTIONS', '/run/start');
  check('CORS: preflight svarer 204 med POST og Content-Type', res.status === 204 && /POST/.test(res.headers.get('Access-Control-Allow-Methods')) && /Content-Type/.test(res.headers.get('Access-Control-Allow-Headers')));
}
r = await call('POST', '/run/start', { pid: 'kort', level: BANE });
check('ugyldigt pid afvises', r.status === 400);
{
  const res = await worker.fetch(new Request('https://x.test/run/start', { method: 'POST', headers: { Origin: ORIGIN }, body: 'ikke json' }), env, {});
  check('ugyldig JSON afvises', res.status === 400);
}
r = await call('GET', '/findes-ikke');
check('ukendt adresse giver 404', r.status === 404);

// admin
r = await call('GET', '/admin/players');
check('admin kræver kodeord', r.status === 401);
const ADM = { Authorization: 'Bearer test-token-1234567890' };
r = await call('GET', '/admin/rejected', null, ADM);
check('afviste løb kan ses', r.data.rejected.length === 6 && r.data.rejected.some((x) => /for hurtigt/.test(x.note)) && r.data.rejected.some((x) => /for mange point/.test(x.note)), String(r.data.rejected.length));
await call('POST', '/admin/hide', { pid: 'spiller-maja-01' }, ADM);
r = await call('GET', `/top?level=${BANE}`);
check('skjult spiller forsvinder fra listerne', r.data.players[0].name === 'LASSE' && r.data.count === 6);

// spam
{
  let sidste = null;
  for (let i = 0; i < 45; i++) sidste = await call('POST', '/run/start', { pid: 'spiller-spam-01', level: BANE });
  check('for mange løb fra samme spiller bremses', sidste.status === 429);
}
check('ip-adressen gemmes ikke', !JSON.stringify(db.prepare('SELECT * FROM hits').all()).includes('1.2.3.4') && !JSON.stringify(db.prepare('SELECT * FROM players').all()).includes('1.2.3.4'));

console.log(failed ? `\n${failed} AF ${antalTjek} TJEK FEJLEDE` : `\nALT OK (${antalTjek} tjek)`);
process.exit(failed ? 1 : 0);
