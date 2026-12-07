-- One row per current-password check when a signed-in member changes their email or password,
-- so someone holding a stolen session can't keep guessing the password behind it.
-- Rows are removed once the right password is entered, and old ones expire after the lock window.
CREATE TABLE password_attempts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL -- unix ms
);

CREATE INDEX password_attempts_user_time ON password_attempts(user_id, created_at);
