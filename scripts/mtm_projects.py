
#!/usr/bin/env python3

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_FILE = ROOT / "config" / "mtm.config.json"

STAGES = [
    "research",
    "script",
    "storyboard",
    "scenes",
    "audio",
    "edit",
    "logs",
]

STATUSES = [
    "planning",
    "research",
    "script",
    "storyboard",
    "animation",
    "audio",
    "assembly",
    "quality_control",
    "ready_for_review",
    "completed",
    "archived",
]


def load_config():
    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def get_projects_dir():
    config = load_config()
    return Path(config["paths"]["projects"]).expanduser()


def load_project(project_path):
    metadata = project_path / "project.json"

    if not metadata.exists():
        raise FileNotFoundError(f"Missing project.json: {project_path}")

    with metadata.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_project(project_path, data):
    metadata = project_path / "project.json"

    with metadata.open("w", encoding="utf-8") as file:
        json.dump(data, file, indent=2)
        file.write("\n")


def list_projects():
    projects_dir = get_projects_dir()

    if not projects_dir.exists():
        print("Projects directory does not exist.")
        return

    projects = sorted(
        path for path in projects_dir.iterdir()
        if path.is_dir() and (path / "project.json").exists()
    )

    if not projects:
        print("No projects found.")
        return

    print("\nMODEL TO METHOD — PROJECTS")
    print("=" * 65)

    for path in projects:
        data = load_project(path)

        print(f"\nTitle:   {data.get('title', path.name)}")
        print(f"ID:      {data.get('id', path.name)}")
        print(f"Status:  {data.get('status', 'unknown')}")
        print(f"Created: {data.get('created', 'unknown')}")
        print(f"Path:    {path}")


def inspect_project(project_id):
    path = get_projects_dir() / project_id
    data = load_project(path)

    print("\nPROJECT DETAILS")
    print("=" * 50)

    for key, value in data.items():
        if key != "stages":
            print(f"{key}: {value}")

    print("\nPROJECT FOLDER CHECK")
    print("-" * 50)

    for folder in STAGES:
        exists = (path / folder).is_dir()
        marker = "[FOUND]" if exists else "[MISSING]"
        print(f"{marker} {folder}")


def update_status(project_id, status):
    if status not in STATUSES:
        raise ValueError(
            f"Invalid status. Choose from: {', '.join(STATUSES)}"
        )

    path = get_projects_dir() / project_id
    data = load_project(path)

    data["status"] = status
    data["version"] = data.get("version", 1) + 1

    save_project(path, data)

    print(f"Updated {project_id}")
    print(f"New status: {status}")


def main():
    parser = argparse.ArgumentParser(
        description="MTM Project Manager"
    )

    subparsers = parser.add_subparsers(
        dest="command",
        required=True
    )

    subparsers.add_parser("list")

    inspect_parser = subparsers.add_parser("inspect")
    inspect_parser.add_argument("project_id")

    status_parser = subparsers.add_parser("status")
    status_parser.add_argument("project_id")
    status_parser.add_argument("status", choices=STATUSES)

    args = parser.parse_args()

    try:
        if args.command == "list":
            list_projects()
        elif args.command == "inspect":
            inspect_project(args.project_id)
        elif args.command == "status":
            update_status(args.project_id, args.status)

    except (
        FileNotFoundError,
        json.JSONDecodeError,
        KeyError,
        ValueError,
    ) as error:
        print(f"\nERROR: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
