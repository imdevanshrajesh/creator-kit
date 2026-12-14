
#!/usr/bin/env python3

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"

ASSET_CATEGORIES = [
    "images",
    "audio",
    "fonts",
    "video",
    "graphics",
    "other",
]

ASSET_TYPES = [
    "image",
    "audio",
    "font",
    "video",
    "graphic",
    "other",
]


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def slugify(value):
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "asset"


def get_project_path(project_id):
    if (
        not project_id
        or project_id in {".", ".."}
        or "/" in project_id
        or "\\" in project_id
    ):
        raise ValueError("Invalid project ID.")

    config_file = ROOT / "config" / "mtm.config.json"

    with config_file.open("r", encoding="utf-8") as file:
        config = json.load(file)

    projects_dir = Path(
        config["paths"]["projects"]
    ).expanduser().resolve()

    project_path = (projects_dir / project_id).resolve()

    if projects_dir not in project_path.parents:
        raise ValueError("Project path is outside the projects directory.")

    if not project_path.is_dir():
        raise FileNotFoundError(
            f"Project not found: {project_path}"
        )

    if not (project_path / "project.json").is_file():
        raise FileNotFoundError("Project is missing project.json.")

    return project_path


def manifest_path(project_path):
    return project_path / "assets" / "asset-manifest.json"


def ensure_asset_structure(project_path):
    assets_dir = project_path / "assets"
    assets_dir.mkdir(exist_ok=True)

    for category in ASSET_CATEGORIES:
        (assets_dir / category).mkdir(exist_ok=True)

    path = manifest_path(project_path)

    if not path.exists():
        manifest = {
            "schema_version": 1,
            "project_id": project_path.name,
            "created_at": timestamp(),
            "updated_at": timestamp(),
            "assets": [],
        }
        save_manifest(path, manifest)

    return path


def load_manifest(path):
    if not path.exists():
        raise FileNotFoundError(
            "Asset manifest not found. Run the init command first."
        )

    with path.open("r", encoding="utf-8") as file:
        manifest = json.load(file)

    if not isinstance(manifest.get("assets"), list):
        raise ValueError("Invalid asset manifest: assets must be a list.")

    return manifest


def save_manifest(path, manifest):
    manifest["updated_at"] = timestamp()

    with path.open("w", encoding="utf-8") as file:
        json.dump(manifest, file, indent=2)
        file.write("\n")


def resolve_project_file(project_path, relative_path):
    supplied = Path(relative_path).expanduser()

    if supplied.is_absolute():
        candidate = supplied.resolve()
    else:
        candidate = (project_path / supplied).resolve()

    if project_path.resolve() not in candidate.parents:
        raise ValueError(
            "Asset files must be inside the project folder."
        )

    if not candidate.is_file():
        raise FileNotFoundError(
            f"Asset file not found: {candidate}"
        )

    return candidate


def initialise(project_path):
    path = ensure_asset_structure(project_path)

    print("Asset folders ready:")
    for category in ASSET_CATEGORIES:
        print(f"  assets/{category}/")

    print(f"\nManifest: {path}")
    print("Existing manifest was preserved.")


def add_asset(
    project_path,
    name,
    asset_type,
    relative_path,
    source,
    licence,
    notes,
):
    if asset_type not in ASSET_TYPES:
        raise ValueError(
            f"Invalid type. Choose: {', '.join(ASSET_TYPES)}"
        )

    path = ensure_asset_structure(project_path)
    manifest = load_manifest(path)

    file_path = resolve_project_file(
        project_path,
        relative_path,
    )

    asset_id = slugify(name)

    existing_ids = {
        asset.get("id") for asset in manifest["assets"]
    }

    if asset_id in existing_ids:
        raise ValueError(
            f"An asset with ID '{asset_id}' already exists. "
            "Use a different name."
        )

    asset = {
        "id": asset_id,
        "name": name,
        "type": asset_type,
        "path": str(file_path.relative_to(project_path)),
        "source": source,
        "licence": licence,
        "notes": notes,
        "registered_at": timestamp(),
    }

    manifest["assets"].append(asset)
    save_manifest(path, manifest)

    print(f"Registered asset: {name}")
    print(f"ID: {asset_id}")
    print(f"Path: {asset['path']}")


def list_assets(project_path):
    path = manifest_path(project_path)
    manifest = load_manifest(path)

    print(f"\nASSET REGISTER — {project_path.name}")
    print("=" * 55)

    if not manifest["assets"]:
        print("No assets registered yet.")
        return

    for index, asset in enumerate(manifest["assets"], start=1):
        print(f"\n{index}. {asset.get('name', 'Unnamed')}")
        print(f"   ID: {asset.get('id', 'unknown')}")
        print(f"   Type: {asset.get('type', 'unknown')}")
        print(f"   File: {asset.get('path', 'unknown')}")
        print(f"   Source: {asset.get('source') or 'Not specified'}")
        print(f"   Licence: {asset.get('licence') or 'Not specified'}")

        if asset.get("notes"):
            print(f"   Notes: {asset['notes']}")

    print("\n" + "=" * 55)
    print(f"Total registered assets: {len(manifest['assets'])}")


def check_assets(project_path):
    path = manifest_path(project_path)
    manifest = load_manifest(path)

    print(f"\nASSET VALIDATION — {project_path.name}")
    print("=" * 55)

    missing = []
    valid = []

    for asset in manifest["assets"]:
        relative_path = asset.get("path", "")
        try:
            file_path = resolve_project_file(
                project_path,
                relative_path,
            )
            valid.append(asset)
            print(f"FOUND   {asset.get('name')} — {relative_path}")

        except (ValueError, FileNotFoundError):
            missing.append(asset)
            print(f"MISSING {asset.get('name')} — {relative_path}")

    print("\n" + "=" * 55)
    print(f"Valid assets: {len(valid)}")
    print(f"Missing or invalid assets: {len(missing)}")

    if missing:
        return False

    print("All registered asset files are present.")
    return True


def main():
    parser = argparse.ArgumentParser(
        description="Manage assets for MTM video projects."
    )

    subparsers = parser.add_subparsers(
        dest="command",
        required=True,
    )

    init_parser = subparsers.add_parser(
        "init",
        help="Create the asset folders and manifest.",
    )
    init_parser.add_argument("project_id")

    add_parser = subparsers.add_parser(
        "add",
        help="Register an existing project asset.",
    )
    add_parser.add_argument("project_id")
    add_parser.add_argument("--name", required=True)
    add_parser.add_argument(
        "--type",
        required=True,
        choices=ASSET_TYPES,
    )
    add_parser.add_argument("--path", required=True)
    add_parser.add_argument("--source", default="")
    add_parser.add_argument("--license", default="")
    add_parser.add_argument("--notes", default="")

    list_parser = subparsers.add_parser(
        "list",
        help="List registered assets.",
    )
    list_parser.add_argument("project_id")

    check_parser = subparsers.add_parser(
        "check",
        help="Check that registered files exist.",
    )
    check_parser.add_argument("project_id")

    args = parser.parse_args()

    try:
        project_path = get_project_path(args.project_id)

        if args.command == "init":
            initialise(project_path)

        elif args.command == "add":
            add_asset(
                project_path,
                args.name,
                args.type,
                args.path,
                args.source,
                args.license,
                args.notes,
            )

        elif args.command == "list":
            list_assets(project_path)

        elif args.command == "check":
            if not check_assets(project_path):
                sys.exit(1)

    except (
        FileNotFoundError,
        ValueError,
        KeyError,
        json.JSONDecodeError,
    ) as error:
        print(f"ERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
