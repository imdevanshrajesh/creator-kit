/**
 * CreatorKit Studio — Full-Screen Interactive Terminal UI (Zero Dependencies)
 * Supports macOS, Linux, and Windows terminals with raw-mode ANSI rendering
 * and cached filesystem/tool snapshots for zero-lag navigation.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";

import { resolveLegacySkillsDir, resolveSkillsDir, SUPPORTED_AGENTS } from "../adapters/index.mjs";
import {
  checkSkillState,
  commandExistsFast,
  getCreatorKitInfo,
  installMcpServerConfig,
  loadManifest,
  resolveMcpConfigPath,
} from "../core/index.mjs";
import {
  detectPluginOS,
  loadToolPlugins,
} from "../core/plugins.mjs";
import { inspectDockerSandboxEnvironment } from "../core/docker-sandbox.mjs";
import { PACK_TIPS, PLAYBOOKS } from "./playbooks.mjs";

const ANSI = {
  altOn: "\x1b[?1049h",
  altOff: "\x1b[?1049l",
  hideCursor: "\x1b[?25l",
  showCursor: "\x1b[?25h",
  home: "\x1b[H",
  clear: "\x1b[2J",
  clearLine: "\x1b[K",
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  inverse: "\x1b[7m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  white: "\x1b[37m",
};

const TABS = [
  ["home", "0:Hub"],
  ["packs", "1:Packs"],
  ["skills", "2:Skills"],
  ["playbooks", "3:Guide"],
  ["mcp", "4:MCP"],
  ["plugins", "5:Tools"],
  ["video", "6:Video"],
  ["doctor", "7:Doctor"],
  ["apps", "8:Apps"],
  ["resources", "9:Resources"],
];

function stripAnsi(str) {
  return String(str).replace(/\x1b\[[0-9;]*m/g, "");
}

function fit(str, width) {
  const s = String(str ?? "");
  const plain = stripAnsi(s);
  if (plain.length <= width) return s;
  let count = 0;
  let out = "";
  let i = 0;
  while (i < s.length && count < Math.max(0, width - 1)) {
    if (s[i] === "\x1b") {
      const m = s.slice(i).match(/^\x1b\[[0-9;]*m/);
      if (m) {
        out += m[0];
        i += m[0].length;
        continue;
      }
    }
    out += s[i];
    count += 1;
    i += 1;
  }
  return `${out}…${ANSI.reset}`;
}

function padRight(str, width) {
  const len = stripAnsi(str).length;
  if (len >= width) return fit(str, width);
  return `${str}${" ".repeat(width - len)}`;
}

function boxLine(content, width, rightBorder = "│") {
  const inner = Math.max(10, width - 4);
  return `│ ${padRight(content, inner)} ${rightBorder}`;
}

export async function runTui({
  repoRoot,
  catalogue,
  actions,
  initialProjectDir = process.cwd(),
  initialDryRun = false,
}) {
  const state = {
    view: "home", // home | packs | skills | playbooks | mcp | plugins | video | doctor | apps | resources
    agent: "antigravity",
    scope: "global",
    projectDir: path.resolve(initialProjectDir),
    dryRun: Boolean(initialDryRun),
    cursor: 0,
    scroll: 0,
    selectedPackId: null,
    checkedSkills: new Set(),
    checkedPacks: new Set(),
    searchMode: false,
    searchQuery: "",
    inputMode: null, // null | "projectDir" | "newVideo"
    inputBuffer: "",
    statusMsg: "",
    statusKind: "info", // info | ok | warn | err
    playbookTab: 0, // 0 = workflows, 1 = pack guides
  };

  const plugins = loadToolPlugins(path.join(repoRoot, "plugins"));
  const osKey = detectPluginOS();
  const packs = catalogue.skills.packs || [];
  const allSkills = catalogue.skills.skills || [];
  const allSkillIds = new Set(allSkills.map((s) => s.id));
  const securityAndSandboxTools = (catalogue.tools.tools || []).filter(
    (t) => t.category === "security" || t.id === "docker-sandboxes"
  );
  let ckInfo = getCreatorKitInfo(repoRoot);

  // Per-session caches so navigation & search never block on fs/subprocess I/O
  let snapshotCache = null;
  let toolCache = null; // Map<string, boolean>

  function getSkillsDir() {
    return resolveSkillsDir(state.scope, state.projectDir, state.agent, catalogue.compatibility);
  }
  function getLegacyDir() {
    return resolveLegacySkillsDir(state.scope, state.projectDir, state.agent);
  }
  function getMcpPath() {
    return resolveMcpConfigPath(state.scope, state.projectDir, state.agent, catalogue.compatibility);
  }

  function invalidateSnapshot({ tools = false } = {}) {
    snapshotCache = null;
    if (tools) toolCache = null;
  }

  function isToolInstalled(bin) {
    if (!toolCache) toolCache = new Map();
    if (!toolCache.has(bin)) {
      toolCache.set(bin, commandExistsFast(bin));
    }
    return toolCache.get(bin);
  }

  function readConfiguredMcpIds(mcpPath) {
    if (!fs.existsSync(mcpPath)) return new Set();
    try {
      const data = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
      return new Set(Object.keys(data?.mcpServers || {}));
    } catch {
      return new Set();
    }
  }

  function listVideoProjects() {
    const projDir = path.join(repoRoot, "projects");
    if (!fs.existsSync(projDir)) return [];
    return fs
      .readdirSync(projDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => {
        const metaPath = path.join(projDir, d.name, "project.json");
        let meta = { id: d.name, title: d.name, current_stage: "unknown" };
        if (fs.existsSync(metaPath)) {
          try {
            meta = { ...meta, ...JSON.parse(fs.readFileSync(metaPath, "utf8")) };
          } catch {
            // ignore malformed metadata
          }
        }
        return meta;
      })
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  function getSnapshot() {
    const key = `${state.agent}|${state.scope}|${state.projectDir}`;
    if (snapshotCache && snapshotCache.key === key) {
      return snapshotCache;
    }

    const sDir = getSkillsDir();
    const lDir = getLegacyDir();
    const mcpPath = getMcpPath();
    const manifest = loadManifest(sDir);
    const managedMap = manifest.installed_skills || {};
    const managedSet = new Set(Object.keys(managedMap));

    let ok = 0;
    let brokenCount = 0;
    const byPack = {};
    for (const p of packs) byPack[p.id] = { total: 0, ok: 0, broken: 0 };

    const skillRecords = [];
    const brokenRows = [];

    for (const s of allSkills) {
      const st = checkSkillState(sDir, s.id, lDir, manifest);
      const pid = s.pack || s.category;
      if (!byPack[pid]) byPack[pid] = { total: 0, ok: 0, broken: 0 };
      byPack[pid].total += 1;
      if (st === "ok") {
        ok += 1;
        byPack[pid].ok += 1;
      } else if (
        st === "symlink" ||
        st === "double-nested" ||
        st === "legacy-only" ||
        st === "missing-files"
      ) {
        brokenCount += 1;
        byPack[pid].broken += 1;
        brokenRows.push({ kind: "broken-skill", id: s.id, state: st });
      }
      skillRecords.push({
        ...s,
        state: st,
        managed: managedSet.has(s.id),
      });
    }

    for (const mid of [...managedSet].sort()) {
      if (!allSkillIds.has(mid)) {
        const st = checkSkillState(sDir, mid, lDir, manifest);
        if (st === "missing-files") {
          brokenRows.push({ kind: "stale-manifest", id: mid, state: "stale-manifest" });
        }
      }
    }

    snapshotCache = {
      key,
      sDir,
      lDir,
      mcpPath,
      stats: { sDir, lDir, ok, broken: brokenCount, total: allSkills.length, byPack },
      skillRecords,
      brokenRows,
      configuredMcpIds: readConfiguredMcpIds(mcpPath),
      videoProjects: listVideoProjects(),
    };
    return snapshotCache;
  }

  function suspendAndRun(fn) {
    process.stdout.write(`${ANSI.showCursor}${ANSI.altOff}`);
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
    process.stdin.pause();

    let rc = 0;
    try {
      console.log("");
      rc = fn();
    } catch (err) {
      console.error(`${ANSI.red}[ERROR]${ANSI.reset} ${err?.message || err}`);
      rc = 1;
    }

    console.log(`\n${ANSI.dim}────────────────────────────────────────────────────${ANSI.reset}`);
    process.stdout.write(`${ANSI.bold}Press Enter to return to CreatorKit TUI...${ANSI.reset}`);
    const ttyPath = process.platform === "win32" ? "CONIN$" : "/dev/tty";
    const fd = fs.openSync(ttyPath, "r");
    const buf = Buffer.alloc(1);
    try {
      while (true) {
        const n = fs.readSync(fd, buf, 0, 1, null);
        if (n <= 0 || buf[0] === 10 || buf[0] === 13) break;
      }
    } finally {
      fs.closeSync(fd);
    }

    process.stdin.resume();
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    process.stdout.write(`${ANSI.altOn}${ANSI.hideCursor}`);
    return rc;
  }

  function setStatus(msg, kind = "info") {
    state.statusMsg = msg;
    state.statusKind = kind;
  }

  function openUrlInBrowser(rawUrl) {
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return { ok: false, error: `Invalid URL: ${rawUrl}` };
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { ok: false, error: `Unsupported URL protocol: ${parsed.protocol}` };
    }
    if (state.dryRun) {
      return { ok: true, dryRun: true };
    }

    let bin = "xdg-open";
    let args = [parsed.href];
    if (process.platform === "darwin") {
      bin = "open";
    } else if (process.platform === "win32") {
      bin = "rundll32";
      args = ["url.dll,FileProtocolHandler", parsed.href];
    }

    if (!commandExistsFast(bin)) {
      return { ok: false, error: `URL opener '${bin}' not found on PATH` };
    }

    const res = spawnSync(bin, args, { stdio: "ignore", shell: false, windowsHide: true });
    if (res.error) {
      return { ok: false, error: res.error.message };
    }
    if (typeof res.status === "number" && res.status !== 0) {
      return { ok: false, error: `${bin} exited with status ${res.status}` };
    }
    return { ok: true, dryRun: false };
  }

  function getRows(snap = getSnapshot()) {
    const { stats, skillRecords, brokenRows, configuredMcpIds, videoProjects } = snap;
    const q = state.searchQuery.trim().toLowerCase();

    if (state.view === "home") {
      return [
        {
          id: "packs",
          label: "Skill Packs & Skills",
          meta: `${stats.ok}/${stats.total} installed`,
          desc: `Browse ${packs.length} packs (Superpowers, Anthropics, Caveman, Taste, Hallmark, Archify, Marketing...)`,
        },
        {
          id: "playbooks",
          label: "Skill Playbooks & Guide",
          meta: `${PLAYBOOKS.length} workflows`,
          desc: "How to use every skill professionally & which skills pair together",
        },
        {
          id: "mcp",
          label: "MCP Integrations",
          meta: `${catalogue.mcp.servers.length} servers`,
          desc: "1-click install Chrome DevTools, Playwright, Blender, and Awwwards MCP",
        },
        {
          id: "plugins",
          label: "System Tool Plugins & Security",
          meta: `${plugins.length} plugins + scanners`,
          desc: "Install or run FFmpeg, Git, Docker, Ollama, Semgrep, Trivy, Sandboxes (sbx)",
        },
        {
          id: "video",
          label: "Video Production Studio",
          meta: `${videoProjects.length} projects`,
          desc: "Create video projects, inspect 10-stage workflow, check local media tools",
        },
        {
          id: "doctor",
          label: "Doctor & Repair",
          meta: stats.broken > 0 ? `${stats.broken} issue(s)` : "healthy",
          desc: "Audit environment, catalogs & SKILL.md layouts and auto-repair broken installs",
        },
        {
          id: "apps",
          label: "Apps",
          meta: `${(catalogue.applications?.applications || []).length} links`,
          desc: "Browse app links by category and press Enter to open website",
        },
        {
          id: "resources",
          label: "Tools & Resources",
          meta: `${(catalogue.resources?.resources || []).length} links`,
          desc: "Curated security tools, labs, cheatsheets & resources — press Enter to open",
        },
        {
          id: "__self_update__",
          label: "Update CreatorKit Studio",
          meta: `GitHub @ ${ckInfo.ref || "main"}`,
          desc: "Pull latest skills catalog, MCPs, plugins & TUI from GitHub without re-installing",
        },
      ];
    }

    if (state.view === "packs") {
      return packs
        .filter(
          (p) =>
            !q ||
            p.id.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )
        .map((p) => ({ ...p, stats: stats.byPack[p.id] || { total: 0, ok: 0, broken: 0 } }));
    }

    if (state.view === "skills") {
      return skillRecords.filter((s) => {
        if (state.selectedPackId && s.pack !== state.selectedPackId) return false;
        if (!q) return true;
        return (
          s.id.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.purpose.toLowerCase().includes(q)
        );
      });
    }

    if (state.view === "playbooks") {
      const rows =
        state.playbookTab === 0
          ? PLAYBOOKS
          : packs.map((p) => ({
              id: p.id,
              title: `${p.name} (${p.id})`,
              tip: PACK_TIPS[p.id] || p.description,
              repo: p.repository,
            }));
      if (!q) return rows;
      return rows.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.pack && r.pack.toLowerCase().includes(q)) ||
          (r.tip && r.tip.toLowerCase().includes(q))
      );
    }

    if (state.view === "mcp") {
      return catalogue.mcp.servers
        .filter(
          (s) =>
            !q ||
            s.id.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        )
        .map((s) => {
          const key = Object.keys(s.mcp_config || {})[0];
          return { ...s, configured: configuredMcpIds.has(key) };
        });
    }

    if (state.view === "plugins") {
      const toolRows = plugins.map((p) => {
        const bin =
          p.id === "github-cli"
            ? "gh"
            : p.id === "node"
            ? "node"
            : p.id === "python"
            ? "python3"
            : p.id === "vscode"
            ? "code"
            : p.id;
        return {
          kind: "plugin",
          id: p.id,
          name: p.name,
          category: p.type,
          installed: isToolInstalled(bin),
          cmd: p.install?.[osKey] || "n/a",
          description: p.description,
          plugin: p,
        };
      });
      const secRows = securityAndSandboxTools.map((t) => {
        const bin = t.id === "docker-sandboxes" ? "sbx" : t.id;
        return {
          kind: "tool",
          id: t.id,
          name: t.name,
          category: t.category,
          installed: isToolInstalled(bin),
          cmd:
            t[osKey === "mac" ? "install_macos" : osKey === "windows" ? "install_windows" : "install_linux"] ||
            t.install_macos ||
            "n/a",
          description: t.security_notes || t.repository,
          tool: t,
        };
      });
      const combined = [...toolRows, ...secRows];
      if (!q) return combined;
      return combined.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      );
    }

    if (state.view === "video") {
      return [
        { kind: "action", id: "__new__", title: "+ Create New Video Project", meta: "creator new" },
        {
          kind: "action",
          id: "__tools__",
          title: "Check Local Media Tools (FFmpeg, Manim, Blender, Resolve)",
          meta: "creator tools",
        },
        {
          kind: "action",
          id: "__config__",
          title: "Inspect Studio Config (creator-kit.config.json)",
          meta: "creator config check",
        },
        ...videoProjects.map((p) => ({
          kind: "project",
          id: p.id,
          title: p.title || p.id,
          meta: p.current_stage || "created",
        })),
      ];
    }

    if (state.view === "doctor") {
      return [
        { kind: "action", id: "__verify__", title: "Run Full Verification Report", meta: "creator-kit verify" },
        {
          kind: "action",
          id: "__repair__",
          title: `Auto-Repair Issues (${brokenRows.length} detected)`,
          meta: "creator-kit repair",
        },
        {
          kind: "action",
          id: "__self_update__",
          title: "Update CreatorKit Studio from GitHub",
          meta: `creator-kit upgrade (${ckInfo.ref || "main"})`,
        },
        ...brokenRows,
      ];
    }

    if (state.view === "apps") {
      const catOrder = new Map(
        (catalogue.applications?.categories || []).map((c, idx) => [c, idx])
      );
      const apps = [...(catalogue.applications?.applications || [])].sort((a, b) => {
        const ca = catOrder.has(a.category) ? catOrder.get(a.category) : 999;
        const cb = catOrder.has(b.category) ? catOrder.get(b.category) : 999;
        return ca - cb;
      });
      if (!q) return apps;
      return apps.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.url.toLowerCase().includes(q) ||
          a.domain.toLowerCase().includes(q)
      );
    }

    if (state.view === "resources") {
      const catOrder = new Map(
        (catalogue.resources?.categories || []).map((c, idx) => [c, idx])
      );
      const resources = [...(catalogue.resources?.resources || [])].sort((a, b) => {
        const ca = catOrder.has(a.category) ? catOrder.get(a.category) : 999;
        const cb = catOrder.has(b.category) ? catOrder.get(b.category) : 999;
        return ca - cb;
      });
      if (!q) return resources;
      return resources.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.url.toLowerCase().includes(q) ||
          r.domain.toLowerCase().includes(q)
      );
    }
    return [];
  }

  function clampCursor(len) {
    if (len <= 0) {
      state.cursor = 0;
      state.scroll = 0;
      return;
    }
    if (state.cursor >= len) state.cursor = len - 1;
    if (state.cursor < 0) state.cursor = 0;
  }

  function render(precomputedSnap = null, precomputedRows = null) {
    const cols = Math.max(76, process.stdout.columns || 100);
    const rowsTotal = Math.max(22, process.stdout.rows || 30);
    const w = Math.min(cols, 120);
    const snap = precomputedSnap || getSnapshot();
    const { stats } = snap;
    const listRows = precomputedRows || getRows(snap);
    clampCursor(listRows.length);

    const lines = [];
    // Header
    const dryBadge = state.dryRun ? ` ${ANSI.yellow}[DRY-RUN]${ANSI.reset}` : "";
    const warnBadge = stats.broken > 0 ? ` ${ANSI.red}⚠ ${stats.broken} broken${ANSI.reset}` : "";
    const selCount =
      state.view === "packs"
        ? state.checkedPacks.size
        : state.view === "skills"
        ? state.checkedSkills.size
        : 0;
    const selBadge = selCount > 0 ? ` ${ANSI.cyan}[${selCount} selected]${ANSI.reset}` : "";
    const posBadge = listRows.length > 0 ? `${ANSI.dim}[${state.cursor + 1}/${listRows.length}]${ANSI.reset}` : "";

    const verTag = `v${ckInfo.version}${ckInfo.commit ? ` (${ckInfo.ref}@${ckInfo.commit})` : ""}`;
    lines.push(`┌${"─".repeat(w - 2)}┐`);
    lines.push(
      boxLine(
        `${ANSI.bold}◐▸ CREATORKIT STUDIO${ANSI.reset}  ${ANSI.dim}${verTag}${ANSI.reset}${dryBadge}${selBadge}`,
        w
      )
    );
    lines.push(
      boxLine(
        `Agent: ${ANSI.cyan}${state.agent}${ANSI.reset}  Scope: ${ANSI.cyan}${state.scope}${ANSI.reset}  Skills: ${ANSI.green}${stats.ok}/${stats.total}${ANSI.reset}${warnBadge}  Target: ${ANSI.dim}${fit(
          state.scope === "global" ? stats.sDir.replace(os.homedir(), "~") : state.projectDir,
          Math.max(16, w - 68)
        )}${ANSI.reset}`,
        w
      )
    );
    lines.push(`├${"─".repeat(w - 2)}┤`);

    // Nav Tabs + right-aligned cursor position
    const tabInner = Math.max(10, w - 4);
    const posLen = stripAnsi(posBadge).length;
    const renderTabBar = (pad, sep) =>
      TABS.map(([v, label]) =>
        state.view === v
          ? `${ANSI.inverse}${ANSI.bold}${pad}${label}${pad}${ANSI.reset}`
          : `${ANSI.dim}${pad}${label}${pad}${ANSI.reset}`
      ).join(sep);
    let tabStr = renderTabBar(" ", " ");
    if (stripAnsi(tabStr).length + posLen + 1 > tabInner) {
      tabStr = renderTabBar("", " ");
    }
    const tabGap = Math.max(1, tabInner - stripAnsi(tabStr).length - posLen);
    lines.push(boxLine(`${tabStr}${" ".repeat(tabGap)}${posBadge}`, w));
    lines.push(`├${"─".repeat(w - 2)}┤`);

    // Search / Input bar if active
    if (state.searchMode) {
      lines.push(
        boxLine(
          `${ANSI.cyan}Search (/):${ANSI.reset} ${state.searchQuery}█  ${ANSI.dim}(${listRows.length} match · Enter/Esc to close)${ANSI.reset}`,
          w
        )
      );
    } else if (state.inputMode === "projectDir") {
      lines.push(
        boxLine(
          `${ANSI.cyan}Project dir:${ANSI.reset} ${state.inputBuffer}█  ${ANSI.dim}(Enter confirm, Esc cancel)${ANSI.reset}`,
          w
        )
      );
    } else if (state.inputMode === "newVideo") {
      lines.push(
        boxLine(
          `${ANSI.cyan}New video title:${ANSI.reset} ${state.inputBuffer}█  ${ANSI.dim}(Enter create, Esc cancel)${ANSI.reset}`,
          w
        )
      );
    } else if (state.searchQuery) {
      lines.push(
        boxLine(
          `${ANSI.dim}Filter: "${state.searchQuery}" (${listRows.length} match · / edit · c clear)${ANSI.reset}`,
          w
        )
      );
    } else if (state.view === "skills" && state.selectedPackId) {
      lines.push(
        boxLine(
          `${ANSI.cyan}Pack:${ANSI.reset} ${state.selectedPackId}  ${ANSI.dim}(Esc/b back to Packs · Space multi-select · i install)${ANSI.reset}`,
          w
        )
      );
    }

    // Reserve footer lines: 1 separator + 3 detail + 1 separator + 1 keys + 1 bottom border = 7
    const footerHeight = 7;
    const bodyHeight = Math.max(5, rowsTotal - lines.length - footerHeight);

    if (state.cursor < state.scroll) state.scroll = state.cursor;
    if (state.cursor >= state.scroll + bodyHeight) state.scroll = state.cursor - bodyHeight + 1;
    if (state.scroll > Math.max(0, listRows.length - bodyHeight)) {
      state.scroll = Math.max(0, listRows.length - bodyHeight);
    }

    const scrollable = listRows.length > bodyHeight;
    const thumbSize = scrollable ? Math.max(1, Math.round((bodyHeight * bodyHeight) / listRows.length)) : bodyHeight;
    const maxScroll = Math.max(1, listRows.length - bodyHeight);
    const thumbTop = scrollable
      ? Math.round((state.scroll / maxScroll) * Math.max(0, bodyHeight - thumbSize))
      : 0;

    const slice = listRows.slice(state.scroll, state.scroll + bodyHeight);
    const bodyStartLine = lines.length;
    if (listRows.length === 0) {
      lines.push(boxLine(`${ANSI.dim}(No items match current filter)${ANSI.reset}`, w));
    } else {
      slice.forEach((item, idx) => {
        const realIdx = state.scroll + idx;
        const active = realIdx === state.cursor;
        const prefix = active ? `${ANSI.bold}> ` : "  ";
        const borderChar =
          scrollable && idx >= thumbTop && idx < thumbTop + thumbSize ? `${ANSI.cyan}┃${ANSI.reset}` : "│";
        let rowText = "";

        if (state.view === "home") {
          rowText = `${prefix}${padRight(item.label, 34)} ${ANSI.cyan}${padRight(item.meta, 20)}${ANSI.reset} ${ANSI.dim}${item.desc}${ANSI.reset}`;
        } else if (state.view === "packs") {
          const mark = state.checkedPacks.has(item.id) ? "[x]" : "[ ]";
          const stCol =
            item.stats.broken > 0
              ? ANSI.red
              : item.stats.ok === item.stats.total && item.stats.total > 0
              ? ANSI.green
              : item.stats.ok > 0
              ? ANSI.cyan
              : ANSI.dim;
          const cnt = `${item.stats.ok}/${item.stats.total}`;
          rowText = `${prefix}${mark} ${padRight(item.name, 28)} ${stCol}${padRight(cnt, 8)}${ANSI.reset} ${ANSI.dim}${item.description}${ANSI.reset}`;
        } else if (state.view === "skills") {
          const chk = state.checkedSkills.has(item.id) ? "[x]" : "[ ]";
          const dot =
            item.state === "ok"
              ? `${ANSI.green}●${ANSI.reset}`
              : item.state === "not-installed"
              ? `${ANSI.dim}○${ANSI.reset}`
              : `${ANSI.red}⚠${ANSI.reset}`;
          rowText = `${prefix}${chk} ${dot} ${padRight(item.id, 30)} ${ANSI.cyan}${padRight(item.category, 14)}${ANSI.reset} ${ANSI.dim}${item.pack}${ANSI.reset}`;
        } else if (state.view === "playbooks") {
          rowText = `${prefix}${padRight(item.title, w - 10)}`;
        } else if (state.view === "mcp") {
          const dot = item.configured
            ? `${ANSI.green}● configured${ANSI.reset}`
            : `${ANSI.dim}○ not configured${ANSI.reset}`;
          rowText = `${prefix}${padRight(item.name, 28)} ${padRight(dot, 20)} ${ANSI.cyan}${padRight(item.category, 14)}${ANSI.reset} ${ANSI.dim}${item.repository}${ANSI.reset}`;
        } else if (state.view === "plugins") {
          const dot = item.installed
            ? `${ANSI.green}● installed${ANSI.reset}`
            : `${ANSI.dim}○ missing  ${ANSI.reset}`;
          rowText = `${prefix}${dot} ${padRight(item.id, 20)} ${ANSI.cyan}${padRight(item.category, 12)}${ANSI.reset} ${ANSI.dim}${item.cmd}${ANSI.reset}`;
        } else if (state.view === "video") {
          rowText = `${prefix}${padRight(item.title, 56)} ${ANSI.cyan}${item.meta}${ANSI.reset}`;
        } else if (state.view === "doctor") {
          if (item.kind === "action") {
            rowText = `${prefix}${ANSI.bold}${item.title}${ANSI.reset}  ${ANSI.dim}${item.meta}${ANSI.reset}`;
          } else {
            rowText = `${prefix}${ANSI.red}⚠${ANSI.reset} ${padRight(item.id, 34)} ${ANSI.yellow}${item.state}${ANSI.reset}`;
          }
        } else if (state.view === "apps") {
          rowText = `${prefix}${padRight(item.name, 22)} ${ANSI.cyan}${padRight(item.category, 21)}${ANSI.reset} ${ANSI.dim}${item.url}${ANSI.reset}`;
        } else if (state.view === "resources") {
          rowText = `${prefix}${padRight(item.name, 22)} ${ANSI.cyan}${padRight(item.category, 26)}${ANSI.reset} ${ANSI.dim}${item.url}${ANSI.reset}`;
        }

        if (active) {
          lines.push(boxLine(`${ANSI.inverse}${padRight(stripAnsi(rowText), w - 4)}${ANSI.reset}`, w, borderChar));
        } else {
          lines.push(boxLine(rowText, w, borderChar));
        }
      });
    }

    while (lines.length < rowsTotal - footerHeight) {
      const bodyIdx = lines.length - bodyStartLine;
      const borderChar =
        scrollable && bodyIdx >= thumbTop && bodyIdx < thumbTop + thumbSize
          ? `${ANSI.cyan}┃${ANSI.reset}`
          : "│";
      lines.push(boxLine("", w, borderChar));
    }

    // Detail panel
    lines.push(`├${"─".repeat(w - 2)}┤`);
    const curItem = listRows[state.cursor];
    let d1 = "";
    let d2 = "";
    let d3 = "";
    if (state.view === "home" && curItem) {
      d1 = `${ANSI.bold}${curItem.label}${ANSI.reset} (${curItem.meta})`;
      d2 = curItem.desc;
      d3 =
        curItem.id === "__self_update__"
          ? `${ANSI.dim}Press Enter or U to pull latest CreatorKit Studio from GitHub (${ckInfo.installType} install)${ANSI.reset}`
          : `${ANSI.dim}Press Enter to open · ←/→ or 0–9 to switch views · U update from GitHub · R refresh${ANSI.reset}`;
    } else if (state.view === "skills" && curItem) {
      d1 = `${ANSI.bold}${curItem.name}${ANSI.reset} (${curItem.id})  Status: ${curItem.state}  License: ${curItem.license}`;
      d2 = curItem.purpose;
      d3 = `${ANSI.dim}Tip: ${PACK_TIPS[curItem.pack] || curItem.security_notes || ""}${ANSI.reset}`;
    } else if (state.view === "packs" && curItem) {
      d1 = `${ANSI.bold}${curItem.name}${ANSI.reset} — ${curItem.repository}`;
      d2 = curItem.description;
      d3 = `${ANSI.dim}How to use: ${PACK_TIPS[curItem.id] || ""}${ANSI.reset}`;
    } else if (state.view === "playbooks" && curItem) {
      if (state.playbookTab === 0) {
        d1 = `${ANSI.bold}${curItem.pack}${ANSI.reset} — ${curItem.when}`;
        d2 = curItem.sequence.slice(0, 2).join("  |  ");
        d3 = `${ANSI.yellow}Rule:${ANSI.reset} ${curItem.avoid}  ${ANSI.dim}(Enter for full playbook)${ANSI.reset}`;
      } else {
        d1 = `${ANSI.bold}${curItem.title}${ANSI.reset} — ${curItem.repo}`;
        d2 = curItem.tip;
        d3 = `${ANSI.dim}Press Tab/v to switch between Workflows and Pack Guides${ANSI.reset}`;
      }
    } else if (state.view === "mcp" && curItem) {
      const deps = Array.isArray(curItem.dependencies) && curItem.dependencies.length > 0
        ? `  [Deps: ${curItem.dependencies.join(", ")}]`
        : "";
      d1 = `${ANSI.bold}${curItem.name}${ANSI.reset} (${curItem.license || "OSS"}) -> ${snap.mcpPath.replace(os.homedir(), "~")}${ANSI.dim}${deps}${ANSI.reset}`;
      d2 = curItem.antigravity_note || `Config: ${JSON.stringify(curItem.mcp_config)}`;
      d3 = `${ANSI.dim}${curItem.security_notes || "Press Enter/i to write config · o for full setup guide"}${ANSI.reset}`;
    } else if (state.view === "plugins" && curItem) {
      d1 = `${ANSI.bold}${curItem.name}${ANSI.reset} (${curItem.id}) — ${curItem.installed ? "Installed locally" : "Not installed"}`;
      d2 = `Install cmd (${osKey}): ${curItem.cmd}`;
      d3 = `${ANSI.dim}${curItem.description}${ANSI.reset}`;
    } else if (state.view === "video" && curItem) {
      d1 = `${ANSI.bold}${curItem.title}${ANSI.reset} (${curItem.meta})`;
      d2 =
        curItem.kind === "project"
          ? `Project workspace: ${path.join(repoRoot, "projects", curItem.id)}`
          : "Run CreatorKit 10-stage checkpoint video pipeline commands directly.";
      d3 = `${ANSI.dim}Press Enter to run · Esc/0 Home${ANSI.reset}`;
    } else if (state.view === "doctor" && curItem) {
      d1 =
        curItem.kind === "action"
          ? `${ANSI.bold}${curItem.title}${ANSI.reset} (${curItem.meta})`
          : `${ANSI.red}${curItem.id}${ANSI.reset} — Issue: ${curItem.state}`;
      d2 =
        curItem.id === "__self_update__"
          ? `Updates this ${ckInfo.installType} CreatorKit Studio install directly from GitHub (${ckInfo.ref || "main"}).`
          : curItem.kind === "action"
          ? "Verifies catalogs, custom SKILL.md layouts, symlinks, double-nested folders, and manifest state."
          : "Press Enter or r to auto-repair broken/symlinked/nested skills and prune stale manifest records.";
      d3 = `${ANSI.dim}Target directory: ${stats.sDir.replace(os.homedir(), "~")}${ANSI.reset}`;
    } else if (state.view === "apps" && curItem) {
      d1 = `${ANSI.bold}${curItem.name}${ANSI.reset} [${curItem.category}]`;
      d2 = curItem.url;
      d3 = `${ANSI.dim}Press Enter to open website · / Search · Esc Home · q Quit${ANSI.reset}`;
    } else if (state.view === "resources" && curItem) {
      d1 = `${ANSI.bold}${curItem.name}${ANSI.reset} [${curItem.category}] — ${ANSI.dim}${curItem.url}${ANSI.reset}`;
      d2 = curItem.description;
      d3 = `${ANSI.dim}Press Enter to open website · / Search · Esc Home · q Quit${ANSI.reset}`;
    }

    if (state.statusMsg) {
      const col =
        state.statusKind === "ok"
          ? ANSI.green
          : state.statusKind === "err"
          ? ANSI.red
          : state.statusKind === "warn"
          ? ANSI.yellow
          : ANSI.cyan;
      d3 = `${col}${state.statusMsg}${ANSI.reset}`;
    }

    lines.push(boxLine(d1, w));
    lines.push(boxLine(d2, w));
    lines.push(boxLine(d3, w));
    lines.push(`├${"─".repeat(w - 2)}┤`);

    const keysHint =
      state.view === "packs"
        ? "↑/↓ Move · Space Select · Enter Open · i Install · u Update · x Remove · v All Skills · / Search · q Quit"
        : state.view === "skills"
        ? "↑/↓ Move · Space Toggle · A All · N None · i Install · u Update · x Remove · / Search · Esc Back · q Quit"
        : state.view === "playbooks"
        ? "↑/↓ Move · Enter Read Full · v Workflows/Packs · / Search · Esc Home · q Quit"
        : state.view === "mcp"
        ? "↑/↓ Move · Enter/i Write Config · o Setup Guide · a Agent · s Scope · R Refresh · Esc Home · q Quit"
        : state.view === "plugins"
        ? "↑/↓ Move · Enter Install · r Version · / Search · R Refresh · Esc Home · q Quit"
        : state.view === "apps" || state.view === "resources"
        ? "↑/↓ Move · Enter Open Website · / Search · c Clear Filter · Esc Home · q Quit"
        : "↑/↓ Move · ←/→ Tabs · Enter Open · 1-9 Jump · U Update Studio · a Agent · s Scope · p Project · d Dry-Run · q Quit";
    lines.push(boxLine(`${ANSI.dim}${keysHint}${ANSI.reset}`, w));
    lines.push(`└${"─".repeat(w - 2)}┘`);

    process.stdout.write(`${ANSI.home}${lines.join("\n")}\x1b[J`);
  }

  function showFullPlaybook(pb) {
    suspendAndRun(() => {
      console.log(`${ANSI.bold}${ANSI.cyan}${pb.title}${ANSI.reset}`);
      console.log(`${ANSI.dim}Packs: ${pb.pack}${ANSI.reset}`);
      console.log(`When : ${pb.when}\n`);
      console.log(`${ANSI.bold}Step-by-step sequence:${ANSI.reset}`);
      pb.sequence.forEach((step, idx) => console.log(`  ${idx + 1}. ${step}`));
      console.log(`\n${ANSI.yellow}Avoid:${ANSI.reset} ${pb.avoid}`);
      return 0;
    });
  }

  function showMcpSetupGuide(server) {
    suspendAndRun(() => {
      console.log(`${ANSI.bold}${ANSI.cyan}${server.name}${ANSI.reset} (${server.id})`);
      console.log(`${ANSI.dim}Repository: ${server.repository}${ANSI.reset}`);
      console.log(`${ANSI.dim}License   : ${server.license || "OSS"}${ANSI.reset}`);
      console.log(`Target (${state.agent}, ${state.scope}): ${getMcpPath()}\n`);
      if (server.antigravity_note) {
        console.log(`${server.antigravity_note}\n`);
      }
      if (Array.isArray(server.setup_steps) && server.setup_steps.length > 0) {
        console.log(`${ANSI.bold}Setup steps:${ANSI.reset}`);
        server.setup_steps.forEach((step, idx) => console.log(`  ${idx + 1}. ${step}`));
        console.log("");
      }
      console.log(`${ANSI.bold}mcp_config.json snippet:${ANSI.reset}`);
      console.log(JSON.stringify({ mcpServers: server.mcp_config }, null, 2));
      if (server.security_notes) {
        console.log(`\n${ANSI.yellow}Security:${ANSI.reset} ${server.security_notes}`);
      }
      return 0;
    });
  }

  function switchView(nextView) {
    state.view = nextView;
    state.cursor = 0;
    state.scroll = 0;
    state.searchQuery = "";
    state.statusMsg = "";
    if (nextView !== "skills") state.selectedPackId = null;
  }

  function triggerSelfUpdate() {
    if (typeof actions.runSelfUpdate !== "function") {
      setStatus("Self-update action is unavailable in this session", "err");
      return;
    }
    const rc = suspendAndRun(() => {
      const code = actions.runSelfUpdate(state.dryRun ? ["--dry-run"] : []);
      if (code === 0 && !state.dryRun) {
        console.log("\nNote: Restart creator-kit if TUI/CLI scripts were updated.");
      }
      return code;
    });
    ckInfo = getCreatorKitInfo(repoRoot);
    invalidateSnapshot({ tools: true });
    setStatus(
      rc === 0
        ? state.dryRun
          ? `[DRY-RUN] Self-update preview complete (${ckInfo.ref}@${ckInfo.commit || "latest"})`
          : `Updated CreatorKit Studio -> v${ckInfo.version} (${ckInfo.ref}@${ckInfo.commit || "latest"})`
        : `Self-update failed (${rc})`,
      rc === 0 ? "ok" : "err"
    );
  }

  return new Promise((resolve) => {
    readline.emitKeypressEvents(process.stdin);
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdout.write(`${ANSI.altOn}${ANSI.hideCursor}${ANSI.clear}`);

    const onResize = () => render();

    const cleanup = (code = 0) => {
      process.stdout.removeListener("resize", onResize);
      process.stdin.removeListener("keypress", onKey);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write(`${ANSI.showCursor}${ANSI.altOff}`);
      resolve(code);
    };

    const onKey = (_str, key = {}) => {
      if (key.ctrl && key.name === "c") {
        cleanup(0);
        return;
      }

      if (state.searchMode) {
        if (key.name === "escape" || key.name === "return") {
          state.searchMode = false;
        } else if (key.name === "backspace") {
          state.searchQuery = state.searchQuery.slice(0, -1);
          state.cursor = 0;
          state.scroll = 0;
        } else if (_str && _str.length === 1 && !key.ctrl && !key.meta) {
          state.searchQuery += _str;
          state.cursor = 0;
          state.scroll = 0;
        }
        render();
        return;
      }

      if (state.inputMode) {
        if (key.name === "escape") {
          state.inputMode = null;
          state.inputBuffer = "";
        } else if (key.name === "return") {
          const val = state.inputBuffer.trim();
          const mode = state.inputMode;
          state.inputMode = null;
          state.inputBuffer = "";
          if (mode === "projectDir" && val) {
            const expanded = val.startsWith("~/") ? path.join(os.homedir(), val.slice(2)) : val;
            const resolved = path.resolve(expanded);
            if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
              state.projectDir = resolved;
              state.scope = "project";
              invalidateSnapshot();
              setStatus(`Project directory set to ${resolved}`, "ok");
            } else {
              setStatus(`Directory not found: ${resolved}`, "err");
            }
          } else if (mode === "newVideo" && val) {
            const rc = suspendAndRun(() => {
              const pyBin = process.platform === "win32" ? "python" : "python3";
              return (
                spawnSync(pyBin, [path.join(repoRoot, "scripts", "creator.py"), "new", val], {
                  stdio: "inherit",
                }).status ?? 1
              );
            });
            invalidateSnapshot();
            setStatus(
              rc === 0 ? `Created video project "${val}"` : `Failed to create project`,
              rc === 0 ? "ok" : "err"
            );
          }
        } else if (key.name === "backspace") {
          state.inputBuffer = state.inputBuffer.slice(0, -1);
        } else if (_str && _str.length === 1 && !key.ctrl && !key.meta) {
          state.inputBuffer += _str;
        }
        render();
        return;
      }

      const snap = getSnapshot();
      const listRows = getRows(snap);
      const curItem = listRows[state.cursor];

      if (_str === "q") {
        cleanup(0);
        return;
      }
      if (key.name === "up" || _str === "k") {
        state.cursor = Math.max(0, state.cursor - 1);
        render(snap, listRows);
        return;
      }
      if (key.name === "down" || _str === "j") {
        state.cursor = Math.min(Math.max(0, listRows.length - 1), state.cursor + 1);
        render(snap, listRows);
        return;
      }
      if (key.name === "pageup") {
        state.cursor = Math.max(0, state.cursor - 10);
        render(snap, listRows);
        return;
      }
      if (key.name === "pagedown") {
        state.cursor = Math.min(Math.max(0, listRows.length - 1), state.cursor + 10);
        render(snap, listRows);
        return;
      }
      if (key.name === "home" || _str === "g") {
        state.cursor = 0;
        render(snap, listRows);
        return;
      }
      if (key.name === "end" || _str === "G") {
        state.cursor = Math.max(0, listRows.length - 1);
        render(snap, listRows);
        return;
      }

      // Quick view jumps (0-9 and Left/Right arrows)
      if (_str >= "0" && _str <= "9") {
        const target = TABS[Number(_str)]?.[0];
        if (target) {
          switchView(target);
          render();
          return;
        }
      }
      if (key.name === "right") {
        const idx = TABS.findIndex(([v]) => v === state.view);
        const next = TABS[(idx + 1) % TABS.length][0];
        switchView(next);
        render();
        return;
      }
      if (key.name === "left") {
        const idx = TABS.findIndex(([v]) => v === state.view);
        const prev = TABS[(idx - 1 + TABS.length) % TABS.length][0];
        switchView(prev);
        render();
        return;
      }

      if (key.name === "escape" || key.name === "backspace" || _str === "b") {
        if (state.view === "skills" && state.selectedPackId) {
          state.view = "packs";
          state.selectedPackId = null;
          state.cursor = 0;
          state.scroll = 0;
          state.searchQuery = "";
          state.statusMsg = "";
        } else if (state.view !== "home") {
          switchView("home");
        }
        render();
        return;
      }

      if (_str === "R") {
        invalidateSnapshot({ tools: true });
        setStatus("Refreshed workspace & tool status", "ok");
        render();
        return;
      }
      if (_str === "U") {
        triggerSelfUpdate();
        render();
        return;
      }
      if (_str === "a") {
        const idx = (SUPPORTED_AGENTS.indexOf(state.agent) + 1) % SUPPORTED_AGENTS.length;
        state.agent = SUPPORTED_AGENTS[idx];
        invalidateSnapshot();
        setStatus(`Switched agent -> ${state.agent}`, "info");
        render();
        return;
      }
      if (_str === "s") {
        state.scope = state.scope === "global" ? "project" : "global";
        invalidateSnapshot();
        setStatus(`Switched scope -> ${state.scope}`, "info");
        render();
        return;
      }
      if (_str === "d") {
        state.dryRun = !state.dryRun;
        setStatus(`Dry-run mode ${state.dryRun ? "ENABLED" : "DISABLED"}`, "info");
        render(snap, listRows);
        return;
      }
      if (_str === "p") {
        state.inputMode = "projectDir";
        state.inputBuffer = state.projectDir;
        render(snap, listRows);
        return;
      }
      if (_str === "/") {
        state.searchMode = true;
        render(snap, listRows);
        return;
      }
      if (_str === "c" && state.searchQuery) {
        state.searchQuery = "";
        state.cursor = 0;
        state.scroll = 0;
        render(snap);
        return;
      }

      // View-specific bindings
      if (state.view === "home" && key.name === "return" && curItem) {
        if (curItem.id === "__self_update__") {
          triggerSelfUpdate();
          render();
          return;
        }
        switchView(curItem.id);
        render(snap);
        return;
      }

      if (state.view === "packs") {
        if (_str === " " && curItem) {
          if (state.checkedPacks.has(curItem.id)) state.checkedPacks.delete(curItem.id);
          else state.checkedPacks.add(curItem.id);
          render(snap, listRows);
          return;
        }
        if (_str === "v") {
          state.selectedPackId = null;
          state.view = "skills";
          state.cursor = 0;
          state.scroll = 0;
          state.searchQuery = "";
          render(snap);
          return;
        }
        if (key.name === "return" && curItem) {
          state.selectedPackId = curItem.id;
          state.view = "skills";
          state.cursor = 0;
          state.scroll = 0;
          state.searchQuery = "";
          render(snap);
          return;
        }
        if (_str === "i") {
          const targets = state.checkedPacks.size > 0 ? [...state.checkedPacks] : curItem ? [curItem.id] : [];
          if (targets.length === 0) return;
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => {
            let code = 0;
            for (const pid of targets) {
              const r = actions.runInstall(["--pack", pid, ...baseArgs]);
              if (r !== 0) code = r;
            }
            return code;
          });
          state.checkedPacks.clear();
          invalidateSnapshot();
          setStatus(rc === 0 ? `Installed pack(s): ${targets.join(", ")}` : `Completed with errors`, rc === 0 ? "ok" : "err");
          render();
          return;
        }
        if (_str === "u" && curItem) {
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => actions.runInstall(["--pack", curItem.id, "--force", ...baseArgs]));
          invalidateSnapshot();
          setStatus(rc === 0 ? `Updated pack '${curItem.id}'` : `Update failed`, rc === 0 ? "ok" : "err");
          render();
          return;
        }
        if (_str === "x" && curItem) {
          const packSkills = snap.skillRecords.filter((s) => s.pack === curItem.id && s.managed);
          if (packSkills.length === 0) {
            setStatus(`No managed skills installed from pack '${curItem.id}'`, "warn");
            render(snap, listRows);
            return;
          }
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => {
            let code = 0;
            for (const s of packSkills) {
              const r = actions.runUninstall(["--skill", s.id, ...baseArgs]);
              if (r !== 0) code = r;
            }
            return code;
          });
          invalidateSnapshot();
          setStatus(
            rc === 0 ? `Removed ${packSkills.length} skill(s) from '${curItem.id}'` : `Uninstall finished with errors`,
            rc === 0 ? "ok" : "err"
          );
          render();
          return;
        }
      }

      if (state.view === "skills") {
        if (_str === " " && curItem) {
          if (state.checkedSkills.has(curItem.id)) state.checkedSkills.delete(curItem.id);
          else state.checkedSkills.add(curItem.id);
          render(snap, listRows);
          return;
        }
        if (_str === "A") {
          listRows.forEach((s) => state.checkedSkills.add(s.id));
          render(snap, listRows);
          return;
        }
        if (_str === "N") {
          state.checkedSkills.clear();
          render(snap, listRows);
          return;
        }
        if (_str === "i" || key.name === "return") {
          const targets = state.checkedSkills.size > 0 ? [...state.checkedSkills] : curItem ? [curItem.id] : [];
          if (targets.length === 0) return;
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => actions.runInstall(["--skill", targets.join(","), ...baseArgs]));
          state.checkedSkills.clear();
          invalidateSnapshot();
          setStatus(rc === 0 ? `Installed ${targets.length} skill(s)` : `Install completed with errors`, rc === 0 ? "ok" : "err");
          render();
          return;
        }
        if (_str === "u") {
          const targets = state.checkedSkills.size > 0 ? [...state.checkedSkills] : curItem ? [curItem.id] : [];
          if (targets.length === 0) return;
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => actions.runInstall(["--skill", targets.join(","), "--force", ...baseArgs]));
          state.checkedSkills.clear();
          invalidateSnapshot();
          setStatus(rc === 0 ? `Updated ${targets.length} skill(s)` : `Update completed with errors`, rc === 0 ? "ok" : "err");
          render();
          return;
        }
        if (_str === "x") {
          const targets = state.checkedSkills.size > 0 ? [...state.checkedSkills] : curItem ? [curItem.id] : [];
          if (targets.length === 0) return;
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => {
            let code = 0;
            for (const sid of targets) {
              const r = actions.runUninstall(["--skill", sid, ...baseArgs]);
              if (r !== 0) code = r;
            }
            return code;
          });
          state.checkedSkills.clear();
          invalidateSnapshot();
          setStatus(rc === 0 ? `Uninstalled selected skill(s)` : `Uninstall finished with warnings`, rc === 0 ? "ok" : "warn");
          render();
          return;
        }
      }

      if (state.view === "playbooks") {
        if (_str === "v" || key.name === "tab") {
          state.playbookTab = state.playbookTab === 0 ? 1 : 0;
          state.cursor = 0;
          state.scroll = 0;
          render(snap);
          return;
        }
        if (key.name === "return" && curItem && state.playbookTab === 0) {
          showFullPlaybook(curItem);
          render(snap, listRows);
          return;
        }
      }

      if (state.view === "mcp" && curItem) {
        if (_str === "o") {
          showMcpSetupGuide(curItem);
          render(snap, listRows);
          return;
        }
        if (key.name === "return" || _str === "i") {
          const cfgPath = getMcpPath();
          try {
            const merged = installMcpServerConfig(curItem, cfgPath, {
              dryRun: state.dryRun,
              scope: state.scope,
              projectDir: state.projectDir,
            });
            invalidateSnapshot();
            const cfgJson = JSON.stringify(merged.mcpServers || {});
            const needsProjectPlaceholder = cfgJson.includes("<PROJECT_DIR>");
            setStatus(
              state.dryRun
                ? `[DRY-RUN] Would write ${curItem.id} into ${cfgPath}`
                : needsProjectPlaceholder
                ? `Configured ${curItem.name} in ${cfgPath} (replace <PROJECT_DIR> with repo path)`
                : `Configured ${curItem.name} in ${cfgPath}`,
              "ok"
            );
          } catch (err) {
            setStatus(err.message, "err");
          }
          render();
          return;
        }
      }

      if (state.view === "plugins" && curItem) {
        if (key.name === "return" || _str === "i") {
          const rc = suspendAndRun(() => {
            if (curItem.id === "docker-sandboxes") {
              const report = inspectDockerSandboxEnvironment();
              console.log(`Installing Docker Sandboxes (sbx) -> ${curItem.cmd}`);
              if (!report.supportedLocalMicroVM) {
                console.log(`[WARN] Local microVMs note: ${report.reason}`);
              }
            }
            if (state.dryRun) {
              console.log(`[DRY] Would run: ${curItem.cmd}`);
              return 0;
            }
            return spawnSync(curItem.cmd, { stdio: "inherit", shell: true }).status ?? 1;
          });
          invalidateSnapshot({ tools: true });
          setStatus(rc === 0 ? `Installed/ran ${curItem.name}` : `Command failed (${rc})`, rc === 0 ? "ok" : "err");
          render();
          return;
        }
        if (_str === "r" && curItem.kind === "plugin") {
          const rc = suspendAndRun(() =>
            actions.runPluginSubcommand(["run", curItem.id, "version", ...(state.dryRun ? ["--dry-run"] : [])])
          );
          setStatus(rc === 0 ? `Ran '${curItem.id} version'` : `Failed (${rc})`, rc === 0 ? "ok" : "err");
          render(snap, listRows);
          return;
        }
      }

      if (state.view === "video" && key.name === "return" && curItem) {
        if (curItem.id === "__new__") {
          state.inputMode = "newVideo";
          state.inputBuffer = "";
          render(snap, listRows);
          return;
        }
        const pyBin = process.platform === "win32" ? "python" : "python3";
        suspendAndRun(() => {
          const args =
            curItem.id === "__tools__"
              ? ["tools"]
              : curItem.id === "__config__"
              ? ["config", "check"]
              : ["status", curItem.id];
          return (
            spawnSync(pyBin, [path.join(repoRoot, "scripts", "creator.py"), ...args], {
              stdio: "inherit",
            }).status ?? 1
          );
        });
        render(snap, listRows);
        return;
      }

      if ((state.view === "apps" || state.view === "resources") && key.name === "return" && curItem) {
        const res = openUrlInBrowser(curItem.url);
        if (!res.ok) {
          setStatus(`Failed to open ${curItem.url}: ${res.error}`, "err");
        } else if (res.dryRun) {
          setStatus(`[DRY-RUN] Would open ${curItem.url}`, "info");
        } else {
          setStatus(`Opened ${curItem.name} -> ${curItem.url}`, "ok");
        }
        render(snap, listRows);
        return;
      }

      if (state.view === "doctor" && (key.name === "return" || _str === "r") && curItem) {
        if (curItem.id === "__self_update__") {
          triggerSelfUpdate();
          render();
          return;
        }
        if (curItem.id === "__repair__" || curItem.kind === "broken-skill" || curItem.kind === "stale-manifest") {
          const baseArgs = ["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir];
          if (state.dryRun) baseArgs.push("--dry-run");
          const rc = suspendAndRun(() => actions.runRepair(baseArgs));
          invalidateSnapshot();
          setStatus(rc === 0 ? "Repair complete" : "Repair finished with errors", rc === 0 ? "ok" : "err");
          render();
          return;
        }
        if (curItem.id === "__verify__") {
          suspendAndRun(() =>
            actions.runVerify(["--agent", state.agent, "--scope", state.scope, "--project-dir", state.projectDir])
          );
          invalidateSnapshot({ tools: true });
          render();
          return;
        }
      }
    };

    process.stdin.on("keypress", onKey);
    process.stdout.on("resize", onResize);
    render();
  });
}
