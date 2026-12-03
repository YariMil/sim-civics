-- Sessions for the Simulation Administrator, who logs in with the SIM_ADMIN_KEY secret instead of an account.
-- Only a SHA-256 hash of each session token is stored, like member sessions.
CREATE TABLE sim_admin_sessions (
  token_hash TEXT    PRIMARY KEY,
  expires_at INTEGER NOT NULL -- unix ms
);

CREATE INDEX sim_admin_sessions_expires_at ON sim_admin_sessions(expires_at);
