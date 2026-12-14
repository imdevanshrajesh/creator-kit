#!/usr/bin/env python3
"""Shared root, config, and project-path helpers for Creator Kit scripts."""

import json
import os
from pathlib import Path


def get_root():
    """Return the Creator Kit root directory."""
    override = os.environ.get("CREATOR_KIT_ROOT")
    if override:
        return Path(override).expanduser().resolve()
    return Path(__file__).resolve().parent.parent


ROOT = get_root()
CONFIG_FILE = ROOT / "config" / "creator-kit.config.json"


def load_config():
    """Load and return the parsed creator-kit.config.json dictionary."""
    if not CONFIG_FILE.exists():
        raise FileNotFoundError(
            f"Configuration file not found: {CONFIG_FILE}"
        )

    with CONFIG_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_config(config):
    """Write configuration JSON cleanly to disk."""
    with CONFIG_FILE.open("w", encoding="utf-8") as file:
        json.dump(config, file, indent=2)
        file.write("\n")


def get_projects_dir(config=None):
    """Resolve the configured projects directory."""
    if config is None:
        config = load_config()
    return Path(config["paths"]["projects"]).expanduser().resolve()


def get_project_path(project_id, require_metadata=False):
    """Validate project_id and return its resolved directory inside projects/."""
    if (
        not project_id
        or project_id in {".", ".."}
        or "/" in project_id
        or "\\" in project_id
    ):
        raise ValueError("Invalid project ID.")

    projects_dir = get_projects_dir()
    project_path = (projects_dir / project_id).resolve()

    if projects_dir not in project_path.parents:
        raise ValueError("Project path is outside the projects directory.")

    if not project_path.is_dir():
        raise FileNotFoundError(f"Project not found: {project_path}")

    if require_metadata and not (project_path / "project.json").is_file():
        raise FileNotFoundError("Project is missing project.json.")

    return project_path
