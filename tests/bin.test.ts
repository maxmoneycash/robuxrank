import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// `npm install` builds dist through the prepare script.
const cli = resolve(__dirname, "../dist/cli.js");

describe("installed command", () => {
  it("runs when npm starts it through a symlink", () => {
    const dir = mkdtempSync(join(tmpdir(), "robuxrank-bin-"));
    try {
      const link = join(dir, "robuxrank-dev");
      symlinkSync(cli, link);
      expect(execFileSync(process.execPath, [link, "--help"], { encoding: "utf8" })).toContain("Usage:");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
