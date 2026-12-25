import type {
  BadgeFunnelResponse,
  ChartsResponse,
  DevToolsSummaryResponse,
  GameBenchmarkResponse,
  GameEmbedResponse,
  GameRevenueResponse,
  GameScorecard,
  GameSeriesResponse,
  GameUpdatesResponse,
  GenresResponse,
  LeaderboardResponse,
  MarketMoversResponse,
  MediaChangesResponse,
  MediaGalleryResponse,
  NameTrendsResponse,
  NewHighsResponse,
  PassBenchmarkResponse,
  PlatformStatusResponse,
  SearchResponse,
  StudiosResponse,
} from "./types.js";
import { DEFAULT_BASE_URL } from "./client.js";

export function fmtInt(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return Math.round(n).toLocaleString("en-US");
}

export function fmtCompact(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${Math.round(abs)}`;
}

export function fmtPct(n: number | null | undefined, signed = true): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  const prefix = signed && n > 0 ? "+" : "";
  return `${prefix}${n.toFixed(1)}%`;
}

export function fmtRatioPct(r: number | null | undefined): string {
  if (r === null || r === undefined || Number.isNaN(r)) return "—";
  return `${(r * 100).toFixed(1)}%`;
}

export function fmtUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return `$${fmtCompact(n)}`;
}

export function fmtRobux(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return `R$ ${fmtInt(n)}`;
}

export function fmtDate(ts: number | string | null | undefined): string {
  if (ts === null || ts === undefined) return "—";
  const d = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

export function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  return s.slice(0, Math.max(0, max - 1)) + "…";
}

export function renderTable(headers: string[], rows: string[][], alignRight: boolean[] = []): string {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => (r[i] ?? "").length)),
  );
  const fmtRow = (cols: string[]) =>
    cols
      .map((c, i) => {
        const w = widths[i] ?? c.length;
        return alignRight[i] ? c.padStart(w) : c.padEnd(w);
      })
      .join("  ");
  const sep = widths.map((w) => "-".repeat(w)).join("  ");
  return [fmtRow(headers), sep, ...rows.map(fmtRow)].join("\n");
}

export function formatLeaderboard(data: LeaderboardResponse, baseUrl = DEFAULT_BASE_URL): string {
  const title = `Top Roblox Games (sort=${data.sort}, ${data.genre ? `genre=${data.genre}` : "all genres"}, showing ${data.rows.length} of ${fmtInt(data.total)})`;
  const rows = data.rows.map((g) => [
    `#${g.rank}`,
    String(g.universe_id),
    truncate(g.name, 30),
    truncate(g.genre ?? "—", 14),
    fmtInt(g.ccu),
    fmtPct(g.change_24h?.percent),
    fmtInt(g.peak_24h),
  ]);
  return [
    title,
    renderTable(["Rank", "Universe ID", "Game", "Genre", "CCU", "24h", "Peak 24h"], rows, [true, true, false, false, true, true, true]),
    `Live board: ${baseUrl}`,
  ].join("\n\n");
}

export function formatSearch(data: SearchResponse, baseUrl = DEFAULT_BASE_URL): string {
  const title = `Search results for "${data.query}" (${data.results.length} found)`;
  if (data.results.length === 0) return `${title}\nNo matching games found.`;
  const rows = data.results.slice(0, 15).map((r) => [
    String(r.universe_id),
    truncate(r.name, 32),
    truncate(r.creator_display ?? r.creator_name ?? "—", 18),
    truncate(r.genre ?? "—", 14),
    fmtInt(r.ccu),
    `${baseUrl}/game/${r.universe_id}`,
  ]);
  return [
    title,
    renderTable(["Universe ID", "Game", "Creator", "Genre", "CCU", "Link"], rows, [true, false, false, false, true, false]),
  ].join("\n\n");
}

export function formatGameScorecard(g: GameScorecard, baseUrl = DEFAULT_BASE_URL): string {
  const estDay =
    typeof g.est_usd_day === "object" && g.est_usd_day !== null
      ? `${fmtUsd(g.est_usd_day.low)}–${fmtUsd(g.est_usd_day.high)} (mid ${fmtUsd(g.est_usd_day.mid)}) [estimate]`
      : g.est_usd_day_mid
        ? `${fmtUsd(g.est_usd_day_mid)} [estimate]`
        : "—";

  const lines = [
    `${g.name} (Universe ${g.universe_id})`,
    `Creator: ${g.creator_display ?? g.creator_name ?? "—"} · Genre: ${g.genre ?? "—"}${g.genre_l2 ? ` / ${g.genre_l2}` : ""}`,
    `Rank: ${g.rank ? `#${g.rank}` : "—"} · CCU: ${fmtInt(g.ccu)} (1h ${fmtPct(g.change_1h?.percent)}, 6h ${fmtPct(g.change_6h?.percent)}, 24h ${fmtPct(g.change_24h?.percent)})`,
    `Peaks: 24h ${fmtInt(g.peak_24h)} · 7d ${fmtInt(g.peak_7d)} · All-time tracked ${fmtInt(g.peak_all)}`,
    `Visits: ${fmtCompact(g.visits)} (${fmtCompact(g.visits_per_day)}/day) · Favorites: ${fmtCompact(g.favorites)} · Like ratio: ${fmtRatioPct(g.like_ratio)}`,
    `Est. daily earnings: ${estDay}`,
    `Last updated: ${fmtDate(g.updated)}`,
    `Links: ${baseUrl}/game/${g.universe_id} | Benchmark: ${baseUrl}/game/${g.universe_id}/benchmark | Passes: ${baseUrl}/game/${g.universe_id}/passes | Badges: ${baseUrl}/game/${g.universe_id}/badges`,
  ];
  return lines.join("\n");
}

export function formatSeries(data: GameSeriesResponse, baseUrl = DEFAULT_BASE_URL): string {
  const valid = data.points.filter((p) => !p.gap && p.ccu !== null);
  const ccus = valid.map((p) => p.ccu as number);
  const min = ccus.length ? Math.min(...ccus) : null;
  const max = ccus.length ? Math.max(...ccus) : null;
  const latest = valid.length ? valid[valid.length - 1] : null;
  const rows = valid.slice(-12).map((p) => [
    fmtDate(p.ts),
    fmtInt(p.ccu),
    p.rank ? `#${p.rank}` : "—",
  ]);
  return [
    `CCU Series for Universe ${data.universe_id} (range=${data.range}, resolution=${data.resolution}, ${valid.length} points)`,
    `Min: ${fmtInt(min)} · Max: ${fmtInt(max)} · Latest: ${fmtInt(latest?.ccu)} at ${fmtDate(latest?.ts)}`,
    rows.length ? renderTable(["Time", "CCU", "Rank"], rows, [false, true, true]) : "No data points in range.",
    `Link: ${baseUrl}/game/${data.universe_id}`,
  ].join("\n\n");
}

export function formatBenchmark(data: GameBenchmarkResponse, baseUrl = DEFAULT_BASE_URL): string {
  const header = [
    `Benchmark: ${data.name} (Universe ${data.universe_id})`,
    `Genre: ${data.genre ?? "—"}${data.genre_l2 ? ` / ${data.genre_l2}` : ""} · Peers: ${fmtInt(data.peers)} · Overall percentile: ${data.overall_percentile !== null ? `P${data.overall_percentile.toFixed(1)}` : "—"}`,
    `Rank: ${data.rank ? `#${data.rank}` : "—"} · CCU: ${fmtInt(data.ccu)} (24h ${fmtPct(data.change_24h?.percent)})`,
  ].join("\n");

  const fmtMetricVal = (v: number | null | undefined, unit?: string) => {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    if (unit === "percent") return `${v.toFixed(1)}%`;
    if (unit === "ratio") return fmtRatioPct(v);
    if (unit === "usd") return fmtUsd(v);
    return fmtCompact(v);
  };

  const metricRows = data.metrics.map((m) => [
    m.label + (m.estimate ? " (est.)" : ""),
    fmtMetricVal(m.value, m.unit),
    fmtMetricVal(m.genre_median, m.unit),
    fmtMetricVal(m.genre_p90, m.unit),
    m.percentile !== null ? `P${Math.round(m.percentile)}` : "—",
    m.rank && m.of ? `#${m.rank}/${m.of}` : "—",
  ]);

  const parts = [
    header,
    renderTable(["Metric", "Value", "Genre Median", "Genre P90", "Pctile", "Genre Rank"], metricRows, [false, true, true, true, true, true]),
  ];

  if (data.updates.length > 0) {
    const updRows = data.updates.slice(0, 6).map((u) => [
      fmtDate(u.updated || u.event_ts),
      fmtInt(u.ccu_before_6h),
      fmtInt(u.ccu_after_6h),
      fmtPct(u.ccu_delta_percent_6h ?? u.delta_percent_6h ?? u.ccu_delta_percent_24h ?? u.delta_percent_24h),
    ]);
    parts.push("Recent updates (6h before vs after):\n" + renderTable(["Updated", "Before 6h", "After 6h", "Delta"], updRows, [false, true, true, true]));
  }

  parts.push(`Link: ${baseUrl}/game/${data.universe_id}/benchmark`);
  return parts.join("\n\n");
}

export function formatPassBenchmark(data: PassBenchmarkResponse, baseUrl = DEFAULT_BASE_URL): string {
  const peerMed = data.summary.peer_passes?.median;
  const header = [
    `Game Pass Pricing: ${data.name} (Universe ${data.universe_id})`,
    `Genre: ${data.genre ?? "—"} · Peer games: ${fmtInt(data.peer_games)} (${fmtInt(data.summary.peer_passes?.n)} peer passes)`,
    `Passes: ${data.summary.my_count} · Median price: ${fmtRobux(data.summary.my_median)} vs genre median ${fmtRobux(peerMed)}`,
  ].join("\n");

  const rows = data.passes.map((p) => [
    truncate(p.name, 28),
    truncate(p.kind, 18),
    fmtRobux(p.price),
    fmtRobux(p.peer?.median),
    p.vs_median !== null ? `${p.vs_median.toFixed(2)}x` : "—",
    p.percentile !== null ? `P${Math.round(p.percentile)}` : "—",
  ]);

  return [
    header,
    rows.length
      ? renderTable(["Pass", "Kind", "Price", "Peer Med", "vs Med", "Pctile"], rows, [false, false, true, true, true, true])
      : "No public for-sale game passes found.",
    `Link: ${baseUrl}/game/${data.universe_id}/passes`,
  ].join("\n\n");
}

export function formatBadgeFunnel(data: BadgeFunnelResponse, baseUrl = DEFAULT_BASE_URL): string {
  const byId = new Map(data.badges.map((b) => [b.id, b]));
  const cliffId = data.all_time?.cliff_id;
  const cliffName = cliffId ? byId.get(cliffId)?.name ?? String(cliffId) : "none";
  const cliffLoss = data.all_time?.cliff_loss !== null && data.all_time?.cliff_loss !== undefined
    ? `${(data.all_time.cliff_loss * 100).toFixed(1)}%`
    : "—";

  const header = [
    `Badge Funnel: ${data.name} (Universe ${data.universe_id})`,
    `Enabled badges: ${data.badges.length} · Disabled: ${data.disabled.length} · Steepest drop: ${cliffName} (-${cliffLoss})`,
  ].join("\n");

  const order = data.all_time?.order ?? data.badges.map((b) => b.id);
  const rows = order.slice(0, 20).map((id, idx) => {
    const b = byId.get(id);
    const step = data.all_time?.steps?.[String(id)];
    return [
      String(idx + 1),
      truncate(b?.name ?? String(id), 28) + (id === cliffId ? " [CLIFF]" : ""),
      fmtCompact(b?.awarded),
      fmtCompact(b?.awarded_24h),
      step ? fmtRatioPct(step.share_of_top) : "—",
      step?.step_loss !== null && step?.step_loss !== undefined ? `-${(step.step_loss * 100).toFixed(1)}%` : "—",
    ];
  });

  return [
    header,
    rows.length
      ? renderTable(["#", "Badge", "All-Time", "24h", "Share of Top", "Step Drop"], rows, [true, false, true, true, true, true])
      : "No enabled badges found.",
    `Link: ${baseUrl}/game/${data.universe_id}/badges`,
  ].join("\n\n");
}

export function formatUpdates(data: GameUpdatesResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = data.updates.map((u) => [
    fmtDate(u.updated || u.event_ts),
    fmtInt(u.ccu_before_3h),
    fmtInt(u.ccu_after_3h),
    fmtPct(u.delta_percent),
    u.provisional ? "provisional" : "final",
  ]);
  return [
    `Detected Updates for Universe ${data.universe_id} (${data.updates.length} shown)`,
    rows.length
      ? renderTable(["Updated", "Before 3h", "After 3h", "Delta", "Status"], rows, [false, true, true, true, false])
      : "No detected updates yet.",
    `Link: ${baseUrl}/game/${data.universe_id}/benchmark`,
  ].join("\n\n");
}

export function formatRevenue(data: GameRevenueResponse, baseUrl = DEFAULT_BASE_URL): string {
  const g = data.game;
  const lines = [
    `Estimated Revenue: ${g.name} (Universe ${g.universe_id}) [ESTIMATE]`,
    `Genre: ${g.genre ?? "—"} · Genre rank: ${data.genre_rank ? `#${data.genre_rank}/${data.genre_games}` : "—"} · Genre median: ${fmtUsd(data.genre_median_usd_day)}/day`,
    `Daily USD:   ${fmtUsd(g.usd_day.low)} low · ${fmtUsd(g.usd_day.mid)} mid · ${fmtUsd(g.usd_day.high)} high`,
    `Monthly USD: ${fmtUsd(g.usd_month.low)} low · ${fmtUsd(g.usd_month.mid)} mid · ${fmtUsd(g.usd_month.high)} high`,
    `Yearly USD:  ${fmtUsd(g.usd_year.low)} low · ${fmtUsd(g.usd_year.mid)} mid · ${fmtUsd(g.usd_year.high)} high`,
    `Daily Robux: ${fmtCompact(g.robux_day.low)} low · ${fmtCompact(g.robux_day.mid)} mid · ${fmtCompact(g.robux_day.high)} high`,
    `Note: ${data.label}`,
    `Link: ${baseUrl}/game/${g.universe_id}`,
  ];
  return lines.join("\n");
}

export function formatEmbed(data: GameEmbedResponse, baseUrl = DEFAULT_BASE_URL): string {
  const est = data.est_usd_day ? `${fmtUsd(data.est_usd_day.mid)}/day [estimate]` : "—";
  return [
    `Embed Widget Payload: ${data.name} (Universe ${data.universe_id})`,
    `Rank: ${data.rank ? `#${data.rank}` : "—"} · CCU: ${fmtInt(data.ccu)} (24h ${fmtPct(data.change_24h_percent)}) · Peak 24h: ${fmtInt(data.peak_24h)}`,
    `Visits/day: ${fmtCompact(data.visits_per_day)} · Like ratio: ${fmtRatioPct(data.like_ratio)} · Est. earnings: ${est}`,
    `HTML snippet:`,
    `<div data-robuxrank-game="${data.universe_id}"></div>`,
    `<script async src="${baseUrl}/embed.js"></script>`,
    `Link: ${data.url || `${baseUrl}/game/${data.universe_id}`}`,
  ].join("\n");
}

export function formatMovers(data: MarketMoversResponse, baseUrl = DEFAULT_BASE_URL): string {
  const gainerRows = data.gainers_abs.slice(0, 8).map((m) => [
    String(m.universe_id),
    truncate(m.name, 28),
    truncate(m.genre ?? "—", 12),
    fmtInt(m.ccu),
    `+${fmtInt(m.delta_abs)}`,
    fmtPct(m.delta_percent),
  ]);
  const loserRows = data.losers_abs.slice(0, 8).map((m) => [
    String(m.universe_id),
    truncate(m.name, 28),
    truncate(m.genre ?? "—", 12),
    fmtInt(m.ccu),
    fmtInt(m.delta_abs),
    fmtPct(m.delta_percent),
  ]);
  return [
    `Market Movers (${data.window}, compared ${fmtInt(data.compared)} games)`,
    "Top Gainers:\n" + renderTable(["Universe ID", "Game", "Genre", "CCU", "Delta", "%"], gainerRows, [true, false, false, true, true, true]),
    "Top Losers:\n" + renderTable(["Universe ID", "Game", "Genre", "CCU", "Delta", "%"], loserRows, [true, false, false, true, true, true]),
    `Link: ${baseUrl}`,
  ].join("\n\n");
}

export function formatNameTrends(data: NameTrendsResponse, baseUrl = DEFAULT_BASE_URL): string {
  const wordRows = data.words.slice(0, 12).map((w) => [
    w.term,
    `${w.lift.toFixed(1)}x`,
    String(w.new_games),
    String(w.base_games),
    fmtInt(w.players_now),
    truncate(w.examples[0]?.name ?? "—", 24),
  ]);
  const tagRows = data.tags.slice(0, 8).map((t) => [
    `[${t.term}]`,
    `${t.lift.toFixed(1)}x`,
    String(t.new_games),
    fmtInt(t.players_now),
  ]);
  return [
    `Breakout Title Trends (last ${data.window_days}d vs prior ${data.baseline_days}d; ${fmtInt(data.new_games)} new games vs ${fmtInt(data.baseline_games)} baseline)`,
    "Surging Words:\n" + renderTable(["Word", "Lift", "New", "Base", "CCU Now", "Top Example"], wordRows, [false, true, true, true, true, false]),
    tagRows.length
      ? "Surging [TAGS]:\n" + renderTable(["Tag", "Lift", "New", "CCU Now"], tagRows, [false, true, true, true])
      : "",
    `Link: ${baseUrl}/name-trends`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function formatNewHighs(data: NewHighsResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = data.records.slice(0, 15).map((r) => [
    String(r.universe_id),
    truncate(r.name, 30),
    truncate(r.genre ?? "—", 13),
    fmtInt(r.peak),
    fmtInt(r.ccu),
    r.new_game ? "new" : `${Math.round(r.age_days ?? 0)}d`,
  ]);
  return [
    `New Player Records (${data.window}, ${fmtInt(data.count)} total records)`,
    renderTable(["Universe ID", "Game", "Genre", "Record CCU", "Now", "Age"], rows, [true, false, false, true, true, true]),
    `Link: ${baseUrl}/records`,
  ].join("\n\n");
}

export function formatMediaChanges(data: MediaChangesResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = data.changes.slice(0, 15).map((c) => [
    fmtDate(c.ts),
    c.kind,
    truncate(c.name, 28),
    fmtInt(c.ccu),
    fmtPct(c.delta_percent_6h),
    fmtPct(c.delta_percent_24h),
  ]);
  const summary = data.last_7d
    ? `7d swaps: ${fmtInt(data.last_7d.icon)} icons, ${fmtInt(data.last_7d.thumbnail)} thumbnails`
    : "";
  return [
    `Recent Icon & Thumbnail Changes${summary ? ` (${summary})` : ""}`,
    rows.length
      ? renderTable(["Time", "Kind", "Game", "CCU", "6h Δ", "24h Δ"], rows, [false, false, false, true, true, true])
      : "No media changes logged.",
    `Link: ${baseUrl}/icon-changes`,
  ].join("\n\n");
}

export function formatMediaGallery(data: MediaGalleryResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = data.games.slice(0, 15).map((g) => [
    String(g.universe_id),
    truncate(g.name, 28),
    truncate(g.genre ?? data.genre, 13),
    fmtInt(g.ccu),
    g.icon_url ? "yes" : "—",
    g.thumbnail_url ? "yes" : "—",
  ]);
  return [
    `Top Game Artwork Gallery (genre=${data.genre}, ${data.games.length} games)`,
    renderTable(["Universe ID", "Game", "Genre", "CCU", "Icon", "Thumb"], rows, [true, false, false, true, false, false]),
    `Link: ${baseUrl}/thumbnails`,
  ].join("\n\n");
}

export function formatCharts(data: ChartsResponse, baseUrl = DEFAULT_BASE_URL): string {
  const parts = [
    `Roblox Explore Charts — ${data.country_name} (${data.country}) · ${data.device_name} (${data.device})`,
  ];
  for (const chart of data.charts) {
    const rows = chart.games.slice(0, 10).map((g) => [
      `#${g.position}`,
      String(g.universe_id),
      truncate(g.name, 28) + (g.sponsored ? " [AD]" : ""),
      fmtInt(g.players),
      g.world_position ? `#${g.world_position}` : "—",
    ]);
    parts.push(
      `${chart.name}:\n` +
        renderTable(["Pos", "Universe ID", "Game", "Players", "World"], rows, [true, true, false, true, true]),
    );
  }
  parts.push(`Link: ${baseUrl}/charts`);
  return parts.join("\n\n");
}

export function formatDevToolsSummary(data: DevToolsSummaryResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = Object.entries(data.tools).map(([key, info]) => [
    key,
    String(info.value),
    info.label,
  ]);
  return [
    `RobuxRank Dev Tools Live Summary (as of ${fmtDate(data.as_of_ts)})`,
    renderTable(["Tool", "Live Stat", "Detail"], rows, [false, false, false]),
    `Hub: ${baseUrl}/tools`,
  ].join("\n\n");
}

export function formatPlatformStatus(data: PlatformStatusResponse, baseUrl = DEFAULT_BASE_URL): string {
  const lines = [
    `Roblox Platform Status: ${data.verdict.toUpperCase()} (Official: ${data.official.overall})`,
    `Top-50 Games CCU: ${fmtInt(data.players.top50_ccu)} (state: ${data.players.state}, vs 1h: ${fmtPct(data.players.vs_1h_percent)}, vs 24h: ${fmtPct(data.players.vs_24h_percent)})`,
  ];
  if (data.official.incidents && data.official.incidents.length > 0) {
    lines.push(`Active incidents: ${data.official.incidents.length}`);
  }
  if (data.events && data.events.length > 0) {
    lines.push(
      "Recent platform events:\n" +
        data.events
          .slice(0, 5)
          .map((e) => `  - [${fmtDate(e.ts)}] ${e.title}`)
          .join("\n"),
    );
  }
  lines.push(`Link: ${baseUrl}/status`);
  return lines.join("\n\n");
}

export function formatGenres(data: GenresResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = data.genres.map((g) => [
    g.genre,
    fmtInt(g.games),
    fmtInt(g.ccu),
    fmtRatioPct(g.share),
    fmtInt(g.median_ccu),
    fmtUsd(g.est_usd_day_mid),
  ]);
  return [
    `Roblox Genres (Total tracked CCU: ${fmtInt(data.market_total.all_ccu)} across ${fmtInt(data.market_total.core_games + data.market_total.tail_games)} games)`,
    renderTable(["Genre", "Games", "Total CCU", "Share", "Median CCU", "Est. USD/day*"], rows, [false, true, true, true, true, true]),
    `*Estimated daily earnings. Link: ${baseUrl}`,
  ].join("\n\n");
}

export function formatStudios(data: StudiosResponse, baseUrl = DEFAULT_BASE_URL): string {
  const rows = data.studios.map((s, idx) => [
    `#${idx + 1}`,
    truncate(s.creator_display || s.creator_name, 22),
    String(s.games),
    fmtInt(s.ccu),
    fmtRatioPct(s.share),
    truncate(s.top_game, 24),
  ]);
  return [
    `Top Roblox Studios (showing ${data.studios.length})`,
    renderTable(["Rank", "Studio", "Games", "Total CCU", "Share", "Top Game"], rows, [true, false, true, true, true, false]),
    `Link: ${baseUrl}`,
  ].join("\n\n");
}
