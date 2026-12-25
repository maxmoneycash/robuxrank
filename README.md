<p align="center">
  <img src="assets/banner.png" alt="RobuxRank: live Roblox analytics for developers, showing pass prices for RIVALS compared with Shooter peers" width="100%">
</p>

<h1 align="center">RobuxRank MCP</h1>

<p align="center">
  <b>Ask Claude or Cursor how your Roblox game compares, and get live numbers back.</b><br>
  Benchmark a game against its genre, price passes against peer medians, and spot breakout title trends.<br>
  Free, no API key, no sign-up.
</p>

<p align="center">
  <a href="https://robuxrank.pages.dev">robuxrank.pages.dev</a> ·
  <a href="https://robuxrank.pages.dev/developers">API docs</a> ·
  <a href="https://robuxrank.pages.dev/tools">Dev tools</a>
</p>

## Install

**Claude Code**

```bash
claude mcp add robuxrank -- npx -y github:maxmoneycash/robuxrank-mcp mcp
```

**Cursor**: add to `.cursor/mcp.json`

```json
{
  "mcpServers": {
    "robuxrank": {
      "command": "npx",
      "args": ["-y", "github:maxmoneycash/robuxrank-mcp", "mcp"]
    }
  }
}
```

**Command line**

```bash
npx -y github:maxmoneycash/robuxrank-mcp top --limit 10
```

**Skills**: four Roblox workflows for Claude Code and Cursor, installed into `.claude/skills/` and `.cursor/skills/`

```bash
npx -y github:maxmoneycash/robuxrank-mcp install-skills --target both
```

> npm 12 blocks packages fetched from GitHub unless you allow it. On npm 12, add `--allow-git=root` after `npx -y`. npm 11 and older need nothing extra. Requires Node 20+.

## What you can ask

- "My game is universe 6035872082. Are my passes priced high or low compared with other Shooter games?"
- "Did my last update help? Benchmark universe 10563114921 and compare players before and after each recent update."
- "Which title words and [TAGS] are surging in new Roblox games, and what's on Brazil's phone charts right now?"

## Examples

Real output from the live API, captured December 25, 2026 at 12:27 AM PT. Numbers change as Roblox does.

### Pass prices vs. genre

```text
$ robuxrank passes 6035872082
Game Pass Pricing: [🎄] RIVALS (Universe 6035872082)
Genre: Shooter · Peer games: 74 (685 peer passes)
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

### Benchmark a game against its genre

```text
$ robuxrank benchmark 10563114921
Benchmark: Steal An Egg (Universe 10563114921)
Genre: Simulation / Tycoon · Peers: 1,285 · Overall percentile: P89.1
Rank: #3 · CCU: 760,053 (24h +25.1%)

Metric                    Value  Genre Median  Genre P90  Pctile  Genre Rank
-----------------------  ------  ------------  ---------  ------  ----------
Players now              760.1K           600       4.5K    P100     #1/1285
Visits per day           80.55M        174.2K     832.4K    P100      #1/797
Earnings per day (est.)  309.7K           250       1.8K    P100     #1/1285
Like ratio                    1             1          1     P59   #526/1285
Updates in 30 days           40             6         51     P87   #171/1285

Recent updates (6h before vs after):
Updated               Before 6h   After 6h  Delta
--------------------  ---------  ---------  -----
2026-12-25 01:02 UTC    478,325    911,649      —
2026-12-23 18:04 UTC    655,725    421,700      —
2026-12-22 18:46 UTC    608,430    391,044      —
2026-12-22 18:06 UTC    639,322    422,221      —
2026-12-19 16:02 UTC          —    755,278      —
2026-12-19 14:59 UTC          —  2,009,667      —

Link: https://robuxrank.pages.dev/game/10563114921/benchmark
```

### Top games right now

```text
$ robuxrank top --limit 6
Top Roblox Games (sort=ccu, all genres, showing 6 of 3,903)

Rank  Universe ID  Game                            Genre                 CCU      24h   Peak 24h
----  -----------  ------------------------------  --------------  ---------  -------  ---------
  #1  10774764208  Anime Pixel Legends             RPG             1,149,613    -0.3%  1,151,684
  #2    994732206  [FREE 🎁] Blox Fruits           RPG               867,111   +89.2%  1,682,439
  #3  10563114921  Steal An Egg                    Simulation        778,278   +28.1%  3,152,719
  #4  10774649708   Chop a Tree and Grow an Egg …  Simulation        337,463    -1.6%    404,070
  #5   5750914919  Fisch🎄[✨MERRYLIGHT]            Simulation        306,900  +102.2%  1,050,388
  #6   1686885941  Brookhaven 🎁RP                 Roleplay & Av…    280,171    +0.5%    504,002

Live board: https://robuxrank.pages.dev
```

### Breakout title words

```text
$ robuxrank trends
Breakout Title Trends (last 30d vs prior 60d; 703 new games vs 3,483 baseline)

Surging Words:
Word      Lift  New  Base  CCU Now  Top Example             
-------  -----  ---  ----  -------  ------------------------
snipe    15.7x   19     5   20,390  Snipe For Cars          
truck    14.9x    6     1    8,377  Truck Driver            
subway    9.9x    4     1    3,284  Don't Miss the Subway   
horrors   9.9x    4     1   17,192  One Block Horrors But G…
guns      8.3x    5     2    9,636  Horrors but Drops are G…
one       6.8x   11     7   36,947  ❄️ Horror One Block [GU…
glass     6.0x    6     4    2,685  Fill The Glass 💧       
block     5.0x   16    15   38,638  ❄️ Horror One Block [GU…
bridge    4.1x    5     5    2,441  Country Glass Bridge! �…
giant     4.0x    4     4    3,649  [SECRET ROOMS 🔑] Shave…
factory   3.5x    5     6    3,657  My Chocolate Factory 🍫
...
```

Add `--json` to any command for the raw API response.

## Skills

| Skill | What it does |
| --- | --- |
| `roblox-pass-pricing` | Compares a game's pass prices (VIP, 2x, bundles…) with live genre peer prices |
| `roblox-update-benchmark` | Checks Roblox status, benchmarks a game against its genre, and measures players before and after updates |
| `roblox-breakout-research` | Combines genre medians, new player records, Explore charts by country and device, and surging title words |
| `roblox-badge-funnel` | Turns badge award counts into a progression funnel and finds the biggest drop-off |

## MCP tools

| Tool | What it returns |
| --- | --- |
| `robuxrank_top_games` | Tracked games ranked by players, 24h peak, estimated earnings, or trend |
| `robuxrank_search_games` | Universe IDs for games matching a name |
| `robuxrank_game_scorecard` | Players now, 1h/6h/24h changes, peaks, visits/day, like ratio, estimated earnings |
| `robuxrank_game_series` | Player history (24h, 7d, all) |
| `robuxrank_game_benchmark` | Genre percentiles for players, visits, earnings, likes, plus update impact |
| `robuxrank_pass_benchmark` | Pass prices vs. genre peer medians, by pass type |
| `robuxrank_badge_funnel` | Badge funnel with the steepest drop-off |
| `robuxrank_game_updates` | Detected updates with players before and after |
| `robuxrank_game_revenue` | Modelled low–mid–high earnings estimate |
| `robuxrank_game_embed` | Live widget data and an HTML embed snippet |
| `robuxrank_explore_charts` | Roblox Explore charts by country and device |
| `robuxrank_market_movers` | Biggest player gainers and losers over 1h, 6h, or 24h |
| `robuxrank_new_highs` | Games that set a new player record in the last 24h or 7d |
| `robuxrank_name_trends` | Surging words, title templates, and [TAGS] in new game names |
| `robuxrank_media_changes` | Recent icon and thumbnail swaps with player changes |
| `robuxrank_media_gallery` | Current icons and thumbnails of top games |
| `robuxrank_platform_status` | Roblox status plus players in the top 50 games vs. 1h and 1d ago |
| `robuxrank_genres` | Players, game count, and estimated earnings by genre |
| `robuxrank_studios` | Studios ranked by players across their games |
| `robuxrank_devtools_summary` | One live number per RobuxRank dev tool |

## CLI commands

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

## TypeScript SDK

```bash
npm install github:maxmoneycash/robuxrank-mcp
```

```ts
import { RobuxRankClient } from "robuxrank-dev";

const rr = new RobuxRankClient();
const passes = await rr.passBenchmark(6035872082);
console.log(passes.name, passes.summary.my_median, passes.summary.peer_passes?.median);
```

The package name is still `robuxrank-dev`, which is why the import uses that name.

## Data

Every figure comes from Roblox's public APIs through [RobuxRank](https://robuxrank.pages.dev). Earnings figures are modelled estimates, shown as a low–mid–high range, never real payouts.

## License

MIT
