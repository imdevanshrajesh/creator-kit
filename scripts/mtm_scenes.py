
#!/usr/bin/env python3

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"

VALID_TOOLS = ["manim", "remotion", "blender"]

SCENE_TEMPLATE = {
    "schema_version": 1,
    "scene_id": "",
    "title": "",
    "description": "",
    "animation_tool": "manim",
    "duration_seconds": 10,
    "status": "planned",
    "aspect_ratio": "16:9",
    "resolution": "1920x1080",
    "frame_rate": 30,
    "created_at": "",
    "updated_at": "",
}


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def slugify(value):
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "scene"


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
        raise FileNotFoundError(f"Project not found: {project_path}")

    if not (project_path / "project.json").is_file():
        raise FileNotFoundError("Project is missing project.json.")

    return project_path


def scenes_directory(project_path):
    return project_path / "scenes"


def manifest_path(project_path):
    return scenes_directory(project_path) / "scenes.json"


def load_manifest(project_path):
    path = manifest_path(project_path)

    if not path.exists():
        raise FileNotFoundError(
            "Scene manifest not found. Run the init command first."
        )

    with path.open("r", encoding="utf-8") as file:
        manifest = json.load(file)

    if not isinstance(manifest.get("scenes"), list):
        raise ValueError("Invalid scene manifest: scenes must be a list.")

    return manifest


def save_manifest(project_path, manifest):
    manifest["updated_at"] = timestamp()

    with manifest_path(project_path).open(
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(manifest, file, indent=2)
        file.write("\n")


def initialise(project_path):
    directory = scenes_directory(project_path)
    directory.mkdir(exist_ok=True)

    path = manifest_path(project_path)

    if path.exists():
        print("Scene manifest already exists. It was preserved.")
        return

    manifest = {
        "schema_version": 1,
        "project_id": project_path.name,
        "created_at": timestamp(),
        "updated_at": timestamp(),
        "scenes": [],
    }

    with path.open("w", encoding="utf-8") as file:
        json.dump(manifest, file, indent=2)
        file.write("\n")

    print(f"Scene directory ready: {directory}")
    print(f"Manifest created: {path}")


def add_scene(
    project_path,
    title,
    description,
    tool,
    duration,
):
    if tool not in VALID_TOOLS:
        raise ValueError(
            f"Invalid tool. Choose: {', '.join(VALID_TOOLS)}"
        )

    if duration <= 0:
        raise ValueError("Scene duration must be greater than zero.")

    manifest = load_manifest(project_path)
    scenes = manifest["scenes"]

    number = len(scenes) + 1
    scene_id = f"SC{number:02d}"
    folder_name = f"scene-{number:02d}-{slugify(title)}"

    if any(scene.get("scene_id") == scene_id for scene in scenes):
        raise ValueError(f"Scene ID {scene_id} already exists.")

    scene_dir = scenes_directory(project_path) / folder_name

    if scene_dir.exists():
        raise FileExistsError(
            f"Scene folder already exists: {scene_dir}"
        )

    scene_dir.mkdir(parents=True)

    now = timestamp()

    scene_data = SCENE_TEMPLATE.copy()
    scene_data.update({
        "scene_id": scene_id,
        "title": title,
        "description": description,
        "animation_tool": tool,
        "duration_seconds": duration,
        "created_at": now,
        "updated_at": now,
    })

    scene_file = scene_dir / "scene.json"

    with scene_file.open("w", encoding="utf-8") as file:
        json.dump(scene_data, file, indent=2)
        file.write("\n")

    brief_file = scene_dir / "brief.md"

    brief_file.write_text(
        f"# {scene_id} — {title}\n\n"
        f"## Description\n\n{description or 'Add scene description here.'}\n\n"
        f"## Animation tool\n\n{tool}\n\n"
        f"## Duration\n\n{duration} seconds\n\n"
        "## Visual direction\n\n"
        "Add the visual direction, transitions and motion requirements.\n\n"
        "## Assets required\n\n"
        "List required images, audio, graphics and other assets.\n\n"
        "## Production notes\n\n"
        "Add implementation notes for the animation tool.\n",
        encoding="utf-8",
    )

    manifest_entry = {
        "scene_id": scene_id,
        "title": title,
        "folder": str(scene_dir.relative_to(project_path)),
        "animation_tool": tool,
        "duration_seconds": duration,
        "status": "planned",
    }

    scenes.append(manifest_entry)
    save_manifest(project_path, manifest)

    print(f"Created scene: {scene_id}")
    print(f"Folder: {scene_dir}")
    print(f"Specification: {scene_file}")
    print(f"Brief: {brief_file}")


def list_scenes(project_path):
    manifest = load_manifest(project_path)
    scenes = manifest["scenes"]

    print(f"\nMTM SCENES — {project_path.name}")
    print("=" * 58)

    if not scenes:
        print("No scenes created yet.")
        return

    total_duration = 0

    for scene in scenes:
        duration = scene.get("duration_seconds", 0)
        total_duration += duration

        print(
            f"\n{scene.get('scene_id')} — "
            f"{scene.get('title')}"
        )
        print(f"  Tool: {scene.get('animation_tool')}")
        print(f"  Duration: {duration} seconds")
        print(f"  Status: {scene.get('status')}")
        print(f"  Folder: {scene.get('folder')}")

    print("\n" + "=" * 58)
    print(f"Total scenes: {len(scenes)}")
    print(f"Total planned duration: {total_duration} seconds")


def validate_scenes(project_path):
    manifest = load_manifest(project_path)
    scenes = manifest["scenes"]

    print(f"\nSCENE VALIDATION — {project_path.name}")
    print("=" * 58)

    errors = []
    seen_ids = set()
    total_duration = 0

    for scene in scenes:
        scene_id = scene.get("scene_id", "UNKNOWN")
        folder_value = scene.get("folder", "")
        folder = (project_path / folder_value).resolve()

        print(f"\nChecking {scene_id}...")

        if project_path.resolve() not in folder.parents:
            errors.append(f"{scene_id}: folder is outside the project.")
            print("  ERROR: Invalid folder path.")
            continue

        if scene_id in seen_ids:
            errors.append(f"{scene_id}: duplicate scene ID.")

        seen_ids.add(scene_id)

        if not folder.is_dir():
            errors.append(f"{scene_id}: scene folder is missing.")
            print("  ERROR: Scene folder missing.")
            continue

        scene_file = folder / "scene.json"
        brief_file = folder / "brief.md"

        if not scene_file.is_file():
            errors.append(f"{scene_id}: scene.json is missing.")
            print("  ERROR: scene.json missing.")
            continue

        if not brief_file.is_file():
            errors.append(f"{scene_id}: brief.md is missing.")
            print("  ERROR: brief.md missing.")

        try:
            with scene_file.open("r", encoding="utf-8") as file:
                data = json.load(file)
        except (json.JSONDecodeError, OSError):
            errors.append(f"{scene_id}: scene.json is invalid.")
            print("  ERROR: Invalid scene.json.")
            continue

        if data.get("scene_id") != scene_id:
            errors.append(f"{scene_id}: ID mismatch in scene.json.")

        if data.get("animation_tool") not in VALID_TOOLS:
            errors.append(f"{scene_id}: invalid animation tool.")

        duration = data.get("duration_seconds")

        if not isinstance(duration, (int, float)) or isinstance(duration, bool) or duration <= 0:
            errors.append(f"{scene_id}: invalid duration.")
        else:
            total_duration += duration

        if not data.get("title"):
            errors.append(f"{scene_id}: title is missing.")

        if not brief_file.is_file():
            print("  INCOMPLETE: Brief missing.")
        else:
            print("  Files found.")

    print("\n" + "=" * 58)
    print(f"Scenes checked: {len(scenes)}")
    print(f"Total planned duration: {total_duration} seconds")
    print(f"Validation errors: {len(errors)}")

    if errors:
        for error in errors:
            print(f"- {error}")
        return False

    print("All scene specifications passed validation.")
    return True


def main():
    parser = argparse.ArgumentParser(
        description="Manage individual MTM video scenes."
    )

    subparsers = parser.add_subparsers(
        dest="command",
        required=True,
    )

    init_parser = subparsers.add_parser(
        "init",
        help="Initialise the scene manifest.",
    )
    init_parser.add_argument("project_id")

    add_parser = subparsers.add_parser(
        "add",
        help="Create a new scene.",
    )
    add_parser.add_argument("project_id")
    add_parser.add_argument("--title", required=True)
    add_parser.add_argument("--description", default="")
    add_parser.add_argument(
        "--tool",
        required=True,
        choices=VALID_TOOLS,
    )
    add_parser.add_argument(
        "--duration",
        type=float,
        default=10,
    )

    list_parser = subparsers.add_parser(
        "list",
        help="List project scenes.",
    )
    list_parser.add_argument("project_id")

    check_parser = subparsers.add_parser(
        "check",
        help="Validate scene specifications.",
    )
    check_parser.add_argument("project_id")

    args = parser.parse_args()

    try:
        project_path = get_project_path(args.project_id)

        if args.command == "init":
            initialise(project_path)

        elif args.command == "add":
            add_scene(
                project_path,
                args.title,
                args.description,
                args.tool,
                args.duration,
            )

        elif args.command == "list":
            list_scenes(project_path)

        elif args.command == "check":
            if not validate_scenes(project_path):
                sys.exit(1)

    except (
        FileNotFoundError,
        FileExistsError,
        ValueError,
        KeyError,
        json.JSONDecodeError,
    ) as error:
        print(f"ERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
