# Primordial Nexus

A lightweight development workspace for multiple projects. Open the project picker to switch workspaces, or use **Manage projects** to browse the stack. Each section has a shareable project-specific URL. The dashboard calculates progress as completed tasks divided by all tasks.

## Create a project

From **Manage projects → Create project on GitHub**, choose **Run workflow** on main. Enter a unique lowercase ID and a public display name. GitHub creates an empty project manifest, registers it, commits the change, and publishes the updated stack. This requires repository write access. Alternatively, run `python3 scripts/create-project.py my-project "My Project"` in a checkout, review and commit the generated content. A conflicting push fails safely. Retry from the latest main.

## Publish content

1. Open `content/projects.json` and find the target project's manifest. The foundation workspace uses `content/manifest.json`. Additional projects use `content/projects/<id>/manifest.json`.
2. Add your documents, JSON records, and approved media. Use project-specific subdirectories for additional projects. Store media in `assets/images/`, `assets/audio/`, or `assets/models/`.
3. Update the corresponding manifest array in the same commit. Use root-relative repository paths **without a leading slash**, with letters, digits, dots, underscores, slashes and hyphens. Paths must start with content/ or assets/. Keep every array present. Use an empty array when there is no material.
4. Commit to main or merge a reviewed pull request. The Pages workflow publishes the site. Open the project's section to verify the result.

## Content schemas

The registry is an array of objects with a unique URL-safe `id`, a display `name`, and a `manifest` path. Each manifest uses `version: 1` and contains the following fields. All example object values below are strings unless indicated.

- **phase** is an object containing `number`, `title`, and `description`.
- **plans** and **reports** each contain objects with `title`, ISO `date` (YYYY-MM-DD), and `file` pointing to Markdown. The renderer sanitizes the result with a markup allowlist. Use the asset library for media.
- **prompts** lists paths to JSON files. Each contains `title`, `phase`, `description`, `prompt` (complete copyable instructions), `date`, and `status`.
- **tasks** lists paths to JSON arrays. Each task has `title`, `owner`, and `status`. Task and prompt statuses are Pending, In progress, Review required, or Completed.
- **assets** contains metadata objects with `title`, `category`, `description`, `type` (image, audio, model, or other), and `file`. Images open in a full-window viewer; every type supports download. Use browser-supported preview formats.
- **storyboard** lists paths to JSON frame files in playback order. Each frame contains `title`, `description`, `camera`, `animation`, and `file` (image path).
- **discussions** contains objects with `title` and numeric `issue` referencing an issue in this repository.

## Collaboration

During a requested session, ChatGPT with repository write access can publish plans, prompts, reviews, and approved assets, revise requirements, and open issues. The user approves decisions, downloads assets, and copies instructions into Codex. Codex implements approved work, updates task files and publishes reports. Link reports and feedback in the relevant issue. Each handoff requires a user-directed session. The browser reads published content without authentication. GitHub controls all writes. Confirm permission before publishing private information or personal assets.

## Local preview and deployment

Run `python3 scripts/preview.py` in the repository, then open http://127.0.0.1:8152. No application build or package install is required. Choose **Settings → Pages → GitHub Actions** for deployment. The publish workflow includes only site files. Keep all repository content suitable for public viewing.

Marked and DOMPurify are bundled with their licenses under scripts/vendor.

## Private media

The Asset Library combines committed project material with a separately authenticated private library when the API is configured. Set up local or hosted service using [the private media guide](media/README.md). Uploaded originals stay outside Git. Use the provided preview script to serve only the public Pages files.
