
#!/usr/bin/env python3

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"
SCRIPTS = ROOT / "scripts"

COMMANDS = {
    "new": ("mtm_init.py", "Create a new video project."),
    "tools": ("mtm_tools.py", "Detect installed production tools."),
    "projects": ("mtm_projects.py", "List video projects."),
    "status": ("mtm_projects.py", "Inspect project status."),
    "workflow": ("mtm_workflow.py", "Check production workflow."),
    "approve": ("mtm_approvals.py", "Manage stage approvals."),
    "scenes": ("mtm_scenes.py", "Manage video scenes."),
    "render": ("mtm_render.py", "Plan or execute a scene render."),
    "assets": ("mtm_assets.py", "Manage project assets."),
    "audio": ("mtm_audio.py", "Manage audio assets."),
    "media": ("mtm_media.py", "Inspect exported media."),
    "archive": ("mtm_obsidian.py", "Archive projects to Obsidian."),
    "config": ("mtm_config.py", "Inspect MTM configuration."),
}


def print_help():
    print("""
MODEL TO METHOD — CREATOR KIT
========================================

PROJECTS
  mtm new "Video title"
  mtm projects
  mtm status PROJECT_ID

WORKFLOW
  mtm workflow status PROJECT_ID
  mtm workflow can-start PROJECT_ID STAGE
  mtm workflow start PROJECT_ID STAGE
  mtm approve status PROJECT_ID
  mtm approve approve PROJECT_ID script
  mtm approve reject PROJECT_ID script "Reason"

SCENES AND RENDERING
  mtm scenes init PROJECT_ID
  mtm scenes list PROJECT_ID
  mtm scenes check PROJECT_ID
  mtm render PROJECT_ID SC01 --class-name MyScene

ASSETS AND AUDIO
  mtm assets init PROJECT_ID
  mtm assets list PROJECT_ID
  mtm assets check PROJECT_ID
  mtm audio init PROJECT_ID
  mtm audio list PROJECT_ID
  mtm audio check PROJECT_ID

MEDIA AND ARCHIVING
  mtm media /path/to/video.mp4
  mtm archive configure /path/to/vault
  mtm archive check
  mtm archive archive PROJECT_ID

SYSTEM
  mtm tools
  mtm config check
  mtm config show
  mtm help

Use --help after a command for its available options.
========================================
""")


def run_script(script_name, arguments):
    script = SCRIPTS / script_name

    if not script.is_file():
        print(f"ERROR: Script not found: {script}")
        return 1

    command = [sys.executable, str(script)] + arguments

    try:
        result = subprocess.run(command, cwd=ROOT, check=False)
        return result.returncode

    except KeyboardInterrupt:
        print("\nCommand interrupted.")
        return 130


def main():
    if len(sys.argv) < 2:
        print_help()
        return

    command = sys.argv[1]
    arguments = sys.argv[2:]

    if command in ("help", "--help", "-h"):
        print_help()
        return

    if command not in COMMANDS:
        print(f"Unknown command: {command}")
        print("Run 'mtm help' to see available commands.")
        sys.exit(2)

    script_name, description = COMMANDS[command]

    if not arguments and command not in ("tools", "projects"):
        print(f"Usage: mtm {command} ...")
        print(description)
        sys.exit(2)
    
    if command == "projects" and not arguments:
        arguments = ["list"]

    if command == "status" and arguments:
        arguments = ["inspect"] + arguments

    exit_code = run_script(script_name, arguments)
    sys.exit(exit_code)


if __name__ == "__main__":
    main()
