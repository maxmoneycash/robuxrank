<p align="center">
  <img src="assets/banner.png" alt="RobuxRank: live Roblox analytics for developers" width="100%">
</p>

<h3 align="center">Live Roblox analytics for developers, inside Claude Code, Cursor, or your terminal.</h3>

<p align="center">
  Benchmark a game against its genre · Price passes against peer medians · Spot breakout title trends<br>
  Free, no API key, no sign-up · <a href="https://robuxrank.pages.dev">robuxrank.pages.dev</a>
</p>

## Install

**Claude Code**
```bash
claude mcp add robuxrank -- npx -y github:maxmoneycash/robuxrank mcp
```

**Cursor** (mcp.json)
```json
{ "mcpServers": { "robuxrank": { "command": "npx", "args": ["-y", "github:maxmoneycash/robuxrank", "mcp"] } } }
```

**Terminal**
```bash
npx -y github:maxmoneycash/robuxrank passes 6035872082
```

<sub>On npm 12, add <code>--allow-git=root</code> after <code>npx -y</code>. Needs Node 20+.</sub>

## Ask things like

- "Are my passes priced high or low compared with other Shooter games?"
- "Did my last update help?"
- "Which title words are surging in new Roblox games?"

## What's inside

| | |
| --- | --- |
| **MCP server** | 20 tools: game scorecards, genre benchmarks, pass pricing, badge funnels, update impact, Explore charts by country and device, movers, new records, name trends, icons and thumbnails, Roblox status |
| **4 AI skills** | roblox-pass-pricing, roblox-update-benchmark, roblox-breakout-research, roblox-badge-funnel. Install with <code>npx -y github:maxmoneycash/robuxrank install-skills --target both</code> |
| **CLI** | The same data as tables, or <code>--json</code> for scripts. Run <code>robuxrank --help</code> for every command |
| **TypeScript SDK** | RobuxRankClient (the package name is robuxrank-dev) |

## Data

Figures come from Roblox's public APIs via [RobuxRank](https://robuxrank.pages.dev). Earnings are modelled estimates, never real payouts.

MIT License
