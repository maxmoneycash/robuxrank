# RobuxRank CLI Reference

Every `<game>` argument accepts any of:
- **Universe ID**: `6035872082`
- **Roblox game URL**: `https://www.roblox.com/games/17625359962/RIVALS`
- **RobuxRank URL**: `https://robuxrank.pages.dev/game/6035872082`
- **Game name**: `"RIVALS"` (resolved via search)
- **Place ID**: `17625359962 --place` (converted via Roblox's public zero-auth Universes API)

## High-Level Developer Workflows

| Command | Description | Key Flags |
| --- | --- | --- |
| `robuxrank audit <game>` | Full audit: genre benchmark, pass pricing flags, missing pass kinds, badge cliff, update impact, est. revenue & next actions | `--markdown`, `--json`, `--place` |
| `robuxrank compare <g1> <g2> [g3..]` | Head-to-head comparison of 2–5 games with category leaders | `--markdown`, `--json` |
| `robuxrank report <game>` | Generate a shareable Markdown studio report | `--out <file.md>`, `--place` |
| `robuxrank watch <game>` | Live terminal CCU & momentum monitor with session peak tracking | `--interval <sec>`, `--count <n>`, `--once`, `--alert-drop <pct>`, `--json` |
| `robuxrank resolve <game>` | Convert a Roblox URL, Place ID, or name into a canonical Universe ID | `--place`, `--json` |

## Game Data Commands

| Command | Description | Key Flags |
| --- | --- | --- |
| `robuxrank game <game>` | Live scorecard (CCU, 1h/6h/24h trend, peaks, visits, like ratio, est. earnings) | `--json`, `--place` |
| `robuxrank benchmark <game>` | Genre percentiles (CCU, visits/day, est. earnings, like ratio, 30d updates) + update impact | `--json`, `--place` |
| `robuxrank passes <game>` | Game Pass pricing table vs genre peer medians & percentiles | `--json`, `--place` |
| `robuxrank badges <game>` | Badge completion funnel & steepest drop-off cliff | `--json`, `--place` |
| `robuxrank updates <game>` | Detected updates with before/after CCU | `--limit <n>`, `--json` |
| `robuxrank revenue <game>` | Modelled daily/monthly/yearly USD & Robux estimate range | `--json`, `--place` |
| `robuxrank series <game>` | CCU time series | `--range 24h\|7d\|all`, `--resolution raw\|5m\|1h` |
| `robuxrank embed <game>` | Widget payload & drop-in HTML embed snippet | `--json`, `--place` |

## Market & Discovery Commands

| Command | Description | Key Flags |
| --- | --- | --- |
| `robuxrank top` | Top games leaderboard | `--sort ccu\|peak_24h\|earnings\|trend`, `--genre <name>`, `--limit <n>` |
| `robuxrank search <query>` | Search tracked games by name | `--json` |
| `robuxrank charts` | Roblox Explore charts by country & device | `--country us\|br\|all\|...`, `--device computer\|high_end_phone\|...` |
| `robuxrank movers` | Biggest CCU gainers & losers | `--window 1h\|6h\|24h`, `--limit <n>` |
| `robuxrank records` | New all-time player records | `--window 24h\|7d`, `--limit <n>` |
| `robuxrank trends` | Surging title keywords, templates & `[TAGS]` in new games | `--json` |
| `robuxrank icons` | Recent icon & thumbnail swaps | `--kind all\|icon\|thumbnail`, `--limit <n>` |
| `robuxrank thumbnails` | Top game artwork gallery by genre | `--genre all\|Shooter\|...`, `--limit <n>` |
| `robuxrank status` | Roblox platform status + top-50 CCU pulse | `--json` |
| `robuxrank genres` | Genre market share, median CCU & estimated earnings | `--json` |
| `robuxrank studios` | Top studios by total CCU | `--limit <n>` |
| `robuxrank summary` | Single-call pulse across all RobuxRank dev tools | `--json` |

## AI & Setup Commands

| Command | Description |
| --- | --- |
| `robuxrank mcp` | Start the stdio MCP server (23 tools + 6 prompts) |
| `robuxrank install-skills` | Install 6 AI skills (`--target claude\|cursor\|codex\|both\|all`, `--global`) |
| `robuxrank setup [editor]` | Print MCP config for `claude`, `cursor`, `windsurf`, `vscode`, or `codex` |
| `robuxrank doctor` | Check Node version, API connectivity/latency, and bundled skills |

## Global Options

- `--json` — Raw JSON output for scripting and `jq` pipelines
- `--markdown`, `--md` — Markdown output (supported on `audit` and `compare`)
- `--place` — Interpret numeric `<game>` input as a Roblox Place ID
- `--base-url <url>` — Override API base URL (or set `ROBUXRANK_BASE_URL`)
