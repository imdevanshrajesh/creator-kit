
#!/usr/bin/env python3

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
CONFIG_FILE = ROOT / "config" / "mtm.config.json"

STAGES = {
    "research": [
        "research/research.md",
        "research/sources.md",
        "research/claims.md"
    ],
    "script": [
        "script/outline.md",
        "script/script.md"
    ],
    "storyboard": [
        "storyboard/storyboard.md",
        "storyboard/scenes.json"
    ],
    "animation": [
        "scenes"
    ],
    "audio": [
        "audio/audio-plan.md"
    ],
    "assembly": [
        "edit/edit-decision-list.md"
    ],
    "quality_control": [
        "logs/production-log.md"
    ]
}


def load_config():
    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def project_path(project_id):
    config = load_config()
    base = Path(config["paths"]["projects"]).expanduser()
    path = base / project_id

    if not path.is_dir():
        raise FileNotFoundError(f"Project not found: {project_id}")

    return path


def load_metadata(path):
    file = path / "project.json"

    if not file.exists():
        raise FileNotFoundError("project.json is missing")

    with file.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def save_metadata(path, metadata):
    file = path / "project.json"

    with file.open("w", encoding="utf-8") as handle:
        json.dump(metadata, handle, indent=2)
        handle.write("\n")


def check_outputs(path, stage):
    missing = []

    for item in STAGES[stage]:
        target = path / item

        if not target.exists():
            missing.append(item)

    return missing


def show_approvals(project_id):
    path = project_path(project_id)
    metadata = load_metadata(path)

    approvals = metadata.get("approvals", {})

    print("\nMTM APPROVAL STATUS")
    print("=" * 55)
    print(f"Project: {metadata.get('title', project_id)}")

    for stage in STAGES:
        record = approvals.get(stage, {})
        status = record.get("status", "pending")

        print(f"{stage:20} {status}")

        if record.get("approved_at"):
            print(f"  Approved: {record['approved_at']}")


def approve_stage(project_id, stage):
    if stage not in STAGES:
        raise ValueError(f"Unknown stage: {stage}")

    path = project_path(project_id)
    metadata = load_metadata(path)

    missing = check_outputs(path, stage)

    if missing:
        print("\nCannot approve this stage. Missing outputs:")
        for item in missing:
            print(f"- {item}")
        return

    approvals = metadata.setdefault("approvals", {})

    approvals[stage] = {
        "status": "approved",
        "approved_at": datetime.now(timezone.utc).isoformat(),
        "approved_by": "creator"
    }

    metadata["version"] = metadata.get("version", 1) + 1

    save_metadata(path, metadata)

    print(f"\nAPPROVED: {stage}")
    print(f"Project: {project_id}")


def reject_stage(project_id, stage, reason):
    if stage not in STAGES:
        raise ValueError(f"Unknown stage: {stage}")

    path = project_path(project_id)
    metadata = load_metadata(path)

    approvals = metadata.setdefault("approvals", {})

    approvals[stage] = {
        "status": "revision_required",
        "reason": reason,
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "updated_by": "creator"
    }

    metadata["version"] = metadata.get("version", 1) + 1

    save_metadata(path, metadata)

    print(f"\nREVISION REQUESTED: {stage}")
    print(f"Reason: {reason}")


def main():
    parser = argparse.ArgumentParser(
        description="MTM Approval Manager"
    )

    subparsers = parser.add_subparsers(
        dest="command",
        required=True
    )

    status_parser = subparsers.add_parser("status")
    status_parser.add_argument("project_id")

    approve_parser = subparsers.add_parser("approve")
    approve_parser.add_argument("project_id")
    approve_parser.add_argument("stage", choices=STAGES)

    reject_parser = subparsers.add_parser("reject")
    reject_parser.add_argument("project_id")
    reject_parser.add_argument("stage", choices=STAGES)
    reject_parser.add_argument("reason")

    args = parser.parse_args()

    try:
        if args.command == "status":
            show_approvals(args.project_id)

        elif args.command == "approve":
            approve_stage(args.project_id, args.stage)

        elif args.command == "reject":
            reject_stage(args.project_id, args.stage, args.reason)

    except (FileNotFoundError, json.JSONDecodeError,
            KeyError, ValueError) as error:
        print(f"\nERROR: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
