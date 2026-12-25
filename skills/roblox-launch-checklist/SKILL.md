---
name: roblox-launch-checklist
description: Pre-launch and launch-day market positioning checklist for a new Roblox game using RobuxRank live data (genre saturation, surging title keywords, peer Game Pass pricing ladder, artwork reference gallery, and post-launch CCU monitoring).
---

# Roblox Launch Positioning Checklist

Ground a new Roblox game's title, monetization ladder, artwork, and launch-day monitoring in live market data before you publish.

## When to use
- The developer is preparing to launch a new Roblox game or major reboot.
- The developer wants help naming their game, building an initial Game Pass lineup, or picking a target genre.
- The developer wants a launch-day monitoring plan.

## Workflow
1. **Check genre saturation & leaders**
   - Call `robuxrank_genres` to see genre share, median CCU, and estimated earnings.
   - Call `robuxrank_top_games` with `genre` set to pick 3 live reference games in the target niche.
2. **Research title hooks & naming trends**
   - Call `robuxrank_name_trends` to see surging keywords, templates, and `[TAGS]` with real lift and live CCU.
   - Call `robuxrank_media_gallery` for the target genre to inspect top-performing icon and thumbnail patterns.
3. **Design the Day-1 Game Pass ladder**
   - Call `robuxrank_pass_benchmark` on 2–3 reference games in the genre to pull real P25 / median / P75 Robux prices by pass kind (starter impulse pass near P25, core utility near median, whale/bundle anchor at P75+).
4. **Set up launch-day monitoring**
   - Give the developer the exact CLI watch command: `npx -y github:maxmoneycash/robuxrank watch <url-or-id> --interval 60 --alert-drop 15`.
   - Remind them to check `robuxrank_platform_status` before blaming a CCU dip on their game.

## Output format
1. **Genre & Positioning Snapshot**: Target genre stats + 3 reference games with links.
2. **Title & Thumbnail Angles**: 3–5 title/tag patterns backed by `robuxrank_name_trends` lift data.
3. **Recommended Day-1 Pass Ladder**: Pass kind | Suggested R$ range (grounded in genre P25/Med/P75) | Role.
4. **Launch-Day Monitoring Command**: Copy-paste `robuxrank watch` and post-launch `robuxrank audit` commands.
