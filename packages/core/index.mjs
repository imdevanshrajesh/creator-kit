import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function commandPath(bin) {
  const probe = process.platform === "win32" ? "where" : "which";
  const res = spawnSync(probe, [bin], { encoding: "utf8", shell: false });
  if (res.status !== 0) return "";
  return (res.stdout || "").split(/\r?\n/)[0].trim();
}

export function commandExists(bin) {
  return Boolean(commandPath(bin));
}

export function commandExistsFast(bin) {
  if (!bin) return false;
  if (process.platform === "win32") {
    return commandExists(bin);
  }
  const hasSlash = bin.includes("/");
  if (hasSlash) {
    try {
      fs.accessSync(bin, fs.constants.X_OK);
      return !fs.statSync(bin).isDirectory();
    } catch {
      return false;
    }
  }
  const pathDirs = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  for (const dir of pathDirs) {
    const candidate = path.join(dir, bin);
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      if (!fs.statSync(candidate).isDirectory()) return true;
    } catch {
      // continue scanning PATH
    }
  }
  return false;
}

export function manifestPath(skillsDir) {
  return path.join(skillsDir, ".creator-kit-manifest.json");
}

export function loadManifest(skillsDir) {
  const mp = manifestPath(skillsDir);
  const fallback = {
    schema_version: "1.0.0",
    managed_by: "creator-kit",
    installed_skills: {},
  };
  if (!fs.existsSync(mp)) return fallback;
  try {
    const parsed = JSON.parse(fs.readFileSync(mp, "utf8"));
    if (parsed && typeof parsed === "object") {
      return {
        ...fallback,
        ...parsed,
        installed_skills: parsed.installed_skills || {},
      };
    }
  } catch {
    // ignore invalid manifest
  }
  return fallback;
}

export function isManagedSkill(skillsDir, skillId) {
  const m = loadManifest(skillsDir);
  return Object.prototype.hasOwnProperty.call(m.installed_skills, skillId);
}

export function recordManagedSkill(skillsDir, skillId, sourceRef, method, scope, agent) {
  const m = loadManifest(skillsDir);
  m.installed_skills[skillId] = {
    source: sourceRef,
    install_method: method,
    scope,
    agent,
    updated_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  };
  fs.mkdirSync(skillsDir, { recursive: true });
  fs.writeFileSync(manifestPath(skillsDir), `${JSON.stringify(m, null, 2)}\n`, "utf8");
}

export function removeManagedSkillRecord(skillsDir, skillId) {
  const mp = manifestPath(skillsDir);
  if (!fs.existsSync(mp)) return;
  const m = loadManifest(skillsDir);
  delete m.installed_skills[skillId];
  fs.writeFileSync(mp, `${JSON.stringify(m, null, 2)}\n`, "utf8");
}

export function listManagedSkills(skillsDir) {
  return Object.keys(loadManifest(skillsDir).installed_skills).sort();
}

export function checkSkillState(skillsDir, skillId, legacyDir = null, manifest = null) {
  const destDir = path.join(skillsDir, skillId);
  const skillMd = path.join(destDir, "SKILL.md");
  const nestedMd = path.join(destDir, skillId, "SKILL.md");
  const legMd = legacyDir ? path.join(legacyDir, skillId, "SKILL.md") : null;

  let isSymlink = false;
  try {
    isSymlink = fs.lstatSync(destDir).isSymbolicLink();
  } catch {
    isSymlink = false;
  }

  if (fs.existsSync(skillMd)) {
    return isSymlink ? "symlink" : "ok";
  }
  if (fs.existsSync(nestedMd)) return "double-nested";
  if (legMd && fs.existsSync(legMd)) return "legacy-only";
  const managed = manifest
    ? Object.prototype.hasOwnProperty.call(manifest.installed_skills || {}, skillId)
    : isManagedSkill(skillsDir, skillId);
  if (managed) return "missing-files";
  return "not-installed";
}

export function materializeCopyFromFallback(skillsDir, skillId, candidateDirs = []) {
  const destDir = path.join(skillsDir, skillId);
  if (fs.existsSync(path.join(destDir, "SKILL.md"))) {
    try {
      if (fs.lstatSync(destDir).isSymbolicLink()) {
        const real = fs.realpathSync(destDir);
        fs.rmSync(destDir, { recursive: true, force: true });
        fs.cpSync(real, destDir, { recursive: true });
      }
    } catch {
      // ignore
    }
    return fs.existsSync(path.join(destDir, "SKILL.md"));
  }

  // Fix double-nested folder (<destDir>/<id>/SKILL.md -> <destDir>/SKILL.md)
  const nestedDir = path.join(destDir, skillId);
  if (fs.existsSync(path.join(nestedDir, "SKILL.md"))) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ck-unnest-"));
    try {
      fs.cpSync(nestedDir, tmpDir, { recursive: true });
      fs.rmSync(destDir, { recursive: true, force: true });
      fs.mkdirSync(skillsDir, { recursive: true });
      fs.cpSync(tmpDir, destDir, { recursive: true });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    return fs.existsSync(path.join(destDir, "SKILL.md"));
  }

  for (const base of candidateDirs) {
    if (!base) continue;
    const altDir = path.join(base, skillId);
    if (fs.existsSync(path.join(altDir, "SKILL.md"))) {
      fs.mkdirSync(skillsDir, { recursive: true });
      fs.rmSync(destDir, { recursive: true, force: true });
      fs.cpSync(altDir, destDir, { recursive: true, dereference: true });
      return fs.existsSync(path.join(destDir, "SKILL.md"));
    }
  }
  return false;
}

export function resolveMcpConfigPath(scope, projectDir, agent = "antigravity", compatibility = null) {
  const home = os.homedir();
  const baseProject = path.resolve(projectDir || process.cwd());
  const cfg = compatibility?.agents?.[agent];
  if (agent === "antigravity") {
    if (scope === "global") {
      const raw = cfg?.mcp_global_config || "~/.gemini/config/mcp_config.json";
      return raw.startsWith("~/") ? path.join(home, raw.slice(2)) : raw;
    }
    return path.join(baseProject, cfg?.mcp_project_config || ".agents/mcp_config.json");
  }
  if (agent === "claude-code") {
    return scope === "global"
      ? path.join(home, ".claude.json")
      : path.join(baseProject, ".mcp.json");
  }
  if (agent === "opencode") {
    return scope === "global"
      ? path.join(home, ".config", "opencode", "opencode.json")
      : path.join(baseProject, "opencode.json");
  }
  return scope === "global"
    ? path.join(home, ".codex", "mcp_config.json")
    : path.join(baseProject, ".agents", "mcp_config.json");
}

export function installMcpServerConfig(
  server,
  configFilePath,
  { dryRun = false, scope = "project", projectDir = "" } = {}
) {
  let existing = {};
  if (fs.existsSync(configFilePath)) {
    try {
      existing = JSON.parse(fs.readFileSync(configFilePath, "utf8")) || {};
    } catch {
      throw new Error(`Invalid JSON in existing MCP config: ${configFilePath}`);
    }
  }

  const serverConfig = structuredClone(server.mcp_config || {});
  const resolvedProjectDir = projectDir ? path.resolve(projectDir) : "";
  const homeDir = path.resolve(os.homedir());

  for (const cfg of Object.values(serverConfig)) {
    if (cfg && Array.isArray(cfg.args) && cfg.args.includes("<PROJECT_DIR>")) {
      if (scope === "project" && resolvedProjectDir) {
        const fsRoot = path.parse(resolvedProjectDir).root;
        if (resolvedProjectDir === homeDir || resolvedProjectDir === fsRoot) {
          throw new Error(
            "Refusing to scope Filesystem MCP to home or filesystem root; choose a specific repository folder."
          );
        }
        cfg.args = cfg.args.map((a) => (a === "<PROJECT_DIR>" ? resolvedProjectDir : a));
      }
    }
  }

  const merged = {
    ...existing,
    mcpServers: {
      ...(existing.mcpServers || {}),
      ...serverConfig,
    },
  };
  if (!dryRun) {
    fs.mkdirSync(path.dirname(configFilePath), { recursive: true });
    fs.writeFileSync(configFilePath, `${JSON.stringify(merged, null, 2)}\n`, "utf8");
  }
  return merged;
}

export function checkNonSkillEntry(catalogue, targetId) {
  const toolMatch = (catalogue.tools?.tools || []).find((t) => t.id === targetId);
  if (toolMatch) {
    return {
      kind: "TOOL",
      name: toolMatch.name,
      category: toolMatch.category,
      hint: toolMatch.install_macos || "See tools/README.md",
    };
  }
  const mcpMatch = (catalogue.mcp?.servers || []).find((s) => s.id === targetId);
  if (mcpMatch) {
    return {
      kind: "MCP",
      name: mcpMatch.name,
      category: mcpMatch.category,
      hint: `mcp/${mcpMatch.category}/README.md`,
    };
  }
  return null;
}

export function checkDependencies(deps = []) {
  const missing = [];
  for (const dep of deps) {
    if (dep.startsWith("node")) {
      if (!commandExists("node")) missing.push(dep);
    } else if (dep === "npx") {
      if (!commandExists("npx")) missing.push("npx");
    } else if (dep === "git") {
      if (!commandExists("git")) missing.push("git");
    } else if (dep === "python3") {
      if (!commandExists("python3") && !commandExists("python")) missing.push("python3");
    }
  }
  return missing;
}

export function getCreatorKitInfo(repoRoot) {
  let version = "3.0.0";
  try {
    const pkgPath = path.join(repoRoot, "package.json");
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      if (pkg?.version) version = String(pkg.version);
    }
  } catch {
    // ignore malformed package.json
  }

  const gitDir = path.join(repoRoot, ".git");
  if (fs.existsSync(gitDir)) {
    let ref = "main";
    let commit = "";
    try {
      const head = fs.readFileSync(path.join(gitDir, "HEAD"), "utf8").trim();
      if (head.startsWith("ref: ")) {
        const refPath = head.slice(5).trim();
        ref = refPath.replace(/^refs\/heads\//, "");
        const fullRefPath = path.join(gitDir, refPath);
        if (fs.existsSync(fullRefPath)) {
          commit = fs.readFileSync(fullRefPath, "utf8").trim().slice(0, 7);
        }
      } else {
        commit = head.slice(0, 7);
      }
    } catch {
      // ignore git head read errors
    }
    return { version, installType: "git", ref, commit, updatedAt: "" };
  }

  const metaPath = path.join(repoRoot, ".creator-kit-meta.json");
  if (fs.existsSync(metaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      return {
        version: meta.version || version,
        installType: "standalone",
        ref: meta.ref || "main",
        commit: meta.commit || "",
        updatedAt: meta.updated_at || "",
      };
    } catch {
      // ignore malformed meta
    }
  }

  return { version, installType: "standalone", ref: "main", commit: "", updatedAt: "" };
}
