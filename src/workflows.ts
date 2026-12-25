import { DEFAULT_BASE_URL, type RobuxRankClient } from "./client.js";
import {
  fmtCompact,
  fmtDate,
  fmtInt,
  fmtPct,
  fmtRatioPct,
  fmtRobux,
  fmtUsd,
  renderTable,
  truncate,
} from "./format.js";
import type {
  AuditPassFlag,
  CompareGameRow,
  GameAuditResult,
  GameCompareResult,
  ResolvedGame,
} from "./types.js";

function reasonMsg(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason);
}

/**
 * Run a full, parallel live-ops & monetization audit for any Roblox game
 * (accepts Universe ID, Place ID with isPlaceId, Roblox URL, RobuxRank URL, or game name).
 */
export async function auditGame(
  client: RobuxRankClient,
  input: number | string,
  options: { isPlaceId?: boolean } = {},
): Promise<GameAuditResult> {
  const resolved = await client.resolveGame(input, options);
  const id = resolved.universe_id;

  const [benchRes, passRes, badgeRes, revRes, statusRes] = await Promise.allSettled([
    client.benchmark(id),
    client.passBenchmark(id),
    client.badgeFunnel(id),
    client.revenue(id),
    client.platformStatus(),
  ]);

  const warnings: string[] = [];
  const benchmark = benchRes.status === "fulfilled" ? benchRes.value : (warnings.push(`benchmark: ${reasonMsg(benchRes.reason)}`), null);
  const passes = passRes.status === "fulfilled" ? passRes.value : (warnings.push(`passes: ${reasonMsg(passRes.reason)}`), null);
  const badges = badgeRes.status === "fulfilled" ? badgeRes.value : (warnings.push(`badges: ${reasonMsg(badgeRes.reason)}`), null);
  const revenue = revRes.status === "fulfilled" ? revRes.value : (warnings.push(`revenue: ${reasonMsg(revRes.reason)}`), null);
  const platform = statusRes.status === "fulfilled" ? statusRes.value : null;

  if (!benchmark && !passes && !badges && !revenue) {
    throw new Error(`Could not fetch any audit data for Universe ${id}: ${warnings.join("; ")}`);
  }

  const name =
    benchmark?.name ??
    passes?.name ??
    badges?.name ??
    revenue?.game.name ??
    resolved.name ??
    `Universe ${id}`;

  const genre = benchmark?.genre ?? passes?.genre ?? badges?.genre ?? revenue?.game.genre ?? null;
  const genre_l2 = benchmark?.genre_l2 ?? null;
  const rank = benchmark?.rank ?? null;
  const ccu = benchmark?.ccu ?? null;
  const change_24h_percent = benchmark?.change_24h?.percent ?? null;
  const overall_percentile = benchmark?.overall_percentile ?? null;
  const peers = benchmark?.peers ?? null;

  const overpriced: AuditPassFlag[] = [];
  const underpriced: AuditPassFlag[] = [];
  const missing_kinds: { kind: string; peer_median: number; peer_count: number }[] = [];

  if (passes) {
    const ownedKinds = new Set<string>();
    for (const p of passes.passes) {
      ownedKinds.add(p.kind);
      const isHigh = (p.vs_median !== null && p.vs_median >= 1.75) || (p.percentile !== null && p.percentile >= 85);
      const isLow = (p.vs_median !== null && p.vs_median <= 0.6) || (p.percentile !== null && p.percentile <= 25);
      if (isHigh) {
        overpriced.push({
          pass_id: p.pass_id,
          name: p.name,
          kind: p.kind,
          price: p.price,
          peer_median: p.peer?.median ?? null,
          vs_median: p.vs_median,
          percentile: p.percentile,
          verdict: "overpriced_or_anchor",
        });
      } else if (isLow) {
        underpriced.push({
          pass_id: p.pass_id,
          name: p.name,
          kind: p.kind,
          price: p.price,
          peer_median: p.peer?.median ?? null,
          vs_median: p.vs_median,
          percentile: p.percentile,
          verdict: "underpriced",
        });
      }
    }

    if (passes.kinds) {
      const entries: { kind: string; median: number; n: number }[] = Array.isArray(passes.kinds)
        ? (passes.kinds as { kind?: string; label?: string; median?: number; n?: number }[]).map((k) => ({
            kind: String(k.kind ?? k.label ?? ""),
            median: Number(k.median ?? 0),
            n: Number(k.n ?? 0),
          }))
        : Object.entries(passes.kinds as Record<string, { median?: number; n?: number }>).map(([kind, stats]) => ({
            kind,
            median: Number(stats?.median ?? 0),
            n: Number(stats?.n ?? 0),
          }));
      for (const e of entries) {
        if (e.kind && !ownedKinds.has(e.kind) && e.n >= 5 && e.median > 0) {
          missing_kinds.push({ kind: e.kind, peer_median: e.median, peer_count: e.n });
        }
      }
      missing_kinds.sort((a, b) => b.peer_count - a.peer_count);
    }
  }

  // Build concrete, data-grounded opportunities
  const opportunities: string[] = [];

  const officialStatus = platform?.official?.overall ?? null;
  if (officialStatus && officialStatus.toLowerCase() !== "operational" && officialStatus.toLowerCase() !== "up") {
    opportunities.push(`Platform notice: Roblox status is "${officialStatus}" — treat live CCU swings cautiously.`);
  }

  if (benchmark) {
    const likeMetric = benchmark.metrics.find((m) => m.key === "like_ratio");
    if (likeMetric && likeMetric.value !== null && likeMetric.genre_median !== null) {
      if (likeMetric.value < likeMetric.genre_median) {
        opportunities.push(
          `Like ratio (${fmtRatioPct(likeMetric.value)}) is below the ${genre ?? "genre"} median (${fmtRatioPct(likeMetric.genre_median)}) — prioritize onboarding polish and bug fixes.`,
        );
      }
    }
    const updMetric = benchmark.metrics.find((m) => m.key === "updates_30d");
    if (updMetric && updMetric.value !== null && updMetric.genre_median !== null && updMetric.value < updMetric.genre_median) {
      opportunities.push(
        `Update cadence (${Math.round(updMetric.value)} in 30d) trails genre median (${Math.round(updMetric.genre_median)}) — faster content drops may improve retention.`,
      );
    }
    const latestUpd = benchmark.updates[0];
    if (latestUpd) {
      const delta =
        latestUpd.ccu_delta_percent_6h ??
        latestUpd.delta_percent_6h ??
        latestUpd.ccu_delta_percent_24h ??
        latestUpd.delta_percent_24h;
      if (delta !== null && delta !== undefined) {
        opportunities.push(
          `Latest detected update (${fmtDate(latestUpd.updated || latestUpd.event_ts)}) moved CCU ${fmtPct(delta)}.`,
        );
      }
    }
  }

  if (overpriced.length > 0) {
    const top = overpriced[0]!;
    opportunities.push(
      `Pass pricing: ${overpriced.length} pass(es) sit well above peer median (e.g. "${top.name}" at ${fmtRobux(top.price)} vs ${fmtRobux(top.peer_median)} peer med${top.vs_median ? `, ${top.vs_median.toFixed(2)}x` : ""}) — verify whale/anchor value or test a lower tier.`,
    );
  }

  if (underpriced.length > 0) {
    const low = underpriced[0]!;
    opportunities.push(
      `Pass pricing: ${underpriced.length} pass(es) sit below genre P25/0.6x (e.g. "${low.name}" at ${fmtRobux(low.price)} vs ${fmtRobux(low.peer_median)} peer med) — test raising if conversion is already strong.`,
    );
  }

  if (missing_kinds.length > 0) {
    const topMissing = missing_kinds.slice(0, 3).map((k) => `${k.kind} (med ${fmtRobux(k.peer_median)})`).join(", ");
    opportunities.push(`Missing common genre pass types: ${topMissing}.`);
  }

  if (badges?.all_time?.cliff_id && badges.all_time.cliff_loss !== null) {
    const cliffBadge = badges.badges.find((b) => b.id === badges.all_time.cliff_id);
    opportunities.push(
      `Badge funnel cliff: -${(badges.all_time.cliff_loss * 100).toFixed(1)}% drop at "${cliffBadge?.name ?? badges.all_time.cliff_id}" — inspect player friction before that milestone.`,
    );
  }

  return {
    resolved: { ...resolved, name },
    name,
    genre,
    genre_l2,
    rank,
    ccu,
    change_24h_percent,
    overall_percentile,
    peers,
    benchmark,
    passes,
    badges,
    revenue,
    platform_status: officialStatus,
    pass_flags: { overpriced, underpriced, missing_kinds },
    opportunities,
    warnings,
  };
}

/**
 * Head-to-head comparison of 2 to 5 Roblox games across CCU, genre standing,
 * pass pricing, badge drop-off, and estimated revenue.
 */
export async function compareGames(
  client: RobuxRankClient,
  inputs: (number | string)[],
): Promise<GameCompareResult> {
  if (inputs.length < 2) {
    throw new RangeError("Provide at least 2 games to compare.");
  }
  if (inputs.length > 5) {
    throw new RangeError("Compare supports up to 5 games at once.");
  }

  const warnings: string[] = [];
  const resolvedList = await Promise.all(inputs.map((inp) => client.resolveGame(inp)));

  const games: CompareGameRow[] = await Promise.all(
    resolvedList.map(async (resolved) => {
      const id = resolved.universe_id;
      const [benchRes, passRes, badgeRes, revRes] = await Promise.allSettled([
        client.benchmark(id),
        client.passBenchmark(id),
        client.badgeFunnel(id),
        client.revenue(id),
      ]);

      const bench = benchRes.status === "fulfilled" ? benchRes.value : (warnings.push(`${id} benchmark: ${reasonMsg(benchRes.reason)}`), null);
      const passes = passRes.status === "fulfilled" ? passRes.value : null;
      const badges = badgeRes.status === "fulfilled" ? badgeRes.value : null;
      const rev = revRes.status === "fulfilled" ? revRes.value : null;

      const visitsMetric = bench?.metrics.find((m) => m.key === "visits_per_day");
      const likeMetric = bench?.metrics.find((m) => m.key === "like_ratio");
      const updMetric = bench?.metrics.find((m) => m.key === "updates_30d");

      const cliffId = badges?.all_time?.cliff_id ?? null;
      const cliffBadge = cliffId ? badges?.badges.find((b) => b.id === cliffId) : undefined;

      const name = bench?.name ?? passes?.name ?? rev?.game.name ?? resolved.name ?? `Universe ${id}`;
      return {
        resolved: { ...resolved, name },
        name,
        genre: bench?.genre ?? passes?.genre ?? rev?.game.genre ?? null,
        rank: bench?.rank ?? null,
        ccu: bench?.ccu ?? null,
        change_24h_percent: bench?.change_24h?.percent ?? null,
        visits_per_day: visitsMetric?.value ?? null,
        like_ratio: likeMetric?.value ?? null,
        overall_percentile: bench?.overall_percentile ?? null,
        updates_30d: updMetric?.value ?? null,
        pass_count: passes?.summary.my_count ?? null,
        pass_median: passes?.summary.my_median ?? null,
        est_usd_day_mid: rev?.game.usd_day.mid ?? null,
        est_usd_day_low: rev?.game.usd_day.low ?? null,
        est_usd_day_high: rev?.game.usd_day.high ?? null,
        badge_cliff_name: cliffBadge?.name ?? null,
        badge_cliff_loss: badges?.all_time?.cliff_loss ?? null,
      };
    }),
  );

  const pickMax = (fn: (g: CompareGameRow) => number | null): string | undefined => {
    let best: CompareGameRow | undefined;
    let bestVal = -Infinity;
    for (const g of games) {
      const v = fn(g);
      if (v !== null && v > bestVal) {
        bestVal = v;
        best = g;
      }
    }
    return best?.name;
  };

  return {
    games,
    leaders: {
      ccu: pickMax((g) => g.ccu),
      like_ratio: pickMax((g) => g.like_ratio),
      overall_percentile: pickMax((g) => g.overall_percentile),
      est_usd_day_mid: pickMax((g) => g.est_usd_day_mid),
    },
    warnings,
  };
}

export function formatResolvedGame(r: ResolvedGame): string {
  const lines = [
    `Universe ID: ${r.universe_id}${r.name ? ` (${r.name})` : ""}`,
    `Resolved via: ${r.source}${r.place_id ? ` (Place ID ${r.place_id})` : ""}`,
    `RobuxRank: ${r.url}`,
  ];
  if (r.roblox_url) lines.push(`Roblox: ${r.roblox_url}`);
  return lines.join("\n");
}

function fmtBenchmarkMetricVal(v: number | null | undefined, unit?: string): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  if (unit === "percent") return `${v.toFixed(1)}%`;
  if (unit === "ratio") return fmtRatioPct(v);
  if (unit === "usd") return fmtUsd(v);
  return fmtCompact(v);
}

export function formatAudit(audit: GameAuditResult, baseUrl = DEFAULT_BASE_URL): string {
  const id = audit.resolved.universe_id;
  const parts: string[] = [];

  parts.push(
    [
      `RobuxRank Audit: ${audit.name} (Universe ${id})`,
      `Genre: ${audit.genre ?? "—"}${audit.genre_l2 ? ` / ${audit.genre_l2}` : ""} · Rank: ${audit.rank ? `#${audit.rank}` : "—"} · CCU: ${fmtInt(audit.ccu)} (24h ${fmtPct(audit.change_24h_percent)})`,
      `Genre standing: ${audit.overall_percentile !== null ? `P${audit.overall_percentile.toFixed(1)}` : "—"} across ${fmtInt(audit.peers)} peers${audit.platform_status ? ` · Roblox: ${audit.platform_status}` : ""}`,
    ].join("\n"),
  );

  if (audit.benchmark?.metrics.length) {
    const rows = audit.benchmark.metrics.map((m) => [
      m.label + (m.estimate ? " (est.)" : ""),
      fmtBenchmarkMetricVal(m.value, m.unit),
      fmtBenchmarkMetricVal(m.genre_median, m.unit),
      fmtBenchmarkMetricVal(m.genre_p90, m.unit),
      m.percentile !== null ? `P${Math.round(m.percentile)}` : "—",
    ]);
    parts.push("Genre Benchmark:\n" + renderTable(["Metric", "Game", "Genre Med", "Genre P90", "Pctile"], rows, [false, true, true, true, true]));
  }

  if (audit.passes) {
    const peerMed = audit.passes.summary.peer_passes?.median;
    const summaryLine = `Game Passes: ${audit.passes.summary.my_count} passes · Median ${fmtRobux(audit.passes.summary.my_median)} vs genre median ${fmtRobux(peerMed)} (${fmtInt(audit.passes.peer_games)} peer games)`;
    const flagRows = [...audit.pass_flags.overpriced, ...audit.pass_flags.underpriced].slice(0, 6).map((f) => [
      truncate(f.name, 26),
      fmtRobux(f.price),
      fmtRobux(f.peer_median),
      f.vs_median !== null ? `${f.vs_median.toFixed(2)}x` : "—",
      f.verdict === "overpriced_or_anchor" ? "High / Anchor" : "Low / Underpriced",
    ]);
    parts.push(
      flagRows.length
        ? summaryLine + "\n" + renderTable(["Flagged Pass", "Price", "Peer Med", "vs Med", "Signal"], flagRows, [false, true, true, true, false])
        : summaryLine + " (all passes near genre median)",
    );
  }

  if (audit.badges) {
    const cliffId = audit.badges.all_time?.cliff_id;
    const cliffName = cliffId ? audit.badges.badges.find((b) => b.id === cliffId)?.name ?? String(cliffId) : "none";
    const cliffLoss = audit.badges.all_time?.cliff_loss;
    parts.push(
      `Badge Funnel: ${audit.badges.badges.length} enabled badges · Steepest drop: ${cliffName}${cliffLoss !== null && cliffLoss !== undefined ? ` (-${(cliffLoss * 100).toFixed(1)}%)` : ""}`,
    );
  }

  if (audit.revenue) {
    const g = audit.revenue.game;
    parts.push(
      `Estimated Revenue [ESTIMATE]: ${fmtUsd(g.usd_day.low)}–${fmtUsd(g.usd_day.high)}/day (mid ${fmtUsd(g.usd_day.mid)}) · ${fmtUsd(g.usd_month.mid)}/mo mid · Genre rank ${audit.revenue.genre_rank ? `#${audit.revenue.genre_rank}/${audit.revenue.genre_games}` : "—"}`,
    );
  }

  if (audit.opportunities.length > 0) {
    parts.push("Key Findings & Next Actions:\n" + audit.opportunities.map((o) => `  • ${o}`).join("\n"));
  }

  parts.push(`Links: ${baseUrl}/game/${id} | ${baseUrl}/game/${id}/benchmark | ${baseUrl}/game/${id}/passes | ${baseUrl}/game/${id}/badges`);
  return parts.join("\n\n");
}

export function formatAuditMarkdown(audit: GameAuditResult, baseUrl = DEFAULT_BASE_URL): string {
  const id = audit.resolved.universe_id;
  const lines: string[] = [
    `# RobuxRank Audit: ${audit.name}`,
    ``,
    `> **Universe ID:** \`${id}\` · **Genre:** ${audit.genre ?? "—"}${audit.genre_l2 ? ` / ${audit.genre_l2}` : ""} · **Rank:** ${audit.rank ? `#${audit.rank}` : "—"} · **CCU:** ${fmtInt(audit.ccu)} (${fmtPct(audit.change_24h_percent)} 24h) · **Genre Percentile:** ${audit.overall_percentile !== null ? `P${audit.overall_percentile.toFixed(1)}` : "—"}`,
    ``,
  ];

  if (audit.benchmark?.metrics.length) {
    lines.push("## Genre Benchmark", "", "| Metric | Game | Genre Median | Genre P90 | Percentile |", "| --- | ---: | ---: | ---: | ---: |");
    for (const m of audit.benchmark.metrics) {
      lines.push(
        `| ${m.label}${m.estimate ? " *(est.)*" : ""} | ${fmtBenchmarkMetricVal(m.value, m.unit)} | ${fmtBenchmarkMetricVal(m.genre_median, m.unit)} | ${fmtBenchmarkMetricVal(m.genre_p90, m.unit)} | ${m.percentile !== null ? `P${Math.round(m.percentile)}` : "—"} |`,
      );
    }
    lines.push("");
  }

  if (audit.passes) {
    const peerMed = audit.passes.summary.peer_passes?.median;
    lines.push(
      "## Game Pass Pricing",
      "",
      `- **Passes:** ${audit.passes.summary.my_count} · **Median:** ${fmtRobux(audit.passes.summary.my_median)} vs genre median ${fmtRobux(peerMed)} (${fmtInt(audit.passes.peer_games)} peer games)`,
      "",
    );
    const flags = [...audit.pass_flags.overpriced, ...audit.pass_flags.underpriced].slice(0, 8);
    if (flags.length) {
      lines.push("| Pass | Kind | Price | Peer Med | vs Med | Signal |", "| --- | --- | ---: | ---: | ---: | --- |");
      for (const f of flags) {
        lines.push(
          `| ${f.name} | ${f.kind} | ${fmtRobux(f.price)} | ${fmtRobux(f.peer_median)} | ${f.vs_median !== null ? `${f.vs_median.toFixed(2)}x` : "—"} | ${f.verdict === "overpriced_or_anchor" ? "High / Anchor" : "Low / Underpriced"} |`,
        );
      }
      lines.push("");
    }
  }

  if (audit.revenue) {
    const g = audit.revenue.game;
    lines.push(
      "## Estimated Revenue *(Modelled Estimate)*",
      "",
      `- **Daily USD:** ${fmtUsd(g.usd_day.low)} low · **${fmtUsd(g.usd_day.mid)} mid** · ${fmtUsd(g.usd_day.high)} high`,
      `- **Monthly USD:** ${fmtUsd(g.usd_month.low)} low · **${fmtUsd(g.usd_month.mid)} mid** · ${fmtUsd(g.usd_month.high)} high`,
      `- *Note: Modelled from public Roblox data, never reported payouts.*`,
      "",
    );
  }

  if (audit.opportunities.length > 0) {
    lines.push("## Key Findings & Next Actions", "");
    for (const o of audit.opportunities) lines.push(`- ${o}`);
    lines.push("");
  }

  lines.push(
    `---\n[Game Page](${baseUrl}/game/${id}) · [Benchmark](${baseUrl}/game/${id}/benchmark) · [Passes](${baseUrl}/game/${id}/passes) · [Badges](${baseUrl}/game/${id}/badges)`,
  );
  return lines.join("\n");
}

export function formatCompare(res: GameCompareResult, baseUrl = DEFAULT_BASE_URL): string {
  const headers = ["Game", "Genre", "CCU", "24h", "Visits/d", "Likes", "Pctile", "Pass Med", "Est $/day"];
  const rows = res.games.map((g) => [
    truncate(g.name, 22),
    truncate(g.genre ?? "—", 12),
    fmtInt(g.ccu),
    fmtPct(g.change_24h_percent),
    fmtCompact(g.visits_per_day),
    fmtRatioPct(g.like_ratio),
    g.overall_percentile !== null ? `P${Math.round(g.overall_percentile)}` : "—",
    fmtRobux(g.pass_median),
    fmtUsd(g.est_usd_day_mid),
  ]);

  const leaderLines: string[] = [];
  if (res.leaders.ccu) leaderLines.push(`CCU leader: ${res.leaders.ccu}`);
  if (res.leaders.like_ratio) leaderLines.push(`Like ratio leader: ${res.leaders.like_ratio}`);
  if (res.leaders.overall_percentile) leaderLines.push(`Genre percentile leader: ${res.leaders.overall_percentile}`);
  if (res.leaders.est_usd_day_mid) leaderLines.push(`Est. daily revenue leader: ${res.leaders.est_usd_day_mid} [estimate]`);

  const parts = [
    `Head-to-Head Comparison (${res.games.length} games)`,
    renderTable(headers, rows, [false, false, true, true, true, true, true, true, true]),
  ];
  if (leaderLines.length) parts.push("Category Leaders:\n" + leaderLines.map((l) => `  • ${l}`).join("\n"));
  parts.push(
    "Links: " + res.games.map((g) => `${truncate(g.name, 16)}: ${baseUrl}/game/${g.resolved.universe_id}`).join(" · "),
  );
  return parts.join("\n\n");
}

export function formatCompareMarkdown(res: GameCompareResult, baseUrl = DEFAULT_BASE_URL): string {
  const lines = [
    `# RobuxRank Competitor Comparison (${res.games.length} games)`,
    "",
    "| Game | Genre | CCU | 24h | Visits/day | Likes | Genre Pctile | Pass Med | Est. $/day *(est.)* |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const g of res.games) {
    lines.push(
      `| [${g.name}](${baseUrl}/game/${g.resolved.universe_id}) | ${g.genre ?? "—"} | ${fmtInt(g.ccu)} | ${fmtPct(g.change_24h_percent)} | ${fmtCompact(g.visits_per_day)} | ${fmtRatioPct(g.like_ratio)} | ${g.overall_percentile !== null ? `P${Math.round(g.overall_percentile)}` : "—"} | ${fmtRobux(g.pass_median)} | ${fmtUsd(g.est_usd_day_mid)} |`,
    );
  }
  lines.push("", "*Earnings figures are modelled estimates from public Roblox data, not reported payouts.*");
  return lines.join("\n");
}
