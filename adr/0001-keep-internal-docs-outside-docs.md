# 0001. Keep internal documentation outside `docs/`

Status: Accepted

## Context

The engineering rules expect vendored rules in `docs/rules/` and ADRs in `docs/adr/`.
This repository publishes directly to GitHub Pages from the `docs/` directory (`https://www.dailymotivationquotes.com`), so any file placed under `docs/` is served publicly on the live site.

Options considered:

- Keep rules and ADRs in `docs/rules/` and `docs/adr/` — rejected because internal contributor docs and rules would be publicly served under the site's domain and indexed by search engines.
- Move the published site to another folder (e.g., `public/` or a build output branch) — rejected to avoid changing the existing GitHub Pages legacy `/docs` source configuration unnecessarily.

## Decision

Keep vendored engineering rules in `engineering-rules/` and ADRs in `adr/` at the repository root, outside `docs/`.

## Consequences

- **Good**: `docs/` contains only files intended for public web serving.
- **Bad**: Paths differ from the default `docs/rules/` and `docs/adr/` paths referenced in the shared rules, so `AGENTS.md` and scripts must reference `engineering-rules/` and `adr/` explicitly.
