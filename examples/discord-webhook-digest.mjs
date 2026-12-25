#!/usr/bin/env node
/**
 * Post a daily Roblox game pulse (CCU, genre standing, pass pricing & est. revenue)
 * to your studio's Discord webhook — zero external dependencies, Node 20+.
 *
 * Usage:
 *   DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..." \
 *   ROBUX_GAME="https://www.roblox.com/games/17625359962/RIVALS" \
 *   node examples/discord-webhook-digest.mjs
 */
import { RobuxRankClient, auditGame, fmtInt, fmtPct, fmtRobux, fmtUsd } from "../dist/index.js";

const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
const gameInput = process.env.ROBUX_GAME || "6035872082";

if (!webhookUrl) {
  console.error("Set DISCORD_WEBHOOK_URL to your Discord channel webhook URL.");
  process.exit(1);
}

const client = new RobuxRankClient();
const audit = await auditGame(client, gameInput);
const id = audit.resolved.universe_id;

const revText = audit.revenue
  ? `${fmtUsd(audit.revenue.game.usd_day.low)}–${fmtUsd(audit.revenue.game.usd_day.high)}/day (mid ${fmtUsd(audit.revenue.game.usd_day.mid)}) *(estimate)*`
  : "—";

const passText = audit.passes
  ? `${audit.passes.summary.my_count} passes · median ${fmtRobux(audit.passes.summary.my_median)} vs genre ${fmtRobux(audit.passes.summary.peer_passes?.median)}`
  : "—";

const payload = {
  username: "RobuxRank Pulse",
  embeds: [
    {
      title: `${audit.name} — Daily Studio Pulse`,
      url: client.gameUrl(id),
      color: (audit.change_24h_percent ?? 0) >= 0 ? 0x3ee07f : 0xff6b7d,
      fields: [
        { name: "Live CCU", value: `${fmtInt(audit.ccu)} (${fmtPct(audit.change_24h_percent)} 24h)`, inline: true },
        { name: "Genre Standing", value: `${audit.genre ?? "—"} · ${audit.overall_percentile !== null ? `P${audit.overall_percentile.toFixed(1)}` : "—"}`, inline: true },
        { name: "Global Rank", value: audit.rank ? `#${audit.rank}` : "—", inline: true },
        { name: "Pass Pricing", value: passText, inline: false },
        { name: "Est. Daily Revenue", value: revText, inline: false },
        ...(audit.opportunities.length
          ? [{ name: "Top Findings", value: audit.opportunities.slice(0, 3).map((o) => `• ${o}`).join("\n"), inline: false }]
          : []),
      ],
      footer: { text: "Powered by RobuxRank · Revenue figures are modelled estimates, not reported payouts." },
      timestamp: new Date().toISOString(),
    },
  ],
};

const res = await fetch(webhookUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

if (!res.ok) {
  console.error(`Discord webhook failed (${res.status}): ${await res.text()}`);
  process.exit(1);
}

console.log(`Posted RobuxRank pulse for ${audit.name} (Universe ${id}) to Discord.`);
