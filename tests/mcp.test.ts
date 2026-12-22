import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it, vi } from "vitest";
import { RobuxRankClient } from "../src/client.js";
import { createRobuxRankMcpServer } from "../src/mcp.js";

describe("RobuxRank MCP server", () => {
  it("registers all 20 public tools and executes tool calls cleanly", async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes("/api/v1/platform/status")) {
        return {
          ok: true,
          status: 200,
          statusText: "OK",
          text: async () =>
            JSON.stringify({
              as_of_ts: 1797905195,
              verdict: "up",
              official: { overall: "Operational", incidents: [] },
              players: { state: "normal", top50_ccu: 6100000, vs_1h_percent: 4.2 },
              events: [],
            }),
        };
      }
      return {
        ok: false,
        status: 404,
        statusText: "Not Found",
        text: async () => JSON.stringify({ detail: "not found" }),
      };
    }) as unknown as typeof globalThis.fetch;

    const apiClient = new RobuxRankClient({ fetch: fetchFn });
    const server = createRobuxRankMcpServer(apiClient);
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    const mcpClient = new Client({ name: "test-client", version: "1.0.0" });
    await Promise.all([server.connect(serverTransport), mcpClient.connect(clientTransport)]);

    const { tools } = await mcpClient.listTools();
    expect(tools.length).toBe(20);
    const toolNames = tools.map((t) => t.name);
    expect(toolNames).toContain("robuxrank_top_games");
    expect(toolNames).toContain("robuxrank_pass_benchmark");
    expect(toolNames).toContain("robuxrank_badge_funnel");
    expect(toolNames).toContain("robuxrank_game_benchmark");
    expect(toolNames).toContain("robuxrank_explore_charts");
    expect(toolNames).toContain("robuxrank_name_trends");
    expect(toolNames).toContain("robuxrank_platform_status");

    const result = await mcpClient.callTool({ name: "robuxrank_platform_status", arguments: {} });
    expect(result.isError).toBeFalsy();
    const content = result.content as { type: string; text: string }[];
    expect(content[0]?.text).toContain("Roblox Platform Status: UP");
    expect(content[0]?.text).toContain("6,100,000");

    // Verify API errors return isError: true rather than crashing the server
    const errResult = await mcpClient.callTool({
      name: "robuxrank_game_scorecard",
      arguments: { universe_id: 999999999 },
    });
    expect(errResult.isError).toBe(true);

    await mcpClient.close();
    await server.close();
  });
});
