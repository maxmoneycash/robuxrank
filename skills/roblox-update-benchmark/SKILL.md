---
name: roblox-update-benchmark
description: Measure a Roblox game update's real player impact and benchmark the game against its genre peers (CCU, visits/day, like ratio, update cadence, and estimated earnings) using RobuxRank. Use after shipping an update or during a live-ops review.
---

# Roblox Update Impact & Genre Benchmark

Evaluate how a Roblox game stacks up against every tracked peer in its genre and whether recent updates actually moved concurrent players (CCU).

## When to use
- The developer just shipped an update and wants to know if it lifted CCU.
- The developer wants a genre percentile report card for their game or a competitor.
- The developer asks whether a CCU drop is game-specific or a Roblox-wide outage.

## Workflow
1. **Rule out platform-wide incidents first**
   - Call `robuxrank_platform_status` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev status`). If Roblox is degraded or top-50 CCU dropped sharply, call that out immediately so the developer does not misattribute a platform dip to their update.
2. **Resolve the universe ID**
   - If given a name, call `robuxrank_search_games` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev search "<name>"`).
3. **Fetch the genre benchmark and update log**
   - Call `robuxrank_game_benchmark` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev benchmark <universeId>`) for genre percentiles (`overall_percentile`, per-metric `genre_median`, `genre_p90`, `percentile`, `rank/of`) and 6h/24h update deltas.
   - Call `robuxrank_game_updates` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev updates <universeId> --limit 10`) for the 3h before/after time-weighted CCU deltas.
   - Optionally call `robuxrank_game_series` with `range: "7d"`, `resolution: "1h"` to see whether an update spike held or faded.
   - Check `robuxrank_media_changes` if the developer also swapped their icon or thumbnail alongside the update.
4. **Diagnose strengths vs bottlenecks**
   - Compare each metric's percentile: e.g. high like ratio (P80+) with low CCU (P30) points to discovery/packaging; high CCU with low like ratio points to onboarding/balance friction.
   - Flag any update marked `provisional: true` as still collecting its post-update window.

## Output format
1. **Platform check**: One-line Roblox status verdict.
2. **Genre scorecard**: Overall percentile, peer count, and metric table (Metric | Game | Genre Median | Genre P90 | Percentile). Label any estimated earnings clearly as estimates.
3. **Update impact log**: Date | Before CCU | After CCU | Delta % | Held or faded?
4. **Next action**: 1–2 concrete live-ops takeaways, plus direct links `https://robuxrank.pages.dev/game/<universeId>/benchmark` and `https://robuxrank.pages.dev/game/<universeId>`.
