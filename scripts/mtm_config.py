
#!/usr/bin/env python3

import json
import shutil
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
CONFIG_FILE = ROOT / "config" / "mtm.config.json"

REQUIRED_SECTIONS = [
    "system",
    "paths",
    "production",
    "tools",
    "ai",
    "approvals",
    "automation"
]

CLI_TOOLS = {
    "manim": "manim",
    "blender": "blender",
    "ffmpeg": "ffmpeg",
    "ffprobe": "ffprobe"
}

MAC_APPS = {
    "davinci_resolve": [
        "/Applications/DaVinci Resolve/DaVinci Resolve.app"
    ],
    "audacity": [
        "/Applications/Audacity.app"
    ],
    "obsidian": [
        "/Applications/Obsidian.app"
    ]
}


def load_config():
    if not CONFIG_FILE.exists():
        raise FileNotFoundError(
            f"Configuration file missing: {CONFIG_FILE}"
        )

    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def resolve_path(value):
    if not value:
        return None

    path = Path(value).expanduser()

    if not path.is_absolute():
        path = ROOT / path

    return path.resolve()


def validate_config(config):
    errors = []

    for section in REQUIRED_SECTIONS:
        if section not in config:
            errors.append(f"Missing configuration section: {section}")

    if errors:
        return errors

    required_paths = [
        "creator_kit",
        "projects",
        "templates",
        "exports",
        "obsidian_vault_path",
        "obsidian_mtm_folder"
    ]

    for key in required_paths:
        if key not in config["paths"]:
            errors.append(f"Missing paths setting: {key}")

    production = config["production"]

    if production.get("default_frame_rate", 0) <= 0:
        errors.append("Frame rate must be greater than zero.")

    if production.get("audio_sample_rate", 0) <= 0:
        errors.append("Audio sample rate must be greater than zero.")

    if config["ai"].get("monthly_api_budget_usd", -1) < 0:
        errors.append("API budget cannot be negative.")

    return errors


def check_paths(config):
    print("\nPATH STATUS")
    print("-" * 45)

    for name in ["creator_kit", "projects", "templates", "exports"]:
        value = config["paths"].get(name)
        path = resolve_path(value)

        if path and path.exists():
            status = "FOUND"
        else:
            status = "MISSING"

        print(f"{name:22} {status}")
        if path:
            print(f"  {path}")

    vault_value = config["paths"].get("obsidian_vault_path")
    vault_path = resolve_path(vault_value)

    if vault_path is None:
        print(f"{'obsidian_vault_path':22} NOT CONFIGURED")
    else:
        status = "FOUND" if vault_path.is_dir() else "MISSING"
        print(f"{'obsidian_vault_path':22} {status}")
        print(f"  {vault_path}")


def check_tools(config):
    print("\nTOOL STATUS")
    print("-" * 45)

    for name, command in CLI_TOOLS.items():
        settings = config["tools"].get(name, {})
        enabled = settings.get("enabled", False)
        executable = shutil.which(command)

        if not enabled:
            status = "DISABLED"
        elif executable:
            status = "AVAILABLE"
        else:
            status = "NOT FOUND"

        print(f"{name:22} {status}")

        if executable:
            print(f"  {executable}")

    for name, app_paths in MAC_APPS.items():
        settings = config["tools"].get(name, {})
        enabled = settings.get("enabled", False)

        found_path = next(
            (Path(p) for p in app_paths if Path(p).exists()),
            None
        )

        if not enabled:
            status = "DISABLED"
        elif found_path:
            status = "AVAILABLE"
        else:
            status = "NOT FOUND"

        print(f"{name:22} {status}")

        if found_path:
            print(f"  {found_path}")

    print("\nAdditional runtime checks")
    print("-" * 45)

    for command in ["python3", "node", "npm"]:
        executable = shutil.which(command)
        status = "AVAILABLE" if executable else "NOT FOUND"
        print(f"{command:22} {status}")

        if executable:
            print(f"  {executable}")


def show_settings(config):
    print("\nMTM SYSTEM SETTINGS")
    print("-" * 45)

    print("System:", config["system"].get("name"))
    print("Version:", config["system"].get("version"))
    print("Timezone:", config["system"].get("timezone"))

    print("\nPRODUCTION")
    for key, value in config["production"].items():
        print(f"{key}: {value}")

    print("\nAI")
    for key, value in config["ai"].items():
        print(f"{key}: {value}")

    print("\nAUTOMATION")
    for key, value in config["automation"].items():
        print(f"{key}: {value}")


def main():
    command = sys.argv[1] if len(sys.argv) > 1 else "check"

    if command not in ["check", "show"]:
        print("Usage: python3 scripts/mtm_config.py [check|show]")
        sys.exit(1)

    try:
        config = load_config()
        errors = validate_config(config)

        print("\nMODEL TO METHOD — CONFIGURATION MANAGER")
        print("=" * 45)

        if errors:
            print("\nCONFIGURATION ERRORS")
            for error in errors:
                print(f"- {error}")
            sys.exit(1)

        print("\nConfiguration: VALID")

        if command == "show":
            show_settings(config)

        check_paths(config)
        check_tools(config)

        print("\n" + "=" * 45)
        print("Configuration inspection complete.")

    except (FileNotFoundError, json.JSONDecodeError) as error:
        print(f"\nERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
