#!/usr/bin/env node
/**
 * CreatorKit Studio — Cross-Platform CLI (macOS, Windows, Linux)
 * Consumes shared @creator-kit/catalogue, @creator-kit/adapters, and @creator-kit/core packages.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

import {
  adaptInstallCommand,
  resolveLegacySkillsDir,
  resolveSkillsDir,
} from "../packages/adapters/index.mjs";
import { loadCatalogue } from "../packages/catalogue/index.mjs";
import {
  inspectDockerSandboxEnvironment,
  printDockerSandboxReport,
  runDockerSandboxInstall,
} from "../packages/core/docker-sandbox.mjs";
import {
  detectPluginOS,
  executeShellCommand,
  findToolPlugin,
  loadToolPlugins,
  resolveCleanupCommands,
  resolveInstallCommand,
} from "../packages/core/plugins.mjs";
import {
  checkDependencies,
  checkNonSkillEntry,
  checkSkillState,
  commandExists,
  commandPath,
  getCreatorKitInfo,
  installMcpServerConfig,
  isManagedSkill,
  listManagedSkills,
  manifestPath,
  materializeCopyFromFallback,
  recordManagedSkill,
  removeManagedSkillRecord,
  resolveMcpConfigPath,
} from "../packages/core/index.mjs";
import {
  loadPreferences,
  resetPreferences,
  savePreferences,
} from "../packages/core/preferences.mjs";
import {
  recommendForProject,
  searchCatalog,
} from "../packages/core/recommend.mjs";
import { PLAYBOOKS } from "../packages/tui/playbooks.mjs";
import { runTui } from "../packages/tui/index.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const USE_COLOR = Boolean(process.stdout.isTTY && !process.env.NO_COLOR);
const C = {
  reset: USE_COLOR ? "\x1b[0m" : "",
  bold: USE_COLOR ? "\x1b[1m" : "",
  dim: USE_COLOR ? "\x1b[2m" : "",
  cyan: USE_COLOR ? "\x1b[36m" : "",
  green: USE_COLOR ? "\x1b[32m" : "",
  yellow: USE_COLOR ? "\x1b[33m" : "",
  red: USE_COLOR ? "\x1b[31m" : "",
};

const logInfo = (msg) => console.log(`[INFO]  ${msg}`);
const logOk = (msg) => console.log(`[OK]    ${msg}`);
const logWarn = (msg) => console.error(`[WARN]  ${msg}`);
const logError = (msg) => console.error(`[ERROR] ${msg}`);
const logDry = (msg) => console.log(`[DRY]   ${msg}`);

function getCatalogue() {
  return loadCatalogue();
}

function expandTilde(p) {
  if (p === "~") return os.homedir();
  if (p.startsWith("~/") || p.startsWith("~\\")) {
    return path.join(os.homedir(), p.slice(2));
  }
  return p;
}

function usage() {
  console.log(`CreatorKit Studio — Cross-Platform CLI (macOS, Windows, Linux)

Usage:
  ./creator-kit [OPTIONS]                 Launch full-screen interactive TUI
  creator-kit [OPTIONS]                   Launch TUI (Windows CMD)
  ./creator-kit <subcommand> [ARGS...]

Interactive Options:
  --dry-run             Preview all planned actions without modifying files
  --help, -h            Show this help message

Stack & Skills Subcommands:
  tui                        Launch the full-screen interactive TUI
  setup                      Run first-time or interactive preferences setup
  prefs <show|set|reset>     Read or update saved agent/scope preferences (--json supported)
  catalog [OPTIONS]          Search CreatorKit Studio skills, packs, MCPs, tools & playbooks
  recommend [OPTIONS]        Analyze a project & recommend/auto-install matching skills (--install)
  install [ARGS...]          Install skills (--all | --pack <name> | --category <name> | --skill <id1,id2>)
  verify [ARGS...]           Verify environment, shared catalogs, and installed skills
  repair [ARGS...]           Repair broken/symlinked/missing skills and stale manifest records
  update [ARGS...]           Update Creator Kit-managed skills (or --self to update CreatorKit Studio)
  uninstall [ARGS...]        Uninstall Creator Kit-managed skills (--all | --pack <name> | --skill <id>)
  mcp <list|install> [ID]    Inspect or install MCP server configs into mcp_config.json
  docker-sandbox <action>    Manage Docker Sandboxes (install | verify | status)
  plugin <action>            Manage system tool plugins (list | run | install | cleanup | clear-failed)
  upgrade / self-update      Update CreatorKit Studio itself from GitHub (--check | --ref <branch> | --dry-run)
  self-uninstall             Remove the global ~/.creator-kit CLI runtime and shim

Common Subcommand Options:
  --agent <id>          antigravity (default), codex, opencode, or claude-code
  --scope <scope>       project (default) or global
  --project-dir <path>  Target project directory (default: current directory)
  --dry-run             Preview actions without modifying files
  --force               Overwrite an already installed Creator Kit-managed skill`);
}

function parseFlags(args, { allowSelection = false, allowForce = false } = {}) {
  const opts = {
    mode: "",
    targetValue: "",
    agent: "antigravity",
    scope: "project",
    projectDir: process.cwd(),
    skillsDir: "",
    dryRun: false,
    force: false,
    help: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (allowSelection && a === "--all") {
      opts.mode = "all";
    } else if (allowSelection && a === "--pack") {
      opts.mode = "pack";
      opts.targetValue = args[++i] || "";
      if (!opts.targetValue) {
        logError("--pack requires a value");
        process.exit(1);
      }
    } else if (allowSelection && a === "--category") {
      opts.mode = "category";
      opts.targetValue = args[++i] || "";
      if (!opts.targetValue) {
        logError("--category requires a value");
        process.exit(1);
      }
    } else if (allowSelection && a === "--skill") {
      opts.mode = "skill";
      opts.targetValue = args[++i] || "";
      if (!opts.targetValue) {
        logError("--skill requires a value");
        process.exit(1);
      }
    } else if (a === "--agent") {
      opts.agent = args[++i] || "";
      if (!opts.agent) {
        logError("--agent requires 'antigravity', 'codex', 'opencode', or 'claude-code'");
        process.exit(1);
      }
    } else if (a === "--scope") {
      opts.scope = args[++i] || "";
      if (!opts.scope) {
        logError("--scope requires 'project' or 'global'");
        process.exit(1);
      }
    } else if (a === "--project-dir") {
      opts.projectDir = args[++i] || "";
      if (!opts.projectDir) {
        logError("--project-dir requires a directory path");
        process.exit(1);
      }
    } else if (a === "--skills-dir") {
      opts.skillsDir = args[++i] || "";
      if (!opts.skillsDir) {
        logError("--skills-dir requires a directory path");
        process.exit(1);
      }
    } else if (a === "--dry-run") {
      opts.dryRun = true;
    } else if (allowForce && a === "--force") {
      opts.force = true;
    } else if (a === "--help" || a === "-h") {
      opts.help = true;
    } else {
      logError(`Unknown option: ${a}`);
      process.exit(1);
    }
  }
  return opts;
}

function ensureGitSkillEntrypoint(cloneDir, skill) {
  const skillMdPath = path.join(cloneDir, "SKILL.md");
  if (fs.existsSync(skillMdPath)) return;

  const candidates = [];
  if (skill.upstream_skill_slug) {
    candidates.push(path.join(cloneDir, "skills", `${skill.upstream_skill_slug}.md`));
    candidates.push(path.join(cloneDir, `${skill.upstream_skill_slug}.md`));
  }
  candidates.push(path.join(cloneDir, "README.md"));

  const sourcePath = candidates.find((p) => fs.existsSync(p));
  if (!sourcePath) return;

  const sourceDir = path.dirname(sourcePath);
  const relFromClone = path.relative(cloneDir, sourceDir);
  let body = fs.readFileSync(sourcePath, "utf8");

  if (relFromClone && relFromClone !== ".") {
    body = body.replace(/\]\(([^)]+)\)/g, (full, rawTarget) => {
      if (
        rawTarget.startsWith("http://") ||
        rawTarget.startsWith("https://") ||
        rawTarget.startsWith("#") ||
        rawTarget.startsWith("mailto:")
      ) {
        return full;
      }
      const [filePart, hashPart] = rawTarget.split("#");
      if (!filePart) return full;
      const resolved = path.resolve(sourceDir, filePart);
      if (fs.existsSync(resolved) && resolved.startsWith(cloneDir)) {
        const rel = path.relative(cloneDir, resolved).split(path.sep).join("/");
        return `](${rel}${hashPart ? `#${hashPart}` : ""})`;
      }
      return full;
    });
  }

  const frontmatter = [
    "---",
    `name: ${skill.id}`,
    `description: ${JSON.stringify(skill.purpose)}`,
    "---",
    "",
  ].join("\n");

  fs.writeFileSync(skillMdPath, `${frontmatter}${body}`, "utf8");
}

function runInstall(args) {
  const opts = parseFlags(args, { allowSelection: true, allowForce: true });
  if (opts.help) {
    console.log(
      "Usage: ./creator-kit install [--all | --pack <name> | --category <name> | --skill <id1,id2>] [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run] [--force]"
    );
    return 0;
  }
  if (!opts.mode) {
    logError("No selection specified. Use --all, --pack <name>, --category <name>, or --skill <id>.");
    return 1;
  }

  const catalogue = getCatalogue();
  const skills = catalogue.skills.skills;
  let selected = [];

  if (opts.mode === "all") {
    selected = skills;
  } else if (opts.mode === "pack") {
    selected = skills.filter((s) => s.pack === opts.targetValue);
    if (selected.length === 0) {
      const valid = [...new Set(skills.map((s) => s.pack).filter(Boolean))].sort().join(", ");
      logError(`Unknown pack '${opts.targetValue}'. Valid packs: ${valid}`);
      return 1;
    }
  } else if (opts.mode === "category") {
    selected = skills.filter((s) => s.category === opts.targetValue);
    if (selected.length === 0) {
      const valid = [...new Set(skills.map((s) => s.category))].sort().join(", ");
      logError(`Unknown category '${opts.targetValue}'. Valid categories: ${valid}`);
      return 1;
    }
  } else if (opts.mode === "skill") {
    const requestedIds = opts.targetValue.split(",").map((x) => x.trim()).filter(Boolean);
    for (const rid of requestedIds) {
      const nonSkill = checkNonSkillEntry(catalogue, rid);
      if (nonSkill) {
        if (nonSkill.kind === "MCP") {
          logError(`'${rid}' (${nonSkill.name}) is an MCP Server, not an Agent Skill.`);
          logInfo(`Run './creator-kit mcp install ${rid}' or configure mcp_config.json. See: ${nonSkill.hint}`);
        } else {
          logError(`'${rid}' (${nonSkill.name}) is a ${nonSkill.category} Tool, not an Agent Skill.`);
          logInfo(`Install it separately (e.g., ${nonSkill.hint}) or see tools/${nonSkill.category}/README.md.`);
        }
        return 1;
      }
      const found = skills.find((s) => s.id === rid);
      if (!found) {
        logError(`Skill '${rid}' not found in catalog/skills.json.`);
        return 1;
      }
      if (!selected.some((s) => s.id === found.id)) selected.push(found);
    }
  }

  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = opts.skillsDir
    ? path.resolve(expandTilde(opts.skillsDir))
    : resolveSkillsDir(
        opts.scope,
        projectDir,
        opts.agent,
        catalogue.compatibility
      );
  const legacyDir = resolveLegacySkillsDir(opts.scope, projectDir, opts.agent);
  const fallbackDirs = [
    legacyDir,
    opts.scope === "global" ? path.join(os.homedir(), ".agents", "skills") : path.join(projectDir, ".agents", "skills"),
  ];

  logInfo(`Target agent: ${opts.agent}`);
  logInfo(`Target scope: ${opts.scope}`);
  logInfo(`Target directory: ${skillsDir}`);
  if (opts.dryRun) {
    logInfo("Mode: DRY-RUN (no files will be created or modified)");
  }

  let installed = 0;
  let skipped = 0;
  let failed = 0;
  const vercelBatches = new Map();

  for (const s of selected) {
    const destDir = path.join(skillsDir, s.id);
    if (s.status === "unverified" || s.install_method === "unverified") {
      logWarn(`Skipping '${s.id}': marked UNVERIFIED in catalog/skills.json.`);
      skipped += 1;
      continue;
    }

    if (fs.existsSync(destDir)) {
      if (isManagedSkill(skillsDir, s.id)) {
        if (!opts.force) {
          logInfo(
            `Skipping '${s.id}': already installed and managed by Creator Kit (use --force or ./creator-kit update to refresh).`
          );
          skipped += 1;
          continue;
        }
      } else {
        logWarn(
          `Preserving existing unmanaged skill at '${destDir}' (not managed by Creator Kit; will NOT overwrite).`
        );
        skipped += 1;
        continue;
      }
    }

    const missing = checkDependencies(s.dependencies || []);
    if (missing.length > 0) {
      logError(`Cannot install '${s.id}': missing required dependencies: ${missing.join(" ")}`);
      failed += 1;
      continue;
    }

    if (s.install_method === "local-copy") {
      const localSrc = path.join(REPO_ROOT, s.local_source_path);
      if (!fs.existsSync(path.join(localSrc, "SKILL.md"))) {
        logError(`Custom skill source missing SKILL.md at '${localSrc}'.`);
        failed += 1;
        continue;
      }
      if (opts.dryRun) {
        logDry(`Would copy custom skill '${s.id}' from '${localSrc}' to '${destDir}'`);
        logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
        installed += 1;
        continue;
      }
      fs.mkdirSync(skillsDir, { recursive: true });
      fs.rmSync(destDir, { recursive: true, force: true });
      fs.cpSync(localSrc, destDir, { recursive: true });
      recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
      logOk(`Installed custom skill '${s.id}' -> ${destDir}`);
      installed += 1;
      continue;
    }

    if (s.install_method === "git-clone") {
      if (opts.dryRun) {
        logDry(
          `Would clone '${s.repository}' into '${destDir}', remove '.git', and ensure '${path.join(destDir, "SKILL.md")}'`
        );
        logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
        installed += 1;
        continue;
      }

      logInfo(`Installing '${s.id}' from upstream git repository (${s.repository})...`);
      const tmpParent = fs.mkdtempSync(path.join(os.tmpdir(), "creator-kit-git-skill-"));
      const cloneDir = path.join(tmpParent, s.id);
      try {
        const cloneUrl =
          s.repository.startsWith("http") && !s.repository.endsWith(".git")
            ? `${s.repository}.git`
            : s.repository;
        const res = spawnSync("git", ["clone", "--depth", "1", "--quiet", cloneUrl, cloneDir], {
          stdio: "inherit",
        });
        if (res.status !== 0) {
          logError(`Upstream git clone failed for '${s.id}': ${cloneUrl}`);
          failed += 1;
          continue;
        }
        fs.rmSync(path.join(cloneDir, ".git"), { recursive: true, force: true });
        ensureGitSkillEntrypoint(cloneDir, s);
        if (!fs.existsSync(path.join(cloneDir, "SKILL.md"))) {
          logError(`Cloned skill '${s.id}' has no SKILL.md entrypoint in '${cloneDir}'.`);
          failed += 1;
          continue;
        }
        fs.mkdirSync(skillsDir, { recursive: true });
        fs.rmSync(destDir, { recursive: true, force: true });
        fs.cpSync(cloneDir, destDir, { recursive: true });
        recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
        logOk(`Installed '${s.id}' (${opts.agent}, ${opts.scope} scope) -> ${destDir}`);
        installed += 1;
      } finally {
        fs.rmSync(tmpParent, { recursive: true, force: true });
      }
      continue;
    }

    const rawCmd = opts.scope === "global" ? s.install_command_global : s.install_command_project;
    if (!rawCmd) {
      logWarn(
        `Skipping '${s.id}': '${opts.scope}' scope installation is not supported by upstream installer (try --scope project).`
      );
      skipped += 1;
      continue;
    }

    if (s.install_method === "vercel-skills-cli") {
      if (!vercelBatches.has(s.repository)) vercelBatches.set(s.repository, []);
      vercelBatches.get(s.repository).push(s);
      continue;
    }

    const cmd = adaptInstallCommand(rawCmd, s.install_method, opts.agent);
    if (opts.dryRun) {
      logDry(`Would execute (in ${projectDir}): ${cmd}`);
      logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
      installed += 1;
      continue;
    }

    logInfo(`Installing '${s.id}' from upstream (${s.repository})...`);
    fs.mkdirSync(skillsDir, { recursive: true });
    const res = spawnSync(cmd, { cwd: projectDir, stdio: "inherit", shell: true });
    if (res.status === 0 && materializeCopyFromFallback(skillsDir, s.id, fallbackDirs)) {
      recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
      logOk(`Installed '${s.id}' (${opts.agent}, ${opts.scope} scope)`);
      installed += 1;
    } else {
      logError(`Upstream installation failed or SKILL.md missing for '${s.id}': ${cmd}`);
      failed += 1;
    }
  }

  for (const [repo, batchSkills] of vercelBatches.entries()) {
    const skillFlags = batchSkills.map((s) => `--skill ${s.upstream_skill_slug || s.id}`).join(" ");
    const scopeFlag = opts.scope === "global" ? "-g " : "";
    const cmd = `npx -y skills add ${repo} ${skillFlags} -a ${opts.agent} ${scopeFlag}--copy -y`;
    if (opts.dryRun) {
      logDry(`Would execute (in ${projectDir}): ${cmd}`);
      for (const s of batchSkills) {
        logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
        installed += 1;
      }
      continue;
    }

    logInfo(`Installing ${batchSkills.length} skill(s) from ${repo}...`);
    fs.mkdirSync(skillsDir, { recursive: true });
    const res = spawnSync(cmd, { cwd: projectDir, stdio: "inherit", shell: true });
    for (const s of batchSkills) {
      if (res.status === 0 && materializeCopyFromFallback(skillsDir, s.id, fallbackDirs)) {
        recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
        logOk(`Installed '${s.id}' (${opts.agent}, ${opts.scope} scope)`);
        installed += 1;
      } else {
        logError(`Failed to install '${s.id}' (SKILL.md not found in ${path.join(skillsDir, s.id)}).`);
        failed += 1;
      }
    }
  }

  console.log("");
  logInfo(`Summary: installed=${installed}, skipped=${skipped}, failed=${failed}`);
  return failed > 0 ? 1 : 0;
}

function runVerify(args) {
  const opts = parseFlags(args);
  if (opts.help) {
    console.log(
      "Usage: ./creator-kit verify [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>]"
    );
    return 0;
  }

  let errors = 0;
  let warnings = 0;

  console.log("=== 1. Environment & Dependency Check ===");
  logInfo(`OS: ${os.type()} (${os.platform()} ${os.arch()})`);
  logInfo(`Node.js: ${process.version}`);

  const checks = [
    ["git", "required", "Repository operations & code-review/security-audit skills"],
    ["node", "required", "Cross-platform CLI, Vercel Skills CLI (>=22.20), Playwright & MCP (>=20)"],
    ["npx", "optional", "Installing upstream skills and running MCP servers"],
    [process.platform === "win32" ? "python" : "python3", "optional", "UI UX Pro Max & Manim"],
  ];

  for (const [bin, level, purpose] of checks) {
    const resolved = commandPath(bin);
    if (resolved) {
      logOk(`${bin} found (${resolved})`);
    } else if (level === "required") {
      logError(`Missing required dependency '${bin}' (${purpose})`);
      errors += 1;
    } else {
      logWarn(`Missing optional dependency '${bin}' (${purpose})`);
      warnings += 1;
    }
  }

  const nodeMajor = Number(process.versions.node.split(".")[0] || 0);
  if (nodeMajor < 22) {
    logWarn(
      `Node.js ${process.version} detected; Vercel Skills CLI (vercel-labs/skills v1.11.0) requires Node.js >= 22.20.`
    );
    warnings += 1;
  } else {
    logOk(`Node.js ${process.version} meets Vercel Skills CLI requirement`);
  }

  console.log("\n=== 2. Security Tools & Docker Sandboxes Check (Optional) ===");
  for (const tool of ["semgrep", "osv-scanner", "betterleaks", "gitleaks", "trivy", "codeql", "sbx"]) {
    if (commandExists(tool)) {
      logOk(`CLI '${tool}' installed (${commandPath(tool)})`);
    } else {
      logInfo(`CLI '${tool}' not installed locally`);
    }
  }

  console.log("\n=== 3. Shared Catalogue & Custom Skill Validation ===");
  let catalogue;
  try {
    catalogue = getCatalogue();
    logOk("Validated catalog/skills.json");
    logOk("Validated catalog/tools.json");
    logOk("Validated catalog/mcp-servers.json");
    logOk("Validated catalog/compatibility.json");
    logOk("Validated catalog/applications.json");
    logOk("Validated catalog/resources.json");
  } catch (err) {
    logError(err.message);
    return 1;
  }

  for (const s of catalogue.skills.skills) {
    if (s.install_method === "local-copy") {
      const sm = path.join(REPO_ROOT, s.local_source_path, "SKILL.md");
      if (!fs.existsSync(sm)) {
        logError(`Custom skill '${s.id}' missing ${sm}`);
        errors += 1;
        continue;
      }
      const text = fs.readFileSync(sm, "utf8").trimStart();
      if (!text.startsWith("---\n") || !text.includes(`name: ${s.id}`) || !text.includes("description:")) {
        logError(`Custom skill '${s.id}' has invalid YAML frontmatter in ${sm}`);
        errors += 1;
      } else {
        logOk(`Valid custom SKILL.md: ${s.id}`);
      }
    }
  }

  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = opts.skillsDir
    ? path.resolve(expandTilde(opts.skillsDir))
    : resolveSkillsDir(
        opts.scope,
        projectDir,
        opts.agent,
        catalogue.compatibility
      );
  const legacyDir = resolveLegacySkillsDir(opts.scope, projectDir, opts.agent);

  console.log(`\n=== 4. Installed Skills Audit (${opts.agent}, ${opts.scope} scope) ===`);
  logInfo(`Checking directory: ${skillsDir}`);

  if (!fs.existsSync(skillsDir)) {
    logInfo(`Skills directory does not exist yet (no skills installed in ${opts.scope} scope).`);
  } else {
    const managed = listManagedSkills(skillsDir);
    if (managed.length === 0) {
      logInfo(`No Creator Kit-managed skills recorded in ${skillsDir}.`);
    } else {
      for (const sid of managed) {
        const sDir = path.join(skillsDir, sid);
        const legDir = legacyDir ? path.join(legacyDir, sid) : null;
        try {
          if (fs.existsSync(sDir) && fs.lstatSync(sDir).isSymbolicLink()) {
            logWarn(
              `Skill '${sid}' is a symlink; Antigravity IDE may fail to discover symlinked skills (reinstall with --copy).`
            );
            warnings += 1;
          }
        } catch {
          // ignore
        }

        if (fs.existsSync(path.join(sDir, "SKILL.md"))) {
          logOk(`Managed skill verified: ${sid} (${path.join(sDir, "SKILL.md")})`);
        } else if (legDir && fs.existsSync(path.join(legDir, "SKILL.md"))) {
          logOk(`Managed skill verified: ${sid} (${path.join(legDir, "SKILL.md")})`);
        } else if (fs.existsSync(path.join(sDir, sid, "SKILL.md"))) {
          logError(
            `Skill '${sid}' is double-nested (${path.join(sDir, sid, "SKILL.md")}) and will NOT load!`
          );
          errors += 1;
        } else {
          logError(`Managed skill '${sid}' is missing SKILL.md in ${sDir}`);
          errors += 1;
        }
      }
    }
  }

  console.log("");
  logInfo(`Verification complete: errors=${errors}, warnings=${warnings}`);
  return errors > 0 ? 1 : 0;
}

function runUpdate(args) {
  if (args.includes("--self")) {
    return runSelfUpdate(args.filter((a) => a !== "--self"));
  }
  const opts = parseFlags(args, { allowSelection: true });
  if (opts.help) {
    console.log(
      "Usage: ./creator-kit update [--self] [--skill <id>] [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run]"
    );
    return 0;
  }
  const catalogue = getCatalogue();
  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = opts.skillsDir
    ? path.resolve(expandTilde(opts.skillsDir))
    : resolveSkillsDir(
        opts.scope,
        projectDir,
        opts.agent,
        catalogue.compatibility
      );
  if (!fs.existsSync(manifestPath(skillsDir))) {
    logInfo(`No Creator Kit manifest found in '${skillsDir}'. Nothing to update.`);
    return 0;
  }

  let targets = [];
  if (opts.mode === "skill" && opts.targetValue) {
    if (!isManagedSkill(skillsDir, opts.targetValue)) {
      logError(`Skill '${opts.targetValue}' is not managed by Creator Kit in '${skillsDir}'.`);
      return 1;
    }
    targets = [opts.targetValue];
  } else {
    targets = listManagedSkills(skillsDir);
  }

  if (targets.length === 0) {
    logInfo(`No managed skills installed in '${skillsDir}'.`);
    return 0;
  }

  for (const sid of targets) {
    logInfo(`Updating managed skill '${sid}'...`);
    const subArgs = [
      "--skill",
      sid,
      "--agent",
      opts.agent,
      "--scope",
      opts.scope,
      "--project-dir",
      projectDir,
      "--force",
    ];
    if (opts.dryRun) subArgs.push("--dry-run");
    const rc = runInstall(subArgs);
    if (rc !== 0) return rc;
  }
  return 0;
}

function runUninstall(args) {
  const opts = parseFlags(args, { allowSelection: true });
  if (opts.help) {
    console.log(
      "Usage: ./creator-kit uninstall [--all | --pack <name> | --skill <id>] [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run]"
    );
    return 0;
  }
  if (!opts.mode || (opts.mode !== "all" && opts.mode !== "skill" && opts.mode !== "pack")) {
    logError("Specify --all, --pack <name>, or --skill <id>.");
    return 1;
  }

  const catalogue = getCatalogue();
  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = opts.skillsDir
    ? path.resolve(expandTilde(opts.skillsDir))
    : resolveSkillsDir(
        opts.scope,
        projectDir,
        opts.agent,
        catalogue.compatibility
      );
  const legacyDir = resolveLegacySkillsDir(opts.scope, projectDir, opts.agent);

  let targets = [];
  if (opts.mode === "skill") {
    if (!isManagedSkill(skillsDir, opts.targetValue)) {
      logWarn(
        `Refusing to remove '${opts.targetValue}': not recorded as Creator Kit-managed in '${skillsDir}'.`
      );
      return 1;
    }
    targets = [opts.targetValue];
  } else if (opts.mode === "pack") {
    const packIds = new Set(
      catalogue.skills.skills.filter((s) => s.pack === opts.targetValue).map((s) => s.id)
    );
    targets = listManagedSkills(skillsDir).filter((id) => packIds.has(id));
  } else {
    targets = listManagedSkills(skillsDir);
  }

  if (targets.length === 0) {
    logInfo(`No Creator Kit-managed skills found in '${skillsDir}'.`);
    return 0;
  }

  let removed = 0;
  for (const sid of targets) {
    const destDir = path.join(skillsDir, sid);
    const legDest = legacyDir ? path.join(legacyDir, sid) : null;
    if (opts.dryRun) {
      logDry(`Would remove '${destDir}' and unregister '${sid}' from manifest`);
    } else {
      if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
      if (legDest && fs.existsSync(legDest)) fs.rmSync(legDest, { recursive: true, force: true });
      removeManagedSkillRecord(skillsDir, sid);
      logOk(`Uninstalled '${sid}' from ${skillsDir}`);
    }
    removed += 1;
  }
  logInfo(`Uninstall summary: removed=${removed} (unrelated skills untouched)`);
  return 0;
}

function runRepair(args) {
  const opts = parseFlags(args);
  if (opts.help) {
    console.log(
      "Usage: ./creator-kit repair [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run]"
    );
    return 0;
  }
  const catalogue = getCatalogue();
  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = resolveSkillsDir(opts.scope, projectDir, opts.agent, catalogue.compatibility);
  const legacyDir = resolveLegacySkillsDir(opts.scope, projectDir, opts.agent);
  const fallbackDirs = [
    legacyDir,
    opts.scope === "global" ? path.join(os.homedir(), ".agents", "skills") : path.join(projectDir, ".agents", "skills"),
  ];

  const managed = listManagedSkills(skillsDir);
  if (managed.length === 0) {
    logInfo(`No Creator Kit-managed skills recorded in '${skillsDir}'.`);
    return 0;
  }

  let fixed = 0;
  let removed = 0;
  let failed = 0;

  for (const sid of managed) {
    const state = checkSkillState(skillsDir, sid, legacyDir);
    if (state === "ok") continue;

    const catalogEntry = catalogue.skills.skills.find((s) => s.id === sid);
    if (!catalogEntry) {
      if (state === "missing-files") {
        if (opts.dryRun) {
          logDry(`Would prune stale manifest record '${sid}' (not in catalog and missing files)`);
        } else {
          removeManagedSkillRecord(skillsDir, sid);
          logOk(`Pruned stale manifest entry: ${sid}`);
        }
        removed += 1;
      }
      continue;
    }

    if (state === "symlink" || state === "double-nested" || state === "legacy-only") {
      if (opts.dryRun) {
        logDry(`Would materialize copy for '${sid}' (state=${state}) into '${path.join(skillsDir, sid)}'`);
        fixed += 1;
      } else if (materializeCopyFromFallback(skillsDir, sid, fallbackDirs)) {
        logOk(`Repaired '${sid}' (${state} -> copied SKILL.md)`);
        fixed += 1;
      } else {
        logWarn(`Could not repair '${sid}' locally; reinstalling...`);
        const rc = runInstall(["--skill", sid, "--agent", opts.agent, "--scope", opts.scope, "--project-dir", projectDir, "--force"]);
        if (rc === 0) fixed += 1;
        else failed += 1;
      }
      continue;
    }

    if (state === "missing-files") {
      logInfo(`Reinstalling missing managed skill '${sid}'...`);
      const subArgs = ["--skill", sid, "--agent", opts.agent, "--scope", opts.scope, "--project-dir", projectDir, "--force"];
      if (opts.dryRun) subArgs.push("--dry-run");
      const rc = runInstall(subArgs);
      if (rc === 0) fixed += 1;
      else failed += 1;
    }
  }

  logInfo(`Repair complete: fixed=${fixed}, pruned=${removed}, failed=${failed}`);
  return failed > 0 ? 1 : 0;
}

function runMcpSubcommand(args) {
  const action = args[0] || "list";
  const rest = args.slice(1);
  const catalogue = getCatalogue();
  const positional = [];
  const flagArgs = [];
  for (let i = 0; i < rest.length; i += 1) {
    const a = rest[i];
    if (a === "--agent" || a === "--scope" || a === "--project-dir") {
      flagArgs.push(a);
      if (i + 1 < rest.length) flagArgs.push(rest[++i]);
    } else if (a.startsWith("--") || a === "-h") {
      flagArgs.push(a);
    } else {
      positional.push(a);
    }
  }
  const opts = parseFlags(flagArgs);
  const projectDir = path.resolve(opts.projectDir);
  const cfgPath = resolveMcpConfigPath(opts.scope, projectDir, opts.agent, catalogue.compatibility);

  if (action === "--help" || action === "-h" || action === "help") {
    console.log(
      "Usage: ./creator-kit mcp <list|install <id>> [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run]"
    );
    return 0;
  }

  if (action === "list") {
    console.log(`\n${C.bold}${C.cyan}── CreatorKit Studio MCP Servers ──${C.reset}`);
    for (const s of catalogue.mcp.servers) {
      console.log(`  • ${s.id.padEnd(22)} ${s.name} — ${s.repository}`);
    }
    console.log(`\n  Target config (${opts.agent}, ${opts.scope}): ${cfgPath}`);
    return 0;
  }

  if (action === "install") {
    const target = positional[0];
    if (!target) {
      logError("Usage: ./creator-kit mcp install <server-id>");
      return 1;
    }
    const found = catalogue.mcp.servers.find((s) => s.id === target);
    if (!found) {
      logError(`MCP server '${target}' not found in catalog/mcp-servers.json.`);
      return 1;
    }
    if (opts.dryRun) {
      installMcpServerConfig(found, cfgPath, { dryRun: true, scope: opts.scope, projectDir });
      logDry(`Would merge '${found.id}' into '${cfgPath}'`);
      return 0;
    }
    installMcpServerConfig(found, cfgPath, { dryRun: false, scope: opts.scope, projectDir });
    logOk(`Configured MCP server '${found.name}' in ${cfgPath}`);
    return 0;
  }

  logError(`Unknown mcp action '${action}'. Expected list or install.`);
  return 1;
}

function runSelfUpdate(args = []) {
  let dryRun = false;
  let checkOnly = false;
  let ref = "";

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === "--dry-run") {
      dryRun = true;
    } else if (a === "--check") {
      checkOnly = true;
    } else if (a === "--ref") {
      ref = args[++i] || "";
      if (!ref) {
        logError("--ref requires a branch or tag name");
        return 1;
      }
    } else if (a === "--help" || a === "-h") {
      console.log(
        "Usage: ./creator-kit upgrade [--check] [--ref <branch|tag>] [--dry-run]\n" +
        "       ./creator-kit self-update [--check] [--ref <branch|tag>] [--dry-run]\n\n" +
        "Updates CreatorKit Studio directly from GitHub without re-installing:\n" +
        "  • Git checkout   -> runs 'git pull --ff-only origin <ref>'\n" +
        "  • Global install -> refreshes ~/.creator-kit via GitHub installer"
      );
      return 0;
    } else {
      logError(`Unknown option for self-update: ${a}`);
      return 1;
    }
  }

  const selfRoot = path.resolve(process.env.CREATOR_KIT_SELF_ROOT || REPO_ROOT);
  const info = getCreatorKitInfo(selfRoot);
  const targetRef = ref || process.env.CREATOR_KIT_REF || info.ref || "main";
  const repoSlug = process.env.CREATOR_KIT_REPO_SLUG || "imdevanshrajesh/creator-kit";
  const repoUrl = process.env.CREATOR_KIT_REPO_URL || `https://github.com/${repoSlug}`;

  logInfo(
    `CreatorKit Studio v${info.version} (${info.installType}${info.commit ? `, ${info.ref}@${info.commit}` : ""}) at ${selfRoot}`
  );

  if (fs.existsSync(path.join(selfRoot, ".git"))) {
    if (!commandExists("git")) {
      logError("'git' is required to update a git-cloned CreatorKit Studio directory.");
      return 1;
    }

    if (checkOnly) {
      logInfo(`Checking remote 'origin' (${targetRef})...`);
      const remoteRes = spawnSync("git", ["-C", selfRoot, "ls-remote", "origin", targetRef], {
        encoding: "utf8",
      });
      if (remoteRes.status !== 0) {
        logError(`Failed to query remote 'origin': ${(remoteRes.stderr || "").trim()}`);
        return 1;
      }
      const remoteSha = (remoteRes.stdout || "").split(/\s+/)[0] || "";
      const localRes = spawnSync("git", ["-C", selfRoot, "rev-parse", "HEAD"], { encoding: "utf8" });
      const localSha = (localRes.stdout || "").trim();
      if (!remoteSha) {
        logWarn(`Remote ref '${targetRef}' was not found on origin.`);
        return 1;
      }
      if (remoteSha === localSha) {
        logOk(`Already up to date (${localSha.slice(0, 7)}).`);
      } else {
        logInfo(`Update available: local=${localSha.slice(0, 7)} -> remote=${remoteSha.slice(0, 7)}`);
        logInfo("Run './creator-kit upgrade' to pull the latest changes.");
      }
      return 0;
    }

    if (dryRun) {
      logDry(`Would run: git -C '${selfRoot}' pull --ff-only origin ${targetRef}`);
      return 0;
    }

    const dirtyRes = spawnSync("git", ["-C", selfRoot, "status", "--porcelain"], { encoding: "utf8" });
    if (dirtyRes.status === 0 && dirtyRes.stdout.trim().length > 0) {
      logError(
        `Local git checkout '${selfRoot}' has uncommitted changes. Commit or stash them first before updating.`
      );
      return 1;
    }

    logInfo(`Updating CreatorKit Studio git checkout from origin/${targetRef}...`);
    const pullRes = spawnSync("git", ["-C", selfRoot, "pull", "--ff-only", "origin", targetRef], {
      stdio: "inherit",
    });
    if (pullRes.status !== 0) {
      logError("Fast-forward pull failed. Resolve git state and try again.");
      return pullRes.status || 1;
    }
    const updatedInfo = getCreatorKitInfo(selfRoot);
    logOk(`Updated CreatorKit Studio -> v${updatedInfo.version} (${updatedInfo.ref}@${updatedInfo.commit})`);
    return 0;
  }

  if (checkOnly) {
    if (!commandExists("git")) {
      logWarn("'git' not found; cannot check remote commit SHA without downloading.");
      return 0;
    }
    logInfo(`Checking GitHub (${repoSlug}@${targetRef})...`);
    const remoteRes = spawnSync("git", ["ls-remote", `${repoUrl}.git`, `refs/heads/${targetRef}`], {
      encoding: "utf8",
    });
    if (remoteRes.status !== 0) {
      logError(`Failed to query ${repoUrl}: ${(remoteRes.stderr || "").trim()}`);
      return 1;
    }
    const remoteSha = ((remoteRes.stdout || "").split(/\s+/)[0] || "").slice(0, 7);
    if (remoteSha && info.commit && remoteSha === info.commit) {
      logOk(`Standalone runtime is up to date (${info.commit}).`);
    } else if (remoteSha) {
      logInfo(`Latest on GitHub (${targetRef}): ${remoteSha} (installed: ${info.commit || "unknown"})`);
      logInfo("Run 'creator-kit upgrade' to update.");
    } else {
      logWarn(`Could not resolve remote ref '${targetRef}'.`);
    }
    return 0;
  }

  if (dryRun) {
    logDry(`Would update standalone CreatorKit Studio runtime at '${selfRoot}' from ${repoSlug}@${targetRef}`);
    return 0;
  }

  if (process.platform === "win32") {
    const cmd = `irm https://raw.githubusercontent.com/${repoSlug}/${targetRef}/install.ps1 | iex`;
    logInfo(`Updating standalone CreatorKit Studio from GitHub (${repoSlug}@${targetRef})...`);
    const res = spawnSync("powershell", ["-NoProfile", "-Command", cmd], {
      stdio: "inherit",
      env: {
        ...process.env,
        CREATOR_KIT_HOME: selfRoot,
        CREATOR_KIT_REF: targetRef,
        CREATOR_KIT_REPO_SLUG: repoSlug,
      },
    });
    return res.status || 0;
  }

  const installUrl = `https://raw.githubusercontent.com/${repoSlug}/${targetRef}/install.sh`;
  const cmd = `curl -fsSL "${installUrl}" | bash`;
  logInfo(`Updating standalone CreatorKit Studio from GitHub (${repoSlug}@${targetRef})...`);
  const res = spawnSync("bash", ["-c", cmd], {
    stdio: "inherit",
    env: {
      ...process.env,
      CREATOR_KIT_HOME: selfRoot,
      CREATOR_KIT_REF: targetRef,
      CREATOR_KIT_REPO_SLUG: repoSlug,
      CREATOR_KIT_REPO_URL: repoUrl,
    },
  });
  return res.status || 0;
}

function runSelfUninstall() {
  const installDir = process.env.CREATOR_KIT_HOME || path.join(os.homedir(), ".creator-kit");
  const binShim = path.join(
    process.env.CREATOR_KIT_BIN_DIR || path.join(os.homedir(), ".local", "bin"),
    "creator-kit"
  );
  if (fs.existsSync(binShim)) {
    fs.rmSync(binShim, { force: true });
    logOk(`Removed shim: ${binShim}`);
  }
  if (fs.existsSync(installDir)) {
    fs.rmSync(installDir, { recursive: true, force: true });
    logOk(`Removed Creator Kit CLI runtime: ${installDir}`);
  } else {
    logInfo(`No global Creator Kit CLI directory found at '${installDir}'.`);
  }
  return 0;
}

async function runDockerSandboxSubcommand(args) {
  const action = args[0] || "status";
  const rest = args.slice(1);
  const dryRun = rest.includes("--dry-run");

  if (action === "--help" || action === "-h" || action === "help") {
    console.log(`Usage: ./creator-kit docker-sandbox <install|verify|status> [--dry-run]`);
    return 0;
  }

  if (action === "status" || action === "verify") {
    const report = inspectDockerSandboxEnvironment();
    printDockerSandboxReport(report);
    if (action === "verify" && !report.sbxInstalled) {
      logWarn("Docker Sandboxes (sbx) is not installed on this machine.");
      return 1;
    }
    return 0;
  }

  if (action === "install") {
    const prompter = createPrompter();
    try {
      return await runDockerSandboxInstall({
        dryRun,
        confirmFn: async (q) => {
          const ans = (await prompter.ask(q, "N")).toLowerCase();
          return ans === "y" || ans === "yes";
        },
      });
    } finally {
      prompter.close();
    }
  }

  logError(`Unknown docker-sandbox action '${action}'. Expected 'install', 'verify', or 'status'.`);
  return 1;
}

function runPluginSubcommand(args) {
  const pluginsDir = path.join(REPO_ROOT, "plugins");
  const plugins = loadToolPlugins(pluginsDir);
  const action = args[0] || "list";
  const rest = args.slice(1);
  const dryRun = rest.includes("--dry-run");
  const positional = rest.filter((a) => !a.startsWith("--"));
  const osKey = detectPluginOS();

  if (action === "--help" || action === "-h" || action === "help") {
    console.log(`CreatorKit Studio — Tool Plugin Manager (shared with Go CLI in cmd/)

Usage:
  ./creator-kit plugin list
  ./creator-kit plugin info <plugin>
  ./creator-kit plugin run <plugin> <command> [--dry-run]
  ./creator-kit plugin install <name1,name2,...> [--dry-run]
  ./creator-kit plugin cleanup [--dry-run]
  ./creator-kit plugin clear-failed`);
    return 0;
  }

  if (action === "list") {
    console.log(`\n${C.bold}${C.cyan}── CreatorKit Studio Tool Plugins (${plugins.length}) ──${C.reset}`);
    for (const p of plugins) {
      const cmd = p.install?.[osKey] || "n/a";
      console.log(`  • ${p.id.padEnd(14)} ${p.name.padEnd(14)} [${p.type}] — ${p.description}`);
      console.log(`    ${C.dim}${osKey}: ${cmd}${C.reset}`);
    }
    return 0;
  }

  if (action === "info") {
    const target = positional[0];
    if (!target) {
      logError("Usage: ./creator-kit plugin info <plugin>");
      return 1;
    }
    const found = findToolPlugin(plugins, target);
    if (!found) {
      logError(`Tool plugin '${target}' not found in plugins/.`);
      return 1;
    }
    console.log(JSON.stringify(found, null, 2));
    return 0;
  }

  if (action === "run") {
    const [pluginName, commandName] = positional;
    if (!pluginName || !commandName) {
      logError("Usage: ./creator-kit plugin run <plugin> <command> [--dry-run]");
      return 1;
    }
    const found = findToolPlugin(plugins, pluginName);
    if (!found) {
      logError(`Tool plugin '${pluginName}' not found in plugins/.`);
      return 1;
    }
    const cmdStr = found.commands?.[commandName];
    if (!cmdStr) {
      logError(`Command '${commandName}' not found in plugin '${found.name}'.`);
      return 1;
    }
    return executeShellCommand(cmdStr, { dryRun });
  }

  if (action === "install") {
    let rawApps = "";
    const appsFlagIdx = rest.findIndex((a) => a === "--apps" || a === "-a");
    if (appsFlagIdx !== -1 && rest[appsFlagIdx + 1]) {
      rawApps = rest[appsFlagIdx + 1];
    } else if (positional.length > 0) {
      rawApps = positional.join(",");
    }
    const targets = rawApps
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (targets.length === 0) {
      logError("No app or plugin specified. Usage: ./creator-kit plugin install <name1,name2,...> [--dry-run]");
      return 1;
    }
    let failed = 0;
    for (const item of targets) {
      const plan = resolveInstallCommand(plugins, item, osKey);
      logInfo(`Installing ${plan.label} (${plan.source}) via: ${plan.command}`);
      const rc = executeShellCommand(plan.command, { dryRun });
      if (rc !== 0) {
        logError(`Failed to install '${item}' (exit ${rc}).`);
        if (!dryRun) {
          fs.appendFileSync(path.join(process.cwd(), "failed_installs.log"), `${item}\n`, "utf8");
        }
        failed += 1;
      } else if (!dryRun) {
        logOk(`Installed ${plan.label}`);
      }
    }
    return failed > 0 ? 1 : 0;
  }

  if (action === "cleanup") {
    const cmds = resolveCleanupCommands(osKey);
    for (const c of cmds) {
      const rc = executeShellCommand(c, { dryRun });
      if (rc !== 0) return rc;
    }
    if (!dryRun) logOk("System package cleanup completed.");
    return 0;
  }

  if (action === "clear-failed") {
    const logPath = path.join(process.cwd(), "failed_installs.log");
    if (fs.existsSync(logPath)) {
      fs.rmSync(logPath, { force: true });
      logOk("Cleared failed_installs.log.");
    } else {
      logInfo("No failed_installs.log found.");
    }
    return 0;
  }

  logError(`Unknown plugin action '${action}'. Expected list, info, run, install, cleanup, or clear-failed.`);
  return 1;
}

function createPrompter() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  const queue = [];
  const waiters = [];
  let closed = false;

  rl.on("line", (line) => {
    if (waiters.length > 0) {
      waiters.shift()(line);
    } else {
      queue.push(line);
    }
  });
  rl.on("close", () => {
    closed = true;
    while (waiters.length > 0) {
      waiters.shift()(null);
    }
  });

  async function ask(promptText, defaultVal = "") {
    const suffix = defaultVal ? ` [${defaultVal}]: ` : ": ";
    process.stderr.write(`${C.bold}${promptText}${suffix}${C.reset}`);
    let line;
    if (queue.length > 0) {
      line = queue.shift();
    } else if (closed) {
      line = null;
    } else {
      line = await new Promise((resolve) => waiters.push(resolve));
    }
    if (line === null) {
      process.stderr.write("\n");
      logInfo("Input closed. Exiting.");
      process.exit(0);
    }
    const trimmed = line.trim();
    return trimmed === "" && defaultVal !== "" ? defaultVal : trimmed;
  }

  function close() {
    rl.close();
  }

  return { ask, close };
}

function printBanner() {
  console.log("");
  console.log(`${C.cyan}┌──────────────────────────────────────────────────────────┐${C.reset}`);
  console.log(`${C.bold}${C.cyan}│                    CREATORKIT STUDIO                     │${C.reset}`);
  console.log(`${C.dim}│ Video • Skills • Plugins • MCP • Tools • Sandboxes • Web │${C.reset}`);
  console.log(`${C.cyan}└──────────────────────────────────────────────────────────┘${C.reset}`);
  console.log("");
}

async function promptScopeProjectAgent(prompter, catalogue, dryRunFlag) {
  console.error(`\n${C.bold}${C.cyan}Select Operation Scope${C.reset}`);
  console.error(`  ${C.bold}1)${C.reset} Global Install   ${C.dim}(default — install across your user profile)${C.reset}`);
  console.error(`  ${C.bold}2)${C.reset} Project Install  ${C.dim}(install inside a specific repository)${C.reset}\n`);

  let scope = "";
  while (!scope) {
    const choice = (await prompter.ask("Choose scope (1-2)", "1")).toLowerCase();
    if (choice === "1" || choice === "global") scope = "global";
    else if (choice === "2" || choice === "project") scope = "project";
    else logWarn(`Invalid choice '${choice}'. Enter 1 or 2.`);
  }

  let projectDir = process.cwd();
  if (scope === "project") {
    console.error(`\n${C.bold}${C.cyan}Select Project${C.reset}`);
    while (true) {
      const raw = await prompter.ask("Project directory path", process.cwd());
      const resolved = path.resolve(expandTilde(raw));
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        projectDir = resolved;
        break;
      }
      const ans = (
        await prompter.ask(`Directory '${resolved}' does not exist. Create it? (y/N)`, "N")
      ).toLowerCase();
      if (ans === "y" || ans === "yes") {
        if (dryRunFlag) {
          logDry(`Would create directory '${resolved}'`);
        } else {
          fs.mkdirSync(resolved, { recursive: true });
        }
        projectDir = resolved;
        break;
      }
      logWarn("Please enter an existing project directory.");
    }
  }

  console.error(`\n${C.bold}${C.cyan}Select Agent${C.reset}`);
  const agents = catalogue.compatibility.agents;
  const order = ["antigravity", "codex", "opencode", "claude-code"];
  order.forEach((id, idx) => {
    const info = agents[id];
    const dir = scope === "global" ? info.global_skills_dir : info.project_skills_dir;
    console.error(
      `  ${C.bold}${idx + 1})${C.reset} ${info.name.padEnd(32)} ${C.dim}(${dir})${C.reset}`
    );
  });
  console.error("");

  let agent = "";
  while (!agent) {
    const aChoice = (await prompter.ask("Choose agent (1-4)", "1")).toLowerCase();
    if (aChoice === "1" || aChoice === "antigravity") agent = "antigravity";
    else if (aChoice === "2" || aChoice === "codex") agent = "codex";
    else if (aChoice === "3" || aChoice === "opencode") agent = "opencode";
    else if (aChoice === "4" || aChoice === "claude" || aChoice === "claude-code") agent = "claude-code";
    else logWarn(`Invalid choice '${aChoice}'. Enter 1-4.`);
  }

  return { scope, projectDir, agent };
}

async function runSkillsWizard(prompter, catalogue, dryRunFlag) {
  const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRunFlag);
  const targetDir = resolveSkillsDir(scope, projectDir, agent, catalogue.compatibility);
  const skills = catalogue.skills.skills;

  console.error(`\n${C.bold}${C.cyan}Select Skills${C.reset}`);
  console.error(`  ${C.bold}1)${C.reset} All verified skills  ${C.dim}(recommended full stack)${C.reset}`);
  console.error(
    `  ${C.bold}2)${C.reset} By category          ${C.dim}(video, planning, design, engineering, security, documentation, animation)${C.reset}`
  );
  console.error(`  ${C.bold}3)${C.reset} Pick specific skills ${C.dim}(choose one or more by number or ID)${C.reset}\n`);

  let selMode = "";
  let selVal = "";
  while (!selMode) {
    const mChoice = (await prompter.ask("Choose skill selection mode (1-3)", "1")).toLowerCase();
    if (mChoice === "1" || mChoice === "all") {
      selMode = "all";
    } else if (mChoice === "2" || mChoice === "category") {
      const order = ["video", "planning", "design", "engineering", "security", "documentation", "animation"];
      const counts = {};
      const verified = {};
      for (const s of skills) {
        counts[s.category] = (counts[s.category] || 0) + 1;
        if (s.status === "verified") verified[s.category] = (verified[s.category] || 0) + 1;
      }
      const cats = [
        ...order.filter((c) => counts[c]),
        ...Object.keys(counts)
          .filter((c) => !order.includes(c))
          .sort(),
      ];
      console.error(`\n${C.bold}Available Categories:${C.reset}`);
      cats.forEach((cat, idx) => {
        console.error(
          `  ${C.bold}${String(idx + 1).padStart(2)})${C.reset} ${cat.padEnd(14)} ${C.dim}(${verified[cat] || 0}/${counts[cat]} verified)${C.reset}`
        );
      });
      console.error("");
      while (!selVal) {
        const ci = (await prompter.ask("Choose category number or name")).toLowerCase();
        const idx = Number(ci);
        if (Number.isInteger(idx) && idx >= 1 && idx <= cats.length) {
          selVal = cats[idx - 1];
        } else if (cats.includes(ci)) {
          selVal = ci;
        } else {
          logWarn(`Unknown category '${ci}'. Try again.`);
        }
      }
      selMode = "category";
    } else if (mChoice === "3" || mChoice === "skill" || mChoice === "skills") {
      console.error(`\n${C.bold}Available Skills:${C.reset}`);
      skills.forEach((s, idx) => {
        const tag = s.install_method === "local-copy" ? " [custom]" : "";
        console.error(
          `  ${C.bold}${String(idx + 1).padStart(2)})${C.reset} ${s.id.padEnd(30)} ${C.dim}(${s.name} — ${s.category}${tag})${C.reset}`
        );
      });
      console.error("");
      while (!selVal) {
        const rawPicks = await prompter.ask("Enter skill numbers or IDs (comma or space separated)");
        const tokens = rawPicks.split(/[\s,]+/).filter(Boolean);
        const picked = [];
        let valid = tokens.length > 0;
        for (const tok of tokens) {
          const num = Number(tok);
          if (Number.isInteger(num) && num >= 1 && num <= skills.length) {
            const sid = skills[num - 1].id;
            if (!picked.includes(sid)) picked.push(sid);
          } else if (skills.some((s) => s.id === tok)) {
            if (!picked.includes(tok)) picked.push(tok);
          } else {
            logWarn(`Unknown skill selection: ${tok}`);
            valid = false;
            break;
          }
        }
        if (valid) selVal = picked.join(" ");
      }
      selMode = "skills";
    } else {
      logWarn(`Invalid choice '${mChoice}'. Enter 1-3.`);
    }
  }

  console.log(`\n${C.bold}${C.cyan}── Installation Plan ──${C.reset}`);
  console.log(`  Operation  : ${scope === "global" ? "Global Install" : "Project Install"}`);
  if (scope === "project") console.log(`  Project    : ${projectDir}`);
  console.log(`  Agent      : ${agent}`);
  console.log(`  Target Dir : ${targetDir}`);
  console.log(`  Skills     : ${selMode}${selVal ? ` (${selVal})` : ""}\n`);

  let runDry = dryRunFlag;
  if (!runDry) {
    const actionAns = (
      await prompter.ask("Proceed with [I]nstall, [D]ry-run preview, or [C]ancel?", "I")
    ).toLowerCase();
    if (actionAns === "i" || actionAns === "install" || actionAns === "y" || actionAns === "yes") {
      runDry = false;
    } else if (actionAns === "d" || actionAns === "dry" || actionAns === "dry-run") {
      runDry = true;
    } else {
      logInfo("Installation cancelled.");
      return 0;
    }
  }

  console.log(`\n${C.bold}${C.cyan}── Installation ──${C.reset}`);
  const baseArgs = ["--agent", agent, "--scope", scope, "--project-dir", projectDir];
  if (runDry) baseArgs.push("--dry-run");

  let installRc = 0;
  if (selMode === "all") {
    installRc = runInstall(["--all", ...baseArgs]);
  } else if (selMode === "category") {
    installRc = runInstall(["--category", selVal, ...baseArgs]);
  } else {
    for (const sid of selVal.split(" ")) {
      const rc = runInstall(["--skill", sid, ...baseArgs]);
      if (rc !== 0) installRc = rc;
    }
  }

  console.log(`\n${C.bold}${C.cyan}── Verify Compatibility ──${C.reset}`);
  const verifyRc = runVerify(["--agent", agent, "--scope", scope, "--project-dir", projectDir]);

  console.log(`\n${C.bold}${C.green}── Ready to Use ──${C.reset}`);
  if (runDry) {
    logOk("Dry-run preview complete. Re-run ./creator-kit without --dry-run to apply.");
    return 0;
  }
  if (installRc === 0 && verifyRc === 0) {
    logOk("Installation and compatibility verification succeeded!");
    logInfo(`Skills location : ${targetDir}`);
    logInfo(`Update anytime  : ./creator-kit update --agent ${agent} --scope ${scope}`);
    return 0;
  }
  logWarn(`Completed with warnings/errors (install_rc=${installRc}, verify_rc=${verifyRc}).`);
  return 1;
}

async function runInteractive(dryRunFlag) {
  const prompter = createPrompter();
  const catalogue = getCatalogue();
  try {
    printBanner();
    if (dryRunFlag) {
      logInfo("Running in DRY-RUN mode (no files will be modified).\n");
    }

    console.error(`${C.bold}${C.cyan}CreatorKit Studio Environment${C.reset}`);
    console.error(`  ${C.bold}1.${C.reset} Skills                 ${C.dim}(Install Agent Skills — global or project)${C.reset}`);
    console.error(`  ${C.bold}2.${C.reset} MCP Integrations       ${C.dim}(Chrome DevTools, Playwright, Official Blender MCP)${C.reset}`);
    console.error(`  ${C.bold}3.${C.reset} Development Tools      ${C.dim}(Security scanners, linters, Playwright, libs)${C.reset}`);
    console.error(`  ${C.bold}4.${C.reset} Docker Sandboxes       ${C.dim}(Install or verify official sbx CLI)${C.reset}`);
    console.error(`  ${C.bold}5.${C.reset} Applications Catalogue ${C.dim}(Browse curated official desktop & web apps)${C.reset}`);
    console.error(`  ${C.bold}6.${C.reset} Manage Installations   ${C.dim}(Update or uninstall Creator Kit-managed skills)${C.reset}`);
    console.error(`  ${C.bold}7.${C.reset} Verify Environment     ${C.dim}(Check dependencies, catalogs & skills)${C.reset}`);
    console.error(`  ${C.bold}8.${C.reset} Documentation          ${C.dim}(View local docs & skills guides)${C.reset}`);
    console.error(`  ${C.bold}9.${C.reset} Tool Plugins (OneApp)  ${C.dim}(List & run cross-platform system tool YAML plugins)${C.reset}`);
    console.error(`  ${C.bold}0.${C.reset} Exit\n`);

    const choice = (await prompter.ask("Select an option (0-9)", "1")).toLowerCase();

    if (choice === "0" || choice === "q" || choice === "exit") {
      logInfo("Goodbye.");
      return 0;
    }

    if (choice === "1" || choice === "skills") {
      return await runSkillsWizard(prompter, catalogue, dryRunFlag);
    }

    if (choice === "2" || choice === "mcp") {
      console.log(`\n${C.bold}${C.cyan}── MCP Integrations ──${C.reset}`);
      for (const s of catalogue.mcp.servers) {
        console.log(`\n  ${C.bold}${s.name}${C.reset} (${s.id})`);
        console.log(`  Repo   : ${s.repository}`);
        console.log(`  Config : ${JSON.stringify(s.mcp_config)}`);
        if (s.setup_steps) {
          s.setup_steps.forEach((step, i) => console.log(`    ${i + 1}. ${step}`));
        }
      }
      console.log(`\n  Antigravity config paths: .agents/mcp_config.json (project) | ~/.gemini/config/mcp_config.json (global)`);
      return 0;
    }

    if (choice === "3" || choice === "tools") {
      console.log(`\n${C.bold}${C.cyan}── Development & Security Tools ──${C.reset}`);
      for (const t of catalogue.tools.tools) {
        const cmd = t.install_macos || t.install_windows || t.install_linux || "See catalog/tools.json";
        console.log(`  - ${t.name.padEnd(28)} [${t.category}] -> ${cmd}`);
      }
      console.log(`\n  macOS security stack helper: ./tools/security/install-security-tools.sh`);
      return 0;
    }

    if (choice === "4" || choice === "docker-sandbox" || choice === "sbx") {
      console.log("");
      return await runDockerSandboxInstall({
        dryRun: dryRunFlag,
        confirmFn: async (q) => {
          const ans = (await prompter.ask(q, "N")).toLowerCase();
          return ans === "y" || ans === "yes";
        },
      });
    }

    if (choice === "5" || choice === "apps" || choice === "applications") {
      console.log(`\n${C.bold}${C.cyan}── Applications Directory (Reference Only) ──${C.reset}`);
      for (const cat of catalogue.applications.categories) {
        console.log(`\n  ${C.bold}${cat}${C.reset}`);
        const apps = catalogue.applications.applications.filter((a) => a.category === cat);
        for (const a of apps) {
          console.log(`    • ${a.name.padEnd(22)} [${a.platforms.join(", ")}] -> ${a.url}`);
        }
      }
      console.log(`\n  Install skills or browse playbooks in the interactive TUI: ./creator-kit`);
      return 0;
    }

    if (choice === "6" || choice === "manage") {
      const action = (await prompter.ask("Choose [U]pdate or [R]emove (uninstall) managed skills", "U")).toLowerCase();
      const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRunFlag);
      if (action === "r" || action === "remove" || action === "uninstall") {
        const targetDir = resolveSkillsDir(scope, projectDir, agent, catalogue.compatibility);
        const confirm = (
          await prompter.ask(`Remove all Creator Kit-managed skills in '${targetDir}'? (y/N)`, "N")
        ).toLowerCase();
        if (confirm === "y" || confirm === "yes") {
          const rmArgs = ["--all", "--agent", agent, "--scope", scope, "--project-dir", projectDir];
          if (dryRunFlag) rmArgs.push("--dry-run");
          return runUninstall(rmArgs);
        }
        logInfo("Uninstall cancelled.");
        return 0;
      }
      const uArgs = ["--agent", agent, "--scope", scope, "--project-dir", projectDir];
      if (dryRunFlag) uArgs.push("--dry-run");
      const rc = runUpdate(uArgs);
      if (rc !== 0) return rc;
      return runVerify(["--agent", agent, "--scope", scope, "--project-dir", projectDir]);
    }

    if (choice === "7" || choice === "verify") {
      const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRunFlag);
      return runVerify(["--agent", agent, "--scope", scope, "--project-dir", projectDir]);
    }

    if (choice === "8" || choice === "docs") {
      console.log(`\n${C.bold}${C.cyan}── CreatorKit Studio Documentation ──${C.reset}`);
      console.log("  • README.md                -> Complete guide, skill matrix & playbooks");
      console.log("  • docs/skills-guide.md     -> How to use every skill & pro pairings");
      console.log("  • docs/skills-catalog.md   -> Complete curated skills reference");
      console.log("  • AGENTS.md                -> Global agent rules & 10-stage video pipeline");
      console.log("  • docs/architecture.md     -> Ecosystem architecture & shared catalogue");
      console.log("  • docs/installation.md     -> Global & project installation guide");
      console.log("  • docs/docker-sandboxes.md -> Docker Sandboxes (sbx) setup & OS requirements");
      console.log("  • docs/compatibility.md    -> Supported agents (Antigravity, Codex, OpenCode, Claude Code)");
      console.log("  • docs/security.md         -> Security scanners & sandboxing policies");
      return 0;
    }

    if (choice === "9" || choice === "plugin" || choice === "plugins") {
      return runPluginSubcommand(["list"]);
    }

    logWarn(`Invalid choice '${choice}'.`);
    return 1;
  } finally {
    prompter.close();
  }
}

function runPrefsSubcommand(args) {
  const jsonOut = args.includes("--json");
  const clean = args.filter((a) => a !== "--json");
  const action = clean[0] && !clean[0].startsWith("--") ? clean[0] : "show";
  const catalogue = getCatalogue();

  if (action === "help" || clean.includes("--help") || clean.includes("-h")) {
    console.log(
      "Usage: ./creator-kit prefs [show | set --agent <id> --scope <global|project> [--project-dir <path>] [--custom-skills-dir <path>] | reset] [--json]"
    );
    return 0;
  }

  if (action === "reset") {
    const removed = resetPreferences();
    if (jsonOut) {
      console.log(JSON.stringify({ reset: true, removed }, null, 2));
    } else {
      logOk(removed ? "Preferences reset." : "No saved preferences file found.");
    }
    return 0;
  }

  if (action === "set") {
    let agent;
    let scope;
    let projectDir;
    let customSkillsDir;
    for (let i = 1; i < clean.length; i += 1) {
      const a = clean[i];
      if (a === "--agent") agent = clean[++i] || "";
      else if (a === "--scope") scope = clean[++i] || "";
      else if (a === "--project-dir") projectDir = path.resolve(expandTilde(clean[++i] || ""));
      else if (a === "--custom-skills-dir") customSkillsDir = clean[++i] || "";
      else {
        logError(`Unknown option for prefs set: ${a}`);
        return 1;
      }
    }
    const updates = { first_run_completed: true };
    if (agent) updates.default_agent = agent;
    if (scope) updates.default_scope = scope;
    if (projectDir !== undefined) updates.default_project_dir = projectDir;
    if (customSkillsDir !== undefined) updates.custom_skills_dir = customSkillsDir;
    const saved = savePreferences(updates);
    if (jsonOut) {
      console.log(JSON.stringify({ path: saved.path, preferences: saved.data }, null, 2));
    } else {
      logOk(`Saved preferences -> ${saved.path}`);
    }
    return 0;
  }

  const loaded = loadPreferences();
  const effectiveProject = loaded.data.default_project_dir || process.cwd();
  const skillsDir =
    loaded.data.custom_skills_dir ||
    resolveSkillsDir(
      loaded.data.default_scope,
      effectiveProject,
      loaded.data.default_agent,
      catalogue.compatibility
    );
  const mcpConfigPath = resolveMcpConfigPath(
    loaded.data.default_scope,
    effectiveProject,
    loaded.data.default_agent,
    catalogue.compatibility
  );

  if (jsonOut) {
    console.log(
      JSON.stringify(
        {
          exists: loaded.exists,
          path: loaded.path,
          preferences: loaded.data,
          resolved: {
            agent: loaded.data.default_agent,
            scope: loaded.data.default_scope,
            projectDir: effectiveProject,
            skillsDir,
            mcpConfigPath,
          },
        },
        null,
        2
      )
    );
    return 0;
  }

  console.log(`\n${C.bold}${C.cyan}── CreatorKit Studio Preferences ──${C.reset}`);
  console.log(`  Prefs File   : ${loaded.path} (${loaded.exists ? "saved" : "defaults"})`);
  console.log(`  First Setup  : ${loaded.data.first_run_completed ? "completed" : "pending"}`);
  console.log(`  Agent        : ${loaded.data.default_agent}`);
  console.log(`  Scope        : ${loaded.data.default_scope}`);
  console.log(`  Skills Dir   : ${skillsDir}`);
  console.log(`  MCP Config   : ${mcpConfigPath}`);
  return 0;
}

function runCatalogSubcommand(args) {
  let query = "";
  let pack = "";
  let category = "";
  let showMcps = false;
  let showTools = false;
  let showPlaybooks = false;
  let jsonOut = false;

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === "--query" || a === "-q") query = args[++i] || "";
    else if (a === "--pack") pack = args[++i] || "";
    else if (a === "--category") category = args[++i] || "";
    else if (a === "--mcps") showMcps = true;
    else if (a === "--tools") showTools = true;
    else if (a === "--playbooks") showPlaybooks = true;
    else if (a === "--json") jsonOut = true;
    else if (a === "--help" || a === "-h") {
      console.log(
        "Usage: ./creator-kit catalog [--query <text>] [--pack <id>] [--category <name>] [--mcps] [--tools] [--playbooks] [--json]"
      );
      return 0;
    } else if (!a.startsWith("-") && !query) {
      query = a;
    } else {
      logError(`Unknown option for catalog: ${a}`);
      return 1;
    }
  }

  const catalogue = getCatalogue();
  const res = searchCatalog(catalogue, { query, pack, category });
  const playbooks = query
    ? PLAYBOOKS.filter((pb) =>
        `${pb.title} ${pb.pack} ${pb.when} ${pb.sequence.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase())
      )
    : PLAYBOOKS;

  if (jsonOut) {
    console.log(
      JSON.stringify(
        {
          query,
          packs: res.packs.map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            when_to_use: p.when_to_use,
            tags: p.tags,
            recommended_mcps: p.recommended_mcps,
          })),
          skills: res.skills.map((s) => ({
            id: s.id,
            name: s.name,
            pack: s.pack,
            category: s.category,
            status: s.status,
            purpose: s.purpose,
            when_to_use: s.when_to_use,
            tags: s.tags,
          })),
          mcps: res.mcps.map((m) => ({
            id: m.id,
            name: m.name,
            category: m.category,
            description: m.description,
            when_to_use: m.when_to_use,
            tags: m.tags,
            pairs_with_skills: m.pairs_with_skills,
          })),
          tools: res.tools.map((t) => ({
            id: t.id,
            name: t.name,
            category: t.category,
            description: t.description,
            when_to_use: t.when_to_use,
            tags: t.tags,
          })),
          playbooks,
        },
        null,
        2
      )
    );
    return 0;
  }

  if (showPlaybooks) {
    console.log(`\n${C.bold}${C.cyan}── Skill Playbooks (${playbooks.length}) ──${C.reset}`);
    for (const pb of playbooks) {
      console.log(`  • ${pb.title} [${pb.pack}]`);
      console.log(`    ${C.dim}${pb.when}${C.reset}`);
    }
    return 0;
  }

  if (showMcps) {
    console.log(`\n${C.bold}${C.cyan}── MCP Servers (${res.mcps.length}) ──${C.reset}`);
    for (const m of res.mcps) {
      console.log(`  • ${m.id.padEnd(24)} ${m.description}`);
      console.log(`    ${C.dim}When: ${m.when_to_use}${C.reset}`);
    }
    if (!showTools) return 0;
  }

  if (showTools) {
    console.log(`\n${C.bold}${C.cyan}── Tools (${res.tools.length}) ──${C.reset}`);
    for (const t of res.tools) {
      console.log(`  • ${t.id.padEnd(20)} [${t.category}] ${t.description}`);
    }
    return 0;
  }

  console.log(`\n${C.bold}${C.cyan}── Packs (${res.packs.length}) ──${C.reset}`);
  for (const p of res.packs.slice(0, 20)) {
    console.log(`  • ${p.id.padEnd(18)} ${p.description}`);
  }
  console.log(`\n${C.bold}${C.cyan}── Matching Skills (${res.skills.length}) ──${C.reset}`);
  for (const s of res.skills.slice(0, 30)) {
    console.log(`  • ${s.id.padEnd(32)} [${s.pack}] ${s.purpose}`);
  }
  return 0;
}

function runRecommendSubcommand(args) {
  const prefs = loadPreferences().data;
  let projectDir = process.cwd();
  let query = "";
  let agent = prefs.default_agent || "antigravity";
  let scope = prefs.default_scope || "global";
  let autoInstall = false;
  let dryRun = false;
  let jsonOut = false;

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === "--project-dir") projectDir = path.resolve(expandTilde(args[++i] || "."));
    else if (a === "--query" || a === "-q") query = args[++i] || "";
    else if (a === "--agent") agent = args[++i] || agent;
    else if (a === "--scope") scope = args[++i] || scope;
    else if (a === "--install") autoInstall = true;
    else if (a === "--dry-run") dryRun = true;
    else if (a === "--json") jsonOut = true;
    else if (a === "--help" || a === "-h") {
      console.log(
        "Usage: ./creator-kit recommend [--project-dir <path>] [--query <task>] [--agent <id>] [--scope <global|project>] [--install] [--dry-run] [--json]"
      );
      return 0;
    } else if (!a.startsWith("-") && !query) {
      query = a;
    } else {
      logError(`Unknown option for recommend: ${a}`);
      return 1;
    }
  }

  const catalogue = getCatalogue();
  const skillsDir = resolveSkillsDir(scope, projectDir, agent, catalogue.compatibility);
  const legacyDir = resolveLegacySkillsDir(scope, projectDir, agent);
  const mcpPath = resolveMcpConfigPath(scope, projectDir, agent, catalogue.compatibility);

  const rec = recommendForProject(catalogue, {
    projectDir,
    query,
    agent,
    scope,
    skillsDir,
    legacyDir,
    mcpPath,
    playbooks: PLAYBOOKS,
  });

  if (autoInstall && rec.missingSkillIds.length > 0) {
    const installArgs = [
      "--skill",
      rec.missingSkillIds.join(","),
      "--agent",
      agent,
      "--scope",
      scope,
      "--project-dir",
      projectDir,
    ];
    if (dryRun) installArgs.push("--dry-run");
    const rc = runInstall(installArgs);
    const refreshed = recommendForProject(catalogue, {
      projectDir,
      query,
      agent,
      scope,
      skillsDir,
      legacyDir,
      mcpPath,
      playbooks: PLAYBOOKS,
    });
    if (jsonOut) {
      console.log(JSON.stringify({ ...refreshed, autoInstalled: rc === 0 && !dryRun, dryRun }, null, 2));
    }
    return rc;
  }

  if (jsonOut) {
    console.log(JSON.stringify(rec, null, 2));
    return 0;
  }

  console.log(`\n${C.bold}${C.cyan}── CreatorKit Recommendations (${agent}, ${scope}) ──${C.reset}`);
  console.log(`  Project : ${rec.project.projectDir}`);
  console.log(`  Signals : ${rec.project.signals.join(", ") || "none"}`);
  console.log(`\n  ${C.bold}Execution Plan (${rec.recommendedSkills.length} skills):${C.reset}`);
  for (const step of rec.executionPlan.steps) {
    const mark =
      step.status === "installed"
        ? `${C.green}● ready (installed)${C.reset}`
        : `${C.yellow}○ needs install    ${C.reset}`;
    console.log(`    ${step.order}. ${mark} ${step.skillId.padEnd(32)} [${step.pack}] -> ${step.skillMdPath}`);
  }
  if (rec.recommendedPlaybooks.length > 0) {
    console.log(`\n  ${C.bold}Suggested Playbook Order:${C.reset}`);
    for (const pb of rec.recommendedPlaybooks) {
      console.log(`    • ${pb.title} (${pb.pack})`);
    }
  }
  if (rec.recommendedMcps.length > 0) {
    console.log(`\n  ${C.bold}Recommended MCPs (${rec.recommendedMcps.length}):${C.reset}`);
    for (const m of rec.recommendedMcps) {
      const mark = m.configured ? `${C.green}● configured${C.reset}` : `${C.dim}○ available ${C.reset}`;
      console.log(`    ${mark} ${m.id.padEnd(24)} ${m.description}`);
    }
  }
  if (rec.installCommand) {
    console.log(`\n  ${C.bold}Install missing skills:${C.reset} ${rec.installCommand}`);
  } else {
    console.log(`\n  ${C.green}All recommended skills are already installed and ready to run.${C.reset}`);
  }
  return 0;
}

async function runSetupSubcommand(args) {
  const dryRun = args.includes("--dry-run");
  const catalogue = getCatalogue();
  if (process.stdin.isTTY && process.stdout.isTTY && process.env.CREATOR_KIT_PLAIN_CLI !== "1") {
    return await runTui({
      repoRoot: REPO_ROOT,
      catalogue,
      initialDryRun: dryRun,
      forceSetup: true,
      actions: {
        runInstall,
        runVerify,
        runUpdate,
        runUninstall,
        runRepair,
        runPluginSubcommand,
        runSelfUpdate,
      },
    });
  }
  const prompter = createPrompter();
  try {
    const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRun);
    const installAuto = (
      await prompter.ask("Install CreatorKit Autopilot skills (auto-discovery)? (Y/n)", "Y")
    ).toLowerCase();
    const wantAuto = installAuto !== "n" && installAuto !== "no";
    if (!dryRun) {
      savePreferences({
        first_run_completed: true,
        default_agent: agent,
        default_scope: scope,
        default_project_dir: scope === "project" ? projectDir : "",
        auto_discovery_installed: wantAuto,
      });
      logOk(`Saved setup defaults (${agent}, ${scope})`);
    }
    if (wantAuto) {
      const iArgs = ["--pack", "autopilot", "--agent", agent, "--scope", scope, "--project-dir", projectDir];
      if (dryRun) iArgs.push("--dry-run");
      return runInstall(iArgs);
    }
    return 0;
  } finally {
    prompter.close();
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length > 0) {
    const cmd = argv[0];
    if (cmd === "--help" || cmd === "-h" || cmd === "help") {
      usage();
      process.exit(0);
    }
    if (cmd === "tui") {
      const catalogue = getCatalogue();
      process.exit(
        await runTui({
          repoRoot: REPO_ROOT,
          catalogue,
          initialDryRun: argv.includes("--dry-run"),
          skipSetup: argv.includes("--skip-setup") || process.env.CREATOR_KIT_SKIP_SETUP === "1",
          forceSetup: argv.includes("--setup"),
          actions: {
            runInstall,
            runVerify,
            runUpdate,
            runUninstall,
            runRepair,
            runPluginSubcommand,
            runSelfUpdate,
          },
        })
      );
    }
    if (cmd === "setup") process.exit(await runSetupSubcommand(argv.slice(1)));
    if (cmd === "prefs") process.exit(runPrefsSubcommand(argv.slice(1)));
    if (cmd === "catalog") process.exit(runCatalogSubcommand(argv.slice(1)));
    if (cmd === "recommend") process.exit(runRecommendSubcommand(argv.slice(1)));
    if (cmd === "--dry-run") {
      if (argv.length > 1) {
        logError(`Unexpected argument after --dry-run: ${argv[1]}`);
        usage();
        process.exit(1);
      }
      process.exit(await runInteractive(true));
    }
    if (cmd === "install") process.exit(runInstall(argv.slice(1)));
    if (cmd === "verify") process.exit(runVerify(argv.slice(1)));
    if (cmd === "repair") process.exit(runRepair(argv.slice(1)));
    if (cmd === "update") process.exit(runUpdate(argv.slice(1)));
    if (cmd === "uninstall") process.exit(runUninstall(argv.slice(1)));
    if (cmd === "mcp") process.exit(runMcpSubcommand(argv.slice(1)));
    if (cmd === "docker-sandbox") process.exit(await runDockerSandboxSubcommand(argv.slice(1)));
    if (cmd === "plugin" || cmd === "plugins") process.exit(runPluginSubcommand(argv.slice(1)));
    if (cmd === "self-update" || cmd === "upgrade") process.exit(runSelfUpdate(argv.slice(1)));
    if (cmd === "self-uninstall") process.exit(runSelfUninstall());

    logError(`Unknown option or subcommand: ${cmd}`);
    usage();
    process.exit(1);
  }

  if (process.stdin.isTTY && process.stdout.isTTY && process.env.CREATOR_KIT_PLAIN_CLI !== "1") {
    const catalogue = getCatalogue();
    process.exit(
      await runTui({
        repoRoot: REPO_ROOT,
        catalogue,
        skipSetup: process.env.CREATOR_KIT_SKIP_SETUP === "1",
        actions: {
          runInstall,
          runVerify,
          runUpdate,
          runUninstall,
          runRepair,
          runPluginSubcommand,
          runSelfUpdate,
        },
      })
    );
  }

  process.exit(await runInteractive(false));
}

main();
