# robuxrank-dev

Zero-auth **MCP server**, **Claude Code / Cursor AI skills pack**, **CLI**, and **TypeScript SDK** for Roblox developers — backed by [RobuxRank](https://robuxrank.pages.dev/tools)'s free public API.

No API key, no sign-up, no scraping. Every tool reads live data from [`https://robuxrank.pages.dev`](https://robuxrank.pages.dev/developers).

---

## Quick Start

`--allow-git=root` is for npm 12, which refuses to run a package from GitHub without it. Older versions run fine with it too.

### 1. Claude Code (MCP + Skills)

Add the MCP server:

```bash
claude mcp add robuxrank -- npx -y --allow-git=root github:maxmoneycash/robuxrank-dev mcp
```

Install the 4 Roblox developer skills into `.claude/skills/`:

```bash
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev install-skills --target claude
```

### 2. Cursor (MCP + Skills)

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "robuxrank": {
      "command": "npx",
      "args": ["-y", "--allow-git=root", "github:maxmoneycash/robuxrank-dev", "mcp"]
    }
  }
}
```

Install the 4 skills into `.cursor/skills/`:

```bash
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev install-skills --target cursor
```

### 3. CLI

```bash
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev top --limit 10
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev passes 6035872082
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev benchmark 6035872082
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev charts --country br --device high_end_phone
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev trends
npx -y --allow-git=root github:maxmoneycash/robuxrank-dev status --json
```

Or clone and run locally:

```bash
git clone https://github.com/maxmoneycash/robuxrank-dev.git
cd robuxrank-dev
npm install && npm run build
node dist/cli.js top --limit 10
```

---

## Example Agent Prompts

Once the MCP server and skills are installed in Claude Code or Cursor, ask directly:

- *"Audit RIVALS's game pass pricing against top Shooter peers and suggest price tests."*
- *"Benchmark universe 10563114921 against its genre and check whether its last 3 updates lifted CCU."*
- *"Inspect the badge funnel for universe 6035872082 and find the steepest onboarding drop-off."*
- *"What title keywords and [TAGS] are surging on Roblox right now, and what's breaking out on Brazil mobile Explore charts?"*
- *"Is Roblox having an outage right now, or did only my game's CCU drop?"*

---

## Included AI Skills (`skills/`)

| Skill | What it does |
| --- | --- |
| `roblox-pass-pricing` | Audits Game Pass prices (VIP, 2x, bundles, etc.) against live genre P25/median/P75 peer prices |
| `roblox-update-benchmark` | Checks Roblox status, benchmarks a game against genre percentiles, and measures before/after update CCU impact |
| `roblox-breakout-research` | Combines genre medians, 7-day all-time CCU records, regional/device Explore charts, and surging title keywords |
| `roblox-badge-funnel` | Turns live badge award counts (all-time & 24h) into a progression funnel and isolates onboarding drop-off cliffs |

Install into Claude Code, Cursor, or both:

```bash
robuxrank install-skills --target both           # current project (.claude/skills & .cursor/skills)
robuxrank install-skills --target both --global  # user home directory
```

---

## MCP Tools (20 Live Endpoints)

| Tool | Endpoint | Description |
| --- | --- | --- |
| `robuxrank_top_games` | `/api/v1/leaderboard` | Tracked games ranked by CCU, 24h peak, earnings, or trend (optional genre filter) |
| `robuxrank_search_games` | `/api/v1/search` | Search tracked games by name to resolve universe IDs |
| `robuxrank_game_scorecard` | `/api/v1/universes/{id}` | Full live scorecard: CCU, 1h/6h/24h changes, peaks, visits/day, like ratio, est. earnings |
| `robuxrank_game_series` | `/api/v1/universes/{id}/series` | Historical CCU time series (`24h`, `7d`, `all`; `raw`, `5m`, `1h`) |
| `robuxrank_game_benchmark` | `/api/v1/universes/{id}/benchmark` | Genre percentiles for CCU, visits, earnings, likes, plus update impact |
| `robuxrank_pass_benchmark` | `/api/v1/universes/{id}/pass-benchmark` | Public Game Pass prices vs genre peer medians by pass type |
| `robuxrank_badge_funnel` | `/api/v1/universes/{id}/badge-funnel` | All-time and 24h badge funnel with steepest drop-off cliff |
| `robuxrank_game_updates` | `/api/v1/universes/{id}/updates` | Detected updates with 3h before/after time-weighted CCU |
| `robuxrank_game_revenue` | `/api/v1/revenue/game/{id}` | Modelled low–mid–high daily/monthly/yearly Robux & USD revenue estimate |
| `robuxrank_game_embed` | `/api/v1/embed/game/{id}` | Compact live widget payload + HTML embed snippet |
| `robuxrank_explore_charts` | `/api/v1/charts` | Roblox Explore charts by country (`all`, `us`, `br`, `ph`, …) and device |
| `robuxrank_market_movers` | `/api/v1/market/movers` | Biggest CCU gainers and losers over `1h`, `6h`, or `24h` |
| `robuxrank_new_highs` | `/api/v1/market/new-highs` | Games setting new tracked all-time CCU records (`24h` or `7d`) |
| `robuxrank_name_trends` | `/api/v1/market/name-trends` | Surging words, title templates, and `[TAGS]` in new games (30d vs prior 60d) |
| `robuxrank_media_changes` | `/api/v1/market/media-changes` | Recent icon & 16:9 thumbnail swaps with 6h/24h CCU delta |
| `robuxrank_media_gallery` | `/api/v1/market/media-gallery` | Current icons & thumbnails of top games overall or by genre |
| `robuxrank_platform_status` | `/api/v1/platform/status` | Roblox official status page + live top-50 CCU pulse |
| `robuxrank_genres` | `/api/v1/genres` | Total CCU, game count, market share, median CCU & est. daily earnings by genre |
| `robuxrank_studios` | `/api/v1/studios` | Top Roblox studios ranked by total CCU across their games |
| `robuxrank_devtools_summary` | `/api/v1/devtools/summary` | One live metric per RobuxRank dev tool |

---

## CLI Commands

Every command prints a readable table by default and supports `--json` for scripting:

```text
robuxrank top [--sort ccu|peak_24h|earnings|trend] [--genre <genre>] [--limit <n>]
robuxrank search <query>
robuxrank game <universeId>
robuxrank series <universeId> [--range 24h|7d|all] [--resolution raw|5m|1h]
robuxrank benchmark <universeId>
robuxrank passes <universeId>
robuxrank badges <universeId>
robuxrank updates <universeId> [--limit <n>]
robuxrank revenue <universeId>
robuxrank embed <universeId>
robuxrank charts [--country all|us|br|...] [--device computer|high_end_phone|low_end_phone|console|vr]
robuxrank movers [--window 1h|6h|24h] [--limit <n>]
robuxrank records [--window 24h|7d] [--limit <n>]
robuxrank trends
robuxrank icons [--kind all|icon|thumbnail] [--limit <n>]
robuxrank thumbnails [--genre all|Shooter|...] [--limit <n>]
robuxrank status
robuxrank genres
robuxrank studios [--limit <n>]
robuxrank summary
robuxrank mcp
robuxrank install-skills [--target claude|cursor|both] [--global]
```

---

## TypeScript SDK

```ts
import { RobuxRankClient } from "robuxrank-dev";

const rr = new RobuxRankClient();

const passes = await rr.passBenchmark(6035872082);
console.log(passes.name, passes.summary.my_median, passes.summary.peer_passes?.median);

const charts = await rr.charts({ country: "us", device: "high_end_phone" });
console.log(charts.charts[0]?.name, charts.charts[0]?.games.slice(0, 3));
```

---

## Links

- **Web Dev Tools Hub:** https://robuxrank.pages.dev/tools
- **Public API Docs & Embeds:** https://robuxrank.pages.dev/developers
- **Explore Charts:** https://robuxrank.pages.dev/charts
- **New Player Records:** https://robuxrank.pages.dev/records

All game metrics come from Roblox's public APIs; modelled revenue figures are explicitly labelled as estimates.

## License

MIT
