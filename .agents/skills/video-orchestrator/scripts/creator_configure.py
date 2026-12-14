#!/usr/bin/env python3
"""Inspect and safely update Creator Kit configuration and first-run status."""

import argparse
import importlib.util
import json
import os
import shutil
import sys
from pathlib import Path


ALLOWED_TYPES = {
    "system.owner": str,
    "system.timezone": str,
    "paths.obsidian_folder": str,
    "production.default_aspect_ratio": str,
    "production.default_resolution": str,
    "production.default_frame_rate": int,
    "production.audio_sample_rate": int,
    "production.video_format": str,
    "production.video_codec": str,
    "production.audio_master_format": str,
    "tools.manim.enabled": bool,
    "tools.manim.quality": str,
    "tools.remotion.enabled": bool,
    "tools.blender.enabled": bool,
    "tools.davinci_resolve.enabled": bool,
    "tools.audacity.enabled": bool,
    "tools.ffmpeg.enabled": bool,
    "tools.ffprobe.enabled": bool,
    "tools.obsidian.enabled": bool,
    "tools.antigravity.enabled": bool,
    "ai.research_only_when_video_created": bool,
    "ai.allow_external_llm": bool,
    "ai.require_source_verification": bool,
    "ai.allow_paid_api_calls": bool,
    "ai.monthly_api_budget_usd": (int, float),
    "automation.auto_save": bool,
    "automation.auto_create_project_folders": bool,
    "automation.auto_validate_files": bool,
    "automation.auto_archive_approved_outputs": bool,
}

VALID_QUALITIES = {"low", "medium", "high"}
VALID_RESOLUTIONS = {"1280x720", "1920x1080", "2560x1440", "3840x2160"}


def find_creator_kit_root(explicit_root=None):
    """Locate the creator-kit root directory."""
    candidates = []
    if explicit_root:
        candidates.append(Path(explicit_root).expanduser().resolve())
    if os.environ.get("CREATOR_KIT_ROOT"):
        candidates.append(Path(os.environ["CREATOR_KIT_ROOT"]).expanduser().resolve())

    script_ancestor = Path(__file__).resolve().parents[4]
    candidates.append(script_ancestor)
    candidates.append(Path.cwd().resolve())
    candidates.append((Path.home() / "creator-kit").resolve())

    for candidate in candidates:
        if (candidate / "config" / "creator-kit.config.json").is_file() and (
            candidate / "scripts" / "creator.py"
        ).is_file():
            return candidate

    raise FileNotFoundError(
        "Could not locate creator-kit root. Pass --root /path/to/creator-kit "
        "or set the CREATOR_KIT_ROOT environment variable."
    )


def load_creator_config_module(kit_root):
    """Load the repo's scripts/creator_config.py so validation rules stay single-sourced."""
    scripts_dir = str(kit_root / "scripts")
    if scripts_dir not in sys.path:
        sys.path.insert(0, scripts_dir)
    module_path = kit_root / "scripts" / "creator_config.py"
    spec = importlib.util.spec_from_file_location("creator_config", module_path)
    if spec is None or spec.loader is None:
        raise ImportError(f"Unable to load {module_path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def config_file_path(kit_root):
    return kit_root / "config" / "creator-kit.config.json"


def load_config(kit_root):
    with config_file_path(kit_root).open("r", encoding="utf-8") as handle:
        return json.load(handle)


def save_config(kit_root, config):
    with config_file_path(kit_root).open("w", encoding="utf-8") as handle:
        json.dump(config, handle, indent=2)
        handle.write("\n")


def parse_typed_value(raw_value, expected_type):
    if expected_type is bool:
        lowered = raw_value.strip().lower()
        if lowered in {"true", "1", "yes", "on"}:
            return True
        if lowered in {"false", "0", "no", "off"}:
            return False
        raise ValueError(f"Expected boolean (true/false), got: {raw_value}")
    if expected_type is int:
        return int(raw_value)
    if expected_type == (int, float):
        num = float(raw_value)
        return int(num) if num.is_integer() else num
    return raw_value


def set_nested_value(config, dotted_key, raw_value):
    if dotted_key not in ALLOWED_TYPES:
        raise ValueError(
            f"Unsupported or protected config key '{dotted_key}'. "
            f"Allowed keys: {', '.join(sorted(ALLOWED_TYPES))}"
        )

    typed_value = parse_typed_value(raw_value, ALLOWED_TYPES[dotted_key])

    if dotted_key == "tools.manim.quality" and typed_value not in VALID_QUALITIES:
        raise ValueError(f"Invalid manim quality '{typed_value}'. Choose: low, medium, high")

    if dotted_key == "production.default_resolution" and typed_value not in VALID_RESOLUTIONS:
        raise ValueError(
            f"Invalid resolution '{typed_value}'. Choose: {', '.join(sorted(VALID_RESOLUTIONS))}"
        )

    if dotted_key == "paths.obsidian_folder":
        if not typed_value or Path(typed_value).is_absolute():
            raise ValueError("obsidian_folder must be a non-empty relative folder name.")

    parts = dotted_key.split(".")
    target = config
    for part in parts[:-1]:
        target = target.setdefault(part, {})
    target[parts[-1]] = typed_value


def build_readiness_report(kit_root, config_mod):
    config = load_config(kit_root)
    config_errors = config_mod.validate_config(config)

    vault_raw = config.get("paths", {}).get("obsidian_vault_path", "")
    vault_path = Path(vault_raw).expanduser().resolve() if vault_raw else None
    vault_ready = bool(vault_raw) and vault_path is not None and vault_path.is_dir()

    cli_status = {}
    for tool in ("python3", "node", "npm", "ffmpeg", "ffprobe", "manim", "blender"):
        enabled = (
            True
            if tool in {"python3", "node", "npm"}
            else config.get("tools", {}).get(tool, {}).get("enabled", True)
        )
        cli_status[tool] = {
            "enabled": enabled,
            "installed": shutil.which(tool) is not None,
        }

    pending_setup = []
    if config_errors:
        pending_setup.append("Fix configuration errors in config/creator-kit.config.json")
    if not vault_raw:
        pending_setup.append("Configure Obsidian vault path (paths.obsidian_vault_path)")
    elif not vault_ready:
        pending_setup.append(f"Configured Obsidian vault directory not found: {vault_raw}")

    missing_enabled_cli = [
        name
        for name, info in cli_status.items()
        if info["enabled"] and not info["installed"]
    ]
    if missing_enabled_cli:
        pending_setup.append(
            "Install or disable missing enabled CLI tools: " + ", ".join(missing_enabled_cli)
        )

    return {
        "creator_kit_root": str(kit_root),
        "config_valid": len(config_errors) == 0,
        "config_errors": config_errors,
        "first_run_needed": (not vault_ready) or bool(config_errors),
        "obsidian": {
            "vault_path": vault_raw,
            "vault_ready": vault_ready,
            "folder": config.get("paths", {}).get("obsidian_folder", "CreatorKit"),
        },
        "production": config.get("production", {}),
        "ai": config.get("ai", {}),
        "system": config.get("system", {}),
        "cli_tools": cli_status,
        "pending_setup": pending_setup,
    }


def print_status(report):
    print("\nCREATOR KIT FIRST-RUN & CONFIGURATION STATUS")
    print("=" * 55)
    print(f"Creator Kit Root: {report['creator_kit_root']}")
    print(f"Config Valid:     {report['config_valid']}")
    print(f"Owner:            {report['system'].get('owner', 'creator')}")
    print(f"Timezone:         {report['system'].get('timezone', 'UTC')}")
    print(
        "Obsidian Vault:   "
        + (report["obsidian"]["vault_path"] if report["obsidian"]["vault_ready"] else "NOT CONFIGURED")
    )
    print(f"Obsidian Folder:  {report['obsidian']['folder']}")
    prod = report["production"]
    print(
        f"Defaults:         {prod.get('default_resolution')} @ "
        f"{prod.get('default_frame_rate')}fps ({prod.get('default_aspect_ratio')}), "
        f"audio {prod.get('audio_sample_rate')}Hz"
    )
    ai = report["ai"]
    print(
        f"Paid APIs:        {'ENABLED' if ai.get('allow_paid_api_calls') else 'DISABLED'} "
        f"(budget: ${ai.get('monthly_api_budget_usd', 0)}/mo)"
    )

    print("\nCLI Tools:")
    for name, info in report["cli_tools"].items():
        if not info["enabled"]:
            state = "DISABLED"
        elif info["installed"]:
            state = "INSTALLED"
        else:
            state = "MISSING"
        print(f"  - {name:10} {state}")

    print("\nPending Setup Items:")
    if report["pending_setup"]:
        for item in report["pending_setup"]:
            print(f"  - {item}")
    else:
        print("  - None. Ready for production.")
    print("=" * 55)


def main():
    parser = argparse.ArgumentParser(
        description="Inspect and update Creator Kit configuration."
    )
    parser.add_argument(
        "--root",
        help="Path to creator-kit root (defaults to auto-detection).",
    )
    parser.add_argument(
        "--status",
        action="store_true",
        help="Show first-run and configuration readiness.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Output status as JSON.",
    )
    parser.add_argument(
        "--vault",
        help="Set paths.obsidian_vault_path to an existing directory.",
    )
    parser.add_argument(
        "--set",
        action="append",
        default=[],
        metavar="KEY=VALUE",
        help="Update a supported config key (can be passed multiple times).",
    )

    args = parser.parse_args()

    try:
        kit_root = find_creator_kit_root(args.root)
        config_mod = load_creator_config_module(kit_root)

        if args.vault or args.set:
            config = load_config(kit_root)
            if args.vault:
                vault = Path(args.vault).expanduser().resolve()
                if not vault.is_dir():
                    raise FileNotFoundError(f"Vault folder does not exist: {vault}")
                config.setdefault("paths", {})["obsidian_vault_path"] = str(vault)
                print(f"Updated obsidian_vault_path: {vault}")

            for item in args.set:
                if "=" not in item:
                    raise ValueError(f"Invalid --set format '{item}'. Use KEY=VALUE.")
                key, value = item.split("=", 1)
                set_nested_value(config, key.strip(), value.strip())
                print(f"Updated {key.strip()} = {value.strip()}")

            errors = config_mod.validate_config(config)
            if errors:
                raise ValueError("Configuration validation failed: " + "; ".join(errors))

            save_config(kit_root, config)

        if args.status or args.json or (not args.vault and not args.set):
            report = build_readiness_report(kit_root, config_mod)
            if args.json:
                print(json.dumps(report, indent=2))
            else:
                print_status(report)

    except (FileNotFoundError, ImportError, ValueError, json.JSONDecodeError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
