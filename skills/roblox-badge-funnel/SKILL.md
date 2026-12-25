---
name: roblox-badge-funnel
description: Diagnose Roblox game onboarding and progression drop-off from live badge completion funnels (all-time and last 24h) using RobuxRank. Use when auditing FTUE retention, tutorial completion, or mid-game progression cliffs.
---

# Roblox Badge Funnel & Onboarding Audit

Turn a Roblox game's public badge award counts into an actionable progression funnel, pinpointing the exact step where players drop off.

## When to use
- The developer wants to find where new players quit during onboarding or early progression.
- The developer wants to compare all-time badge completion vs the last 24 hours (e.g. after changing a tutorial or early loop).
- The developer wants to audit a competitor's progression pacing using public badge data.

## Workflow
1. **Resolve the universe ID**
   - If given a game name, call `robuxrank_search_games` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev search "<name>"`).
2. **Pull the live badge funnel**
   - Call `robuxrank_badge_funnel` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev badges <universeId>`).
   - Inspect both `all_time` and `last_24h` windows:
     - `order`: badges sorted from highest to lowest awards.
     - `steps[id].share_of_top`: fraction of top-badge earners reaching each subsequent badge.
     - `steps[id].step_loss`: drop-off from the immediately preceding badge.
     - `cliff_id` and `cliff_loss`: the single steepest drop-off in the funnel.
   - Check `disabled` badges so retired/seasonal badges aren't confused with active progression.
3. **Cross-check with game health**
   - Call `robuxrank_game_scorecard` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev game <universeId>`) to pair funnel retention with `like_ratio`, `visits_per_day`, and `ccu`.
4. **Separate true onboarding cliffs from secret/achievement badges**
   - A huge drop between "Welcome!" and "Complete Tutorial" / "Reach Level 5" is a **critical FTUE leak**.
   - A huge drop into an optional secret, event, or ultra-rare grind badge is expected — call out the distinction clearly so the developer focuses on real progression friction.
   - Compare `all_time` vs `last_24h` order: if a badge's 24h award rate fell relative to the top badge, flag potential broken triggers or recent balance regressions.

## Output format
1. **Funnel headline**: Game name, enabled badge count, steepest drop-off badge (`cliff_id` + loss %), and direct link `https://robuxrank.pages.dev/game/<universeId>/badges`.
2. **Ordered funnel table**: Step # | Badge | All-Time Awards | 24h Awards | Share of Top | Step Drop | Classification (FTUE / Core Loop / Late-Game / Optional).
3. **24h vs All-Time anomalies**: Any badge whose recent award pace diverged sharply.
4. **Concrete fixes to test**: 2–3 specific onboarding or progression experiments targeting the biggest true FTUE/core-loop cliff.
