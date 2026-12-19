# AGENTS.md

## Branches

`main` deploys to production on every push, so it changes only through a release the user asks for. Cut every branch from `v2.0` and open its PR into `v2.0`. Push `v2.0` itself only when asked.

Vercel deploys `main` alone (`vercel.json`): other branches and PRs get no Preview and no Vercel check. The site is static (`output: 'static'`, no adapter), so Vercel serves the built `dist/` as it is.

## Checks

`pnpm check` runs the types, then one Playwright smoke test: the production build opens and its parts arrive. CI runs it on every PR.

That is the only test, on purpose: `GLOSSARY.md` and `docs/adr/` hold the specification. Don't add others; look at a change in the browser instead.

## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/` in this repo. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
