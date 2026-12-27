/**
 * CreatorKit Studio — Cross-Platform Tool Plugin Loader & Runner
 * Reads YAML manifests from plugins/*.yaml (shared with the Go CLI in cmd/).
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function stripQuotes(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

/**
 * Minimal deterministic parser for CreatorKit Studio plugin YAML manifests.
 * Supports top-level scalar fields and one-level nested maps (`install`, `commands`).
 */
export function parsePluginYaml(text, fallbackId = "") {
  const result = {
    id: fallbackId,
    name: fallbackId,
    type: "util",
    description: "",
    install: {},
    commands: {},
  };

  let section = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const indent = rawLine.length - rawLine.trimStart().length;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawVal = trimmed.slice(colonIdx + 1).trim();

    if (indent === 0) {
      if (rawVal === "") {
        section = key;
        if (!result[section] || typeof result[section] !== "object") {
          result[section] = {};
        }
      } else {
        section = null;
        result[key] = stripQuotes(rawVal);
      }
    } else if (section && typeof result[section] === "object") {
      result[section][key] = stripQuotes(rawVal);
    }
  }

  return result;
}

export function detectPluginOS() {
  if (process.platform === "darwin") return "mac";
  if (process.platform === "win32") return "windows";
  return "linux";
}

export function loadToolPlugins(pluginsDir) {
  if (!fs.existsSync(pluginsDir)) return [];
  const entries = fs
    .readdirSync(pluginsDir)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .sort();

  const plugins = [];
  for (const filename of entries) {
    const fullPath = path.join(pluginsDir, filename);
    const id = filename.replace(/\.(yaml|yml)$/, "");
    const raw = fs.readFileSync(fullPath, "utf8");
    const parsed = parsePluginYaml(raw, id);
    parsed.id = id;
    parsed.manifestPath = `plugins/${filename}`;
    plugins.push(parsed);
  }
  return plugins;
}

export function findToolPlugin(plugins, query) {
  const q = String(query || "").trim().toLowerCase();
  return plugins.find(
    (p) => p.id.toLowerCase() === q || p.name.toLowerCase() === q
  );
}

export function resolveInstallCommand(plugins, appOrPluginName, osKey = detectPluginOS()) {
  const matched = findToolPlugin(plugins, appOrPluginName);
  if (matched && matched.install?.[osKey]) {
    return {
      source: `plugin:${matched.id}`,
      label: matched.name,
      command: matched.install[osKey],
    };
  }

  const safeName = String(appOrPluginName || "").trim();
  if (osKey === "mac") {
    return { source: "package-manager", label: safeName, command: `brew install ${safeName}` };
  }
  if (osKey === "windows") {
    return { source: "package-manager", label: safeName, command: `winget install -e --id ${safeName}` };
  }
  return { source: "package-manager", label: safeName, command: `sudo apt install -y ${safeName}` };
}

export function resolveCleanupCommands(osKey = detectPluginOS()) {
  if (osKey === "mac") return ["brew cleanup"];
  if (osKey === "windows") return ["winget source update"];
  return ["sudo apt autoremove -y", "sudo apt clean"];
}

export function executeShellCommand(command, { dryRun = false } = {}) {
  if (dryRun) {
    console.log(`[DRY]   Would run: ${command}`);
    return 0;
  }
  const res = spawnSync(command, { stdio: "inherit", shell: true });
  return res.status ?? 1;
}
