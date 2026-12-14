
#!/usr/bin/env python3

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
CONFIG_FILE = ROOT / "config" / "mtm.config.json"


def load_config():
    if not CONFIG_FILE.exists():
        raise FileNotFoundError(
            f"Configuration not found: {CONFIG_FILE}"
        )

    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def slugify(text):
    slug = text.lower().strip()
    slug = re.sub(r"[^a-z0-9]+", "-", slug)
    slug = slug.strip("-")

    if not slug:
        raise ValueError("Video title must contain letters or numbers.")

    return slug


def write_file(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)

    if path.exists():
        raise FileExistsError(f"Refusing to overwrite: {path}")

    path.write_text(content, encoding="utf-8")


def create_project(title, project_date=None):
    config = load_config()

    project_date = project_date or date.today().isoformat()
    slug = slugify(title)
    project_id = f"{project_date}-{slug}"

    projects_path = Path(
        config["paths"]["projects"]
    ).expanduser()

    project_path = projects_path / project_id

    if project_path.exists():
        raise FileExistsError(
            f"Project already exists: {project_path}"
        )

    directories = [
        "research",
        "script",
        "storyboard",
        "scenes",
        "scenes/renders",
        "scenes/previews",
        "assets/images",
        "assets/video",
        "assets/audio",
        "audio/raw",
        "audio/processed",
        "audio/sfx",
        "audio/ambience",
        "edit",
        "exports",
        "logs"
    ]

    for directory in directories:
        (project_path / directory).mkdir(parents=True, exist_ok=True)

    files = {
        "README.md": f"""# {title}

Project ID: `{project_id}`

Created: {project_date}

Status: Planning

## Project stages

- [ ] Research
- [ ] Script
- [ ] Storyboard
- [ ] Animation
- [ ] Audio
- [ ] Assembly
- [ ] Quality control
- [ ] Creator approval

## Project location

`{project_path}`
""",

        "project.json": json.dumps({
            "id": project_id,
            "title": title,
            "created": project_date,
            "status": "planning",
            "version": 1
        }, indent=2),

        "research/research.md": f"""# Research — {title}

## Research question

## Overview

## Key findings

## Important claims

## Uncertainties

## Research approval

Status: Pending
""",

        "research/sources.md": """# Research Sources

| Source | Author | Publication date | URL | Access date |
|---|---|---|---|---|
""",

        "research/claims.md": """# Claim Register

| Claim | Supporting source | Verification | Notes |
|---|---|---|---|
""",

        "script/outline.md": f"""# Video Outline — {title}

## Hook

## Introduction

## Main sections

## Conclusion

## Creator approval

Status: Pending
""",

        "script/script.md": f"""# Script — {title}

## Draft

## Narration

## Revision history

## Creator approval

Status: Pending
""",

        "storyboard/storyboard.md": """# Storyboard

| Scene | Narration | Visual description | Animation type | Duration |
|---|---|---|---|---|
""",

        "storyboard/scenes.json": json.dumps({
            "project_id": project_id,
            "scenes": []
        }, indent=2),

        "storyboard/asset-manifest.md": """# Asset Manifest

| Asset | Scene | Type | Source | Status |
|---|---|---|---|---|
""",

        "audio/audio-plan.md": """# Audio Plan

## Narration

## Music

## Sound effects

## Scene timing

## Processing notes

## Approval

Status: Pending
""",

        "audio/asset-licence-register.md": """# Audio Asset Licence Register

| Asset | Author | Source URL | Licence | Attribution | Verified |
|---|---|---|---|---|---|
""",

        "edit/edit-decision-list.md": """# Edit Decision List

## Project settings

## Timeline

| Scene | Start | End | Duration | Notes |
|---|---|---|---|---|

## Audio tracks

## Transitions

## Outstanding issues
""",

        "logs/production-log.md": """# Production Log

## Work completed

## Decisions

## Problems

## Pending work

## Approvals
"""
    }

    for relative_path, content in files.items():
        write_file(project_path / relative_path, content)

    print("\nMTM project created successfully.\n")
    print(f"Title:      {title}")
    print(f"Project ID: {project_id}")
    print(f"Location:   {project_path}")
    print(f"\nFolders:    {len(directories)}")
    print(f"Files:      {len(files)}")
    print("\nNext: begin the research stage after reviewing the project.")


def main():
    parser = argparse.ArgumentParser(
        description="Create a Model to Method video project."
    )

    parser.add_argument(
        "title",
        help='Video title, for example "How AI Agents Work"'
    )

    parser.add_argument(
        "--date",
        help="Project date in YYYY-MM-DD format."
    )

    args = parser.parse_args()

    try:
        if args.date:
            date.fromisoformat(args.date)

        create_project(args.title, args.date)

    except (ValueError, FileNotFoundError, FileExistsError,
            KeyError, json.JSONDecodeError) as error:
        print(f"\nERROR: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
