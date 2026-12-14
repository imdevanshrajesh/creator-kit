#!/usr/bin/env python3
"""Install or symlink Creator Kit skills into AI agent tool directories."""

import argparse
import os
import shutil
import sys
from pathlib import Path


TOOL_TARGETS = {
    "antigravity": Path("~/.gemini/config/skills"),
    "agents": Path("~/.agents/skills"),
    "claude": Path("~/.claude/skills"),
    "codex": Path("~/.codex/skills"),
    "gemini": Path("~/.gemini/skills"),
    "cursor": Path("~/.cursor/skills"),
}


def find_skills_source(explicit_root=None):
    candidates = []
    if explicit_root:
        candidates.append(Path(explicit_root).expanduser().resolve())
    if os.environ.get("CREATOR_KIT_ROOT"):
        candidates.append(Path(os.environ["CREATOR_KIT_ROOT"]).expanduser().resolve())
    candidates.append(Path(__file__).resolve().parents[4])
    candidates.append((Path.home() / "creator-kit").resolve())

    for root in candidates:
        skills_dir = root / ".agents" / "skills"
        if (skills_dir / "video-orchestrator" / "SKILL.md").is_file():
            return skills_dir

    raise FileNotFoundError(
        "Could not find .agents/skills/video-orchestrator/SKILL.md. "
        "Pass --root /path/to/creator-kit."
    )


def list_creator_skills(skills_dir, only_orchestrator=False):
    if only_orchestrator:
        return [skills_dir / "video-orchestrator"]
    return sorted(
        path for path in skills_dir.iterdir()
        if path.is_dir() and (path / "SKILL.md").is_file()
    )


def remove_existing(dest, force, dry_run):
    if not (dest.exists() or dest.is_symlink()):
        return True
    if not force:
        return False
    if dry_run:
        return True
    if dest.is_symlink() or dest.is_file():
        dest.unlink()
    else:
        shutil.rmtree(dest)
    return True


def install_skill(src, dest, mode, force, dry_run):
    if dest.is_symlink() and dest.resolve() == src.resolve():
        return "already-linked"

    if dest.exists() or dest.is_symlink():
        if not remove_existing(dest, force, dry_run):
            return "skipped-exists"

    if dry_run:
        return f"would-{mode}"

    dest.parent.mkdir(parents=True, exist_ok=True)
    if mode == "symlink":
        dest.symlink_to(src, target_is_directory=True)
        return "linked"
    shutil.copytree(src, dest)
    return "copied"


def uninstall_skill(src, dest, dry_run):
    if not (dest.exists() or dest.is_symlink()):
        return "not-installed"
    if dest.is_symlink():
        if dest.resolve() != src.resolve():
            return "skipped-other-target"
        if not dry_run:
            dest.unlink()
        return "would-remove" if dry_run else "removed"
    return "skipped-non-symlink"


def resolve_destinations(targets, custom_dest):
    destinations = []
    for target in targets:
        if target == "all":
            for name, path in TOOL_TARGETS.items():
                destinations.append((name, path.expanduser()))
        elif target == "custom":
            if not custom_dest:
                raise ValueError("--dest is required when --target custom is used.")
            destinations.append(("custom", Path(custom_dest).expanduser().resolve()))
        else:
            destinations.append((target, TOOL_TARGETS[target].expanduser()))
    return destinations


def main():
    parser = argparse.ArgumentParser(
        description="Install Creator Kit skills into Antigravity, Claude, Codex, Gemini, Cursor, or a custom directory."
    )
    parser.add_argument(
        "--target",
        nargs="+",
        required=True,
        choices=list(TOOL_TARGETS.keys()) + ["all", "custom"],
        help="Target AI tool(s).",
    )
    parser.add_argument(
        "--dest",
        help="Custom destination skills directory (used with --target custom).",
    )
    parser.add_argument(
        "--root",
        help="Path to creator-kit root.",
    )
    parser.add_argument(
        "--mode",
        choices=["symlink", "copy"],
        default="symlink",
        help="Install via symlink (default, stays synced) or copy.",
    )
    parser.add_argument(
        "--only-orchestrator",
        action="store_true",
        help="Install only video-orchestrator instead of all 11 Creator Kit skills.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Replace existing skill folders/links at destination.",
    )
    parser.add_argument(
        "--uninstall",
        action="store_true",
        help="Remove symlinks pointing to this creator-kit repo.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Preview actions without modifying the filesystem.",
    )

    args = parser.parse_args()

    try:
        skills_dir = find_skills_source(args.root)
        skills = list_creator_skills(skills_dir, args.only_orchestrator)
        destinations = resolve_destinations(args.target, args.dest)

        for target_name, dest_root in destinations:
            print(f"\n[{target_name}] -> {dest_root}")
            for skill_src in skills:
                skill_dest = dest_root / skill_src.name
                if args.uninstall:
                    status = uninstall_skill(skill_src, skill_dest, args.dry_run)
                else:
                    status = install_skill(
                        skill_src, skill_dest, args.mode, args.force, args.dry_run
                    )
                print(f"  {skill_src.name:24} {status}")

        if args.dry_run:
            print("\nDry run complete. No files were changed.")

    except (FileNotFoundError, ValueError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
