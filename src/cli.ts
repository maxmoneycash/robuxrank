#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { DEFAULT_BASE_URL, RobuxRankClient } from "./client.js";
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
import { runMcpServer } from "./mcp.js";
import { installSkills, type SkillTarget } from "./skills.js";
import type {
  ChartDevice,
  LeaderboardSort,
  MediaChangeKind,
  MoversWindow,
  NewHighsWindow,
  SeriesRange,
  SeriesResolution,
} from "./types.js";

export interface ParsedCliArgs {
  command: string;
  positionals: string[];
  flags: Record<string, string | boolean>;
}

export function parseCliArgs(argv: string[]): ParsedCliArgs {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq !== -1) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("-")) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (arg === "-h") {
      flags.help = true;
    } else if (arg === "-v") {
      flags.version = true;
    } else {
      positionals.push(arg);
    }
  }

  const [command = "help", ...rest] = positionals;
  return { command, positionals: rest, flags };
}

function numFlag(flags: Record<string, string | boolean>, key: string): number | undefined {
  const raw = flags[key];
  if (typeof raw !== "string") return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new Error(`Invalid numeric value for --${key}: ${raw}`);
  return n;
}

function strFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const raw = flags[key];
  return typeof raw === "string" ? raw : undefined;
}

export const HELP_TEXT = `robuxrank-dev — Live Roblox market data CLI, MCP server & AI skills (powered by RobuxRank)

Usage:
  robuxrank <command> [args] [options]

Commands:
  top                         Top games by CCU, peak, earnings, or trend
                              [--sort ccu|peak_24h|earnings|trend] [--genre <name>] [--limit <n>]
  search <query>              Search tracked games by name
  game <universeId>           Full live scorecard for a game
  series <universeId>         CCU time series [--range 24h|7d|all] [--resolution raw|5m|1h]
  benchmark <universeId>      Genre percentiles & update impact
  passes <universeId>         Game pass pricing vs genre peers
  badges <universeId>         Badge completion funnel & steepest drop-off
  updates <universeId>        Detected updates with before/after CCU [--limit <n>]
  revenue <universeId>        Estimated daily/monthly/yearly revenue range
  embed <universeId>          Widget payload & HTML embed snippet
  charts                      Roblox Explore charts [--country us|br|all|...] [--device computer|high_end_phone|...]
  movers                      Biggest CCU gainers & losers [--window 1h|6h|24h] [--limit <n>]
  records                     New all-time player records [--window 24h|7d] [--limit <n>]
  trends                      Surging keywords, templates & [TAGS] in new game names
  icons                       Recent icon & thumbnail swaps [--kind all|icon|thumbnail] [--limit <n>]
  thumbnails                  Top game artwork gallery [--genre all|Shooter|...] [--limit <n>]
  status                      Roblox platform status + top-50 CCU pulse
  genres                      Genre market share, median CCU & estimated earnings
  studios                     Top studios by total CCU [--limit <n>]
  summary                     Live summary across all RobuxRank dev tools
  mcp                         Start the stdio MCP server (for Claude Code & Cursor)
  install-skills              Install bundled AI skills [--target claude|cursor|both] [--global]

Global options:
  --json                      Output raw JSON for scripting
  --base-url <url>            Override API base URL (default: ${DEFAULT_BASE_URL})
  -h, --help                  Show this help message
  -v, --version               Show version

Docs & web tools: https://robuxrank.pages.dev/developers · https://robuxrank.pages.dev/tools
`;

export async function runCli(
  argv: string[],
  io: { stdout: (s: string) => void; stderr: (s: string) => void } = {
    stdout: (s) => process.stdout.write(s + "\n"),
    stderr: (s) => process.stderr.write(s + "\n"),
  },
  clientOverride?: RobuxRankClient,
): Promise<number> {
  const { command, positionals, flags } = parseCliArgs(argv);

  if (flags.version) {
    io.stdout("robuxrank-dev 0.1.0");
    return 0;
  }

  if (flags.help || command === "help") {
    io.stdout(HELP_TEXT);
    return 0;
  }

  const baseUrl = strFlag(flags, "base-url") ?? process.env.ROBUXRANK_BASE_URL ?? DEFAULT_BASE_URL;
  const client = clientOverride ?? new RobuxRankClient({ baseUrl });
  const asJson = Boolean(flags.json);

  const emit = <T>(data: T, formatter: (d: T) => string) => {
    io.stdout(asJson ? JSON.stringify(data, null, 2) : formatter(data));
  };

  try {
    switch (command) {
      case "mcp": {
        await runMcpServer(client);
        return 0;
      }

      case "install-skills": {
        const targetRaw = strFlag(flags, "target") ?? "both";
        if (targetRaw !== "claude" && targetRaw !== "cursor" && targetRaw !== "both") {
          throw new Error(`Invalid --target "${targetRaw}". Expected: claude, cursor, or both.`);
        }
        const res = installSkills({
          target: targetRaw as SkillTarget,
          global: Boolean(flags.global),
          baseDir: strFlag(flags, "dir"),
        });
        if (asJson) {
          io.stdout(JSON.stringify(res, null, 2));
        } else {
          io.stdout(`Installed ${res.skills.length} RobuxRank skills (${res.skills.join(", ")}):`);
          for (const p of res.installedPaths) io.stdout(`  - ${p}`);
        }
        return 0;
      }

      case "top": {
        const data = await client.leaderboard({
          sort: strFlag(flags, "sort") as LeaderboardSort | undefined,
          order: strFlag(flags, "order") as "asc" | "desc" | undefined,
          genre: strFlag(flags, "genre"),
          limit: numFlag(flags, "limit") ?? 15,
          offset: numFlag(flags, "offset"),
        });
        emit(data, (d) => formatLeaderboard(d, client.baseUrl));
        return 0;
      }

      case "search": {
        const query = positionals.join(" ").trim();
        if (!query) throw new Error("Usage: robuxrank search <query>");
        const data = await client.search(query);
        emit(data, (d) => formatSearch(d, client.baseUrl));
        return 0;
      }

      case "game": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank game <universeId>");
        const data = await client.game(id);
        emit(data, (d) => formatGameScorecard(d, client.baseUrl));
        return 0;
      }

      case "series": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank series <universeId> [--range 24h|7d|all] [--resolution raw|5m|1h]");
        const data = await client.series(id, {
          range: strFlag(flags, "range") as SeriesRange | undefined,
          resolution: strFlag(flags, "resolution") as SeriesResolution | undefined,
        });
        emit(data, (d) => formatSeries(d, client.baseUrl));
        return 0;
      }

      case "benchmark": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank benchmark <universeId>");
        const data = await client.benchmark(id);
        emit(data, (d) => formatBenchmark(d, client.baseUrl));
        return 0;
      }

      case "passes": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank passes <universeId>");
        const data = await client.passBenchmark(id);
        emit(data, (d) => formatPassBenchmark(d, client.baseUrl));
        return 0;
      }

      case "badges": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank badges <universeId>");
        const data = await client.badgeFunnel(id);
        emit(data, (d) => formatBadgeFunnel(d, client.baseUrl));
        return 0;
      }

      case "updates": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank updates <universeId> [--limit <n>]");
        const data = await client.updates(id, { limit: numFlag(flags, "limit") ?? 10 });
        emit(data, (d) => formatUpdates(d, client.baseUrl));
        return 0;
      }

      case "revenue": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank revenue <universeId>");
        const data = await client.revenue(id);
        emit(data, (d) => formatRevenue(d, client.baseUrl));
        return 0;
      }

      case "embed": {
        const id = positionals[0];
        if (!id) throw new Error("Usage: robuxrank embed <universeId>");
        const data = await client.embed(id);
        emit(data, (d) => formatEmbed(d, client.baseUrl));
        return 0;
      }

      case "charts": {
        const data = await client.charts({
          country: strFlag(flags, "country"),
          device: strFlag(flags, "device") as ChartDevice | undefined,
        });
        emit(data, (d) => formatCharts(d, client.baseUrl));
        return 0;
      }

      case "movers": {
        const data = await client.movers({
          window: (strFlag(flags, "window") as MoversWindow | undefined) ?? "24h",
          limit: numFlag(flags, "limit") ?? 10,
        });
        emit(data, (d) => formatMovers(d, client.baseUrl));
        return 0;
      }

      case "records": {
        const data = await client.newHighs({
          window: (strFlag(flags, "window") as NewHighsWindow | undefined) ?? "24h",
          limit: numFlag(flags, "limit") ?? 15,
        });
        emit(data, (d) => formatNewHighs(d, client.baseUrl));
        return 0;
      }

      case "trends": {
        const data = await client.nameTrends();
        emit(data, (d) => formatNameTrends(d, client.baseUrl));
        return 0;
      }

      case "icons": {
        const data = await client.mediaChanges({
          kind: (strFlag(flags, "kind") as MediaChangeKind | undefined) ?? "all",
          limit: numFlag(flags, "limit") ?? 15,
        });
        emit(data, (d) => formatMediaChanges(d, client.baseUrl));
        return 0;
      }

      case "thumbnails": {
        const data = await client.mediaGallery({
          genre: strFlag(flags, "genre") ?? "all",
          limit: numFlag(flags, "limit") ?? 12,
        });
        emit(data, (d) => formatMediaGallery(d, client.baseUrl));
        return 0;
      }

      case "status": {
        const data = await client.platformStatus();
        emit(data, (d) => formatPlatformStatus(d, client.baseUrl));
        return 0;
      }

      case "genres": {
        const data = await client.genres();
        emit(data, (d) => formatGenres(d, client.baseUrl));
        return 0;
      }

      case "studios": {
        const data = await client.studios({ limit: numFlag(flags, "limit") ?? 20 });
        emit(data, (d) => formatStudios(d, client.baseUrl));
        return 0;
      }

      case "summary": {
        const data = await client.devToolsSummary();
        emit(data, (d) => formatDevToolsSummary(d, client.baseUrl));
        return 0;
      }

      default:
        io.stderr(`Unknown command: ${command}\nRun "robuxrank --help" for usage.`);
        return 1;
    }
  } catch (err) {
    io.stderr(err instanceof Error ? err.message : String(err));
    return 1;
  }
}

// npm and npx start the CLI through a symlink in .bin, while import.meta.url is the real file.
const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;

if (isDirectRun) {
  runCli(process.argv.slice(2)).then((code) => {
    if (code !== 0) process.exitCode = code;
  });
}
