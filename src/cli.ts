#!/usr/bin/env node
import { realpathSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { DEFAULT_BASE_URL, PACKAGE_VERSION, RobuxRankClient } from "./client.js";
import {
  fmtInt,
  fmtPct,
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
import { installSkills, listAvailableSkills, type SkillTarget } from "./skills.js";
import type {
  ChartDevice,
  LeaderboardSort,
  MediaChangeKind,
  MoversWindow,
  NewHighsWindow,
  SeriesRange,
  SeriesResolution,
} from "./types.js";
import {
  auditGame,
  compareGames,
  formatAudit,
  formatAuditMarkdown,
  formatCompare,
  formatCompareMarkdown,
  formatResolvedGame,
} from "./workflows.js";

export interface ParsedCliArgs {
  command: string;
  positionals: string[];
  flags: Record<string, string | boolean>;
}

const BOOLEAN_FLAGS = new Set([
  "json",
  "markdown",
  "md",
  "help",
  "version",
  "global",
  "place",
  "once",
]);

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
        if (!BOOLEAN_FLAGS.has(key) && next !== undefined && !next.startsWith("-")) {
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

function setupSnippet(editor?: string): string {
  const pkg = "github:maxmoneycash/robuxrank";
  const target = (editor ?? "all").toLowerCase();
  const blocks: Record<string, string> = {
    claude: [
      "# Claude Code",
      `claude mcp add robuxrank -- npx -y ${pkg} mcp`,
      `npx -y ${pkg} install-skills --target claude`,
    ].join("\n"),
    cursor: [
      "# Cursor (.cursor/mcp.json)",
      JSON.stringify(
        { mcpServers: { robuxrank: { command: "npx", args: ["-y", pkg, "mcp"] } } },
        null,
        2,
      ),
      `# Skills: npx -y ${pkg} install-skills --target cursor`,
    ].join("\n"),
    windsurf: [
      "# Windsurf (~/.codeium/windsurf/mcp_config.json)",
      JSON.stringify(
        { mcpServers: { robuxrank: { command: "npx", args: ["-y", pkg, "mcp"] } } },
        null,
        2,
      ),
    ].join("\n"),
    vscode: [
      "# VS Code (.vscode/mcp.json)",
      JSON.stringify(
        { servers: { robuxrank: { type: "stdio", command: "npx", args: ["-y", pkg, "mcp"] } } },
        null,
        2,
      ),
    ].join("\n"),
    codex: [
      "# Codex CLI (~/.codex/config.toml)",
      `[mcp_servers.robuxrank]`,
      `command = "npx"`,
      `args = ["-y", "${pkg}", "mcp"]`,
      `# Skills: npx -y ${pkg} install-skills --target codex`,
    ].join("\n"),
  };

  if (target !== "all" && blocks[target]) return blocks[target]!;
  return Object.values(blocks).join("\n\n") + "\n\nNote: On npm 12, add --allow-git=root after npx -y.";
}

export const HELP_TEXT = `robuxrank — Live Roblox analytics CLI, MCP server & AI skills (powered by RobuxRank)

Usage:
  robuxrank <command> [args] [options]

  <game> accepts a Universe ID (6035872082), Roblox URL (roblox.com/games/...),
  RobuxRank URL, game name ("RIVALS"), or Place ID (with --place).

Workflows:
  audit <game>                Full dev audit: genre benchmark, pass pricing, badge cliff & est. revenue
                              [--markdown] [--place]
  compare <g1> <g2> [g3..]    Head-to-head comparison of 2–5 games [--markdown]
  report <game>               Generate a shareable Markdown studio report [--out report.md] [--place]
  watch <game>                Live CCU monitor [--interval 60] [--count <n>] [--once] [--alert-drop <pct>]
  resolve <game>              Convert a Roblox URL, Place ID, or name into a Universe ID [--place]

Game data:
  game <game>                 Full live scorecard for a game
  benchmark <game>            Genre percentiles & update impact
  passes <game>               Game pass pricing vs genre peers
  badges <game>               Badge completion funnel & steepest drop-off
  updates <game>              Detected updates with before/after CCU [--limit <n>]
  revenue <game>              Estimated daily/monthly/yearly revenue range
  series <game>               CCU time series [--range 24h|7d|all] [--resolution raw|5m|1h]
  embed <game>                Widget payload & HTML embed snippet

Market & discovery:
  top                         Top games [--sort ccu|peak_24h|earnings|trend] [--genre <name>] [--limit <n>]
  search <query>              Search tracked games by name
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

AI & setup:
  mcp                         Start the stdio MCP server (23 tools + 6 prompts)
  install-skills              Install 6 AI skills [--target claude|cursor|codex|both|all] [--global]
  setup [editor]              Print MCP config for claude, cursor, windsurf, vscode, or codex
  doctor                      Verify Node version, API connectivity, and bundled skills

Global options:
  --json                      Output raw JSON for scripting
  --markdown, --md            Output Markdown (for audit, compare)
  --place                     Treat numeric <game> input as a Roblox Place ID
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
    io.stdout(`robuxrank ${PACKAGE_VERSION}`);
    return 0;
  }

  if (flags.help || command === "help") {
    io.stdout(HELP_TEXT);
    return 0;
  }

  const baseUrl = strFlag(flags, "base-url") ?? process.env.ROBUXRANK_BASE_URL ?? DEFAULT_BASE_URL;
  const client = clientOverride ?? new RobuxRankClient({ baseUrl });
  const asJson = Boolean(flags.json);
  const asMarkdown = Boolean(flags.markdown || flags.md);
  const isPlaceId = Boolean(flags.place);

  const emit = <T>(data: T, formatter: (d: T) => string) => {
    io.stdout(asJson ? JSON.stringify(data, null, 2) : formatter(data));
  };

  const resolveId = async (usage: string): Promise<number> => {
    const raw = positionals.join(" ").trim();
    if (!raw) throw new Error(`Usage: ${usage}`);
    const resolved = await client.resolveGame(raw, { isPlaceId });
    return resolved.universe_id;
  };

  try {
    switch (command) {
      case "mcp": {
        await runMcpServer(client);
        return 0;
      }

      case "setup": {
        io.stdout(setupSnippet(positionals[0]));
        return 0;
      }

      case "doctor": {
        const t0 = Date.now();
        const status = await client.platformStatus();
        const latencyMs = Date.now() - t0;
        const skills = listAvailableSkills();
        const report = {
          version: PACKAGE_VERSION,
          node: process.version,
          baseUrl: client.baseUrl,
          apiReachable: true,
          latencyMs,
          robloxStatus: status.official.overall,
          bundledSkills: skills,
        };
        if (asJson) {
          io.stdout(JSON.stringify(report, null, 2));
        } else {
          io.stdout(
            [
              `robuxrank ${PACKAGE_VERSION} · Node ${process.version}`,
              `API: ${client.baseUrl} (OK in ${latencyMs}ms · Roblox: ${status.verdict} (${status.official.overall}))`,
              `Bundled AI skills (${skills.length}): ${skills.join(", ")}`,
              `Run "robuxrank setup" for Claude Code / Cursor / Windsurf / VS Code / Codex config.`,
            ].join("\n"),
          );
        }
        return 0;
      }

      case "install-skills": {
        const targetRaw = strFlag(flags, "target") ?? "both";
        if (
          targetRaw !== "claude" &&
          targetRaw !== "cursor" &&
          targetRaw !== "codex" &&
          targetRaw !== "both" &&
          targetRaw !== "all"
        ) {
          throw new Error(
            `Invalid --target "${targetRaw}". Expected: claude, cursor, codex, both, or all.`,
          );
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

      case "resolve": {
        const raw = positionals.join(" ").trim();
        if (!raw) throw new Error("Usage: robuxrank resolve <url|placeId|universeId|name> [--place]");
        const data = await client.resolveGame(raw, { isPlaceId });
        emit(data, formatResolvedGame);
        return 0;
      }

      case "audit": {
        const raw = positionals.join(" ").trim();
        if (!raw) throw new Error("Usage: robuxrank audit <game> [--markdown] [--json] [--place]");
        const data = await auditGame(client, raw, { isPlaceId });
        emit(data, (d) =>
          asMarkdown ? formatAuditMarkdown(d, client.baseUrl) : formatAudit(d, client.baseUrl),
        );
        return 0;
      }

      case "report": {
        const raw = positionals.join(" ").trim();
        if (!raw) throw new Error("Usage: robuxrank report <game> [--out report.md] [--place]");
        const data = await auditGame(client, raw, { isPlaceId });
        const md = formatAuditMarkdown(data, client.baseUrl);
        const outPath = strFlag(flags, "out");
        if (outPath) {
          writeFileSync(outPath, md + "\n", "utf8");
          io.stdout(`Wrote Markdown report for ${data.name} (Universe ${data.resolved.universe_id}) to ${outPath}`);
        } else {
          io.stdout(md);
        }
        return 0;
      }

      case "compare": {
        if (positionals.length < 2) {
          throw new Error("Usage: robuxrank compare <gameA> <gameB> [gameC...] [--markdown] [--json]");
        }
        const data = await compareGames(client, positionals);
        emit(data, (d) =>
          asMarkdown ? formatCompareMarkdown(d, client.baseUrl) : formatCompare(d, client.baseUrl),
        );
        return 0;
      }

      case "watch": {
        const raw = positionals.join(" ").trim();
        if (!raw) {
          throw new Error("Usage: robuxrank watch <game> [--interval 60] [--count <n>] [--once] [--alert-drop <pct>]");
        }
        const resolved = await client.resolveGame(raw, { isPlaceId });
        const intervalSec = Math.max(10, numFlag(flags, "interval") ?? 60);
        const maxCount = flags.once ? 1 : (numFlag(flags, "count") ?? Infinity);
        const alertDropPct = numFlag(flags, "alert-drop");

        let prevCcu: number | null = null;
        let sessionPeak = 0;
        let alerted = false;

        for (let i = 0; i < maxCount; i++) {
          const bench = await client.benchmark(resolved.universe_id);
          const ccu = bench.ccu;
          if (ccu > sessionPeak) sessionPeak = ccu;
          const deltaAbs = prevCcu !== null ? ccu - prevCcu : null;
          const deltaPct = prevCcu && prevCcu > 0 ? ((ccu - prevCcu) / prevCcu) * 100 : null;
          const dropFromPeakPct = sessionPeak > 0 ? ((sessionPeak - ccu) / sessionPeak) * 100 : 0;
          const ts = new Date().toISOString().replace("T", " ").slice(11, 19) + "Z";

          if (asJson) {
            io.stdout(
              JSON.stringify({
                ts,
                universe_id: resolved.universe_id,
                name: bench.name,
                ccu,
                rank: bench.rank ?? null,
                delta_abs: deltaAbs,
                delta_pct: deltaPct,
                session_peak: sessionPeak,
              }),
            );
          } else {
            const deltaStr =
              deltaAbs === null
                ? "baseline"
                : `${deltaAbs >= 0 ? "+" : ""}${fmtInt(deltaAbs)} (${fmtPct(deltaPct)})`;
            io.stdout(
              `[${ts}] ${bench.name} · CCU ${fmtInt(ccu)} · ${deltaStr} · Peak ${fmtInt(sessionPeak)} · Rank ${bench.rank ? `#${bench.rank}` : "—"}`,
            );
          }

          if (alertDropPct !== undefined && dropFromPeakPct >= alertDropPct) {
            io.stderr(
              `ALERT: ${bench.name} CCU dropped ${dropFromPeakPct.toFixed(1)}% from session peak (${fmtInt(sessionPeak)} -> ${fmtInt(ccu)}).`,
            );
            alerted = true;
            if (maxCount === Infinity) break;
          }

          prevCcu = ccu;
          if (i + 1 < maxCount) {
            await new Promise((r) => setTimeout(r, intervalSec * 1000));
          }
        }
        return alerted ? 2 : 0;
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
        const id = await resolveId("robuxrank game <game>");
        const data = await client.game(id);
        emit(data, (d) => formatGameScorecard(d, client.baseUrl));
        return 0;
      }

      case "series": {
        const id = await resolveId("robuxrank series <game> [--range 24h|7d|all] [--resolution raw|5m|1h]");
        const data = await client.series(id, {
          range: strFlag(flags, "range") as SeriesRange | undefined,
          resolution: strFlag(flags, "resolution") as SeriesResolution | undefined,
        });
        emit(data, (d) => formatSeries(d, client.baseUrl));
        return 0;
      }

      case "benchmark": {
        const id = await resolveId("robuxrank benchmark <game>");
        const data = await client.benchmark(id);
        emit(data, (d) => formatBenchmark(d, client.baseUrl));
        return 0;
      }

      case "passes": {
        const id = await resolveId("robuxrank passes <game>");
        const data = await client.passBenchmark(id);
        emit(data, (d) => formatPassBenchmark(d, client.baseUrl));
        return 0;
      }

      case "badges": {
        const id = await resolveId("robuxrank badges <game>");
        const data = await client.badgeFunnel(id);
        emit(data, (d) => formatBadgeFunnel(d, client.baseUrl));
        return 0;
      }

      case "updates": {
        const id = await resolveId("robuxrank updates <game> [--limit <n>]");
        const data = await client.updates(id, { limit: numFlag(flags, "limit") ?? 10 });
        emit(data, (d) => formatUpdates(d, client.baseUrl));
        return 0;
      }

      case "revenue": {
        const id = await resolveId("robuxrank revenue <game>");
        const data = await client.revenue(id);
        emit(data, (d) => formatRevenue(d, client.baseUrl));
        return 0;
      }

      case "embed": {
        const id = await resolveId("robuxrank embed <game>");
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

const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;

if (isDirectRun) {
  runCli(process.argv.slice(2)).then((code) => {
    if (code !== 0) process.exitCode = code;
  });
}
