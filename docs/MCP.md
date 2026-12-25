# RobuxRank MCP Server Reference

The RobuxRank MCP server exposes **23 live tools** and **6 built-in workflow prompts** over `stdio` with **zero API keys and zero authentication**.

## Quick Setup

Run `npx -y github:maxmoneycash/robuxrank setup` to print copy-paste configs for Claude Code, Cursor, Windsurf, VS Code, and Codex CLI.

## Built-In MCP Prompts (Slash Commands)

| Prompt | Arguments | What it runs |
| --- | --- | --- |
| `audit-game` | `game` | Full live-ops, genre benchmark, pass pricing, and badge funnel audit |
| `compare-competitors` | `games` | Head-to-head teardown of 2–5 games |
| `price-passes` | `game` | Game Pass pricing audit vs genre P25 / median / P75 |
| `post-update-check` | `game` | Check Roblox status, then measure before/after CCU lift of recent updates |
| `find-breakout-niche` | `genre?` | Surging title keywords, movers, records, and genre gaps |
| `fix-onboarding-funnel` | `game` | Diagnose the steepest badge completion cliff |

## Tools (23)

### Workflows & Resolution
- `robuxrank_resolve_game` — Convert a Roblox URL, Place ID, RobuxRank URL, or game name into a Universe ID
- `robuxrank_game_audit` — Full one-call developer audit (benchmark + passes + badges + revenue + platform status + next actions)
- `robuxrank_compare_games` — Side-by-side comparison of 2–5 games with category leaders

### Game Analytics
- `robuxrank_game_scorecard` — Live scorecard (CCU, 1h/6h/24h changes, peaks, visits, like ratio, est. earnings)
- `robuxrank_game_benchmark` — Genre percentiles & before/after update impact
- `robuxrank_pass_benchmark` — Game Pass pricing vs genre peers (P25, median, P75, percentile)
- `robuxrank_badge_funnel` — Badge completion funnel & steepest drop-off cliff
- `robuxrank_game_updates` — Detected updates with before/after CCU
- `robuxrank_game_revenue` — Modelled daily/monthly/yearly revenue range *(estimates, never real payouts)*
- `robuxrank_game_series` — CCU time series (`24h`, `7d`, `all`)
- `robuxrank_game_embed` — Embed widget payload & HTML snippet

### Market, Charts & Discovery
- `robuxrank_top_games` — Leaderboard by CCU, 24h peak, estimated earnings, or trend
- `robuxrank_search_games` — Search tracked games by name
- `robuxrank_explore_charts` — Roblox Explore charts by country & device
- `robuxrank_market_movers` — Biggest CCU gainers & losers (`1h`, `6h`, `24h`)
- `robuxrank_new_highs` — Games hitting new all-time CCU records (`24h`, `7d`)
- `robuxrank_name_trends` — Surging words, templates & `[TAGS]` in new game names
- `robuxrank_media_changes` — Recent icon & thumbnail swaps
- `robuxrank_media_gallery` — Top game artwork gallery by genre
- `robuxrank_platform_status` — Roblox platform status + top-50 CCU pulse
- `robuxrank_genres` — Genre market share, median CCU & estimated earnings
- `robuxrank_studios` — Top studios by total CCU
- `robuxrank_devtools_summary` — Single-call summary across all dev tools
