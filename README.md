# AI Video Editing Office — Public Static Demo

This folder is a static-site version prepared for public hosting. It does not contain the Node server or connect to the developer's local Codex CLI.

## What works in the public build

- Dog office, mouse dragging, idle wandering, and task-to-desk animation for local demo interactions.
- Video import, preview, trim, split, delete, clip reordering, aspect ratio selection, browser storage, and browser-side export.
- Task briefs can be copied manually into another AI app. The public page does not send task text to an AI service.

Videos and project data remain in each visitor's browser storage and are not uploaded by this static app. A static host can see routine web requests for the site files, but receives no video payload from this app. Export format depends on the visitor's browser (MP4 only when supported; otherwise WebM).

## Hosting notes

Upload the contents of this folder to a static web host. Use HTTPS so browser storage and clipboard support work reliably. For project-page URLs such as GitHub Pages, the HTML uses relative asset paths. The host, repository, or domain still needs to be chosen and authorized before publishing.
