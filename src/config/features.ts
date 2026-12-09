/**
 * Turns on accounts (sign up with a password, log in, /account). Needs the D1 database
 * from wrangler.jsonc. When false, the Sign Up page collects newsletter signups only
 * and never asks for a password.
 */
export const ACCOUNTS_ENABLED = true;

/**
 * Shows profile photos on the Simulation page's Leadership Roster. When false, every card shows
 * initials instead. The photo files in public/images/leadership/ are still deployed either way.
 */
export const LEADERSHIP_PHOTOS_ENABLED = false;
