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
