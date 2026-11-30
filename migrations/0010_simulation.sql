-- The Wimbishville simulation, run from the Simulation Administrator page.

-- The city's current stats, shown on the Simulation page. Starts from the values the site showed before.
CREATE TABLE sim_stats (
  key   TEXT    PRIMARY KEY, -- environment, economy, tax, education, livability, crime, approval
  value INTEGER NOT NULL CHECK (value BETWEEN 0 AND 100)
);

INSERT INTO sim_stats (key, value) VALUES
  ('environment', 50),
  ('economy',     45),
  ('tax',         60),
  ('education',   55),
  ('livability',  50),
  ('crime',       25),
  ('approval',    47);

-- One row per finished session (meeting).
CREATE TABLE sim_sessions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id    TEXT    NOT NULL UNIQUE, -- stops a double-click from applying a session twice
  stats_before TEXT    NOT NULL,        -- JSON
  stats_after  TEXT    NOT NULL,        -- JSON
  created_at   INTEGER NOT NULL         -- unix ms
);

-- Each ordinance voted on in a session.
CREATE TABLE sim_ordinances (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES sim_sessions(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL,
  title      TEXT    NOT NULL,
  text       TEXT    NOT NULL,
  effects    TEXT    NOT NULL, -- JSON: change per stat, -10 to 10
  present    INTEGER NOT NULL,
  ayes       INTEGER NOT NULL,
  nays       INTEGER NOT NULL,
  abstains   INTEGER NOT NULL,
  passed     INTEGER NOT NULL  -- 1 when ayes > nays
);

CREATE INDEX sim_ordinances_session ON sim_ordinances(session_id, position);
