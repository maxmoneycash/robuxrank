import { describe, expect, it, vi } from "vitest";
import { RobuxRankApiError, RobuxRankClient } from "../src/client.js";

function mockFetch(status: number, body: unknown) {
  return vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
  })) as unknown as typeof globalThis.fetch;
}

describe("RobuxRankClient", () => {
  it("builds query parameters cleanly for leaderboard", async () => {
    const fetchFn = mockFetch(200, {
      sort: "ccu",
      order: "desc",
      genre: "Shooter",
      total: 1,
      offset: 0,
      limit: 5,
      rows: [{ universe_id: 6035872082, name: "RIVALS", rank: 1, ccu: 150000 }],
    });
    const client = new RobuxRankClient({ baseUrl: "https://example.test/", fetch: fetchFn });
    const res = await client.leaderboard({ sort: "ccu", genre: "Shooter", limit: 5 });

    expect(res.rows[0]?.name).toBe("RIVALS");
    const calledUrl = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0] as string;
    expect(calledUrl).toBe("https://example.test/api/v1/leaderboard?sort=ccu&limit=5&genre=Shooter");
  });

  it("validates universe IDs before fetching", async () => {
    const fetchFn = mockFetch(200, {});
    const client = new RobuxRankClient({ fetch: fetchFn });
    expect(() => client.game("not-a-number")).toThrow(RangeError);
    expect(() => client.benchmark("-10")).toThrow(RangeError);
    expect(() => client.search("   ")).toThrow(RangeError);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("throws RobuxRankApiError with parsed detail on non-2xx responses", async () => {
    const fetchFn = mockFetch(404, { detail: "universe not found" });
    const client = new RobuxRankClient({ fetch: fetchFn });
    await expect(client.game(999999999)).rejects.toThrow(RobuxRankApiError);
    await expect(client.game(999999999)).rejects.toThrow("universe not found");
  });

  it("builds web URLs and embed snippets cleanly", () => {
    const client = new RobuxRankClient({ baseUrl: "https://robuxrank.pages.dev/" });
    expect(client.gameUrl(6035872082)).toBe("https://robuxrank.pages.dev/game/6035872082");
    expect(client.benchmarkUrl(6035872082)).toBe("https://robuxrank.pages.dev/game/6035872082/benchmark");
    expect(client.passesUrl(6035872082)).toBe("https://robuxrank.pages.dev/game/6035872082/passes");
    expect(client.badgesUrl(6035872082)).toBe("https://robuxrank.pages.dev/game/6035872082/badges");
    expect(client.embedSnippet(6035872082)).toContain('data-robuxrank-game="6035872082"');
  });

  it("calls all endpoint paths accurately", async () => {
    const called: string[] = [];
    const fetchFn = vi.fn(async (url: string) => {
      called.push(url);
      return {
        ok: true,
        status: 200,
        statusText: "OK",
        text: async () => "{}",
      };
    }) as unknown as typeof globalThis.fetch;

    const client = new RobuxRankClient({ baseUrl: "https://api.test", fetch: fetchFn });
    await client.search("rivals");
    await client.game(6035872082);
    await client.series(6035872082, { range: "7d", resolution: "1h" });
    await client.benchmark(6035872082);
    await client.badgeFunnel(6035872082);
    await client.passBenchmark(6035872082);
    await client.updates(6035872082, { limit: 5 });
    await client.embed(6035872082);
    await client.revenue(6035872082);
    await client.movers({ window: "6h", limit: 10 });
    await client.nameTrends();
    await client.newHighs({ window: "7d", limit: 10 });
    await client.mediaChanges({ kind: "icon", limit: 10 });
    await client.mediaGallery({ genre: "Shooter", limit: 12 });
    await client.charts({ country: "br", device: "high_end_phone" });
    await client.devToolsSummary();
    await client.platformStatus();
    await client.genres();
    await client.studios({ limit: 10 });

    expect(called).toEqual([
      "https://api.test/api/v1/search?q=rivals",
      "https://api.test/api/v1/universes/6035872082",
      "https://api.test/api/v1/universes/6035872082/series?range=7d&resolution=1h",
      "https://api.test/api/v1/universes/6035872082/benchmark",
      "https://api.test/api/v1/universes/6035872082/badge-funnel",
      "https://api.test/api/v1/universes/6035872082/pass-benchmark",
      "https://api.test/api/v1/universes/6035872082/updates?limit=5",
      "https://api.test/api/v1/embed/game/6035872082",
      "https://api.test/api/v1/revenue/game/6035872082",
      "https://api.test/api/v1/market/movers?window=6h&limit=10",
      "https://api.test/api/v1/market/name-trends",
      "https://api.test/api/v1/market/new-highs?window=7d&limit=10",
      "https://api.test/api/v1/market/media-changes?kind=icon&limit=10",
      "https://api.test/api/v1/market/media-gallery?genre=Shooter&limit=12",
      "https://api.test/api/v1/charts?country=br&device=high_end_phone",
      "https://api.test/api/v1/devtools/summary",
      "https://api.test/api/v1/platform/status",
      "https://api.test/api/v1/genres",
      "https://api.test/api/v1/studios?limit=10",
    ]);
  });
});
