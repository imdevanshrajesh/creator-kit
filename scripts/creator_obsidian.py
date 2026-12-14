#!/usr/bin/env python3

import argparse
import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

from creator_common import get_project_path, load_config, save_config

ARCHIVE_FILES = [
    "project.json",
    "research/research.md",
    "script/script.md",
    "storyboard/storyboard.md",
    "audio/audio-plan.md",
    "edit/edit-decision-list.md",
    "logs/production-log.md",
    "scenes/scenes.json",
    "assets/asset-manifest.json",
]


def get_vault_path(config):
    configured = config.get("paths", {}).get("obsidian_vault_path", "")

    if not configured:
        raise ValueError(
            "Obsidian vault is not configured. "
            "Run the configure command first."
        )

    vault = Path(configured).expanduser().resolve()

    if not vault.is_dir():
        raise FileNotFoundError(
            f"Obsidian vault directory does not exist: {vault}"
        )

    return vault


def get_archive_root(config, vault):
    folder = config["paths"].get("obsidian_folder", "CreatorKit")

    if not folder or Path(folder).is_absolute():
        raise ValueError("Invalid Obsidian folder setting.")

    destination = (vault / folder).resolve()

    if vault not in destination.parents:
        raise ValueError("Obsidian archive folder must be inside the vault.")

    return destination


def configure_vault(path_value):
    config = load_config()
    vault = Path(path_value).expanduser().resolve()

    if not vault.is_dir():
        raise FileNotFoundError(
            f"Folder does not exist: {vault}"
        )

    config.setdefault("paths", {})["obsidian_vault_path"] = str(vault)
    save_config(config)

    print("Obsidian vault configured.")
    print(f"Vault: {vault}")


def check_vault():
    config = load_config()
    vault = get_vault_path(config)
    destination = get_archive_root(config, vault)

    print("Obsidian connection check passed.")
    print(f"Vault: {vault}")
    print(f"Archive folder: {destination}")

    if destination.exists():
        print("Archive folder already exists.")
    else:
        print("Archive folder will be created when the first project is archived.")


def archive_project(project_id):
    config = load_config()
    vault = get_vault_path(config)
    project = get_project_path(project_id)
    archive_root = get_archive_root(config, vault)

    destination = archive_root / "Projects" / project_id

    if destination.exists():
        raise FileExistsError(
            f"Archive already exists: {destination}\n"
            "Nothing was overwritten. Rename or move the existing "
            "archive before retrying."
        )

    files_to_copy = []

    for relative in ARCHIVE_FILES:
        source = (project / relative).resolve()

        if project.resolve() not in source.parents:
            raise ValueError(f"Invalid project file path: {relative}")

        if source.is_file():
            files_to_copy.append((source, relative))

    if not files_to_copy:
        raise ValueError("No recognised project documents were found.")

    destination.mkdir(parents=True)

    try:
        for source, relative in files_to_copy:
            target = destination / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)

        index_file = destination / "Project-Archive.md"

        content = [
            f"# {project_id}",
            "",
            "Archived from Creator Kit.",
            "",
            f"- Archived: {datetime.now(timezone.utc).isoformat()}",
            f"- Project ID: `{project_id}`",
            "",
            "## Archived files",
            "",
        ]

        for _, relative in files_to_copy:
            content.append(f"- `{relative}`")

        content.extend([
            "",
            "## Notes",
            "",
            "Add your personal notes and reflections here.",
            "",
        ])

        index_file.write_text(
            "\n".join(content),
            encoding="utf-8",
        )

    except Exception:
        shutil.rmtree(destination, ignore_errors=True)
        raise

    print("Project archived successfully.")
    print(f"Destination: {destination}")
    print(f"Files copied: {len(files_to_copy)}")
    print("Original project files were not modified.")


def main():
    parser = argparse.ArgumentParser(
        description="Connect Creator Kit projects to an Obsidian vault."
    )

    subparsers = parser.add_subparsers(
        dest="command",
        required=True,
    )

    configure_parser = subparsers.add_parser(
        "configure",
        help="Set the Obsidian vault directory.",
    )
    configure_parser.add_argument("vault_path")

    subparsers.add_parser(
        "check",
        help="Check the configured vault.",
    )

    archive_parser = subparsers.add_parser(
        "archive",
        help="Archive a project into Obsidian.",
    )
    archive_parser.add_argument("project_id")

    args = parser.parse_args()

    try:
        if args.command == "configure":
            configure_vault(args.vault_path)

        elif args.command == "check":
            check_vault()

        elif args.command == "archive":
            archive_project(args.project_id)

    except (
        FileNotFoundError,
        FileExistsError,
        ValueError,
        KeyError,
        json.JSONDecodeError,
        OSError,
    ) as error:
        print(f"ERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
