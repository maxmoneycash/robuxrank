import type {
  BadgeFunnelResponse,
  ChartDevice,
  ChartsResponse,
  DevToolsSummaryResponse,
  GameBenchmarkResponse,
  GameEmbedResponse,
  GameRevenueResponse,
  GameScorecard,
  GameSeriesResponse,
  GameUpdatesResponse,
  GenresResponse,
  LeaderboardOptions,
  LeaderboardResponse,
  MarketMoversResponse,
  MediaChangeKind,
  MediaChangesResponse,
  MediaGalleryResponse,
  MoversWindow,
  NameTrendsResponse,
  NewHighsResponse,
  NewHighsWindow,
  PassBenchmarkResponse,
  PlatformStatusResponse,
  SearchResponse,
  SeriesRange,
  SeriesResolution,
  StudiosResponse,
} from "./types.js";

export const DEFAULT_BASE_URL = "https://robuxrank.pages.dev";
export const DEFAULT_TIMEOUT_MS = 15_000;

export interface RobuxRankClientOptions {
  /** Base URL of the RobuxRank API (default: https://robuxrank.pages.dev). */
  baseUrl?: string;
  /** Request timeout in milliseconds (default: 15000). */
  timeoutMs?: number;
  /** Custom User-Agent header. */
  userAgent?: string;
  /** Optional custom fetch implementation (useful for tests). */
  fetch?: typeof globalThis.fetch;
}

export class RobuxRankApiError extends Error {
  readonly status: number;
  readonly url: string;
  readonly body?: string;

  constructor(message: string, status: number, url: string, body?: string) {
    super(message);
    this.name = "RobuxRankApiError";
    this.status = status;
    this.url = url;
    this.body = body;
  }
}

function assertUniverseId(id: number | string): string {
  const s = String(id).trim();
  if (!/^\d+$/.test(s)) {
    throw new RangeError(`Invalid universe_id "${id}": expected a positive integer.`);
  }
  return s;
}

export class RobuxRankClient {
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly userAgent: string;
  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: RobuxRankClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.userAgent = options.userAgent ?? "robuxrank-dev/0.1.0";
    this.fetchImpl = options.fetch ?? globalThis.fetch;
  }

  /** Build a direct web link on RobuxRank for a game or tool page. */
  webUrl(path: string): string {
    const clean = path.startsWith("/") ? path : `/${path}`;
    return `${this.baseUrl}${clean}`;
  }

  gameUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertUniverseId(universeId)}`);
  }

  benchmarkUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertUniverseId(universeId)}/benchmark`);
  }

  passesUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertUniverseId(universeId)}/passes`);
  }

  badgesUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertUniverseId(universeId)}/badges`);
  }

  embedSnippet(universeId: number | string): string {
    const id = assertUniverseId(universeId);
    return [
      `<div data-robuxrank-game="${id}"></div>`,
      `<script async src="${this.baseUrl}/embed.js"></script>`,
    ].join("\n");
  }

  private async getJson<T>(
    path: string,
    query?: Record<string, string | number | undefined | null>,
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== "") {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await this.fetchImpl(url.toString(), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": this.userAgent,
        },
        signal: controller.signal,
      });

      const text = await res.text();
      if (!res.ok) {
        let detail = res.statusText || `HTTP ${res.status}`;
        try {
          const parsed = JSON.parse(text) as { detail?: unknown; error?: unknown };
          if (typeof parsed.detail === "string") detail = parsed.detail;
          else if (typeof parsed.error === "string") detail = parsed.error;
        } catch {
          // keep statusText
        }
        throw new RobuxRankApiError(
          `RobuxRank API error (${res.status}): ${detail}`,
          res.status,
          url.toString(),
          text.slice(0, 500),
        );
      }

      return JSON.parse(text) as T;
    } catch (err) {
      if (err instanceof RobuxRankApiError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new RobuxRankApiError(
          `RobuxRank API request timed out after ${this.timeoutMs}ms`,
          408,
          url.toString(),
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  /** GET /api/v1/leaderboard */
  leaderboard(options: LeaderboardOptions = {}): Promise<LeaderboardResponse> {
    return this.getJson<LeaderboardResponse>("/api/v1/leaderboard", {
      sort: options.sort,
      order: options.order,
      limit: options.limit,
      offset: options.offset,
      genre: options.genre,
    });
  }

  /** GET /api/v1/search?q=... */
  search(query: string): Promise<SearchResponse> {
    const q = query.trim();
    if (!q) throw new RangeError("Search query must be non-empty.");
    return this.getJson<SearchResponse>("/api/v1/search", { q });
  }

  /** GET /api/v1/universes/{id} */
  game(universeId: number | string): Promise<GameScorecard> {
    return this.getJson<GameScorecard>(`/api/v1/universes/${assertUniverseId(universeId)}`);
  }

  /** GET /api/v1/universes/{id}/series */
  series(
    universeId: number | string,
    options: { range?: SeriesRange; resolution?: SeriesResolution } = {},
  ): Promise<GameSeriesResponse> {
    return this.getJson<GameSeriesResponse>(
      `/api/v1/universes/${assertUniverseId(universeId)}/series`,
      { range: options.range, resolution: options.resolution },
    );
  }

  /** GET /api/v1/universes/{id}/benchmark */
  benchmark(universeId: number | string): Promise<GameBenchmarkResponse> {
    return this.getJson<GameBenchmarkResponse>(
      `/api/v1/universes/${assertUniverseId(universeId)}/benchmark`,
    );
  }

  /** GET /api/v1/universes/{id}/badge-funnel */
  badgeFunnel(universeId: number | string): Promise<BadgeFunnelResponse> {
    return this.getJson<BadgeFunnelResponse>(
      `/api/v1/universes/${assertUniverseId(universeId)}/badge-funnel`,
    );
  }

  /** GET /api/v1/universes/{id}/pass-benchmark */
  passBenchmark(universeId: number | string): Promise<PassBenchmarkResponse> {
    return this.getJson<PassBenchmarkResponse>(
      `/api/v1/universes/${assertUniverseId(universeId)}/pass-benchmark`,
    );
  }

  /** GET /api/v1/universes/{id}/updates */
  updates(universeId: number | string, options: { limit?: number } = {}): Promise<GameUpdatesResponse> {
    return this.getJson<GameUpdatesResponse>(
      `/api/v1/universes/${assertUniverseId(universeId)}/updates`,
      { limit: options.limit },
    );
  }

  /** GET /api/v1/embed/game/{id} */
  embed(universeId: number | string): Promise<GameEmbedResponse> {
    return this.getJson<GameEmbedResponse>(`/api/v1/embed/game/${assertUniverseId(universeId)}`);
  }

  /** GET /api/v1/revenue/game/{id} */
  revenue(universeId: number | string): Promise<GameRevenueResponse> {
    return this.getJson<GameRevenueResponse>(`/api/v1/revenue/game/${assertUniverseId(universeId)}`);
  }

  /** GET /api/v1/market/movers */
  movers(options: { window?: MoversWindow; limit?: number } = {}): Promise<MarketMoversResponse> {
    return this.getJson<MarketMoversResponse>("/api/v1/market/movers", {
      window: options.window,
      limit: options.limit,
    });
  }

  /** GET /api/v1/market/name-trends */
  nameTrends(): Promise<NameTrendsResponse> {
    return this.getJson<NameTrendsResponse>("/api/v1/market/name-trends");
  }

  /** GET /api/v1/market/new-highs */
  newHighs(options: { window?: NewHighsWindow; limit?: number } = {}): Promise<NewHighsResponse> {
    return this.getJson<NewHighsResponse>("/api/v1/market/new-highs", {
      window: options.window,
      limit: options.limit,
    });
  }

  /** GET /api/v1/market/media-changes */
  mediaChanges(options: { kind?: MediaChangeKind; limit?: number } = {}): Promise<MediaChangesResponse> {
    return this.getJson<MediaChangesResponse>("/api/v1/market/media-changes", {
      kind: options.kind,
      limit: options.limit,
    });
  }

  /** GET /api/v1/market/media-gallery */
  mediaGallery(options: { genre?: string; limit?: number } = {}): Promise<MediaGalleryResponse> {
    return this.getJson<MediaGalleryResponse>("/api/v1/market/media-gallery", {
      genre: options.genre,
      limit: options.limit,
    });
  }

  /** GET /api/v1/charts */
  charts(options: { country?: string; device?: ChartDevice } = {}): Promise<ChartsResponse> {
    return this.getJson<ChartsResponse>("/api/v1/charts", {
      country: options.country,
      device: options.device,
    });
  }

  /** GET /api/v1/devtools/summary */
  devToolsSummary(): Promise<DevToolsSummaryResponse> {
    return this.getJson<DevToolsSummaryResponse>("/api/v1/devtools/summary");
  }

  /** GET /api/v1/platform/status */
  platformStatus(): Promise<PlatformStatusResponse> {
    return this.getJson<PlatformStatusResponse>("/api/v1/platform/status");
  }

  /** GET /api/v1/genres */
  genres(): Promise<GenresResponse> {
    return this.getJson<GenresResponse>("/api/v1/genres");
  }

  /** GET /api/v1/studios */
  studios(options: { limit?: number } = {}): Promise<StudiosResponse> {
    return this.getJson<StudiosResponse>("/api/v1/studios", { limit: options.limit });
  }
}
