import { describe, expect, it, vi } from "vitest";
import { RobuxRankClient } from "../src/client.js";
import { formatBenchmark } from "../src/format.js";
import {
  auditGame,
  compareGames,
  formatAudit,
  formatAuditMarkdown,
  formatCompare,
  formatCompareMarkdown,
} from "../src/workflows.js";

function jsonRes(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    text: async () => JSON.stringify(body),
  };
}

describe("Game resolution, workflows, and benchmark formatting", () => {
  it("resolves RobuxRank URLs, Roblox URLs (via public Universes API), Place IDs, and names", async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes("apis.roblox.com/universes/v1/places/17625359962/universe")) {
        return jsonRes({ universeId: 6035872082 });
      }
      if (url.includes("/api/v1/search")) {
        return jsonRes({
          query: "RIVALS",
          results: [{ universe_id: 6035872082, name: "RIVALS", ccu: 214000 }],
        });
      }
      return jsonRes({ detail: "not found" }, 404);
    }) as unknown as typeof globalThis.fetch;

    const client = new RobuxRankClient({ fetch: fetchFn, retries: 0 });

    const r1 = await client.resolveGame("https://robuxrank.pages.dev/game/6035872082/passes");
    expect(r1.universe_id).toBe(6035872082);
    expect(r1.source).toBe("robuxrank_url");

    const r2 = await client.resolveGame("https://www.roblox.com/games/17625359962/RIVALS");
    expect(r2.universe_id).toBe(6035872082);
    expect(r2.place_id).toBe(17625359962);
    expect(r2.source).toBe("roblox_url");

    const r3 = await client.resolveGame("17625359962", { isPlaceId: true });
    expect(r3.universe_id).toBe(6035872082);
    expect(r3.source).toBe("place_id");

    const r4 = await client.resolveGame("RIVALS");
    expect(r4.universe_id).toBe(6035872082);
    expect(r4.source).toBe("search");
  });

  it("retries transient 503 responses and succeeds", async () => {
    let calls = 0;
    const fetchFn = vi.fn(async () => {
      calls++;
      if (calls === 1) return jsonRes({ detail: "tunnel origin unreachable" }, 503);
      return jsonRes({ query: "test", results: [] });
    }) as unknown as typeof globalThis.fetch;

    const client = new RobuxRankClient({ fetch: fetchFn, retries: 1 });
    const res = await client.search("test");
    expect(res.query).toBe("test");
    expect(calls).toBe(2);
  });

  it("formats ratio metrics as percentages, usd metrics with $, and ccu_delta_percent_6h deltas", () => {
    const out = formatBenchmark({
      universe_id: 6035872082,
      name: "RIVALS",
      genre: "Shooter",
      rank: 8,
      ccu: 214698,
      change_24h: { percent: 28.2 },
      as_of_ts: 1798166454,
      peers: 252,
      overall_percentile: 92.2,
      metrics: [
        { key: "est_usd_day", label: "Earnings per day", unit: "usd", estimate: true, value: 52034, genre_median: 96, genre_p90: 1160, percentile: 100, rank: 1, of: 252 },
        { key: "like_ratio", label: "Like ratio", unit: "ratio", value: 0.9352, genre_median: 0.8393, genre_p90: 0.9364, percentile: 89.2, rank: 28, of: 252 },
      ],
      updates: [
        { event_ts: 1798164445, updated: "2026-12-25T02:07:25Z", ccu_before_6h: 165807, ccu_after_6h: 197713, ccu_delta_percent_6h: 19.24 },
      ],
    });

    expect(out).toContain("93.5%");
    expect(out).toContain("83.9%");
    expect(out).toContain("$52.0K");
    expect(out).toContain("+19.2%");
  });

  it("runs auditGame and compareGames cleanly with terminal and markdown formatters", async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes("/benchmark")) {
        const id = url.includes("994732206") ? 994732206 : 6035872082;
        return jsonRes({
          universe_id: id,
          name: id === 994732206 ? "Blox Fruits" : "RIVALS",
          genre: id === 994732206 ? "RPG" : "Shooter",
          rank: id === 994732206 ? 1 : 8,
          ccu: id === 994732206 ? 840000 : 214698,
          change_24h: { percent: 28.2 },
          as_of_ts: 1798166454,
          peers: 252,
          overall_percentile: id === 994732206 ? 81.0 : 92.2,
          metrics: [
            { key: "like_ratio", label: "Like ratio", unit: "ratio", value: 0.935, genre_median: 0.84, genre_p90: 0.94, percentile: 89, rank: 28, of: 252 },
          ],
          updates: [],
        });
      }
      if (url.includes("/pass-benchmark")) {
        return jsonRes({
          universe_id: 6035872082,
          name: "RIVALS",
          genre: "Shooter",
          peer_games: 74,
          summary: { my_count: 2, my_median: 750, peer_passes: { n: 685, p25: 129, median: 295, p75: 499 } },
          passes: [
            { pass_id: 1, name: "Heavy Bundle", kind: "Pets / items pack", price: 1425, peer: { n: 142, p25: 129, median: 249, p75: 439 }, vs_median: 5.72, percentile: 97 },
            { pass_id: 2, name: "Starter Pack", kind: "Pets / items pack", price: 59, peer: { n: 142, p25: 129, median: 249, p75: 439 }, vs_median: 0.24, percentile: 19 },
          ],
          kinds: [
            { kind: "Pets / items pack", n: 142, p25: 129, median: 249, p75: 439 },
            { kind: "VIP", n: 38, p25: 249, median: 299, p75: 499 },
          ],
        });
      }
      if (url.includes("/badge-funnel")) {
        return jsonRes({
          universe_id: 6035872082,
          name: "RIVALS",
          as_of_ts: 1798166454,
          badges: [
            { id: 1, name: "Welcome!", enabled: true, awarded: 5000000, awarded_24h: 50000 },
            { id: 2, name: "Win 10 Matches", enabled: true, awarded: 500000, awarded_24h: 5000 },
          ],
          disabled: [],
          all_time: { order: [1, 2], steps: {}, top: 5000000, cliff_id: 2, cliff_loss: 0.9 },
          last_24h: { order: [1, 2], steps: {}, top: 50000, cliff_id: 2, cliff_loss: 0.9 },
        });
      }
      if (url.includes("/revenue/game/")) {
        return jsonRes({
          label: "Estimate.",
          genre_rank: 1,
          genre_games: 100,
          genre_median_usd_day: 453,
          game: {
            universe_id: 6035872082,
            name: "RIVALS",
            genre: "Shooter",
            usd_day: { low: 22300, mid: 52000, high: 104100 },
            usd_month: { low: 669000, mid: 1560000, high: 3120000 },
            usd_year: { low: 8140000, mid: 18990000, high: 37990000 },
            robux_day: { low: 5870000, mid: 13690000, high: 27390000 },
          },
        });
      }
      if (url.includes("/platform/status")) {
        return jsonRes({
          as_of_ts: 1798166454,
          verdict: "up",
          official: { overall: "Operational" },
          players: { state: "normal", top50_ccu: 6000000 },
        });
      }
      return jsonRes({ detail: "not found" }, 404);
    }) as unknown as typeof globalThis.fetch;

    const client = new RobuxRankClient({ fetch: fetchFn, retries: 0 });
    const audit = await auditGame(client, 6035872082);
    expect(audit.pass_flags.overpriced).toHaveLength(1);
    expect(audit.pass_flags.underpriced).toHaveLength(1);
    expect(audit.pass_flags.missing_kinds[0]?.kind).toBe("VIP");
    expect(formatAudit(audit)).toContain("VIP (med R$ 299)");
    expect(formatAuditMarkdown(audit)).toContain("# RobuxRank Audit: RIVALS");

    const cmp = await compareGames(client, [6035872082, 994732206]);
    expect(cmp.games).toHaveLength(2);
    expect(cmp.leaders.ccu).toBe("Blox Fruits");
    expect(cmp.leaders.overall_percentile).toBe("RIVALS");
    expect(formatCompare(cmp)).toContain("Head-to-Head Comparison (2 games)");
    expect(formatCompareMarkdown(cmp)).toContain("| [RIVALS]");
  });
});
