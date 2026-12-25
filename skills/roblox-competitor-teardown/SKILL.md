---
name: roblox-competitor-teardown
description: Run a head-to-head teardown of a Roblox game against 1 to 4 competitors across CCU, 24h momentum, visits/day, like ratio, genre percentile, Game Pass pricing, badge funnel drop-off, and estimated revenue using RobuxRank. Use when benchmarking against rivals or planning a competitive roadmap.
---

# Roblox Competitor Teardown

Compare your Roblox game directly against 1–4 peer or rival games using live public data from RobuxRank.

## When to use
- The developer wants to see how their game stacks up against specific competitors.
- The developer is pitching a publisher/studio or planning a competitive roadmap.
- The developer asks why a rival game is outperforming theirs in the same genre.

## Workflow
1. **Resolve & compare all games in one call**
   - Call `robuxrank_compare_games` with 2–5 games (accepts Roblox URLs, Universe IDs, or game names).
   - CLI fallback: `npx -y github:maxmoneycash/robuxrank compare <gameA> <gameB> [gameC]`.
2. **Deep-dive the target game**
   - Call `robuxrank_game_audit` on the developer's game to pull pass pricing outliers, missing genre pass tiers, and badge funnel cliffs.
   - If artwork or positioning is in question, also check `robuxrank_media_changes` and `robuxrank_media_gallery` for the target genre.
3. **Identify concrete gaps**
   - **Retention / polish gap**: compare like ratio and visits/day against the competitor leader.
   - **Monetization gap**: compare Game Pass median price and missing pass types (e.g. VIP, 2x, starter bundle).
   - **Cadence gap**: compare 30-day update count and recent before/after CCU lift.

## Output format
1. **Comparison Matrix**: Game | Genre | CCU | 24h % | Visits/day | Like Ratio | Genre Pctile | Pass Median | Est. Daily USD *(estimate)*.
2. **Where You Lead vs. Where You Trail**: 2–3 crisp bullets grounded strictly in the returned numbers.
3. **Top 3 Competitive Moves**: Specific, testable changes (pricing, update cadence, onboarding fix, or artwork test) with direct RobuxRank links. Never invent figures; always label revenue as an estimate.
