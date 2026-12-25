import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { PACKAGE_VERSION, RobuxRankClient } from "./client.js";
import { auditGame, compareGames, formatAudit, formatCompare, formatResolvedGame } from "./workflows.js";
import {
  formatBadgeFunnel,
  formatBenchmark,
  formatCharts,
  formatDevToolsSummary,
  formatEmbed,
  formatGameScorecard,
  formatGenres,
  formatLeaderboard,
  formatMediaChanges,
  formatMediaGallery,
  formatMovers,
  formatNameTrends,
  formatNewHighs,
  formatPassBenchmark,
  formatPlatformStatus,
  formatRevenue,
  formatSearch,
  formatSeries,
  formatStudios,
  formatUpdates,
} from "./format.js";

function ok(summary: string, data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: `${summary}\n\n---\nRaw JSON:\n${JSON.stringify(data)}`,
      },
    ],
  };
}

function fail(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [{ type: "text" as const, text: `Error: ${message}` }],
  };
}

async function runTool<T>(fn: () => Promise<T>, format: (data: T) => string) {
  try {
    const data = await fn();
    return ok(format(data), data);
  } catch (err) {
    return fail(err);
  }
}

const universeIdSchema = z
  .union([z.number().int().positive(), z.string().regex(/^\d+$/)])
  .describe("Roblox universe ID (e.g. 6035872082 for RIVALS). Use robuxrank_search_games first if you only have a game name.");

export function createRobuxRankMcpServer(client = new RobuxRankClient()): McpServer {
  const server = new McpServer({
    name: "robuxrank",
    version: PACKAGE_VERSION,
  });

  server.tool(
    "robuxrank_top_games",
    "Get top tracked Roblox games ranked by concurrent players (CCU), 24h peak, estimated earnings, or trend, optionally filtered by genre.",
    {
      sort: z.enum(["ccu", "peak_24h", "earnings", "trend"]).optional().describe("Ranking metric (default: ccu)."),
      order: z.enum(["asc", "desc"]).optional().describe("Sort direction (default: desc)."),
      limit: z.number().int().min(1).max(500).optional().describe("Number of games to return (default: 20, max: 500)."),
      offset: z.number().int().min(0).optional().describe("Pagination offset."),
      genre: z.string().optional().describe("Optional genre filter (e.g. Shooter, Simulation, RPG, Survival)."),
    },
    (args) =>
      runTool(
        () => client.leaderboard({ ...args, limit: args.limit ?? 20 }),
        (d) => formatLeaderboard(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_search_games",
    "Search tracked Roblox games by name to find universe IDs, current CCU, genre, and creator.",
    {
      query: z.string().min(1).describe("Game name or search query (e.g. 'RIVALS', 'Murder Mystery 2')."),
    },
    (args) =>
      runTool(
        () => client.search(args.query),
        (d) => formatSearch(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_game_scorecard",
    "Get a game's full live scorecard: CCU, 1h/6h/24h changes, 24h/7d/all-time peaks, visits/day, favorites, like ratio, genre rank, and estimated daily earnings.",
    { universe_id: universeIdSchema },
    (args) =>
      runTool(
        () => client.game(args.universe_id),
        (d) => formatGameScorecard(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_game_series",
    "Get historical concurrent player (CCU) time-series points for a Roblox game. Gaps remain gaps and are not interpolated.",
    {
      universe_id: universeIdSchema,
      range: z.enum(["24h", "7d", "all"]).optional().describe("Time range (default: 24h)."),
      resolution: z.enum(["raw", "5m", "1h"]).optional().describe("Bucket resolution (default: 1h)."),
    },
    (args) =>
      runTool(
        () => client.series(args.universe_id, { range: args.range ?? "24h", resolution: args.resolution ?? "1h" }),
        (d) => formatSeries(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_game_benchmark",
    "Benchmark a Roblox game against all peers in its genre: percentiles for CCU, visits, estimated earnings, like ratio, and update impact before vs after recent updates.",
    { universe_id: universeIdSchema },
    (args) =>
      runTool(
        () => client.benchmark(args.universe_id),
        (d) => formatBenchmark(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_pass_benchmark",
    "Audit a game's public Game Pass prices (in Robux) against the same pass types (VIP, 2x, bundles, etc.) across top peer games in its genre.",
    { universe_id: universeIdSchema },
    (args) =>
      runTool(
        () => client.passBenchmark(args.universe_id),
        (d) => formatPassBenchmark(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_badge_funnel",
    "Inspect a game's badge progression funnel using Roblox's all-time and 24h award counts, highlighting the steepest drop-off cliff.",
    { universe_id: universeIdSchema },
    (args) =>
      runTool(
        () => client.badgeFunnel(args.universe_id),
        (d) => formatBadgeFunnel(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_game_updates",
    "List detected game updates for a Roblox universe with time-weighted average CCU before and after each update.",
    {
      universe_id: universeIdSchema,
      limit: z.number().int().min(1).max(100).optional().describe("Number of updates to return (default: 10, max: 100)."),
    },
    (args) =>
      runTool(
        () => client.updates(args.universe_id, { limit: args.limit ?? 10 }),
        (d) => formatUpdates(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_game_revenue",
    "Get the modelled daily/monthly/yearly revenue estimate (low–mid–high USD and Robux) and genre revenue rank for a Roblox game.",
    { universe_id: universeIdSchema },
    (args) =>
      runTool(
        () => client.revenue(args.universe_id),
        (d) => formatRevenue(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_game_embed",
    "Get the compact live widget payload and copy-paste HTML embed snippet for a Roblox game.",
    { universe_id: universeIdSchema },
    (args) =>
      runTool(
        () => client.embed(args.universe_id),
        (d) => formatEmbed(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_explore_charts",
    "Get Roblox's live Explore charts (Top Trending, Top Playing Now, Up-and-Coming, etc.) for a specific country and device.",
    {
      country: z.string().optional().describe("2-letter country code or 'all' for worldwide (e.g. 'all', 'us', 'br', 'ph', 'gb', 'jp')."),
      device: z
        .enum(["computer", "high_end_phone", "low_end_phone", "console", "vr"])
        .optional()
        .describe("Device segment (default: computer)."),
    },
    (args) =>
      runTool(
        () => client.charts(args),
        (d) => formatCharts(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_market_movers",
    "Get the biggest concurrent-player gainers and losers across tracked Roblox games over 1h, 6h, or 24h.",
    {
      window: z.enum(["1h", "6h", "24h"]).optional().describe("Lookback window (default: 24h)."),
      limit: z.number().int().min(1).max(100).optional().describe("Entries per list (default: 10, max: 100)."),
    },
    (args) =>
      runTool(
        () => client.movers({ window: args.window ?? "24h", limit: args.limit ?? 10 }),
        (d) => formatMovers(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_new_highs",
    "Get Roblox games that set a new tracked all-time concurrent player record in the last 24h or 7d.",
    {
      window: z.enum(["24h", "7d"]).optional().describe("Window (default: 24h)."),
      limit: z.number().int().min(1).max(100).optional().describe("Maximum records to return (default: 20, max: 100)."),
    },
    (args) =>
      runTool(
        () => client.newHighs({ window: args.window ?? "24h", limit: args.limit ?? 20 }),
        (d) => formatNewHighs(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_name_trends",
    "Get surging keywords, title templates, and [TAGS] in newly launched Roblox games (last 30 days vs prior 60 days).",
    {},
    () =>
      runTool(
        () => client.nameTrends(),
        (d) => formatNameTrends(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_media_changes",
    "Get recent icon and 16:9 thumbnail swaps across tracked Roblox games with 6h and 24h CCU impact.",
    {
      kind: z.enum(["all", "icon", "thumbnail"]).optional().describe("Asset type filter (default: all)."),
      limit: z.number().int().min(1).max(100).optional().describe("Number of changes to return (default: 15, max: 100)."),
    },
    (args) =>
      runTool(
        () => client.mediaChanges({ kind: args.kind ?? "all", limit: args.limit ?? 15 }),
        (d) => formatMediaChanges(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_media_gallery",
    "Get current icon and 16:9 thumbnail URLs for the most-played Roblox games overall or in a specific genre.",
    {
      genre: z.string().optional().describe("Genre filter or 'all' (e.g. 'all', 'Shooter', 'Simulation', 'Survival')."),
      limit: z.number().int().min(1).max(60).optional().describe("Number of games to return (default: 12, max: 60)."),
    },
    (args) =>
      runTool(
        () => client.mediaGallery({ genre: args.genre ?? "all", limit: args.limit ?? 12 }),
        (d) => formatMediaGallery(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_platform_status",
    "Check whether Roblox is up or degraded, combining status.roblox.com with live top-50 game CCU.",
    {},
    () =>
      runTool(
        () => client.platformStatus(),
        (d) => formatPlatformStatus(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_genres",
    "Get market share, game counts, total CCU, median CCU, and estimated daily earnings across all Roblox genres.",
    {},
    () =>
      runTool(
        () => client.genres(),
        (d) => formatGenres(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_studios",
    "Get top Roblox studios ranked by total concurrent players across all their tracked games.",
    {
      limit: z.number().int().min(1).max(200).optional().describe("Number of studios to return (default: 20, max: 200)."),
    },
    (args) =>
      runTool(
        () => client.studios({ limit: args.limit ?? 20 }),
        (d) => formatStudios(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_devtools_summary",
    "Get a single live summary across all RobuxRank dev tools (Roblox status, #1 trending game, weekly records, surging title keyword, icon swaps, pass pricing coverage).",
    {},
    () =>
      runTool(
        () => client.devToolsSummary(),
        (d) => formatDevToolsSummary(d, client.baseUrl),
      ),
  );


  server.tool(
    "robuxrank_resolve_game",
    "Resolve a Roblox game URL (roblox.com/games/...), Place ID, RobuxRank URL, or game name into its canonical Roblox Universe ID and links.",
    {
      input: z.union([z.number().int().positive(), z.string().min(1)]).describe("Roblox game URL, Place ID, Universe ID, RobuxRank URL, or game name."),
      is_place_id: z.boolean().optional().describe("Set true if a numeric input is a Roblox Place ID rather than a Universe ID."),
    },
    (args) =>
      runTool(
        () => client.resolveGame(args.input, { isPlaceId: args.is_place_id }),
        (d) => formatResolvedGame(d),
      ),
  );

  server.tool(
    "robuxrank_game_audit",
    "Run a complete one-call Roblox developer audit: genre benchmark percentiles, pass pricing outliers & missing tiers, badge funnel cliff, recent update impact, estimated revenue range, and concrete next actions. Accepts a Universe ID, Roblox URL, Place ID, or game name.",
    {
      game: z.union([z.number().int().positive(), z.string().min(1)]).describe("Universe ID, Roblox game URL (roblox.com/games/...), RobuxRank URL, or game name."),
      is_place_id: z.boolean().optional().describe("Set true if a numeric input is a Roblox Place ID."),
    },
    (args) =>
      runTool(
        () => auditGame(client, args.game, { isPlaceId: args.is_place_id }),
        (d) => formatAudit(d, client.baseUrl),
      ),
  );

  server.tool(
    "robuxrank_compare_games",
    "Compare 2 to 5 Roblox games side by side across CCU, 24h trend, visits/day, like ratio, genre percentile, Game Pass median price, badge drop-off, and estimated daily revenue. Accepts Universe IDs, Roblox URLs, or game names.",
    {
      games: z
        .array(z.union([z.number().int().positive(), z.string().min(1)]))
        .min(2)
        .max(5)
        .describe("2 to 5 games (Universe IDs, Roblox URLs, or game names)."),
    },
    (args) =>
      runTool(
        () => compareGames(client, args.games),
        (d) => formatCompare(d, client.baseUrl),
      ),
  );

  // Built-in MCP Prompts for one-click workflows in Claude Code & Cursor
  server.prompt(
    "audit-game",
    "Run a full live-ops, genre benchmark, pass pricing, and badge funnel audit for a Roblox game.",
    { game: z.string().describe("Universe ID, Roblox URL, or game name") },
    ({ game }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Run robuxrank_game_audit for "${game}". Summarize genre standing, flag overpriced/underpriced Game Passes, highlight the steepest badge drop-off, note any recent update impact, and give the top 3 concrete actions to take next. Clearly label revenue numbers as estimates.`,
          },
        },
      ],
    }),
  );

  server.prompt(
    "compare-competitors",
    "Head-to-head teardown comparing a Roblox game against 1–4 competitors.",
    {
      games: z.string().describe("Comma-separated game names, URLs, or Universe IDs (2–5 games)"),
    },
    ({ games }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call robuxrank_compare_games on these games: ${games}. Present a side-by-side comparison table, explain where the first game leads or trails its competitors (CCU, like ratio, pass pricing, update cadence, estimated revenue), and recommend 3 specific moves to close the gap.`,
          },
        },
      ],
    }),
  );

  server.prompt(
    "price-passes",
    "Audit a game's Game Pass pricing ladder against live genre peer medians.",
    { game: z.string().describe("Universe ID, Roblox URL, or game name") },
    ({ game }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Resolve "${game}" with robuxrank_resolve_game if needed, then call robuxrank_pass_benchmark and robuxrank_game_revenue. Return a pass-by-pass pricing table vs genre P25/median/P75, flag overpriced outliers and underpriced workhorses, identify missing genre pass kinds, and suggest 3 specific Robux price tests.`,
          },
        },
      ],
    }),
  );

  server.prompt(
    "post-update-check",
    "Measure whether a recent Roblox game update actually lifted CCU after ruling out platform outages.",
    { game: z.string().describe("Universe ID, Roblox URL, or game name") },
    ({ game }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `First call robuxrank_platform_status to rule out a Roblox-wide outage. Then resolve "${game}" if needed and call robuxrank_game_benchmark and robuxrank_game_updates. Report before/after CCU deltas for recent updates, compare update cadence to the genre median, and give a clear verdict on whether the latest update helped.`,
          },
        },
      ],
    }),
  );

  server.prompt(
    "find-breakout-niche",
    "Spot rising Roblox title keywords, breakout movers, and genre opportunities.",
    {
      genre: z.string().optional().describe("Optional target genre (e.g. Shooter, RPG, Simulation)"),
    },
    ({ genre }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call robuxrank_name_trends, robuxrank_market_movers (24h), robuxrank_new_highs (7d), and robuxrank_genres${genre ? ` (focus on ${genre})` : ""}. Identify the top 3 surging mechanics/themes with live CCU proof and suggest concrete positioning angles.`,
          },
        },
      ],
    }),
  );

  server.prompt(
    "fix-onboarding-funnel",
    "Diagnose the steepest player drop-off in a Roblox game's badge progression funnel.",
    { game: z.string().describe("Universe ID, Roblox URL, or game name") },
    ({ game }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Resolve "${game}" if needed, then call robuxrank_badge_funnel and robuxrank_game_benchmark. Identify the steepest drop-off cliff (all-time vs 24h), separate early onboarding friction from intentional late-game rarity, and recommend concrete tutorial/UX fixes.`,
          },
        },
      ],
    }),
  );

  return server;
}

export async function runMcpServer(client = new RobuxRankClient()): Promise<void> {
  const server = createRobuxRankMcpServer(client);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
