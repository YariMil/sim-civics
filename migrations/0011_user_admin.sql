-- Internal "Administrator" flag. Only admins see the Simulation Login button on their Account page.
-- There is no way to set it from the site: turn it on for an account directly in the database, e.g.
--   UPDATE users SET is_admin = 1 WHERE email = '<email>';
ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;
