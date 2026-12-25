# AGENTS.md — `FaserF/TCL-Discussion-Telegram`

> Generic engineering, Git safety, exception hygiene, UTF-8, `<= 500` line limits, Late-2026 toolchain standards,
> and bot identity (`faserf-hermes-agent[bot]`) live centrally in **[`faserf-agy-suite`](https://faserf.github.io/repo-template/docs/agy-suite/)**
> (installed from `FaserF/repo-template/packages/faserf-agy-suite`). Do not duplicate them here.

## 1. Use `faserf-agy-suite` Features

- **Parallel / Hybrid Work:** Use `/fswarm` (native AGY `swarm` + OmniRoute, Paseo, Hermes & A2A; auto Zero-Host-Token DAG below 15% quota).
- **Offloading & Delegation:** `/fleet` & `/delegate` (node routing), `/omniroute` (`auto/fast` log/doc triage), `/paseo` (async repo edits), `/ssh-remote` (unified SSH).
- **Knowledge & Preflight:** `/vector-memory` (recall prior solutions), `/prompt-playbooks` (interactive `/grill-me` flows), `/repo-template-preflight` (pre-push checks).
- **Context Providers:** `@suite`, `@fswarm`, `@fleet`, `@memory`, `@ssh`, `@omniroute` · **Settings UI:** `/suite-settings` · **Quota Fallback:** `/relay`.
- **MCPHub & `gh` CLI:** Route external MCP tools via MCPHub (`$smart`); use high-level `gh` subcommands (`gh pr`, `gh run`, `gh issue`).
- Public repo: never commit private domains, Tailscale IPs, user-home paths, or secrets.

## 2. Python / Repository Verification

- Target Python 3.14/3.15, Node.js 24/26, and `faserf-ha-templates` / `faserf-addon-sdk` when applicable.
- Verify with `ruff check`, `mypy`/`pyright`, and `pytest` before pushing.

## 3. Fix & Push Plugin Bugs Upstream

- If you discover a bug, missing helper, or stale rule in `faserf-agy-suite` or `FaserF/repo-template`, **fix it upstream** in
  `FaserF/repo-template/packages/faserf-agy-suite`, verify with `pytest packages/faserf-agy-suite/tests` and
  `node packages/faserf-agy-suite/scripts/build-suite-ui.mjs --check`, and push to `main` (owner) or open a focused PR.
- Automated agent identity: [Hermes Agent GitHub App](https://github.com/apps/faserf-hermes-agent).
