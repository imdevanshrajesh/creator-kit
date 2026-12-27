#!/usr/bin/env python3

import subprocess
import sys

from creator_common import ROOT

SCRIPTS = ROOT / "scripts"

COMMANDS = {
    "new": ("creator_init.py", "Create a new video project."),
    "tools": ("creator_tools.py", "Detect installed production tools."),
    "projects": ("creator_projects.py", "List video projects."),
    "status": ("creator_projects.py", "Inspect project status."),
    "workflow": ("creator_workflow.py", "Check production workflow."),
    "approve": ("creator_approvals.py", "Manage stage approvals."),
    "scenes": ("creator_scenes.py", "Manage video scenes."),
    "render": ("creator_render.py", "Plan or execute a scene render."),
    "assets": ("creator_assets.py", "Manage project assets."),
    "audio": ("creator_audio.py", "Manage audio assets."),
    "media": ("creator_media.py", "Inspect exported media."),
    "archive": ("creator_obsidian.py", "Archive projects to Obsidian."),
    "config": ("creator_config.py", "Inspect Creator Kit configuration."),
}


def print_help():
    print("""
CREATORKIT STUDIO — VIDEO PRODUCTION & STACK CLI
========================================

PROJECTS
  creator-kit new "Video title"
  creator-kit projects
  creator-kit status PROJECT_ID

WORKFLOW
  creator-kit workflow status PROJECT_ID
  creator-kit workflow can-start PROJECT_ID STAGE
  creator-kit workflow start PROJECT_ID STAGE
  creator-kit approve status PROJECT_ID
  creator-kit approve approve PROJECT_ID script
  creator-kit approve reject PROJECT_ID script "Reason"

SCENES AND RENDERING
  creator-kit scenes init PROJECT_ID
  creator-kit scenes list PROJECT_ID
  creator-kit scenes check PROJECT_ID
  creator-kit render PROJECT_ID SC01 --class-name MyScene

ASSETS AND AUDIO
  creator-kit assets init PROJECT_ID
  creator-kit assets list PROJECT_ID
  creator-kit assets check PROJECT_ID
  creator-kit audio init PROJECT_ID
  creator-kit audio list PROJECT_ID
  creator-kit audio check PROJECT_ID

MEDIA AND ARCHIVING
  creator-kit media /path/to/video.mp4
  creator-kit archive configure /path/to/vault
  creator-kit archive check
  creator-kit archive archive PROJECT_ID

SYSTEM
  creator-kit tools
  creator-kit config check
  creator-kit config show
  creator-kit help

STACK, SKILLS & TOOL PLUGINS
  creator-kit stack                  Launch interactive CreatorKit Studio menu
  creator-kit install --all          Install verified CreatorKit Studio skills
  creator-kit verify                 Verify dependencies, catalogs & skills
  creator-kit update                 Update managed skills
  creator-kit uninstall --skill ID   Remove a managed skill
  creator-kit plugin list            List all 13 cross-platform YAML tool plugins
  creator-kit plugin run TOOL CMD    Run a command from a tool plugin
  creator-kit docker-sandbox status  Inspect Docker Sandboxes (sbx)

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
        print("Run 'creator-kit help' to see available commands.")
        sys.exit(2)

    script_name, description = COMMANDS[command]

    if not arguments and command not in ("tools", "projects"):
        print(f"Usage: creator-kit {command} ...")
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
