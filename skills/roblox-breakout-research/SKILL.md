---
name: roblox-breakout-research
description: Spot breakout Roblox genres, Explore chart risers across countries and devices, new all-time CCU records, and surging title keywords/tags using RobuxRank. Use for greenlighting a new game concept, picking a title/hook, or spotting regional trends early.
---

# Roblox Breakout & Market Research

Use live RobuxRank market signals to identify rising genres, regional Explore chart breakouts, new CCU records, and surging title patterns before they saturate.

## When to use
- The developer is brainstorming a new Roblox game concept or genre.
- The developer wants to see what is breaking out on Roblox Explore charts in specific countries (e.g. US, Brazil, Philippines, Indonesia) or devices (mobile vs PC vs console).
- The developer wants title keyword, template, or `[TAG]` ideas backed by real 30-day lift data.

## Workflow
1. **Scan the market pulse**
   - Call `robuxrank_genres` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev genres`) to compare total CCU, game count, and **median CCU** per genre (high median CCU with moderate game count = healthier odds for a new entrant).
   - Call `robuxrank_new_highs` with `window: "7d"` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev records --window 7d`) to spot games setting all-time tracked CCU records, especially young games (`new_game: true` or low `age_days`).
2. **Check Explore charts across segments**
   - Call `robuxrank_explore_charts` for `country: "all", device: "computer"` and compare against mobile (`device: "high_end_phone"` or `low_end_phone`) or regional markets (`country: "us"`, `"br"`, `"ph"`, `"id"`).
   - Note games with `local_pick: true` or strong rank in one region/device that haven't peaked worldwide yet.
3. **Pull surging title keywords & artwork references**
   - Call `robuxrank_name_trends` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev trends`) to inspect surging `words`, `templates`, and `tags` (30d vs prior 60d lift + live CCU).
   - For the top 1–2 candidate genres, call `robuxrank_media_gallery` (CLI: `npx -y --allow-git=root github:maxmoneycash/robuxrank-dev thumbnails --genre "<Genre>"`) to review top games' current icons and 16:9 thumbnails.
4. **Synthesize opportunity vs saturation**
   - Separate *proven breakout hooks* (high lift + multiple games pulling real CCU) from *one-hit anomalies* (high CCU driven by a single game).

## Output format
1. **Top breakout signals**: 3–5 concrete opportunities combining genre median CCU, new highs, and Explore chart position.
2. **Surging title hooks**: Table of top words / templates / `[TAGS]` with lift multiplier, new game count, live CCU, and real example games.
3. **Regional / device arbitrage**: Notable differences between PC, mobile, and regional Explore charts.
4. **Links**: Direct RobuxRank links to `https://robuxrank.pages.dev/charts`, `https://robuxrank.pages.dev/records`, `https://robuxrank.pages.dev/name-trends`, and `https://robuxrank.pages.dev/thumbnails`.
