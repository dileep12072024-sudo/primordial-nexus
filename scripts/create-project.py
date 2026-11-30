"""Create a named workspace and register it in the project stack."""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
slug, name = sys.argv[1:]
if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) or len(slug) > 64:
    sys.exit("Use a short lowercase project ID with optional hyphens.")
if not name.strip() or len(name) > 100:
    sys.exit("Supply a project name of 1 to 100 characters.")
registry = root / "content/projects.json"
projects = json.loads(registry.read_text())
directory = root / "content/projects" / slug
if directory.exists() or any(p["id"] == slug for p in projects):
    sys.exit("This project ID already exists.")
directory.mkdir(parents=True)
manifest = {key: [] for key in ("plans", "prompts", "assets", "storyboard", "tasks", "reports", "discussions")}
manifest["version"] = 1
manifest["phase"] = {"number": "01", "title": "Project intake", "description": "Publish the initial plan and define the first development tasks."}
manifest_path = directory / "manifest.json"
manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
projects.append({"id": slug, "name": name.strip(), "manifest": manifest_path.relative_to(root).as_posix()})
registry.write_text(json.dumps(projects, indent=2, ensure_ascii=False) + "\n")
