---
name: roblox-pass-pricing
description: Audit and price Roblox Game Passes against live genre peer medians (VIP, 2x, bundles, radio, etc.) using RobuxRank's live public API. Use when pricing new passes, reviewing an existing monetization lineup, or comparing pass pricing against top games in the same genre.
---

# Roblox Game Pass Pricing Audit

Audit a Roblox game's public Game Pass catalog against live peer pricing in its genre, or design a pricing ladder for a new game using real Robux medians instead of guesses.

## When to use
- The developer asks how to price a new Game Pass (VIP, 2x Cash, Auto-Farm, Bundle, Radio, etc.).
- The developer wants to audit an existing game's passes against competitors in the same genre.
- The developer asks why pass conversion feels low or whether their passes are over/under-priced.

## Workflow
1. **Resolve the target universe ID**
   - If the developer gave a game name instead of a universe ID, call `robuxrank_search_games` (CLI fallback: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev search "<name>"`).
   - If they are pricing a *new* unreleased game, pick 2–3 top reference games in their target genre via `robuxrank_top_games` with `genre` set (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev top --genre "<Genre>" --limit 10`).
2. **Pull live pass benchmarks**
   - Call `robuxrank_pass_benchmark` for the target universe ID (or each reference game). CLI fallback: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev passes <universeId>`.
   - Note `summary.my_median` vs `summary.peer_passes.median`, `peer_games`, and each pass's `kind`, `price`, `peer.p25`, `peer.median`, `peer.p75`, `vs_median`, and `percentile`.
3. **Cross-check monetization context**
   - Call `robuxrank_game_scorecard` and `robuxrank_game_revenue` (clearly label revenue numbers as *estimates*) to understand the game's scale, like ratio, and daily visits before recommending price changes.
4. **Flag concrete pricing gaps**
   - **Overpriced outliers** (`vs_median >= 1.75x` or `>= P85`): check whether the pass delivers clear anchor/whale value or is suppressing impulse buys.
   - **Underpriced workhorses** (`vs_median <= 0.6x` or `<= P25`): e.g. a core 2x/VIP pass priced well below genre P25 that leaves Robux on the table.
   - **Missing ladder rungs**: compare the game's pass kinds against `kinds` returned for the genre (starter impulse pass around P25, core utility around median, whale bundle at P75+).

## Output format
Return a tight, actionable audit:
1. **Headline**: Game name, genre, pass count, game median vs genre peer median (in Robux), and direct link `https://robuxrank.pages.dev/game/<universeId>/passes`.
2. **Pass-by-pass table**: Pass name | Kind | Current R$ | Genre P25 / Med / P75 | vs Median | Verdict (Keep / Test Higher / Test Lower / Anchor).
3. **Top 3 recommendations**: Concrete Robux price points to test next, grounded in the peer percentiles returned this turn. Never invent prices or peer counts.
