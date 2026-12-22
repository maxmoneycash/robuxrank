import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { runCli } from "../src/cli.js";
import { RobuxRankClient } from "../src/client.js";
import { createRobuxRankMcpServer } from "../src/mcp.js";

const runLive = process.env.ROBUXRANK_LIVE_TESTS === "1";

describe.skipIf(!runLive)("Live smoke tests against https://robuxrank.pages.dev", () => {
  it("fetches live CLI status, top, trends, and passes", async () => {
    const out: string[] = [];
    const err: string[] = [];
    const io = { stdout: (s: string) => out.push(s), stderr: (s: string) => err.push(s) };

    expect(await runCli(["status"], io)).toBe(0);
    expect(out[0]).toContain("Roblox Platform Status:");

    out.length = 0;
    expect(await runCli(["top", "--limit", "3"], io)).toBe(0);
    expect(out[0]).toContain("#1");

    out.length = 0;
    expect(await runCli(["trends"], io)).toBe(0);
    expect(out[0]).toContain("Breakout Title Trends");

    out.length = 0;
    expect(await runCli(["passes", "6035872082"], io)).toBe(0);
    expect(out[0]).toContain("Game Pass Pricing:");
    expect(err).toEqual([]);
  }, 30_000);

  it("runs MCP tools/list and live tools/call against robuxrank.pages.dev", async () => {
    const server = createRobuxRankMcpServer(new RobuxRankClient());
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "live-smoke", version: "1.0.0" });
    await Promise.all([server.connect(serverTransport), mcpClient.connect(clientTransport)]);

    const { tools } = await mcpClient.listTools();
    expect(tools.length).toBe(20);

    const statusRes = await mcpClient.callTool({ name: "robuxrank_platform_status", arguments: {} });
    expect(statusRes.isError).toBeFalsy();

    const benchRes = await mcpClient.callTool({
      name: "robuxrank_game_benchmark",
      arguments: { universe_id: 6035872082 },
    });
    expect(benchRes.isError).toBeFalsy();

    const chartsRes = await mcpClient.callTool({
      name: "robuxrank_explore_charts",
      arguments: { country: "us", device: "computer" },
    });
    expect(chartsRes.isError).toBeFalsy();

    await mcpClient.close();
    await server.close();
  }, 30_000);
});
