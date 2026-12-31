# AGENTS.md

Guidance for AI agents working in this repository.

## Overview

**Daily Motivation Quotes** — a static website of motivational quotes and long-form
"success story" articles, published at <https://www.dailymotivationquotes.com>.
It is plain HTML/CSS/vanilla JS with **no framework, no build step, and no bundler**.

## Running locally / deploying

- **Published root is `docs/`.** GitHub Pages serves `docs/` directly; the custom
  domain is set by `docs/CNAME`. Deploying = merging to `main` and letting Pages redeploy.
- **There is no build step.** Edit files in `docs/` and they ship as-is.
- **Local preview:**
  ```sh
  cd docs && npx serve
  ```

## Repository layout

| Path | Role |
|------|------|
| `docs/` | The published site (everything here is public). |
| `docs/index.html` | Home page — shows a random quote + rotating story links. |
| `docs/quotes.js` | All client logic; fetches the JSON data files at runtime. |
| `docs/*.json` | Runtime data: `quotes.json`, `posts.json`, `posts-video.json`, `stories.json`. |
| `docs/stories/*.html` | Published long-form success-story pages. |
| `docs/{llms.txt,robots.txt,sitemap.xml}` | SEO/discovery files that enumerate the stories. |
| `docs/books/` | Published book-summary pages. |
| `notes/` | **Unpublished** source drafts (`notes/stories/`, `notes/books/`) — not served. |
| `sql/` | SQL `INSERT` statements for the quotes — a parallel source of the quote data. |
| `openspec/` | OpenSpec change proposals and specs (planning artifacts). |

## Data flow

- `docs/quotes.js` fetches `quotes.json`, `posts.json`, and `stories.json` (and uses
  `posts-video.json`) at runtime and renders a random entry. It is vanilla JS — no
  imports, no compilation.
- **The quote data has two parallel sources:** `sql/V*.sql` and `docs/quotes.json`.
  They are not generated from each other automatically, so if you change quotes, **update
  both** to keep them in sync.

## Content conventions

- **New story:** add the page under `docs/stories/`, keep the draft/source in `notes/stories/`,
  and add an entry to `docs/stories.json`.
- **Keep SEO files in sync:** when stories change, update `docs/llms.txt`, `docs/robots.txt`,
  and `docs/sitemap.xml` accordingly.
- **Analytics:** every published HTML page carries the Cloudflare Web Analytics beacon before
  `</body>`. If you add a page, include the same beacon `<script>` tag. Do not commit any new
  tokens/secrets beyond the existing beacon token already in the pages.

## Gotchas

- **Instagram video embeds fail in Safari** due to Intelligent Tracking Prevention (ITP),
  which blocks the cross-site cookies/scripts the embed needs. Use **text-only Instagram posts**
  and **YouTube Shorts** for video instead.

## Verify

All of these must pass:

- `cd docs && npx serve`, then look at each page the change touches
- each scenario tried by hand, because there is no test runner yet

## Process

Before you start a backlog item, read [`engineering-rules/process/backlog-item.md`](engineering-rules/process/backlog-item.md) and follow it. This project differs in these ways:

- **Tests** (step 2): there is no test runner, so try each scenario by hand and put the result in the PR.
- A content change needs no backlog item either.

## Engineering rules

Follow the engineering rules, loaded here from `engineering-rules/`. Say so before deviating.

If your tool does not expand the `@` lines below, open and read each of those files before you start.

@engineering-rules/rules/core.md
@engineering-rules/rules/security.md
@engineering-rules/rules/testing.md
@engineering-rules/rules/docs.md
@engineering-rules/rules/web.md

`engineering-rules/` is vendored from github.com/prule/engineering-rules. **Never edit it here.** Change it upstream, then pull with `git subtree pull --prefix engineering-rules https://github.com/prule/engineering-rules.git main --squash`. A PR that pulls it gets a merge commit, not a squash, so the `git-subtree-split` line survives for the next pull.

## Deviations from the rules

- The rules are in `engineering-rules/`, not `docs/rules/`, because GitHub Pages publishes everything in `docs/`. Put ADRs and other internal docs outside `docs/` for the same reason.
- No framework, package manager or build step, on purpose: plain HTML, CSS and JavaScript, so `web.md`'s Vite, React and pnpm don't apply. `app.md`, `operations.md` and `subsystems.md` aren't loaded: this is a static site with no service behind it.

## Not yet aligned with the rules

These predate the engineering rules. They are gaps to close, not choices; do not copy them.

- No `./run` script, `.editorconfig`, `renovate.json` or `sonar-project.properties`.
- No tests, formatter, linter, commit hooks or CI.
