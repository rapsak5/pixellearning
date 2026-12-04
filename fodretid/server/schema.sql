-- Tabeller til fodretid-scores (Cloudflare D1). Køres én gang i databasens Console i Cloudflare,
-- eller med: npx wrangler d1 execute fodretid-scores --remote --file=schema.sql
-- players: én række pr. telefon (pid er et tilfældigt id). name er valgfrit og filtreret. fig er den valgte figur.
-- scores:  spillerens bedste resultat pr. bane. runs: løb, serveren har startet. totals: det fælles tal. hits: tæller kald mod spam.
CREATE TABLE IF NOT EXISTS players (pid TEXT PRIMARY KEY, name TEXT, fig INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL DEFAULT 0, stars INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, updated INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS players_rank ON players (hidden, score DESC, updated ASC);
CREATE TABLE IF NOT EXISTS scores (pid TEXT NOT NULL, level TEXT NOT NULL, score INTEGER NOT NULL, stars INTEGER NOT NULL DEFAULT 0, antal INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL, PRIMARY KEY (pid, level));
CREATE INDEX IF NOT EXISTS scores_level ON scores (level, score DESC, updated ASC);
CREATE TABLE IF NOT EXISTS runs (id TEXT PRIMARY KEY, pid TEXT NOT NULL, level TEXT NOT NULL, started INTEGER NOT NULL, state INTEGER NOT NULL DEFAULT 0, score INTEGER, antal INTEGER, finished INTEGER, note TEXT);
CREATE INDEX IF NOT EXISTS runs_pid ON runs (pid, state);
CREATE INDEX IF NOT EXISTS runs_state ON runs (state, finished);
CREATE TABLE IF NOT EXISTS totals (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS hits (k TEXT NOT NULL, w INTEGER NOT NULL, n INTEGER NOT NULL, exp INTEGER NOT NULL, PRIMARY KEY (k, w));
