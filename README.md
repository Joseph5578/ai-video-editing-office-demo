# AI Video Editing Office

A static public demo for the dog-themed editing studio. The GitHub Pages website cannot access Codex CLI or other programs installed on a visitor's computer.

## Public website

[Open the demo](https://joseph5578.github.io/ai-video-editing-office-demo/)

The public demo supports browser-based video preview and basic timeline actions. Task submission copies a task brief to the clipboard for pasting into an AI app. It does not send prompts to Codex automatically. Videos and project data stay in browser storage on the visitor's device; video files are not uploaded by the demo. Export format depends on browser support (MP4 where available, otherwise WebM).

## Use Codex CLI from Windows

Download the repository using **Code → Download ZIP**, extract it, then open `windows-app\README.md` for setup. The local app runs at `http://127.0.0.1:4173` and can send written task text to the existing signed-in Codex CLI installation. It cannot analyze or read imported video files. Node.js and Codex CLI must already be installed; no API key is needed.

## Source folders

- `index.html`, `app.js`, `styles.css`: public static website.
- `windows-app/`: local Windows companion with a small localhost server and launcher.
