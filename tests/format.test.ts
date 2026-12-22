import { describe, expect, it, vi } from "vitest";
import { parseCliArgs, runCli } from "../src/cli.js";
import { RobuxRankClient } from "../src/client.js";
import { formatPassBenchmark, formatPlatformStatus, renderTable } from "../src/format.js";

describe("CLI arg parsing & execution", () => {
  it("parses commands, positionals, boolean and value flags", () => {
    const parsed = parseCliArgs(["charts", "--country", "br", "--device=high_end_phone", "--json"]);
    expect(parsed.command).toBe("charts");
    expect(parsed.positionals).toEqual([]);
    expect(parsed.flags).toEqual({ country: "br", device: "high_end_phone", json: true });
  });

  it("runs status command in formatted and --json modes", async () => {
    const sample = {
      as_of_ts: 1797905195,
      verdict: "up",
      official: { overall: "Operational", incidents: [] },
      players: { state: "normal", top50_ccu: 6043130, vs_1h_percent: 12.5, vs_24h_percent: -2.1 },
      events: [],
    };
    const fetchFn = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: "OK",
      text: async () => JSON.stringify(sample),
    })) as unknown as typeof globalThis.fetch;
    const client = new RobuxRankClient({ fetch: fetchFn });

    const out: string[] = [];
    const err: string[] = [];
    const code1 = await runCli(["status"], { stdout: (s) => out.push(s), stderr: (s) => err.push(s) }, client);
    expect(code1).toBe(0);
    expect(err).toEqual([]);
    expect(out[0]).toContain("Roblox Platform Status: UP");
    expect(out[0]).toContain("6,043,130");

    out.length = 0;
    const code2 = await runCli(["status", "--json"], { stdout: (s) => out.push(s), stderr: (s) => err.push(s) }, client);
    expect(code2).toBe(0);
    expect(JSON.parse(out[0]!)).toEqual(sample);
  });

  it("returns exit code 1 on unknown command", async () => {
    const err: string[] = [];
    const code = await runCli(["nope"], { stdout: () => {}, stderr: (s) => err.push(s) });
    expect(code).toBe(1);
    expect(err[0]).toContain("Unknown command: nope");
  });
});

describe("Formatters", () => {
  it("renders aligned tables cleanly", () => {
    const tbl = renderTable(["A", "Num"], [["hello", "10"], ["x", "2000"]], [false, true]);
    const lines = tbl.split("\n");
    expect(lines).toHaveLength(4);
    expect(lines[2]).toContain("hello    10");
    expect(lines[3]).toContain("x      2000");
  });

  it("formats pass benchmark with Robux prices and RobuxRank link", () => {
    const text = formatPassBenchmark({
      universe_id: 6035872082,
      name: "RIVALS",
      genre: "Shooter",
      peer_games: 63,
      as_of_ts: 1797905221,
      passes: [
        {
          pass_id: 1,
          name: "VIP",
          price: 499,
          kind: "VIP",
          compared_to: "VIP",
          peer: { n: 50, p25: 199, median: 299, p75: 499 },
          percentile: 75,
          vs_median: 1.67,
        },
      ],
      kinds: [],
      summary: { my_count: 1, my_median: 499, peer_passes: { n: 500, p25: 149, median: 299, p75: 499 } },
    });
    expect(text).toContain("R$ 499");
    expect(text).toContain("1.67x");
    expect(text).toContain("https://robuxrank.pages.dev/game/6035872082/passes");
  });

  it("formats platform status cleanly", () => {
    const text = formatPlatformStatus({
      as_of_ts: 1797905195,
      verdict: "up",
      official: { overall: "Operational" },
      players: { state: "normal", top50_ccu: 5000000, vs_1h_percent: 3.2 },
    });
    expect(text).toContain("UP");
    expect(text).toContain("https://robuxrank.pages.dev/status");
  });
});
