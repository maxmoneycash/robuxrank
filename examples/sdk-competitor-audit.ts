/**
 * Example: Head-to-head competitor audit with the RobuxRank TypeScript SDK.
 *
 * Run with Node 22+:
 *   npx tsx examples/sdk-competitor-audit.ts
 * or after `npm run build`:
 *   node --input-type=module -e 'import { RobuxRankClient, compareGames, formatCompare } from "./dist/index.js"; ...'
 */
import {
  RobuxRankClient,
  auditGame,
  compareGames,
  formatAudit,
  formatCompare,
} from "../dist/index.js";

const client = new RobuxRankClient();

// Accepts Roblox URLs, Universe IDs, RobuxRank URLs, or game names!
const comparison = await compareGames(client, [
  "https://www.roblox.com/games/17625359962/RIVALS",
  994732206, // Blox Fruits
  5750914919, // Fisch
]);

console.log(formatCompare(comparison));
console.log("\n---\n");

const audit = await auditGame(client, "https://www.roblox.com/games/17625359962/RIVALS");
console.log(formatAudit(audit));
