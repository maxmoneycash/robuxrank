import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { installSkills, listAvailableSkills } from "../src/skills.js";

describe("AI Skills pack", () => {
  it("bundles the 6 Roblox developer skills with valid frontmatter", () => {
    const skills = listAvailableSkills();
    expect(skills).toEqual([
      "roblox-badge-funnel",
      "roblox-breakout-research",
      "roblox-competitor-teardown",
      "roblox-launch-checklist",
      "roblox-pass-pricing",
      "roblox-update-benchmark",
    ]);
  });

  it("runs the CLI from GitHub, since robuxrank-dev is not on npm", () => {
    const files = listAvailableSkills().map((name) => path.join("skills", name, "SKILL.md"));
    for (const file of ["README.md", ...files]) {
      const commands = fs.readFileSync(path.resolve(__dirname, "..", file), "utf8").match(/npx -.*?github:maxmoneycash\/robuxrank/g);
      expect(new Set(commands), file).toEqual(new Set(["npx -y github:maxmoneycash/robuxrank"]));
    }
  });

  it("installs skills into .claude/skills, .cursor/skills, and .codex/skills", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "robuxrank-skills-"));
    try {
      const res = installSkills({ target: "all", baseDir: tmp });
      expect(res.skills).toHaveLength(6);
      expect(res.installedPaths).toHaveLength(18);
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
