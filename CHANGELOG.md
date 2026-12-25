# Changelog

## 0.2.0 — 2026-12-25
### Added
- **Smart game resolution (`robuxrank resolve` & `robuxrank_resolve_game`)**: pass a Roblox game URL (`roblox.com/games/...`), Place ID (`--place`), RobuxRank URL, Universe ID, or game name to any game command. Uses Roblox's public zero-auth Universes API for Place ID → Universe ID conversion.
- **One-command developer audit (`robuxrank audit` & `robuxrank_game_audit`)**: combines genre benchmark, pass pricing flags & missing genre pass tiers, badge funnel cliff, recent update impact, estimated revenue, and concrete next actions in one call (supports `--markdown` and `--json`).
- **Head-to-head competitor comparison (`robuxrank compare` & `robuxrank_compare_games`)**: compare 2–5 games side by side with automatic category leaders (`--markdown` and `--json`).
- **Shareable studio reports (`robuxrank report <game> --out report.md`)**.
- **Live CCU terminal monitor (`robuxrank watch <game> --interval 60 --alert-drop 15`)**.
- **Editor setup & diagnostics (`robuxrank setup [editor]` & `robuxrank doctor`)** covering Claude Code, Cursor, Windsurf, VS Code, and Codex CLI.
- **6 built-in MCP Prompts** (`audit-game`, `compare-competitors`, `price-passes`, `post-update-check`, `find-breakout-niche`, `fix-onboarding-funnel`).
- **2 new AI skills** (`roblox-competitor-teardown`, `roblox-launch-checklist`) and `--target codex|all` support in `install-skills`.
- **Runnable studio automation examples** in `examples/` (Discord webhook daily pulse, GitHub Actions scheduled report, TypeScript SDK audit, HTML embed).
- **Automatic retry with backoff** on transient `429/502/503/504` responses in `RobuxRankClient`.

### Fixed
- Fixed `benchmark` formatting for `ratio` metrics (now prints `93.5%` instead of `1`) and `usd` metrics (now prints `$52.0K`).
- Fixed `benchmark` recent update deltas reading `ccu_delta_percent_6h` / `ccu_delta_percent_24h` instead of printing `—`.

## 0.1.0 — 2026-12-25
- Initial public release: 20 MCP tools, 4 AI skills, CLI, and TypeScript SDK.
