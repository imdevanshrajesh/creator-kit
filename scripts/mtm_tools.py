
#!/usr/bin/env python3

import argparse
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"
CONFIG_FILE = ROOT / "config" / "mtm.config.json"

CLI_TOOLS = {
    "python3": ["--version"],
    "node": ["--version"],
    "npm": ["--version"],
    "git": ["--version"],
    "ffmpeg": ["-version"],
    "ffprobe": ["-version"],
    "manim": ["--version"],
    "blender": ["--version"],
}

APP_CANDIDATES = {
    "DaVinci Resolve": [
        "/Applications/DaVinci Resolve/DaVinci Resolve.app",
        "/Applications/Blackmagic Design/DaVinci Resolve/DaVinci Resolve.app",
        "~/Applications/DaVinci Resolve.app",
    ],
    "Audacity": [
        "/Applications/Audacity.app",
        "~/Applications/Audacity.app",
    ],
    "Obsidian": [
        "/Applications/Obsidian.app",
        "~/Applications/Obsidian.app",
    ],
    "Inkscape": [
        "/Applications/Inkscape.app",
        "~/Applications/Inkscape.app",
    ],
    "Antigravity": [
        "/Applications/Antigravity.app",
        "~/Applications/Antigravity.app",
    ],
}


def load_config():
    if not CONFIG_FILE.exists():
        raise FileNotFoundError(f"Configuration not found: {CONFIG_FILE}")

    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def get_tool_settings(config):
    return config.get("tools", {})


def detect_cli_tools(settings):
    results = {}

    for name, version_args in CLI_TOOLS.items():
        # Core runtimes are always checked.
        # Other tools are checked only when enabled in config.
        if name in ("python3", "node", "npm", "git"):
            enabled = True
        else:
            enabled = settings.get(name, {}).get("enabled", True)

        if not enabled:
            results[name] = {
                "enabled": False,
                "installed": None,
                "path": None,
                "version": None,
            }
            continue

        executable = shutil.which(name)

        if not executable:
            results[name] = {
                "enabled": True,
                "installed": False,
                "path": None,
                "version": None,
            }
            continue

        version = None

        try:
            completed = subprocess.run(
                [executable] + version_args,
                capture_output=True,
                text=True,
                timeout=8,
                check=False,
            )

            output = completed.stdout.strip() or completed.stderr.strip()

            if output:
                version = output.splitlines()[0][:180]

        except (subprocess.TimeoutExpired, OSError):
            version = "Installed; version check unavailable"

        results[name] = {
            "enabled": True,
            "installed": True,
            "path": executable,
            "version": version,
        }

    return results


def locate_app(candidates):
    for candidate in candidates:
        path = Path(candidate).expanduser()

        if path.exists() and path.suffix == ".app":
            return str(path)

    # Fallback: ask macOS Spotlight to locate the application.
    if shutil.which("mdfind"):
        for candidate in candidates:
            app_name = Path(candidate).name

            try:
                result = subprocess.run(
                    [
                        "mdfind",
                        "kMDItemContentType == "
                        "'com.apple.application-bundle' "
                        f"&& kMDItemFSName == '{app_name}'",
                    ],
                    capture_output=True,
                    text=True,
                    timeout=5,
                    check=False,
                )

                for line in result.stdout.splitlines():
                    found = Path(line.strip())

                    if found.exists() and found.suffix == ".app":
                        return str(found)

            except (subprocess.TimeoutExpired, OSError):
                continue

    return None


def detect_apps(settings):
    results = {}

    app_to_config = {
        "DaVinci Resolve": "davinci_resolve",
        "Audacity": "audacity",
        "Obsidian": "obsidian",
        "Inkscape": "inkscape",
        "Antigravity": "antigravity",
    }

    for app_name, candidates in APP_CANDIDATES.items():
        config_key = app_to_config[app_name]
        enabled = settings.get(config_key, {}).get("enabled", True)

        if not enabled:
            results[app_name] = {
                "enabled": False,
                "installed": None,
                "path": None,
            }
            continue

        path = locate_app(candidates)

        results[app_name] = {
            "enabled": True,
            "installed": path is not None,
            "path": path,
        }

    return results


def build_report():
    config = load_config()
    settings = get_tool_settings(config)

    return {
        "system": {
            "name": config.get("system", {}).get(
                "name", "MTM Creator Kit"
            ),
            "version": config.get("system", {}).get(
                "version", "unknown"
            ),
        },
        "cli_tools": detect_cli_tools(settings),
        "applications": detect_apps(settings),
    }


def print_report(report):
    print("\nMODEL TO METHOD — TOOL DETECTOR")
    print("=" * 42)

    print("\nCOMMAND-LINE TOOLS")
    print("-" * 42)

    for name, item in report["cli_tools"].items():
        if not item["enabled"]:
            status = "DISABLED"
        elif item["installed"]:
            status = "FOUND"
        else:
            status = "NOT FOUND"

        print(f"\n{name}: {status}")

        if item["path"]:
            print(f"  Path: {item['path']}")

        if item["version"]:
            print(f"  Version: {item['version']}")

    print("\nDESKTOP APPLICATIONS")
    print("-" * 42)

    for name, item in report["applications"].items():
        if not item["enabled"]:
            status = "DISABLED"
        elif item["installed"]:
            status = "FOUND"
        else:
            status = "NOT FOUND"

        print(f"\n{name}: {status}")

        if item["path"]:
            print(f"  Path: {item['path']}")

    cli_missing = [
        name for name, item in report["cli_tools"].items()
        if item["enabled"] and not item["installed"]
    ]

    apps_missing = [
        name for name, item in report["applications"].items()
        if item["enabled"] and not item["installed"]
    ]

    print("\n" + "=" * 42)
    print("SUMMARY")
    print(f"Missing command-line tools: {len(cli_missing)}")
    print(f"Missing applications: {len(apps_missing)}")

    if cli_missing:
        print("CLI missing:", ", ".join(cli_missing))

    if apps_missing:
        print("Applications missing:", ", ".join(apps_missing))

    print("\nDetection complete. No software was installed or changed.")


def main():
    parser = argparse.ArgumentParser(
        description="Detect MTM production tools on this Mac."
    )

    parser.add_argument(
        "--json",
        action="store_true",
        help="Print machine-readable JSON output.",
    )

    args = parser.parse_args()

    try:
        report = build_report()

        if args.json:
            print(json.dumps(report, indent=2))
        else:
            print_report(report)

    except (FileNotFoundError, json.JSONDecodeError) as error:
        print(f"ERROR: {error}")
        raise SystemExit(1)


if __name__ == "__main__":
    main()
