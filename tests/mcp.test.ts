import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it, vi } from "vitest";
import { RobuxRankClient } from "../src/client.js";
import { createRobuxRankMcpServer } from "../src/mcp.js";

describe("RobuxRank MCP server", () => {
  it("registers all 23 public tools and 6 workflow prompts and executes cleanly", async () => {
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
      if (url.includes("apis.roblox.com/universes/v1/places/17625359962/universe")) {
        return {
          ok: true,
          status: 200,
          statusText: "OK",
          text: async () => JSON.stringify({ universeId: 6035872082 }),
        };
      }
      return {
        ok: false,
        status: 404,
        statusText: "Not Found",
        text: async () => JSON.stringify({ detail: "not found" }),
      };
    }) as unknown as typeof globalThis.fetch;

    const apiClient = new RobuxRankClient({ fetch: fetchFn, retries: 0 });
    const server = createRobuxRankMcpServer(apiClient);
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    const mcpClient = new Client({ name: "test-client", version: "1.0.0" });
    await Promise.all([server.connect(serverTransport), mcpClient.connect(clientTransport)]);

    const { tools } = await mcpClient.listTools();
    expect(tools.length).toBe(23);
    const toolNames = tools.map((t) => t.name);
    expect(toolNames).toContain("robuxrank_top_games");
    expect(toolNames).toContain("robuxrank_resolve_game");
    expect(toolNames).toContain("robuxrank_game_audit");
    expect(toolNames).toContain("robuxrank_compare_games");
    expect(toolNames).toContain("robuxrank_pass_benchmark");
    expect(toolNames).toContain("robuxrank_badge_funnel");
    expect(toolNames).toContain("robuxrank_platform_status");

    const { prompts } = await mcpClient.listPrompts();
    expect(prompts.length).toBe(6);
    expect(prompts.map((p) => p.name)).toContain("audit-game");
    expect(prompts.map((p) => p.name)).toContain("compare-competitors");

    const result = await mcpClient.callTool({ name: "robuxrank_platform_status", arguments: {} });
    expect(result.isError).toBeFalsy();
    const content = result.content as { type: string; text: string }[];
    expect(content[0]?.text).toContain("Roblox Platform Status: UP");
    expect(content[0]?.text).toContain("6,100,000");

    const resolved = await mcpClient.callTool({
      name: "robuxrank_resolve_game",
      arguments: { input: "https://www.roblox.com/games/17625359962/RIVALS" },
    });
    expect(resolved.isError).toBeFalsy();
    expect((resolved.content as { text: string }[])[0]?.text).toContain("6035872082");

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
