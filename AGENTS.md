# Maintaining the project stack

Start with the user's chosen project in content/projects.json. Read its manifest, approved plan, task requirements, and linked issue. Keep each change scoped to that project. Create new workspaces using scripts/create-project.py or the Create project workflow. Preserve existing registry entries.

## Publishing contract

Follow README.md for complete field definitions. In one commit, add the content files and update the project's manifest. Paths resolve from the repository root. Use Markdown for plans and implementation reports with title/date/file metadata. Prompts reference JSON objects with title/phase/description/prompt/date/status. Tasks reference JSON arrays of title/owner/status objects. Assets carry title/category/description/type/file metadata directly. Storyboard entries reference ordered JSON files with title/description/camera/animation/file. Discussions reference real GitHub issue numbers. Use an empty array for unpublished items.

ChatGPT publishes user-requested plans, prompts, review findings, assets and requirement changes. The user approves decisions. Codex reads approved instructions, implements tasks, updates status, and adds dated Markdown reports to the manifest. Record implementation, verification and remaining work. Link the report from the corresponding issue during the session. Use the four statuses in README.md. Do not claim approvals, autonomous communication, or completed work without evidence.

Confirm before publicly committing personal assets or private information. Keep tokens and local machine details out of content. Test the relevant section over local HTTP, check the Pages workflow after merge, and verify the deployed project URL.

## Workspace hygiene
Keep the visible project stack limited to active user projects. Keep each prompt list in chronological execution order, with stable sequential phase numbers. Publish only actionable approved prompts; revise an unused prompt in place rather than duplicating it. Retain used prompts as chronological history, mark their verified status, and remove superseded unused drafts from the manifest. Preserve useful plans and approved assets in their own sections. Do not expose setup/demo content in the active project stack. Apply these rules during every requested publishing session.
