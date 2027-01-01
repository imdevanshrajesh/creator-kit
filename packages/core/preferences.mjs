import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { isSupportedAgent } from "../adapters/index.mjs";

export const DEFAULT_PREFERENCES = {
  schema_version: "1.0.0",
  first_run_completed: false,
  default_agent: "antigravity",
  default_scope: "global",
  default_project_dir: "",
  custom_skills_dir: "",
  auto_discovery_installed: false,
  updated_at: "",
};

export function getPreferencesPath() {
  if (process.env.CREATOR_KIT_PREFS_FILE) {
    return path.resolve(process.env.CREATOR_KIT_PREFS_FILE);
  }
  const home = os.homedir();
  if (process.platform === "win32") {
    const base = process.env.APPDATA || path.join(home, "AppData", "Roaming");
    return path.join(base, "creator-kit", "preferences.json");
  }
  const xdg = process.env.XDG_CONFIG_HOME || path.join(home, ".config");
  return path.join(xdg, "creator-kit", "preferences.json");
}

export function loadPreferences() {
  const prefsPath = getPreferencesPath();
  if (!fs.existsSync(prefsPath)) {
    return {
      exists: false,
      path: prefsPath,
      data: { ...DEFAULT_PREFERENCES },
    };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(prefsPath, "utf8"));
    const agent = isSupportedAgent(raw?.default_agent)
      ? raw.default_agent
      : DEFAULT_PREFERENCES.default_agent;
    const scope =
      raw?.default_scope === "project" || raw?.default_scope === "global"
        ? raw.default_scope
        : DEFAULT_PREFERENCES.default_scope;
    return {
      exists: true,
      path: prefsPath,
      data: {
        ...DEFAULT_PREFERENCES,
        ...(raw && typeof raw === "object" ? raw : {}),
        default_agent: agent,
        default_scope: scope,
      },
    };
  } catch {
    return {
      exists: false,
      path: prefsPath,
      data: { ...DEFAULT_PREFERENCES },
    };
  }
}

export function savePreferences(updates = {}) {
  const current = loadPreferences();
  const nextAgent = isSupportedAgent(updates.default_agent)
    ? updates.default_agent
    : current.data.default_agent;
  const nextScope =
    updates.default_scope === "project" || updates.default_scope === "global"
      ? updates.default_scope
      : current.data.default_scope;

  const merged = {
    ...current.data,
    ...updates,
    default_agent: nextAgent,
    default_scope: nextScope,
    schema_version: "1.0.0",
    updated_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  };

  fs.mkdirSync(path.dirname(current.path), { recursive: true });
  fs.writeFileSync(current.path, `${JSON.stringify(merged, null, 2)}\n`, "utf8");
  return { path: current.path, data: merged };
}

export function resetPreferences() {
  const prefsPath = getPreferencesPath();
  if (fs.existsSync(prefsPath)) {
    fs.rmSync(prefsPath, { force: true });
    return true;
  }
  return false;
}
