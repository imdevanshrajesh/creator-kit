import fs from "node:fs";
import path from "node:path";

import { checkSkillState, loadManifest } from "./index.mjs";

function readTextSafe(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function hasFileWithExt(dir, exts, maxEntries = 80) {
  const extList = Array.isArray(exts) ? exts : [exts];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).slice(0, maxEntries);
    for (const e of entries) {
      if (e.isFile() && extList.some((ext) => e.name.toLowerCase().endsWith(ext))) return true;
      if (e.isDirectory() && !e.name.startsWith(".") && e.name !== "node_modules") {
        const sub = fs.readdirSync(path.join(dir, e.name)).slice(0, 40);
        if (sub.some((name) => extList.some((ext) => name.toLowerCase().endsWith(ext)))) return true;
      }
    }
  } catch {
    // ignore unreadable directory
  }
  return false;
}

export function inspectProjectSignals(projectDir) {
  const root = path.resolve(projectDir || process.cwd());
  const signals = new Set();
  const evidence = [];

  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return { projectDir: root, signals: [], evidence: [] };
  }

  const pkgPath = path.join(root, "package.json");
  if (fs.existsSync(pkgPath)) {
    signals.add("node");
    signals.add("codebase");
    const pkg = readJsonSafe(pkgPath);
    const deps = {
      ...(pkg?.dependencies || {}),
      ...(pkg?.devDependencies || {}),
    };
    const depNames = Object.keys(deps);
    if (depNames.some((d) => d === "react" || d === "react-dom")) {
      signals.add("react");
      signals.add("frontend");
    }
    if (depNames.includes("next")) {
      signals.add("nextjs");
      signals.add("frontend");
    }
    if (depNames.some((d) => d.includes("tailwind"))) {
      signals.add("tailwind");
      signals.add("frontend");
    }
    if (depNames.some((d) => d === "remotion" || d.startsWith("@remotion/"))) {
      signals.add("remotion");
      signals.add("animation");
      signals.add("video");
      signals.add("video-pipeline");
    }
    if (depNames.some((d) => d.includes("playwright"))) {
      signals.add("playwright");
      signals.add("browser");
    }
    if (depNames.includes("typescript")) {
      signals.add("typescript");
    }
    evidence.push(`package.json (${depNames.slice(0, 8).join(", ") || "no deps"})`);
  }

  for (const cfg of ["tailwind.config.js", "tailwind.config.ts", "tailwind.config.mjs", "next.config.js", "next.config.mjs", "next.config.ts", "vite.config.ts", "vite.config.js"]) {
    if (fs.existsSync(path.join(root, cfg))) {
      signals.add("frontend");
      evidence.push(cfg);
    }
  }

  const pyFiles = ["pyproject.toml", "requirements.txt", "setup.py"];
  for (const pf of pyFiles) {
    const full = path.join(root, pf);
    if (fs.existsSync(full)) {
      signals.add("python");
      signals.add("codebase");
      const txt = readTextSafe(full).toLowerCase();
      if (txt.includes("manim")) {
        signals.add("manim");
        signals.add("animation");
        signals.add("video");
        signals.add("video-pipeline");
      }
      if (txt.includes("pytest")) signals.add("testing");
      evidence.push(pf);
    }
  }

  for (const langFile of ["go.mod", "Cargo.toml", "pom.xml", "build.gradle"]) {
    if (fs.existsSync(path.join(root, langFile))) {
      signals.add("codebase");
      evidence.push(langFile);
    }
  }

  if (fs.existsSync(path.join(root, "Dockerfile")) || fs.existsSync(path.join(root, "docker-compose.yml"))) {
    signals.add("docker");
    signals.add("security");
    evidence.push("Docker config");
  }

  if (fs.existsSync(path.join(root, ".github", "workflows"))) {
    signals.add("ci");
    signals.add("security");
    evidence.push(".github/workflows");
  }

  if (fs.existsSync(path.join(root, ".git"))) {
    signals.add("git");
    signals.add("codebase");
  }

  if (hasFileWithExt(root, ".blend")) {
    signals.add("blender");
    signals.add("3d");
    signals.add("video");
    signals.add("video-pipeline");
    evidence.push(".blend scene files");
  }

  if (hasFileWithExt(root, [".mp4", ".mov", ".mkv", ".wav", ".aup3", ".drp"])) {
    signals.add("video");
    signals.add("video-pipeline");
    evidence.push("video/audio media assets");
  }

  for (const vf of ["storyboard.md", "scenes.json", "script.md", "narration.md", "remotion.config.ts", "remotion.config.mjs"]) {
    if (fs.existsSync(path.join(root, vf))) {
      signals.add("video");
      signals.add("video-pipeline");
      if (vf.startsWith("remotion")) {
        signals.add("remotion");
        signals.add("animation");
      }
      evidence.push(vf);
    }
  }

  if (hasFileWithExt(root, ".py")) {
    const pySampleFiles = fs.readdirSync(root).filter((f) => f.endsWith(".py")).slice(0, 5);
    for (const f of pySampleFiles) {
      const txt = readTextSafe(path.join(root, f));
      if (txt.includes("from manim import") || txt.includes("import manim")) {
        signals.add("manim");
        signals.add("animation");
        signals.add("video");
        signals.add("video-pipeline");
        evidence.push(`${f} (Manim)`);
      }
    }
  }

  if (!fs.existsSync(path.join(root, "README.md")) || !fs.existsSync(path.join(root, "ARCHITECTURE.md"))) {
    signals.add("docs-gap");
  }

  return {
    projectDir: root,
    signals: [...signals].sort(),
    evidence,
  };
}

function tokenize(str) {
  return String(str || "")
    .toLowerCase()
    .split(/[^a-z0-9_-]+/)
    .filter((t) => t.length >= 2);
}

function scoreEntry(item, queryTokens, signalSet) {
  let score = 0;
  const idLower = String(item.id || "").toLowerCase();
  const haystack = [
    item.id,
    item.name,
    item.category,
    item.pack,
    item.purpose,
    item.description,
    item.when_to_use,
    ...(Array.isArray(item.tags) ? item.tags : []),
    ...(Array.isArray(item.project_signals) ? item.project_signals : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  for (const tok of queryTokens) {
    if (idLower === tok) score += 14;
    else if (idLower.includes(tok)) score += 7;
    if (Array.isArray(item.tags) && item.tags.some((t) => t.toLowerCase() === tok)) score += 6;
    else if (haystack.includes(tok)) score += 3;
  }

  if (Array.isArray(item.project_signals)) {
    for (const sig of item.project_signals) {
      if (signalSet.has(sig.toLowerCase())) score += 5;
    }
  }
  if (Array.isArray(item.tags)) {
    for (const tag of item.tags) {
      if (signalSet.has(tag.toLowerCase())) score += 2;
    }
  }

  return score;
}

export function searchCatalog(catalogue, { query = "", pack = "", category = "" } = {}) {
  const tokens = tokenize(query);
  const emptySignals = new Set();

  const matchList = (items) =>
    items
      .filter((item) => {
        if (pack && item.pack !== pack && item.id !== pack) return false;
        if (category && item.category !== category) return false;
        if (tokens.length === 0) return true;
        return scoreEntry(item, tokens, emptySignals) > 0;
      })
      .map((item) => ({
        item,
        score: tokens.length === 0 ? 1 : scoreEntry(item, tokens, emptySignals),
      }))
      .sort((a, b) => b.score - a.score)
      .map((r) => r.item);

  return {
    packs: matchList(catalogue.skills.packs || []),
    skills: matchList(catalogue.skills.skills || []),
    mcps: matchList(catalogue.mcp.servers || []),
    tools: matchList(catalogue.tools.tools || []),
  };
}

export function recommendForProject(
  catalogue,
  {
    projectDir = process.cwd(),
    query = "",
    agent = "antigravity",
    scope = "global",
    skillsDir = "",
    legacyDir = null,
    mcpPath = "",
    playbooks = [],
    limit = 12,
  } = {}
) {
  const project = inspectProjectSignals(projectDir);
  const signalSet = new Set(project.signals.map((s) => s.toLowerCase()));
  const queryTokens = tokenize(query);

  const VIDEO_QUERY_TERMS = new Set([
    "video", "youtube", "explainer", "storyboard", "script", "narration",
    "audio", "voiceover", "ffmpeg", "resolve", "davinci", "manim",
    "remotion", "blender", "3d", "animation", "motion",
  ]);
  const hasVideoQuery = queryTokens.some((t) => VIDEO_QUERY_TERMS.has(t));
  if (hasVideoQuery) {
    signalSet.add("video");
    signalSet.add("video-pipeline");
  }

  const manifest = skillsDir ? loadManifest(skillsDir) : { installed_skills: {} };
  let configuredMcpKeys = new Set();
  if (mcpPath && fs.existsSync(mcpPath)) {
    const parsed = readJsonSafe(mcpPath);
    configuredMcpKeys = new Set(Object.keys(parsed?.mcpServers || {}));
  }

  const packs = (catalogue.skills.packs || [])
    .map((p) => {
      let score = scoreEntry(p, queryTokens, signalSet);
      if (p.id === "autopilot") score += 2;
      if (signalSet.has("codebase") && p.id === "superpowers") score += 4;
      if (signalSet.has("frontend") && ["ui-ux-pro-max", "taste-skill", "hallmark"].includes(p.id)) score += 6;
      if (signalSet.has("manim") && p.id === "animation") score += 8;
      if (signalSet.has("remotion") && p.id === "animation") score += 8;
      if (signalSet.has("blender") && p.id === "blender-3d") score += 8;
      if ((signalSet.has("video-pipeline") || signalSet.has("video")) && ["video-pipeline", "animation", "blender-3d"].includes(p.id)) score += 6;
      if (signalSet.has("docs-gap") && p.id === "documentation") score += 4;
      if (signalSet.has("security") && p.id === "security") score += 4;
      return { ...p, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score);

  const topPackBoost = new Map(packs.slice(0, 5).map((p, idx) => [p.id, Math.max(1, 5 - idx)]));

  const skills = (catalogue.skills.skills || [])
    .filter((s) => s.status === "verified")
    .map((s) => {
      const baseScore = scoreEntry(s, queryTokens, signalSet);
      let score = baseScore;
      // Only add pack boost when the skill itself matched query/signals (or when no query was given and the pack strongly fits)
      if (baseScore > 0 && topPackBoost.has(s.pack)) {
        score += topPackBoost.get(s.pack);
      } else if (queryTokens.length === 0 && baseScore === 0 && topPackBoost.has(s.pack) && (signalSet.has("video") || signalSet.has("frontend"))) {
        score += topPackBoost.get(s.pack);
      }
      if (s.id === "creator-kit-autopilot") score += 3;
      const state = skillsDir ? checkSkillState(skillsDir, s.id, legacyDir, manifest) : "unknown";
      const skillMdPath = skillsDir ? path.join(skillsDir, s.id, "SKILL.md") : "";
      return {
        id: s.id,
        name: s.name,
        pack: s.pack,
        category: s.category,
        purpose: s.purpose,
        when_to_use: s.when_to_use || s.purpose,
        tags: s.tags || [],
        installed: state === "ok",
        state,
        skillMdPath,
        score,
      };
    })
    .filter((s) => (queryTokens.length > 0 ? s.score >= 5 : s.score >= 3))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const mcps = (catalogue.mcp.servers || [])
    .map((m) => {
      let score = scoreEntry(m, queryTokens, signalSet);
      if (signalSet.has("frontend") && ["chrome-devtools-mcp", "playwright-mcp", "awwwards-mcp"].includes(m.id)) {
        score += 5;
      }
      if ((signalSet.has("blender") || signalSet.has("video")) && m.id === "blender-mcp") score += 7;
      if (signalSet.has("codebase") && ["context7-mcp", "git-mcp", "filesystem-mcp"].includes(m.id)) score += 3;
      const cfgKey = Object.keys(m.mcp_config || {})[0];
      return {
        id: m.id,
        name: m.name,
        category: m.category,
        description: m.description || m.antigravity_note || "",
        when_to_use: m.when_to_use || "",
        configured: Boolean(cfgKey && configuredMcpKeys.has(cfgKey)),
        score,
      };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const tools = (catalogue.tools.tools || [])
    .map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description || "",
      when_to_use: t.when_to_use || "",
      score: scoreEntry(t, queryTokens, signalSet),
    }))
    .filter((t) => t.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const alreadyInstalledIds = skills.filter((s) => s.installed).map((s) => s.id);
  const missingSkillIds = skills.filter((s) => !s.installed).map((s) => s.id);
  const scopePart = scope === "project" ? `--scope project --project-dir "${project.projectDir}"` : "--scope global";
  const installCommand =
    missingSkillIds.length > 0
      ? `creator-kit install --skill ${missingSkillIds.join(",")} --agent ${agent} ${scopePart}`
      : "";

  const recPackIds = new Set(packs.slice(0, 6).map((p) => p.id));
  const recommendedPlaybooks = (Array.isArray(playbooks) ? playbooks : [])
    .filter((pb) => {
      const pbPacks = String(pb.pack || "")
        .split("+")
        .map((x) => x.trim())
        .filter(Boolean);
      const packHit = pbPacks.some((pid) => recPackIds.has(pid));
      const queryHit = queryTokens.some((tok) =>
        `${pb.title} ${pb.when} ${pb.sequence.join(" ")}`.toLowerCase().includes(tok)
      );
      return packHit || queryHit;
    })
    .slice(0, 4);

  const executionPlan = {
    alreadyInstalled: alreadyInstalledIds,
    toInstall: missingSkillIds,
    installCommand,
    steps: skills.map((s, idx) => ({
      order: idx + 1,
      skillId: s.id,
      pack: s.pack,
      status: s.installed ? "installed" : "needs-install",
      skillMdPath: s.skillMdPath,
      purpose: s.purpose,
    })),
  };

  return {
    project,
    agent,
    scope,
    skillsDir,
    recommendedPacks: packs.slice(0, 6),
    recommendedSkills: skills,
    recommendedMcps: mcps,
    recommendedTools: tools,
    recommendedPlaybooks,
    alreadyInstalledIds,
    missingSkillIds,
    installCommand,
    executionPlan,
  };
}
