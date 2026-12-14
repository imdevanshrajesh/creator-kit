
#!/usr/bin/env python3

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"
CONFIG_FILE = ROOT / "config" / "mtm.config.json"

# Each stage depends on the approval of the stage before it.
STAGES = {
    "research": {
        "depends_on": [],
        "description": "Research and source verification",
    },
    "script": {
        "depends_on": ["research"],
        "description": "Video script",
    },
    "storyboard": {
        "depends_on": ["script"],
        "description": "Storyboard and asset planning",
    },
    "animation": {
        "depends_on": ["storyboard"],
        "description": "Scene animations",
    },
    "audio": {
        "depends_on": ["animation"],
        "description": "Voiceover, music and sound design",
    },
    "assembly": {
        "depends_on": ["audio"],
        "description": "Video assembly and editing",
    },
    "quality_control": {
        "depends_on": ["assembly"],
        "description": "Final quality control",
    },
}

VALID_APPROVAL_STATUSES = {
    "approved",
    "revision_required",
    "pending",
}

STATUS_LABELS = {
    "approved": "APPROVED",
    "revision_required": "REVISION REQUIRED",
    "pending": "PENDING",
}


def load_config():
    if not CONFIG_FILE.exists():
        raise FileNotFoundError(
            f"Configuration file not found: {CONFIG_FILE}"
        )

    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def get_project_path(project_id):
    # Prevent paths such as ../../other-folder.
    if (
        not project_id
        or project_id in {".", ".."}
        or "/" in project_id
        or "\\" in project_id
    ):
        raise ValueError("Invalid project ID.")

    config = load_config()
    projects_dir = Path(
        config["paths"]["projects"]
    ).expanduser()

    project_path = (projects_dir / project_id).resolve()
    projects_root = projects_dir.resolve()

    if projects_root not in project_path.parents:
        raise ValueError("Project path is outside the projects directory.")

    if not project_path.is_dir():
        raise FileNotFoundError(
            f"Project not found: {project_path}"
        )

    return project_path


def load_project(project_path):
    project_file = project_path / "project.json"

    if not project_file.exists():
        raise FileNotFoundError(
            f"Missing project.json in {project_path}"
        )

    with project_file.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_project(project_path, project):
    project_file = project_path / "project.json"

    with project_file.open("w", encoding="utf-8") as file:
        json.dump(project, file, indent=2)
        file.write("\n")


def approval_status(project, stage):
    approvals = project.get("approvals", {})
    entry = approvals.get(stage)

    if isinstance(entry, dict):
        status = entry.get("status", "pending")
    elif isinstance(entry, str):
        status = entry
    else:
        status = "pending"

    if status not in VALID_APPROVAL_STATUSES:
        return "pending"

    return status


def check_stage(project, stage):
    if stage not in STAGES:
        raise ValueError(f"Unknown stage: {stage}")

    dependencies = STAGES[stage]["depends_on"]
    blocked_by = []

    for dependency in dependencies:
        status = approval_status(project, dependency)

        if status != "approved":
            blocked_by.append({
                "stage": dependency,
                "status": status,
            })

    return {
        "stage": stage,
        "ready": len(blocked_by) == 0,
        "blocked_by": blocked_by,
    }


def show_status(project, project_id):
    print(f"\nMTM WORKFLOW — {project_id}")
    print("=" * 52)

    workflow = project.get("workflow", {})
    current_stage = workflow.get("current_stage", "Not started")

    print(f"Current stage: {current_stage}")
    print("-" * 52)

    for stage, details in STAGES.items():
        status = approval_status(project, stage)
        result = check_stage(project, stage)

        if status == "approved":
            label = "APPROVED"
        elif status == "revision_required":
            label = "REVISION REQUIRED"
        elif result["ready"]:
            label = "READY TO START"
        else:
            label = "BLOCKED"

        print(f"\n{stage.upper()}: {label}")
        print(f"  {details['description']}")

        if result["blocked_by"]:
            for dependency in result["blocked_by"]:
                print(
                    f"  Waiting for {dependency['stage']} "
                    f"approval (currently {dependency['status']})"
                )

    print("\n" + "=" * 52)


def can_start(project, stage):
    result = check_stage(project, stage)

    if approval_status(project, stage) == "approved":
        print(f"{stage} is already approved.")
        print("Move to the next stage instead.")
        return False

    if not result["ready"]:
        print(f"\nCannot start {stage}.")
        print("The following approvals are still required:")

        for dependency in result["blocked_by"]:
            print(
                f"- {dependency['stage']}: "
                f"{dependency['status']}"
            )

        return False

    print(f"\n{stage} is ready to start.")
    return True


def start_stage(project_path, project, stage):
    if not can_start(project, stage):
        return False

    now = datetime.now(timezone.utc).isoformat()

    workflow = project.setdefault("workflow", {})
    workflow["current_stage"] = stage
    workflow["updated_at"] = now
    workflow["stage_status"] = "in_progress"

    save_project(project_path, project)

    print(f"\nStarted stage: {stage}")
    print("Workflow state saved to project.json.")

    return True


def main():
    parser = argparse.ArgumentParser(
        description="MTM production workflow and approval engine."
    )

    subparsers = parser.add_subparsers(
        dest="command",
        required=True,
    )

    status_parser = subparsers.add_parser(
        "status",
        help="Show the project's workflow status.",
    )
    status_parser.add_argument("project_id")

    check_parser = subparsers.add_parser(
        "can-start",
        help="Check whether a stage can begin.",
    )
    check_parser.add_argument("project_id")
    check_parser.add_argument("stage", choices=STAGES.keys())

    start_parser = subparsers.add_parser(
        "start",
        help="Start a stage if its dependencies are approved.",
    )
    start_parser.add_argument("project_id")
    start_parser.add_argument("stage", choices=STAGES.keys())

    args = parser.parse_args()

    try:
        project_path = get_project_path(args.project_id)
        project = load_project(project_path)

        if args.command == "status":
            show_status(project, args.project_id)

        elif args.command == "can-start":
            if not can_start(project, args.stage):
                sys.exit(1)

        elif args.command == "start":
            if not start_stage(
                project_path,
                project,
                args.stage,
            ):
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
