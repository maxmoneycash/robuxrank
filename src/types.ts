/** Shared delta object returned on leaderboard, game scorecard, and benchmark endpoints. */
export interface CcuChange {
  abs: number | null;
  pct: number | null;
  percent: number | null;
  ccu_then: number | null;
  then_ts: number | null;
  provisional?: boolean;
}

export interface RangeEstimate {
  low: number;
  mid: number;
  high: number;
  estimate?: boolean;
}

export type LeaderboardSort = "ccu" | "peak_24h" | "earnings" | "trend";
export type SortOrder = "asc" | "desc";

export interface LeaderboardOptions {
  sort?: LeaderboardSort;
  order?: SortOrder;
  limit?: number;
  offset?: number;
  genre?: string;
}

export interface LeaderboardRow {
  universe_id: number;
  root_place_id?: number;
  name: string;
  creator_id?: number;
  creator_name?: string;
  creator_display?: string;
  creator_type?: string;
  genre?: string;
  genre_l2?: string | null;
  icon_url?: string | null;
  thumbnail_url?: string | null;
  tier?: string;
  pool?: string;
  rank: number;
  ccu: number;
  peak_24h?: number | null;
  peak_7d?: number | null;
  peak_all?: number | null;
  low_24h?: number | null;
  avg_ccu_24h?: number | null;
  avg_ccu_7d?: number | null;
  coverage_hours?: number;
  provisional?: boolean;
  trend?: number | null;
  change_1h?: CcuChange | null;
  change_6h?: CcuChange | null;
  change_24h?: CcuChange | null;
  visits?: number | null;
  visits_per_day?: number | null;
  favorites?: number | null;
  like_ratio?: number | null;
  est_usd_day_mid?: number | null;
  [key: string]: unknown;
}

export interface LeaderboardResponse {
  sort: string;
  order: string;
  genre: string | null;
  total: number;
  offset: number;
  limit: number;
  rows: LeaderboardRow[];
  coverage_hours?: number;
  provisional?: boolean;
  cache_age_s?: number;
}

export interface SearchResult {
  universe_id: number;
  root_place_id?: number;
  name: string;
  creator_name?: string;
  creator_display?: string;
  creator_id?: number;
  creator_type?: string;
  genre?: string;
  icon_url?: string | null;
  thumbnail_url?: string | null;
  ccu: number;
  active?: number;
  match?: string;
  score?: number;
  styles?: string[];
}

export interface SearchResponse {
  query: string;
  mode: string;
  live_fetched: boolean;
  results: SearchResult[];
  cache_age_s?: number;
}

export interface GameScorecard {
  universe_id: number;
  root_place_id?: number;
  name: string;
  creator_id?: number;
  creator_name?: string;
  creator_display?: string;
  creator_type?: string;
  genre?: string;
  genre_l2?: string | null;
  icon_url?: string | null;
  thumbnail_url?: string | null;
  rank?: number | null;
  ccu: number;
  peak_24h?: number | null;
  peak_24h_ts?: number | null;
  low_24h?: number | null;
  peak_7d?: number | null;
  peak_all?: number | null;
  avg_ccu_24h?: number | null;
  avg_ccu_7d?: number | null;
  coverage_hours?: number;
  provisional?: boolean;
  trend?: number | null;
  change_1h?: CcuChange | null;
  change_6h?: CcuChange | null;
  change_24h?: CcuChange | null;
  visits?: number | null;
  visits_per_day?: number | null;
  favorites?: number | null;
  favorites_per_day?: number | null;
  like_ratio?: number | null;
  session_minutes?: number | null;
  genre_percentile?: number | null;
  age_days?: number | null;
  created?: string | null;
  updated?: string | null;
  est_usd_day?: RangeEstimate | number | null;
  est_usd_month?: RangeEstimate | number | null;
  est_robux_day?: RangeEstimate | number | null;
  est_usd_day_mid?: number | null;
  up_votes?: number | null;
  down_votes?: number | null;
  [key: string]: unknown;
}

export type SeriesRange = "24h" | "7d" | "all";
export type SeriesResolution = "raw" | "5m" | "1h";

export interface SeriesPoint {
  ts: number;
  ccu: number | null;
  rank?: number | null;
  samples?: number;
  gap?: boolean;
}

export interface GameSeriesResponse {
  universe_id: number;
  range: string;
  resolution: string;
  resolution_s?: number;
  coverage_hours?: number;
  provisional?: boolean;
  points: SeriesPoint[];
  cache_age_s?: number;
}

export interface BenchmarkMetric {
  key: string;
  label: string;
  unit?: string;
  estimate?: boolean;
  value: number | null;
  genre_median: number | null;
  genre_p90: number | null;
  percentile: number | null;
  rank?: number | null;
  of?: number | null;
}

export interface BenchmarkUpdate {
  event_ts: number;
  updated: string;
  ccu_before_6h?: number | null;
  ccu_after_6h?: number | null;
  delta_percent_6h?: number | null;
  ccu_delta_percent_6h?: number | null;
  ccu_before_24h?: number | null;
  ccu_after_24h?: number | null;
  delta_percent_24h?: number | null;
  ccu_delta_percent_24h?: number | null;
  [key: string]: unknown;
}

export interface GameBenchmarkResponse {
  universe_id: number;
  name: string;
  genre?: string;
  genre_l2?: string | null;
  icon_url?: string | null;
  creator_display?: string;
  rank?: number | null;
  ccu: number;
  change_24h?: CcuChange | null;
  as_of_ts: number;
  peers: number;
  overall_percentile: number | null;
  metrics: BenchmarkMetric[];
  updates: BenchmarkUpdate[];
  notes?: string[] | string;
}

export interface BadgeEntry {
  id: number;
  name: string;
  enabled: boolean;
  created?: string;
  awarded: number;
  awarded_24h: number;
  win_rate_percent?: number | null;
  icon_url?: string | null;
}

export interface BadgeFunnelStep {
  id: number;
  share_of_top: number;
  step_loss: number | null;
}

export interface BadgeFunnelWindow {
  order: number[];
  steps: Record<string, BadgeFunnelStep>;
  top: number;
  cliff_id: number | null;
  cliff_loss: number | null;
}

export interface BadgeFunnelResponse {
  universe_id: number;
  name: string;
  icon_url?: string | null;
  genre?: string;
  creator_display?: string;
  as_of_ts: number;
  badges: BadgeEntry[];
  disabled: BadgeEntry[];
  all_time: BadgeFunnelWindow;
  last_24h: BadgeFunnelWindow;
  total_awarded?: number;
  awarded_24h?: number;
  truncated?: boolean;
  source?: string;
  note?: string;
}

export interface PassPeerStats {
  n: number;
  p25: number;
  median: number;
  p75: number;
}

export interface PassBenchmarkItem {
  pass_id: number;
  name: string;
  price: number;
  kind: string;
  compared_to: string;
  peer: PassPeerStats | null;
  percentile: number | null;
  vs_median: number | null;
}

export interface PassKindSummary extends PassPeerStats {
  kind: string;
}

export interface PassBenchmarkResponse {
  universe_id: number;
  name: string;
  icon_url?: string | null;
  genre?: string;
  creator_display?: string;
  peer_games: number;
  fetched_ts?: number;
  as_of_ts: number;
  passes: PassBenchmarkItem[];
  kinds: PassKindSummary[];
  summary: {
    my_count: number;
    my_median: number | null;
    peer_passes: PassPeerStats | null;
  };
  note?: string;
}

export interface GameUpdateEvent {
  universe_id: number;
  name: string;
  genre?: string;
  creator_display?: string;
  updated: string;
  event_ts: number;
  detected_ts?: number;
  ccu_now?: number | null;
  ccu_before_3h?: number | null;
  ccu_after_3h?: number | null;
  hours_before?: number;
  hours_after?: number;
  delta_abs?: number | null;
  delta_pct?: number | null;
  delta_percent?: number | null;
  provisional?: boolean;
  after_window_complete?: boolean;
}

export interface GameUpdatesResponse {
  universe_id: number;
  updates: GameUpdateEvent[];
  coverage_hours?: number;
  provisional?: boolean;
  formula?: string;
  cache_age_s?: number;
}

export interface GameEmbedResponse {
  universe_id: number;
  name: string;
  creator?: string;
  genre?: string;
  icon_url?: string | null;
  rank?: number | null;
  ccu: number;
  peak_24h?: number | null;
  change_24h_percent?: number | null;
  visits_per_day?: number | null;
  like_ratio?: number | null;
  est_usd_day?: RangeEstimate | null;
  spark_7d?: [number, number][];
  as_of_ts: number;
  url: string;
  note?: string;
}

export interface RevenueGameDetail {
  universe_id: number;
  name: string;
  genre?: string;
  creator_id?: number;
  creator_type?: string;
  creator_name?: string;
  icon_url?: string | null;
  ccu: number;
  avg_ccu_24h?: number | null;
  visits_day?: number | null;
  robux_day: RangeEstimate;
  usd_day: RangeEstimate;
  usd_month: RangeEstimate;
  usd_year: RangeEstimate;
  sources?: Record<string, { share: number; robux_day: number; usd_day: number }>;
  [key: string]: unknown;
}

export interface GameRevenueResponse {
  label: string;
  as_of_ts: number;
  game: RevenueGameDetail;
  genre_median_usd_day?: number | null;
  genre_rank?: number | null;
  genre_games?: number | null;
  genre_share?: number | null;
  neighbours?: unknown[];
  assumptions?: Record<string, unknown>;
}

export type MoversWindow = "1h" | "6h" | "24h";

export interface MoverEntry {
  universe_id: number;
  root_place_id?: number;
  name: string;
  genre?: string;
  creator_display?: string;
  icon_url?: string | null;
  ccu: number;
  ccu_then: number;
  delta_abs: number;
  delta_pct: number | null;
  delta_percent: number | null;
}

export interface MarketMoversResponse {
  window: string;
  as_of_ts: number;
  coverage_hours?: number;
  provisional?: boolean;
  compared: number;
  min_base_ccu_for_pct?: number;
  gainers_abs: MoverEntry[];
  losers_abs: MoverEntry[];
  gainers_pct: MoverEntry[];
  losers_pct: MoverEntry[];
}

export interface NameTrendExample {
  universe_id: number;
  name: string;
  ccu: number;
  icon_url?: string | null;
}

export interface NameTrendTerm {
  term: string;
  new_games: number;
  base_games: number;
  share_new: number;
  share_base: number;
  lift: number;
  players_now: number;
  examples: NameTrendExample[];
}

export interface NameTrendsResponse {
  as_of_ts: number;
  window_days: number;
  baseline_days: number;
  new_games: number;
  baseline_games: number;
  words: NameTrendTerm[];
  templates: NameTrendTerm[];
  tags: NameTrendTerm[];
  genres?: unknown[];
  note?: string;
}

export type NewHighsWindow = "24h" | "7d";

export interface NewHighRecord {
  universe_id: number;
  name: string;
  icon_url?: string | null;
  genre?: string;
  creator_display?: string;
  peak: number;
  peak_ts: number;
  ccu: number;
  now_share_of_peak?: number | null;
  age_days?: number | null;
  new_game?: boolean;
}

export interface NewHighsResponse {
  as_of_ts: number;
  window: string;
  tracking_since_ts?: number;
  count: number;
  records: NewHighRecord[];
  note?: string;
}

export type MediaChangeKind = "all" | "icon" | "thumbnail";

export interface MediaChangeEntry {
  universe_id: number;
  name: string;
  icon_url?: string | null;
  genre?: string;
  ccu: number;
  ts: number;
  kind: "icon" | "thumbnail" | string;
  old_url?: string | null;
  new_url?: string | null;
  ccu_before_6h?: number | null;
  ccu_after_6h?: number | null;
  delta_percent_6h?: number | null;
  indexed_delta_percent_6h?: number | null;
  provisional_6h?: boolean;
  delta_percent_24h?: number | null;
  provisional_24h?: boolean;
}

export interface MediaChangesResponse {
  as_of_ts: number;
  since_ts?: number;
  changes: MediaChangeEntry[];
  last_7d?: { icon: number; thumbnail: number };
  note?: string;
}

export interface MediaGalleryGame {
  universe_id: number;
  name: string;
  ccu: number;
  genre?: string;
  icon_url?: string | null;
  thumbnail_url?: string | null;
}

export interface MediaGalleryResponse {
  genre: string;
  games: MediaGalleryGame[];
  genres: string[];
  note?: string;
}

export type ChartDevice = "computer" | "high_end_phone" | "low_end_phone" | "console" | "vr";

export interface ChartGameEntry {
  universe_id: number;
  name: string;
  position: number;
  sponsored: boolean;
  players: number;
  like_ratio?: number | null;
  genre?: string;
  icon_url?: string | null;
  tracked?: boolean;
  world_position?: number | null;
  local_pick?: boolean;
}

export interface ExploreChart {
  id: string;
  name: string;
  about?: string;
  games: ChartGameEntry[];
}

export interface ChartsResponse {
  charts: ExploreChart[];
  applied?: { device: string; age: string; country: string };
  country: string;
  device: string;
  country_name: string;
  device_name: string;
  as_of_ts: number;
  countries: Record<string, string>;
  devices?: Record<string, string>;
  note?: string;
}

export interface DevToolsSummaryResponse {
  as_of_ts: number;
  tools: Record<string, { value: string | number; label: string; tone?: string; since_ts?: number }>;
  example?: Record<string, unknown>;
}

export interface PlatformStatusResponse {
  as_of_ts: number;
  verdict: string;
  official: {
    overall: string;
    code?: number;
    updated?: string;
    groups?: { name: string; status: string; code?: number; components?: unknown[] }[];
    incidents?: unknown[];
    maintenance?: unknown[];
    source?: string;
  };
  players: {
    state: string;
    ts?: number;
    top50_ccu: number;
    vs_1h_percent?: number | null;
    vs_24h_percent?: number | null;
    vs_7d_percent?: number | null;
    line_24h?: { ts: number; top50_ccu: number }[];
    note?: string;
  };
  events?: { ts: number; kind: string; title: string; url?: string | null }[];
  note?: string;
}

export interface GenreRow {
  genre: string;
  games: number;
  ccu: number;
  share: number;
  median_ccu: number;
  est_usd_day_mid: number;
}

export interface MarketTotal {
  core_ccu: number;
  core_games: number;
  tail_ccu: number;
  tail_games: number;
  all_ccu: number;
  as_of_ts: number;
  core_label?: string;
  tail_label?: string;
}

export interface GenresResponse {
  genres: GenreRow[];
  market_total: MarketTotal;
  share_base?: string;
  coverage_hours?: number;
  provisional?: boolean;
  cache_age_s?: number;
}

export interface StudioRow {
  creator_type: string;
  creator_id: number;
  creator_name: string;
  creator_display: string;
  ccu: number;
  games: number;
  share: number;
  top_game: string;
  top_game_id: number;
  top_game_icon_url?: string | null;
  est_usd_day?: RangeEstimate | null;
  est_robux_day_mid?: number | null;
}

export interface StudiosResponse {
  studios: StudioRow[];
  market_total: MarketTotal;
  share_base?: string;
  coverage_hours?: number;
  provisional?: boolean;
  cache_age_s?: number;
}


export interface ResolvedGame {
  universe_id: number;
  place_id?: number | null;
  name?: string | null;
  source: "universe_id" | "robuxrank_url" | "roblox_url" | "place_id" | "search";
  url: string;
  roblox_url?: string | null;
}

export interface AuditPassFlag {
  pass_id: number;
  name: string;
  kind: string;
  price: number;
  peer_median: number | null;
  vs_median: number | null;
  percentile: number | null;
  verdict: "overpriced_or_anchor" | "underpriced";
}

export interface GameAuditResult {
  resolved: ResolvedGame;
  name: string;
  genre: string | null;
  genre_l2: string | null;
  rank: number | null;
  ccu: number | null;
  change_24h_percent: number | null;
  overall_percentile: number | null;
  peers: number | null;
  benchmark: GameBenchmarkResponse | null;
  passes: PassBenchmarkResponse | null;
  badges: BadgeFunnelResponse | null;
  revenue: GameRevenueResponse | null;
  platform_status: string | null;
  pass_flags: {
    overpriced: AuditPassFlag[];
    underpriced: AuditPassFlag[];
    missing_kinds: { kind: string; peer_median: number; peer_count: number }[];
  };
  opportunities: string[];
  warnings: string[];
}

export interface CompareGameRow {
  resolved: ResolvedGame;
  name: string;
  genre: string | null;
  rank: number | null;
  ccu: number | null;
  change_24h_percent: number | null;
  visits_per_day: number | null;
  like_ratio: number | null;
  overall_percentile: number | null;
  updates_30d: number | null;
  pass_count: number | null;
  pass_median: number | null;
  est_usd_day_mid: number | null;
  est_usd_day_low: number | null;
  est_usd_day_high: number | null;
  badge_cliff_name: string | null;
  badge_cliff_loss: number | null;
}

export interface GameCompareResult {
  games: CompareGameRow[];
  leaders: {
    ccu?: string;
    like_ratio?: string;
    overall_percentile?: string;
    est_usd_day_mid?: string;
  };
  warnings: string[];
}
