import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type SkillTarget = "claude" | "cursor" | "both";

export interface InstallSkillsOptions {
  target?: SkillTarget;
  /** Destination project directory (ignored when global=true, which uses $HOME). */
  baseDir?: string;
  /** Install into ~/.claude/skills and/or ~/.cursor/skills instead of current directory. */
  global?: boolean;
}

export interface InstallSkillsResult {
  skills: string[];
  installedPaths: string[];
}

export function getBundledSkillsDir(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  // Works both from dist/skills.js and src/skills.ts
  return path.resolve(here, "..", "skills");
}

export function listAvailableSkills(): string[] {
  const root = getBundledSkillsDir();
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(root, d.name, "SKILL.md")))
    .map((d) => d.name)
    .sort();
}

export function installSkills(options: InstallSkillsOptions = {}): InstallSkillsResult {
  const target = options.target ?? "both";
  const baseDir = options.global ? os.homedir() : path.resolve(options.baseDir ?? process.cwd());
  const sourceRoot = getBundledSkillsDir();
  const skills = listAvailableSkills();

  if (skills.length === 0) {
    throw new Error(`No bundled skills found in ${sourceRoot}`);
  }

  const destRoots: string[] = [];
  if (target === "claude" || target === "both") {
    destRoots.push(path.join(baseDir, ".claude", "skills"));
  }
  if (target === "cursor" || target === "both") {
    destRoots.push(path.join(baseDir, ".cursor", "skills"));
  }

  const installedPaths: string[] = [];
  for (const destRoot of destRoots) {
    fs.mkdirSync(destRoot, { recursive: true });
    for (const skillName of skills) {
      const srcDir = path.join(sourceRoot, skillName);
      const dstDir = path.join(destRoot, skillName);
      fs.cpSync(srcDir, dstDir, { recursive: true, force: true });
      installedPaths.push(path.join(dstDir, "SKILL.md"));
    }
  }

  return { skills, installedPaths };
}
