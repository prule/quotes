# 0002. Keep the published site as plain HTML, CSS, and vanilla JavaScript

Status: Accepted

## Context

`web.md` defaults to Vite, React, React Router, TypeScript, Tailwind, and shadcn/ui, and loads `operations.md`, `subsystems.md`, and `app.md` for web applications with services behind them.
Daily Motivation Quotes is a small static site of JSON-backed quotes and static HTML story pages with no backend, no user accounts, no build-time compilation, and no runtime dependencies.

Options considered:

- Migrate the site to Vite + React + TypeScript — rejected as unnecessary complexity for a single-page quote viewer and static HTML articles.
- Keep zero tooling at all — rejected because the repository still needs formatting, linting, duplication checks, unit tests, and Playwright accessibility tests.

## Decision

Keep the published site in `docs/` as plain HTML, CSS, and vanilla JavaScript with no framework or bundler. Use `pnpm` at the repository root exclusively for development and verification tooling (Prettier, oxlint, jscpd, Vitest, Playwright with Serenity/JS and `@axe-core/playwright`, and Husky). Do not load `app.md`, `operations.md`, or `subsystems.md`, except for exposing `/version.json` via `engineering-rules/scripts/write-version.sh`.

## Consequences

- **Good**: Zero runtime bundle, instant static serving from `docs/`, and full automated quality gates in dev and CI.
- **Bad**: Client JavaScript in `docs/quotes.js` does not get compile-time TypeScript checking, so correctness relies on oxlint, Vitest unit tests, and Playwright E2E tests. GitHub Pages also enforces fixed cache headers (`max-age=600`), so `/version.json` cannot be served with `Cache-Control: no-cache` in production (the local preview server still sets `no-cache` and is tested for it).
