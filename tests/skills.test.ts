import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { installSkills, listAvailableSkills } from "../src/skills.js";

describe("AI Skills pack", () => {
  it("bundles the 4 Roblox developer skills with valid frontmatter", () => {
    const skills = listAvailableSkills();
    expect(skills).toEqual([
      "roblox-badge-funnel",
      "roblox-breakout-research",
      "roblox-pass-pricing",
      "roblox-update-benchmark",
    ]);
  });

  it("runs the CLI from GitHub, since robuxrank-dev is not on npm", () => {
    const files = listAvailableSkills().map((name) => path.join("skills", name, "SKILL.md"));
    for (const file of ["README.md", ...files]) {
      const commands = fs.readFileSync(path.resolve(__dirname, "..", file), "utf8").match(/npx -.*?github:maxmoneycash\/robuxrank-mcp/g);
      // npm 11 runs GitHub packages directly; npm 12 needs --allow-git=root, noted once in the README.
      expect(new Set(commands), file).toEqual(new Set(["npx -y github:maxmoneycash/robuxrank-mcp"]));
    }
  });

  it("installs skills into .claude/skills and .cursor/skills", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "robuxrank-skills-"));
    try {
      const res = installSkills({ target: "both", baseDir: tmp });
      expect(res.skills).toHaveLength(4);
      expect(res.installedPaths).toHaveLength(8);
      for (const p of res.installedPaths) {
        expect(fs.existsSync(p)).toBe(true);
        const body = fs.readFileSync(p, "utf8");
        expect(body.startsWith("---\nname:")).toBe(true);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
