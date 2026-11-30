## Architecture
Primordial Nexus uses a GitHub repository as the shared project record. GitHub Pages serves a small browser client that reads content/manifest.json and the files it references. Everything needed to browse the workspace ships with the site.

## Design decisions
- Keep instructions, assets, and reports in version control so changes can be reviewed.
- Use GitHub Issues for feedback and approval decisions.
- Publish only materials approved for public access.

## Development roadmap
1. **Foundation.** Build the workspace and document the content formats.
2. **Review.** Verify the publishing flow and collect feedback in issue #1.
3. **Project intake.** Add approved plans, reference assets, and storyboard frames.

## Handoff
ChatGPT can prepare a plan or prompt during a user-directed session with repository write access. The user reviews it and copies approved instructions into Codex. Codex implements the task, commits a report, and updates the tracker.
