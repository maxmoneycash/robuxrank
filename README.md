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

## Examples

Real output from the live public API, captured on December 24, 2026 at 11:07 PM PT. Numbers change as Roblox does.

### Compare a game's pass prices with its genre

```text
$ npx -y --allow-git=root github:maxmoneycash/robuxrank-dev passes 6035872082
Game Pass Pricing: [🎄] RIVALS (Universe 6035872082)
Genre: Shooter · Peer games: 74 (684 peer passes)
Passes: 8 · Median price: R$ 757 vs genre median R$ 295

Pass                      Kind                  Price  Peer Med  vs Med  Pctile
------------------------  -----------------  --------  --------  ------  ------
Heavy Duty Bundle!        Pets / items pack  R$ 1,425    R$ 249   5.72x     P97
Standard Weapons Bundle!  Pets / items pack    R$ 999    R$ 249   4.01x     P95
Energy Bundle!            Pets / items pack    R$ 975    R$ 249   3.92x     P95
Classic Bundle!           Pets / items pack    R$ 865    R$ 249   3.47x     P94
Exogun Bundle!            Pets / items pack    R$ 649    R$ 249   2.61x     P86
Medkit Bundle!            Pets / items pack    R$ 249    R$ 249   1.00x     P51
RPG Bundle!               Pets / items pack     R$ 95    R$ 249   0.38x     P22
Starter Bundle!           Pets / items pack     R$ 59    R$ 249   0.24x     P19

Link: https://robuxrank.pages.dev/game/6035872082/passes
```

RIVALS sells 8 passes with a median of R$ 757, against R$ 295 across 74 Shooter games. Its bundles sit between P86 and P97 of peer prices, while the Starter Bundle at R$ 59 is at P19.

### See which games lead right now

```text
$ npx -y --allow-git=root github:maxmoneycash/robuxrank-dev top --limit 5
Top Roblox Games (sort=ccu, all genres, showing 5 of 3,924)

Rank  Universe ID  Game                            Genre             CCU      24h   Peak 24h
----  -----------  ------------------------------  ----------  ---------  -------  ---------
  #1    994732206  [FREE 🎁] Blox Fruits           RPG         1,537,929  +233.6%  1,682,439
  #2  10774764208  Anime Pixel Legends             RPG         1,119,416    -3.7%  1,162,767
  #3  10563114921  Steal An Egg                    Simulation    742,745   +23.8%  3,152,719
  #4  10774649708   Chop a Tree and Grow an Egg …  Simulation    359,545   +13.4%    404,070
  #5   5750914919  Fisch🎄[✨MERRYLIGHT]            Simulation    315,272  +106.3%  1,050,388

Live board: https://robuxrank.pages.dev
```

### Find title words that are breaking out

```text
$ npx -y --allow-git=root github:maxmoneycash/robuxrank-dev trends
Breakout Title Trends (last 30d vs prior 60d; 704 new games vs 3,482 baseline)

Surging Words:
Word      Lift  New  Base  CCU Now  Top Example             
-------  -----  ---  ----  -------  ------------------------
snipe    15.7x   19     5   20,612  Snipe For Cars          
truck    14.8x    6     1    7,685  Truck Driver            
subway    9.9x    4     1    2,948  Don't Miss the Subway   
horrors   9.9x    4     1   17,121  One Block Horrors But G…
guns      8.3x    5     2    9,952  Horrors but Drops are G…
one       6.8x   11     7   36,924  ❄️ Horror One Block [GU…
glass     5.9x    6     4    2,729  Fill The Glass 💧       
block     5.0x   16    15   38,582  ❄️ Horror One Block [GU…
bridge    4.1x    5     5    2,485  Country Glass Bridge! �…
giant     4.0x    4     4    3,483  [SECRET ROOMS 🔑] Shave…
factory   3.5x    5     6    3,524  My Chocolate Factory 🍫 
water     3.3x    4     5   11,982  💧Water Minigames!      

Surging [TAGS]:
Tag                      Lift  New  CCU Now
...
```

Add `--json` to any command to get the raw API response for scripts.

### Prompts for Claude Code or Cursor

With the MCP server and skills installed, ask in plain language:

- *"My game is universe 6035872082. Are my game passes priced too high or too low compared with other Shooter games, and which prices should I test?"*
- *"Did my last update help? Benchmark universe 10563114921 against its genre and compare CCU in the 6 hours before and after each recent update."*
- *"I want to start a new Roblox game. Which title words and [TAGS] are surging, and what's trending on Brazil phone Explore charts right now?"*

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
