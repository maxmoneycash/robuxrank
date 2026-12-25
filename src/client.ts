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
  ResolvedGame,
  SearchResponse,
  SeriesRange,
  SeriesResolution,
  StudiosResponse,
} from "./types.js";

export const DEFAULT_BASE_URL = "https://robuxrank.pages.dev";
export const DEFAULT_TIMEOUT_MS = 15_000;
export const DEFAULT_RETRIES = 2;
export const PACKAGE_VERSION = "0.2.0";

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

export interface RobuxRankClientOptions {
  /** Base URL of the RobuxRank API (default: https://robuxrank.pages.dev). */
  baseUrl?: string;
  /** Request timeout in milliseconds (default: 15000). */
  timeoutMs?: number;
  /** Automatic retries on transient 429/502/503/504 responses (default: 2). */
  retries?: number;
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

function assertPositiveIntId(id: number | string, label = "universe_id"): string {
  const s = String(id).trim();
  if (!/^\d+$/.test(s) || Number(s) <= 0) {
    throw new RangeError(`Invalid ${label} "${id}": expected a positive integer.`);
  }
  return s;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class RobuxRankClient {
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly retries: number;
  readonly userAgent: string;
  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: RobuxRankClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.retries = Math.max(0, options.retries ?? DEFAULT_RETRIES);
    this.userAgent = options.userAgent ?? `robuxrank/${PACKAGE_VERSION}`;
    this.fetchImpl = options.fetch ?? globalThis.fetch;
  }

  /** Build a direct web link on RobuxRank for a game or tool page. */
  webUrl(path: string): string {
    const clean = path.startsWith("/") ? path : `/${path}`;
    return `${this.baseUrl}${clean}`;
  }

  gameUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertPositiveIntId(universeId)}`);
  }

  benchmarkUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertPositiveIntId(universeId)}/benchmark`);
  }

  passesUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertPositiveIntId(universeId)}/passes`);
  }

  badgesUrl(universeId: number | string): string {
    return this.webUrl(`/game/${assertPositiveIntId(universeId)}/badges`);
  }

  embedSnippet(universeId: number | string): string {
    const id = assertPositiveIntId(universeId);
    return [
      `<div data-robuxrank-game="${id}"></div>`,
      `<script async src="${this.baseUrl}/embed.js"></script>`,
    ].join("\n");
  }

  private async fetchJson<T>(urlStr: string): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= this.retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const res = await this.fetchImpl(urlStr, {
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
          const err = new RobuxRankApiError(
            `RobuxRank API error (${res.status}): ${detail}`,
            res.status,
            urlStr,
            text.slice(0, 500),
          );
          if (RETRYABLE_STATUSES.has(res.status) && attempt < this.retries) {
            lastError = err;
            await sleep(300 * (attempt + 1));
            continue;
          }
          throw err;
        }

        return JSON.parse(text) as T;
      } catch (err) {
        if (err instanceof RobuxRankApiError) {
          if (RETRYABLE_STATUSES.has(err.status) && attempt < this.retries) {
            lastError = err;
            await sleep(300 * (attempt + 1));
            continue;
          }
          throw err;
        }
        if (err instanceof Error && err.name === "AbortError") {
          const timeoutErr = new RobuxRankApiError(
            `RobuxRank API request timed out after ${this.timeoutMs}ms`,
            408,
            urlStr,
          );
          if (attempt < this.retries) {
            lastError = timeoutErr;
            await sleep(300 * (attempt + 1));
            continue;
          }
          throw timeoutErr;
        }
        throw err;
      } finally {
        clearTimeout(timer);
      }
    }

    throw lastError;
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
    return this.fetchJson<T>(url.toString());
  }

  /**
   * Convert a Roblox Place ID (from a roblox.com/games/<placeId> URL) to its Universe ID
   * using Roblox's public, zero-auth universes API.
   */
  async resolvePlaceToUniverse(placeId: number | string): Promise<number> {
    const clean = assertPositiveIntId(placeId, "place_id");
    const data = await this.fetchJson<{ universeId?: number | null }>(
      `https://apis.roblox.com/universes/v1/places/${clean}/universe`,
    );
    if (!data.universeId || !Number.isInteger(data.universeId)) {
      throw new RobuxRankApiError(
        `Could not resolve Roblox Place ID ${clean} to a Universe ID.`,
        404,
        `https://apis.roblox.com/universes/v1/places/${clean}/universe`,
      );
    }
    return data.universeId;
  }

  /**
   * Resolve a Universe ID, Place ID, Roblox game URL, RobuxRank game URL, or game name
   * into a canonical Universe ID and links.
   */
  async resolveGame(
    input: number | string,
    options: { isPlaceId?: boolean } = {},
  ): Promise<ResolvedGame> {
    const raw = String(input).trim();
    if (!raw) throw new RangeError("Game identifier must be non-empty.");

    // 1. RobuxRank URL: https://robuxrank.pages.dev/game/6035872082[/...]
    const rrMatch = raw.match(/robuxrank\.pages\.dev\/game\/(\d+)/i);
    if (rrMatch) {
      const uid = Number(rrMatch[1]);
      return {
        universe_id: uid,
        source: "robuxrank_url",
        url: this.gameUrl(uid),
      };
    }

    // 2. Roblox game URL: https://www.roblox.com/games/17625359962/RIVALS
    const robloxMatch = raw.match(/roblox\.com\/games\/(\d+)/i);
    if (robloxMatch) {
      const placeId = Number(robloxMatch[1]);
      const uid = await this.resolvePlaceToUniverse(placeId);
      return {
        universe_id: uid,
        place_id: placeId,
        source: "roblox_url",
        url: this.gameUrl(uid),
        roblox_url: `https://www.roblox.com/games/${placeId}`,
      };
    }

    // 3. Numeric ID (either explicit Place ID or Universe ID)
    if (/^\d+$/.test(raw)) {
      if (options.isPlaceId) {
        const placeId = Number(raw);
        const uid = await this.resolvePlaceToUniverse(placeId);
        return {
          universe_id: uid,
          place_id: placeId,
          source: "place_id",
          url: this.gameUrl(uid),
          roblox_url: `https://www.roblox.com/games/${placeId}`,
        };
      }
      const uid = Number(raw);
      return {
        universe_id: uid,
        source: "universe_id",
        url: this.gameUrl(uid),
      };
    }

    // 4. Game name / search query
    const found = await this.search(raw);
    if (!found.results.length) {
      throw new RangeError(`No tracked Roblox game matched "${raw}". Try a Universe ID or Roblox game URL.`);
    }
    const lower = raw.toLowerCase();
    const exact = found.results.find((r) => r.name.toLowerCase() === lower);
    const best = exact ?? [...found.results].sort((a, b) => (b.ccu ?? 0) - (a.ccu ?? 0))[0]!;
    return {
      universe_id: best.universe_id,
      name: best.name,
      source: "search",
      url: this.gameUrl(best.universe_id),
    };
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
    return this.getJson<GameScorecard>(`/api/v1/universes/${assertPositiveIntId(universeId)}`);
  }

  /** GET /api/v1/universes/{id}/series */
  series(
    universeId: number | string,
    options: { range?: SeriesRange; resolution?: SeriesResolution } = {},
  ): Promise<GameSeriesResponse> {
    return this.getJson<GameSeriesResponse>(
      `/api/v1/universes/${assertPositiveIntId(universeId)}/series`,
      { range: options.range, resolution: options.resolution },
    );
  }

  /** GET /api/v1/universes/{id}/benchmark */
  benchmark(universeId: number | string): Promise<GameBenchmarkResponse> {
    return this.getJson<GameBenchmarkResponse>(
      `/api/v1/universes/${assertPositiveIntId(universeId)}/benchmark`,
    );
  }

  /** GET /api/v1/universes/{id}/badge-funnel */
  badgeFunnel(universeId: number | string): Promise<BadgeFunnelResponse> {
    return this.getJson<BadgeFunnelResponse>(
      `/api/v1/universes/${assertPositiveIntId(universeId)}/badge-funnel`,
    );
  }

  /** GET /api/v1/universes/{id}/pass-benchmark */
  passBenchmark(universeId: number | string): Promise<PassBenchmarkResponse> {
    return this.getJson<PassBenchmarkResponse>(
      `/api/v1/universes/${assertPositiveIntId(universeId)}/pass-benchmark`,
    );
  }

  /** GET /api/v1/universes/{id}/updates */
  updates(universeId: number | string, options: { limit?: number } = {}): Promise<GameUpdatesResponse> {
    return this.getJson<GameUpdatesResponse>(
      `/api/v1/universes/${assertPositiveIntId(universeId)}/updates`,
      { limit: options.limit },
    );
  }

  /** GET /api/v1/embed/game/{id} */
  embed(universeId: number | string): Promise<GameEmbedResponse> {
    return this.getJson<GameEmbedResponse>(`/api/v1/embed/game/${assertPositiveIntId(universeId)}`);
  }

  /** GET /api/v1/revenue/game/{id} */
  revenue(universeId: number | string): Promise<GameRevenueResponse> {
    return this.getJson<GameRevenueResponse>(`/api/v1/revenue/game/${assertPositiveIntId(universeId)}`);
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
