# Local Windows companion (Codex CLI)

This is the local edition of AI Video Editing Office. The public GitHub Pages demo cannot call software installed on your PC; this folder is a way to run the app on your own computer.

## Start on Windows
1. Install Node.js LTS.
2. Install Codex CLI using its official instructions and sign in with your existing account.
3. Extract the repository ZIP.
4. Open `windows-app` and double-click `start.bat`.
5. Keep the command window open and use the local page at http://127.0.0.1:4173.

The server only listens on your own computer. It checks whether `codex` and `ffmpeg` can be found; it does not ask for API keys or read saved passwords, cookies, or tokens. The Codex request sends your written task text to the CLI in read-only sandbox mode. It cannot analyze the imported video files. If Codex is not installed, signed in, or allowed to run, the app should show the actual error.

The basic trim/split/reorder/export tools run in the browser. Export format depends on browser support. Projects and videos stay in this browser on this PC.