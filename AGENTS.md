# AGENTS.md

**Daily Motivation Quotes** — static site at <https://www.dailymotivationquotes.com>, served directly from `docs/` via GitHub Pages.

## Tasks (`./run`)

- `./run setup` — install pinned dev tools, Chromium, and git hooks.
- `./run dev` — serve `docs/` at `http://127.0.0.1:4173`.
- `./run build` — write `docs/version.json` via `engineering-rules/scripts/write-version.sh`.
- `./run test` — format, lint, build, unit tests, and Playwright E2E tests.
- `./run verify` — check-only gate (lint, build, audit, unit + E2E tests; light checks for docs-only changes).

## Content & gotchas

- `docs/` is public; unpublished drafts live in `notes/`.
- New story: add `docs/stories/<slug>.html` (with the Cloudflare Web Analytics beacon before `</body>`), draft in `notes/`, update `docs/stories.json`, `docs/llms.txt`, `docs/robots.txt`, and `docs/sitemap.xml`.
- Safari ITP blocks Instagram video embeds: use text-only Instagram posts and YouTube Shorts for video.

## Process

Before a backlog item, read `engineering-rules/process/backlog-item.md`. Content-only changes need no backlog item.

## Deviations

- `adr/0001-keep-internal-docs-outside-docs.md`: rules live in `engineering-rules/` and ADRs in `adr/` because `docs/` is published.
- `adr/0002-plain-html-css-js-static-site.md`: plain HTML/CSS/vanilla JS site with dev-only `pnpm` tooling; `app.md`, `operations.md`, and `subsystems.md` are not loaded (except `/version.json`).

## Engineering rules

Never edit `engineering-rules/`. Pull updates upstream with `git subtree pull --prefix engineering-rules https://github.com/prule/engineering-rules.git main --squash` (merge commit, not squash).

If your tool does not expand the `@` lines below, open and read each of those files before you start.

@engineering-rules/rules/core.md
@engineering-rules/rules/security.md
@engineering-rules/rules/testing.md
@engineering-rules/rules/docs.md
@engineering-rules/rules/web.md
