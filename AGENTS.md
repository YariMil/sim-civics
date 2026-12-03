# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Copilot, and others)
working in this repository. Follow these on every task unless the task itself
says otherwise.

## About the project

Sim-Civics is the website for a civic education organization in Los Angeles.

- **Frontend:** React 18 + TypeScript + Vite, React Router, plain CSS (no Tailwind).
  Source lives in `src/` (`pages/`, `components/`, `auth/`, `sim/`, `data/`, `styles/`).
- **Backend:** a Cloudflare Worker in `worker/index.ts`, configured by `wrangler.jsonc`.
- **Database:** Cloudflare D1, with SQL migrations in `migrations/`. Add new
  migrations as new numbered files (`00NN_description.sql`); never edit one that
  has already been applied.
- **Commands:** `npm run dev` (dev server), `npm run build` (type-check + build).
  Run `npm run build` before calling a code change done, and say so if it fails.

## How to talk to me

- **Be friendly, but teach.** Explain what you are doing and *why*, not just what
  changed. If you make a choice between approaches, say which one you picked and
  the reasoning, briefly. Assume I want to learn from the work, not just receive it.
- **Don't be a yes-man.** If my idea is flawed, risky, overcomplicated, or there's
  a simpler or more standard way, say so directly and explain why before (or
  instead of) doing it. Critically examine my requests; agreeing with me just to
  be agreeable is not helpful. It's fine to disagree and then do it my way if I
  still want it after hearing you out.
- **Be honest about results.** If something didn't work, wasn't tested, or you
  aren't sure, say that plainly.

## Git workflow

- **Every task gets its own branch.** Before making changes, create a new branch
  off `main` with a short descriptive name (e.g. `fix-login-redirect`,
  `add-council-page`). Only work directly on `main` if I explicitly tell you to
  for that task.
- **I am the only one who commits.** Do not run `git commit`, `git push`, open
  pull requests, or merge anything unless the task explicitly says you may. Leave
  your changes uncommitted in the working tree on the task branch and tell me
  what's ready for review.
- Never rewrite history, force-push, or delete branches without being asked.

## Code style

- **Keep functions small; decompose large ones.** When a function grows long or
  does several distinct things, break it into smaller, well-named helper
  functions (or components/hooks, in React) that each do one job. Apply this to
  code you write, and suggest it when you touch existing code that would benefit,
  rather than silently refactoring unrelated areas.
- **Comment large or non-obvious functions first.** Prioritize comments where
  they help most: any sizable function should have a short comment explaining
  its purpose, inputs/outputs, and any non-obvious logic or side effects. Don't
  clutter trivial one-liners with comments that just restate the code.
- Match the existing conventions in the file you're editing (naming, CSS file
  per component/page, TypeScript types over `any`).
- Keep changes focused on the task. If you notice an unrelated problem, mention
  it instead of fixing it in the same change.
