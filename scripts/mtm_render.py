
#!/usr/bin/env python3

import argparse
import json
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"

QUALITY_FLAGS = {
    "low": "-ql",
    "medium": "-qm",
    "high": "-qh",
}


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

    return project_path


def load_scene(project_path, scene_id):
    manifest_path = project_path / "scenes" / "scenes.json"

    if not manifest_path.is_file():
        raise FileNotFoundError("Scene manifest not found.")

    with manifest_path.open("r", encoding="utf-8") as file:
        manifest = json.load(file)

    matches = [
        scene for scene in manifest.get("scenes", [])
        if scene.get("scene_id") == scene_id
    ]

    if not matches:
        raise ValueError(f"Scene not found: {scene_id}")

    scene = matches[0]

    folder = (project_path / scene["folder"]).resolve()

    if project_path.resolve() not in folder.parents:
        raise ValueError("Scene folder is outside the project.")

    scene_file = folder / "scene.json"

    if not scene_file.is_file():
        raise FileNotFoundError("Scene specification is missing.")

    with scene_file.open("r", encoding="utf-8") as file:
        details = json.load(file)

    if details.get("scene_id") != scene_id:
        raise ValueError("Scene ID does not match its specification.")

    return scene, details, folder


def load_config():
    with (ROOT / "config" / "mtm.config.json").open(
        "r",
        encoding="utf-8",
    ) as file:
        return json.load(file)


def get_executable(tool):
    executable = shutil.which(tool)

    if not executable:
        raise FileNotFoundError(
            f"{tool} was not found. Run scripts/mtm_tools.py to check."
        )

    return executable


def build_command(
    project_path,
    scene_id,
    details,
    folder,
    quality,
    class_name,
    composition_id,
    entrypoint,
):
    tool = details.get("animation_tool")
    output_dir = project_path / "exports" / "scenes"
    output_dir.mkdir(parents=True, exist_ok=True)

    output_file = output_dir / f"{scene_id}.mp4"

    if output_file.exists():
        raise FileExistsError(
            f"Output already exists: {output_file}\n"
            "Move or rename it before rendering to avoid overwriting."
        )

    if tool == "manim":
        executable = get_executable("manim")
        source = folder / "scene.py"

        if not source.is_file():
            raise FileNotFoundError(
                f"Missing Manim source file: {source}"
            )

        if not class_name:
            raise ValueError(
                "Manim requires --class-name with the Python Scene class."
            )

        command = [
            executable,
            QUALITY_FLAGS[quality],
            "--media_dir",
            str(output_dir / "manim-media"),
            str(source),
            class_name,
        ]

    elif tool == "remotion":
        executable = get_executable("npx")
        package_file = folder / "remotion" / "package.json"
        entry_file = folder / "remotion" / entrypoint

        if not package_file.is_file():
            raise FileNotFoundError(
                f"Missing Remotion package.json: {package_file}"
            )

        if not entry_file.is_file():
            raise FileNotFoundError(
                f"Missing Remotion entry point: {entry_file}"
            )

        if not composition_id:
            raise ValueError(
                "Remotion requires --composition-id."
            )

        command = [
            executable,
            "--no-install",
            "remotion",
            "render",
            str(entry_file),
            composition_id,
            str(output_file),
            "--log",
            "error",
        ]

    elif tool == "blender":
        executable = get_executable("blender")
        source = folder / "scene.blend"

        if not source.is_file():
            raise FileNotFoundError(
                f"Missing Blender project file: {source}"
            )

        command = [
            executable,
            "--background",
            str(source),
            "--render-output",
            str(output_dir / f"{scene_id}_"),
            "--render-anim",
        ]

    else:
        raise ValueError(f"Unsupported animation tool: {tool}")

    return command, output_file


def execute_render(command, output_file, tool):
    print("\nStarting render...")
    print("Only one scene will be rendered by this process.")

    try:
        completed = subprocess.run(
            command,
            check=False,
        )
    except KeyboardInterrupt:
        print("\nRender interrupted by user.")
        return False

    if completed.returncode != 0:
        print(f"\nRender failed. Exit code: {completed.returncode}")
        return False

    if tool == "blender":
        expected_prefix = output_file.stem
        candidates = list(output_file.parent.glob(expected_prefix + "*"))

        if candidates:
            print("\nBlender output files:")
            for candidate in candidates:
                print(f"  {candidate}")
            return True

        print("\nBlender finished, but no matching output was found.")
        print("Check the render settings in the Blender project.")
        return False

    if not output_file.is_file():
        print("\nThe renderer finished, but the expected output is missing.")
        return False

    print(f"\nRender completed: {output_file}")
    return True


def main():
    parser = argparse.ArgumentParser(
        description="Plan and run individual MTM scene renders."
    )

    parser.add_argument("project_id")
    parser.add_argument("scene_id")

    parser.add_argument(
        "--quality",
        choices=QUALITY_FLAGS.keys(),
        default="low",
    )

    parser.add_argument("--class-name")
    parser.add_argument("--composition-id")
    parser.add_argument(
        "--entrypoint",
        default="src/index.tsx",
    )

    parser.add_argument(
        "--execute",
        action="store_true",
        help="Actually execute the render command.",
    )

    args = parser.parse_args()

    try:
        project_path = get_project_path(args.project_id)

        scene, details, folder = load_scene(
            project_path,
            args.scene_id,
        )

        config = load_config()
        tool = details.get("animation_tool")

        if not config.get("tools", {}).get(tool, {}).get("enabled", True):
            raise ValueError(f"{tool} is disabled in MTM configuration.")

        command, output_file = build_command(
            project_path,
            args.scene_id,
            details,
            folder,
            args.quality,
            args.class_name,
            args.composition_id,
            args.entrypoint,
        )

        print("\nMTM RENDER PLAN")
        print("=" * 55)
        print(f"Project: {args.project_id}")
        print(f"Scene: {args.scene_id}")
        print(f"Title: {details.get('title')}")
        print(f"Tool: {tool}")
        print(f"Duration: {details.get('duration_seconds')} seconds")
        print(f"Quality: {args.quality}")
        print(f"Output: {output_file}")
        print("\nCommand:")
        print(shlex.join(command))
        print("=" * 55)

        if not args.execute:
            print("\nPLAN ONLY — nothing was rendered.")
            print("Add --execute to run this command.")
            return

        if tool == "manim":
            print(
                "\nNote: Manim writes its output inside its media "
                "directory. Check the generated video after rendering."
            )

        success = execute_render(command, output_file, tool)

        if not success:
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
