
#!/usr/bin/env python3

import argparse
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"

CATEGORIES = [
    "voiceover",
    "music",
    "sound-effects",
    "other",
]


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def get_project(project_id):
    if (
        not project_id
        or project_id in {".", ".."}
        or "/" in project_id
        or "\\" in project_id
    ):
        raise ValueError("Invalid project ID.")

    with (ROOT / "config" / "mtm.config.json").open(
        encoding="utf-8"
    ) as file:
        config = json.load(file)

    projects = Path(
        config["paths"]["projects"]
    ).expanduser().resolve()

    project = (projects / project_id).resolve()

    if projects not in project.parents:
        raise ValueError("Invalid project location.")

    if not project.is_dir():
        raise FileNotFoundError("Project not found.")

    return project


def audio_root(project):
    return project / "audio"


def manifest_path(project):
    return audio_root(project) / "audio-assets.json"


def initialise(project):
    root = audio_root(project)
    root.mkdir(exist_ok=True)

    for category in CATEGORIES:
        (root / category).mkdir(exist_ok=True)

    path = manifest_path(project)

    if not path.exists():
        manifest = {
            "schema_version": 1,
            "project_id": project.name,
            "created_at": timestamp(),
            "updated_at": timestamp(),
            "assets": [],
        }

        path.write_text(
            json.dumps(manifest, indent=2) + "\n",
            encoding="utf-8",
        )

    print("Audio folders initialised.")
    print(f"Manifest: {path}")


def load_manifest(project):
    path = manifest_path(project)

    if not path.is_file():
        raise FileNotFoundError(
            "Audio manifest missing. Run init first."
        )

    return json.loads(path.read_text(encoding="utf-8"))


def save_manifest(project, manifest):
    manifest["updated_at"] = timestamp()

    manifest_path(project).write_text(
        json.dumps(manifest, indent=2) + "\n",
        encoding="utf-8",
    )


def add_asset(project, category, name, relative_path, source, licence):
    if category not in CATEGORIES:
        raise ValueError("Invalid audio category.")

    manifest = load_manifest(project)

    supplied = Path(relative_path).expanduser()

    if supplied.is_absolute():
        file_path = supplied.resolve()
    else:
        file_path = (project / supplied).resolve()

    if project.resolve() not in file_path.parents:
        raise ValueError("Audio files must be inside the project.")

    if not file_path.is_file():
        raise FileNotFoundError(f"Audio file not found: {file_path}")

    asset_id = f"{category}-{len(manifest['assets']) + 1:03d}"

    asset = {
        "id": asset_id,
        "name": name,
        "category": category,
        "path": str(file_path.relative_to(project)),
        "source": source,
        "licence": licence,
        "registered_at": timestamp(),
    }

    manifest["assets"].append(asset)
    save_manifest(project, manifest)

    print(f"Registered: {name}")
    print(f"ID: {asset_id}")


def inspect_audio(project, asset):
    executable = shutil.which("ffprobe")

    if not executable:
        raise FileNotFoundError("FFprobe is not installed.")

    path = (project / asset["path"]).resolve()

    if project.resolve() not in path.parents or not path.is_file():
        raise FileNotFoundError(f"Audio file missing: {asset['path']}")

    command = [
        executable,
        "-v", "error",
        "-select_streams", "a",
        "-show_entries",
        "stream=codec_name,sample_rate,channels,channel_layout:"
        "format=duration,size",
        "-of", "json",
        str(path),
    ]

    result = subprocess.run(
        command,
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )

    if result.returncode != 0:
        raise ValueError(result.stderr.strip() or "FFprobe failed.")

    data = json.loads(result.stdout)
    streams = data.get("streams", [])

    if not streams:
        raise ValueError("No audio stream detected.")

    stream = streams[0]
    format_data = data.get("format", {})

    print(f"\n{asset['name']}")
    print(f"File: {path.name}")
    print(f"Codec: {stream.get('codec_name', 'Unknown')}")
    print(f"Sample rate: {stream.get('sample_rate', 'Unknown')} Hz")
    print(f"Channels: {stream.get('channels', 'Unknown')}")
    print(f"Duration: {format_data.get('duration', 'Unknown')} seconds")
    print(f"Source: {asset.get('source') or 'Not specified'}")
    print(f"Licence: {asset.get('licence') or 'Not specified'}")


def list_assets(project):
    manifest = load_manifest(project)

    print(f"\nMTM AUDIO REGISTER — {project.name}")
    print("=" * 50)

    if not manifest["assets"]:
        print("No audio assets registered.")
        return

    for asset in manifest["assets"]:
        print(f"\n{asset['id']} — {asset['name']}")
        print(f"Category: {asset['category']}")
        print(f"File: {asset['path']}")
        print(f"Licence: {asset.get('licence') or 'Not specified'}")

    print("\nTotal audio assets:", len(manifest["assets"]))


def check_assets(project):
    manifest = load_manifest(project)
    missing = 0

    print("\nMTM AUDIO VALIDATION")
    print("=" * 50)

    for asset in manifest["assets"]:
        path = (project / asset["path"]).resolve()

        if project.resolve() not in path.parents or not path.is_file():
            print(f"MISSING: {asset['name']}")
            missing += 1
        else:
            print(f"FOUND: {asset['name']}")

    print("\nMissing files:", missing)
    print("Registered assets:", len(manifest["assets"]))

    if missing:
        return False

    print("All registered audio files are present.")
    return True


def main():
    parser = argparse.ArgumentParser(
        description="MTM audio asset manager."
    )

    sub = parser.add_subparsers(dest="command", required=True)

    init_parser = sub.add_parser("init")
    init_parser.add_argument("project_id")

    add_parser = sub.add_parser("add")
    add_parser.add_argument("project_id")
    add_parser.add_argument("--category", required=True, choices=CATEGORIES)
    add_parser.add_argument("--name", required=True)
    add_parser.add_argument("--path", required=True)
    add_parser.add_argument("--source", default="")
    add_parser.add_argument("--license", default="")

    list_parser = sub.add_parser("list")
    list_parser.add_argument("project_id")

    check_parser = sub.add_parser("check")
    check_parser.add_argument("project_id")

    inspect_parser = sub.add_parser("inspect")
    inspect_parser.add_argument("project_id")
    inspect_parser.add_argument("asset_id")

    args = parser.parse_args()

    try:
        project = get_project(args.project_id)

        if args.command == "init":
            initialise(project)

        elif args.command == "add":
            add_asset(
                project,
                args.category,
                args.name,
                args.path,
                args.source,
                args.license,
            )

        elif args.command == "list":
            list_assets(project)

        elif args.command == "check":
            if not check_assets(project):
                sys.exit(1)

        elif args.command == "inspect":
            manifest = load_manifest(project)

            matches = [
                item for item in manifest["assets"]
                if item["id"] == args.asset_id
            ]

            if not matches:
                raise ValueError("Audio asset ID not found.")

            inspect_audio(project, matches[0])

    except (
        FileNotFoundError,
        ValueError,
        KeyError,
        json.JSONDecodeError,
        subprocess.TimeoutExpired,
        OSError,
    ) as error:
        print(f"ERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()
