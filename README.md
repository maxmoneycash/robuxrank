<p align="center">
  <img src="assets/banner.png" alt="RobuxRank: live Roblox analytics for developers" width="100%">
</p>

<h3 align="center">Live Roblox analytics for developers — in Claude Code, Cursor, Codex, or your terminal.</h3>

<p align="center">
  <a href="https://github.com/maxmoneycash/robuxrank/actions/workflows/ci.yml"><img src="https://github.com/maxmoneycash/robuxrank/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/MCP-23%20tools%20%2B%206%20prompts-7c6cff" alt="MCP: 23 tools + 6 prompts">
  <img src="https://img.shields.io/badge/skills-6%20AI%20skills-3ee07f" alt="6 AI skills">
  <img src="https://img.shields.io/badge/auth-zero%20API%20key-f6c33c" alt="Zero API key">
  <img src="https://img.shields.io/badge/node-%3E%3D20-5c8dff" alt="Node >= 20">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License"></a>
</p>

<p align="center">
  Audit any Roblox game from its URL · Compare competitors side by side · Price Game Passes against genre medians<br>
  Free, zero API key, no sign-up · <a href="https://robuxrank.pages.dev">robuxrank.pages.dev</a>
</p>

---

## Quick Start

**Claude Code**
```bash
claude mcp add robuxrank -- npx -y github:maxmoneycash/robuxrank mcp
```

**Cursor** (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "robuxrank": {
      "command": "npx",
      "args": ["-y", "github:maxmoneycash/robuxrank", "mcp"]
    }
  }
}
```

**Terminal** *(paste any Roblox URL, Universe ID, or game name)*
```bash
# Full developer audit (benchmark + pass pricing + badge funnel + est. revenue)
npx -y github:maxmoneycash/robuxrank audit https://www.roblox.com/games/17625359962/RIVALS

# Head-to-head competitor comparison
npx -y github:maxmoneycash/robuxrank compare 6035872082 994732206 5750914919

# Live CCU monitor after shipping an update (alerts on >=15% drop from peak)
npx -y github:maxmoneycash/robuxrank watch 6035872082 --interval 60 --alert-drop 15
```

<sub>Need Windsurf, VS Code, or Codex CLI config? Run <code>npx -y github:maxmoneycash/robuxrank setup</code>. On npm 12, add <code>--allow-git=root</code> after <code>npx -y</code>. Requires Node 20+.</sub>

---

## What You Get in One Command

```text
$ robuxrank compare 6035872082 994732206 5750914919

Game                   Genre           CCU      24h  Visits/d  Likes  Pctile  Pass Med  Est $/day
---------------------  ----------  -------  -------  --------  -----  ------  --------  ---------
[🎄] RIVALS            Shooter     214,698   +28.2%    25.23M  93.5%     P92    R$ 757     $52.0K
[FREE 🎁] Blox Fruits  RPG         840,031   +83.3%    67.79M  92.4%     P81         —    $340.0K
Fisch🎄[✨MERRYLIGHT]   Simulation  305,718  +101.4%    31.62M  91.1%     P89         —    $160.6K
```

- **Paste a Roblox URL directly** — `robuxrank` automatically converts `roblox.com/games/<placeId>` to a Universe ID via Roblox's public Universes API.
- **Shareable Markdown reports** — add `--markdown` to `audit` or `compare`, or run `robuxrank report <game> --out report.md`.
- **Scriptable JSON** — add `--json` to any command for `jq`, Discord bots, or CI pipelines.

---

## What's Inside

| Component | Details |
| --- | --- |
| **MCP Server** | **23 tools + 6 built-in prompts** (`audit-game`, `compare-competitors`, `price-passes`, `post-update-check`, `find-breakout-niche`, `fix-onboarding-funnel`). See [`docs/MCP.md`](docs/MCP.md) |
| **6 AI Skills** | `roblox-pass-pricing`, `roblox-update-benchmark`, `roblox-breakout-research`, `roblox-badge-funnel`, `roblox-competitor-teardown`, `roblox-launch-checklist`. Install with `npx -y github:maxmoneycash/robuxrank install-skills --target all` |
| **CLI (27 commands)** | `audit`, `compare`, `report`, `watch`, `resolve`, `passes`, `badges`, `benchmark`, `updates`, `revenue`, `charts`, `movers`, `records`, `trends`, `status`, `doctor`, `setup`, and more. See [`docs/CLI.md`](docs/CLI.md) |
| **TypeScript SDK** | Typed `RobuxRankClient`, `auditGame()`, `compareGames()`, automatic retries on transient errors, and zero-config URL resolution |
| **Studio Examples** | Copy-paste [Discord webhook daily pulse](examples/discord-webhook-digest.mjs), [GitHub Action scheduled report](examples/github-action-daily-report.yml), [SDK script](examples/sdk-competitor-audit.ts), and [live HTML embed](examples/embed-widget.html) |

---

## Ask Your AI Agent

- *"Audit `https://www.roblox.com/games/17625359962/RIVALS` and flag overpriced or missing Game Pass tiers."*
- *"Compare my game against Blox Fruits and Fisch — where are we trailing?"*
- *"Did my update last night actually lift CCU, or was Roblox down?"*
- *"Which title keywords and `[TAGS]` are surging in new Roblox games this week?"*

---

## TypeScript SDK

```ts
import { RobuxRankClient, auditGame, compareGames } from "robuxrank-dev";

const client = new RobuxRankClient();
const audit = await auditGame(client, "https://www.roblox.com/games/17625359962/RIVALS");
console.log(audit.name, audit.overall_percentile, audit.opportunities);

const diff = await compareGames(client, [6035872082, 994732206]);
console.log(diff.leaders);
```

---

<details>
<summary><strong>Full CLI Command & MCP Tool Summary</strong></summary>

- **Workflows:** `audit`, `compare`, `report`, `watch`, `resolve`
- **Game data:** `game`, `benchmark`, `passes`, `badges`, `updates`, `revenue`, `series`, `embed`
- **Market:** `top`, `search`, `charts`, `movers`, `records`, `trends`, `icons`, `thumbnails`, `status`, `genres`, `studios`, `summary`
- **AI & setup:** `mcp`, `install-skills`, `setup`, `doctor`

Full docs: [CLI Reference](docs/CLI.md) · [MCP Reference](docs/MCP.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

</details>

## Data & Estimates

All metrics come from Roblox's public APIs via [RobuxRank](https://robuxrank.pages.dev). Revenue and earnings figures are **modelled estimates**, never reported payouts.

[MIT License](LICENSE)
